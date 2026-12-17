// ============================================================
//  REPRISE (15.12.2026) — hotfix:chiffres_einsatz_1215 : « pourquoi tous les chiffres sont faux ? … rassure-toi que
//  tous les chiffres sont justes dans toute l'app concernant le jumeau numérique » (propriétaire).
//  Zone « einsatz » : Disposition / Wochenplan / Einsatzsteuerung, la bande du Zwilling sur l'écran du plan.
//   ① la clé : seul « an » allume ;
//   ② AUS (absente, « aus », « AN », « true », vide, « ein ») = la base cea39e9d30 à l'octet : PlanZwilling (ruhig AUS et
//      AN), BandPremium, PlanNichtGesendetHinweis, WasWaereVergleich, bandPrognose, bandMitStunden, abdeckung4Wochen
//      (copies temporaires de la base à côté des fichiers, effacées ensuite) ; useC2Quellen : preuve statique ; App.jsx intact ;
//   ③ AN : les valeurs en or, sur des mondes INVENTÉS qui reproduisent le cas réel du 15.12 (KW 51 : 156 Schichttage,
//      104 sûrs, 56 pas sûrs, 478 Personen-Tage offen, 89 sans réponse ; 3 faits sur le même chantier le même jour ;
//      6 personnes dont le plan a changé après l'envoi ; « Rechnung fehlt » vue d'un appareil resté sur KW 49) ;
//   ④ fuseau : Berlin pour le jour et la KW, frontière dimanche/lundi comprise (2026-12-20T23:30Z = lundi KW 52) ;
//   ⑤ lignes complétées seulement ; fichiers épinglés ; interface ; fiche et générés à jour.
//  Carte : src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json (prod du 15.12). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { ohneWochenplan1215 } from "../hotfix-wochenplan-1215/rueckbau.js";   // hotfix:wochenplan_1215 : App.jsx sans ses 3 compléments

