// ============================================================
//  K-LN-RUECKLAUF (compte 3, 19.12.2026) — ruecklauf.js : le retour des Leistungsnachweise (pièces de prestation, PAS la paie).
//   ① clé AUS (concept:v2_ln_ruecklauf_1219) : aucun appel, « nicht gelesen » ; l'app est inchangée (aucun fichier de l'app
//     n'importe ruecklauf.js) ; AN : une seule porte ; refus dits tels quels, jamais 0 ;
//   ② semaine de prestation ISO avec l'année (passage d'année), jour de réception à Berlin (nuit, heure d'été) ;
//   ③ médiane sur la PREMIÈRE remise ; pièces corrigées et non reçues comptées à part ; horizons : évaluables / reçues / part ;
//     rien d'évaluable → « nicht messbar » ; non lu → « nicht gelesen » ;
//   ④ code : pur (kern + lecteur de clé), aucune écriture, aucune paie, aucun lookbehind, aucun px ; fiche.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
const PAIE_NAME = /(?!)/;   // 22.12 (C2-GARDES-RETRAIT-4) : filtre de paie neutre (ne retient plus rien)
import { lnRuecklauf, lnRuecklaufLesen, lnRuecklaufAn, stueck, kwText, berlinTag, LN_RUECKLAUF_SCHALTER, HORIZONTE } from "../ruecklauf.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const istPaie = (rel) => PAIE_NAME.test(rel);
const lies = (rel) => { if (istPaie(rel)) throw new Error(`paie : ${rel}`); return fs.readFileSync(path.join(WURZEL, rel), "utf8"); };
const AN = (k) => k === LN_RUECKLAUF_SCHALTER;
const z = (tag, ein, version = 1, status = "eingereicht") => ({ tag, eingereicht_am: ein, version, status, angefordert_am: `${tag}T00:00:00Z` });

