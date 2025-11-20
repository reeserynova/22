
import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
}

const Select: React.FC<SelectProps> = ({ label, id, children, ...props }) => {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-brand-muted">
        {label}
      </label>
      <select
        id={id}
        className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-brand-surface border border-brand-muted/30 focus:outline-none focus:ring-brand-gold focus:border-brand-gold sm:text-sm rounded-md text-brand-light"
        {...props}
      >
        {children}
      </select>
    </div>
  );
};

export default Select;
