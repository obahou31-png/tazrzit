import React, { useState } from 'react';
import { Check, Clock, Mail, MapPin, Ruler, Send } from 'lucide-react';
import { IMG_CRAFT, IMG_HERO } from '../data/catalogSeed';
import { TRANSLATIONS } from '../data/translations';
import { submitConciergeInquiry } from '../services/marketplaceService';
import { JewelryCategory, Locale } from '../types/sizing';
import {
  LoopstackEditorialBar,
  LoopstackPillButton,
  LoopstackWordReveal,
} from './LoopstackPrimitives';
import { WhatsAppIcon } from './WhatsAppButton';

interface AboutPageProps {
  locale: Locale;
  onOpenSizeGuide: (category?: JewelryCategory) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ locale, onOpenSizeGuide }) => {
  const st = TRANSLATIONS[locale];

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <LoopstackWordReveal
          as="h1"
          text={st.craftSectionTitle}
          className="font-ls-serif text-4xl font-normal leading-[1.15] tracking-[-0.015em] text-white sm:text-5xl"
        />
        <LoopstackEditorialBar
          leftLabel={st.atelierEyebrow}
          rightLabel="Tiznit · Anti-Atlas"
          className="mt-8 text-start"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 overflow-hidden rounded-2xl border border-white/18 bg-black/80 lg:grid-cols-12">
        <div className="flex flex-col justify-between p-8 sm:p-12 lg:col-span-6">
          <div>
            <p className="inline-flex items-center gap-2 font-ls-outfit text-xs uppercase tracking-widest text-white/60">
              <span className="h-1.5 w-1.5 rounded-full bg-[#39FF14]" aria-hidden="true" />
              <span>{st.atelierEyebrow}</span>
            </p>
            <p className="mt-5 font-ls-serif text-2xl leading-relaxed text-white sm:text-3xl">
              Rooted in the silversmithing guilds of Tiznit and the Anti-Atlas, TAZRZIT unites centuries-old Amazigh fibula geometry, niello engraving, and 18k gold granulation with contemporary precision sizing.
            </p>
          </div>

          <div className="mt-8">
            <LoopstackPillButton
              type="button"
              onClick={() => onOpenSizeGuide('ring')}
              label={st.openSizeGuide}
              icon={<Ruler className="h-4 w-4" />}
              showNeonDot
            />
          </div>
        </div>
        <div className="bg-[#050506] p-3 lg:col-span-6">
          <img
            src={IMG_HERO}
            alt="TAZRZIT Heritage"
            referrerPolicy="no-referrer"
            className="h-full min-h-[300px] w-full rounded-xl object-cover"
          />
        </div>
      </div>

      <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {st.craftCards.map((card, idx) => (
          <div
            key={card.title}
            className="rounded-2xl border border-white/18 bg-black/80 p-7 transition-colors hover:border-white/40"
          >
            <span className="font-data text-xs text-[#39FF14]">0{idx + 1}</span>
            <h2 className="font-ls-serif mt-2 text-2xl font-normal text-white">{card.title}</h2>
            <p className="mt-3 font-ls-outfit text-xs leading-relaxed text-white/65">{card.body}</p>
          </div>
        ))}
      </section>

      <section className="mt-10 grid grid-cols-1 items-center gap-8 rounded-2xl border border-white/18 bg-black/80 p-6 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <img
            src={IMG_CRAFT}
            alt="Tiznit Silversmith Bench"
            referrerPolicy="no-referrer"
            className="aspect-[4/3] w-full rounded-xl border border-white/15 object-cover"
          />
        </div>
        <div className="lg:col-span-7">
          <h2 className="font-ls-serif text-3xl font-normal text-white">
            {st.contactWorkshopLabel} · Tiznit 85000
          </h2>
          <p className="mt-4 font-ls-outfit text-sm leading-relaxed text-white/70">
            Every piece is hammered, hand-chiseled, hallmarked 925, and inspected before insured dispatch from Morocco to collectors worldwide.
          </p>
        </div>
      </section>
    </main>
  );
};

interface ContactPageProps {
  locale: Locale;
}

