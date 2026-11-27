'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import { Eye, EyeOff } from 'lucide-react';

const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], display: 'swap' });
const sans = Jost({ subsets: ['latin'], weight: ['300', '400', '500'], display: 'swap' });

// Theme: Royal Burgundy & Luxury Gold
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const CHOCOLATE = '#2B1717';
const CHAMPAGNE = '#E8D8B5';
const MUTED = '#7A6258';

const css = `
  .al-rise { opacity:0; transform:translateY(14px); animation: alRise .9s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d,0s); }
  .al-draw { stroke-dasharray:200; stroke-dashoffset:200; animation: alDraw 2.2s ease-out var(--d,.3s) forwards; }
  .al-glint { animation: alGlint 3.4s ease-in-out infinite; animation-delay: var(--d,0s); transform-box: fill-box; transform-origin:center; }
  .al-float { animation: alFloat 6s ease-in-out infinite; animation-delay: var(--d,0s); }
  .al-shimmer { background: linear-gradient(100deg,#B8912A 0%,#F4E3A1 35%,#D4AF37 50%,#B8912A 100%); background-size:220% 100%; -webkit-background-clip:text; background-clip:text; color:transparent; animation: alShimmer 4.5s linear infinite; }
  .al-shake { animation: alShake .45s ease-in-out; }

  /* Field: gold line grows from the left on focus */
  .al-field { position:relative; }
  .al-input { width:100%; padding:14px 2px 8px; background:transparent; outline:none; border:0; border-bottom:1px solid ${CHAMPAGNE}; color:${CHOCOLATE}; font-size:15px; }
  .al-label { position:absolute; left:2px; top:14px; font-size:15px; color:${MUTED}; pointer-events:none; transition: transform .25s ease, color .25s ease; transform-origin:left; }
  .al-input:focus + .al-label, .al-input:not(:placeholder-shown) + .al-label { transform: translateY(-17px) scale(.78); color:${BURGUNDY}; }
  .al-bar { position:absolute; left:0; bottom:0; height:2px; width:100%; background:${GOLD}; transform:scaleX(0); transform-origin:left; transition: transform .45s cubic-bezier(.2,.7,.2,1); }
  .al-input:focus ~ .al-bar { transform:scaleX(1); }

  .al-btn { position:relative; overflow:hidden; transition: transform .25s ease, box-shadow .3s ease, opacity .2s; }
  .al-btn:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 12px 24px -14px rgba(101,0,24,.7); }
  .al-btn:focus-visible { outline:2px solid ${GOLD}; outline-offset:4px; }
  .al-btn::after { content:''; position:absolute; top:0; bottom:0; left:-60%; width:40%; pointer-events:none; background:linear-gradient(100deg,transparent,rgba(255,255,255,.4),transparent); transform:skewX(-20deg); animation: alSheen 5s ease-in-out 2s infinite; }
  .al-spin { width:14px; height:14px; border:2px solid ${CHAMPAGNE}; border-top-color:transparent; border-radius:50%; animation: alRot .7s linear infinite; }

  @keyframes alRise { to { opacity:1; transform:none; } }
  @keyframes alDraw { to { stroke-dashoffset:0; } }
  @keyframes alGlint { 0%,100% { opacity:.25; transform:scale(.5) rotate(0); } 50% { opacity:1; transform:scale(1) rotate(45deg); } }
  @keyframes alFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-10px); } }
  @keyframes alShimmer { from { background-position:220% 0; } to { background-position:-220% 0; } }
  @keyframes alShake { 0%,100% { transform:translateX(0); } 20% { transform:translateX(-8px); } 40% { transform:translateX(7px); } 60% { transform:translateX(-5px); } 80% { transform:translateX(3px); } }
  @keyframes alSheen { 0%,70% { left:-60%; } 100% { left:140%; } }
  @keyframes alRot { to { transform:rotate(360deg); } }

  @media (prefers-reduced-motion: reduce) {
    .al-rise, .al-draw { animation:none; opacity:1; transform:none; stroke-dashoffset:0; }
    .al-glint, .al-float, .al-shimmer, .al-shake, .al-btn::after { animation:none; }
    .al-label, .al-bar, .al-btn { transition:none; }
  }
`;

