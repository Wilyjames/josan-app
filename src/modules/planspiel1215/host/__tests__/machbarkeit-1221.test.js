// ============================================================
//  PLANSPIEL · MACHBARKEIT JE BAUSTELLE (C2, 21.12.2026, paquet P2, clé planspiel:machbarkeit_1221).
//   ① la clé : lue « an » seulement ; AUS → machbarkeitAnlegen ne pose RIEN et ne charge AUCUN module ;
//   ② AN : accesseur NON énumérable ; le résultat = EXACTEMENT wochePruefen() de Wochenplan › « Diese Woche prüfen »
//     (monde Musterstadt inventé + deux postes ouverts), réduit par Baustelle ; dates TT.MM.JJJJ ;
//   ③ états honnêtes : module pas encore chargé « laedt », état non déposé « ng », KW absente « keineWoche » ;
//   ④ la ville : la fiche et la liste ne portent la Machbarkeit que si PL_APP.machbarkeit existe (AUS : la fiche d'hier) ;
//   ⑤ aucune écriture (état gelé) ; source sans <select>, sans px, rien dans lesen/ ni gesten/.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { welt } from "../../../../lib/zwilling/__tests__/_musterstadt-welt.js";
import { wochePruefen } from "../../../einsatzsteuerung/wochePruefen.js";
import { ZEILEN_STAND, MACHBARKEIT_TEXT } from "../../../../lib/zwilling/machbarkeit.js";
import { MACHBARKEIT_SCHALTER, machbarkeitAn, machbarkeitAnlegen, fuerBaustelle, kwKurz, wocheVon } from "../machbarkeit1221.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const an = (wert) => (k) => (k === MACHBARKEIT_SCHALTER ? wert : false);
function weltMitOffenen() {   // la même semaine que le banc de « Diese Woche prüfen » (woche-pruefen.test.js)
  const w = welt();
  const [bh, bd] = w.weeks[0].blocks;
  bh.pers.push({ perDay: Array(7).fill(null).map(() => ({})) });
  bh.pers[1].perDay[2] = { funktion: "325 BÜP" };
  bd.days[0] = { ...bd.days[0], uhrzeit: "06:00-14:00", kunde: "Beispielkunde" };
  bd.pers.push({ perDay: Array(7).fill(null).map(() => ({})) });
  bd.pers[1].perDay[0] = { funktion: "100 SI" };
  return w;
}
//  22.12.2026 : le lundi AU CALENDRIER DE BERLIN (ce que la ville passe). Avant : la chaîne coupée, la même erreur que le code —
//  sous TZ=Europe/Berlin le banc demandait le dimanche, et le code le trouvait : l'erreur se cachait derrière elle-même.
const isoMontag = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(d));
const K = (w) => ({ pruefen: wochePruefen, stand: ZEILEN_STAND, texte: MACHBARKEIT_TEXT, appStand: () => ({ weeks: w.weeks, sd: w.sd, verf: w.verf, antraege: w.antraege, qualis: null }) });
const warte = () => new Promise((r) => setTimeout(r, 0));

describe("① la clé", () => {
  it("lue « an » (true) seulement ; erreur : AUS", () => {
    expect(MACHBARKEIT_SCHALTER).toBe("planspiel:machbarkeit_1221");
    for (const v of [false, undefined, "an", 1]) expect(machbarkeitAn(an(v))).toBe(false);
    expect(machbarkeitAn(() => { throw new Error("x"); })).toBe(false);
    expect(machbarkeitAn(an(true))).toBe(true);
  });
  it("AUS : rien posé, aucun module chargé", () => {
    const app = { lesen: {} }; let geladen = 0;
    const vorher = Object.getOwnPropertyDescriptors(app);
    expect(machbarkeitAnlegen(app, { an: () => false, laden: () => { geladen += 1; return Promise.resolve({}); } })).toBe(app);
    expect(Object.getOwnPropertyDescriptors(app)).toEqual(vorher); expect(geladen).toBe(0); expect("machbarkeit" in app).toBe(false);
  });
});

