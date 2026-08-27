import React from 'react';

const Badge = ({ variant = 'default', children, className = '' }) => {
  const variantStyles = {
    admin: 'bg-purple-100 text-purple-800 border-purple-200',
    instructor: 'bg-blue-100 text-blue-800 border-blue-200',
    student: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Active: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Inactive: 'bg-rose-100 text-rose-800 border-rose-200',
    Completed: 'bg-sky-100 text-sky-800 border-sky-200',
    default: 'bg-slate-100 text-slate-800 border-slate-200',
  };

  const selected = variantStyles[variant] || variantStyles.default;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${selected} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
