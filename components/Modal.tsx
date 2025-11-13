"use client";

import { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  type?: 'info' | 'warning' | 'error' | 'success';
  showCloseButton?: boolean;
}

export default function Modal({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  type = 'info',
  showCloseButton = true 
}: ModalProps) {
  if (!isOpen) return null;

  const getIconAndColors = () => {
    switch (type) {
      case 'success':
        return {
          icon: '✅',
          bgColor: 'bg-green-100',
          borderColor: 'border-green-200',
          iconBg: 'bg-green-100',
          iconColor: 'text-green-600'
        };
      case 'warning':
        return {
          icon: '⚠️',
          bgColor: 'bg-orange-100',
          borderColor: 'border-orange-200',
          iconBg: 'bg-orange-100',
          iconColor: 'text-orange-600'
        };
      case 'error':
        return {
          icon: '❌',
          bgColor: 'bg-red-100',
          borderColor: 'border-red-200',
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600'
        };
      default:
        return {
          icon: 'ℹ️',
          bgColor: 'bg-blue-100',
          borderColor: 'border-blue-200',
          iconBg: 'bg-blue-100',
          iconColor: 'text-blue-600'
        };
    }
  };

  const { icon, bgColor, borderColor, iconBg, iconColor } = getIconAndColors();

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl max-w-md w-full border border-white/20 animate-in zoom-in-95 duration-200">
        <div className="p-8">
          <div className="flex items-center mb-6">
            <div className="flex-shrink-0">
              <div className={`w-12 h-12 ${iconBg} rounded-2xl flex items-center justify-center`}>
                <span className="text-2xl">{icon}</span>
              </div>
            </div>
            <div className="ml-4 flex-1">
              <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
            </div>
            {showCloseButton && (
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            )}
          </div>
          
          <div className={`${bgColor} border ${borderColor} rounded-xl p-4 mb-6`}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

