import React from 'react';
import { Printer } from 'lucide-react';

interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  textClassName?: string;
  className?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  size = 'md',
  showText = false,
  textClassName = '',
  className = '',
}) => {
  const sizeMap = {
    sm: 'w-8 h-8 rounded-lg text-sm',
    md: 'w-10 h-10 rounded-xl text-base',
    lg: 'w-12 h-12 rounded-2xl text-lg',
    xl: 'w-14 h-14 rounded-2xl text-xl',
  };

  const iconSizeMap = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
    xl: 'w-7 h-7',
  };

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div
        className={`${sizeMap[size]} bg-blue-600 text-white flex items-center justify-center font-black shadow-md shadow-blue-600/25 shrink-0`}
      >
        <Printer className={iconSizeMap[size]} />
      </div>

      {showText && (
        <div className={textClassName}>
          <div className="flex items-center gap-2">
            <span className="font-black text-xl tracking-tighter text-slate-900">
              SATSET<span className="text-[#019add]"> PRINT</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
