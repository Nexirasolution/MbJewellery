import Link from 'next/link';
import { MessageCircle, Gem, Sparkles, Gift, Truck, Users, Search, Send, PackageCheck } from 'lucide-react';
import { dbConnect } from '@/lib/mongodb';
import Category from '@/models/Category';

// Luxury theme: Royal Burgundy / Luxury Gold / Ivory / Dark Chocolate / Champagne
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const INK = '#2B1717';
const INK_FAINT = '#6E5A56';
const CHAMPAGNE = '#E8D8B5';
const FONT_SERIF = "Georgia, 'Times New Roman', serif";

// Refresh the shop button's category at most once an hour
export const revalidate = 3600;

// Link to New Arrivals in the first active main category (same sort order as the
// navbar). Falls back to the homepage if the lookup fails or there are no categories.
async function getShopHref() {
  try {
    await dbConnect();
    const first = await Category.findOne({ isActive: true, parent: null })
      .sort({ sortOrder: 1, name: 1 })
      .select('slug')
      .lean();
    return first?.slug ? `/category/${first.slug}?flag=newarrival` : '/';
  } catch {
    return '/';
  }
}

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '917330991987';

export const metadata = {
  title: 'About Us | MB Jewellery',
  description:
    'Meet Bharathi, founder of MB Jewellery, Renigunta. Elegant jewellery collections for every occasion, with custom and bulk orders and shipping across India.',
};

const HIGHLIGHTS = [
  {
    icon: Gem,
    title: 'Elegant designs',
    text: 'Necklaces, earrings, bangles and more, chosen to add a little sparkle to every look.',
  },
  {
    icon: Sparkles,
    title: 'Made for every occasion',
    text: 'From everyday wear to weddings and festive days, there is a piece for each moment.',
  },
  {
    icon: Gift,
    title: 'Perfect for gifting',
    text: 'Birthdays, anniversaries or festivals, find something special for someone you love.',
  },
  {
    icon: Users,
    title: 'Custom and bulk orders',
    text: 'Planning a function, a group order or stocking your own store? We are happy to help.',
  },
  {
    icon: Truck,
    title: 'Shipping across India',
    text: 'We deliver to your doorstep, wherever you are in India.',
  },
];

const STEPS = [
  { icon: Search, title: 'Browse', text: 'Explore our latest jewellery collections online.' },
  { icon: Send, title: 'Message us', text: 'Share your choice or custom request on WhatsApp.' },
  { icon: PackageCheck, title: 'Receive', text: 'We pack it with care and ship it to you.' },
];

// Small diamond ornament used as a section divider
function Ornament({ color = GOLD }) {
  return (
    <div className="flex items-center justify-center gap-3" aria-hidden="true">
      <span className="h-px w-14" style={{ background: color }} />
      <svg width="12" height="12" viewBox="0 0 12 12" fill={color}>
        <path d="M6 0l6 6-6 6-6-6z" />
      </svg>
      <span className="h-px w-14" style={{ background: color }} />
    </div>
  );
}

