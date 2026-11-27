'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Instagram, ChevronDown } from 'lucide-react';

// Luxury Jewellery palette
// Royal burgundy footer with ivory text and gold accents. Keep in sync with Footer.
const BURGUNDY = '#650018';
const ACCENT = '#D4AF37'; // gold
const TEXT = '#F8F3E9'; // ivory
const CHAMPAGNE = '#E8D8B5';
const TEXT_SOFT = 'rgba(248,243,233,0.74)';
const LINE = 'rgba(212,175,55,0.35)';

// Formats an Indian number for display: 9092955054 or 919092955054 -> +91 90929 55054
function formatPhone(num = '') {
  const digits = String(num).replace(/\D/g, '');
  const local = digits.length > 10 ? digits.slice(-10) : digits;
  if (local.length !== 10) return num;
  return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
}

// Actual WhatsApp glyph (brand mark) — lucide's MessageCircle is a generic
// chat bubble, not the real logo, so this is an inline SVG instead.
function WhatsAppIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.29.173-1.414-.074-.124-.272-.198-.57-.347M12.05 21.785h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884M20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.36.101 11.943c0 2.105.549 4.16 1.595 5.974L0 24l6.223-1.633a11.9 11.9 0 005.822 1.485h.005c6.582 0 11.94-5.36 11.943-11.943a11.87 11.87 0 00-3.473-8.46" />
    </svg>
  );
}

