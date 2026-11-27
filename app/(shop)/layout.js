import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import { getNavCategories } from '@/lib/navCategories';

// Theme: Royal Burgundy #650018, Luxury Gold #D4AF37, Ivory #F8F3E9,
// Dark Chocolate #2B1717, Champagne #E8D8B5
const globalTheme = `
  ::selection { background: #D4AF37; color: #650018; }
  .shop-main :focus-visible { outline: 2px solid #D4AF37; outline-offset: 2px; }
`;

export default async function ShopLayout({ children }) {
  // Cached on the server, so the navbar needs no /api/categories call per visitor
  const categories = await getNavCategories();

  return (
    <>
      <style>{globalTheme}</style>
      <Navbar categories={categories} />
      <main
        className="shop-main min-h-screen"
        style={{ background: '#F8F3E9', color: '#2B1717' }}
      >
        {children}
      </main>
      <Footer />
      <WhatsAppButton phone="917330991987" />
    </>
  );
}