export default async function AboutPage() {
  const shopHref = await getShopHref();
  const bulkUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hi MB Jewellery, I would like to know more about custom and bulk orders.'
  )}`;

  return (
    <main style={{ background: IVORY, color: INK }}>
      {/* Hero */}
      <section className="max-w-3xl mx-auto px-6 pt-16 pb-14 sm:pt-24 sm:pb-20 text-center">
        <p
          className="text-[12px] sm:text-[13px] mb-5 uppercase"
          style={{ color: BURGUNDY, letterSpacing: '0.28em' }}
        >
          Jewellery Collections
        </p>
        <h1
          className="text-[34px] sm:text-[50px] leading-[1.15]"
          style={{ fontFamily: FONT_SERIF, color: BURGUNDY }}
        >
          Welcome to MB Jewellery
        </h1>
        <div className="mt-7 mb-7">
          <Ornament />
        </div>
        <p className="text-[16px] sm:text-[17px] leading-[1.85]" style={{ color: INK_FAINT }}>
          Beautiful jewellery for the moments you want to remember, from our home in Renigunta to
          yours.
        </p>
      </section>

      {/* Founder story */}
      <section style={{ background: CHAMPAGNE }}>
        <div className="max-w-5xl mx-auto px-6 py-14 sm:py-20 grid gap-10 sm:grid-cols-12 items-center">
          {/* Monogram frame (swap for a photo of the founder or the shop if you like) */}
          <div className="sm:col-span-4 flex justify-center">
            <div
              className="flex items-center justify-center w-44 h-44 sm:w-52 sm:h-52"
              style={{ background: BURGUNDY, border: `2px solid ${GOLD}`, outline: `6px solid ${BURGUNDY}`, outlineOffset: '-12px' }}
            >
              <span
                className="text-[44px] sm:text-[52px]"
                style={{ fontFamily: FONT_SERIF, color: GOLD, letterSpacing: '0.08em' }}
              >
                MB
              </span>
            </div>
          </div>

          <div className="sm:col-span-8">
            <h2 className="text-[26px] sm:text-[30px] mb-5" style={{ fontFamily: FONT_SERIF, color: BURGUNDY }}>
              Hi, I&rsquo;m Bharathi
            </h2>
            <div
              className="space-y-4 text-[16px] leading-[1.9]"
              style={{ fontFamily: FONT_SERIF, color: INK }}
            >
              <p>
                I started MB Jewellery out of a love for jewellery and the joy it brings to every
                occasion.
              </p>
              <p>
                We bring you a collection of jewellery carefully selected to suit your style and
                make every outfit feel complete, whether it is for everyday wear or a special day.
              </p>
              <p>
                We share our latest collections and product videos on our social media, so you
                always know about new arrivals and trending designs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What makes us special */}
      <section className="max-w-5xl mx-auto px-6 py-14 sm:py-20">
        <h2
          className="text-[26px] sm:text-[30px] text-center mb-4"
          style={{ fontFamily: FONT_SERIF, color: BURGUNDY }}
        >
          What makes MB Jewellery special
        </h2>
        <div className="mb-10 sm:mb-12">
          <Ornament />
        </div>

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="p-6 text-center"
              style={{ background: '#FFFFFF', border: `1px solid ${CHAMPAGNE}`, borderTop: `3px solid ${GOLD}` }}
            >
              <div
                className="mx-auto mb-4 flex items-center justify-center w-11 h-11 rounded-full"
                style={{ background: BURGUNDY, color: GOLD }}
              >
                <Icon size={20} strokeWidth={1.5} />
              </div>
              <h3 className="text-[17px] mb-2" style={{ fontFamily: FONT_SERIF, color: BURGUNDY }}>
                {title}
              </h3>
              <p className="text-[14px] leading-[1.75]" style={{ color: INK_FAINT }}>
                {text}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* How it works */}
      <section style={{ borderTop: `1px solid ${CHAMPAGNE}`, borderBottom: `1px solid ${CHAMPAGNE}` }}>
        <div className="max-w-4xl mx-auto px-6 py-14 sm:py-16">
          <h2
            className="text-[24px] sm:text-[28px] text-center mb-10"
            style={{ fontFamily: FONT_SERIF, color: INK }}
          >
            How to order
          </h2>
          <ol className="grid gap-8 sm:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="text-center">
                <div className="mx-auto mb-3 flex items-center justify-center w-12 h-12 rounded-full" style={{ border: `1px solid ${GOLD}`, color: BURGUNDY }}>
                  <Icon size={20} strokeWidth={1.5} />
                </div>
                <p className="text-[12px] mb-1 uppercase" style={{ color: BURGUNDY, letterSpacing: '0.2em' }}>
                  Step {i + 1}
                </p>
                <h3 className="text-[18px] mb-1.5" style={{ fontFamily: FONT_SERIF, color: INK }}>
                  {title}
                </h3>
                <p className="text-[14px] leading-[1.75]" style={{ color: INK_FAINT }}>
                  {text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Call to action */}
      <section style={{ background: BURGUNDY }}>
        <div className="max-w-3xl mx-auto px-6 py-14 sm:py-16 text-center">
          <h2 className="text-[26px] sm:text-[30px] mb-3" style={{ fontFamily: FONT_SERIF, color: IVORY }}>
            Find your next favourite piece
          </h2>
          <div className="my-5">
            <Ornament />
          </div>
          <p className="text-[15px] leading-[1.8] mb-8" style={{ color: CHAMPAGNE }}>
            Browse the latest collections, or message us for custom and bulk orders.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={shopHref}
              className="w-full sm:w-auto px-7 py-3 text-sm font-medium transition-opacity hover:opacity-90"
              style={{ background: GOLD, color: INK, borderRadius: '4px' }}
            >
              Shop new arrivals
            </Link>
            <a
              href={bulkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-medium transition-opacity hover:opacity-90"
              style={{ border: `1px solid ${GOLD}`, color: IVORY, borderRadius: '4px' }}
            >
              <MessageCircle size={16} strokeWidth={1.75} /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}