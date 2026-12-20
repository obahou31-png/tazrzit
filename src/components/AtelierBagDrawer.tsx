import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { formatMad } from '../data/sizingData';
import { TRANSLATIONS } from '../data/translations';
import { CartBagItem } from '../types/marketplace';
import { Locale } from '../types/sizing';

interface AtelierBagDrawerProps {
  isOpen: boolean;
  locale: Locale;
  items: CartBagItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, sizeSummary: string, delta: number) => void;
  onRemoveItem: (productId: string, sizeSummary: string) => void;
  onClearBag: () => void;
  onCheckout: () => void;
}

export const AtelierBagDrawer: React.FC<AtelierBagDrawerProps> = ({
  isOpen,
  locale,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
  onCheckout,
}) => {
  const t = TRANSLATIONS[locale];
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const isRtl = locale === 'ar';
  const totalMad = items.reduce((acc, item) => acc + item.priceMad * item.quantity, 0);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0B0C0E]/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={t.bagTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`flex h-full w-full max-w-md flex-col bg-[#131518] text-[#F0F2F5] shadow-2xl ${
          isRtl ? 'border-e border-[#2D3138]' : 'border-s border-[#2D3138]'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#2D3138] px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="apple-glass-squircle flex h-9 w-9 items-center justify-center rounded-[11px]" aria-hidden="true">
              <ShoppingBag className="h-4 w-4 text-[#DFC080]" aria-hidden="true" />
            </span>
            <h2 className="font-display text-2xl font-medium text-[#F0F2F5]">
              {t.bagTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="apple-glass-icon flex h-10 w-10 cursor-pointer items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {items.length === 0 ? (
            <div className="border border-[#2D3138] bg-[#1B1D22] p-6 text-sm leading-relaxed text-[#C2C8D0]">
              {t.bagEmpty}
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.sizeSummary}`}
                  className="flex gap-4 border border-[#2D3138] bg-[#1B1D22] p-4"
                >
                  <img
                    src={item.imagePath}
                    alt={item.title[locale]}
                    referrerPolicy="no-referrer"
                    className="h-20 w-20 shrink-0 border border-[#2D3138] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-data text-[11px] text-[#C9A661]">{item.sku}</p>
                        <h3 className="font-display text-lg font-semibold leading-snug text-[#F0F2F5]">
                          {item.title[locale]}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.sizeSummary)}
                        aria-label={t.bagRemove}
                        className="apple-glass-icon flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center text-white/70 hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1.5 font-data text-xs text-[#C2C8D0]">
                      {item.sizeSummary || item.variant}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#2D3138] bg-[#0B0C0E] p-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.sizeSummary, -1)}
                          aria-label={t.decreaseSize}
                          className="apple-glass-icon flex h-8 w-8 cursor-pointer items-center justify-center"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-data px-3 text-xs text-[#F0F2F5]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.sizeSummary, 1)}
                          aria-label={t.increaseSize}
                          className="apple-glass-icon flex h-8 w-8 cursor-pointer items-center justify-center"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-data text-sm font-medium text-[#DFC080]">
                        {formatMad(item.priceMad * item.quantity, locale)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#2D3138] bg-[#0B0C0E] px-6 py-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#C2C8D0]">{t.bagTotal}</span>
              <span className="font-data text-lg font-semibold text-[#DFC080]">
                {formatMad(totalMad, locale)}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#8E95A0]">{t.bagCheckoutNote}</p>
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={onClearBag}
                className="cursor-pointer border border-[#2D3138] bg-[#1B1D22] px-4 py-3 text-xs font-medium text-[#F0F2F5] transition-colors hover:border-[#C9A661]"
              >
                {t.bagClear}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCheckout();
                }}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 border border-[#C9A661] bg-[#C9A661] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080]"
              >
                <span>{mt.checkoutTitle}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
