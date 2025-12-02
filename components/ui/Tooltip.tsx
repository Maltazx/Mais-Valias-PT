import React from 'react';
import { HelpCircle } from 'lucide-react';

interface TooltipProps {
  text?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({ text }) => {
  return (
    <div className="group relative inline-block ml-2 cursor-pointer">
      <HelpCircle className="w-4 h-4 text-navy-900 hover:text-navy-800 transition-colors" />
      {text && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 p-2 bg-gray-800 text-white text-xs rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 text-center">
          {text}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
        </div>
      )}
    </div>
  );
};