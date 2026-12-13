import { MapPin } from 'lucide-react';
import { Fraunces, Inter } from 'next/font/google';
import { dbConnect } from '@/lib/mongodb';
import Category from '@/models/Category';
import FooterLinks from './FooterLinks';

const display = Fraunces({ subsets: ['latin'], weight: ['400'], variable: '--font-display' });
const body = Inter({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-body' });

// Business details
const STORE_NAME = 'MB Jewellery';
const TAGLINE = 'Jewellery Collections';
const PHONES = ['7330991987'];
const DEFAULT_WHATSAPP = '917330991987';
const DEFAULT_EMAIL = 'mbjewellerycollections@gmail.com';

// Social profiles
const SOCIALS = [
  {
    label: 'YouTube',
    href: 'https://youtube.com/@mbjewellerycollections',
    icon: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="4" />
        <path d="M10 9l5 3-5 3z" />
      </>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/mbjewellerycollections',
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.5" />
      </>
    ),
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/share/1Kvj6cczDS/',
    icon: <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />,
  },
];

// Luxury Jewellery palette
// Royal burgundy footer with ivory text and gold accents. Keep in sync with FooterLinks.
const BURGUNDY = '#650018'; // primary
const BURGUNDY_DEEP = '#4a0011'; // darker shade for the bottom bar
const GOLD = '#D4AF37'; // accents / borders
const IVORY = '#F8F3E9'; // main text
const CHAMPAGNE = '#E8D8B5'; // soft accent
const BG = BURGUNDY;
const ACCENT = GOLD;
const TEXT_SOFT = 'rgba(248,243,233,0.74)';
const LINE = 'rgba(212,175,55,0.35)';

async function getCategories() {
  await dbConnect();
  const categories = await Category.find({}).select('name slug').lean();
  return JSON.parse(JSON.stringify(categories));
}

// Small faceted-gem icon used in the ornamental divider
function GemMark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 3h12l4 6-10 12L2 9l4-6z" stroke={GOLD} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M2 9h20M9 3l-2 6 5 12 5-12-2-6M7 9l5 12M17 9l-5 12" stroke={GOLD} strokeWidth="0.8" strokeLinejoin="round" opacity=".8" />
    </svg>
  );
}

