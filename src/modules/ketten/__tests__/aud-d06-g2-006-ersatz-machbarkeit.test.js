// ============================================================
//  AUD-D06-G2-006 (04.11.2026) — « ERSATZ VORBEREITEN » SANS LA MACHBARKEIT.
//  Constat (Wochenplan, EL) : chaque candidat « NICHT BEWERTET · Quelle nicht
//  gelesen », pas de filtre de Funktion, date en ISO « 2026-11-04 ».
//   ① avec les déclarations lues (state:verf), chaque candidat porte sa lage
//     (frei / will_arbeiten / nicht_verfuegbar) et sa source ;
//   ② sans elles, toujours « nicht bewertet » (rien d'inventé) ;
//   ③ la date de l'en-tête est allemande ;
//   ④ le Wochenplan passe la Funktion de la ligne absente et les déclarations.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import ErsatzKetteHost from "../components/ErsatzKetteHost.jsx";

const APP = readFileSync(join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
const KONTEXT = { weekTag: "KW45", block: 0, tag: 2, pi: 0, abwesender: "Erika Muster", baustelle: "Musterstadt", datum: "2026-11-04", funktion: "175 SA W" };
const befund = { kandidaten: ["Lena Beispiel", "Max Beispiel", "Udo Probe"], gesperrt: null, nachgereiht: null };
const anker = (html) => [...html.matchAll(/data-anker="kette\.kandidat[^"]*"[^>]*>/g)].length;

describe("AUD-D06-G2-006 — l'Ersatz lit la Machbarkeit du Planungsassistent", () => {
  it("① déclarations lues : chaque candidat est évalué, avec sa source", () => {
    const meldung = (n) => ({ "Max Beispiel": "plus", "Udo Probe": "nein" })[n] || null;
    const html = renderToStaticMarkup(createElement(ErsatzKetteHost, { kontext: KONTEXT, befund, verfuegbarGelesen: true, meldung }));
    expect(anker(html)).toBeGreaterThanOrEqual(3);
    expect(html).not.toMatch(/nicht bewertet/i);
  });
  it("② sans lecture : « nicht bewertet », comme avant", () => {
    const html = renderToStaticMarkup(createElement(ErsatzKetteHost, { kontext: KONTEXT, befund }));
    expect(html).toMatch(/nicht bewertet/i);
  });
  it("③ la date de l'en-tête est au format allemand", () => {
    const html = renderToStaticMarkup(createElement(ErsatzKetteHost, { kontext: KONTEXT, befund }));
    expect(html).toContain("04.11.2026");
    expect(html).not.toContain("2026-11-04");
  });
  it("④ le Wochenplan passe la Funktion de la ligne et les déclarations state:verf", () => {
    const bloc = APP.slice(APP.indexOf("{ersatzKette&&(()=>{"), APP.indexOf("{zDetail&&(()=>{const b=week.blocks[zDetail.bi];"));
    expect(bloc).toContain("befund={befundFor(ersatzKette.bi,ersatzKette.d,b.addr,pd.funktion)}");
    expect(bloc).toContain("verfuegbarGelesen={verf!=null}");
    // M3 dispo-verw-fix-1208 (08.12, constat 7) : l'id se résout UNIQUE (deux homonymes : aucune déclaration, jamais celle du premier) — même lecture de state:verf
    expect(bloc).toMatch(/meldung=\{\(n\)=>\{const sd=data\.stammdaten,a=maByName\(sd,n\),z=maByName\(\{mitarbeiter:\[\.\.\.\(\(sd&&sd\.mitarbeiter\)\|\|\[\]\)\]\.reverse\(\)\},n\),id=a&&a===z\?a\.id:null;return \(id&&verf&&verf\[id\]&&verf\[id\]\[isoDay\(dd\)\]\)\|\|null;\}\}/);
    expect(APP).toContain("const befundFor=(bi,d,bAddr,fnFest=\"\")=>{const fn=clean(fnFest)||clean(assistFn[`${bi}_${d}`])||offeneFunktion(bi,d);");
  });
});
