// ============================================================
//  Lot 4 (n°105, compte 3, P-INNEN-WOCHE-BAU) — banc de fix:v2_antwort_woche_1220 (concept 13.6) : une réponse tardive datée de la
//  semaine précédente ne remplace pas la semaine sélectionnée. Moteur : zeit/zeitachse.js#antwortGilt ; branché dans
//  anschluss/quellenZeitVoll.js. Hôte : le bandeau des sources de l'écran Zeit / Wochenplan V2 (QuellenBand → QuellenZeitVoll).
//   ① clé AUS : le bandeau rendu (5 scènes, dont la réponse tardive) est identique À L'OCTET (toEqual) à la capture faite sur la
//      prod af681c95c5 AVANT le lot (fixtures/antwort-woche-1220.vorher.json) ; antwortGilt sous la forme d'hier = même verdict ;
//   ② clé AN : la réponse de la semaine précédente ne remplace pas la semaine choisie (Wochenplan « nicht gelesen », dit pourquoi) ;
//      la réponse de la bonne semaine reste « gelesen » ;
//   ③ bord dimanche–lundi en heure de Berlin (dimanche 23:59 / lundi 00:00), le même en TZ=UTC et en TZ=Europe/Berlin.
//  Données INVENTÉES (anschluss/__tests__/_echtWelt.js). Aucune paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../../anschluss/appStand.js";
import { _zusatzLeeren } from "../../anschluss/zusatz.js";
import { QuellenBand } from "../../anschluss/QuellenBand.jsx";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { alsProfil } from "../../anschluss/__tests__/_rechte.js";
import { vorwoche, folgewoche, T0 } from "../../anschluss/__tests__/_kr3Szenen.jsx";
import { antwortGilt } from "../zeitachse.js";

const KEY = "fix:v2_antwort_woche_1220";
const BASIS = { "concept:v2_echte_daten_1217": "an", "concept:v2_quellen_zeit_1218": "an", "concept:v2_quellen_zeit_voll_1219": "an", "concept:v2_maxalter_1219": "an" };
const FIX = path.resolve(__dirname, "fixtures/antwort-woche-1220.vorher.json");
const berlin = (tag, uhr) => { const [j, m, d] = tag.split("-").map(Number); const [s, mi] = uhr.split(":").map(Number); return Math.floor(Date.UTC(j, m - 1, d, s - 1, mi) / 60000); };   // décembre : Berlin = UTC+1

/** Les scènes : la semaine CHOISIE (stand.week) et la RÉPONSE déposée (stand.weeks). */
const SZENEN = {
  richtig: () => { const st = echtStand(); return st; },                                                    // KW 51 choisie, KW 51 lue
  spaet: () => { const st = echtStand(); return { ...st, week: folgewoche() }; },                             // KW 52 choisie, la réponse est encore KW 51
  spaetNachbarn: () => { const st = echtStand(); return { ...st, weeks: [vorwoche(), ...st.weeks], week: folgewoche() }; },
  mitternacht: () => { const st = echtStand(); const w = { ...st.weeks[0], monday: "2026-12-20T23:00:00.000Z" }; return { ...st, weeks: [w], week: { ...w } }; },   // lundi 21.12 00:00 Berlin
  sonntag: () => { const st = echtStand(); const w = { ...st.weeks[0], monday: "2026-12-20T22:59:00.000Z" }; return { ...st, weeks: [w], week: folgewoche() }; },     // dimanche 20.12 23:59 Berlin
};
function zeigen(name, karte, profil = "chefin") {
  _appStandLeeren(); _zusatzLeeren();
  alsProfil(profil);
  schalterLeserSetzen(() => karte);
  appStandMelden(SZENEN[name](), { an: () => true, jetzt: () => T0 });
  vi.setSystemTime(new Date((T0 + 30) * 60000));
  try { return renderToStaticMarkup(h(QuellenBand)); } finally { schalterLeserSetzen(null); }
}
const chip = (html, q) => { const m = new RegExp(`data-quelle="${q}"[^>]*data-zustand="([^"]+)"[^>]*>([^<]*)<`).exec(html); return m ? { zustand: m[1], text: m[2] } : null; };

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); });
afterEach(() => { vi.useRealTimers(); });

