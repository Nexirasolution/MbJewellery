export const dynamic = 'force-dynamic';
import { dbConnect } from '@/lib/mongodb';
import Order from '@/models/Order';
import Settings from '@/models/Settings';
import { formatINR } from '@/lib/utils';
import PrintButton from '@/components/PrintButton';
import PrintStyles from '@/components/PrintStyles';

/* ───────────── Fonts: self-hosted via Fontsource (no Google fetch at build time) ───────────── */
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/jost/300.css';
import '@fontsource/jost/400.css';
import '@fontsource/jost/500.css';

// Same shape as the old next/font objects, so the rest of the file is unchanged.
const serif = { className: 'jw-serif' };
const sans = { className: 'jw-sans' };

/* ───────────── Theme: Royal Burgundy & Luxury Gold ───────────── */
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const CHOCOLATE = '#2B1717';
const CHAMPAGNE = '#E8D8B5';
const MUTED = '#6B544B';   // darker than a decorative tone so it prints clearly

/* ───────────── Screen-only animations (all disabled when printing) ───────────── */
const css = `
  .jw-serif { font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif; }
  .jw-sans { font-family: 'Jost', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }

  .jw-rise { opacity: 0; transform: translateY(14px); animation: jwRise .8s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d, 0s); }
  .jw-frame { clip-path: inset(0 100% 100% 0); animation: jwFrame 1.4s cubic-bezier(.65,0,.25,1) .1s forwards; }
  .jw-line { transform: scaleX(0); transform-origin: left; animation: jwLine 1.1s ease-out var(--d, .5s) forwards; }
  .jw-twinkle { animation: jwTwinkle 3.2s ease-in-out infinite; animation-delay: var(--d, 0s); transform-origin: center; }
  .jw-shimmer-text {
    background: linear-gradient(100deg, #B8912A 0%, #F4E3A1 35%, #D4AF37 50%, #B8912A 100%);
    background-size: 220% 100%;
    -webkit-background-clip: text; background-clip: text; color: transparent;
    animation: jwShimmer 4.5s linear infinite;
  }
  .jw-row { transition: background-color .3s ease; }
  .jw-row:hover { background-color: rgba(232,216,181,.35); }
  .jw-exact { -webkit-print-color-adjust: exact; print-color-adjust: exact; }

  @keyframes jwRise    { to { opacity: 1; transform: none; } }
  @keyframes jwFrame   { to { clip-path: inset(0 0 0 0); } }
  @keyframes jwLine    { to { transform: scaleX(1); } }
  @keyframes jwShimmer { from { background-position: 220% 0; } to { background-position: -220% 0; } }
  @keyframes jwTwinkle { 0%,100% { opacity: .3; transform: scale(.65) rotate(0deg); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }

  @media print {
    .jw-rise, .jw-frame, .jw-line { animation: none !important; opacity: 1 !important; transform: none !important; clip-path: none !important; }
    .jw-twinkle, .jw-shimmer-text { animation: none !important; }
    /* gradient text can print as blank in some browsers: use solid colour */
    .jw-shimmer-text { background: none !important; -webkit-text-fill-color: ${BURGUNDY} !important; color: ${BURGUNDY} !important; }
    .jw-row:hover { background-color: transparent; }
  }
  @media (prefers-reduced-motion: reduce) {
    .jw-rise, .jw-frame, .jw-line { animation: none; opacity: 1; transform: none; clip-path: none; }
    .jw-twinkle, .jw-shimmer-text { animation: none; }
    .jw-row { transition: none; }
  }
`;

function Sparkle({ size = 12, color = GOLD, delay = '0s' }) {
  return (
    <svg className="jw-twinkle" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ '--d': delay }}>
      <path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z" fill={color} />
    </svg>
  );
}

