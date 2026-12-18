import React, { useRef, useState } from 'react';
import { ArrowUpRight, Pause, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { Locale } from '../types/sizing';

export const ATELIER_CAMPAIGN_VIDEO_URL =
  '/assets/aistudio/From_Klickpin.com-_1118933469913915174-pin-id-1118933469913915174_bd603184.mp4';

interface AtelierVideoSpotlightProps {
  locale: Locale;
  compact?: boolean;
  onExploreCuff?: () => void;
}

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    cta: string;
    mute: string;
    unmute: string;
    play: string;
    pause: string;
  }
> = {
  en: {
    eyebrow: 'Atelier Film · Tiznit',
    title: 'Dabalij Silver & Coral Cuff',
    cta: 'Shop Cuffs',
    mute: 'Mute video sound',
    unmute: 'Unmute video sound',
    play: 'Play atelier film',
    pause: 'Pause atelier film',
  },
  fr: {
    eyebrow: 'Film d’Atelier · Tiznit',
    title: 'Manchette Dabalij Argent & Corail',
    cta: 'Voir les Manchettes',
    mute: 'Couper le son',
    unmute: 'Activer le son',
    play: 'Lire le film',
    pause: 'Mettre en pause',
  },
  ar: {
    eyebrow: 'عرض المحترف · تيزنيت',
    title: 'أساور الدباليج بالفضة والمرجان',
    cta: 'تصفح الأساور',
    mute: 'كتم الصوت',
    unmute: 'تشغيل الصوت',
    play: 'تشغيل الفيديو',
    pause: 'إيقاف مؤقت',
  },
};

export const AtelierVideoSpotlight: React.FC<AtelierVideoSpotlightProps> = ({
  locale,
  compact = false,
  onExploreCuff,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const t = COPY[locale];

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  return (
    <div
      className={`group relative overflow-hidden border border-[#C9A661]/55 bg-[#0B0C0E] shadow-2xl ${
        compact ? 'aspect-[4/5] max-h-[340px] w-full' : 'aspect-[9/13] max-h-[460px] w-full max-w-[340px]'
      }`}
    >
      <video
        ref={videoRef}
        src={ATELIER_CAMPAIGN_VIDEO_URL}
        autoPlay
        loop
        muted={isMuted}
        playsInline
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="h-full w-full object-cover object-center brightness-[0.94] contrast-[1.07] saturate-[0.92] sepia-[0.12] transition-transform duration-700 group-hover:scale-[1.02]"
      />

      {/* Obsidian & Antique Gold Color-Harmonization Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/20 to-[#0B0C0E]/70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0B0C0E]/55 via-transparent to-[#C9A661]/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#C9A661]/25"
      />

      {/* Top Subtle Eyebrow & Controls */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3">
        <span className="inline-flex items-center gap-1.5 border border-[#C9A661]/45 bg-[#0B0C0E]/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#DFC080] backdrop-blur-xs">
          <Sparkles className="h-3 w-3 text-[#C9A661]" aria-hidden="true" />
          <span>{t.eyebrow}</span>
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? t.pause : t.play}
            title={isPlaying ? t.pause : t.play}
            className="flex h-8 w-8 cursor-pointer items-center justify-center border border-[#C9A661]/50 bg-[#0B0C0E]/85 text-[#F5F0E8] transition-colors hover:border-[#DFC080] hover:text-[#DFC080]"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? t.unmute : t.mute}
            title={isMuted ? t.unmute : t.mute}
            className="flex h-8 w-8 cursor-pointer items-center justify-center border border-[#C9A661]/50 bg-[#0B0C0E]/85 text-[#F5F0E8] transition-colors hover:border-[#DFC080] hover:text-[#DFC080]"
          >
            {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#DFC080]" />}
          </button>
        </div>
      </div>

      {/* Bottom Harmonized Luxury Caption & CTA */}
      <div className="absolute inset-x-0 bottom-0 p-4">
        <p className="font-display text-lg font-semibold leading-snug text-[#F5F0E8] drop-shadow">
          {t.title}
        </p>
        {onExploreCuff && (
          <button
            type="button"
            onClick={onExploreCuff}
            className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 border border-[#C9A661] bg-[#131518]/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#DFC080] transition-colors hover:bg-[#C9A661] hover:text-[#0B0C0E]"
          >
            <span>{t.cta}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
};
