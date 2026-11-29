// Standalone "fișă" PDF shell (direction B): paper background, post-it cards, hand-written kicker.
// Independent of the UI theme — this HTML is written into a separate print window.

export const SCHOOL_URL = "https://scoaladefacilitare.ro/";

const LOGO_SVG = `<svg viewBox="0 0 100 100" width="30" height="30" aria-hidden="true"><g fill="none" stroke="#131433" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><path d="M34 22 12 50 34 78"/><path d="M66 22 88 50 66 78"/></g><rect x="42" y="33" width="16" height="34" rx="4" fill="#FF343E"/></svg>`;

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=Caveat:wght@500;700&display=swap" rel="stylesheet">`;

const CSS = `
:root{--paper:#F8F7F1;--ink:#131433;--wall:#2A1A89;--y:#FFE648;--b:#74D1FF;--m:#70F6B5;--p:#FF8FC3;--o:#FFA742;--hot-ink:#B00A1D}
*{box-sizing:border-box}
@page{size:A4;margin:12mm}
html,body{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:var(--paper);color:var(--ink);font-family:'Bricolage Grotesque',system-ui,sans-serif;line-height:1.5;font-size:12px}
.sheet{max-width:860px;margin:0 auto;padding:26px 28px 20px}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:15px;letter-spacing:-.01em}
.kicker{font-family:'Caveat',cursive;font-size:26px;color:#4a4d66;margin:14px 0 0;line-height:1}
h1{font-size:34px;line-height:1.08;font-weight:800;letter-spacing:-.025em;margin:4px 0 6px;overflow-wrap:anywhere}
.muted{color:#4a4d66;font-size:11px}
.lead{font-size:11px;color:#4a4d66;margin:0 0 10px}
h2{display:inline-block;margin:26px 0 12px;padding:3px 12px;background:var(--y);font-size:12px;font-weight:800;letter-spacing:.07em;transform:rotate(-1deg);box-shadow:0 4px 6px -3px #0004;break-after:avoid}
h2:nth-of-type(4n+2){background:var(--b);transform:rotate(.8deg)}
h2:nth-of-type(4n+3){background:var(--m);transform:rotate(-.6deg)}
h2:nth-of-type(4n+4){background:var(--p);transform:rotate(1deg)}
h3{font-size:12px;margin:12px 0 6px;font-weight:800}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:6px}
.box{padding:12px 13px;background:var(--y);box-shadow:0 8px 10px -6px #0005;break-inside:avoid;position:relative}
.box:nth-child(4n+1){background:var(--y);transform:rotate(-1deg)}
.box:nth-child(4n+2){background:var(--b);transform:rotate(.8deg)}
.box:nth-child(4n+3){background:var(--m);transform:rotate(.6deg)}
.box:nth-child(4n+4){background:var(--p);transform:rotate(-.8deg)}
.box h3{font-size:11px;letter-spacing:.08em;margin:0 0 6px;font-weight:800}
.row{display:flex;justify-content:space-between;gap:10px;font-size:11px;padding:2px 0;border-bottom:1px dashed #13143355}
.row b{text-align:right}
.risk,.warn,.tip{padding:9px 13px;margin:9px 0;font-size:11px;box-shadow:0 6px 8px -5px #0005;break-inside:avoid;border-left:5px solid var(--ink)}
.risk{background:var(--p);transform:rotate(-.3deg)}
.warn{background:var(--o);transform:rotate(.3deg)}
.tip{background:var(--m);transform:rotate(-.2deg)}
.activity{background:#fff;border-top:12px solid var(--y);padding:12px 15px;margin:14px 0;box-shadow:0 8px 12px -7px #0006;break-inside:avoid}
.activity:nth-of-type(3n+2){border-top-color:var(--b)}
.activity:nth-of-type(3n+3){border-top-color:var(--m)}
.activity h3{margin:0 0 4px;font-size:15px;letter-spacing:-.01em}
.chip{font-size:10px;font-weight:600;border:1.5px solid var(--ink);border-radius:99px;padding:1px 7px;margin-left:6px;vertical-align:middle}
.meta{font-size:10px;color:#4a4d66;margin-bottom:6px}
.steps{margin:6px 0;padding-left:18px;font-size:11px}
.steps li{margin:2px 0}
.ftip{background:var(--m);border-left:5px solid var(--ink);padding:6px 10px;font-size:11px}
.tipbox{background:var(--y);padding:10px 14px;margin:10px 0;font-size:11px;box-shadow:0 6px 8px -5px #0005;transform:rotate(-.3deg);break-inside:avoid}
ul{font-size:11px;line-height:1.6}
.footer{margin-top:24px;padding:12px 14px;background:var(--b);font-size:10.5px;box-shadow:0 8px 10px -6px #0005;break-inside:avoid;transform:rotate(.3deg)}
.credit{margin-top:12px;font-size:9px;color:#4a4d66}
.end{margin-top:22px;border-top:2px solid var(--ink);padding-top:8px;display:flex;justify-content:space-between;align-items:center;gap:12px;font-weight:600;break-inside:avoid}
.end a{color:var(--hot-ink);font-weight:800;text-decoration:none}
`;

export type PdfShell = {
  lang: string;
  title: string;      // user's design name (already HTML-escaped)
  product: string;    // "Facilitation Mixer" / "Meeting Mixer"
  kicker: string;     // hand-written line
  meta: string;       // date / description line
  body: string;       // sections HTML
  campaign: string;   // utm_campaign
};

export function buildPdfHtml(p: PdfShell): string {
  const href = `${SCHOOL_URL}?utm_source=mixer&utm_medium=pdf&utm_campaign=${p.campaign}`;
  return `<!doctype html><html lang="${p.lang}"><head><meta charset="utf-8"><title>${p.title}</title>${FONTS}<style>${CSS}</style></head><body><div class="sheet">
<div class="brand">${LOGO_SVG}<span>${p.product}</span></div>
<div class="kicker">${p.kicker}</div>
<h1>${p.title}</h1>
<div class="muted">${p.meta}</div>
${p.body}
<div class="end"><span>Școala de Facilitare</span><a href="${href}">scoaladefacilitare.ro →</a></div>
</div></body></html>`;
}

// Writes the HTML into the print window and prints once web fonts are ready (or after a short timeout).
export function printPdfWindow(w: Window, html: string) {
  w.document.write(html);
  w.document.close();
  const fonts = w.document.fonts?.ready ?? Promise.resolve();
  Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(() => setTimeout(() => w.print(), 200));
}
