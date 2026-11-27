// components/PrintStyles.jsx
// Drop <PrintStyles /> into any page that has a `.print-area` wrapper.
// When printing: hides navbar/footer/floating buttons, sets the sheet to A5,
// and prints only the `.print-area` content.
//
// Luxury Jewellery palette, kept print-safe: white paper, dark chocolate text,
// burgundy headings and thin gold / champagne rules. All site animations are
// switched off for print so nothing prints half-faded.

const css = `
@page {
  size: A5 portrait;   /* 148mm x 210mm */
  margin: 8mm;
}

@media print {
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    min-height: 0 !important;
    height: auto !important;
    background: #fff !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* Hide everything that is not the print area, or an ancestor/descendant of it */
  body *:not(.print-area):not(.print-area *):not(:has(.print-area)) {
    display: none !important;
  }

  /* Strip spacing/limits from the layout wrappers around the print area */
  body :has(.print-area):not(.print-area) {
    margin: 0 !important;
    padding: 0 !important;
    min-height: 0 !important;
    max-width: none !important;
    width: auto !important;
    border: none !important;
    box-shadow: none !important;
  }

  .print-area {
    width: 100% !important;
    max-width: none !important;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    background: transparent !important;
    color: #2B1717;                      /* dark chocolate text */
  }

  /* Turn off every animation/transition and show content at full strength,
     so entrance effects (opacity 0 -> 1) never print blank or half-faded */
  .print-area,
  .print-area * {
    animation: none !important;
    transition: none !important;
    opacity: 1 !important;
    filter: none !important;
    text-shadow: none !important;
  }
  /* Decorative layers (sparkles, shine sweeps, lattice) have no place on paper */
  .print-area [class*="spark"],
  .print-area [class*="shine"],
  .print-area [class*="lattice"] {
    display: none !important;
  }

  /* Jewellery look on paper: burgundy serif headings, gold hairline rules */
  .print-area h1,
  .print-area h2,
  .print-area h3 {
    color: #650018 !important;
    font-family: Georgia, 'Times New Roman', serif;
    font-weight: 400;
  }
  .print-area hr {
    border: 0 !important;
    border-top: 1px solid #D4AF37 !important;
  }
  .print-area table {
    border-collapse: collapse;
  }
  .print-area th {
    color: #650018 !important;
    border-bottom: 1px solid #D4AF37 !important;
  }
  .print-area td {
    border-bottom: 1px solid #E8D8B5;
  }

  .print-area tr,
  .print-area .avoid-break {
    break-inside: avoid;
  }

  .no-print {
    display: none !important;
  }
}
`;

export default function PrintStyles() {
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}