function AccordionSection({ id, title, openSection, onToggle, children }) {
  const isOpen = openSection === id;
  return (
    <div className="fl-section border-b sm:border-0" style={{ borderColor: LINE }}>
      <button
        type="button"
        onClick={() => onToggle(id)}
        aria-expanded={isOpen}
        aria-controls={`fl-panel-${id}`}
        className="w-full flex items-center justify-between py-3.5 sm:py-0 sm:mb-5 sm:pointer-events-none sm:cursor-default"
      >
        <span className="flex items-center gap-2.5 font-medium text-[11px] tracking-[0.24em] uppercase" style={{ color: ACCENT }}>
          <span className="fl-diamond" aria-hidden="true" />
          {title}
        </span>
        <ChevronDown
          size={14}
          className="sm:hidden transition-transform duration-300"
          style={{ color: ACCENT, transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </button>

      {/* Animated open/close on mobile; always open on desktop */}
      <div id={`fl-panel-${id}`} className={`fl-panel ${isOpen ? 'open' : ''}`}>
        <div className="fl-panel-inner pb-4 sm:pb-0">{children}</div>
      </div>
    </div>
  );
}

export default function FooterLinks({
  categories = [],
  quickLinks = [],
  whatsapp,
  instagram,
  phones = [],
  email,
}) {
  const [openSection, setOpenSection] = useState(null);
  const toggle = (id) => setOpenSection((prev) => (prev === id ? null : id));

  return (
    <div className="sm:col-span-8 grid grid-cols-1 sm:grid-cols-8 gap-0 sm:gap-8">
      <style>{`
        /* Section title diamond */
        .fl-diamond { display: inline-block; width: 6px; height: 6px; background: ${ACCENT}; transform: rotate(45deg); animation: fl-pulse 2.8s ease-in-out infinite; }

        /* Mobile accordion: smooth height via grid rows */
        .fl-panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .45s cubic-bezier(.2,.7,.2,1); }
        .fl-panel.open { grid-template-rows: 1fr; }
        .fl-panel-inner { min-height: 0; overflow: hidden; opacity: 0; transition: opacity .35s ease; }
        .fl-panel.open .fl-panel-inner { opacity: 1; }
        @media (min-width: 640px) {
          .fl-panel { grid-template-rows: 1fr !important; }
          .fl-panel-inner { overflow: visible; opacity: 1 !important; }
        }

        /* List entrance */
        .fl-li { opacity: 0; animation: fl-in .6s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: calc(var(--i, 0) * 70ms + 200ms); }

        /* Links: gold underline slides in, nudges right, gem appears */
        .fl-link { position: relative; display: inline-flex; align-items: center; gap: 0; color: ${TEXT}; font-size: 13px; letter-spacing: .02em;
          transition: color .3s ease, transform .35s cubic-bezier(.2,.7,.2,1); }
        .fl-link::before { content: ''; width: 0; height: 5px; background: ${ACCENT}; transform: rotate(45deg) scale(.6); margin-right: 0; opacity: 0;
          transition: width .3s ease, margin-right .3s ease, opacity .3s ease; }
        .fl-link::after { content: ''; position: absolute; left: 0; right: 0; bottom: -3px; height: 1px; background: ${ACCENT};
          transform: scaleX(0); transform-origin: left; transition: transform .4s cubic-bezier(.2,.7,.2,1); }
        .fl-link:hover, .fl-link:focus-visible { color: ${ACCENT}; transform: translateX(4px); outline: none; }
        .fl-link:hover::before, .fl-link:focus-visible::before { width: 5px; margin-right: 9px; opacity: 1; }
        .fl-link:hover::after, .fl-link:focus-visible::after { transform: scaleX(1); }

        /* Social buttons */
        .fl-social { position: relative; display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: 50%;
          color: ${TEXT}; border: 1px solid ${ACCENT}; background: transparent; overflow: hidden;
          transition: color .35s ease, transform .35s cubic-bezier(.2,.7,.2,1), box-shadow .35s ease; }
        .fl-social::before { content: ''; position: absolute; inset: 0; background: ${ACCENT}; transform: translateY(100%); transition: transform .35s cubic-bezier(.2,.7,.2,1); }
        .fl-social > * { position: relative; z-index: 1; }
        .fl-social:hover, .fl-social:focus-visible { color: ${BURGUNDY}; transform: translateY(-3px); box-shadow: 0 8px 18px -6px rgba(212,175,55,.6); outline: none; }
        .fl-social:hover::before, .fl-social:focus-visible::before { transform: translateY(0); }

        /* Contact lines */
        .fl-contact { transition: color .3s ease, letter-spacing .4s ease; }
        .fl-contact:hover { color: ${ACCENT}; letter-spacing: .03em; }
        .fl-label { color: ${CHAMPAGNE}; font-weight: 600; letter-spacing: .08em; }

        @keyframes fl-in { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: none; } }
        @keyframes fl-pulse { 0%, 100% { transform: rotate(45deg) scale(1); opacity: .75; } 50% { transform: rotate(45deg) scale(1.4); opacity: 1; } }

        @media (prefers-reduced-motion: reduce) {
          .fl-diamond, .fl-li { animation: none !important; opacity: 1; }
          .fl-panel, .fl-panel-inner, .fl-link, .fl-social, .fl-social::before { transition: none !important; }
        }
      `}</style>

      {/* Shop links */}
      <div className="sm:col-span-2">
        <AccordionSection id="shop" title="Shop" openSection={openSection} onToggle={toggle}>
          <ul className="space-y-3">
            {categories.map((cat, i) => (
              <li key={cat.slug} className="fl-li" style={{ '--i': i }}>
                <Link href={`/category/${cat.slug}`} className="fl-link">
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </AccordionSection>
      </div>

      {/* Quick links */}
      <div className="sm:col-span-3">
        <AccordionSection id="quicklinks" title="Quick Links" openSection={openSection} onToggle={toggle}>
          <ul className="space-y-3">
            {quickLinks.map((link, i) => (
              <li key={link.href} className="fl-li" style={{ '--i': i }}>
                <Link href={link.href} className="fl-link">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </AccordionSection>
      </div>

      {/* Connect */}
      <div className="sm:col-span-3">
        <AccordionSection id="connect" title="Connect" openSection={openSection} onToggle={toggle}>
          <div className="flex gap-3 mb-5">
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="fl-social"
              >
                <WhatsAppIcon size={16} />
              </a>
            )}

            {instagram && (
              <a
                href={instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="fl-social"
              >
                <Instagram size={16} strokeWidth={1.75} />
              </a>
            )}
          </div>

          <div className="text-xs space-y-4 leading-relaxed" style={{ color: TEXT_SOFT }}>
            {phones.length > 0 && (
              <p>
                <span className="fl-label uppercase text-[10px]">Call / WhatsApp</span>
                {phones.map((p) => (
                  <span key={p} className="block mt-1">
                    <a href={`tel:+91${String(p).replace(/\D/g, '').slice(-10)}`} className="fl-contact">
                      {formatPhone(p)}
                    </a>
                  </span>
                ))}
              </p>
            )}

            {email && (
              <p>
                <span className="fl-label uppercase text-[10px]">Email</span>
                <br />
                <a href={`mailto:${email}`} className="fl-contact mt-1 inline-block break-all">
                  {email}
                </a>
              </p>
            )}
          </div>
        </AccordionSection>
      </div>
    </div>
  );
}