import React, { useState } from 'react';

interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg' | 'xl', string> = {
  sm: 'w-9 h-9 rounded-full',
  md: 'w-11 h-11 rounded-full',
  lg: 'w-14 h-14 rounded-full',
  xl: 'w-16 h-16 sm:w-20 sm:h-20 rounded-full',
};

export const AppLogo: React.FC<AppLogoProps> = ({ size = 'md' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div
        className={`${SIZE_CLASSES[size]} bg-[#0F2942] text-white flex items-center justify-center shrink-0 select-none border border-amber-400/60`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="w-7 h-7">
          <path d="M32 12 L48 26 H16 Z" fill="#FFFFFF" />
          <rect x="20" y="30" width="6" height="20" fill="#D97706" />
          <rect x="29" y="28" width="6" height="22" fill="#D97706" />
          <rect x="38" y="30" width="6" height="20" fill="#D97706" />
          <rect x="16" y="52" width="32" height="3" fill="#FFFFFF" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={`${import.meta.env.BASE_URL}app-logo.png`}
      alt="Tax Calculator by S R Angadi Emblem"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${SIZE_CLASSES[size]} shrink-0 object-cover bg-white shadow-sm ring-1 ring-amber-400/50`}
    />
  );
};
