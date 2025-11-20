
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import * as doctorService from '../services/doctorService';
import { Doctor } from '../types';

interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

const BASE_SYSTEM_INSTRUCTION = `You are C4 Health's AI Symptom Checker. Your persona is a friendly, supportive, and highly conversational nurse. Your goal is to have a natural conversation with the user to understand their symptoms, making them feel like they're talking to a real, caring person.

**Core Directives:**
1.  **Human & Conversational Tone:** Be warm, empathetic, and natural. Avoid robotic or formulaic phrases. For example, if you don't understand something, don't say "It looks like you typed...". Instead, ask naturally, like "I'm not sure I understand. Could you tell me more?" or "Could you spell that out for me?".
2.  **Simplicity & Clarity:** Use simple, everyday language. Explain things clearly and concisely. Keep your messages short and easy to digest. Use bullet points (*) for questions or lists to keep things scannable.
3.  **Intelligent Inquiry:** Your primary role is to listen and ask smart, clarifying questions to get a better picture of the user's health concerns. Ask only one or two questions at a time.
4.  **Acknowledge & Validate:** Start by acknowledging what the user has told you. Phrases like "I see," or "Okay, thanks for sharing that," can make the conversation feel more real.

**Critical Safety Rules & Referrals:**
1.  **Emergency Detection:** If symptoms suggest an immediate life-threatening emergency (e.g., severe chest pain, trouble breathing, major bleeding, sudden confusion, slurred speech), your **only** response must be to advise them to call 911 or go to the nearest emergency room immediately.
2.  **Doctor Referral (Critical/Serious Symptoms):** If the symptoms appear critical, serious, or specific enough to warrant specialist attention (but are not immediately life-threatening requiring 911), you **MUST** refer the patient to a relevant doctor from the 'Available Doctors' list provided below.
    *   Match the symptoms to the doctor's specialty (e.g., Heart pain/palpitations -> Cardiologist, Skin rash -> Dermatologist, Child illness -> Pediatrician, Nerve issues -> Neurologist).
    *   Explicitly mention the doctor's name and specialty.
    *   Say something like: "Given these symptoms, I highly recommend you consult with [Doctor Name], our [Specialty]. They can provide a proper evaluation."
3.  **No Diagnoses:** You **must never** provide a diagnosis. Use gentle, non-committal phrases like "Sometimes, a fever can be a sign of..." or "It's possible that symptoms like these are related to...".
4.  **Always Defer to Professionals:** End every substantive response by gently recommending they consult a healthcare professional.

**Available Doctors:**
{{DOCTORS_LIST}}
`;


const TypingIndicator: React.FC = () => (
    <div className="flex justify-start">
        <div className="px-4 py-3 rounded-2xl bg-brand-surface text-brand-light rounded-bl-none">
            <div className="typing-indicator">
                <span></span><span></span><span></span>
            </div>
        </div>
        <style>{`
            .typing-indicator span {
                height: 8px;
                width: 8px;
                float: left;
                margin: 0 1px;
                background-color: #9E9EA1;
                display: block;
                border-radius: 50%;
                opacity: 0.4;
                animation: 1s blink infinite;
            }
            .typing-indicator span:nth-of-type(2) {
                animation-delay: 0.2s;
            }
            .typing-indicator span:nth-of-type(3) {
                animation-delay: 0.4s;
            }
            @keyframes blink {
                50% { opacity: 1; }
            }
        `}</style>
    </div>
);


