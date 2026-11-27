'use client';

import { useState } from 'react';
import { getYouTubeId } from '@/lib/youtube';

// Luxury Jewellery palette
const BURGUNDY = '#650018'; // primary
const GOLD = '#D4AF37'; // accents
const IVORY = '#F8F3E9'; // background
const CHOCOLATE = '#2B1717'; // text
const CHAMPAGNE = '#E8D8B5'; // soft accent / borders
const CHOCOLATE_FAINT = 'rgba(43, 23, 23, 0.6)';

const FONT_SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const FONT_SERIF = "Georgia, 'Times New Roman', serif";

const TABS = [
  { key: 'yesterday', label: 'Yesterday', hint: 'Watch the replay' },
  { key: 'today', label: 'Today', hint: 'Live now' },
  { key: 'tomorrow', label: 'Tomorrow', hint: 'Coming up' },
];

export default function LiveSection({ streams }) {
  const slots = TABS.map((t) => ({
    ...t,
    title: streams?.[t.key]?.title || '',
    id: getYouTubeId(streams?.[t.key]?.url),
  }));

  const hasAny = slots.some((s) => s.id);

  // Default to Today, else the first day that has a link.
  // Hooks must run before any early return.
  const initial = slots.find((s) => s.key === 'today' && s.id)?.key || slots.find((s) => s.id)?.key || 'today';
  const [active, setActive] = useState(initial);

  // Hide the whole section if the admin hasn't added any link
  if (!hasAny) return null;

  const current = slots.find((s) => s.key === active);
  const activeIdx = Math.max(0, slots.findIndex((s) => s.key === active));

  return (
    <section className="ls-section relative max-w-4xl mx-auto px-4 py-14">
      <style>{`
        .ls-section { animation: ls-rise .9s cubic-bezier(.2,.7,.2,1) both; }

        /* Heading ornament */
        .ls-title-wrap { display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 8px; }
        .ls-rule { flex: 1; max-width: 90px; height: 1px; background: linear-gradient(90deg, transparent, ${GOLD}); transform-origin: right; animation: ls-draw 1.2s .2s ease both; }
        .ls-rule.r { background: linear-gradient(270deg, transparent, ${GOLD}); transform-origin: left; }
        .ls-gem { width: 9px; height: 9px; background: ${GOLD}; transform: rotate(45deg); animation: ls-gem 3s ease-in-out infinite; }
        .ls-shimmer {
          background: linear-gradient(110deg, ${BURGUNDY} 0%, ${BURGUNDY} 40%, ${GOLD} 50%, ${BURGUNDY} 60%, ${BURGUNDY} 100%);
          background-size: 250% 100%; -webkit-background-clip: text; background-clip: text; color: transparent;
          animation: ls-shine 6s ease-in-out infinite;
        }

        /* Tabs with a sliding burgundy indicator */
        .ls-tabs { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); width: 100%; max-width: 420px; margin: 0 auto;
          background: ${IVORY}; border: 1px solid ${GOLD}; }
        .ls-indicator { position: absolute; top: 0; bottom: 0; left: 0; width: 33.3333%; background: ${BURGUNDY};
          transition: transform .5s cubic-bezier(.2,.7,.2,1); z-index: 0; }
        .ls-tab { position: relative; z-index: 1; padding: 11px 6px; font-size: 11px; font-weight: 700; letter-spacing: .2em; text-transform: uppercase;
          transition: color .4s ease; display: flex; align-items: center; justify-content: center; gap: 7px; }
        .ls-tab:not(:disabled):hover { color: ${GOLD}; }
        .ls-tab:disabled { opacity: .4; cursor: not-allowed; }
        .ls-tab:focus-visible { outline: 2px solid ${GOLD}; outline-offset: -4px; }

        /* Pulsing live dot */
        .ls-live { width: 7px; height: 7px; border-radius: 50%; background: ${GOLD}; animation: ls-pulse 1.6s ease-out infinite; }

        /* Video frame */
        .ls-stage { animation: ls-swap .6s cubic-bezier(.2,.7,.2,1) both; }
        .ls-frame { position: relative; padding: 10px; background: linear-gradient(135deg, ${GOLD}, #f3dc8a 45%, #b8941f); box-shadow: 0 26px 50px -24px rgba(101,0,24,.55); }
        .ls-inner { position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; background: ${CHOCOLATE}; border: 1px solid ${CHOCOLATE}; }
        .ls-corner { position: absolute; width: 14px; height: 14px; border: 0 solid ${BURGUNDY}; pointer-events: none; z-index: 2; }
        .ls-corner.tl { top: 3px; left: 3px; border-top-width: 2px; border-left-width: 2px; }
        .ls-corner.tr { top: 3px; right: 3px; border-top-width: 2px; border-right-width: 2px; }
        .ls-corner.bl { bottom: 3px; left: 3px; border-bottom-width: 2px; border-left-width: 2px; }
        .ls-corner.br { bottom: 3px; right: 3px; border-bottom-width: 2px; border-right-width: 2px; }

        .ls-caption { animation: ls-fade .8s .15s ease both; }

        @keyframes ls-rise { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: none; } }
        @keyframes ls-draw { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes ls-gem { 0%, 100% { transform: rotate(45deg) scale(1); box-shadow: 0 0 0 0 rgba(212,175,55,.6); } 50% { transform: rotate(45deg) scale(1.3); box-shadow: 0 0 12px 3px rgba(212,175,55,.5); } }
        @keyframes ls-shine { 0%, 45% { background-position: 120% 0; } 100% { background-position: -120% 0; } }
        @keyframes ls-pulse { 0% { box-shadow: 0 0 0 0 rgba(212,175,55,.7); } 100% { box-shadow: 0 0 0 9px rgba(212,175,55,0); } }
        @keyframes ls-swap { from { opacity: 0; transform: scale(.97) translateY(8px); } to { opacity: 1; transform: none; } }
        @keyframes ls-fade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }

        @media (prefers-reduced-motion: reduce) {
          .ls-section, .ls-rule, .ls-gem, .ls-shimmer, .ls-live, .ls-stage, .ls-caption { animation: none !important; }
          .ls-shimmer { color: ${BURGUNDY}; background: none; }
          .ls-indicator { transition: none; }
        }
      `}</style>

      <div className="ls-title-wrap">
        <span className="ls-rule" aria-hidden="true" />
        <span className="ls-gem" aria-hidden="true" />
        <span className="ls-rule r" aria-hidden="true" />
      </div>
      <h2
        className="text-xl sm:text-3xl tracking-[0.3em] uppercase mb-7 text-center"
        style={{ fontFamily: FONT_SERIF, fontWeight: 400 }}
      >
        <span className="ls-shimmer">Watch Live</span>
      </h2>

      <div className="ls-tabs mb-7" role="tablist" aria-label="Choose day">
        <span className="ls-indicator" style={{ transform: `translateX(${activeIdx * 100}%)` }} aria-hidden="true" />
        {slots.map((s) => {
          const isActive = s.key === active;
          return (
            <button
              key={s.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              disabled={!s.id}
              onClick={() => setActive(s.key)}
              className="ls-tab"
              style={{ fontFamily: FONT_SANS, color: isActive ? GOLD : CHOCOLATE }}
            >
              {s.key === 'today' && s.id && <span className="ls-live" aria-hidden="true" />}
              {s.label}
            </button>
          );
        })}
      </div>

      {current?.id ? (
        <div key={current.id} className="ls-stage">
          <div className="ls-frame">
            <span className="ls-corner tl" aria-hidden="true" />
            <span className="ls-corner tr" aria-hidden="true" />
            <span className="ls-corner bl" aria-hidden="true" />
            <span className="ls-corner br" aria-hidden="true" />
            <div className="ls-inner">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${current.id}?rel=0`}
                title={current.title || `${current.label} live`}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            </div>
          </div>
          <p className="ls-caption mt-5 text-center text-sm" style={{ fontFamily: FONT_SERIF, color: CHOCOLATE }}>
            <span className="font-bold tracking-[0.18em] uppercase text-[12px]" style={{ color: BURGUNDY }}>
              {current.hint}
            </span>
            {current.title && <span style={{ color: CHOCOLATE_FAINT }}> · {current.title}</span>}
          </p>
        </div>
      ) : (
        <p className="text-center text-sm" style={{ color: CHOCOLATE_FAINT, fontFamily: FONT_SERIF }}>
          Nothing scheduled.
        </p>
      )}
    </section>
  );
}