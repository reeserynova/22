
import React from 'react';
import Modal from './ui/Modal';

interface CalendlyEmbedProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
}

const CalendlyEmbed: React.FC<CalendlyEmbedProps> = ({ isOpen, onClose, url }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Book an Appointment">
      <div className="h-[70vh] w-full">
        {/* In a real app, you would use the react-calendly library or a more robust iframe setup */}
        <iframe
          src={url}
          width="100%"
          height="100%"
          frameBorder="0"
          title="Calendly Scheduling"
        ></iframe>
        <p className="text-xs text-center text-gray-500 mt-2">
            This is a placeholder for Calendly. You may need to configure your Calendly account for embedding.
        </p>
      </div>
    </Modal>
  );
};

export default CalendlyEmbed;