function Glint({ size = 12, color = GOLD, delay = '0s' }) {
  return (
    <svg className="al-glint" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ '--d': delay }}>
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" fill={color} />
    </svg>
  );
}

function Diamond({ size = 48, delay = '.3s' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={GOLD} strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
      <path className="al-draw" style={{ '--d': delay }} d="M10 6h28l8 12-22 26L2 18z" />
      <path className="al-draw" style={{ '--d': delay }} d="M2 18h44M17 6l-5 12 12 26 12-26-5-12M17 6l7 12 7-12" />
      <g transform="translate(34 4)"><Glint size={10} delay="1.2s" /></g>
    </svg>
  );
}

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const router = useRouter();

  function fail(message) {
    toast.error(message);
    setShakeKey((k) => k + 1);
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        router.push('/admin');
        router.refresh();
        return;
      }
      fail(data.error || 'Login failed');
    } catch {
      fail('Could not reach the server. Check your connection and try again.');
    }
    setLoading(false);
  }

  return (
    <div className={`${sans.className} min-h-screen grid lg:grid-cols-[1.05fr_1fr]`} style={{ background: IVORY, color: CHOCOLATE }}>
      <style>{css}</style>

      {/* Brand panel (desktop) */}
      <aside className="relative hidden lg:flex flex-col items-center justify-center overflow-hidden text-center px-12" style={{ background: BURGUNDY, borderRight: `2px solid ${GOLD}` }}>
        <span className="absolute top-[12%] left-[14%]" aria-hidden="true"><Glint size={18} /></span>
        <span className="absolute top-[30%] right-[16%]" aria-hidden="true"><Glint size={26} delay=".9s" /></span>
        <span className="absolute bottom-[18%] left-[22%]" aria-hidden="true"><Glint size={12} delay="1.8s" /></span>
        <span className="absolute bottom-[28%] right-[24%]" aria-hidden="true"><Glint size={16} delay="2.4s" /></span>

        <div className="al-float"><Diamond size={120} /></div>
        <h1 className={`${serif.className} al-rise text-[54px] leading-none font-medium mt-8`} style={{ color: '#fff', '--d': '.5s' }}>
          MB <span className="al-shimmer font-semibold">Jewellery</span>
        </h1>
        <p className={`${serif.className} al-rise italic text-xl mt-4 max-w-xs`} style={{ color: CHAMPAGNE, '--d': '.8s' }}>
          Manage your collections, orders and customers.
        </p>
      </aside>

      {/* Form */}
      <main className="flex items-center justify-center px-5 py-12">
        <div key={shakeKey} className={`w-full max-w-[380px] ${shakeKey ? 'al-shake' : ''}`}>
          <form
            onSubmit={submit}
            className="relative px-7 sm:px-9 py-10"
            style={{ background: '#FFFCF5', border: `1px solid ${GOLD}`, outline: `1px solid ${GOLD}`, outlineOffset: '6px' }}
          >
            <div className="text-center mb-9">
              <div className="flex justify-center lg:hidden"><Diamond size={44} /></div>
              <h2 className={`${serif.className} al-rise text-[34px] leading-tight font-medium mt-3 lg:mt-0`} style={{ '--d': '.2s' }}>
                Admin sign in
              </h2>
              <p className="al-rise text-sm font-light mt-1.5" style={{ color: MUTED, '--d': '.35s' }}>
                Use your admin email and password.
              </p>
            </div>

            <div className="space-y-6 al-rise" style={{ '--d': '.5s' }}>
              <div className="al-field">
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="username"
                  placeholder=" "
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="al-input"
                />
                <label htmlFor="email" className="al-label">Admin email</label>
                <span className="al-bar" />
              </div>

              <div className="al-field">
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder=" "
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="al-input pr-9"
                />
                <label htmlFor="password" className="al-label">Password</label>
                <span className="al-bar" />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-0 top-3 p-1"
                  style={{ color: MUTED }}
                >
                  {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              disabled={loading}
              className="al-btn al-rise w-full mt-9 py-3 text-sm font-medium flex items-center justify-center gap-2.5 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ background: BURGUNDY, color: CHAMPAGNE, border: `1px solid ${GOLD}`, '--d': '.65s' }}
            >
              {loading && <span className="al-spin" aria-hidden="true" />}
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}