'use client';

import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import { formatINR } from '@/lib/utils';
import { IndianRupee, ShoppingCart, Package, AlertTriangle } from 'lucide-react';

const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600', '700'], style: ['normal', 'italic'], display: 'swap' });
const sans = Jost({ subsets: ['latin'], weight: ['300', '400', '500'], display: 'swap' });

// Theme: Royal Burgundy & Luxury Gold
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const CARD = '#FFFCF5';
const CHOCOLATE = '#2B1717';
const CHAMPAGNE = '#E8D8B5';
const WASH = '#F1E7CE';
const MUTED = '#7A6258';
const ALERT = '#B0503A';

const css = `
  .ad-rise { opacity:0; transform:translateY(12px); animation: adRise .7s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d,0s); }
  .ad-glint { animation: adGlint 3.4s ease-in-out infinite; animation-delay: var(--d,0s); transform-box: fill-box; transform-origin:center; }
  .ad-skel { background: linear-gradient(100deg, ${WASH} 30%, #FBF6EA 50%, ${WASH} 70%); background-size:220% 100%; animation: adSkel 1.6s linear infinite; }
  .ad-bar { transform:scaleX(0); transform-origin:left; animation: adBar 1s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d,.3s); }
  .ad-pulse { animation: adPulse 2s ease-out infinite; }
  .ad-stat { position:relative; transition: background .3s ease; }
  .ad-stat::before { content:''; position:absolute; left:0; top:0; height:2px; width:100%; background:${GOLD}; transform:scaleX(0); transform-origin:left; transition: transform .5s cubic-bezier(.2,.7,.2,1); }
  .ad-stat:hover::before { transform:scaleX(1); }
  .ad-row { transition: background .25s ease, padding .25s ease; }
  .ad-row:hover { background:${WASH}; }

  @keyframes adRise { to { opacity:1; transform:none; } }
  @keyframes adGlint { 0%,100% { opacity:.25; transform:scale(.5) rotate(0); } 50% { opacity:1; transform:scale(1) rotate(45deg); } }
  @keyframes adSkel { from { background-position:220% 0; } to { background-position:-220% 0; } }
  @keyframes adBar { to { transform:scaleX(1); } }
  @keyframes adPulse { 0% { box-shadow:0 0 0 0 rgba(176,80,58,.5); } 100% { box-shadow:0 0 0 9px rgba(176,80,58,0); } }

  @media (prefers-reduced-motion: reduce) {
    .ad-rise { animation:none; opacity:1; transform:none; }
    .ad-bar { animation:none; transform:none; }
    .ad-glint, .ad-skel, .ad-pulse { animation:none; }
    .ad-stat::before, .ad-row { transition:none; }
  }
`;

function Glint({ size = 10, delay = '0s' }) {
  return (
    <svg className="ad-glint" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ '--d': delay }}>
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" fill={GOLD} />
    </svg>
  );
}

// Counts up to a number once, then shows the final value. Skips the animation for reduced motion.
function CountUp({ value, format = (v) => String(v), duration = 1000 }) {
  const target = Number(value) || 0;
  const [n, setN] = useState(0);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setN(target);
      return;
    }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      setN(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return <>{format(Math.round(n))}</>;
}

function StatCell({ icon: Icon, label, value, sub, money = true, delay = '0s' }) {
  return (
    <div className="ad-stat ad-rise p-4 sm:p-5" style={{ background: CARD, '--d': delay }}>
      <div className="flex items-center gap-1.5 mb-3">
        <Icon size={14} strokeWidth={1.75} style={{ color: GOLD }} />
        <p className="text-xs font-medium" style={{ color: MUTED }}>{label}</p>
      </div>
      <p className={`${serif.className} text-[28px] sm:text-[34px] leading-none font-semibold`} style={{ color: BURGUNDY }}>
        <CountUp value={value} format={money ? formatINR : undefined} />
      </p>
      {sub && <p className="text-xs mt-2.5 font-light" style={{ color: MUTED }}>{sub}</p>}
    </div>
  );
}

function Panel({ title, icon: Icon, children, delay = '0s' }) {
  return (
    <section className="ad-rise p-5 sm:p-6" style={{ background: CARD, border: `1px solid ${CHAMPAGNE}`, borderTop: `2px solid ${GOLD}`, '--d': delay }}>
      <h2 className={`${serif.className} flex items-center gap-2 text-xl font-semibold mb-4`} style={{ color: CHOCOLATE }}>
        {Icon && <Icon size={16} strokeWidth={1.75} style={{ color: GOLD }} />}
        {title}
        <span className="ml-auto"><Glint /></span>
      </h2>
      {children}
    </section>
  );
}

