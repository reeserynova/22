
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleGenAI } from "@google/genai";

import useAuth from '../hooks/useAuth';
import { User } from '../types';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Textarea from '../components/ui/Textarea';
import Spinner from '../components/ui/Spinner';

// FIX: Add type definitions for the Web Speech API to resolve TypeScript errors.
// These types are not included by default and are needed for voice input.
declare global {
    interface Window {
        SpeechRecognition: new () => SpeechRecognition;
        webkitSpeechRecognition: new () => SpeechRecognition;
    }
}

interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    onstart: () => void;
    onresult: (event: SpeechRecognitionEvent) => void;
    onerror: (event: SpeechRecognitionErrorEvent) => void;
    onend: () => void;
    start(): void;
    stop(): void;
}

interface SpeechRecognitionEvent extends Event {
    readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
    readonly isFinal: boolean;
    readonly length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
    readonly transcript: string;
}

interface SpeechRecognitionErrorEvent extends Event {
    readonly error: string;
}

// --- Helper Functions & Icons ---

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = error => reject(error);
    });
};

const MicrophoneIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm5 10.5a.5.5 0 01.5.5v.5a.5.5 0 01-1 0V15a.5.5 0 01.5-.5zM5 8a2 2 0 100-4 2 2 0 000 4zm2 1a1 1 0 100-2 1 1 0 000 2zm4-1a4 4 0 00-8 0v3a4 4 0 008 0V9zm-2 6a.5.5 0 001 0v-.5a.5.5 0 00-1 0v.5z" clipRule="evenodd" /></svg>
);
const StopIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
);
const ImageIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" /></svg>
);


