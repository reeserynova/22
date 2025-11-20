
import React, { useState, useRef, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Message, Doctor } from '../types';
import * as doctorService from '../services/doctorService';
import Button from '../components/ui/Button';
import useAuth from '../hooks/useAuth';
import Modal from '../components/ui/Modal';
import Spinner from '../components/ui/Spinner';

const ConsentModal: React.FC<{ onAgree: () => void }> = ({ onAgree }) => {
    return (
        <Modal isOpen={true} onClose={() => {}} title="Consent to Share Information">
            <div className="space-y-4">
                <p className="text-brand-muted">
                    To proceed with the consultation, you must agree to share your relevant medical information, including documents and profile details, with the connected healthcare provider.
                </p>
                <p className="text-sm text-brand-muted/80">
                    This information will be used for diagnosis and treatment purposes only. Your data is handled securely and privately.
                </p>
                <Button onClick={onAgree} className="w-full">
                    I Agree and Consent
                </Button>
            </div>
        </Modal>
    );
};


const ConsultationPage: React.FC = () => {
  const { user } = useAuth();
  const { id: doctorId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [pageLoading, setPageLoading] = useState(true);

  const [hasConsented, setHasConsented] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [videoCallUrl, setVideoCallUrl] = useState<string | null>(null);
  const [isCreatingCall, setIsCreatingCall] = useState(false);
  const [videoCallError, setVideoCallError] = useState<string | null>(null);
  const [isChatVisible, setIsChatVisible] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchDoctor = async () => {
      setPageLoading(true);
      if (doctorId) {
        try {
          const fetchedDoctor = await doctorService.getDoctorById(doctorId);
          if (fetchedDoctor) {
            setDoctor(fetchedDoctor);
            setMessages([
              { id: '1', text: `Hello! ${fetchedDoctor.name} is currently with another patient but will be with you shortly. Thank you for your patience.`, sender: 'doctor', timestamp: Date.now() - 2000 }
            ]);
          } else {
            console.error("Doctor not found");
            setTimeout(() => navigate('/doctors', { replace: true }), 3000);
          }
        } catch (error) {
          console.error("Failed to fetch doctor", error);
        } finally {
          setPageLoading(false);
        }
      } else {
        setPageLoading(false);
      }
    };
    fetchDoctor();
  }, [doctorId, navigate]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages, isChatVisible, isTyping]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;

    const userMessage: Message = {
      id: `msg${Date.now()}`,
      text: newMessage,
      sender: 'user',
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, userMessage]);
    setNewMessage('');
    
    // Simulate doctor's response
    setIsTyping(true);
    setTimeout(() => {
      const doctorResponse: Message = {
        id: `msg${Date.now() + 1}`,
        text: 'Thank you for your message. I am reviewing it and will get back to you shortly.',
        sender: 'doctor',
        timestamp: Date.now(),
      };
      setIsTyping(false);
      setMessages(prev => [...prev, doctorResponse]);
    }, 1500);
  };

  const handleStartVideoCall = async () => {
    setVideoCallError(null);
    setIsCreatingCall(true);

    try {
      const roomUrl = await new Promise<string>((resolve) => {
        setTimeout(() => {
          resolve(`https://c4-health.daily.co/consult-${Date.now()}`);
        }, 1000);
      });
      setVideoCallUrl(roomUrl);
      setIsChatVisible(false);
    } catch (error) {
      console.error("Failed to initiate video call:", error);
      setVideoCallError('Your data is secure. The video call feature is temporarily down.');
    } finally {
      setIsCreatingCall(false);
    }
  };

  const handleEndVideoCall = () => {
    setVideoCallUrl(null);
    setIsChatVisible(true);
  };

  if (pageLoading) return <Spinner />;

  if (!doctor) {
    return (
      <div className="text-center p-8">
        <h1 className="text-2xl font-bold text-red-500">Doctor Not Found</h1>
        <p className="text-brand-muted mt-2">Redirecting you to the doctor directory...</p>
      </div>
    );
  }

  if (!hasConsented) {
    return <ConsentModal onAgree={() => setHasConsented(true)} />;
  }

  // --- Full-screen Video Call View ---
  if (videoCallUrl) {
    return (
      <div className="fixed inset-0 z-50">
        <div className="w-full h-full bg-black">
          <iframe
            src={videoCallUrl}
            title="Video Consultation"
            allow="camera; microphone; fullscreen; speaker; display-capture"
            className="w-full h-full border-0"
          ></iframe>
        </div>

        {/* Chat Overlay */}
        <div
          className={`absolute top-0 right-0 h-full w-full max-w-sm bg-brand-dark/80 backdrop-blur-md shadow-lg transform transition-transform duration-300 ease-in-out flex flex-col ${
            isChatVisible ? 'translate-x-0' : 'translate-x-full'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Chat Panel"
        >
          {/* Chat Header */}
          <div className="p-4 border-b border-brand-muted/20 flex justify-between items-center flex-shrink-0">
            <div className="flex items-center">
              <img src={doctor.avatarUrl} alt={doctor.name} className="w-10 h-10 rounded-full mr-3" />
              <div>
                <p className="font-semibold text-brand-light">{doctor.name}</p>
                <p className="text-xs text-green-500">Online</p>
              </div>
            </div>
            <button
              onClick={() => setIsChatVisible(false)}
              className="p-1 text-brand-muted hover:text-brand-light rounded-full focus:outline-none focus:ring-2 focus:ring-brand-gold"
              aria-label="Close chat"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.sender === 'doctor' && <img src={doctor.avatarUrl} alt={doctor.name} className="w-8 h-8 rounded-full flex-shrink-0" />}
                <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${msg.sender === 'user' ? 'bg-brand-gold text-brand-dark rounded-br-none' : 'bg-brand-surface text-brand-light rounded-bl-none'}`}>{msg.text}</div>
                {msg.sender === 'user' && user?.avatarUrl && <img src={user.avatarUrl} alt={user.name || 'User'} className="w-8 h-8 rounded-full flex-shrink-0" />}
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start items-end gap-2">
                <img src={doctor.avatarUrl} alt={doctor.name} className="w-8 h-8 rounded-full flex-shrink-0" />
                <div className="px-4 py-2 rounded-2xl bg-brand-surface text-brand-light rounded-bl-none">
                  <span className="typing-indicator"><span></span><span></span><span></span></span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input */}
          <div className="p-4 border-t border-brand-muted/20 flex-shrink-0 bg-brand-surface">
            <form onSubmit={handleSendMessage} className="flex gap-3">
              <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type your message..." className="flex-1 p-2 border rounded-md bg-brand-dark border-brand-muted/30 focus:outline-none focus:ring-2 focus:ring-brand-gold" />
              <Button type="submit">Send</Button>
            </form>
          </div>
        </div>

        {/* Floating Action Buttons */}
        <div className="absolute bottom-6 left-6">
          <Button
            onClick={() => setIsChatVisible(true)}
            className="rounded-full w-16 h-16 p-0 flex items-center justify-center shadow-lg bg-brand-gold hover:bg-opacity-90"
            aria-label="Open chat"
            style={{ display: isChatVisible ? 'none' : 'flex' }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-brand-dark" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zM7 8H5v2h2V8zm2 0h2v2H9V8zm6 0h-2v2h2V8z" clipRule="evenodd" />
            </svg>
          </Button>
        </div>
        <div className="absolute bottom-6 right-6">
          <Button
            variant="danger"
            onClick={handleEndVideoCall}
            className="rounded-full w-16 h-16 p-0 flex items-center justify-center shadow-lg"
            aria-label="End call"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24" transform="rotate(135 12 12)">
              <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.21-3.72-6.56-6.56l1.97-1.57c.27-.27.35-.67.23-1.01-.36-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.75 0 .99-.65.99-1.18v-3.45c0-.54-.45-.99-.99-.99z" />
            </svg>
          </Button>
        </div>
      </div>
    );
  }

  // --- Default Chat-Only View ---
  return (
    <div className="h-[calc(100vh-150px)] flex flex-col">
      <h1 className="text-3xl font-bold text-brand-light mb-4 flex-shrink-0">Consultation with {doctor.name}</h1>
      
      <div className="flex-1 flex flex-col bg-brand-surface shadow-md rounded-lg min-h-0">
        {/* Chat Header */}
        <div className="p-4 border-b border-brand-muted/20 flex justify-between items-center flex-shrink-0">
          <div className="flex items-center">
            <img src={doctor.avatarUrl} alt={doctor.name} className="w-10 h-10 rounded-full mr-3" />
            <div>
              <p className="font-semibold">{doctor.name}</p>
              <p className="text-xs text-yellow-400">Busy</p>
            </div>
          </div>
          <Button onClick={handleStartVideoCall} isLoading={isCreatingCall}>Start Video Call</Button>
        </div>

        {/* Video Call Error */}
        {videoCallError && (
          <div className="p-3 bg-red-900/50 border-b border-brand-muted/20 text-center flex-shrink-0">
            <p className="text-sm text-red-300">{videoCallError}</p>
          </div>
        )}

        {/* Chat Messages */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.sender === 'doctor' && <img src={doctor.avatarUrl} alt={doctor.name} className="w-8 h-8 rounded-full flex-shrink-0" />}
              <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${msg.sender === 'user' ? 'bg-brand-gold text-brand-dark rounded-br-none' : 'bg-brand-surface text-brand-light rounded-bl-none'}`}>{msg.text}</div>
              {msg.sender === 'user' && user?.avatarUrl && <img src={user.avatarUrl} alt={user.name || 'User'} className="w-8 h-8 rounded-full flex-shrink-0" />}
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start items-end gap-2">
              <img src={doctor.avatarUrl} alt={doctor.name} className="w-8 h-8 rounded-full flex-shrink-0" />
              <div className="px-4 py-2 rounded-2xl bg-brand-surface text-brand-light rounded-bl-none">
                <span className="typing-indicator"><span></span><span></span><span></span></span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
        
        {/* "While you wait" section */}
        <div className="p-4 border-t border-b border-brand-muted/20 text-center bg-brand-dark/30">
            <p className="text-brand-muted mb-3 text-sm">Waiting for the doctor? Pass the time with a game.</p>
            <Link to="/games">
                <Button variant="secondary">Play Games</Button>
            </Link>
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t border-brand-muted/20 flex-shrink-0">
          <form onSubmit={handleSendMessage} className="flex gap-3">
            <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type your message..." className="flex-1 p-2 border rounded-md bg-brand-dark border-brand-muted/30 focus:outline-none focus:ring-2 focus:ring-brand-gold" />
            <Button type="submit">Send</Button>
          </form>
        </div>
      </div>
      <style>{`
        .typing-indicator span { height: 8px; width: 8px; float: left; margin: 0 1px; background-color: #9E9EA1; display: block; border-radius: 50%; opacity: 0.4; animation: 1s blink infinite; }
        .typing-indicator span:nth-of-type(2) { animation-delay: 0.2s; }
        .typing-indicator span:nth-of-type(3) { animation-delay: 0.4s; }
        @keyframes blink { 50% { opacity: 1; } }
      `}</style>
    </div>
  );
};

export default ConsultationPage;