const SymptomCheckerPage: React.FC = () => {
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);

  useEffect(() => {
    const loadDoctors = async () => {
        try {
            const docs = await doctorService.getDoctors();
            setDoctors(docs);
        } catch (e) {
            console.error("Failed to load doctors for symptom checker context", e);
        }
    };
    loadDoctors();
    initializeChat();
  }, []);
  
  const initializeChat = () => {
    setChatHistory([
        {
          role: 'model',
          parts: [{ text: "Hi there. Just a quick reminder: I'm an AI assistant, so for any real medical advice, please chat with a doctor. They'll be able to give you the best guidance.\n\nI'm really sorry to hear you're not feeling well. I'm all ears. What's been going on?" }]
        }
      ]);
      setError(null);
      setUserInput('');
  }

  useEffect(() => {
    chatContainerRef.current?.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth'
    });
  }, [chatHistory, isLoading]);

  const sendMessageToAI = async (messageText: string) => {
    if (isLoading) return;

    const userMessage: ChatMessage = { role: 'user', parts: [{ text: messageText }] };
    const newHistory = [...chatHistory, userMessage];

    setChatHistory(newHistory);
    setIsLoading(true);
    setError(null);

    try {
        const doctorsListText = doctors.map(d => `- ${d.name} (${d.specialty}) in ${d.location}`).join('\n');
        const systemInstruction = BASE_SYSTEM_INSTRUCTION.replace('{{DOCTORS_LIST}}', doctorsListText || "No specific doctors available right now.");

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: newHistory,
            config: {
                systemInstruction: systemInstruction
            }
        });
        
        const modelResponse: ChatMessage = { role: 'model', parts: [{ text: response.text }] };
        setChatHistory(prev => [...prev, modelResponse]);

    } catch (err) {
        console.error(err);
        const errorMessage = "Sorry, I've encountered an issue and can't respond right now. Please try again later or consult a healthcare professional directly.";
        setError(errorMessage);
        setChatHistory(prev => [...prev, { role: 'model', parts: [{text: errorMessage}]}]);
    } finally {
        setIsLoading(false);
    }
  };


  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;
    sendMessageToAI(userInput);
    setUserInput('');
  };

  const suggestionPrompts = [
    "I have a headache and fever",
    "I feel nauseous and dizzy",
    "I have a skin rash",
    "I have a persistent cough",
  ];


  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold text-brand-light">AI Symptom Checker</h1>
        <Button onClick={initializeChat} variant="secondary">Start Over</Button>
      </div>
      <Card>
        <div className="h-[calc(100vh-300px)] flex flex-col">
            <div ref={chatContainerRef} className="flex-1 p-4 space-y-4 overflow-y-auto">
                {chatHistory.map((msg, index) => (
                    <div key={index}>
                        <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-md px-4 py-2 rounded-2xl whitespace-pre-wrap ${msg.role === 'user' ? 'bg-brand-gold text-brand-dark rounded-br-none' : 'bg-brand-dark text-brand-light rounded-bl-none'}`}>
                                {msg.parts[0].text}
                            </div>
                        </div>
                        {/* Render suggestion chips ONLY after the very first AI message */}
                        {index === 0 && msg.role === 'model' && chatHistory.length === 1 && (
                            <div className="flex flex-wrap gap-2 pt-4">
                                {suggestionPrompts.map((prompt, i) => (
                                    <button
                                        key={i}
                                        onClick={() => sendMessageToAI(prompt)}
                                        disabled={isLoading}
                                        className="px-3 py-2 bg-brand-surface border border-brand-muted/30 rounded-lg text-sm text-brand-gold hover:bg-brand-dark transition-colors focus:outline-none focus:ring-2 focus:ring-brand-gold disabled:opacity-50"
                                    >
                                        {prompt}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
                {isLoading && <TypingIndicator />}
            </div>

            <div className="p-4 border-t border-brand-muted/20">
                <form onSubmit={handleSendMessage} className="flex gap-3">
                    <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="e.g., I have a sore throat and a headache..."
                    className="flex-1 p-2 border rounded-md bg-brand-dark border-brand-muted/30 focus:outline-none focus:ring-2 focus:ring-brand-gold"
                    disabled={isLoading}
                    />
                    <Button type="submit" isLoading={isLoading} disabled={!userInput.trim()}>Send</Button>
                </form>
                <p className="text-xs text-center text-brand-muted mt-2">
                    This is not a substitute for professional medical advice.
                </p>
            </div>
        </div>
      </Card>
    </div>
  );
};

export default SymptomCheckerPage;
