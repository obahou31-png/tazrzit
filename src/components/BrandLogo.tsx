import React from 'react';

interface BrandLogoProps {
  alt?: string;
  size?: 'header' | 'modal';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  alt = 'TAZRZIT',
  size = 'header',
}) => {
  const sizeClasses =
    size === 'header'
      ? 'h-14 sm:h-16 w-auto object-contain select-none'
      : 'h-20 sm:h-24 w-auto object-contain select-none';

  return (
    <img
      src="/assets/aistudio/tazrzit_logo_nobg.png"
      alt={alt}
      referrerPolicy="no-referrer"
      className={sizeClasses}
    />
  );
};
