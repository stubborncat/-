import React from 'react';

// iOS-style Card
// Reduced shadow intensity and adjusted padding for a sleeker look
export const Card: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = ({ children, className = '', onClick }) => (
  <div 
    onClick={onClick}
    className={`bg-white rounded-[18px] shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-black/[0.02] p-4 ${className} ${onClick ? 'active:scale-[0.97] transition-transform duration-200 ease-out cursor-pointer' : ''}`}
  >
    {children}
  </div>
);

// iOS-style Button
export const Button: React.FC<{ 
  children: React.ReactNode; 
  onClick?: () => void; 
  variant?: 'primary' | 'secondary' | 'destructive' | 'ghost';
  className?: string;
  disabled?: boolean;
}> = ({ children, onClick, variant = 'primary', className = '', disabled }) => {
  const baseStyles = "w-full py-3.5 rounded-[14px] font-semibold text-[15px] transition-all duration-200 flex items-center justify-center gap-2 active:opacity-70";
  
  const variants = {
    primary: "bg-[#007AFF] text-white shadow-sm shadow-blue-200/50 disabled:opacity-50 disabled:shadow-none",
    secondary: "bg-[#F2F2F7] text-black active:bg-[#E5E5EA]",
    destructive: "bg-[#FF3B30] text-white active:bg-[#D6342C]",
    ghost: "bg-transparent text-[#007AFF] hover:bg-slate-50"
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

// iOS-style Input
// Updated with relative positioning and z-index to prevent overlap issues
export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label?: string; wrapperClassName?: string }> = ({ label, className = '', wrapperClassName = '', ...props }) => (
  <div className={`mb-4 relative isolate ${wrapperClassName}`}>
    {label && <label className="block text-[12px] font-medium text-gray-500 mb-1.5 ml-1">{label}</label>}
    <input 
      className={`relative z-10 w-full bg-[#F2F2F7] border-none rounded-[12px] px-4 py-3 text-[15px] focus:ring-2 focus:ring-[#007AFF]/20 focus:bg-white transition-all outline-none placeholder-gray-400 ${className}`}
      {...props}
    />
  </div>
);

// iOS-style Segmented Control
export const SegmentedControl: React.FC<{
  options: { label: string; value: string }[];
  value: string;
  onChange: (val: string) => void;
}> = ({ options, value, onChange }) => {
  return (
    <div className="bg-[#767680]/10 p-0.5 rounded-[9px] flex relative h-8">
      {options.map((opt) => {
        const isActive = value === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`flex-1 text-[13px] font-medium rounded-[7px] transition-all duration-200 z-10 flex items-center justify-center ${
              isActive 
              ? 'bg-white text-black shadow-[0_1px_2px_rgba(0,0,0,0.04)] border-[0.5px] border-black/5' 
              : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};

// Header Component
// Smaller title size for a more modern iOS feel
export const Header: React.FC<{ title: string; action?: React.ReactNode; leftAction?: React.ReactNode; transparent?: boolean }> = ({ title, action, leftAction, transparent = false }) => (
  <div className={`pt-12 pb-2 px-5 flex justify-between items-end sticky top-0 z-40 transition-colors ${transparent ? 'bg-transparent' : 'header-glass'}`}>
    <div className="flex items-center gap-2">
      {leftAction && <div className="mr-1 -ml-2">{leftAction}</div>}
      <h1 className="text-[28px] font-bold tracking-tight text-[#1c1c1e] leading-tight">{title}</h1>
    </div>
    {action && <div className="mb-1.5">{action}</div>}
  </div>
);