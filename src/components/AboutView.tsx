import React, { useState } from 'react';
import { ChevronDown, FileText, LifeBuoy, ShieldCheck, ShoppingBag, X, Zap } from 'lucide-react';
import { AppCopy } from '../i18n';

interface AboutViewProps {
  copy: AppCopy['about'];
  onGoToPurchases: () => void;
  onGoToSupport: () => void;
}

type LegalDocType = 'terms' | 'privacy' | 'cookies' | 'legal' | null;

export default function AboutView({
  copy,
  onGoToPurchases,
  onGoToSupport,
}: AboutViewProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocType>(null);

  const pillarIcons = [Zap, ShieldCheck, LifeBuoy];

  const legalContent: Record<NonNullable<LegalDocType>, { title: string; text: string }> = {
    terms: {
      title: copy.legalDocs.termsTitle,
      text: copy.legalDocs.termsText,
    },
    privacy: {
      title: copy.legalDocs.privacyTitle,
      text: copy.legalDocs.privacyText,
    },
    cookies: {
      title: copy.legalDocs.cookiesTitle,
      text: copy.legalDocs.cookiesText,
    },
    legal: {
      title: copy.legalDocs.legalTitle,
      text: copy.legalDocs.legalText,
    },
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#F4F5F7]">
          {copy.title}
        </h1>
        <p className="text-sm text-[#8E939D]">{copy.subtitle}</p>
      </div>

      {/* Intro Card */}
      <section className="bg-[#191B1F] border border-[#252830] rounded-sm p-6 sm:p-8 space-y-4">
        <h2 className="font-[var(--font-display)] text-xl sm:text-2xl font-bold uppercase tracking-wide text-[#B4FF00]">
          {copy.introTitle}
        </h2>
        <p className="text-sm sm:text-[15px] text-[#D1D5DB] leading-relaxed max-w-3xl">
          {copy.introBody}
        </p>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onGoToPurchases}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-sm tracking-wider uppercase transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={2.3} />
            <span>{copy.ctaBuy}</span>
          </button>

          <button
            type="button"
            onClick={onGoToSupport}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#141519] border border-[#2E323B] hover:border-[#B4FF00] text-[#F4F5F7] hover:text-[#B4FF00] font-[var(--font-display)] font-bold text-sm tracking-wider uppercase transition-colors cursor-pointer"
          >
            <LifeBuoy className="w-4 h-4" />
            <span>{copy.ctaSupport}</span>
          </button>
        </div>

        <div className="pt-4 border-t border-[#23262E] text-xs text-[#8E939D] flex flex-wrap items-center gap-2">
          <span>{copy.supportContactsLabel}</span>
          <a href="mailto:araeze67@gmail.com" className="font-[var(--font-mono)] text-[#B4FF00] hover:underline font-semibold">
            araeze67@gmail.com
          </a>
        </div>
      </section>

      {/* Legal Documents Accordion / Buttons Section */}
      <section className="space-y-3">
        <h2 className="font-[var(--font-display)] text-xl font-bold uppercase tracking-wide text-[#F4F5F7]">
          {copy.legalSectionTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { id: 'terms' as LegalDocType, label: copy.legalDocs.termsBtn },
            { id: 'privacy' as LegalDocType, label: copy.legalDocs.privacyBtn },
            { id: 'cookies' as LegalDocType, label: copy.legalDocs.cookiesBtn },
            { id: 'legal' as LegalDocType, label: copy.legalDocs.legalBtn },
          ].map((doc) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => setActiveLegalDoc(doc.id)}
              className="w-full bg-[#191B1F] border border-[#252830] hover:border-[#B4FF00] rounded-sm p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer group"
            >
              <span className="flex items-center gap-2.5 text-sm font-semibold text-[#F4F5F7] group-hover:text-[#B4FF00]">
                <FileText className="w-4 h-4 text-[#8E939D] group-hover:text-[#B4FF00] shrink-0" />
                <span>{doc.label}</span>
              </span>
              <span className="text-xs text-[#8E939D] group-hover:text-[#B4FF00]">{copy.legalDocs.openBtn}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {copy.pillars.map((pillar, idx) => {
          const Icon = pillarIcons[idx % pillarIcons.length];
          return (
            <div
              key={pillar.title}
              className="bg-[#191B1F] border border-[#252830] rounded-sm p-5 space-y-2.5"
            >
              <div className="w-9 h-9 rounded-sm bg-[#B4FF00]/10 border border-[#B4FF00]/30 flex items-center justify-center text-[#B4FF00]">
                <Icon className="w-4 h-4" />
              </div>
              <h3 className="font-[var(--font-display)] text-lg font-bold uppercase tracking-wide text-[#F4F5F7]">
                {pillar.title}
              </h3>
              <p className="text-sm text-[#8E939D] leading-relaxed">{pillar.desc}</p>
            </div>
          );
        })}
      </div>

      {/* FAQ Accordion */}
      <section className="space-y-3">
        <h2 className="font-[var(--font-display)] text-xl font-bold uppercase tracking-wide text-[#F4F5F7]">
          {copy.faqTitle}
        </h2>
        <div className="bg-[#191B1F] border border-[#252830] rounded-sm divide-y divide-[#23262E]">
          {copy.faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#1E2026]/60 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[#F4F5F7]">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#B4FF00] shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#B4B9C2] leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Legal Document Modal */}
      {activeLegalDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setActiveLegalDoc(null)}
          />
          <div className="relative z-10 w-full max-w-2xl bg-[#141519] border border-[#252830] border-t-2 border-t-[#B4FF00] rounded-sm shadow-[0_16px_40px_rgba(0,0,0,0.85)] max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#22252C]">
              <h3 className="font-[var(--font-display)] text-lg font-bold uppercase tracking-wide text-[#F4F5F7]">
                {legalContent[activeLegalDoc].title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                className="p-1.5 text-[#8E939D] hover:text-[#F4F5F7] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-sm text-[#B4B9C2] leading-relaxed whitespace-pre-line scrollbar-thin">
              {legalContent[activeLegalDoc].text}
            </div>
            <div className="px-6 py-4 border-t border-[#22252C] flex justify-end">
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                className="px-5 py-2 rounded-sm bg-[#B4FF00] hover:bg-[#A3EB00] text-[#0D0E11] font-[var(--font-display)] font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer"
              >
                {copy.legalDocs.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
