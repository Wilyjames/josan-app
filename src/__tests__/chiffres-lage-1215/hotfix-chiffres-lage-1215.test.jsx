// ============================================================
//  REPRISE 15.12.2026 — hotfix:chiffres_lage_1215 : les chiffres de la Lage (Leitstand premium, Kette, Ziele, Vorausblick).
//  Audit sur la prod (lecture seule) : /home/user/audit-chiffres/lage.md. Chaque correction a son monde INVENTÉ qui
//  reproduit le cas réel, et sa valeur en or :
//   L1 Vorwoche : « 60,8 Std. weniger » à côté de « 404 → 343,3 » (perte sur valeurs non arrondies) → 60,7 ;
//   L2 « Std » sans point dans les bases (Lücke, Gewicht, PremiumSeite) → « Std. » ;
//   L3 des Schichten sans heure lisible (« 00: 00 - 08:00 ») comptent 0 Std. sans le dire → la phrase du héros les nomme ;
//   L4 tuiles sans période : « Fehlende Stunden diese Woche » en KW choisie, Bedingungen (4 semaines à venir), Sonderfälle ;
//   L5 Gewicht : « 107,5 von 227 Std Lücke · KW 51 » mêle pertes de la semaine et blocages à venir → la base est dite ;
//   L6 « 2 weitere Regeln mit Fällen » ne compte que les règles nommées → toutes les règles avec des cas (paie exclue) ;
//   L7 Totzeit « (bis 245,6 Stunden) » à côté de « bis 10 Tage » → la même unité (Tage) ;
//   L8 aucune semaine de plan : « Kein Glied liegt unter seinem Soll. » → « Noch keine Stunde gemessen. » ;
//   L9 Beobachter sans période → « · fällige Schichten seit KW n » ;
//   L12 Regelkreis « liegt 50,4 h unter seinem Soll » → « Std. » ; L11 Bilanz Nachtrag « statt 22.500 h » → « Std. » ;
//   L10 Ziele « 89 Std. frei » (cas passés compris) contre Bedingungen « 43 Std. » (à venir) → la base est dite.
//  AUS (clé absente ou « aus ») : l'écran d'aujourd'hui à l'octet (empreintes relevées sur cea39e9d30).
//  DONNÉES INVENTÉES. Aucune donnée réelle, aucun nom réel, aucune donnée de paie.
// ============================================================
import { ohneBilanzRem, ohneKetteCss } from "../zahlen-1215/_cssKette1223.js";   // CSS 23.12, nommée (comme k713-1215)
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto"; import { kvlStilDamals } from "../c4-gardes-1223/_kvlStil.js";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.useRealTimers(); });

const K = "hotfix:chiffres_lage_1215";
const KARTE_PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/zahlen-1215/karte-prod-1215.json"), "utf8")).karte;
const DIENSTAG = "2026-12-15";
const JETZT = "2026-12-15T15:20:00.000Z";
const md5 = (s) => crypto.createHash("md5").update(kvlStilDamals(s)).digest("hex");
const text = (html) => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

async function lade(karte) {
  vi.resetModules();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(JETZT));
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
}
const karte = (wert) => { const k = { ...KARTE_PROD }; delete k[K]; if (wert) k[K] = wert; return k; };

