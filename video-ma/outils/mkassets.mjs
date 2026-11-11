import { chromium, S } from "./lib.mjs";
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
// Photo de démo : voie ferrée + barrière (illustration générée)
await p.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb4d9"/><stop offset="1" stop-color="#e8d9c0"/></linearGradient>
<linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a8377"/><stop offset="1" stop-color="#5d574d"/></linearGradient>
<filter id="n"><feTurbulence baseFrequency="0.9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.28  0 0 0 0 0.25  0 0 0 0.35 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
<rect width="1200" height="430" fill="url(#sky)"/><ellipse cx="930" cy="150" rx="70" ry="70" fill="#fff3d0" opacity=".85"/>
<path d="M0 430 L0 380 Q200 330 420 372 T820 350 T1200 372 L1200 430Z" fill="#6f8a63"/>
<rect y="430" width="1200" height="470" fill="url(#gr)"/><rect y="430" width="1200" height="470" filter="url(#n)"/>
${Array.from({ length: 14 }, (_, i) => { const t = i / 13, y = 440 + t * t * 440, w = 60 + t * t * 900, h = 6 + t * 26; return `<rect x="${600 - w / 2}" y="${y}" width="${w}" height="${h}" fill="#4a3a2c"/>`; }).join("")}
<path d="M585 432 L190 900 L240 900 L597 432Z" fill="#c9cdd2"/><path d="M615 432 L1010 900 L960 900 L603 432Z" fill="#c9cdd2"/>
<g transform="translate(120,560)"><rect x="0" y="0" width="14" height="230" fill="#444"/><rect x="330" y="0" width="14" height="230" fill="#444"/>
${Array.from({ length: 6 }, (_, i) => `<rect x="${i * 57}" y="30" width="57" height="56" fill="${i % 2 ? "#fff" : "#d8232a"}"/>`).join("")}
${Array.from({ length: 6 }, (_, i) => `<rect x="${i * 57}" y="120" width="57" height="56" fill="${i % 2 ? "#d8232a" : "#fff"}"/>`).join("")}</g>
<g transform="translate(880,600)"><path d="M40 0 L80 190 L0 190Z" fill="#f08a1c"/><rect x="14" y="70" width="52" height="26" fill="#fff"/><rect x="-14" y="190" width="108" height="16" fill="#333"/></g>
</svg></body>`);
await p.screenshot({ path: S + "assets/Foto-Absperrung.jpg", type: "jpeg", quality: 88 });
// Tankbeleg de démo
await p.setViewportSize({ width: 800, height: 1100 });
await p.setContent(`<body style="margin:0;background:#3b3a38;display:grid;place-items:center;height:1100px"><div style="width:470px;background:#fbfaf6;padding:44px 40px;font:19px/1.55 'DejaVu Sans Mono',monospace;color:#222;transform:rotate(-1.5deg);box-shadow:0 20px 60px #0009">
<div style="text-align:center;font-weight:700;font-size:25px">DEMO-TANKSTELLE</div><div style="text-align:center">Musterstraße 1 · 00000 Musterstadt</div><hr style="border:0;border-top:2px dashed #999;margin:18px 0">
<div>Beleg-Nr. 000123 &nbsp; 09.11.2026 12:14</div><div>Säule 3</div><br><div style="display:flex;justify-content:space-between"><span>Diesel</span><span>24,72 l</span></div>
<div style="display:flex;justify-content:space-between"><span>Preis / l</span><span>1,699 €</span></div><hr style="border:0;border-top:2px dashed #999;margin:18px 0">
<div style="display:flex;justify-content:space-between;font-weight:700;font-size:26px"><span>SUMME</span><span>42,00 €</span></div><div style="display:flex;justify-content:space-between"><span>inkl. 19 % MwSt</span><span>6,71 €</span></div><br><div>Zahlung: Karte</div><br><div style="text-align:center">Vielen Dank und gute Fahrt!</div></div></body>`);
await p.screenshot({ path: S + "assets/Tankbeleg.jpg", type: "jpeg", quality: 88 });
await b.close();