const OnboardingPage: React.FC = () => {
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState<Partial<User>>({
        dateOfBirth: '',
        gender: 'Prefer not to say',
        height: '',
        weight: '',
        allergies: '',
        medications: '',
        conditions: '',
        primaryGoal: 'General Health',
    });
    const [aiSummary, setAiSummary] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    
    // States for multimodal input & avatar
    const [avatarPreview, setAvatarPreview] = useState<string | null>(user?.avatarUrl || null);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [isListeningFor, setIsListeningFor] = useState<keyof typeof formData | null>(null);
    const [isProcessingImageFor, setIsProcessingImageFor] = useState<keyof typeof formData | null>(null);
    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const allergyFileRef = useRef<HTMLInputElement>(null);
    const medicationFileRef = useRef<HTMLInputElement>(null);
    const conditionFileRef = useRef<HTMLInputElement>(null);
    const avatarFileRef = useRef<HTMLInputElement>(null);
    const isSpeechRecognitionSupported = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);


    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({...prev, [name]: ''}));
        }
    };
    
    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setAvatarFile(file);
            setAvatarPreview(URL.createObjectURL(file));
            setErrors(prev => ({...prev, avatar: ''}));
        }
    };


    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: keyof typeof formData) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsProcessingImageFor(field);
        try {
            const base64Data = await fileToBase64(file);
            const mimeType = file.type;
            
            let prompt = "Analyze this image and describe what you see in a medically relevant context.";
            if (field === 'allergies') {
                prompt = "Describe the allergy visible in this image, if any. Focus on skin reactions like rashes, hives, or swelling. If the image contains text, extract any allergy-related information.";
            } else if (field === 'medications') {
                prompt = "Extract the medication name, dosage, and frequency from this image of a prescription bottle or medication packaging. Format the output clearly.";
            } else if (field === 'conditions') {
                prompt = "Describe the medical condition shown in this image, such as a skin condition or medical device. If the image contains text, extract relevant medical terms or diagnoses.";
            }

            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: {
                    parts: [
                        { inlineData: { mimeType, data: base64Data } },
                        { text: prompt }
                    ]
                }
            });
            
            setFormData(prev => ({ ...prev, [field]: (prev[field] ? prev[field] + '\n' : '') + response.text }));

        } catch (error) {
            console.error("Image analysis failed:", error);
            alert("Could not analyze the image. Please describe it manually.");
        } finally {
            setIsProcessingImageFor(null);
             // Reset file input value to allow re-uploading the same file
            if (e.target) e.target.value = '';
        }
    };

    const handleVoiceInput = (field: keyof typeof formData) => {
        if (!isSpeechRecognitionSupported) {
            alert("Sorry, your browser doesn't support voice recognition.");
            return;
        }

        if (isListeningFor === field) {
            recognitionRef.current?.stop();
            setIsListeningFor(null);
            return;
        }

        // FIX: Renamed variable to avoid conflict with the 'SpeechRecognition' interface type.
        const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognitionAPI();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;

        recognitionRef.current.onstart = () => {
            setIsListeningFor(field);
        };

        recognitionRef.current.onresult = (event) => {
            const transcript = Array.from(event.results)
                .map(result => result[0])
                .map(result => result.transcript)
                .join('');
             setFormData(prev => ({ ...prev, [field]: transcript }));
        };

        recognitionRef.current.onerror = (event) => {
            console.error("Speech recognition error", event.error);
            setIsListeningFor(null);
        };

        recognitionRef.current.onend = () => {
            setIsListeningFor(null);
        };
        
        recognitionRef.current.start();
    };

    const validateStep1 = () => {
        const newErrors: { [key: string]: string } = {};
        if (!formData.dateOfBirth) {
            newErrors.dateOfBirth = 'Date of birth is required.';
        }
        if (!avatarPreview) {
             newErrors.avatar = 'Profile picture is required.';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };


    const nextStep = () => {
        if (currentStep === 1) {
            if (!validateStep1()) {
                return;
            }
        }
        setCurrentStep(prev => prev + 1);
    };

    const prevStep = () => setCurrentStep(prev => prev - 1);

    const generateSummary = async () => {
        setIsGenerating(true);
        setAiSummary('');
        const profileText = `
            - Date of Birth: ${formData.dateOfBirth || 'Not provided'}
            - Gender: ${formData.gender || 'Not provided'}
            - Height: ${formData.height ? `${formData.height} cm` : 'Not provided'}
            - Weight: ${formData.weight ? `${formData.weight} kg` : 'Not provided'}
            - Known Allergies: ${formData.allergies || 'None'}
            - Current Medications: ${formData.medications || 'None'}
            - Chronic Conditions: ${formData.conditions || 'None'}
            - Primary Health Goal: ${formData.primaryGoal || 'Not provided'}
        `;

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Summarize the following new patient profile for a doctor's initial review. Be concise, highlight key areas of concern if any, and maintain a professional, neutral tone. The output should be formatted as clean text, not markdown.\n\n${profileText}`,
            });
            setAiSummary(response.text);
        } catch (error) {
            console.error("AI summary generation failed:", error);
            setAiSummary("Could not generate summary at this time. Please review your information manually.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSubmit = async () => {
        if (!user) return;
        
        setIsSubmitting(true);
        setSubmitError('');
        
        try {
            // In a real app, you would upload the avatarFile to a storage service (like S3 or Firebase Storage)
            // and get a permanent URL. For this mock app, we'll use the local blob URL if a new file was selected.
            const finalAvatarUrl = avatarFile ? URL.createObjectURL(avatarFile) : user.avatarUrl;

            const updatedUser = {
                ...user,
                ...formData,
                avatarUrl: finalAvatarUrl,
                onboardingComplete: true
            };
            
            // We await the update, which is now protected by a timeout in authService
            // If it times out or fails, it falls back to local storage.
            await updateUser(updatedUser);
            
            // Force navigation to ensure the user isn't stuck
            navigate('/');
        } catch (err: any) {
            console.error("Failed to update profile", err);
            setSubmitError("We encountered a slight issue, but you can proceed.");
            // Even on error, try to get the user to the dashboard after a short delay
            setTimeout(() => navigate('/'), 1000);
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const ProgressBar: React.FC<{step: number}> = ({step}) => (
        <div className="w-full mb-8">
            <div className="flex justify-between mb-1">
                <span className={`text-sm font-medium ${step >= 1 ? 'text-brand-gold' : 'text-brand-muted'}`}>Personal</span>
                <span className={`text-sm font-medium ${step >= 2 ? 'text-brand-gold' : 'text-brand-muted'}`}>Medical</span>
                <span className={`text-sm font-medium ${step >= 3 ? 'text-brand-gold' : 'text-brand-muted'}`}>Goals</span>
                <span className={`text-sm font-medium ${step >= 4 ? 'text-brand-gold' : 'text-brand-muted'}`}>Review</span>
            </div>
            <div className="w-full bg-brand-muted/20 rounded-full h-2.5">
                <div className="bg-brand-gold h-2.5 rounded-full transition-all duration-500" style={{ width: `${(step / 4) * 100}%` }}></div>
            </div>
        </div>
    );
    
    // Local component for enhanced text fields
    const EnhancedField: React.FC<{
        label: string;
        name: keyof typeof formData;
        fileRef: React.RefObject<HTMLInputElement>;
    }> = ({ label, name, fileRef }) => (
        <div>
             <div className="flex justify-between items-center mb-1">
                <label htmlFor={name} className="block text-sm font-medium text-brand-muted">
                    {label}
                </label>
                <div className="flex items-center gap-3">
                    {isProcessingImageFor === name ? <Spinner /> : (
                        <>
                            <button 
                                type="button" 
                                onClick={() => handleVoiceInput(name)}
                                className="text-brand-muted hover:text-brand-gold disabled:opacity-50"
                                title={isListeningFor === name ? "Stop listening" : "Use voice input"}
                                disabled={!isSpeechRecognitionSupported || !!isProcessingImageFor}
                            >
                                {isListeningFor === name ? <StopIcon /> : <MicrophoneIcon />}
                            </button>
                            <button 
                                type="button" 
                                onClick={() => fileRef.current?.click()}
                                className="text-brand-muted hover:text-brand-gold disabled:opacity-50"
                                title="Upload an image"
                                disabled={!!isListeningFor}
                            >
                                <ImageIcon />
                            </button>
                        </>
                    )}
                </div>
            </div>
            <Textarea
                label={label}
                id={name}
                name={name}
                value={formData[name] as string || ''}
                onChange={handleInputChange}
                placeholder={`Type, speak, or upload an image for ${label.toLowerCase()}`}
                disabled={isProcessingImageFor === name || isListeningFor === name}
            />
        </div>
    );

    const healthGoals = [
        { label: 'Weight Management', icon: '⚖️' },
        { label: 'Improve Fitness', icon: '💪' },
        { label: 'Stress Reduction', icon: '🧘' },
        { label: 'Better Sleep', icon: '😴' },
        { label: 'Manage Condition', icon: '🩺' },
        { label: 'General Health', icon: '🍎' },
    ];

    return (
        <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center p-4">
            <div className="max-w-2xl w-full">
                 <h1 className="text-3xl font-bold text-center text-brand-gold mb-2">Welcome, {user?.name}!</h1>
                 <p className="text-center text-brand-muted mb-8">Let's set up your health profile.</p>

                <Card>
                    <ProgressBar step={currentStep} />
                    
                    {currentStep === 1 && (
                        <div className="space-y-4 animate-fade-in">
                            <h2 className="text-xl font-semibold">Step 1: Personal Information</h2>
                            <div className="flex flex-col items-center space-y-3 pt-2 pb-4">
                                <img 
                                    src={avatarPreview || `https://ui-avatars.com/api/?name=${user?.name}&background=random`}
                                    alt="Avatar preview" 
                                    className="w-32 h-32 rounded-full object-cover border-4 border-brand-surface"
                                />
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    ref={avatarFileRef} 
                                    onChange={handleAvatarChange} 
                                    className="hidden" 
                                />
                                <Button type="button" variant="secondary" onClick={() => avatarFileRef.current?.click()}>
                                    Upload Picture
                                </Button>
                                {errors.avatar && <p className="text-red-500 text-sm">{errors.avatar}</p>}
                            </div>

                            <div>
                                <Input label="Date of Birth" name="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={handleInputChange} required />
                                {errors.dateOfBirth && <p className="text-red-500 text-sm mt-1">{errors.dateOfBirth}</p>}
                            </div>

                            <Select label="Gender" name="gender" value={formData.gender} onChange={handleInputChange}>
                                <option>Male</option>
                                <option>Female</option>
                                <option>Non-binary</option>
                                <option>Prefer not to say</option>
                            </Select>
                            <div className="grid grid-cols-2 gap-4">
                                <Input label="Height (cm)" name="height" type="number" value={formData.height} onChange={handleInputChange} />
                                <Input label="Weight (kg)" name="weight" type="number" value={formData.weight} onChange={handleInputChange} />
                            </div>
                            <div className="flex justify-end pt-4">
                                <Button onClick={nextStep}>Next</Button>
                            </div>
                        </div>
                    )}

                    {currentStep === 2 && (
                        <div className="space-y-4 animate-fade-in">
                             <h2 className="text-xl font-semibold">Step 2: Medical Basics</h2>
                             
                             <EnhancedField label="Allergies" name="allergies" fileRef={allergyFileRef} />
                             <input type="file" accept="image/*" ref={allergyFileRef} onChange={(e) => handleImageUpload(e, 'allergies')} className="hidden" />

                             <EnhancedField label="Current Medications" name="medications" fileRef={medicationFileRef} />
                             <input type="file" accept="image/*" ref={medicationFileRef} onChange={(e) => handleImageUpload(e, 'medications')} className="hidden" />

                             <EnhancedField label="Chronic Conditions" name="conditions" fileRef={conditionFileRef} />
                             <input type="file" accept="image/*" ref={conditionFileRef} onChange={(e) => handleImageUpload(e, 'conditions')} className="hidden" />
                             
                            <div className="flex justify-between pt-4">
                                <Button variant="secondary" onClick={prevStep}>Back</Button>
                                <Button onClick={nextStep}>Next</Button>
                            </div>
                        </div>
                    )}

                    {currentStep === 3 && (
                        <div className="space-y-4 animate-fade-in">
                            <h2 className="text-xl font-semibold">Step 3: Health Goals</h2>
                            <p className="text-brand-muted">Select your primary focus to personalize your dashboard.</p>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                                {healthGoals.map((goal) => (
                                    <button
                                        key={goal.label}
                                        type="button"
                                        onClick={() => setFormData(prev => ({...prev, primaryGoal: goal.label}))}
                                        className={`p-4 rounded-lg border text-left transition-all flex items-center gap-3 ${
                                            formData.primaryGoal === goal.label 
                                            ? 'bg-brand-gold text-brand-dark border-brand-gold font-semibold shadow-lg transform scale-105' 
                                            : 'bg-brand-surface border-brand-muted/30 text-brand-light hover:border-brand-gold hover:bg-brand-surface/80'
                                        }`}
                                    >
                                        <span className="text-2xl">{goal.icon}</span>
                                        <span>{goal.label}</span>
                                    </button>
                                ))}
                            </div>

                            <div className="flex justify-between pt-6">
                                <Button variant="secondary" onClick={prevStep}>Back</Button>
                                <Button onClick={nextStep}>Review</Button>
                            </div>
                        </div>
                    )}
                    
                    {currentStep === 4 && (
                        <div className="space-y-4 animate-fade-in">
                            <h2 className="text-xl font-semibold">Step 4: Review & Confirm</h2>
                            <p className="text-sm text-brand-muted">Please review your information. You can use our AI assistant to generate a summary for a quick overview.</p>
                            
                            {!aiSummary && (
                                <Button onClick={generateSummary} isLoading={isGenerating}>Generate AI Summary</Button>
                            )}
                            
                            {isGenerating && <Spinner />}

                            {aiSummary && (
                                <div className="p-4 bg-brand-dark rounded-md">
                                    <h3 className="font-semibold mb-2">AI Generated Summary:</h3>
                                    <p className="text-brand-muted whitespace-pre-wrap">{aiSummary}</p>
                                </div>
                            )}

                            {submitError && (
                                <div className="p-3 bg-red-900/20 border border-red-500/30 rounded text-red-200 text-sm">
                                    {submitError}
                                </div>
                            )}

                            <div className="flex justify-between pt-4">
                                <Button variant="secondary" onClick={prevStep} disabled={isSubmitting}>Back</Button>
                                <Button onClick={handleSubmit} isLoading={isSubmitting}>Confirm & Complete Profile</Button>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fadeIn 0.5s ease-in-out;
                }
            `}</style>
        </div>
    );
};

export default OnboardingPage;
