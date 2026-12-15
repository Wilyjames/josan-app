// ============================================================
//  REPRISE 15.12.2026 — hotfix:lv_huelle_gemessen_1215 : le faux 0 de la tuile « Hülle reicht nicht » (Zwilling · Projekte).
//  ① AUS : projekteBefund rend EXACTEMENT ce que rend la base 8483d8f83e (objet profond égal), sur chaque monde, avec
//     hotfix:chiffres_ressourcen_1215 AN (prod) comme AUS. La base est reconstruite depuis le fichier actuel en défaisant les
//     cinq lignes complétées, puis importée à côté de l'original (fichier temporaire supprimé à la fin).
//  ② AN : aucun projet mesuré → « nicht gemessen », jamais 0, pas de « Alle Projekte bleiben … » ;
//  ③ AN : mesurés en partie → le chiffre ne porte que sur les mesurés, « x von y Projekten gemessen » ;
//  ④ AN : tous mesurés sans dépassement → 0 légitime et « Alle Projekte bleiben … » ; ⑤ AN : avec dépassement.
//  DONNÉES INVENTÉES. Aucun réseau. Lancé en UTC et en Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import * as SK from "../../../../lib/schalterKarte.js";
import { LV_HUELLE_SCHALTER, lvHuelle1215, lvGemessen1215, lvHuelleAn } from "../../../../lib/hotfixLvHuelle1215.js";
import { projekteBefund } from "../projekteZwilling.js";

const PROD = JSON.parse(fs.readFileSync(new URL("../../../../__tests__/chiffres-ressourcen-1215/fixtures/carte-prod-1215.json", import.meta.url), "utf8"));
const RES = "hotfix:chiffres_ressourcen_1215";
const karte = (k) => { _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); };
const mit = (an, res) => { const k = { ...PROD }; delete k[LV_HUELLE_SCHALTER]; if (an) k[LV_HUELLE_SCHALTER] = "an"; if (res) k[RES] = "an"; else delete k[RES]; return k; };
const zahlen = (b) => b.zahlen.map((z) => `${z.n} ${z.text}`);
const HEUTE = "2026-12-13";

// un plan : une semaine passée (mesurée) sur la Baustelle de la ANr 4711, une à venir
const tag = (monday, wtag, fn, d) => ({ tag: wtag, monday, blocks: [{ titles: Array.from({ length: 7 }, (_, i) => (i === d ? "Baustelle Nord (erfunden)" : "")), days: Array.from({ length: 7 }, (_, i) => ({ status: i === d ? "Erfolgreich" : "", uhrzeit: i === d ? "07:00-17:00" : "", anr: i === d ? "4711" : "" })), pers: [{ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { funktion: fn, gemeldet: "Person A (erfunden)", abgerechnet: "Person A (erfunden)" } : {})) }] }] });
const WEEKS = [tag("2026-12-07", "07.12-13.12.26", "100", 0), tag("2026-12-14", "14.12-20.12.26", "100", 2)];
const OHNE_LV = { id: "q1", titel: "Projekt ohne LV (erfunden)", kunde: "Kunde (erfunden)", zeitraum: { von: "2026-12-01", bis: "2027-06-30" }, sollStunden: {} };
const LAUFEND = { id: "q2", titel: "Projekt Ost (erfunden)", kunde: "Kunde (erfunden)", zeitraum: { von: "2026-12-01", bis: "2027-12-31" }, sollStunden: { SI: 1000 } };
const FERTIG = { id: "q3", titel: "Projekt West (erfunden)", kunde: "Kunde (erfunden)", zeitraum: { von: "2026-01-01", bis: "2026-11-30" }, sollStunden: { SI: 100 } };
const UEBER = { id: "q4", titel: "Projekt Nord (erfunden)", kunde: "Kunde A (erfunden)", anrs: ["4711"], zeitraum: { von: "2026-12-01", bis: "2026-12-31" }, sollStunden: { 100: 2 } };
const WELTEN = {
  leer: { projekte: [] },
  keinGemessen: { projekte: [OHNE_LV, LAUFEND] },
  teilweise: { projekte: [OHNE_LV, LAUFEND, FERTIG] },
  alleOhneUeber: { projekte: [FERTIG] },
  alleMitUeber: { projekte: [UEBER], weeks: WEEKS },
  teilweiseMitUeber: { projekte: [UEBER, LAUFEND], weeks: WEEKS },
  mitNachtrag: { projekte: [UEBER, OHNE_LV], weeks: WEEKS, nachtraege: [{ projektId: "q4", status: "eingereicht", betrag: 1 }] },
};
const rechne = (f, w) => f({ nachtraege: [], weeks: [], kataloge: {}, heute: HEUTE, ...w });

