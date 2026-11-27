/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      animation: {
        marquee: 'marquee 22s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%':   { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      colors: {
        // Palette: Royal Burgundy & Luxury Gold
        // #650018 #D4AF37 #F8F3E9 #2B1717 #E8D8B5
        brand: {
          // New names (use these going forward)
          burgundy: '#650018',      // primary brand color (header, footer, buttons, highlights)
          burgundydark: '#4A0012',  // darker burgundy, for hovers and gradients
          gold: '#D4AF37',          // secondary: buttons, icons, borders, accents
          ivory: '#F8F3E9',         // page background
          champagne: '#E8D8B5',     // soft fills, borders, accents
          chocolate: '#2B1717',     // headings and body text

          // Legacy names: kept so existing classes like bg-brand-magenta keep working.
          // They now resolve to the burgundy and gold palette.
          teal: '#650018',          // was teal primary -> burgundy
          tealdark: '#4A0012',      // was dark teal hover -> dark burgundy
          cream: '#F8F3E9',         // was page background -> ivory
          sand: '#E8D8B5',          // was borders, soft fills -> champagne
          ink: '#2B1717',           // was text -> dark chocolate
          magenta: '#650018',       // primary -> burgundy
          rose: '#8A1230',          // hover -> lighter burgundy (derived)
          pink: '#D4AF37',          // accent -> gold
          green: '#8A1230',         // highlight -> lighter burgundy (derived)
          deepgreen: '#650018'      // -> burgundy
        }
      },
      fontFamily: {
        display: ['var(--font-display)'],
        body: ['var(--font-body)']
      },
      boxShadow: {
        soft: '0 8px 30px -8px rgba(101,0,24,0.18)'
      },
      borderRadius: {
        xl2: '1.25rem'
      }
    }
  },
  plugins: []
};