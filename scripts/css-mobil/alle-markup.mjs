// 07.11.2026 · team-3css (B.dispo) · le vrai balisage de AlleMitarbeiterKanal (données ERFUNDEN), pour alle-team-responsive.mjs.
// Usage : npx vite-node scripts/css-mobil/alle-markup.mjs src/modules/chat/components/AlleMitarbeiterKanal.jsx > alle.html
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h } from "react";
const { default: K } = await import(new URL("../../" + process.argv[2], import.meta.url).href);
const A = { nachrichten: [
 { id: "a1", ts: "2026-11-07T08:00:00Z", wer: "Anna Beispielname-Langhausen", seite: "dispo", mein: false, text: "Guten Morgen zusammen, heute Baustellenbegehung Donaudampfschifffahrtsgesellschaftskapitän 14 Uhr — bitte Sicherheitsschuhe mitbringen.", zurueckgezogen: false, gelesen: true },
 { id: "a2", ts: "2026-11-07T08:05:00Z", wer: "Bert", seite: "baustelle", mein: true, text: "Bin da", zurueckgezogen: false, gelesen: true }], zaehler: { dispo: 4, baustelle: 13 } };
console.log(renderToStaticMarkup(h(K, { server: {}, anfang: A, tt: (s) => s })));