describe("② ③ AN : le calcul de « Diese Woche prüfen », par Baustelle", () => {
  it("accesseur non énumérable ; « laedt » tant que le module n'est pas là, puis le résultat exact", async () => {
    const w = weltMitOffenen(); const montag = isoMontag(w.weeks[0].monday);
    const app = { lesen: {} };
    machbarkeitAnlegen(app, { an: () => true, laden: () => Promise.resolve(K(w)), jetzt: () => w.jetzt });
    expect(Object.keys(app)).toEqual(["lesen"]); expect(Object.getOwnPropertyDescriptor(app, "machbarkeit").enumerable).toBe(false);
    expect(app.machbarkeit.fuer(montag).stand).toBe("laedt");
    await warte();
    const roh = wochePruefen({ week: w.weeks[0], weeks: w.weeks, sd: w.sd, verf: w.verf, antraege: w.antraege, dokumente: null, jetzt: w.jetzt });
    expect(roh.gelesen).toBe(true); expect(roh.zeilen.length).toBeGreaterThan(0);
    const r = app.machbarkeit.fuer(montag);
    expect(r.stand).toBe("ok");
    expect(r.kurz).toEqual(kwKurz(roh, ZEILEN_STAND));
    expect(r.kurz.posten).toBe(roh.posten); expect(r.kurz.luecken).toBe(roh.luecken);
    const namen = [...new Set(roh.zeilen.map((z) => z.baustelle))]; expect(namen.length).toBe(2);
    for (const n of namen) {
      const b = app.machbarkeit.fuer(montag, n).baustelle;
      expect(b).toEqual(fuerBaustelle(roh, n, { stand: ZEILEN_STAND, texte: MACHBARKEIT_TEXT }));
      expect(b.zeilen.length).toBe(roh.zeilen.filter((z) => z.baustelle === n).length);
      for (const z of b.zeilen) { expect(z.wann).toMatch(/^(Mo|Di|Mi|Do|Fr|Sa|So) \d{2}\.\d{2}\.\d{4}$/); expect(Object.values(MACHBARKEIT_TEXT)).toContain(z.text); }
    }
    expect(app.machbarkeit.fuer(montag, "Unbekannte Baustelle").baustelle.zeilen).toEqual([]);
    expect(app.machbarkeit.fuer("2000-01-03").stand).toBe("keineWoche");
  });
  it("état non déposé → « ng » ; module tombé → « fehler » ; jamais 0", async () => {
    const app = { lesen: {} };
    machbarkeitAnlegen(app, { an: () => true, laden: () => Promise.resolve({ ...K(weltMitOffenen()), appStand: () => null }) });
    await warte(); expect(app.machbarkeit.fuer("2026-12-14")).toEqual({ stand: "ng" });
    const app2 = { lesen: {} };
    machbarkeitAnlegen(app2, { an: () => true, laden: () => Promise.reject(new Error("x")) });
    await warte(); expect(app2.machbarkeit.fuer("2026-12-14")).toEqual({ stand: "fehler" });
    expect(fuerBaustelle({ gelesen: true, zeilen: [{ baustelle: "B", tag: 0, iso: "2026-12-14", offen: undefined, status: "luecke" }] }, "B", { stand: ZEILEN_STAND, texte: MACHBARKEIT_TEXT }).offen).toBe(null);   // un nombre manque : null, jamais 0
    expect(fuerBaustelle(null, "x")).toEqual({ gelesen: false }); expect(kwKurz({ gelesen: false })).toEqual({ gelesen: false });
    expect(wocheVon(null, "2026-12-14")).toBe(null);
  });
  it("aucune écriture : l'état gelé ressort identique", async () => {
    const w = weltMitOffenen(); const montag = isoMontag(w.weeks[0].monday);
    const avant = JSON.stringify(w.weeks);
    const app = {}; machbarkeitAnlegen(app, { an: () => true, laden: () => Promise.resolve(K(w)), jetzt: () => w.jetzt }); await warte();
    app.machbarkeit.fuer(montag, "x");
    expect(JSON.stringify(w.weeks)).toBe(avant);
  });
  //  22.12.2026 · capture Chromium de l'app montée : « diese KW ist in der App nicht geladen » sur une semaine CHARGÉE. L'app range
  //  `monday: m.toISOString()` (legacy/App.jsx : lundi 00:00 à Berlin) — la chaîne commence par le DIMANCHE en UTC.
  it("le lundi tel que l'app le range (toISOString du lundi 00:00 à Berlin), hiver et été, quel que soit le fuseau du banc", () => {
    const hiver = { monday: "2026-12-20T23:00:00.000Z" }, ete = { monday: "2026-06-21T22:00:00.000Z" }, nu = { monday: "2026-12-28" };
    const W = [hiver, ete, nu];
    expect(wocheVon(W, "2026-12-21")).toBe(hiver);
    expect(wocheVon(W, "2026-06-22")).toBe(ete);
    expect(wocheVon(W, "2026-12-28")).toBe(nu);
    expect(wocheVon(W, "2026-12-20")).toBe(null);   // jamais le dimanche
    expect(wocheVon([{ monday: new Date("2026-12-20T23:00:00.000Z") }], "2026-12-21")).not.toBe(null);
    expect(wocheVon([{ monday: "pas une date" }], "2026-12-21")).toBe(null);
  });
});

describe("④ ⑤ la ville et la source", () => {
  it("la fiche et la liste ne portent la Machbarkeit que si PL_APP.machbarkeit existe", () => {
    const p8 = lies("docs/planspiel-1215/plan/p8-baustellen.js");
    expect(p8).toContain('const m = MB(); if (!m) return "";');
    expect((p8.match(/const m = MB\(\); if \(!m\) return "";/g) || []).length).toBe(2);
    const gen = lies("src/modules/planspiel1215/host/planspiel.gen.js"); expect(gen).toContain("window.PL_APP.machbarkeit");
  });
  it("aucun lookbehind ; rien dans lesen/ ni gesten/", () => {
    // 22.12 (C2-GARDES-RETRAIT-4, point 5) : règles d'écran du Planspiel retirées (select, px, tailles, #000, heures).
    const s = lies("src/modules/planspiel1215/host/machbarkeit1221.js");
    expect(s).not.toMatch(/\(\?<[=!]/);
    for (const d of ["src/modules/planspiel1215/lesen", "src/modules/planspiel1215/gesten"]) {
      for (const f of fs.readdirSync(path.join(WURZEL, d))) if (f.endsWith(".js")) expect(lies(`${d}/${f}`), f).not.toMatch(/machbarkeit1221/);
    }
  });
});