// ── le monde inventé : celui des bancs du Leitstand + 3 Schichten « 00: 00 - 08:00 » (lundi) et 3 « Ab 10h00 » (Vorwoche)
const leer = (sid, uhr) => ({ uhrzeit: uhr, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid });
const block = (titel, uhr, sid0) => ({
  titles: Array.from({ length: 7 }, (_, d) => (d === 0 ? titel : "")),
  days: Array.from({ length: 7 }, (_, d) => leer(`${sid0}-${d}`, d === 0 ? uhr : "")),
  pers: Array.from({ length: 3 }, (_, i) => ({ perDay: { 0: { gemeldet: `Person ${sid0}${i} (erfunden)`, funktion: "100" } } })),
});
const VB = { regeln: [
  { regel: "ln_fehlt", diese_woche: 8, offen: 12 }, { regel: "pflicht_vor_einsatz", diese_woche: 1, droht: 9 },
  { regel: "material_nicht_bereit", diese_woche: 1, offen: 1 }, { regel: "schicht_unbestaetigt", offen: 18 },
  { regel: "ma_nicht_planbar", offen: 2 }, { regel: "kraftstoff_offen", offen: 38 }, { regel: "nachweis_laeuft_ab", droht: 1 },
  { regel: "rechnung_fehlt", diese_woche: 19, offen: 47 }, { regel: "kette_schritt_wartet", offen: 30 }, { regel: "beleg_fehlt", offen: 3 },
  { regel: "lohn_ist_abweichung", offen: 1 }, { regel: "abwesenheit_offen", offen: 2 }, { regel: "planaenderung", offen: 0 },
] };
async function welt(heute = DIENSTAG) {
  const W = await import("../../modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js");
  const d = W.leitstand(heute);
  const [vor, jetzt] = d.weeks;
  vor.blocks.push(block("Baustelle West · Gleis 7 (erfunden)", "Ab 10h00", "w0"));
  jetzt.blocks.push(block("Baustelle Ost · Gleis 9 (erfunden)", "00: 00 - 08:00", "o1"));
  return { ...d, vorausblick: VB };
}
async function ansicht(wert, zeitraum = "woche", heute = DIENSTAG, umbau = (d) => d) {
  await lade(karte(wert));
  const d = umbau(await welt(heute));
  const { LeitstandPremiumAnsicht } = await import("../../modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx");
  return r(h(LeitstandPremiumAnsicht, { daten: d, faelle: [], heute, jetzt: new Date(JETZT), darf: true, zeitraumStart: zeitraum, porten: { autonomieMelden: () => {} } }));
}
const kacheln = (html) => [...html.matchAll(/<li class="zpl-zahl"[^>]*>(?:<button[^>]*>)?<span>([^<]*)<\/span><b[^>]*>([^<]*)<\/b>(?:<small>([^<]*)<\/small>)?/g)].map((m) => ({ label: m[1], wert: m[2], fuss: m[3] || "" }));

// ── Beobachter (L7, L9) : 9 Schichten mûres constatées après ~10 jours, 2 jeunes ; jours ISO de Berlin
const vor = (stunden) => new Date(Date.parse(JETZT) - stunden * 3600000).toISOString();
let nr = 0;
const s = (alterH, { durch = false, durchNach = null } = {}) => {
  nr += 1; const ende = vor(alterH);
  return { id: `b${nr}`, iso: ende.slice(0, 10), ende, stunden: 8, geplant: true, bestaetigt: true, weekTag: "2026-12-07", block: nr, tag: 0,
    durchgefuehrt: durch, durchTs: durch ? new Date(Date.parse(ende) + (durchNach ?? 2) * 3600000).toISOString() : null, ln: null };
};
const beobListe = () => [...Array.from({ length: 9 }, () => s(1700, { durch: true, durchNach: 245.6 })), s(1700), s(30), s(20)];
async function beobachter(wert, jetzt = new Date(JETZT)) {
  await lade(karte(wert));
  const { BeobachterBlock } = await import("../../modules/zwillingRegler/q6/Beobachter.jsx");
  return r(h(BeobachterBlock, { schichten: beobListe(), totzeit: null, jetzt, gelesen: { durch: true, ln: false } }));
}
async function vorausblick(wert) {
  await lade(karte(wert));
  const { FaktenVorausblickKarte } = await import("../../modules/zwillingRegler/q6/FaktenVorausblick.jsx");
  return r(h(FaktenVorausblickKarte, { vb: VB }));
}
const ZIELE_R = { rolle: "Leitung (erfunden)", gelesen: true, stunden: null, glieder: [], alleWahr: false, messung: null, gewicht: null,
  ziele: [{ id: "z1", text: "Schicht bestätigt", stand: "abweichung", spaet: 18, stunden: null }],
  aktionen: [{ id: "a1", regel: "schicht_unbestaetigt", text: "Schicht nicht bestätigt", anzahl: 18, stunden: 120 },
    { id: "a2", regel: "material_nicht_bereit", text: "Material nicht bereit", anzahl: 4, stunden: 89 }],
  hebel: [{ text: "Planungs-Strategie wählen (erfunden)", katalog: "erfunden" }] };
