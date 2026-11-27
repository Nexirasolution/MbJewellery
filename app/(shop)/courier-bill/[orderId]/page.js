export const dynamic = 'force-dynamic';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import { dbConnect } from '@/lib/mongodb';
import Order from '@/models/Order';
import Settings from '@/models/Settings';
import { formatINR } from '@/lib/utils';
import PrintButton from '@/components/PrintButton';
import PrintStyles from '@/components/PrintStyles';

/* ───────────── Fonts ───────────── */
const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
});
const sans = Jost({ subsets: ['latin'], weight: ['300', '400', '500'], display: 'swap' });

/* ───────────── Theme: Royal Burgundy & Luxury Gold ───────────── */
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const CHOCOLATE = '#2B1717';
const CHAMPAGNE = '#E8D8B5';
const MUTED = '#6B544B';   // darker than a decorative muted tone so it prints clearly

/* ───────────── Screen-only animations (all disabled when printing) ───────────── */
const css = `
  .jw-rise { opacity: 0; transform: translateY(14px); animation: jwRise .8s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d, 0s); }
  .jw-frame { clip-path: inset(0 100% 100% 0); animation: jwFrame 1.3s cubic-bezier(.65,0,.25,1) .1s forwards; }
  .jw-line { transform: scaleX(0); transform-origin: left; animation: jwLine 1s ease-out var(--d, .5s) forwards; }
  .jw-twinkle { animation: jwTwinkle 3.2s ease-in-out infinite; animation-delay: var(--d, 0s); transform-origin: center; }
  .jw-cod { position: relative; overflow: hidden; }
  .jw-cod::after {
    content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; pointer-events: none;
    background: linear-gradient(100deg, transparent, rgba(212,175,55,.45), transparent);
    transform: skewX(-20deg); animation: jwSheen 4.5s ease-in-out 1.5s infinite;
  }
  .jw-exact { -webkit-print-color-adjust: exact; print-color-adjust: exact; }

  @keyframes jwRise    { to { opacity: 1; transform: none; } }
  @keyframes jwFrame   { to { clip-path: inset(0 0 0 0); } }
  @keyframes jwLine    { to { transform: scaleX(1); } }
  @keyframes jwTwinkle { 0%,100% { opacity: .3; transform: scale(.65) rotate(0deg); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }
  @keyframes jwSheen   { 0%,70% { left: -60%; } 100% { left: 140%; } }

  @media print {
    .jw-rise, .jw-frame, .jw-line { animation: none !important; opacity: 1 !important; transform: none !important; clip-path: none !important; }
    .jw-twinkle, .jw-cod::after { animation: none !important; }
    .jw-cod::after { display: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    .jw-rise, .jw-frame, .jw-line { animation: none; opacity: 1; transform: none; clip-path: none; }
    .jw-twinkle, .jw-cod::after { animation: none; }
  }
`;

function Sparkle({ size = 12, color = GOLD, delay = '0s' }) {
  return (
    <svg className="jw-twinkle" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ '--d': delay }}>
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" fill={color} />
    </svg>
  );
}

function Ornament({ delay = '.6s' }) {
  return (
    <div className="flex items-center gap-2.5 my-4" aria-hidden="true">
      <span className="jw-line h-px flex-1" style={{ '--d': delay, background: `linear-gradient(90deg, ${GOLD}, ${CHAMPAGNE})` }} />
      <span className="w-1.5 h-1.5 rotate-45" style={{ background: GOLD }} />
      <span className="jw-line h-px flex-1" style={{ '--d': delay, background: `linear-gradient(270deg, ${GOLD}, ${CHAMPAGNE})`, transformOrigin: 'right' }} />
    </div>
  );
}