describe("① clé AUS : octet", () => {
  it("le bandeau des 5 scènes (2 profils) est identique à la capture de la prod af681c95c5", () => {
    const out = {};
    for (const n of Object.keys(SZENEN)) for (const p of ["chefin", "einsatzleiter"]) out[`${n}/${p}`] = zeigen(n, BASIS, p);
    if (process.env.ANTWORT_CAPTURE) { fs.writeFileSync(process.env.ANTWORT_CAPTURE, JSON.stringify(out, null, 1)); return; }
    expect(out).toEqual(JSON.parse(fs.readFileSync(FIX, "utf8")));
    for (const v of ["aus", "AN", "1"]) expect(zeigen("spaet", { ...BASIS, [KEY]: v })).toEqual(out["spaet/chefin"]);
  });
  it("antwortGilt sous la forme d'hier (montag) : même verdict", () => {
    expect(antwortGilt({ montag: "2026-12-14", anfrageId: "q1" }, { montag: "2026-12-21", anfrageId: "q2" })).toBe(false);
    expect(antwortGilt({ montag: "2026-12-14", anfrageId: "q1" }, { montag: "2026-12-14", anfrageId: "q1" })).toBe(true);
    expect(antwortGilt({ montag: "2026-12-14", anfrageId: "q1" }, { montag: "2026-12-21", anfrageId: "q1" })).toBe(false);
    expect(antwortGilt(null, { montag: "2026-12-14" })).toBe(false);
  });
});

describe("② clé AN : la réponse tardive ne remplace pas la semaine choisie", () => {
  const AN = { ...BASIS, [KEY]: "an" };
  it("KW 52 choisie, réponse KW 51 : Wochenplan « nicht gelesen », la raison est dite (TT.MM.JJJJ)", () => {
    for (const n of ["spaet", "spaetNachbarn"]) {
      const aus = chip(zeigen(n, BASIS), "Wochenplan"), an = chip(zeigen(n, AN), "Wochenplan");
      if (process.env.ANTWORT_BILD && n === "spaet") { fs.writeFileSync(`${process.env.ANTWORT_BILD}/aus.html`, zeigen(n, BASIS)); fs.writeFileSync(`${process.env.ANTWORT_BILD}/an.html`, zeigen(n, AN)); }   // captures (scratchpad)
      expect(aus.zustand, n).not.toBe("nicht gelesen");   // la prod d'hier : la réponse de la semaine d'avant passe pour la semaine choisie
      expect(an.zustand, n).toBe("nicht gelesen");
      expect(an.text, n).toContain("gilt nicht für die gewählte Woche ab 21.12.2026");
      expect(an.text, n).toContain("14.12.2026");
      expect(an.text, n).not.toMatch(/Stand|gelesen am/);
    }
  });
  it("la bonne semaine : rien ne change (même rendu qu'AUS)", () => {
    expect(zeigen("richtig", AN)).toEqual(zeigen("richtig", BASIS));
    expect(chip(zeigen("richtig", AN), "Wochenplan").zustand).not.toBe("nicht gelesen");
  });
});

describe("③ bord dimanche–lundi (heure de Berlin), en UTC comme en Berlin", () => {
  it(`TZ=${process.env.TZ || "?"} : lundi 00:00 Berlin = la semaine du lundi ; dimanche 23:59 = la semaine d'avant`, () => {
    const sel = { montag: "2026-12-21", anfrageId: "w" };
    expect(antwortGilt({ zeitpunkt: berlin("2026-12-21", "00:00"), anfrageId: "w" }, sel)).toBe(true);
    expect(antwortGilt({ zeitpunkt: berlin("2026-12-20", "23:59"), anfrageId: "w" }, sel)).toBe(false);
    expect(antwortGilt({ zeitpunkt: berlin("2026-12-27", "23:59"), anfrageId: "w" }, sel)).toBe(true);
    expect(antwortGilt({ zeitpunkt: berlin("2026-12-28", "00:00"), anfrageId: "w" }, sel)).toBe(false);
    expect(antwortGilt({ zeitpunkt: berlin("2026-12-21", "00:00"), anfrageId: "x" }, sel)).toBe(false);
  });
  it("à l'écran : une semaine déposée à lundi 00:00 Berlin vaut pour ce lundi ; à dimanche 23:59, non", () => {
    const AN = { ...BASIS, [KEY]: "an" };
    expect(chip(zeigen("mitternacht", AN), "Wochenplan").text).not.toContain("gilt nicht");
    const so = chip(zeigen("sonntag", AN), "Wochenplan");
    expect(so.zustand).toBe("nicht gelesen");
    expect(so.text).toContain("Antwort für Woche ab 14.12.2026 gilt nicht für die gewählte Woche ab 21.12.2026");
  });
});