async function ziele(wert) {
  await lade(karte(wert));
  const { default: Z } = await import("../../modules/zwillingRegler/premium/ProfilZieleVollPremium.jsx");
  return r(h(Z, { drole: "chefin", r: ZIELE_R, meta: () => "", geh: () => () => {} }));
}

// Empreintes de l'écran d'aujourd'hui (cea39e9d30), relevées par ce même banc sur la base, UTC et Europe/Berlin
// LAGE KLAR (23.12, sans clé : défaut signalé par le Chef) : woche, vorwoche, naechste, leer relevées à nouveau, « nicht gemessen » y est devenu la valeur et sa raison ; les quatre autres inchangées.
const GOLD_AUS = {
  woche: "dd3441bc921063505b11f730f4dfa33c", vorwoche: "a0e83fafd3bb07f5c70734f86b03d1ac", naechste: "7d2547bc438542aa3b6668261a0f42db", leer: "6a84871a37af8d69945391d7e4482ccd",
  beobachter: "40e8480649b0206d41651be37131e027", beobachterDatum: "4bf961ebaf2c3aa81d5f430d8b851596", vorausblick: "af928cb52c9424d4f24f866c16bd0c88", ziele: "a8f8ef30f0cd38c87ba711732a928f88",   // A1 (24.12) : relevée, « hängen daran » au lieu de « frei », seul mot changé
};
const SZENEN = {
  woche: (w) => ansicht(w, "woche"), vorwoche: (w) => ansicht(w, "vorwoche"), naechste: (w) => ansicht(w, "naechste"),
  leer: (w) => ansicht(w, "woche", DIENSTAG, (d) => ({ ...d, weeks: [] })),
  beobachter: (w) => beobachter(w, Date.parse(JETZT)), beobachterDatum: (w) => beobachter(w), vorausblick: (w) => vorausblick(w), ziele: (w) => ziele(w),
};

describe("AUS — clé absente ou « aus » : l'écran d'aujourd'hui, à l'octet", () => {
  for (const [name, f] of Object.entries(SZENEN)) {
    it(`${name} : empreinte d'hier (absente et « aus »)`, async () => {
      const a = await f(null);
      if (process.env.CHIFFRES_LAGE_GOLD) console.log(`GOLD ${name} ${md5(a)}`);
      expect(md5(ohneBilanzRem(ohneKetteCss(a)))).toBe(GOLD_AUS[name]);
      expect(md5(ohneBilanzRem(ohneKetteCss(await f("aus"))))).toBe(GOLD_AUS[name]);
    });
  }
});

