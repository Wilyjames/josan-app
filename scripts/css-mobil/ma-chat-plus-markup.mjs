// 07.11.2026 · B.ma2 (t-1 statut, t-2 sondages, t-3 vocaux) · le VRAI balisage des composants du chat MA
// (données ERFUNDEN), pour ma-chat-plus-responsive.mjs. Sortie JSON : { kopf, blasen } (deux fragments HTML).
// Usage : npx vite-node scripts/css-mobil/ma-chat-plus-markup.mjs > ma-chat-plus.json
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h, Fragment } from "react";
import { existsSync } from "node:fs"; import { fileURLToPath } from "node:url";
const tt = (s) => s;
const { default: MeinStatus, StatusPuce } = await import("../../src/modules/chat/components/ChatStatus.jsx");
const LANG = "Anna-Lena Beispielname-Langhausen";
const S = { emoji: "🚧", text: "Auf der Baustelle Donaudampfschifffahrt bis 14 Uhr", bis: null };
const kopf = renderToStaticMarkup(h(Fragment, null,
  h(MeinStatus, { tt, anfang: S }),
  h(MeinStatus, { tt, anfang: S, startOffen: true })));
const blase = (inhalt) => `<div class="bub"><div class="bub-n"><span aria-hidden="true" class="csk-ini" style="width:20px;height:20px;font-size:8px">AB</span>${LANG}${renderToStaticMarkup(h(StatusPuce, { status: S, tt }))}</div><div class="bub-t">${inhalt}</div><div class="bub-m">Sa., 09:12</div></div>`;
const blasen = [blase("Morgen 6 Uhr am Tor 3?")];
// 08.11 · MJ-S2 : une bulle retirée, comme MaChatSchichten la rend
{ const jsx = (await import("node:fs")).readFileSync(new URL("../../src/modules/chat/components/MaChatSchichten.jsx", import.meta.url), "utf8");
  const m = jsx.match(/m\.zurueckgezogen \? <em className="([^"]+)">/); blasen.push(blase(`<em class="${m ? m[1] : "fns"}">Gelöscht</em>`)); }
const extra = [];
// chaque tête ajoute son morceau ; un morceau présent qui casse fait échouer la sonde (jamais un vert à vide).
for (const f of ["ma-chat-plus-markup-umfrage.mjs", "ma-chat-plus-markup-sprache.mjs", "ma-chat-plus-markup-termin.mjs"]) {
  const u = new URL("./" + f, import.meta.url);
  if (!existsSync(fileURLToPath(u))) continue;
  const m = await import(u.href); extra.push(...(await m.default({ h, renderToStaticMarkup, tt, blase })));
}
console.log(JSON.stringify({ kopf, blasen: blasen.concat(extra).join("") }));
