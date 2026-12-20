import React, { useId, useState } from 'react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { TRANSLATIONS } from '../data/translations';
import { AppliedSizeSelection, JewelryPiece, Locale } from '../types/sizing';
import { formatAppliedSummary } from './AtelierShowcase';

interface WhatsAppButtonProps {
  locale: Locale;
  activePiece: JewelryPiece;
  appliedSize?: AppliedSizeSelection;
}

export const WhatsAppIcon: React.FC<{
  className?: string;
  variant?: 'current' | 'silver';
}> = ({ className = 'h-5 w-5', variant = 'current' }) => {
  const gradId = useId();
  const isSilver = variant === 'silver';

  return (
    <svg
      viewBox="0 0 24 24"
      fill={isSilver ? `url(#${gradId})` : 'currentColor'}
      className={className}
      aria-hidden="true"
    >
      {isSilver && (
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="28%" stopColor="#E6ECF5" />
            <stop offset="52%" stopColor="#9DA7B8" />
            <stop offset="76%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#B8C2D1" />
          </linearGradient>
        </defs>
      )}
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.77 14.01c-.24.68-1.39 1.3-1.93 1.38-.51.08-1.15.11-1.86-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.38.79-.38.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.83 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.01 2.09 1.33 2.39 1.48.3.15.47.12.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.08.12.08.7-.16 1.38z" />
    </svg>
  );
};

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({
  locale,
  activePiece,
  appliedSize,
}) => {
  const t = TRANSLATIONS[locale];
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const sizeInfo = appliedSize
    ? ` (${formatAppliedSummary(appliedSize, locale)})`
    : '';
  const messageText = `${t.whatsappGreeting} ${activePiece.title[locale]} [${activePiece.sku}]${sizeInfo}`;
  const whatsappUrl = `https://wa.me/212528860000?text=${encodeURIComponent(messageText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="fixed bottom-5 end-5 z-40 flex flex-col items-end gap-3">
      {isOpen && (
        <div
          role="dialog"
          aria-label={t.whatsappTitle}
          className="w-80 border border-[#C9A661] bg-[#131518] p-4 text-[#F0F2F5] shadow-2xl"
        >
          <div className="flex items-start justify-between gap-2 border-b border-[#2D3138] pb-3">
            <div className="flex items-center gap-2.5">
              <span className="apple-glass-squircle flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px]">
                <WhatsAppIcon variant="silver" className="h-4 w-4" />
              </span>
              <h3 className="text-xs font-semibold text-[#F0F2F5]">{t.whatsappTitle}</h3>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label={t.closeLabel}
              className="apple-glass-icon flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#C2C8D0]">
            {t.whatsappSubtitle}
          </p>

          <div className="mt-3 border border-[#2D3138] bg-[#0B0C0E] p-3 text-xs leading-relaxed text-[#DFC080]">
            {messageText}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-1.5 border border-[#C9A661] bg-[#C9A661] px-3 py-2 text-xs font-semibold text-[#0B0C0E] transition-colors hover:bg-[#DFC080]"
            >
              <span>{t.whatsappOpenChat}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={t.whatsappCopy}
              className="cursor-pointer inline-flex items-center gap-1 border border-[#2D3138] bg-[#1B1D22] px-3 py-2 text-xs font-medium text-[#F0F2F5] transition-colors hover:border-[#C9A661]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#DFC080]" aria-hidden="true" />
                  <span>{t.whatsappCopied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#C9A661]" aria-hidden="true" />
                  <span>{t.whatsappCopy}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={t.whatsappLabel}
        aria-expanded={isOpen}
        className="apple-glass-squircle flex h-12 w-12 cursor-pointer items-center justify-center rounded-[16px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6ECF5]"
      >
        <WhatsAppIcon
          variant="silver"
          className="h-6 w-6"
        />
      </button>
    </div>
  );
};
