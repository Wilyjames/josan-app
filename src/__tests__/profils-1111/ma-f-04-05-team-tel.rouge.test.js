// ============================================================
//  PROFILS 1111 · M2.p-ma-f · PR-ma-f-04 et PR-ma-f-05 — BANC ROUGE VOULU (hotfix Team, côté Mitarbeiter, téléphone).
//  Lit src/lib/komm12-ma-premium.css et src/styles/ma-app.js (calcul, pas rendu).
//  PR-ma-f-04 : liste Chats, heure d'un fil NON LU en clair : var(--wa-knopf) = #00a884 sur blanc, 12 px → 3,03:1 (seuil 4,5).
//  PR-ma-f-05 : à 360 px, la date de la tête de Team est coupée (« Mi., 11.11.2… ») : l'ellipse de komm12 l. 214 pose la date
//     à côté du bouton « Antrag stellen » ; le mot « stellen » ne se retire que sous 360 px (ma-app.js l. 1456, max-width:359px).
//     Mesuré au navigateur : date 87 px pour 81 px à 360 ; seuil porté à 389 px → bouton 90 px, date 130/130, cible 44 px.
//  VERT quand le vert de l'heure non lue tient 4,5:1 sur blanc, ET quand « .mx-einr-zus » est retiré à 360 px.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import postcss from "postcss";
import { describe, it, expect } from "vitest";
import { kontrast } from "../_kaskade.js";
import { MA_APP_CSS } from "../../styles/ma-app.js";

const KOMM12 = fs.readFileSync(path.join(process.cwd(), "src/lib/komm12-ma-premium.css"), "utf8");
const regelnVon = (css) => { const out = []; postcss.parse(css).walkRules((r) => { let media = ""; for (let p = r.parent; p; p = p.parent) if (p.type === "atrule" && p.name === "media") media = p.params; r.walkDecls((d) => out.push({ sel: r.selector, prop: d.prop, wert: d.value.trim(), media, zeile: r.source.start.line })); }); return out; };
const K = regelnVon(KOMM12);
/** Jeton --wa-* en clair : déclaration sur `.maapp` hors @media dark. */
const jetonHell = (nom) => { let v = null; for (const r of K) if (r.prop === nom && !/dark/.test(r.media) && !/data-theme="dark"|\[data-theme=dark\]/.test(r.sel)) v = r.wert; return v; };
const aufWert = (w) => { const m = /^var\((--[\w-]+)\)$/.exec(w); return m ? jetonHell(m[1]) : w; };

describe("PR-ma-f-04 · Team, heure d'un fil non lu (clair) ≥ 4,5:1", () => {
  const regel = K.filter((r) => /mx-team-unread \.mx-l1>small/.test(r.sel) && r.prop === "color" && !/dark/.test(r.media)).pop();
  it("garde-fou : la règle existe", () => { expect(regel).toBeTruthy(); });
  it("contraste sur blanc", () => {
    const farbe = aufWert(regel.wert);
    expect(farbe, `l. ${regel.zeile} color:${regel.wert}`).toMatch(/^#[0-9a-f]{6}$/i);
    expect(kontrast(farbe, "#ffffff"), `l. ${regel.zeile} color:${regel.wert} = ${farbe}`).toBeGreaterThanOrEqual(4.5);
  });
});

describe("PR-ma-f-05 · Team à 360 px : la date de la tête n'est pas coupée (« stellen » se retire)", () => {
  const M = regelnVon(MA_APP_CSS);
  const parMax = (media) => { const m = /max-width:\s*(\d+)px/.exec(media); return m ? Number(m[1]) : Infinity; };
  it("garde-fou : l'ellipse de la date existe bien à côté du bouton (komm12)", () => {
    expect(K.some((r) => /\.mx-top:has\(\.mx-einr\) \.mx-hi small/.test(r.sel) && r.prop === "text-overflow")).toBe(true);
  });
  it("une règle retire .mx-einr-zus à 360 px", () => {
    const retire = [...M, ...K].filter((r) => /\.mx-einr-zus/.test(r.sel) && r.prop === "display" && r.wert === "none");
    expect(retire.some((r) => parMax(r.media) >= 360), `seuils trouvés : ${retire.map((r) => r.media).join(" ; ")}`).toBe(true);
  });
});
