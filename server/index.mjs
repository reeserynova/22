import http from 'http';

const PORT = process.env.PORT || 4000;

const sendJson = (res, status, body) => {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': 'http://localhost:3000',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(data);
};

const readBody = (req) => {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; });
    req.on('end', () => {
      try {
        const json = data ? JSON.parse(data) : {};
        resolve(json);
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
};

const callGemini = async (payload) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY missing');

  const resp = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=' + apiKey, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!resp.ok) {
    throw new Error('Gemini error: ' + resp.status + ' ' + await resp.text());
  }

  const json = await resp.json();
  const text = json.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
  return { provider: 'gemini', text, raw: json };
};

const callDeepSeek = async (messages) => {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new Error('DEEPSEEK_API_KEY missing');

  const resp = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages,
    })
  });

  if (!resp.ok) {
    throw new Error('DeepSeek error: ' + resp.status + ' ' + await resp.text());
  }

  const json = await resp.json();
  const text = json.choices?.[0]?.message?.content || '';
  return { provider: 'deepseek', text, raw: json };
};

const callGrok = async (messages) => {
  const apiKey = process.env.GROK_API_KEY;
  if (!apiKey) throw new Error('GROK_API_KEY missing');

  const resp = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'grok-2-latest',
      messages,
    })
  });

  if (!resp.ok) {
    throw new Error('Grok error: ' + resp.status + ' ' + await resp.text());
  }

  const json = await resp.json();
  const text = json.choices?.[0]?.message?.content || '';
  return { provider: 'grok', text, raw: json };
};

const buildMessagesForMode = (mode, input) => {
  if (mode === 'symptom_checker') {
    const { systemInstruction, history } = input;
    const messages = [];
    if (systemInstruction) {
      messages.push({ role: 'system', content: systemInstruction });
    }
    if (Array.isArray(history)) {
      for (const msg of history) {
        const role = msg.role === 'model' ? 'assistant' : 'user';
        messages.push({ role, content: msg.parts?.map(p => p.text || '').join('') || '' });
      }
    }
    return messages;
  }

  if (mode === 'profile_summary') {
    const { profileText } = input;
    return [
      { role: 'system', content: 'You summarize patient profiles for doctors in clear, concise language.' },
      { role: 'user', content: profileText || '' },
    ];
  }

  return [
    { role: 'user', content: input?.prompt || 'Hello' },
  ];
};

const handler = async (body) => {
  const { mode, providerPayload } = body || {};
  if (!mode || !providerPayload) {
    return {
      status: 400,
      body: { error: 'Missing mode or providerPayload' }
    };
  }

  const messages = buildMessagesForMode(mode, providerPayload);

  // Try Gemini first
  try {
    if (mode === 'symptom_checker') {
      const geminiPayload = {
        contents: providerPayload.history,
        systemInstruction: providerPayload.systemInstruction || undefined,
      };
      const result = await callGemini(geminiPayload);
      if (result.text) {
        return { status: 200, body: { provider: result.provider, text: result.text } };
      }
    } else if (mode === 'profile_summary') {
      const prompt = `Summarize the following new patient profile for a doctor's initial review. Be concise, highlight key areas of concern if any, and maintain a professional, neutral tone. The output should be formatted as clean text, not markdown.\n\n${providerPayload.profileText || ''}`;
      const geminiPayload = { contents: [{ parts: [{ text: prompt }] }] };
      const result = await callGemini(geminiPayload);
      if (result.text) {
        return { status: 200, body: { provider: result.provider, text: result.text } };
      }
    } else {
      const geminiPayload = { contents: [{ parts: [{ text: providerPayload.prompt || 'Hello' }] }] };
      const result = await callGemini(geminiPayload);
      if (result.text) {
        return { status: 200, body: { provider: result.provider, text: result.text } };
      }
    }
  } catch (err) {
    console.warn('Gemini failed, falling back:', err.message);
  }

  // DeepSeek fallback
  try {
    const result = await callDeepSeek(messages);
    if (result.text) {
      return { status: 200, body: { provider: result.provider, text: result.text } };
    }
  } catch (err) {
    console.warn('DeepSeek failed, falling back:', err.message);
  }

  // Grok fallback
  try {
    const result = await callGrok(messages);
    if (result.text) {
      return { status: 200, body: { provider: result.provider, text: result.text } };
    }
  } catch (err) {
    console.warn('Grok failed:', err.message);
  }

  return {
    status: 503,
    body: { error: 'All AI providers are unavailable right now. Please try again later.' }
  };
};

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': 'http://localhost:3000',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  if (req.method === 'POST' && req.url === '/api/ai') {
    try {
      const body = await readBody(req);
      const result = await handler(body);
      sendJson(res, result.status, result.body);
    } catch (err) {
      console.error('Server error:', err);
      sendJson(res, 500, { error: 'Internal server error' });
    }
    return;
  }

  res.writeHead(404, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': 'http://localhost:3000',
  });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`AI fallback server listening on http://localhost:${PORT}`);
});