// ① la base, reconstruite
const QUELLE = new URL("../projekteZwilling.js", import.meta.url);
const BASIS = new URL(`../.basis-lv-1215-${process.pid}.tmp.js`, import.meta.url);
let basisBefund;
beforeAll(async () => {
  let s = fs.readFileSync(QUELLE, "utf8");
  const zurueck = [
    [' import { lvHuelle1215, lvGemessen1215 } from "../../../lib/hotfixLvHuelle1215.js";   // hotfix:chiffres_ressourcen_1215 R7 · hotfix:lv_huelle_gemessen_1215', "   // hotfix:chiffres_ressourcen_1215 R7"],
    ["ohneProg = 0, gesamt = 0, gemessen = 0;", "ohneProg = 0;"],
    [" gesamt++; if (lvGemessen1215(st, p, heute)) gemessen++;", ""],
    ["  return lvHuelle1215(projekteBefund1215({", "  return projekteBefund1215({"],
    ["  }, ohneProg), { gesamt, gemessen, huelle, nachtrag, ausserhalb });", "  }, ohneProg);"],
  ];
  for (const [a, b] of zurueck) { expect(s.split(a).length - 1, a).toBe(1); s = s.replace(a, b); }
  expect(s).not.toMatch(/lvHuelle|lvGemessen/);
  fs.writeFileSync(BASIS, s);
  basisBefund = (await import(/* @vite-ignore */ BASIS.href)).projekteBefund;
});
afterAll(() => { try { fs.rmSync(BASIS, { force: true }); } catch { /* rien */ } karte(PROD); });

describe("hotfix:lv_huelle_gemessen_1215 · ① AUS = base", () => {
  for (const res of [true, false]) {
    it(`chiffres_ressourcen ${res ? "AN" : "AUS"} : chaque monde, objet profond égal à la base`, () => {
      karte(mit(false, res));
      expect(lvHuelleAn()).toBe(false);
      for (const [name, w] of Object.entries(WELTEN)) expect(rechne(projekteBefund, w), name).toEqual(rechne(basisBefund, w));
    });
  }
  it("AUS : le Befund passe tel quel (même objet)", () => {
    karte(mit(false, true));
    const b = { zahlen: [{ n: 0 }, { n: 0 }] };
    expect(lvHuelle1215(b, { gesamt: 2, gemessen: 0 })).toBe(b);
  });
});

