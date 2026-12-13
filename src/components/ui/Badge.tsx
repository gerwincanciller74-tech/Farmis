import React from 'react';
import { getStatusColor } from '../../utils/formatters';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'status' | 'primary' | 'secondary' | 'danger' | 'warning' | 'info';
  status?: string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'status',
  status,
  className = '',
}) => {
  let styleClass = '';

  if (variant === 'status' || status) {
    styleClass = getStatusColor(status || (typeof children === 'string' ? children : ''));
  } else {
    switch (variant) {
      case 'primary':
        styleClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        break;
      case 'danger':
        styleClass = 'bg-rose-50 text-rose-700 border-rose-200';
        break;
      case 'warning':
        styleClass = 'bg-amber-50 text-amber-800 border-amber-200';
        break;
      case 'info':
        styleClass = 'bg-blue-50 text-blue-700 border-blue-200';
        break;
      default:
        styleClass = 'bg-slate-100 text-slate-700 border-slate-200';
    }
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styleClass} ${className}`}
    >
      {children}
    </span>
  );
};