export default async function Footer() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP || DEFAULT_WHATSAPP;
  const email = process.env.NEXT_PUBLIC_EMAIL || DEFAULT_EMAIL;
  const categories = await getCategories();

  const quickLinks = [
    { label: 'Home', href: '/' },
    { label: 'Shop', href: '/shop' },
    { label: 'Wishlist', href: '/wishlist' },
    // { label: 'Contact', href: '/contact' },
  ];

  return (
    <footer
      className={`${body.className} jw-footer relative overflow-hidden mt-16`}
      style={{
        background: `radial-gradient(120% 90% at 50% 0%, #7d0a25 0%, ${BG} 55%, ${BURGUNDY_DEEP} 100%)`,
      }}
    >
      <style>{`
        /* Animated gold line along the very top */
        .jw-footer::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; z-index: 3;
          background: linear-gradient(90deg, transparent, ${GOLD}, #f6e08f, ${GOLD}, transparent);
          background-size: 200% 100%; animation: jw-line 6s linear infinite;
        }

        /* Fine diamond-lattice texture */
        .jw-lattice {
          position: absolute; inset: 0; pointer-events: none; opacity: .07;
          background-image:
            linear-gradient(45deg, ${GOLD} 1px, transparent 1px),
            linear-gradient(-45deg, ${GOLD} 1px, transparent 1px);
          background-size: 34px 34px;
          -webkit-mask-image: linear-gradient(to bottom, #000, transparent 85%);
                  mask-image: linear-gradient(to bottom, #000, transparent 85%);
        }

        /* Drifting sparkles */
        .jw-spark {
          position: absolute; pointer-events: none; width: 10px; height: 10px; background: ${GOLD}; opacity: 0;
          clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
          animation: jw-twinkle 5s ease-in-out infinite;
        }

        /* Section entrance */
        .jw-reveal { animation: jw-rise .9s cubic-bezier(.2,.7,.2,1) both; }
        @supports (animation-timeline: view()) {
          .jw-reveal { animation: jw-rise linear both; animation-timeline: view(); animation-range: entry 0% entry 55%; }
        }

        /* Brand */
        .jw-brand { position: relative; display: inline-block; }
        .jw-brand::after {
          content: ''; position: absolute; left: 0; bottom: -6px; height: 1px; width: 100%;
          background: linear-gradient(90deg, ${GOLD}, transparent); transform-origin: left;
          animation: jw-draw 1.4s .3s ease both;
        }
        .jw-shimmer-text {
          background: linear-gradient(110deg, ${IVORY} 0%, ${IVORY} 40%, #f6e08f 50%, ${IVORY} 60%, ${IVORY} 100%);
          background-size: 250% 100%; -webkit-background-clip: text; background-clip: text; color: transparent;
          animation: jw-shine 6s ease-in-out infinite;
        }

        /* Ornamental divider */
        .jw-divider { display: flex; align-items: center; gap: 16px; }
        .jw-divider span.rule { flex: 1; height: 1px; background: linear-gradient(90deg, transparent, ${GOLD}); transform-origin: right; }
        .jw-divider span.rule.r { background: linear-gradient(270deg, transparent, ${GOLD}); transform-origin: left; }
        .jw-gem { animation: jw-gem 3.6s ease-in-out infinite; }

        .jw-dot { animation: jw-pulse 2.4s ease-in-out infinite; }

        /* Social icons */
        .jw-social { transition: transform .3s ease, background-color .3s ease; }
        .jw-social:hover { transform: translateY(-2px); background-color: rgba(212,175,55,.14); }
        .jw-social:focus-visible { outline: 2px solid ${GOLD}; outline-offset: 3px; }

        .jw-credit { transition: opacity .3s ease, letter-spacing .4s ease; }
        .jw-credit:hover { letter-spacing: .04em; }

        @keyframes jw-line { from { background-position: 0 0; } to { background-position: 200% 0; } }
        @keyframes jw-rise { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: none; } }
        @keyframes jw-draw { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes jw-shine { 0%, 45% { background-position: 120% 0; } 100% { background-position: -120% 0; } }
        @keyframes jw-gem { 0%, 100% { transform: translateY(0) scale(1); filter: drop-shadow(0 0 0 rgba(212,175,55,0)); } 50% { transform: translateY(-3px) scale(1.12); filter: drop-shadow(0 0 8px rgba(212,175,55,.8)); } }
        @keyframes jw-pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(212,175,55,.6); } 50% { box-shadow: 0 0 0 6px rgba(212,175,55,0); } }
        @keyframes jw-twinkle { 0%, 100% { opacity: 0; transform: scale(0) rotate(0) translateY(0); } 40% { opacity: .9; transform: scale(1) rotate(45deg) translateY(-8px); } 70% { opacity: 0; transform: scale(.4) rotate(90deg) translateY(-18px); } }

        @media (prefers-reduced-motion: reduce) {
          .jw-footer::before, .jw-reveal, .jw-brand::after, .jw-shimmer-text, .jw-gem, .jw-dot, .jw-spark { animation: none !important; }
          .jw-social { transition: none; }
          .jw-spark { opacity: .5; }
          .jw-shimmer-text { color: ${IVORY}; background: none; }
        }
      `}</style>

      {/* Decorative background */}
      <div className="jw-lattice" aria-hidden="true" />
      {[
        { t: '12%', l: '8%', d: '0s' },
        { t: '30%', l: '92%', d: '1.2s' },
        { t: '64%', l: '4%', d: '2.4s' },
        { t: '20%', l: '58%', d: '3.1s' },
        { t: '72%', l: '84%', d: '.7s' },
      ].map((s, i) => (
        <span key={i} className="jw-spark" style={{ top: s.t, left: s.l, animationDelay: s.d }} aria-hidden="true" />
      ))}

      {/* Ornamental divider with gem */}
      <div className="relative z-[2] max-w-7xl mx-auto px-4 pt-12">
        <div className="jw-divider jw-reveal">
          <span className="rule" />
          <span className="jw-gem inline-flex">
            <GemMark />
          </span>
          <span className="rule r" />
        </div>
      </div>

      <div className="relative z-[2] max-w-7xl mx-auto px-4 pt-10 pb-14 grid grid-cols-1 sm:grid-cols-12 gap-10 sm:gap-8">

        {/* Brand column */}
        <div className="sm:col-span-4 jw-reveal">
          <h3 className="jw-brand mb-3">
            <span className={`${display.className} jw-shimmer-text text-3xl leading-tight`} style={{ fontWeight: 400 }}>
              {STORE_NAME}
            </span>
          </h3>
          <p className="text-[11px] font-normal tracking-[0.28em] uppercase mb-5" style={{ color: ACCENT }}>
            {TAGLINE}
          </p>

          <p className="flex items-start gap-2 text-xs leading-relaxed" style={{ color: TEXT_SOFT }}>
            <MapPin size={14} className="shrink-0 mt-0.5" style={{ color: ACCENT }} />
            <span>
              18/207, Balaji Nagar,<br />
              Back Side CBID Colony, Renigunta,<br />
              Andhra Pradesh - 517520
            </span>
          </p>

          <p
            className="inline-flex items-center gap-2 mt-5 px-3 py-1.5 text-[11px] font-normal tracking-wide"
            style={{ color: CHAMPAGNE, border: `1px solid ${LINE}`, borderRadius: '2px' }}
          >
            <span className="jw-dot w-1.5 h-1.5 rounded-full" style={{ background: ACCENT }} />
            Online sales only
          </p>

          {/* Social links */}
          <div className="flex gap-3 mt-5">
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${STORE_NAME} on ${s.label}`}
                title={s.label}
                className="jw-social w-10 h-10 flex items-center justify-center rounded-full"
                style={{ color: GOLD, border: `1px solid ${LINE}` }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {s.icon}
                </svg>
              </a>
            ))}
          </div>
        </div>

        {/* Shop / Quick Links / Connect — accordion on mobile, columns on desktop */}
        <div className="sm:col-span-8 jw-reveal">
          {/* instagram is empty because it's already in the social icons above */}
          <FooterLinks
            categories={categories}
            quickLinks={quickLinks}
            whatsapp={whatsapp}
            instagram=""
            phones={PHONES}
            email={email}
          />
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative z-[2]" style={{ borderTop: `1px solid ${LINE}`, background: 'rgba(74,0,17,0.55)' }}>
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[11px] tracking-wide" style={{ color: TEXT_SOFT }}>
            © {new Date().getFullYear()} {STORE_NAME}. All rights reserved.
          </p>

          <a
            href="https://www.nexirasolution.in"
            target="_blank"
            rel="noreferrer"
            className="jw-credit flex items-center gap-1.5 text-[11px] hover:opacity-90"
            style={{ color: TEXT_SOFT }}
          >
            Designed and developed by
            <span className="font-medium text-[11px] tracking-wide" style={{ color: ACCENT }}>
              Nexira Solution
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}