describe("hotfix:lv_huelle_gemessen_1215 · AN", () => {
  for (const res of [true, false]) {
    const wo = `(chiffres_ressourcen ${res ? "AN" : "AUS"})`;
    it(`② aucun projet mesuré → nicht gemessen, jamais 0 ${wo}`, () => {
      karte(mit(true, res));
      expect(lvHuelleAn()).toBe(true);
      const b = rechne(projekteBefund, WELTEN.keinGemessen);
      expect(b.ruhig).toBe(true);
      expect(zahlen(b).slice(0, 2)).toEqual(["nicht gemessen Hülle bis zum Ende", "nicht gemessen Nachtrag-Bedarf"]);
      expect(b.zahlen.slice(0, 2).map((z) => z.ton)).toEqual(["info", "info"]);
      expect(b.titel).toBe("LV-Hülle nicht gemessen (0 von 2 Projekten mit Soll, Ist und Prognose)");
      expect(b.ruhigText).toBe("LV-Hülle nicht gemessen (0 von 2 Projekten mit Soll, Ist und Prognose) — keine geplante Funktion außerhalb des LV");
      expect(JSON.stringify(b)).not.toMatch(/Alle Projekte bleiben/);
      const leer = rechne(projekteBefund, WELTEN.leer);
      expect(leer.zahlen[0].n).toBe("nicht gemessen");
      expect(leer.titel).toBe("LV-Hülle nicht gemessen (kein aktives Projekt)");
      expect(leer.zahlen[2]).toEqual({ n: 0, text: "Funktion außerhalb LV", ton: "ok" }); // la 3e tuile est mesurée au plan : inchangée
    });
    it(`③ mesurés en partie → le chiffre ne porte que sur les mesurés ${wo}`, () => {
      karte(mit(true, res));
      const b = rechne(projekteBefund, WELTEN.teilweise);
      expect(zahlen(b).slice(0, 2)).toEqual(["0 Hülle reicht nicht · 1 von 3 Projekten gemessen", "0 Nachtrag vorbereiten · 1 von 3 Projekten gemessen"]);
      expect(b.titel).toBe("Gemessene Projekte bleiben in ihrer LV-Hülle (1 von 3 Projekten gemessen)");
      expect(b.ruhigText).toBe("Die gemessenen Projekte bleiben bis zum Ende in ihrer LV-Hülle (1 von 3 Projekten gemessen) — keine geplante Funktion außerhalb des LV");
      expect(JSON.stringify(b)).not.toMatch(/Alle Projekte bleiben/);
      const u = rechne(projekteBefund, WELTEN.teilweiseMitUeber);
      expect(u.ruhig).toBe(false);
      expect(zahlen(u).slice(0, 2)).toEqual(["1 Hülle reicht nicht · 1 von 2 Projekten gemessen", "1 Nachtrag vorbereiten · 1 von 2 Projekten gemessen"]);
      expect(u.titel).toBe("1 Projekt reicht mit der LV-Hülle nicht bis zum Ende");
      const nt = rechne(projekteBefund, WELTEN.mitNachtrag);
      expect(zahlen(nt).slice(0, 2)).toEqual(["1 Hülle reicht nicht · 1 von 2 Projekten gemessen", "0 Nachtrag vorbereiten · 1 von 2 Projekten gemessen"]);
    });
    it(`④ tous mesurés, sans dépassement → 0 légitime, « Alle Projekte bleiben … » ${wo}`, () => {
      karte(mit(true, res));
      const b = rechne(projekteBefund, WELTEN.alleOhneUeber);
      karte(mit(false, res));
      expect(b).toEqual(rechne(projekteBefund, WELTEN.alleOhneUeber));
      expect(b.zahlen[0].n).toBe(0);
      expect(b.titel).toBe("Alle Projekte bleiben in ihrer LV-Hülle");
    });
    it(`⑤ tous mesurés, avec dépassement → inchangé ${wo}`, () => {
      karte(mit(true, res));
      const b = rechne(projekteBefund, WELTEN.alleMitUeber);
      karte(mit(false, res));
      expect(b).toEqual(rechne(projekteBefund, WELTEN.alleMitUeber));
      expect(zahlen(b)[0]).toBe("1 Hülle reicht nicht");
      expect(b.titel).toBe("1 Projekt reicht mit der LV-Hülle nicht bis zum Ende");
    });
  }
  it("la mesure d'un projet : Soll, Ist lisible et (dépassement | prévision | chantier fini)", () => {
    expect(lvGemessen1215(null, {}, HEUTE)).toBe(false);
    expect(lvGemessen1215({ soll: null, prognose: 5 }, {}, HEUTE)).toBe(false);
    expect(lvGemessen1215({ soll: 10, prognose: null }, { zeitraum: { bis: "2027-01-01" } }, HEUTE)).toBe(false);
    expect(lvGemessen1215({ soll: 10, prognose: null }, { zeitraum: { bis: "2026-12-01" } }, HEUTE)).toBe(true);
    expect(lvGemessen1215({ soll: 10, prognose: 12 }, {}, HEUTE)).toBe(true);
    expect(lvGemessen1215({ soll: 10, ueber: true }, {}, HEUTE)).toBe(true);
  });
  it("ne lève jamais", () => {
    karte(mit(true, true));
    for (const x of [null, undefined, {}, { zahlen: null }, { zahlen: [{}] }]) expect(() => lvHuelle1215(x, { gesamt: 1, gemessen: 0 })).not.toThrow();
    SK.schalterLeserSetzen(() => { throw new Error("illisible"); });
    expect(lvHuelleAn()).toBe(false);
  });
});