export const ContactPage: React.FC<ContactPageProps> = ({ locale }) => {
  const st = TRANSLATIONS[locale];
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [topicIdx, setTopicIdx] = useState(0);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      await submitConciergeInquiry({
        name,
        contact,
        topic: st.contactTopics[topicIdx] || st.contactTopics[0],
        message,
      });
      setSubmitted(true);
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <LoopstackWordReveal
          as="h1"
          text={st.contactTitle}
          className="font-ls-serif text-4xl font-normal leading-[1.15] tracking-[-0.015em] text-white sm:text-5xl"
        />
        <LoopstackEditorialBar
          leftLabel={st.contactEyebrow}
          rightLabel="concierge@tazrzit.ma"
          className="mt-8 text-start"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/18 bg-black/80 p-7 lg:col-span-5">
          <p className="font-ls-outfit text-sm leading-relaxed text-white/75">{st.contactSubtitle}</p>

          <dl className="mt-8 space-y-5 border-t border-white/15 pt-6 font-ls-outfit text-xs">
            <div className="flex items-start gap-3">
              <span className="apple-glass-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]" aria-hidden="true">
                <MapPin className="h-4 w-4 text-[#39FF14]" />
              </span>
              <div>
                <dt className="text-white/45">{st.contactWorkshopLabel}</dt>
                <dd className="mt-0.5 font-medium text-white">{st.contactWorkshopValue}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="apple-glass-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]" aria-hidden="true">
                <MapPin className="h-4 w-4 text-white/85" />
              </span>
              <div>
                <dt className="text-white/45">{st.contactSalonLabel}</dt>
                <dd className="mt-0.5 font-medium text-white">{st.contactSalonValue}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="apple-glass-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]" aria-hidden="true">
                <Mail className="h-4 w-4 text-white/85" />
              </span>
              <div>
                <dt className="text-white/45">{st.contactEmailLabel}</dt>
                <dd className="font-data mt-0.5 font-medium text-white">concierge@tazrzit.ma</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="apple-glass-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]" aria-hidden="true">
                <Clock className="h-4 w-4 text-white/85" />
              </span>
              <div>
                <dt className="text-white/45">{st.contactHoursLabel}</dt>
                <dd className="mt-0.5 font-medium text-white">{st.contactHoursValue}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="apple-glass-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px]" aria-hidden="true">
                <WhatsAppIcon variant="silver" className="h-4 w-4" />
              </span>
              <div>
                <dt className="text-white/45">{st.whatsappLabel}</dt>
                <dd className="mt-0.5">
                  <a
                    href={`https://wa.me/212528860000?text=${encodeURIComponent(st.whatsappGreeting)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#39FF14] hover:underline"
                  >
                    {st.whatsappOpenChat}
                  </a>
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-white/18 bg-black/80 p-7 sm:p-9 lg:col-span-7">
          {submitted ? (
            <div className="py-8">
              <div className="inline-flex items-center gap-2 font-ls-outfit text-sm font-medium text-[#39FF14]">
                <Check className="h-4 w-4" />
                <span>{st.contactSuccessTitle}</span>
              </div>
              <p className="mt-3 font-ls-outfit text-sm text-white/75">{st.contactSuccessBody}</p>
              <LoopstackPillButton
                type="button"
                compact
                onClick={() => setSubmitted(false)}
                label={st.contactReset}
                className="mt-6"
              />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 font-ls-outfit">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-white/75">
                    {st.contactFormName}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/18 bg-black px-4 py-3 text-sm text-white focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/75">
                    {st.contactFormEmail}
                  </label>
                  <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/18 bg-black px-4 py-3 text-sm text-white focus:border-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/75">
                  {st.contactFormTopic}
                </label>
                <select
                  value={topicIdx}
                  onChange={(e) => setTopicIdx(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-white/18 bg-black px-4 py-3 text-sm text-white focus:border-white focus:outline-none"
                >
                  {st.contactTopics.map((t, i) => (
                    <option key={t} value={i}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/75">
                  {st.contactFormMessage}
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={st.contactFormMessagePlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-white/18 bg-black px-4 py-3 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>

              {errorMsg && <p className="text-xs text-[#E07A7A]">{errorMsg}</p>}

              <LoopstackPillButton
                type="submit"
                disabled={submitting}
                label={st.contactSubmit}
                icon={<Send className="h-4 w-4" />}
                showNeonDot
              />
            </form>
          )}
        </div>
      </div>
    </main>
  );
};
