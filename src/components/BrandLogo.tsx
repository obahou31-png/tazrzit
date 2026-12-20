import React from 'react';

interface BrandLogoProps {
  alt?: string;
  size?: 'header' | 'modal';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  alt = 'TAZRZIT',
  size = 'header',
}) => {
  const wrapperClasses =
    size === 'header'
      ? 'relative inline-flex h-[49px] w-[88px] sm:h-[58px] sm:w-[104px] items-center justify-center overflow-hidden select-none'
      : 'relative inline-flex h-[68px] w-[122px] sm:h-[80px] sm:w-[144px] items-center justify-center overflow-hidden select-none';

  return (
    <span className={wrapperClasses}>
      <img
        src="/assets/aistudio/image_c15be2d7.png"
        alt={alt}
        referrerPolicy="no-referrer"
        className="w-[116%] max-w-none aspect-square shrink-0 object-contain select-none"
      />
    </span>
  );
};