function Skeleton() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard">
      <div className="ad-skel h-9 w-44 mb-6" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-px mb-6" style={{ background: CHAMPAGNE, border: `1px solid ${CHAMPAGNE}` }}>
        {[0, 1, 2, 3].map((i) => <div key={i} className="ad-skel h-[110px]" />)}
      </div>
      <div className="ad-skel h-[320px] mb-6" />
      <div className="grid sm:grid-cols-2 gap-6"><div className="ad-skel h-48" /><div className="ad-skel h-48" /></div>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/admin/dashboard')
      .then(async (r) => {
        if (!r.ok) {
          const body = await r.json().catch(() => ({}));
          throw new Error(body.error || `Request failed with status ${r.status}`);
        }
        return r.json();
      })
      .then((json) => { if (!cancelled) setData(json); })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load dashboard'); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, []);

  let body;

  if (loading) {
    body = <Skeleton />;
  } else if (error) {
    body = (
      <div className="p-5" style={{ background: CARD, border: `1px solid ${ALERT}` }} role="alert">
        <p className="text-sm font-medium mb-1" style={{ color: ALERT }}>Failed to load dashboard</p>
        <p className="text-sm" style={{ color: CHOCOLATE }}>{error}</p>
        <p className="text-xs mt-2" style={{ color: MUTED }}>
          If this says "Unauthorized", your admin session may have expired. Try logging in again.
        </p>
      </div>
    );
  } else if (!data) {
    body = <p className="text-sm" style={{ color: MUTED }}>No dashboard data available.</p>;
  } else {
    const maxSold = Math.max(1, ...(data.topProducts || []).map((p) => p.soldCount || 0));

    body = (
      <div>
        <div className="flex items-end justify-between mb-6">
          <h1 className={`${serif.className} ad-rise text-[32px] sm:text-[40px] leading-none font-medium`} style={{ color: CHOCOLATE }}>
            Dashboard
          </h1>
          <Glint size={16} />
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px mb-6 overflow-hidden" style={{ background: CHAMPAGNE, border: `1px solid ${CHAMPAGNE}` }}>
          <StatCell icon={IndianRupee} label="Today's sales" value={data.today?.sales ?? 0} sub={`${data.today?.orders ?? 0} orders`} delay=".05s" />
          <StatCell icon={IndianRupee} label="Weekly sales" value={data.week?.sales ?? 0} sub={`${data.week?.orders ?? 0} orders`} delay=".12s" />
          <StatCell icon={IndianRupee} label="Monthly sales" value={data.month?.sales ?? 0} sub={`${data.month?.orders ?? 0} orders`} delay=".19s" />
          <StatCell icon={ShoppingCart} money={false} label="Pending orders" value={data.pendingOrders ?? 0} sub="Need action" delay=".26s" />
        </div>

        <div className="mb-6">
          <Panel title="Sales trend (last 14 days)" delay=".3s">
            {data.trend?.length ? (
              <ResponsiveContainer width="100%" height={270}>
                <LineChart data={data.trend} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHAMPAGNE} vertical={false} />
                  <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={{ stroke: CHAMPAGNE }} tick={{ fill: MUTED }} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} tick={{ fill: MUTED }} />
                  <Tooltip
                    formatter={(v) => formatINR(v)}
                    contentStyle={{ background: CARD, border: `1px solid ${GOLD}`, borderRadius: 0, fontSize: 12, color: CHOCOLATE, boxShadow: 'none' }}
                    labelStyle={{ color: MUTED }}
                    cursor={{ stroke: GOLD, strokeDasharray: '3 3' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke={BURGUNDY}
                    strokeWidth={2.25}
                    dot={false}
                    activeDot={{ r: 5, fill: GOLD, stroke: BURGUNDY, strokeWidth: 2 }}
                    animationDuration={1400}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm" style={{ color: MUTED }}>No trend data available.</p>
            )}
          </Panel>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <Panel title="Top selling products" icon={Package} delay=".4s">
            {data.topProducts?.length ? (
              <ul>
                {data.topProducts.map((p, i) => (
                  <li key={p._id} className="ad-row py-3 px-1 text-sm" style={{ borderTop: i === 0 ? 'none' : `1px solid ${CHAMPAGNE}` }}>
                    <div className="flex justify-between gap-3">
                      <span style={{ color: CHOCOLATE }}>{p.name}</span>
                      <span className="shrink-0 font-medium" style={{ color: BURGUNDY }}>{p.soldCount} sold</span>
                    </div>
                    <div className="mt-2 h-[3px]" style={{ background: WASH }}>
                      <div
                        className="ad-bar h-full"
                        style={{ width: `${Math.max(6, ((p.soldCount || 0) / maxSold) * 100)}%`, background: `linear-gradient(90deg, ${BURGUNDY}, ${GOLD})`, '--d': `${0.5 + i * 0.1}s` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm" style={{ color: MUTED }}>No product data yet.</p>
            )}
          </Panel>

          <Panel title="Low stock alert" icon={AlertTriangle} delay=".48s">
            {!data.lowStock || data.lowStock.length === 0 ? (
              <p className="text-sm" style={{ color: MUTED }}>All good. No low stock items.</p>
            ) : (
              <ul>
                {data.lowStock.map((p, i) => (
                  <li key={p._id} className="ad-row flex items-center gap-3 py-3 px-1 text-sm" style={{ color: CHOCOLATE, borderTop: i === 0 ? 'none' : `1px solid ${CHAMPAGNE}` }}>
                    <span className="ad-pulse w-2 h-2 rounded-full shrink-0" style={{ background: ALERT }} aria-hidden="true" />
                    {p.name}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    );
  }

  return (
    <div className={sans.className} style={{ color: CHOCOLATE }}>
      <style>{css}</style>
      {body}
    </div>
  );
}