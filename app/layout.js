import './globals.css';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import { unstable_cache } from 'next/cache';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from '@/components/CartContext';
import { WishlistProvider } from '@/components/WhishlistContext';
// import BottomNav from '@/components/BottomNav';
import { dbConnect } from '@/lib/mongodb';
import Settings from '@/models/Settings';

// Display: elegant high-contrast serif for headings. Body: clean geometric sans.
const display = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const body = Jost({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['300', '400', '500', '600'],
  display: 'swap',
});

// Theme: Royal Burgundy & Luxury Gold
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const IVORY = '#F8F3E9';
const CHOCOLATE = '#2B1717';
const CHAMPAGNE = '#E8D8B5';
const ALERT = '#B0503A';

const SITE_NAME = 'Shea Fashions';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.sheafashions.in';
const DEFAULT_TITLE = 'Shea Fashions - Fashion Jewellery, Necklaces, Earrings & Bangles Online';
const DEFAULT_DESCRIPTION =
  'Shop fashion jewellery online from Shea Fashions: necklaces, earrings, bangles, rings, bridal sets and gift combos. Elegant designs, a lasting finish and delivery across India.';
// Place a 1200x630 image at /public/og-image.jpg
const DEFAULT_OG_IMAGE = '/og-image.jpg';

// Cached for 1 hour. Call revalidateTag('settings') after saving settings in admin.
const getSeoSettings = unstable_cache(
  async () => {
    try {
      await dbConnect();
      const s = await Settings.findOne({ key: 'global' })
        .select('seoTitle seoDescription')
        .lean();
      return s
        ? { seoTitle: s.seoTitle || null, seoDescription: s.seoDescription || null }
        : null;
    } catch {
      return null;
    }
  },
  ['global-seo-settings'],
  { revalidate: 3600, tags: ['settings'] }
);

export async function generateMetadata() {
  const settings = await getSeoSettings();

  const title = settings?.seoTitle || DEFAULT_TITLE;
  const description = settings?.seoDescription || DEFAULT_DESCRIPTION;

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${SITE_NAME}` },
    description,
    applicationName: SITE_NAME,
    keywords: [
      'fashion jewellery online',
      'artificial jewellery online',
      'necklace sets for women',
      'earrings online',
      'bangles online',
      'bridal jewellery sets',
      'jewellery gift combos',
      'Shea Fashions',
      'jewellery India',
    ],
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    category: 'jewellery',
    alternates: {
      canonical: '/',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    openGraph: {
      title,
      description,
      url: SITE_URL,
      siteName: SITE_NAME,
      locale: 'en_IN',
      type: 'website',
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} - Fashion Jewellery & Gift Sets`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
    formatDetection: {
      telephone: false,
      email: false,
      address: false,
    },
    // Add NEXT_PUBLIC_GOOGLE_VERIFICATION to .env to verify Google Search Console
    verification: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION }
      : undefined,
    icons: {
      icon: '/favicon.ico',
      apple: '/apple-touch-icon.png',
    },
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  // Colours the mobile browser bar burgundy
  themeColor: BURGUNDY,
};

// Structured data (JSON-LD) so Google can understand the brand and site
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      // Add your social profile URLs here, e.g. Instagram, Facebook
      sameAs: [],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: 'en-IN',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN">
      {/* background (ivory) and text colour come from globals.css */}
      <body className={`${display.variable} ${body.variable} font-body antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />

        <CartProvider>
          <WishlistProvider>
            {children}

            {/* spacer so page content isn't hidden behind the fixed mobile nav */}
            <div className="md:hidden h-16" />

            {/* <BottomNav /> */}
          </WishlistProvider>
        </CartProvider>

        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3500,
            style: {
              fontFamily: 'var(--font-body)',
              background: IVORY,
              color: CHOCOLATE,
              border: `1px solid ${GOLD}`,
              borderRadius: '0',
              boxShadow: `0 14px 28px -16px rgba(101, 0, 24, 0.45), 0 0 0 4px ${CHAMPAGNE}`,
              fontSize: '13px',
              fontWeight: '500',
            },
            success: {
              iconTheme: { primary: BURGUNDY, secondary: GOLD },
            },
            error: {
              iconTheme: { primary: ALERT, secondary: IVORY },
            },
          }}
        />
      </body>
    </html>
  );
}