// ④ (indice COORD3, 20.12) : le vrai lecteur ASYNCHRONE, anschluss/laufHintergrund.js (Worker, réponse par « nr ») et son appelant
// rechnen.js#rechnenSchrittweise (neueAnfrage) : un résultat de la semaine précédente, arrivé APRÈS celui de la semaine choisie,
// ne la remplace pas. Constat sur le code de la prod (aucune ligne changée là) : les gardes existent déjà ; ce banc les tient.
describe("④ Worker (laufHintergrund.js) : la réponse tardive de la semaine précédente ne remplace pas la semaine choisie", () => {
  it("réponses dans le désordre : chaque semaine reçoit la sienne ; l'ancienne demande finit « veraltet »", async () => {
    vi.useRealTimers();
    const { _laufWorkerFabrik, laufImHintergrund } = await import("../../anschluss/laufHintergrund.js");
    const { lauf, _laufLeeren } = await import("../../anschluss/echt.js");
    const { rechnenSchrittweise, neueAnfrage, _rechnenPauseSetzen } = await import("../../anschluss/rechnen.js");
    const { gesamtPruefen } = await import("../../szenario/gesamt.js");
    const karte = { "concept:v2_echte_daten_1217": "an", "perf:lauf_worker_1218": "an" };
    schalterLeserSetzen(() => karte);
    // un faux Worker qui répond à la PREMIÈRE demande en dernier (semaine précédente = réponse tardive)
    let n = 0;
    const verzoegert = () => ({ onmessage: null, onerror: null, postMessage(m) { const d = structuredClone(m); const warten = ++n === 1 ? 60 : 5;
      setTimeout(() => { const g = gesamtPruefen(d.welt); this.onmessage({ data: structuredClone({ nr: d.nr, g }) }); }, warten); } });
    try {
      _laufWorkerFabrik(verzoegert);
      const A = echtStand();                                                                                  // KW 51 (la semaine d'avant)
      const wB = { ...echtStand().weeks[0], tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z" };
      const B = { ...echtStand(), weeks: [wB], week: wB };                                                    // KW 52 (la semaine choisie)
      _laufLeeren();
      const pA = laufImHintergrund(A, { heute: "2026-12-15" }), pB = laufImHintergrund(B, { heute: "2026-12-22" });
      const reihenfolge = [];
      const [lA, lB] = await Promise.all([pA.then((x) => { reihenfolge.push("A"); return x; }), pB.then((x) => { reihenfolge.push("B"); return x; })]);
      expect(reihenfolge).toEqual(["B", "A"]);                                                                 // A est bien la réponse tardive
      _laufLeeren(); _laufWorkerFabrik(null);
      expect(JSON.stringify(lB.a.basis)).toBe(JSON.stringify(lauf(B, { heute: "2026-12-22" }).a.basis));      // B garde SA semaine
      expect(JSON.stringify(lA.a.basis)).toBe(JSON.stringify(lauf(A, { heute: "2026-12-15" }).a.basis));
      expect(JSON.stringify(lA.a.basis)).not.toBe(JSON.stringify(lB.a.basis));
      // l'appelant : la demande de la semaine précédente, dépassée par celle de la semaine choisie, finit « veraltet » (non montrée)
      _laufLeeren(); n = 0; _laufWorkerFabrik(verzoegert); _rechnenPauseSetzen(() => Promise.resolve());
      const altA = neueAnfrage(); const rA = rechnenSchrittweise(A, { heute: "2026-12-15", anfrage: altA });
      const neuB = neueAnfrage(); const rB = rechnenSchrittweise(B, { heute: "2026-12-22", anfrage: neuB });
      const [eA, eB] = await Promise.all([rA, rB]);
      expect(eA.status).toBe("veraltet");
      expect(eA.hinweis).toContain("eine neuere Anfrage gilt");
      expect(eB.status).not.toBe("veraltet");
    } finally {
      _rechnenPauseSetzen(null); _laufLeeren(); _laufWorkerFabrik(() => new Worker(new URL("../../anschluss/laufWorker.js", import.meta.url), { type: "module" })); schalterLeserSetzen(null);
    }
  }, 60000);
});
