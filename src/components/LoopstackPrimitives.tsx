import React, { useEffect, useRef } from 'react';
import { Locale } from '../types/sizing';

export const LOOPSTACK_ASSET_BASE_URL =
  'https://api.getlayers.ai/storage/v1/object/public/public/assets/loopstack-f8c64439bf';

export const LOOPSTACK_FLOWER_VIDEO_URL = `${LOOPSTACK_ASSET_BASE_URL}/flower.mp4`;
export const LOOPSTACK_BLACK_GRADIENT_URL = `${LOOPSTACK_ASSET_BASE_URL}/black_gradient.svg`;

interface LoopstackAtmosphereProps {
  active: boolean;
  locale: Locale;
  backgroundVideoUrl?: string;
  fullScreenVideo?: boolean;
}

/**
 * Renders Loopstack's signature atmospheric layers across all non-Home routes:
 * - Fixed ambient background video with dark readability scrim (supports route-specific full-screen override)
 * - Fixed #top-gradient black_gradient.svg fade overlay
 * - LERP physics custom cursor ring + frosted "SAY HELLO!" pill
 */
export const LoopstackAtmosphere: React.FC<LoopstackAtmosphereProps> = ({
  active,
  locale,
  backgroundVideoUrl,
  fullScreenVideo = false,
}) => {
  const glassCardRef = useRef<HTMLDivElement | null>(null);
  const cursorRingRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchOnly = window.matchMedia('(hover: none)').matches;
    if (prefersReducedMotion || isTouchOnly) return;

    const glassCard = glassCardRef.current;
    const cursorRing = cursorRingRef.current;
    if (!glassCard || !cursorRing) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cardX = mouseX;
    let cardY = mouseY;
    let ringX = mouseX;
    let ringY = mouseY;
    let isFirstMove = true;
    let scale = 0;
    let targetScale = 0;
    let isHoveringInteractive = false;
    let rafId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (isFirstMove) {
        cardX = mouseX;
        cardY = mouseY;
        ringX = mouseX;
        ringY = mouseY;
        isFirstMove = false;
        glassCard.classList.add('active');
        cursorRing.classList.add('active');
      }

      const target = e.target as HTMLElement | null;
      const hoveringBtn = Boolean(
        target?.closest('.loopstack-pill-btn, .loopstack-pill-btn-inverted, .hero-btn')
      );

      if (hoveringBtn !== isHoveringInteractive) {
        isHoveringInteractive = hoveringBtn;
        if (hoveringBtn) {
          targetScale = 0;
          cursorRing.classList.add('expanded');
        } else {
          targetScale = 1;
          cursorRing.classList.remove('expanded');
        }
      } else if (!isHoveringInteractive) {
        targetScale = 1;
      }
    };

    const handleMouseLeave = () => {
      targetScale = 0;
    };

    const handleMouseEnter = () => {
      if (!isHoveringInteractive) {
        targetScale = 1;
      }
    };

    document.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    const updatePhysics = () => {
      cardX += (mouseX - cardX) * 0.08;
      cardY += (mouseY - cardY) * 0.08;
      ringX = mouseX;
      ringY = mouseY;
      scale += (targetScale - scale) * 0.15;

      const currentRingScale = cursorRing.classList.contains('expanded') ? 1.6 * scale : scale;

      glassCard.style.transform = `translate3d(${cardX}px, ${cardY}px, 0) translate(-50%, -50%) scale(${scale})`;
      cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${currentRingScale})`;

      rafId = window.requestAnimationFrame(updatePhysics);
    };

    rafId = window.requestAnimationFrame(updatePhysics);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [active]);

  if (!active) return null;

  const pillPrefix =
    locale === 'ar' ? 'مرحباً' : locale === 'zgh' ? 'ⴰⵣⵓⵍ' : locale === 'fr' ? 'Dites' : 'Say';
  const pillSuffix =
    locale === 'ar' ? 'بكم!' : locale === 'zgh' ? 'ⴼⵍⵍⴰⵡⵏ!' : locale === 'fr' ? 'Bonjour!' : 'Hello!';

  const videoSrc = backgroundVideoUrl || LOOPSTACK_FLOWER_VIDEO_URL;

  return (
    <>
      {/* Fixed Ambient Background Video + Readability Scrim */}
      <div
        className={
          fullScreenVideo
            ? 'pointer-events-none fixed inset-0 z-0 h-full w-full overflow-hidden'
            : 'ls-video-container'
        }
        aria-hidden="true"
      >
        <video
          key={videoSrc}
          src={videoSrc}
          autoPlay
          loop
          muted
          playsInline
          className={
            fullScreenVideo
              ? 'block h-full w-full object-cover opacity-75'
              : 'ls-bg-video'
          }
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
        <div
          className={
            fullScreenVideo
              ? 'pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/65'
              : 'pointer-events-none absolute inset-0 bg-gradient-to-b from-black via-black/75 to-black/65'
          }
        />
      </div>

      {/* Fixed Top Black Gradient Blob */}
      {!fullScreenVideo && (
        <img
          src={LOOPSTACK_BLACK_GRADIENT_URL}
          alt=""
          aria-hidden="true"
          className="ls-top-gradient"
        />
      )}

      {/* LERP Custom Cursor Ring & Frosted Glass SAY HELLO! Pill */}
      <div ref={cursorRingRef} className="ls-cursor-ring-outline" aria-hidden="true" />
      <div ref={glassCardRef} className="ls-glass-cursor-card" aria-hidden="true">
        <span className="ls-cursor-card-text">
          <span className="text-white">{pillPrefix}</span> {pillSuffix}
        </span>
      </div>
    </>
  );
};

interface LoopstackWordRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  staggerSec?: number;
  baseDelaySec?: number;
}

/**
 * Word-by-word masked slide-up + blur reveal matching Loopstack's serif headline motion.
 * Preserves connected Arabic ligatures by keeping whole words intact.
 */
export const LoopstackWordReveal: React.FC<LoopstackWordRevealProps> = ({
  text,
  as = 'h1',
  className = '',
  staggerSec = 0.1,
  baseDelaySec = 0.04,
}) => {
  const Tag = as;
  const lines = text.split('\n');
  let wordCounter = 0;

  return (
    <Tag className={className}>
      {lines.map((line, lineIdx) => {
        const words = line.trim().split(/\s+/).filter(Boolean);
        return (
          <React.Fragment key={`line-${lineIdx}`}>
            {lineIdx > 0 && <br />}
            {words.map((word, wIdx) => {
              const delay = baseDelaySec + wordCounter * staggerSec;
              wordCounter += 1;
              return (
                <React.Fragment key={`${word}-${lineIdx}-${wIdx}`}>
                  {wIdx > 0 && ' '}
                  <span className="ls-word-wrapper">
                    <span
                      className="ls-word-inner"
                      style={{ animationDelay: `${delay.toFixed(2)}s` }}
                    >
                      {word}
                    </span>
                  </span>
                </React.Fragment>
              );
            })}
          </React.Fragment>
        );
      })}
    </Tag>
  );
};

interface LoopstackLetterRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'span' | 'div';
  className?: string;
  staggerSec?: number;
}

/**
 * Letter-by-letter masked slide-from-left + blur reveal for giant Latin wordmarks.
 * Falls back cleanly to word reveal if Arabic script is present to preserve cursive shaping.
 */
export const LoopstackLetterReveal: React.FC<LoopstackLetterRevealProps> = ({
  text,
  as = 'h2',
  className = '',
  staggerSec = 0.09,
}) => {
  const Tag = as;
  const hasArabic = /[\u0600-\u06FF]/.test(text);

  if (hasArabic) {
    return <LoopstackWordReveal text={text} as={as === 'span' || as === 'div' ? 'h2' : as} className={className} />;
  }

  const chars = Array.from(text);

  return (
    <Tag className={className}>
      {chars.map((char, idx) => (
        <span key={`${char}-${idx}`} className="ls-letter-wrapper">
          <span
            className="ls-letter-inner"
            style={{ animationDelay: `${(idx * staggerSec).toFixed(2)}s` }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        </span>
      ))}
    </Tag>
  );
};

interface LoopstackPillButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  showNeonDot?: boolean;
  inverted?: boolean;
  icon?: React.ReactNode;
  compact?: boolean;
}

/**
 * Loopstack rounded-full pill CTA button with optional pulsing #39FF14 neon dot.
 */
export const LoopstackPillButton: React.FC<LoopstackPillButtonProps> = ({
  label,
  showNeonDot = false,
  inverted = false,
  icon,
  compact = false,
  className = '',
  ...rest
}) => {
  return (
    <button
      {...rest}
      className={`${
        inverted ? 'loopstack-pill-btn-inverted' : 'loopstack-pill-btn'
      } ${
        compact ? 'px-5 py-2.5 text-xs font-medium' : 'px-7 py-4 text-sm font-medium'
      } tracking-[0.02em] disabled:cursor-not-allowed disabled:opacity-45 ${className}`}
    >
      {icon &&
        (inverted ? (
          icon
        ) : (
          <span
            className="apple-glass-icon inline-flex h-6 w-6 shrink-0 items-center justify-center"
            aria-hidden="true"
          >
            {icon}
          </span>
        ))}
      <span>{label}</span>
      {showNeonDot && <span className="loopstack-blinking-dot" aria-hidden="true" />}
    </button>
  );
};

interface LoopstackEditorialBarProps {
  leftLabel: string;
  rightLabel: string;
  className?: string;
}

export const LoopstackEditorialBar: React.FC<LoopstackEditorialBarProps> = ({
  leftLabel,
  rightLabel,
  className = '',
}) => {
  return (
    <div className={`w-full ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <span className="font-ls-general text-lg font-normal tracking-[-0.015em] text-white sm:text-[1.35rem]">
          {leftLabel}
        </span>
        <span className="font-ls-general text-lg font-normal tracking-[-0.015em] text-white/85 sm:text-[1.35rem]">
          {rightLabel}
        </span>
      </div>
      <hr className="my-5 h-px w-full border-0 bg-white/20" />
    </div>
  );
};
