import React, { useState } from 'react';
import { Check, Clock, Mail, MapPin, Ruler, Send } from 'lucide-react';
import { IMG_CRAFT, IMG_HERO } from '../data/catalogSeed';
import { TRANSLATIONS } from '../data/translations';
import { submitConciergeInquiry } from '../services/marketplaceService';
import { JewelryCategory, Locale } from '../types/sizing';
import { WhatsAppIcon } from './WhatsAppButton';

interface AboutPageProps {
  locale: Locale;
  onOpenSizeGuide: (category?: JewelryCategory) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ locale, onOpenSizeGuide }) => {
  const st = TRANSLATIONS[locale];

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 border border-[#2D3138] bg-[#131518] lg:grid-cols-12">
        <div className="p-8 sm:p-12 lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#DFC080]">
            {st.atelierEyebrow}
          </p>
          <h1 className="font-display mt-3 text-4xl font-semibold text-[#F5F0E8]">
            {st.craftSectionTitle}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#D9C8AD]">
            Rooted in the silversmithing guilds of Tiznit and the Anti-Atlas, TAZRZIT unites centuries-old Amazigh fibula geometry, niello engraving, and 18k gold granulation with contemporary precision sizing.
          </p>
          <button
            type="button"
            onClick={() => onOpenSizeGuide('ring')}
            className="mt-6 inline-flex cursor-pointer items-center gap-2 border border-[#C9A661] bg-[#C9A661] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080]"
          >
            <Ruler className="h-4 w-4" />
            <span>{st.openSizeGuide}</span>
          </button>
        </div>
        <div className="bg-[#0B0C0E] lg:col-span-6">
          <img
            src={IMG_HERO}
            alt="TAZRZIT Heritage"
            referrerPolicy="no-referrer"
            className="h-full min-h-[280px] w-full object-cover"
          />
        </div>
      </div>

      <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {st.craftCards.map((card) => (
          <div key={card.title} className="border border-[#2D3138] bg-[#131518] p-6">
            <h2 className="font-display text-xl font-semibold text-[#DFC080]">{card.title}</h2>
            <p className="mt-3 text-xs leading-relaxed text-[#C2C8D0]">{card.body}</p>
          </div>
        ))}
      </section>

      <section className="mt-12 grid grid-cols-1 items-center gap-8 border border-[#2D3138] bg-[#131518] p-6 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <img
            src={IMG_CRAFT}
            alt="Tiznit Silversmith Bench"
            referrerPolicy="no-referrer"
            className="aspect-[4/3] w-full border border-[#2D3138] object-cover"
          />
        </div>
        <div className="lg:col-span-7">
          <h2 className="font-display text-2xl font-semibold text-[#F5F0E8]">
            {st.contactWorkshopLabel} · Tiznit 85000
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#C2C8D0]">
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
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#DFC080]">
            {st.contactEyebrow}
          </p>
          <h1 className="font-display mt-2 text-4xl font-semibold text-[#F5F0E8]">
            {st.contactTitle}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#C2C8D0]">{st.contactSubtitle}</p>

          <dl className="mt-8 space-y-4 border-t border-[#2D3138] pt-6 text-xs">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-[#C9A661]" />
              <div>
                <dt className="text-[#8E95A0]">{st.contactWorkshopLabel}</dt>
                <dd className="mt-0.5 font-medium text-[#F5F0E8]">{st.contactWorkshopValue}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-[#C9A661]" />
              <div>
                <dt className="text-[#8E95A0]">{st.contactSalonLabel}</dt>
                <dd className="mt-0.5 font-medium text-[#F5F0E8]">{st.contactSalonValue}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-[#C9A661]" />
              <div>
                <dt className="text-[#8E95A0]">{st.contactEmailLabel}</dt>
                <dd className="font-data mt-0.5 font-medium text-[#DFC080]">concierge@tazrzit.ma</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 text-[#C9A661]" />
              <div>
                <dt className="text-[#8E95A0]">{st.contactHoursLabel}</dt>
                <dd className="mt-0.5 font-medium text-[#F5F0E8]">{st.contactHoursValue}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <WhatsAppIcon className="mt-0.5 h-4 w-4 text-[#C9A661]" />
              <div>
                <dt className="text-[#8E95A0]">{st.whatsappLabel}</dt>
                <dd className="mt-0.5">
                  <a
                    href={`https://wa.me/212528860000?text=${encodeURIComponent(st.whatsappGreeting)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#DFC080] hover:underline"
                  >
                    {st.whatsappOpenChat}
                  </a>
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="border border-[#2D3138] bg-[#131518] p-6 sm:p-8 lg:col-span-7">
          {submitted ? (
            <div className="py-8">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#DFC080]">
                <Check className="h-4 w-4" />
                <span>{st.contactSuccessTitle}</span>
              </div>
              <p className="mt-3 text-sm text-[#C2C8D0]">{st.contactSuccessBody}</p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-6 cursor-pointer border border-[#2D3138] bg-[#1B1D22] px-4 py-2 text-xs font-medium text-[#F5F0E8]"
              >
                {st.contactReset}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#C2C8D0]">
                    {st.contactFormName}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#C2C8D0]">
                    {st.contactFormEmail}
                  </label>
                  <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#C2C8D0]">
                  {st.contactFormTopic}
                </label>
                <select
                  value={topicIdx}
                  onChange={(e) => setTopicIdx(Number(e.target.value))}
                  className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
                >
                  {st.contactTopics.map((t, i) => (
                    <option key={t} value={i}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#C2C8D0]">
                  {st.contactFormMessage}
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={st.contactFormMessagePlaceholder}
                  className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
                />
              </div>

              {errorMsg && <p className="text-xs text-[#E07A7A]">{errorMsg}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex cursor-pointer items-center gap-2 border border-[#C9A661] bg-[#C9A661] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{st.contactSubmit}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
};