vi.setConfig({ testTimeout: 240000 });
const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../..");
const lies = (f) => fs.readFileSync(path.join(WURZEL, f), "utf8");
const CE = "hotfix:chiffres_einsatz_1215";
const RUHIG = "hotfix:einsatz_ruhig_1215";
const GW = "hotfix:gewohnheit_ruhig_1215";
const BASIS_SHA = "68cdb3a561";   // la prod du 15.12 (cea39e9d30 + hotfix:gewohnheit_ruhig_1215)
const basis = (rel) => execFileSync("git", ["show", `${BASIS_SHA}:${rel}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
const PROD = JSON.parse(fs.readFileSync(path.join(WURZEL, "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein"];
const karte = (v, extra = {}) => { const k = { ...PROD, "plan:nicht_gesendet_hinweis": "an", ...extra }; if (v !== undefined) k[CE] = v; return k; };

async function lade(k) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (x) => (ls.has(x) ? ls.get(x) : null), setItem: (x, v) => ls.set(x, String(v)), removeItem: (x) => ls.delete(x), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.useRealTimers(); });

// ---- copies de la base (effacées à la fin) ---------------------------------------------------------------
const KOPIEN = [];
function basisKopie(rel, ersetzen = []) {
  let alt = basis(rel);
  for (const [a, b] of ersetzen) { expect(alt).toContain(a); alt = alt.split(a).join(b); }
  const ext = path.extname(rel);
  const ziel = path.join(WURZEL, path.dirname(rel), `.basis-chiffres-${process.pid}-${path.basename(rel, ext)}${ext}`);
  fs.writeFileSync(ziel, alt);
  KOPIEN.push(ziel);
  return ziel;
}
afterAll(() => { for (const f of KOPIEN) try { fs.unlinkSync(f); } catch { /* déjà effacée */ } });
const VZ = "src/modules/zwillingRegler/verhalten";
const ohneIds = (s) => s.replace(/ id="[^"]*"| aria-controls="[^"]*"| aria-labelledby="[^"]*"/g, "");

// ---- les mondes (inventés) ---------------------------------------------------------------------------------
const plusTag = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const tagVon = (mo) => { const so = plusTag(mo, 6); return `${mo.slice(8, 10)}.${mo.slice(5, 7)}-${so.slice(8, 10)}.${so.slice(5, 7)}.${so.slice(2, 4)}`; };
const woche = (mo, schichten) => ({ tag: tagVon(mo), monday: mo, blocks: schichten.map(([d, bst, wer]) => ({
  titles: Array.from({ length: 7 }, (_, i) => (i === d ? bst : "")),
  days: Array.from({ length: 7 }, (_, i) => ({ status: i === d ? "Erfolgreich" : "", uhrzeit: i === d ? "07:00-15:00" : "" })),
  pers: wer.map(([n, id]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { funktion: "100 SiPo", gemeldet: n, abgerechnet: "", maId: id || "" } : {})) })),
})) });
const NORD = "Baustelle Nord (erfunden)";
const KW49 = woche("2026-11-30", [[1, NORD, [["Person A (erfunden)", "m1"]]]]);
const KW50 = woche("2026-12-07", [[1, NORD, [["Person A (erfunden)", "m1"]]]]);
const KW51 = woche("2026-12-14", [[1, NORD, [["Person A (erfunden)", "m1"]]]]);
const KW52 = woche("2026-12-21", [[0, NORD, [["Person A (erfunden)", "m1"]]]]);
const personen = (n) => Array.from({ length: n }, (_, i) => ({ k: `p${i + 1}`, name: `Person ${String(i + 1).padStart(2, "0")} (erfunden)`, maId: `p${i + 1}`, tage: ["2026-12-15"] }));
// le cas réel du 15.12 : KW 51 vue un mardi, 156 Schichttage, 104 sûrs, 56 pas sûrs (SI 29, SA 15, MO LF 10, BAE 2),
// aucun manque SÛR, 478 Personen-Tage offen (439 + 60 : 21 se recouvrent), 89 sans réponse, 3 partagés
const FUNKT = [{ funktion: "SI", defizit: 29 }, { funktion: "SA", defizit: 15 }, { funktion: "MO LF", defizit: 10 }, { funktion: "BAE", defizit: 2 }];
const REAL = { stand: "gemessen", fehlend: [], wochen: [{ kw: 51, isoJahr: 2026, bedarf: 156, kapazitaet: 104, defizit: 56, defizitSicher: 0, unsicher: 478, geteilt: 3, funktionen: FUNKT, funktionenSicher: [], ton: "gefahr",
  nachGrund: { anderweitig_eingeplant: 141, nachweis: 36, abwesend: 24 }, unsicherGrund: { verfuegbarkeit_nicht_erklaert: 439, schein_offen: 60 }, ohneRueckmeldung: personen(89) }] };
const LUECKE = { stand: "gemessen", fehlend: [], wochen: [{ kw: 51, isoJahr: 2026, bedarf: 40, kapazitaet: 20, defizit: 20, defizitSicher: 12, unsicher: 8, funktionen: [{ funktion: "SI", defizit: 20 }], funktionenSicher: [{ funktion: "SI", code: "100 SiPo", defizit: 12 }], ton: "gefahr", nachGrund: { abwesend: 3 }, unsicherGrund: { verfuegbarkeit_nicht_erklaert: 8, schein_offen: 2 }, ohneRueckmeldung: personen(4) }] };
const GUT = { stand: "gemessen", fehlend: [], wochen: [{ kw: 51, isoJahr: 2026, bedarf: 20, kapazitaet: 30, defizit: 0, defizitSicher: 0, unsicher: 0, funktionen: [], funktionenSicher: [], ton: "ok", nachGrund: {}, unsicherGrund: {} }] };
// la carte Gewohnheit avec historique (inventé) : 4 semaines passées, puis KW 51
const P = (n, id) => [`Person ${n} (erfunden)`, id];
const HIST = ["2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"].map((mo) => woche(mo, [[1, NORD, [P("A", "m1"), P("B", "m2")]], [2, "Baustelle West (erfunden)", [P("E", "m5"), P("F", "m6"), P("G", "m7")]]]));
const ZIEL = woche("2026-12-14", [[0, NORD, [P("A", "m1")]], [1, NORD, [P("A", "m1"), P("B", "m2")]], [2, NORD, [P("A", "m1")]], [3, NORD, [P("A", "m1")]], [4, NORD, [P("A", "m1"), P("D", "m4")]], [3, "Baustelle Süd (erfunden)", [P("B", "m2")]]]);
const WELTEN = {
  real: { weeks: [KW51], week: KW51, abdeckung: REAL, heute: "2026-12-15", jetzt: "2026-12-15T13:30:00Z", waState: {}, statusMap: new Map(), fristen: null },
  luecke: { weeks: [KW51, KW52], week: KW51, abdeckung: LUECKE, heute: "2026-12-15", jetzt: "2026-12-15T13:30:00Z", waState: {}, statusMap: new Map(), fristen: null },
  gut: { weeks: [KW51, KW52], week: KW51, abdeckung: GUT, heute: "2026-12-15", jetzt: "2026-12-15T13:30:00Z", waState: {}, statusMap: new Map(), fristen: null },
  montag: { weeks: [KW51], week: KW51, abdeckung: REAL, heute: "2026-12-14", jetzt: "2026-12-14T08:00:00Z", waState: {}, statusMap: new Map(), fristen: null },
  gewohnheit: { weeks: [...HIST, ZIEL], week: ZIEL, abdeckung: GUT, heute: "2026-12-15", jetzt: "2026-12-15T13:30:00Z", waState: {}, statusMap: new Map(), fristen: null },
  ungelesen: { weeks: null, week: null, abdeckung: { stand: "nicht_gemessen", wochen: [] }, heute: "2026-12-15", jetzt: "2026-12-15T13:30:00Z", waState: null, statusMap: null, fristen: null },
};
const waehlen = () => {};
async function planHtml(appPfad, welt) {
  const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
  const { PlanZwilling } = await import(/* @vite-ignore */ appPfad);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ohneIds(r(h(QueryClientProvider, { client: qc }, h(PlanZwilling, { ...WELTEN[welt], waehlen }))));
}
const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

// la bande : 3 faits « Rechnung fehlt » sur le même chantier le même jour (3 Schichten : 8,5 + 8 + 8 = 24,5 Std.),
// et un quatrième sans Schicht connue
const SCHICHTEN = [
  { id: "s1", sid: "x1", iso: "2026-12-15", baustelle: NORD, name: "Person A (erfunden)", stunden: 8.5, geplant: true },
  { id: "s2", sid: "x1", iso: "2026-12-15", baustelle: NORD, name: "Person B (erfunden)", stunden: 8, geplant: true },
  { id: "s3", sid: "x1", iso: "2026-12-15", baustelle: NORD, name: "Person C (erfunden)", stunden: 8, geplant: true },
];
const fakt = (i, bst = NORD) => ({ id: `f${i}`, regel: "rechnung_fehlt", baustelle: bst, tag: "2026-12-15", titel: `Rechnung fehlt (erfunden) ${i}`, schwere: "warn" });
const BAND = { anzahl: 4, stunden: null, schwere: "warn", faelle: [fakt(1), fakt(2), fakt(3), fakt(4, "Baustelle Süd (erfunden)")] };

// ------------------------------------------------------------------------------------------------
describe("① la clé", () => {
  it("seul « an » allume ; la prod d'aujourd'hui ne la connaît pas", async () => {
    for (const v of AUS_WERTE) { await lade(karte(v)); expect((await import("../../lib/hotfixChiffresEinsatz1215.js")).chiffresEinsatzAn(), String(v)).toBe(false); }
    await lade(karte("an")); expect((await import("../../lib/hotfixChiffresEinsatz1215.js")).chiffresEinsatzAn()).toBe(true);
    expect(PROD[CE]).toBeUndefined();
  });
});

describe("② AUS = la base cea39e9d30, à l'octet", () => {
  it("PlanZwilling (6 mondes ; einsatz_ruhig et gewohnheit_ruhig AUS et AN)", async () => {
    const appAlt = basisKopie(`${VZ}/AppZwilling.jsx`);
    const appNeu = path.join(WURZEL, `${VZ}/AppZwilling.jsx`);
    for (const ruhig of [undefined, "an"]) for (const gw of [undefined, "an"]) for (const v of AUS_WERTE) for (const welt of Object.keys(WELTEN)) {
      const k = karte(v, { ...(ruhig ? { [RUHIG]: ruhig } : {}), ...(gw ? { [GW]: gw } : {}) });
      await lade(k); const alt = await planHtml(appAlt, welt);
      await lade(k); const neu = await planHtml(appNeu, welt);
      expect(alt.length, welt).toBeGreaterThan(200);
      expect(neu, `${ruhig} · ${gw} · ${String(v)} · ${welt}`).toBe(alt);
    }
  });

  it("BandPremium, bandMitStunden, bandPrognose, abdeckung4Wochen", async () => {
    const bpAlt = basisKopie("src/modules/zwillingRegler/premium/BandPremium.jsx");
    const brAlt = basisKopie("src/modules/zwillingRegler/conceptReste/bandReste.js");
    const pgAlt = basisKopie("src/modules/zwillingRegler/q2/bandPrognose.js");
    const haAlt = basisKopie("src/lib/hotfixAbdeckung1214.js");
    const neu = (rel) => path.join(WURZEL, rel);
    const lauf = async (bp, br, pg, ha) => {
      const BP = (await import(/* @vite-ignore */ bp)).default;
      const { bandMitStunden } = await import(/* @vite-ignore */ br);
      const { bandPrognose } = await import(/* @vite-ignore */ pg);
      const { wocheSicherZaehlen } = await import(/* @vite-ignore */ ha);
      const s = bandMitStunden({ ...BAND }, { schichten: SCHICHTEN }, { heute: "2026-12-15" });
      const band = r(h(BP, { s: { ...s, faelle: [] }, view: "plan", drole: "admin", welt: {}, go: () => {} }));
      const prog = [REAL, LUECKE, GUT].map((a) => JSON.stringify(bandPrognose("plan", { r: { abdeckung: a }, am: 1 }, {})));
      const zeile = (code, grund) => ({ funktion: code, bedarf: 3, kapazitaet: 1, unsicher: [], detail: { nachGrund: { [grund]: 3 }, ausgenommen: [{ name: "Person A (erfunden)", maId: "m1", grund, tage: ["2026-12-15", "2026-12-16", "2026-12-17"] }], unsicher: [] } });
      const w = {}; wocheSicherZaehlen(w, zeile("100 SiPo", "abwesend")); wocheSicherZaehlen(w, zeile("200 SaKra", "abwesend"));
      return JSON.stringify({ s: { ...s, faelle: s.faelle.map((e) => e.imSpiel) }, band: ohneIds(band), prog, w });
    };
    for (const v of AUS_WERTE) {
      await lade(karte(v)); const a = await lauf(bpAlt, brAlt, pgAlt, haAlt);
      await lade(karte(v)); const b = await lauf(neu("src/modules/zwillingRegler/premium/BandPremium.jsx"), neu("src/modules/zwillingRegler/conceptReste/bandReste.js"), neu("src/modules/zwillingRegler/q2/bandPrognose.js"), neu("src/lib/hotfixAbdeckung1214.js"));
      expect(b, String(v)).toBe(a);
      expect(a).toContain('"abwesend":6');   // AUS : la somme d'aujourd'hui (une fois par fonction)
    }
  });

  it("PlanNichtGesendetHinweis et WasWaereVergleich", async () => {
    const psAlt = basisKopie("src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx");
    const wwAlt = basisKopie("src/modules/zwillingRegler/etape5/WasWaerePanel.jsx");
    const data = { weeks: [KW51], stammdaten: { mitarbeiter: [{ id: "m1", name: "Person A (erfunden)", tel: "+49 000 0000000" }] } };
    const ERG = { zeilen: [{ key: "h", label: "Stunden (erfunden)", einheit: "h", heute: 40, simuliert: 32, hoeherBesser: false }, { key: "n", label: "Leute (erfunden)", heute: 3, simuliert: 2 }] };
    const lauf = async (ps, ww) => {
      const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
      const { PlanNichtGesendetHinweis } = await import(/* @vite-ignore */ ps);
      const { WasWaereVergleich } = await import(/* @vite-ignore */ ww);
      const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      return [r(h(QueryClientProvider, { client: qc }, h(PlanNichtGesendetHinweis, { data, week: KW51, waState: {}, drole: "master" }))), r(h(WasWaereVergleich, { ergebnis: ERG }))].join("\n");
    };
    for (const v of AUS_WERTE) {
      await lade(karte(v)); const a = await lauf(psAlt, wwAlt);
      await lade(karte(v)); const b = await lauf(path.join(WURZEL, "src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx"), path.join(WURZEL, "src/modules/zwillingRegler/etape5/WasWaerePanel.jsx"));
      expect(a).toContain("Plan noch nicht gesendet"); expect(a).toContain("40 h");
      expect(b, String(v)).toBe(a);
    }
  });

  it("useC2Quellen : la branche AUS est la ligne d'aujourd'hui ; App.jsx n'est pas touché", async () => {
    expect(ohneWochenplan1215("src/legacy/App.jsx", lies("src/legacy/App.jsx"))).toBe(basis("src/legacy/App.jsx"));
    // useC2Quellen : `rfWoche` = `week` sous AUS
    const c2 = lies("src/hooks/useC2Quellen.js"), c2Alt = basis("src/hooks/useC2Quellen.js");
    expect(c2.split("\n").length).toBe(c2Alt.split("\n").length);
    expect(c2.replace(' import { rechnungWoche } from "../lib/hotfixChiffresEinsatz1215.js"; import { weekIndexForDate } from "../lib/woche.js";   // hotfix:chiffres_einsatz_1215', "")
      .replace(/ const rfWoche = rechnungWoche\(week, data && data\.weeks, weekIndexForDate\);[^\n]*/, "").replace(/\brfWoche\b/g, "week")).toBe(c2Alt);
    for (const v of AUS_WERTE) {
      await lade(karte(v));
      const { rechnungWoche } = await import("../../lib/hotfixChiffresEinsatz1215.js");
      const { weekIndexForDate } = await import("../../lib/woche.js");
      expect(rechnungWoche(KW49, [KW49, KW50, KW51], weekIndexForDate, new Date("2026-12-15T12:00:00Z"))).toBe(KW49);
      expect(rechnungWoche(null, [KW51], weekIndexForDate)).toBe(null);
    }
  });
});

describe("③ AN : les valeurs en or (le cas réel du 15.12, données inventées)", () => {
  const app = () => path.join(WURZEL, `${VZ}/AppZwilling.jsx`);
  const karten = async (welt, ruhig) => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(WELTEN[welt].jetzt));
    try { await lade(karte("an", ruhig ? { [RUHIG]: "an" } : {})); return text(await planHtml(app(), welt)); } finally { vi.useRealTimers(); }
  };

  it("Abdeckung : ligne compacte, en-tête, tuile, ligne KW et Warum? disent la même chose (mardi, KW 51 entamée)", async () => {
    for (const ruhig of [true, false]) {
      const t = await karten("real", ruhig);
      if (ruhig) expect(t).toContain("Abdeckung der nächsten Wochen KW 51 (ab Di 15.12.): 156 Schichttage besetzbar, 56 davon noch nicht sicher · 89 Personen haben ihre Verfügbarkeit noch nicht bestätigt Sicher verfügbar: 104 Personen-Tage · noch offen: 478 Personen-Tage (KW 51)");
      expect(t).toContain("KW 51: 56 von 156 Schichttagen noch nicht sicher besetzt — 478 Personen-Tage offen");
      expect(t).toContain("0 Schichttage ohne mögliche Person");
      expect(t).toContain("Gebraucht: 156 Schichttage (ab Di 15.12.) · Verfügbar: 104 Personen-Tage");
      expect(t).toContain("56 von 156 Schichttagen nicht sicher besetzt: 478 Personen-Tage noch offen");
      expect(t).toContain("Nicht verfügbar (Personen-Tage): anderswo eingeplant 141, Nachweis fehlt oder abgelaufen 36, abwesend 24.");
      // ce qu'aujourd'hui disait et qui contredisait la bande : « alle 156 besetzbar », « 0 Schichttage ohne Person »
      expect(t).not.toMatch(/alle 156 Schichttage besetzbar/); expect(t).not.toMatch(/0 Schichttage ohne Person/);
      // Ablauf : « 1 Schritt offen », « 24 Std. »
      expect(t).toContain("1 Schritt offen"); expect(t).not.toMatch(/\b1 Schritte offen/);
      expect(t).toContain("Frist 1: 24 Std. nach dem Versand"); expect(t).not.toMatch(/\d[\u00a0 ]h\b/);
    }
  });

  it("un lundi, la semaine entière compte : pas de « ab » ; une vraie lacune garde sa phrase", async () => {
    const t = await karten("montag", true);
    expect(t).toContain("KW 51: 156 Schichttage besetzbar, 56 davon noch nicht sicher · 89 Personen");
    expect(t).toContain("Gebraucht: 156 Schichttage · Verfügbar"); expect(t).not.toMatch(/\(ab Mo |KW 51 ab Mo/);
    const l = await karten("luecke", true);
    expect(l).toContain("KW 51: 12 Schichttage noch nicht besetzt");
    expect(l).toContain("Schichttage ohne mögliche Person");
    const g = await karten("gut", true);
    expect(g).toContain("Die nächste Woche ist besetzbar");
    const u = await karten("ungelesen", true);
    expect(u).toContain("Abdeckung der nächsten Wochen: nicht gemessen"); expect(u).not.toMatch(/\b0 Schichttage\b/);
  });

  it("la bande : Prognose avec unité et base, comptée comme la carte", async () => {
    await lade(karte("an"));
    const m = await import("../../lib/hotfixChiffresEinsatz1215.js");
    const T = (a, heute) => m.prognoseAbdeckung(a, { heute });
    expect(T(REAL, "2026-12-15")).toEqual({ ton: "warn", text: "Prognose: KW 51 ab Di 15.12.: keine sichere Lücke — 56 von 156 Schichttagen noch nicht sicher besetzt (SI, SA)" });
    expect(T(REAL, "2026-12-14").text).toBe("Prognose: KW 51: keine sichere Lücke — 56 von 156 Schichttagen noch nicht sicher besetzt (SI, SA)");
    expect(T(LUECKE, "2026-12-15")).toEqual({ ton: "gefahr", text: "Prognose: KW 51 ab Di 15.12.: 12 Schichttage noch nicht besetzt (SI)" });
    expect(T(GUT, "2026-12-15")).toEqual({ ton: "ok", text: "Prognose: die geplante Woche (KW 51) ist gedeckt" });
    // bandPrognose : la carte du même écran, plus récente que la Lage, fait foi
    const { bandPrognose } = await import("../../modules/zwillingRegler/q2/bandPrognose.js");
    m._planAbdeckungZuruecksetzen(); m.planAbdeckungMelden(REAL);
    const b = bandPrognose("plan", { r: { abdeckung: GUT }, am: 1 }, {});
    expect(b && b.text).toMatch(/^Prognose: KW 51( ab \w\w \d\d\.\d\d\.)?: keine sichere Lücke — 56 von 156 Schichttagen noch nicht sicher besetzt \(SI, SA\)$/);
    expect(JSON.stringify(b)).not.toMatch(/fehlen 56/);
  });

  it("la bande : « Stunden im Spiel » — chaque Schicht une fois, et la base", async () => {
    await lade(karte("an"));
    const { bandMitStunden } = await import("../../modules/zwillingRegler/conceptReste/bandReste.js");
    const s = bandMitStunden({ ...BAND }, { schichten: SCHICHTEN }, { heute: "2026-12-15" });
    expect(s.stunden).toBe(24.5);   // AUS : 73,5 (3 × 24,5)
    expect(s.stundenBasis).toBe("für 3 von 4 Punkten");
    const BP = (await import("../../modules/zwillingRegler/premium/BandPremium.jsx")).default;
    const html = text(r(h(BP, { s: { ...s, faelle: [] }, view: "plan", drole: "master", welt: {}, go: () => {} })));
    expect(html).toContain("24,5 Std."); expect(html).toContain("für 3 von 4 Punkten");
    await lade(karte(undefined));
    const { bandMitStunden: alt } = await import("../../modules/zwillingRegler/conceptReste/bandReste.js");
    expect(alt({ ...BAND }, { schichten: SCHICHTEN }, { heute: "2026-12-15" }).stunden).toBe(73.5);
  });

  it("« Warum? » de la carte : une personne absente compte une fois par jour, pas une fois par fonction", async () => {
    await lade(karte("an"));
    const { wocheSicherZaehlen } = await import("../../lib/hotfixAbdeckung1214.js");
    const zeile = (code, grund, tage) => ({ funktion: code, bedarf: 3, kapazitaet: 1, unsicher: [], detail: { nachGrund: { [grund]: tage.length }, ausgenommen: [{ name: "Person A (erfunden)", maId: "m1", grund, tage }], unsicher: [] } });
    const w = {};
    const T3 = ["2026-12-15", "2026-12-16", "2026-12-17"];
    for (const c of ["100 SiPo", "200 SaKra", "300 MoLF", "400 BAE", "500 HiPo"]) wocheSicherZaehlen(w, zeile(c, "abwesend", T3));
    wocheSicherZaehlen(w, zeile("100 SiPo", "nachweis", ["2026-12-18"]));
    wocheSicherZaehlen(w, zeile("200 SaKra", "nachweis", ["2026-12-18"]));
    expect(w.nachGrund).toEqual({ abwesend: 3, nachweis: 1 });   // AUS : abwesend 15, nachweis 2
  });

  it("Wochenplan : « Plan noch nicht gesendet », Was wäre wenn?", async () => {
    await lade(karte("an"));
    const m = await import("../../lib/hotfixChiffresEinsatz1215.js");
    expect(m.nichtGesendetText({ offen: [], veraltet: [1, 2, 3, 4, 5, 6] }, 51)).toBe("Plan KW 51: Änderung an 6 Personen noch nicht gesendet");
    expect(m.nichtGesendetText({ offen: ["a"], veraltet: [] }, 51)).toBe("Plan KW 51 noch nicht gesendet (1 Person)");
    expect(m.nichtGesendetText({ offen: ["a", "b"], veraltet: ["c"] }, 51)).toBe("Plan KW 51 noch nicht gesendet (2 Personen, dazu Änderung an 1)");
    const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
    const { PlanNichtGesendetHinweis } = await import("../../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx");
    const data = { weeks: [KW51], stammdaten: { mitarbeiter: [{ id: "m1", name: "Person A (erfunden)", tel: "+49 000 0000000" }] } };
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    expect(text(r(h(QueryClientProvider, { client: qc }, h(PlanNichtGesendetHinweis, { data, week: KW51, waState: {}, drole: "master" }))))).toBe("📨 Plan KW 51 noch nicht gesendet (1 Person)");
    const { WasWaereVergleich } = await import("../../modules/zwillingRegler/etape5/WasWaerePanel.jsx");
    const ww = text(r(h(WasWaereVergleich, { ergebnis: { zeilen: [{ key: "h", label: "Stunden (erfunden)", einheit: "h", heute: 40, simuliert: 32, hoeherBesser: false }] } })));
    expect(ww).toContain("40 Std."); expect(ww).toContain("32 Std."); expect(ww).not.toMatch(/\d h\b/);
  });

  it("« Rechnung fehlt » : la semaine du jour à Berlin, pas la semaine ouverte à l'écran", async () => {
    await lade(karte("an"));
    const { rechnungWoche } = await import("../../lib/hotfixChiffresEinsatz1215.js");
    const { weekIndexForDate } = await import("../../lib/woche.js");
    const W = [KW49, KW50, KW51, KW52];
    // un appareil resté sur KW 49, un autre sur KW 51 : le même compte (la semaine du jour)
    expect(rechnungWoche(KW49, W, weekIndexForDate, new Date("2026-12-15T12:00:00Z"))).toBe(KW51);
    expect(rechnungWoche(KW51, W, weekIndexForDate, new Date("2026-12-15T12:00:00Z"))).toBe(KW51);
    // la semaine du jour n'existe pas dans le plan : rien à mesurer (et pas la semaine ouverte)
    expect(rechnungWoche(KW49, [KW49, KW50], weekIndexForDate, new Date("2026-12-15T12:00:00Z"))).toBe(null);
  });
});

describe("③b AN : la carte « Gewohnheit der Woche »", () => {
  const app = () => path.join(WURZEL, `${VZ}/AppZwilling.jsx`);
  const karteHtml = async (extra) => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(WELTEN.gewohnheit.jetzt));
    try { await lade(karte("an", extra)); const html = await planHtml(app(), "gewohnheit"); const i = html.indexOf('data-anker="zwilling.plan-auffaellig"'); return text(html.slice(html.lastIndexOf("<section", i))); } finally { vi.useRealTimers(); }
  };
  // contre-calcul : Person A 5 × 7,5 = 37,5 Std. contre 7,5 (4 semaines) → +400 % ; Nord 7 Schichten = 52,5 contre 15 → +250 % ;
  // West 3 × 7,5 = 22,5 chaque semaine, absente ; sans Gewohnheit : Süd (1 Baustelle), D (1 Person)
  const GOLD = [
    "Geplante Stunden je Baustelle und je Person gegen ihren üblichen Wert (der Wert in der Mitte der letzten 4 Wochen mit Stunden, höchstens 8). Auffällig: Baustelle ±50 % und mindestens 16 Std.; Person mindestens 50 % und 10 Std. über ihrem üblichen Wert. 2 ohne Gewohnheit (weniger als 4 Wochen mit Stunden) — nicht gemessen: 1 Baustelle, 1 Person.",
    "1 Baustelle auffällig 1 Person über Gewohnheit 2 nicht gemessen (1 Baustelle, 1 Person)",
    "Person +400 % Person A (erfunden) · 37,5 Std. geplant üblich 7,5 Std. (aus 4 Wochen) — weit über der eigenen Gewohnheit Warum? Üblich — der Wert in der Mitte der letzten 4 Wochen mit Stunden: 7,5 Std. (7,5 · 7,5 · 7,5 · 7,5 Std.). Diese Woche: 37,5 Std., 30 Std. mehr (+400 %). Schwelle: mindestens 50 % und 10 Std. über dem eigenen üblichen Wert.",
    "Baustelle +250 % Baustelle Nord (erfunden) · 52,5 Std. geplant üblich 15 Std. (aus 4 Wochen) — deutlich mehr als gewohnt",
    "Baustelle −100 % Baustelle West (erfunden) · keine Stunde geplant üblich 22,5 Std. (aus 4 Wochen) — diese Woche nicht im Plan",
    "KW 51: 3 Hinweise in der Liste — 1 Person über ihrer Gewohnheit, 1 Baustelle auffällig, 1 übliche Baustelle diese Woche ohne Stunden",
  ];
  it("avec gewohnheit_ruhig : la ligne compacte, l'en-tête et le détail disent la même chose, en « Std. », sans « Median »", async () => {
    const t = await karteHtml({ [RUHIG]: "an", [GW]: "an" });
    expect(t.startsWith("Gewohnheit der Woche KW 51: 1 Person deutlich über ihrer üblichen Planung · 1 Baustelle auffällig dazu 1 übliche Baustelle diese Woche ohne Stunden · 2 ohne Gewohnheit (1 Baustelle, 1 Person) — nicht gemessen Liste zeigen Details")).toBe(true);
    for (const g of GOLD) expect(t, g).toContain(g);
    expect(t).not.toMatch(/Median|\d h\b|Mittelwert/);
  });
  it("sans gewohnheit_ruhig : le même détail, et l'en-tête dit chaque nombre (3 Hinweise, pas « 2 Abweichungen » + « Alle zeigen (3) »)", async () => {
    const t = await karteHtml({ [RUHIG]: "an" });
    for (const g of GOLD) expect(t, g).toContain(g);
    expect(t).not.toMatch(/Median|\d h\b|Abweichungen von der Gewohnheit/);
  });
  it("clé AUS : la carte d'aujourd'hui (Median, h)", async () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(WELTEN.gewohnheit.jetzt));
    try { await lade(karte(undefined, { [RUHIG]: "an", [GW]: "an" })); const h0 = text(await planHtml(app(), "gewohnheit")); expect(h0).toContain("Median der letzten 4 Wochen mit Stunden: 7,5 h"); expect(h0).toContain("2 ohne Gewohnheit (nicht gemessen)"); } finally { vi.useRealTimers(); }
  });
  it("le recompte séparé retombe sur le total, sinon rien n'est séparé", async () => {
    await lade(karte("an"));
    const { ohneGewohnheitGetrennt, gewohnheitChiffres } = await import("../../modules/zwillingRegler/verhalten/gewohnheitChiffres1215.js");
    expect(ohneGewohnheitGetrennt({ weeks: [...HIST, ZIEL], week: ZIEL })).toEqual({ baustellen: 1, personen: 1 });
    const b = { titel: "KW 51: x", sub: "3 Baustellen oder Personen ohne Gewohnheit (weniger als 4 Wochen) — nicht gemessen.", zahlen: [{ n: 3, text: "nicht gemessen" }], zeilen: [] };
    const r2 = gewohnheitChiffres(b, { weeks: [...HIST, ZIEL], week: ZIEL });
    expect(r2.zahlen[0].text).toBe("nicht gemessen"); expect(r2.sub).toBe(b.sub);
  });
});

describe("④ fuseau : Berlin, frontière dimanche/lundi", () => {
  it("2026-12-20T23:30Z est lundi 21.12 (KW 52) à Berlin ; 22:59Z est encore dimanche (KW 51)", async () => {
    await lade(karte("an"));
    const m = await import("../../lib/hotfixChiffresEinsatz1215.js");
    const { weekIndexForDate } = await import("../../lib/woche.js");
    expect(m.berlinHeute(new Date("2026-12-20T23:30:00Z"))).toBe("2026-12-21");
    expect(m.berlinHeute(new Date("2026-12-20T22:59:00Z"))).toBe("2026-12-20");
    expect(m.isoWoche("2026-12-21")).toEqual({ kw: 52, isoJahr: 2026 });
    expect(m.isoWoche("2027-01-01")).toEqual({ kw: 53, isoJahr: 2026 });
    const W = [KW51, KW52];
    expect(m.rechnungWoche(KW51, W, weekIndexForDate, new Date("2026-12-20T23:30:00Z"))).toBe(KW52);
    expect(m.rechnungWoche(KW51, W, weekIndexForDate, new Date("2026-12-20T22:59:00Z"))).toBe(KW51);
    expect(m.abHeute({ kw: 51, isoJahr: 2026 }, "2026-12-20")).toBe("ab So 20.12.");
    expect(m.abHeute({ kw: 51, isoJahr: 2026 }, "2026-12-21")).toBe("");
    expect(m.abHeute({ kw: 52, isoJahr: 2026 }, "2026-12-21")).toBe("");   // lundi : toute la semaine
  });
});

describe("⑤ lignes complétées, épinglages, interface, fiche", () => {
  it("fichiers épinglés et fichiers interdits", () => {
    // revue C8 (17.12, pose 1217) : planZwilling.js a reçu de C4 (68ca6ae63c, clé hotfix:du_std_1216) EXACTEMENT ces trois lignes
    // (les deux Befund passent par stdTief, qui rend l'objet reçu à l'identique clé AUS) ; toute autre différence rougit
    const REVUE = {
      [`${VZ}/planZwilling.js`]: [
        ["import { schwelleFuer, istSpaet } from \"../leitstand/ziele.js\";", "import { schwelleFuer, istSpaet } from \"../leitstand/ziele.js\"; /* C4 (17.12, hotfix:du_std_1216, audit 3.3) : « 3,5 h » écrit « 3,5 Std. » dans la source ; AUS : stdTief rend l'objet reçu, à l'identique. */ import { stdTief } from \"../../../lib/kohaerenz1216.js\"; export const planAblaufBefund = (a) => stdTief(planAblaufBefundRoh(a)); export const planAuffaelligBefund = (a) => stdTief(planAuffaelligBefundRoh(a));"],
        ["export function planAblaufBefund({ weeks = null, heute = \"\", jetzt = null, statusMap = null, waState = null, fristen = null, oeffnen = null } = {}) {", "function planAblaufBefundRoh({ weeks = null, heute = \"\", jetzt = null, statusMap = null, waState = null, fristen = null, oeffnen = null } = {}) {"],
        ["export function planAuffaelligBefund({ weeks = null, week = null } = {}) {", "function planAuffaelligBefundRoh({ weeks = null, week = null } = {}) {"]],
      // C4 68ca6ae63c (wahrerSatz ; AUS : texte tel quel)
      ["src/modules/tagesbericht/components/NetzCockpit.jsx"]: [
        ["import CockpitFuenf from \"../../zwillingRegler/cockpitFuenf/CockpitFuenf.jsx\"; import { imCockpitOben, cockpitFuenfSichtbar } from \"../../zwillingRegler/cockpitFuenf/schalter.js\"; /* HF-TEXTE cockpit5 (14.12) : zwilling:cockpit_fuenf_offen_1214 (AUS : rien) */ import { eineSeiteRueckbauAn, ERWEITERT_TEXT } from \"../../zwillingRegler/eineSeiteRueckbau/schalter.js\"; /* Z1 E8 (13.12) : zwilling:eine_seite_rueckbau_1213 (AUS : faux) */ import { useSchlangeStand } from \"../../zwillingRegler/q2/useSchlange.js\"; import { cockpitAusSchlange } from \"../../zwillingRegler/q2/schlangeSchirme.js\"; /* Z1 Q2 ligne 144 (AUS : null) */ import SignalKanalKarte from \"./SignalKanalKarte.jsx\"; import { signalKanalAn } from \"../zwillingSignalKanal.js\"; import { conceptResteAn as netzErledigtWahrAn } from \"../../zwillingRegler/conceptReste/schalter.js\"; import { NetzLeerWahr } from \"../../zwillingRegler/conceptReste/EinZustand.jsx\"; import { LeseFehlerHinweis } from \"../../../components/LeseFehler.jsx\"; /* N1 (13.12) : « Nicht gelesen » au lieu de « Alles erledigt » */ /* Z1 C-reste (13.12) : « Alles erledigt » seulement si vrai (zwilling:concept_reste_1213 ; AUS : hier) */   // M10-A14 (04.12) lot t6b Kanal und Ruhezeiten (clé netz:signal_kanal_1204 AUS : jamais monté)", "import CockpitFuenf from \"../../zwillingRegler/cockpitFuenf/CockpitFuenf.jsx\"; import { imCockpitOben, cockpitFuenfSichtbar } from \"../../zwillingRegler/cockpitFuenf/schalter.js\"; /* HF-TEXTE cockpit5 (14.12) : zwilling:cockpit_fuenf_offen_1214 (AUS : rien) */ import { eineSeiteRueckbauAn, ERWEITERT_TEXT } from \"../../zwillingRegler/eineSeiteRueckbau/schalter.js\"; /* Z1 E8 (13.12) : zwilling:eine_seite_rueckbau_1213 (AUS : faux) */ import { useSchlangeStand } from \"../../zwillingRegler/q2/useSchlange.js\"; import { cockpitAusSchlange } from \"../../zwillingRegler/q2/schlangeSchirme.js\"; /* Z1 Q2 ligne 144 (AUS : null) */ import SignalKanalKarte from \"./SignalKanalKarte.jsx\"; import { signalKanalAn } from \"../zwillingSignalKanal.js\"; import { conceptResteAn as netzErledigtWahrAn } from \"../../zwillingRegler/conceptReste/schalter.js\"; import { NetzLeerWahr } from \"../../zwillingRegler/conceptReste/EinZustand.jsx\"; import { LeseFehlerHinweis } from \"../../../components/LeseFehler.jsx\"; /* N1 (13.12) : « Nicht gelesen » au lieu de « Alles erledigt » */ /* Z1 C-reste (13.12) : « Alles erledigt » seulement si vrai (zwilling:concept_reste_1213 ; AUS : hier) */ import { wahrerSatz } from \"../../../lib/kohaerenz1216.js\"; /* FIX-COHÉRENCE 16.12 (hotfix:wahre_worte_1216) : la phrase sur la Unterschrift dit la Stufe 3 ; AUS : telle quelle */   // M10-A14 (04.12) lot t6b Kanal und Ruhezeiten (clé netz:signal_kanal_1204 AUS : jamais monté)"],
        ["{WIE_PUNKTE.map((p) => <li key={p.titel} style={S.zeile}><span aria-hidden=\"true\" style={S.ic}>{netzIc(p.ic, netzLinienAn(), { solo: true, name: p.ic === \"✋\" ? \"person\" : undefined })}</span><span><b>{tt(p.titel)}</b><br />{tt(p.text)}</span></li>)}", "{WIE_PUNKTE.map((p) => <li key={p.titel} style={S.zeile}><span aria-hidden=\"true\" style={S.ic}>{netzIc(p.ic, netzLinienAn(), { solo: true, name: p.ic === \"✋\" ? \"person\" : undefined })}</span><span><b>{tt(p.titel)}</b><br />{tt(wahrerSatz(p.text))}</span></li>)}"]],
      // C3 b329aa4cc5 / 29d1d7a336 (perf:zwilling_schnell_1216 ; AUS : zwillingMelden seul, les deux effets d'hier)
      ["src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx"]: [
        ["import { zwillingMelden } from \"./zwillingStand.js\";", "import { zwillingMelden, zwillingMeldenWennNeu } from \"./zwillingStand.js\"; import { zwillingSchnell1216An } from \"../perfVitesse1216.js\";   // FIX-VITESSE 1216 (AUS : zwillingMelden seul)"],
        ["const melden = ein || raccord7An();   // Z1 raccordement 7 (13.12) : sous zwilling:raccord_7_1213, le monde est déposé même bande éteinte (band: null)", "const melden = ein || raccord7An(); const schnell1216 = zwillingSchnell1216An();   /* FIX-VITESSE 1216 (perf:zwilling_schnell_1216) : AUS → les deux effets d'hier */   // Z1 raccordement 7 (13.12) : sous zwilling:raccord_7_1213, le monde est déposé même bande éteinte (band: null)"],
        ["if (!melden) return undefined;", "if (!melden) return undefined; if (schnell1216) { zwillingMeldenWennNeu({ profil: drole, view, welt, ansichten, band: s }); return undefined; }   // AN : déposé sans l'effacer d'abord (un réveil au lieu de deux), identique = aucun réveil"],
        ["}, [melden, drole, view, welt, ansichten, s]);", "}, [melden, drole, view, welt, ansichten, s, schnell1216]);   useEffect(() => (melden && schnell1216 ? () => zwillingMelden(null) : undefined), [melden, schnell1216]);   // AN : effacé quand la bande part (ou s'éteint)"]],
    };
    const gleich = (f) => {
      let soll = basis(f);
      for (const [x, y] of REVUE[f] || []) { expect(soll.split(x).length - 1, `${f} : ${x.slice(0, 60)}`).toBe(1); soll = soll.split(x).join(y); }
      expect(lies(f), f).toBe(soll);
    };
    for (const f of [`${VZ}/planZwilling.js`, `${VZ}/abdeckungBefund1214.js`, `${VZ}/appZwilling.js`, `${VZ}/ZwillingBefund.jsx`, "src/styles.js", "src/modules/assistent/components/AssistentFrage.jsx",
      "src/modules/tagesbericht/components/NetzCockpit.jsx", "src/modules/dispoteam/komm/KommTeam.jsx", "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx"]) gleich(f);
    const zeilen = (f) => lies(f).split("\n").length;
    for (const [f, n] of [["src/legacy/App.jsx", 22520], ["src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx", 236], [`${VZ}/AppZwilling.jsx`, 202], ["src/modules/zwillingRegler/premium/BandPremium.jsx", 91]]) {
      expect(zeilen(f), f).toBe(basis(f).split("\n").length); expect(wcL(f), f).toBe(n);
    }
    // revue C8 (pose 1217) : WasWaerePanel.jsx a reçu de C3 (b329aa4cc5, perf:zwilling_schnell_1216) EXACTEMENT 6 lignes de plus
    // (mémo de la simulation sous clé ; AUS : rechnen() à chaque rendu, comme hier) ; toute autre longueur rougit
    const ZUSATZ = { "src/modules/zwillingRegler/etape5/WasWaerePanel.jsx": 6 };
    for (const f of ["src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx", "src/modules/zwillingRegler/etape5/WasWaerePanel.jsx", "src/hooks/useC2Quellen.js"]) expect(zeilen(f), f).toBe(basis(f).split("\n").length + (ZUSATZ[f] || 0));
    // la paie n'est pas touchée
    const geaendert = execFileSync("git", ["diff", "--name-only", BASIS_SHA], { cwd: WURZEL }).toString().split("\n").filter(Boolean);
    // revue C8 (pose 1217) : hors code — la dissection D-LOHN (docs/, 845810acf7…) et son banc de documents ne sont pas la paie
    const DOKU_LOHN = (f) => /^docs\//.test(f) || f === "tests/ablaeufe-1216/dlohn-banc.test.mjs";
    expect(geaendert.filter((f) => /lohn/i.test(f) && !DOKU_LOHN(f))).toEqual([]);
    // C8 K3 (17.12) : AbwesenheitenView.jsx est un fichier de PAIE, que ce banc ne lit plus (ni texte d'hier par git show, ni
    // texte d'aujourd'hui) : la même garantie — rien n'a changé depuis la prod du 15.12 — par le seul NOM dans le diff de git.
    const PAIE_UNBERUEHRT = ["src/modules/abwesenheit/components/AbwesenheitenView.jsx"];
    expect(geaendert.filter((f) => PAIE_UNBERUEHRT.includes(f))).toEqual([]);
  });

  it("interface : pas de px hors 1px, pas de #000, « Std. » jamais « h », pas de nom", () => {
    const src = lies("src/lib/hotfixChiffresEinsatz1215.js");
    expect(src).not.toMatch(/(?<!\b1)px\b/); expect(src).not.toMatch(/#000\b/); expect(src).not.toMatch(/<select|type="(date|time)"/);
    const texte = [...src.matchAll(/`([^`]*)`|"([^"\n]*)"/g)].map((x) => x[1] || x[2] || "");
    expect(texte.filter((t) => /\d\s?h\b/.test(t))).toEqual([]);
  });

  it("fiche et générés à jour", () => {
    const fiche = lies("docs/schalter/hotfix-chiffres-einsatz-1215.md");
    expect(fiche).toContain("hotfix:chiffres_einsatz_1215"); expect(fiche).toContain("Rückweg");
    expect(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).toContain("\"hotfix:chiffres_einsatz_1215\":true");
    for (const [s, a] of [["scripts/messung-schalter-manifest.mjs", "--pruefen"], ["scripts/zwilling-fichen-index.mjs", "--pruefen"], ["scripts/echtzeit-karte.mjs", "--check"]]) execFileSync("node", [s, a], { cwd: WURZEL });
  });
});
const wcL = (f) => (lies(f).match(/\n/g) || []).length;