function Ornament({ delay = '.6s', className = '' }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`} aria-hidden="true">
      <span className="jw-line h-px flex-1" style={{ '--d': delay, background: `linear-gradient(90deg, ${GOLD}, ${CHAMPAGNE})` }} />
      <span className="w-1.5 h-1.5 rotate-45" style={{ background: GOLD }} />
      <span className="jw-line h-px flex-1" style={{ '--d': delay, background: `linear-gradient(270deg, ${GOLD}, ${CHAMPAGNE})`, transformOrigin: 'right' }} />
    </div>
  );
}

export default async function InvoicePage({ params }) {
  const { orderId } = await params; // Next.js 15: params is a Promise (also fine on 14)

  await dbConnect();
  const order = await Order.findById(orderId).lean();
  const settings = await Settings.findOne({ key: 'global' }).lean();

  if (!order) {
    return (
      <div className={`${sans.className} p-10 text-center text-sm`} style={{ color: MUTED }}>
        <style>{css}</style>
        Invoice not found.
      </div>
    );
  }

  const storeName = settings?.storeName || 'Tirupur Clothing Hub';
  const addressLine = [order.shippingAddress?.line1, order.shippingAddress?.line2].filter(Boolean).join(', ');

  return (
    <>
      <PrintStyles />
      <style>{css}</style>

      <div className={`${sans.className} max-w-2xl mx-auto my-6 sm:my-8 px-3 sm:px-0 relative`}>
        {/* Offset gold frame (screen only) */}
        <div
          className="jw-frame no-print absolute inset-y-0 inset-x-3 sm:inset-x-0 pointer-events-none"
          style={{ border: `1.5px solid ${GOLD}`, transform: 'translate(10px, 10px)' }}
          aria-hidden="true"
        />

        <div
          className="print-area jw-exact relative"
          style={{ background: IVORY, color: CHOCOLATE, border: `1px solid ${GOLD}` }}
        >
          {/* Burgundy header */}
          <div
            className="jw-exact flex justify-between items-start gap-4 px-7 sm:px-10 py-6"
            style={{ background: BURGUNDY, borderBottom: `2px solid ${GOLD}` }}
          >
            <div className="min-w-0">
              <h1 className={`${serif.className} text-[28px] sm:text-[32px] leading-tight font-semibold`} style={{ color: '#fff' }}>
                {storeName}
              </h1>
              <p className="text-sm mt-1.5 font-light" style={{ color: CHAMPAGNE }}>{settings?.address || 'Tamil Nadu'}</p>
              {settings?.whatsapp && (
                <p className="text-sm font-light" style={{ color: CHAMPAGNE }}>WhatsApp: +{settings.whatsapp}</p>
              )}
            </div>
            <div className="text-right shrink-0">
              <div className="flex items-center justify-end gap-2">
                <span className="no-print" aria-hidden="true"><Sparkle size={11} delay=".3s" /></span>
                <h2 className={`${serif.className} italic text-2xl leading-none`} style={{ color: GOLD }}>Invoice</h2>
              </div>
              <p className="text-sm mt-2 font-medium" style={{ color: '#fff' }}>{order.orderNumber}</p>
              <p className="text-sm font-light" style={{ color: CHAMPAGNE }}>
                {new Date(order.createdAt).toLocaleDateString('en-IN')}
              </p>
            </div>
          </div>

          <div className="px-7 sm:px-10 py-8">
            {/* Billing + payment */}
            <div className="jw-rise grid grid-cols-2 gap-6 text-sm" style={{ '--d': '.3s' }}>
              <div>
                <p className={`${serif.className} italic text-lg leading-none mb-2`} style={{ color: BURGUNDY }}>Billed to</p>
                <p className="font-medium" style={{ color: CHOCOLATE }}>{order.customer?.name}</p>
                <p style={{ color: MUTED }}>{order.customer?.phone}</p>
                {addressLine && <p style={{ color: MUTED }}>{addressLine}</p>}
                <p style={{ color: MUTED }}>
                  {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
                </p>
              </div>
              <div>
                <p className={`${serif.className} italic text-lg leading-none mb-2`} style={{ color: BURGUNDY }}>Payment</p>
                <p style={{ color: MUTED }}>
                  Method:{' '}
                  <span style={{ color: CHOCOLATE }}>
                    {order.paymentMethod === 'razorpay' ? 'Online Payment' : 'Cash on Delivery'}
                  </span>
                </p>
                <p style={{ color: MUTED }}>
                  Status: <span style={{ color: CHOCOLATE }}>{order.paymentStatus}</span>
                </p>
              </div>
            </div>

            <Ornament className="my-7" />

            {/* Items */}
            <div className="jw-rise overflow-x-auto" style={{ '--d': '.55s' }}>
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="text-left jw-exact" style={{ background: CHAMPAGNE, borderTop: `1px solid ${GOLD}`, borderBottom: `1px solid ${GOLD}` }}>
                    <th className={`${serif.className} py-2.5 px-3 text-base font-semibold`} style={{ color: BURGUNDY }}>Item</th>
                    <th className={`${serif.className} py-2.5 px-3 text-base font-semibold`} style={{ color: BURGUNDY }}>Color / Size</th>
                    <th className={`${serif.className} py-2.5 px-3 text-base font-semibold text-right`} style={{ color: BURGUNDY }}>Price</th>
                    <th className={`${serif.className} py-2.5 px-3 text-base font-semibold text-right`} style={{ color: BURGUNDY }}>Qty</th>
                    <th className={`${serif.className} py-2.5 px-3 text-base font-semibold text-right`} style={{ color: BURGUNDY }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item, i) => (
                    <tr key={i} className="jw-row" style={{ borderBottom: `1px solid ${CHAMPAGNE}` }}>
                      <td className="py-3 px-3 font-medium" style={{ color: CHOCOLATE }}>{item.name}</td>
                      <td className="py-3 px-3" style={{ color: MUTED }}>{item.color}/{item.size}</td>
                      <td className="py-3 px-3 text-right" style={{ color: MUTED }}>{formatINR(item.price)}</td>
                      <td className="py-3 px-3 text-right" style={{ color: MUTED }}>{item.qty}</td>
                      <td className="py-3 px-3 text-right font-medium" style={{ color: CHOCOLATE }}>{formatINR(item.price * item.qty)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="jw-rise flex justify-end mt-7 avoid-break" style={{ '--d': '.8s' }}>
              <div className="w-64 text-sm space-y-2">
                <div className="flex justify-between" style={{ color: MUTED }}>
                  <span>Subtotal</span><span>{formatINR(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between font-medium" style={{ color: BURGUNDY }}>
                    <span>Discount {order.couponCode && `(${order.couponCode})`}</span>
                    <span>-{formatINR(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between" style={{ color: MUTED }}>
                  <span>Shipping</span><span>{order.shippingFee === 0 ? 'Free' : formatINR(order.shippingFee)}</span>
                </div>
                <div
                  className="jw-exact flex justify-between items-baseline px-3 py-2.5 mt-2"
                  style={{ background: BURGUNDY, border: `1px solid ${GOLD}` }}
                >
                  <span className={`${serif.className} text-lg italic`} style={{ color: CHAMPAGNE }}>Total</span>
                  <span className={`${serif.className} jw-shimmer-text text-2xl font-semibold`}>{formatINR(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Thank you */}
            <div className="mt-12">
              <Ornament delay="1s" />
              <p className={`${serif.className} text-center italic text-xl mt-4`} style={{ color: BURGUNDY }}>
                Thank you for shopping with {settings?.storeName || 'MB Jewellery'}
              </p>
            </div>

            <div className="mt-6 no-print">
              <PrintButton />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}