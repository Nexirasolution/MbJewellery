// Theme: Royal Burgundy & Luxury Gold.
// Each status keeps a clearly different colour so orders are easy to scan in a list.
const STYLES = {
  placed:    { bg: '#F1E7CE', text: '#7A6258', border: '#E8D8B5', dot: '#B8A98A' },                  // champagne: waiting
  confirmed: { bg: '#F8EBC4', text: '#8F7220', border: '#D4AF37', dot: '#D4AF37' },                  // gold: accepted
  packed:    { bg: '#E8D8B5', text: '#2B1717', border: '#D4AF37', dot: '#2B1717' },                  // deep champagne: ready
  shipped:   { bg: '#650018', text: '#E8D8B5', border: '#D4AF37', dot: '#D4AF37', pulse: true },     // burgundy: on its way
  delivered: { bg: '#E3EDDF', text: '#3E6B3A', border: '#B9D1B2', dot: '#3E6B3A' },                  // soft green: done
  cancelled: { bg: '#F4D9DE', text: '#8A1330', border: '#E6B3BC', dot: '#8A1330' },                  // rose: stopped
  returned:  { bg: '#F6E0D2', text: '#A4552F', border: '#E7BFA6', dot: '#A4552F' },                  // terracotta: came back
};

const FALLBACK = STYLES.placed;

export default function StatusBadge({ status }) {
  const s = STYLES[status] || FALLBACK;

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium capitalize"
      style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${s.pulse ? 'animate-pulse' : ''}`}
        style={{ background: s.dot }}
        aria-hidden="true"
      />
      {status}
    </span>
  );
}