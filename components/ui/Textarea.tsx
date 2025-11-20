
import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
}

const Textarea: React.FC<TextareaProps> = ({ label, id, ...props }) => {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-brand-muted">
        {label}
      </label>
      <textarea
        id={id}
        rows={3}
        className="mt-1 block w-full px-3 py-2 bg-brand-surface border border-brand-muted/30 rounded-md shadow-sm placeholder-brand-muted/70 focus:outline-none focus:ring-brand-gold focus:border-brand-gold sm:text-sm text-brand-light"
        {...props}
      />
    </div>
  );
};

export default Textarea;