describe("AN — les chiffres justes", () => {
  it("L1 : la perte d'un maillon = l'écart des valeurs affichées (404 → 343,3 : 60,7, pas 60,8)", async () => {
    await lade(karte("an"));
    const { verlustAngleichen } = await import("../../lib/hotfixChiffresLage1215.js");
    const kette = { luecke: 60.75, glieder: [{ nr: 1, gemessen: true, wirksam: 404, verlust: 0 }, { nr: 2, gemessen: true, wirksam: 404, verlust: 0 },
      { nr: 3, gemessen: true, wirksam: 343.3, verlust: 60.8 }, { nr: 4, gemessen: false, wirksam: null, verlust: 0 }] };
    const v = verlustAngleichen(kette);
    expect(v.glieder[2].verlust).toBe(60.7);
    expect(v.luecke).toBe(60.7);
    expect(kette.glieder[2].verlust).toBe(60.8);   // copie : l'entrée n'est pas modifiée
    const html = text(await ansicht("an", "vorwoche"));
    expect(html).not.toMatch(/\d,\d5/);
  });
  it("L2 : « Std. » partout, jamais « Std » nu", async () => {
    await lade(karte("an"));
    const L = await import("../../lib/hotfixLesbar1215.js");
    expect(L.basisText(15.5, 280.5, "KW 51")).toBe("15,5 von 280,5 Std. · KW 51");
    await lade(karte(null));
    const A = await import("../../lib/hotfixLesbar1215.js");
    expect(A.basisText(15.5, 280.5, "KW 51")).toBe("15,5 von 280,5 Std · KW 51");   // AUS : la base d'hier
    for (const z of ["woche", "vorwoche", "naechste"]) expect(text(await ansicht("an", z))).not.toMatch(/\d Std(?!\.)/);
  });
  it("L3 : 3 Schichten sans heure lisible, dites dans le héros (semaine et Vorwoche) ; AUS : rien", async () => {
    expect(text(await ansicht("an", "woche"))).toContain("3 Schichten ohne lesbare Uhrzeit sind nicht mitgezählt.");
    expect(text(await ansicht("an", "vorwoche"))).toContain("3 Schichten ohne lesbare Uhrzeit sind nicht mitgezählt.");
    expect(text(await ansicht(null, "woche"))).not.toContain("ohne lesbare Uhrzeit");
    const { ohneUhrzeitSatz } = await import("../../lib/hotfixChiffresLage1215.js");
    expect(ohneUhrzeitSatz(1)).toBe(" 1 Schicht ohne lesbare Uhrzeit ist nicht mitgezählt.");
    expect(ohneUhrzeitSatz(0)).toBe("");
  });
  it("L4 : chaque tuile dit sa période", async () => {
    const w = kacheln(await ansicht("an", "woche"));
    const n = kacheln(await ansicht("an", "naechste"));
    const bed = w.find((k) => k.label === "Was die Arbeit blockiert");
    expect(bed.fuss).toMatch(/ · ab heute \(15\.12\.\) bis 12\.01\.$/);
    expect(w.find((k) => k.label === "Sonderfälle mit Handlungsbedarf").fuss).toMatch(/ · KW 51, bis gestern$/);
    expect(n.map((k) => k.label)).toContain("Fehlende Stunden · KW 52");
    expect(n.map((k) => k.label)).not.toContain("Fehlende Stunden diese Woche");
    const v = kacheln(await ansicht("an", "vorwoche"));
    expect(v.find((k) => k.label === "Was die Arbeit blockiert").fuss).toMatch(/ · KW 50$/);
  });
  it("L5 : la base du Gewicht dit ce qui la compose", async () => {
    await lade(karte("an"));
    const { gewichtBasisZusatz } = await import("../../lib/hotfixChiffresLage1215.js");
    expect(gewichtBasisZusatz({ verlust: 69, blockiert: 158, kw: "KW 51, bis gestern", ab: "ab heute" })).toBe(" (69 Std. weniger · KW 51, bis gestern + 158 Std. blockiert ab heute)");
    expect(gewichtBasisZusatz({ verlust: 0, blockiert: 0 })).toBe("");
    const t = text(await ansicht("an", "woche"));
    const basen = [...t.matchAll(/von [\d.,]+ Std\. Lücke( \([^)]*\))?/g)].map((m) => m[0]);
    for (const b of basen) expect(b).toMatch(/\(/);
  });
  it("L6 : « n weitere Regeln mit Fällen » compte toutes les règles avec des cas, paie exclue", async () => {
    expect(text(await vorausblick("an"))).toContain("4 weitere Regeln mit Fällen");
    expect(text(await vorausblick(null))).toContain("2 weitere Regeln mit Fällen");   // AUS : les règles nommées seules (une règle de santé comprise)
  });
  it("L7 : la Totzeit dans l'unité de la ligne (Tage dès 48 Std.)", async () => {
    await lade(karte("an"));
    const { wartezeitDauer } = await import("../../lib/hotfixChiffresLage1215.js");
    const alt = (x) => `${x} Stunden`;
    expect(wartezeitDauer(245.6, alt)).toBe("10 Tage");
    expect(wartezeitDauer(630.1, alt)).toBe("26 Tage");
    expect(wartezeitDauer(60, alt)).toBe("2,5 Tage");
    expect(wartezeitDauer(30, alt)).toBe("30 Stunden");
    const t = text(await beobachter("an"));
    expect(t).toMatch(/\(bis \d+ Tage\)/);
    expect(text(await beobachter(null))).not.toMatch(/\(bis \d+ Tage\)/);
  });
  it("L8 : aucune semaine de plan → une phrase, pas sept cases vides (LAGE KLAR 23.12)", async () => {
    const t = text(await ansicht("an", "woche", DIENSTAG, (d) => ({ ...d, weeks: [] })));
    expect(t).toContain("In diesem Zeitraum ist noch niemand eingeplant."); expect(t).not.toContain("nicht gemessen");
    expect(t).not.toContain("Kein Glied liegt unter seinem Soll.");
  });
  it("L9 : le Beobachter dit sa période (KW de Berlin de la plus ancienne Schicht échue)", async () => {
    const t = text(await beobachter("an"));
    const aelteste = beobListe().map((x) => x.iso).sort()[0];
    const { beobachterSeit } = await import("../../lib/hotfixChiffresLage1215.js");
    expect(beobachterSeit([{ iso: "2026-09-28", ende: "2026-09-28T14:00:00Z" }], JETZT)).toBe(" · fällige Schichten seit KW 40");
    expect(beobachterSeit([{ iso: "2026-09-27", ende: "2026-09-27T21:30:00Z" }], JETZT)).toBe(" · fällige Schichten seit KW 39");   // dimanche soir : KW 39
    expect(beobachterSeit([{ iso: "2026-12-20", ende: "2026-12-20T14:00:00Z" }], JETZT)).toBe("");   // rien d'échu : rien
    expect(aelteste).toBeTruthy();
    expect(t).toMatch(/ · fällige Schichten seit KW \d+/);
    expect(text(await beobachter(null))).not.toContain("fällige Schichten seit");
  });
  it("L10 : les heures « frei » des Ziele disent qu'elles comptent aussi les Schichten passées", async () => {
    const t = text(await ziele("an"));
    expect(t).toContain("89 Std. hängen daran · auch vergangene Schichten");
    expect(t).toContain("120 Std. hängen daran · auch vergangene Schichten");
    expect(text(await ziele(null))).not.toContain("auch vergangene Schichten");
  });
  it("L11 : Bilanz « Nachtrag nötig » : « Std. statt 22.500 Std. », jamais « h »", async () => {
    const fn = { projektSoll: () => ({ stunden: 22500 }), zeitraum: () => ({ beginn: "2026-01-05", ende: "2027-12-31" }), bilanzStunden: () => 20000 };
    const P = [{ id: "p1", name: "Projekt Nord (erfunden)" }];
    await lade(karte("an"));
    const an = (await import("../../modules/zwillingRegler/q1Konzept/q1Konzept.js")).bilanzSchluss(P, DIENSTAG, fn)[0];
    expect(an.urteil).toBe("nachtrag");
    expect(an.text).toMatch(/ Std\. statt 22\.500 Std\.( |$)/);
    expect(an.text).not.toMatch(/\d h\b/);
    await lade(karte(null));
    const aus = (await import("../../modules/zwillingRegler/q1Konzept/q1Konzept.js")).bilanzSchluss(P, DIENSTAG, fn)[0];
    expect(aus.text).toMatch(/ Std\. statt 22\.500 h\./);   // AUS : le texte d'hier
  });
  it("L12 : Regelkreis « liegt 50,4 Std. unter seinem Soll », jamais « h »", async () => {
    const an = text(await ansicht("an", "woche"));
    expect(an).toMatch(/liegt [\d,]+\s+Std\. unter seinem Soll\./);
    expect(an).not.toMatch(/\d\s+h\b/);
    expect(text(await ansicht(null, "woche"))).toMatch(/liegt [\d,]+\s+h unter seinem Soll\./);   // AUS : le texte d'hier
  });
  it("jamais de levée : entrées absurdes", async () => {
    await lade(karte("an"));
    const M = await import("../../lib/hotfixChiffresLage1215.js");
    expect(M.verlustAngleichen(null)).toBe(null);
    expect(M.weitereRegeln(null)).toBe(0);
    expect(M.beobachterSeit(null, null)).toBe("");
    expect(M.bedingungenFenster({ heute: "x" })).toBe("");
    expect(M.ohneUhrzeitZaehlen(null)).toBe(0);
  });
});