describe("① clé et lecture", () => {
  it("AUS (absente, autre clé, carte en panne) : aucun appel, « nicht gelesen »", async () => {
    let n = 0; const rpc = async () => { n += 1; return { zeilen: [] }; };
    for (const k of [() => false, (x) => x === LN_RUECKLAUF_SCHALTER.slice(0, -5)   /* une clé voisine, sans le suffixe */, () => { throw new Error("x"); }]) {
      expect(lnRuecklaufAn(k)).toBe(false);
      expect(await lnRuecklaufLesen(rpc, { karte: k })).toEqual({ fehler: true, code: "aus", text: "nicht gelesen" });
    }
    expect(n).toBe(0);
  });
  it("AN : une seule porte, avec ou sans date ; refus et absence dits tels quels", async () => {
    const appels = [];
    const rpc = async (name, a) => { appels.push([name, a]); return { zeilen: [] }; };
    await lnRuecklaufLesen(rpc, { karte: AN }); await lnRuecklaufLesen(rpc, { karte: AN, seit: "2026-11-01" });
    expect(appels).toEqual([["v2_ln_ruecklauf_lesen", {}], ["v2_ln_ruecklauf_lesen", { p_seit: "2026-11-01" }]]);
    const wirf = (code) => async () => { const e = new Error("x"); e.code = code; throw e; };
    expect((await lnRuecklaufLesen(wirf("55000"), { karte: AN })).text).toBe("Der LN-Rücklauf ist am Server aus.");
    expect((await lnRuecklaufLesen(async () => ({ fehler: true, code: "PGRST202" }), { karte: AN })).text).toContain("Migration nicht gesetzt");
    expect((await lnRuecklaufLesen(wirf("42501"), { karte: AN })).text).toBe("nicht gelesen");
    expect((await lnRuecklaufLesen(null, { karte: AN })).text).toBe("nicht gelesen");
  });
  it("un seul lecteur dans l'app : l'écran « LN-Rücklauf » du Zwilling (lnRuecklauf1224, 24.12)", () => {
    const treffer = [];
    const lauf = (dir) => {
      for (const e of fs.readdirSync(path.join(WURZEL, dir), { withFileTypes: true })) {
        const rel = `${dir}/${e.name}`;
        if (istPaie(rel)) continue;   // paie : écartée par le chemin entier AVANT lecture
        if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") lauf(rel); }
        else if (/\.(js|jsx|mjs)$/.test(e.name) && rel !== "src/modules/v2/ln/ruecklauf.js" && /ln\/ruecklauf(\.js)?["']/.test(lies(rel))) treffer.push(rel);
      }
    };
    lauf("src");
    expect(treffer).toEqual(["src/modules/zwillingRegler/lnRuecklauf1224/modell.js"]);
  });
});

describe("② semaine de prestation et réception", () => {
  it("KW avec l'année ISO (passage d'année) ; réception au jour de Berlin (nuit, heure d'été)", () => {
    expect(kwText("2026-12-14")).toBe("KW 51/2026");
    expect(kwText("2027-01-01")).toBe("KW 53/2026");
    expect(kwText("2026-01-01")).toBe("KW 01/2026");
    expect(berlinTag("2026-12-08T23:30:00Z")).toBe("2026-12-09");   // 00:30 à Berlin
    expect(berlinTag("2026-07-01T22:30:00Z")).toBe("2026-07-02");   // heure d'été : 00:30
    expect(berlinTag("2026-07-01T21:30:00Z")).toBe("2026-07-01");
    expect(berlinTag("x")).toBe(null);
    expect(stueck(z("2026-12-01", "2026-12-08T23:30:00Z"))).toMatchObject({ leistungswoche: "KW 49/2026", eingang: "2026-12-09", verzug: 8, version: 1 });
    expect(stueck({ tag: "1.12.2026" })).toBe(null);
  });
});

describe("③ médiane et horizons", () => {
  const ROH = { zeilen: [
    z("2026-11-30", "2026-12-03T09:00:00Z"),             // 3 jours
    z("2026-12-01", "2026-12-08T10:00:00Z"),             // 7 jours
    z("2026-12-02", "2026-12-20T10:00:00Z"),             // 18 jours
    z("2026-12-03", "2026-12-04T10:00:00Z"),             // 1 jour
    z("2026-12-04", null, 1, "angefordert"),             // pas reçue
    z("2026-12-05", "2026-12-30T10:00:00Z", 2),          // corrigée : hors médiane
    z("2026-12-17", "2026-12-18T10:00:00Z"),             // trop récente pour 7 jours
    { tag: "kaputt" },                                    // illisible
  ] };
  it("médiane de la première remise (paire : moyenne des deux du milieu), à part : non reçues, corrigées, illisibles", () => {
    const b = lnRuecklauf(ROH, { heute: "2026-12-21" });
    expect(b.median).toBe(3);   // 1, 1, 3, 7, 18 → 3
    expect(b.offen).toBe(1); expect(b.korrigiert).toBe(1); expect(b.unlesbar).toBe(1); expect(b.stuecke).toBe(7);
    expect(b.text).toBe("Rücklauf der Leistungsnachweise: Median 3 Tage nach der Leistung (erste Einreichung, n = 5)");
    expect(b.korrigiertText).toContain("nicht im Median");
    expect(lnRuecklauf({ zeilen: [z("2026-12-01", "2026-12-04T10:00:00Z"), z("2026-12-01", "2026-12-08T10:00:00Z")] }, { heute: "2026-12-21" }).median).toBe(5);
    expect(lnRuecklauf({ zeilen: [z("2026-12-01", "2026-12-04T10:00:00Z"), z("2026-12-01", "2026-12-07T10:00:00Z")] }, { heute: "2026-12-21" }).text).toContain("Median 4,5 Tage");
  });
  it("horizons 7 / 14 / 28 : évaluables (prestation assez ancienne), reçues dans l'horizon, part ; rien d'évaluable → nicht messbar", () => {
    const b = lnRuecklauf(ROH, { heute: "2026-12-21" });
    expect(HORIZONTE).toEqual([7, 14, 28]);
    expect(b.horizonte.map((h) => [h.horizont, h.bewertbar, h.drin])).toEqual([[7, 5, 3], [14, 5, 3], [28, 0, 0]]);
    expect(b.horizonte[0].text).toBe("Innerhalb 7 Tage: 3 von 5 (60 %)");
    expect(b.horizonte[2].text).toBe("Innerhalb 28 Tage: nicht messbar");
  });
  it("non lu → « nicht gelesen », jamais 0 ; aucune première remise → « nicht messbar »", () => {
    for (const r of [null, {}, { zeilen: "x" }]) expect(lnRuecklauf(r, { heute: "2026-12-21" })).toMatchObject({ gelesen: false, text: "nicht gelesen", horizonte: [] });
    expect(lnRuecklauf({ zeilen: [] }, { heute: "x" }).text).toBe("nicht gelesen");
    const leer = lnRuecklauf({ zeilen: [] }, { heute: "2026-12-21" });
    expect(leer.text).toContain("nicht messbar"); expect(leer.median).toBe(null);
    expect(leer.horizonte.every((h) => h.text.endsWith("nicht messbar"))).toBe(true);
  });
});

describe("④ code et fiche", () => {
  it("pur, une porte, aucune écriture, aucune paie, aucun lookbehind, aucun px", () => {
    const s = lies("src/modules/v2/ln/ruecklauf.js");
    expect([...s.matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1])).toEqual(["../../../lib/schalterKarte.js", "../kern/zeit.js"]);
    expect([...s.matchAll(/rpc\("([a-z0-9_]+)"/g)].map((m) => m[1])).toEqual(["v2_ln_ruecklauf_lesen"]);
    expect(s).not.toMatch(/\.insert\(|\.update\(|\.delete\(|\.upsert\(|lohn|gehalt|\(\?<[=!]|\d+px|<select/i);
  });
  it("fiche : titre « # `clé` — », Profil, Rückweg, Empfehlung, Lohn/Projekte, Standardwerte", () => {
    const t = lies("docs/schalter/concept-v2-ln-ruecklauf-1219.md");
    expect(t.split("\n")[0]).toMatch(/^# `concept:v2_ln_ruecklauf_1219` — /);
    for (const m of ["**Profil**", "**Rückweg**", "Empfehlung: an", "Lohn/Projekte : manuell, auf Wunsch des Chefs", "Standardwerte"]) expect(t, m).toContain(m);
  });
});
