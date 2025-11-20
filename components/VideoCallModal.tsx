import React from 'react';
import Button from './ui/Button';

interface VideoCallModalProps {
  url: string;
  onClose: () => void;
}

const VideoCallModal: React.FC<VideoCallModalProps> = ({ url, onClose }) => {
  return (
    <div className="fixed inset-0 bg-gray-900 z-50 flex flex-col p-4 sm:p-6" aria-modal="true" role="dialog">
      <header className="flex justify-between items-center mb-4 flex-shrink-0">
        <h2 className="text-xl font-semibold text-white">Video Consultation</h2>
        <Button variant="danger" onClick={onClose}>
          End Call
        </Button>
      </header>
      <main className="flex-1 bg-black rounded-lg overflow-hidden shadow-2xl">
        <iframe
          src={url}
          title="Video Consultation"
          allow="camera; microphone; fullscreen; speaker; display-capture"
          className="w-full h-full border-0"
        ></iframe>
      </main>
    </div>
  );
};

export default VideoCallModal;
