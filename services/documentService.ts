
import { supabase, isSupabaseConfigured } from '../supabaseClient';
import { Document } from '../types';
import { GoogleGenAI } from "@google/genai";
import { DUMMY_DOCUMENTS } from '../constants';

// Helper to convert file to base64 for Gemini API
const fileToGenerativePart = (file: File) => {
  return new Promise<{ inlineData: { data: string; mimeType: string; } }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        return reject(new Error('File could not be read as a data URL'));
      }
      const base64Data = reader.result.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type
        }
      });
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};

export const getDocuments = async (): Promise<Document[]> => {
  if (!isSupabaseConfigured) {
    return DUMMY_DOCUMENTS;
  }

  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('user_id', user.id)
      .order('upload_date', { ascending: false });

    if (error) throw error;

    return data.map((doc: any) => ({
      id: doc.id,
      fileName: doc.file_name,
      fileType: doc.file_type as 'PDF' | 'JPG' | 'PNG',
      uploadDate: doc.upload_date,
      extractedText: doc.extracted_text,
      tags: doc.tags || [],
      fileUrl: doc.file_url 
    }));
  } catch (error) {
    console.warn("Error fetching documents (using dummy data):", error);
    return DUMMY_DOCUMENTS;
  }
};

export const uploadDocument = async (file: File): Promise<Document> => {
  // For AI processing, we still want that to work even if Supabase is down/unconfigured
  let extractedText: string;
  const isImage = file.type.startsWith('image/');

  if (isImage) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const imagePart = await fileToGenerativePart(file);
      const prompt = "Summarize this medical document. Extract key information like patient name, dates, medical conditions, lab results, and any prescribed medications. If it is not a medical document, state that clearly and concisely.";
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, { text: prompt }] },
      });
      
      extractedText = response.text || 'No text extracted';
    } catch (error) {
      console.error("AI analysis failed", error);
      extractedText = `AI analysis failed for ${file.name}.`;
    }
  } else {
    extractedText = `AI analysis is currently available for image files only. Placeholder for ${file.name}.`;
  }

  const fileUrl = URL.createObjectURL(file); 
  const fileType = file.type.includes('pdf') ? 'PDF' : file.type.includes('jpeg') || file.type.includes('jpg') ? 'JPG' : 'PNG';
  const tags = ['new-upload', isImage ? 'ai-analyzed' : 'pdf'];

  if (!isSupabaseConfigured) {
      // Mock return
      return {
        id: `mock-doc-${Date.now()}`,
        fileName: file.name,
        fileType: fileType,
        uploadDate: new Date().toISOString().split('T')[0],
        extractedText: extractedText,
        tags: tags,
        fileUrl: fileUrl
      };
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('documents')
    .insert([{
      user_id: user.id,
      file_name: file.name,
      file_type: fileType,
      upload_date: new Date().toISOString().split('T')[0],
      extracted_text: extractedText,
      tags: tags,
      file_url: fileUrl
    }])
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    fileName: data.file_name,
    fileType: data.file_type,
    uploadDate: data.upload_date,
    extractedText: data.extracted_text,
    tags: data.tags,
    fileUrl: data.file_url
  };
};