export default async function CourierBillPage({ params }) {
  await dbConnect();
  const order = await Order.findById(params.orderId).lean();
  const settings = await Settings.findOne({ key: 'global' }).lean();

  if (!order) {
    return (
      <div className={`${sans.className} p-10 text-center text-sm`} style={{ color: MUTED }}>
        Shipping label not found.
      </div>
    );
  }

  // Use the logo saved in settings, else fall back to a file in /public
  const logoSrc = settings?.logoUrl || settings?.logo || '/logo.png';
  const storeName = settings?.storeName || 'MB Jewellery';
  const isCod = order.paymentMethod === 'cod';

  return (
    <>
      <PrintStyles />
      <style>{css}</style>

      <div className={`${sans.className} max-w-md mx-auto m-6 relative`}>
        {/* Offset gold frame (screen only) */}
        <div
          className="jw-frame no-print absolute inset-0 pointer-events-none"
          style={{ border: `1.5px solid ${GOLD}`, transform: 'translate(10px, 10px)' }}
          aria-hidden="true"
        />

        <div
          className="print-area jw-exact relative"
          style={{ background: IVORY, border: `1px solid ${GOLD}`, color: CHOCOLATE }}
        >
          {/* Burgundy header: logo sits on an ivory plate so any logo stays legible */}
          <div
            className="jw-exact flex justify-between items-center gap-3 px-5 py-3.5"
            style={{ background: BURGUNDY, borderBottom: `2px solid ${GOLD}` }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="shrink-0 px-2 py-1" style={{ background: IVORY, border: `1px solid ${GOLD}` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoSrc}
                  alt={storeName}
                  style={{ height: '38px', width: 'auto', maxWidth: '96px', objectFit: 'contain', display: 'block' }}
                />
              </div>
              <h1 className={`${serif.className} text-2xl font-semibold leading-none`} style={{ color: '#fff' }}>
                Shipping Label
              </h1>
            </div>
            <span
              className="text-[11px] font-mono px-2.5 py-1 shrink-0"
              style={{ background: IVORY, color: BURGUNDY, border: `1px solid ${GOLD}` }}
            >
              {order.orderNumber}
            </span>
          </div>

          <div className="p-6 pt-5">
            {/* TO: the most prominent block */}
            <div
              className="jw-rise relative px-4 py-4"
              style={{ border: `1.5px solid ${BURGUNDY}`, outline: `1px solid ${GOLD}`, outlineOffset: '3px', '--d': '.3s' }}
            >
              <p className={`${serif.className} italic text-lg leading-none mb-2`} style={{ color: BURGUNDY }}>
                Deliver to
              </p>
              <p className={`${serif.className} text-2xl font-semibold leading-tight`} style={{ color: CHOCOLATE }}>
                {order.customer?.name}
              </p>
              <p className="text-sm font-medium mt-1" style={{ color: CHOCOLATE }}>{order.customer?.phone}</p>
              <p className="text-sm mt-1.5 leading-relaxed" style={{ color: MUTED }}>
                {[order.shippingAddress?.line1, order.shippingAddress?.line2].filter(Boolean).join(', ')}
              </p>
              <p className="text-sm leading-relaxed" style={{ color: MUTED }}>
                {order.shippingAddress?.city}, {order.shippingAddress?.state} -{' '}
                <span className="font-medium" style={{ color: CHOCOLATE }}>{order.shippingAddress?.pincode}</span>
              </p>
              {order.shippingAddress?.landmark && (
                <p className="text-sm mt-1" style={{ color: MUTED }}>
                  Landmark: {order.shippingAddress.landmark}
                </p>
              )}
              <span className="absolute top-2.5 right-3 no-print" aria-hidden="true"><Sparkle size={12} delay=".4s" /></span>
            </div>

            <Ornament />

            {/* FROM */}
            <div className="jw-rise" style={{ '--d': '.55s' }}>
              <p className={`${serif.className} italic text-base leading-none mb-1.5`} style={{ color: BURGUNDY }}>
                Sent from
              </p>
              <p className="text-sm font-medium" style={{ color: CHOCOLATE }}>{storeName}</p>
              <p className="text-sm" style={{ color: MUTED }}>{settings?.address || 'Tamil Nadu'}</p>
            </div>

            {/* Shipment details */}
            <div
              className="jw-rise mt-5 pt-4 text-sm space-y-2.5 avoid-break"
              style={{ borderTop: `1px dashed ${GOLD}`, '--d': '.75s' }}
            >
              <div className="flex justify-between">
                <span style={{ color: MUTED }}>Items</span>
                <span style={{ color: CHOCOLATE }}>{order.items.length}</span>
              </div>

              <div className="flex justify-between items-center">
                <span style={{ color: MUTED }}>Payment</span>
                {isCod ? (
                  <span
                    className="jw-cod jw-exact font-semibold px-3 py-1"
                    style={{ background: BURGUNDY, color: '#fff', border: `1px solid ${GOLD}` }}
                  >
                    COD - {formatINR(order.total)}
                  </span>
                ) : (
                  <span className="font-medium" style={{ color: CHOCOLATE }}>Prepaid</span>
                )}
              </div>

              <div className="flex justify-between">
                <span style={{ color: MUTED }}>Courier partner</span>
                <span style={{ color: CHOCOLATE }}>{order.courier?.partner || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: MUTED }}>AWB / Tracking no.</span>
                <span className="font-mono font-medium" style={{ color: CHOCOLATE }}>{order.courier?.awbNumber || '—'}</span>
              </div>
            </div>

            <div className="mt-6 no-print">
              <PrintButton label="Print Label" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}