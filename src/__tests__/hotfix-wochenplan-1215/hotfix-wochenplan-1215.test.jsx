// ============================================================
//  REPRISE (15.12.2026) — HOTFIX-WOCHENPLAN : deux clés client, livrées AUS. Capture téléphone du Wochenplan KW 51 :
//  « le css est affreux même sur le desktop » ; « l'info est essentielle, mais on ne doit pas trop souffrir pour arriver
//  au planning » (propriétaire).
//   hotfix:wochenplan_karten_1215 — les cartes du Zwilling au-dessus du Wochenplan en UNE carte calme ;
//   hotfix:rund_um_die_uhr_1215  — la couverture 24 Std. : équipes parallèles ≠ Überlappung ; UN résumé replié.
//   ① les clés : seul « an » allume ;
//   ② AUS : PlanZwilling rendu À L'OCTET comme à 8483d8f83e (copie temporaire, effacée ensuite), 5 mondes × 4 valeurs
//      éteintes × 2 cartes ; tagesDeckung (ce qu'App.jsx appelle) = celle d'aujourd'hui, 4 000 jours tirés au sort ;
//      App.jsx sans ses 3 compléments = 8483d8f83e à l'octet, 22520 lignes ; la branche AUS de chaque ligne complétée
//      est la ligne d'aujourd'hui ;
//   ③ la règle (forme Mühlberg : rund um die Uhr MO–SO ; forme Kaiserlei : équipes parallèles en journée) :
//      un cas parallèle → aucun constat ; un vrai chevauchement → un constat ; un trou → un constat ; nombres avant/après ;
//   ④ AN (karten) : UNE carte, les lignes d'aujourd'hui dedans, rien perdu (AN moins l'habit = AUS) ;
//   ⑤ AN (rund) : UN résumé replié, le même nombre partout, le détail par jour ;
//   ⑥ règles du dépôt : lignes épinglées, paie intouchée, interface (rem, 1px, pas de #000, pas de « h »), fiches.
//  DONNÉES INVENTÉES (« (erfunden) »).
// ============================================================
import { describe, it, expect, vi, afterEach, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { ohneWochenplan1215, RUECKBAU_APP } from "./rueckbau.js";
import { istPaieName, geaendertSeit, skriptLauf } from "../_c3-paie/bancGarde.js";   // C3 K-BANCS-ATTRAPE 19.12 : paie par le NOM, scripts interdits = NON PROUVÉ

vi.setConfig({ testTimeout: 180000 });
const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../..");
const lies = (f) => fs.readFileSync(path.join(WURZEL, f), "utf8");
const KS = "hotfix:wochenplan_karten_1215";
const RS = "hotfix:rund_um_die_uhr_1215";
const BASIS_SHA = "8483d8f83e";
const basis = (f) => execFileSync("git", ["show", `${BASIS_SHA}:${f}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
// la carte de prod la plus récente du dépôt (gewohnheit-ruhig-1215 : einsatz_ruhig AN) ; « VOLL » : + gewohnheit_ruhig et
// uhrzeit_lesen AN (les 4 lignes de la capture : Abdeckung, Uhrzeit fehlt, Ablauf, Gewohnheit)
const PROD = JSON.parse(lies("src/__tests__/gewohnheit-ruhig-1215/fixtures/carte-prod-d1215.json"));
const VOLL = { ...PROD, "hotfix:gewohnheit_ruhig_1215": "an", "hotfix:uhrzeit_lesen_1215": "an" };
const KARTEN = { prod: PROD, voll: VOLL };
const AUS_WERTE = [undefined, "aus", "AN", ""];
const mit = (k, extra) => { const x = { ...k }; for (const [s, v] of Object.entries(extra)) if (v !== undefined) x[s] = v; return x; };

async function lade(k) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (x) => (ls.has(x) ? ls.get(x) : null), setItem: (x, v) => ls.set(x, String(v)), removeItem: (x) => ls.delete(x), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const KOPIEN = [];
function basisKopie(rel) {
  const ext = path.extname(rel);
  const ziel = path.join(WURZEL, path.dirname(rel), `.basis-wp1215-${process.pid}-${path.basename(rel, ext)}${ext}`);
  fs.writeFileSync(ziel, basis(rel));
  KOPIEN.push(ziel);
  return ziel;
}
afterAll(() => { for (const f of KOPIEN) try { fs.unlinkSync(f); } catch { /* déjà effacée */ } });
const VZ = "src/modules/zwillingRegler/verhalten";

// ---- les mondes (inventés ; repris du banc einsatz-ruhig-1215) -------------------------------------------
const plusTag = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const tagVon = (mo) => { const so = plusTag(mo, 6); return `${mo.slice(8, 10)}.${mo.slice(5, 7)}-${so.slice(8, 10)}.${so.slice(5, 7)}.${so.slice(2, 4)}`; };
const woche = (mo, schichten) => ({ tag: tagVon(mo), monday: mo, blocks: schichten.map(([d, bst, wer]) => ({
  titles: Array.from({ length: 7 }, (_, i) => (i === d ? bst : "")),
  days: Array.from({ length: 7 }, (_, i) => ({ status: i === d ? "Erfolgreich" : "", uhrzeit: i === d ? "07:00-15:00" : "" })),
  pers: wer.map(([n, id]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { funktion: "100 SiPo", gemeldet: n, abgerechnet: "", maId: id || "" } : {})) })),
})) });
const KW51 = woche("2026-12-14", [[0, "Baustelle Nord (erfunden)", [["Anna Beispiel", "m1"]]]]);
const KW52 = woche("2026-12-21", [[0, "Baustelle Nord (erfunden)", [["Anna Beispiel", "m1"]]], [2, "Baustelle Süd (erfunden)", [["", ""]]]]);
const KW52_FERTIG = woche("2026-12-21", [[0, "Baustelle Nord (erfunden)", [["Anna Beispiel", "m1"]]]]);
const personen = (n) => Array.from({ length: n }, (_, i) => ({ k: `p${i + 1}`, name: `Person ${String(i + 1).padStart(2, "0")} (erfunden)`, maId: `p${i + 1}`, tage: ["2026-12-14"] }));
// la capture de la propriétaire : KW 51, 156 Schichttage, 104 verfügbar, 478 offen (439 + 60 : 21 se recouvrent), 89 sans réponse
const KAPTUR = { stand: "gemessen", fehlend: [], wochen: [{ kw: 51, isoJahr: 2026, bedarf: 156, kapazitaet: 104, defizit: 52, defizitSicher: 0, unsicher: 478, funktionen: [], funktionenSicher: [], nachGrund: {}, unsicherGrund: { verfuegbarkeit_nicht_erklaert: 439, schein_offen: 60 }, ohneRueckmeldung: personen(89) }] };
const LUECKE = { stand: "gemessen", fehlend: [], wochen: [{ kw: 51, isoJahr: 2026, bedarf: 40, kapazitaet: 20, defizit: 20, defizitSicher: 12, unsicher: 8, funktionen: [], funktionenSicher: [{ funktion: "SI", code: "100 SiPo", defizit: 12 }], nachGrund: { abwesend: 3 }, unsicherGrund: { verfuegbarkeit_nicht_erklaert: 8, schein_offen: 2 }, ohneRueckmeldung: personen(4) }] };
const GUT = { stand: "gemessen", fehlend: [], wochen: [{ kw: 51, isoJahr: 2026, bedarf: 20, kapazitaet: 30, defizit: 0, defizitSicher: 0, unsicher: 0, funktionen: [], funktionenSicher: [], nachGrund: {}, unsicherGrund: {} }] };
const ID52 = `${KW52_FERTIG.tag}_0_0_0`;
const WELTEN = {
  kaptur: { weeks: [KW51], week: KW51, abdeckung: KAPTUR, heute: "2026-12-15", jetzt: "2026-12-15T13:30:00Z", waState: {}, statusMap: new Map(), fristen: null },
  luecke: { weeks: [KW51, KW52], week: KW51, abdeckung: LUECKE, heute: "2026-12-15", jetzt: "2026-12-15T13:30:00Z", waState: {}, statusMap: new Map(), fristen: null },
  gut: { weeks: [KW51, KW52_FERTIG], week: KW51, abdeckung: GUT, heute: "2026-12-15", jetzt: "2026-12-15T13:30:00Z", waState: { [`${KW52_FERTIG.tag}_anna beispiel`]: "2026-12-15T08:00:00Z" }, statusMap: new Map([[ID52, { st: "bestaetigt" }]]), fristen: null },
  verspaetet: { weeks: [KW51, KW52_FERTIG], week: KW51, abdeckung: GUT, heute: "2026-12-16", jetzt: "2026-12-17T12:00:00Z", waState: { [`${KW52_FERTIG.tag}_anna beispiel`]: "2026-12-15T08:00:00Z" }, statusMap: new Map([[ID52, { st: "offen" }]]), fristen: null },
  ungelesen: { weeks: null, week: null, abdeckung: { stand: "nicht_gemessen", wochen: [] }, heute: "2026-12-15", jetzt: "2026-12-15T13:30:00Z", waState: null, statusMap: null, fristen: null },
};
// une Schicht sans fin d'heure (la ligne « Uhrzeit fehlt ») et une semaine d'habitude
WELTEN.uhrzeit = { ...WELTEN.luecke, weeks: [KW51, { ...KW52, blocks: KW52.blocks.map((b, i) => (i === 0 ? { ...b, days: b.days.map((d, j) => (j === 0 ? { ...d, uhrzeit: "07:00" } : d)) } : b)) }] };
const waehlen = () => {};

async function planHtml(appPfad, welt) {
  const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
  const { PlanZwilling } = await import(/* @vite-ignore */ appPfad);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return r(h(QueryClientProvider, { client: qc }, h(PlanZwilling, { ...WELTEN[welt], heute: WELTEN[welt].heute, waehlen }))).replace(/ id="[^"]*"| aria-controls="[^"]*"/g, "");
}

// ---- la couverture 24 Std. : deux Baustellen inventées --------------------------------------------------------
const tageMit = (uhr, aktiv) => Array.from({ length: 7 }, (_, d) => (aktiv.includes(d) ? { uhrzeit: typeof uhr === "function" ? uhr(d) : uhr, kunde: "Kunde Muster (erfunden)", status: "Geplant" } : {}));
const kasten = (zeile, titel, spur, uhr, aktiv = [0, 1, 2, 3, 4, 5, 6]) => ({ zeile, spur, titles: Array(7).fill(titel), days: tageMit(uhr, aktiv), pers: [] });
const MO_SO = [0, 1, 2, 3, 4, 5, 6], MO_FR = [0, 1, 2, 3, 4];
// forme « Mühlberg » : MO–SO durchgehend, rund um die Uhr ; deux (en semaine trois) équipes Tag 07–18 en parallèle ;
// la Nacht finit à 06:30 en semaine, commence à 19:00 le week-end : de vrais trous.
const BERG = "zl-berg-0001", BT = "Baustelle Bergfeld (erfunden)";
const MUEHL = { blocks: [
  kasten(BERG, BT, "T", "07:00-18:00", MO_SO), kasten(BERG, BT, "T", "07:00-18:00", MO_SO), kasten(BERG, BT, "T", "07:00-18:00", MO_FR),
  kasten(BERG, BT, "N", (d) => (d < 5 ? "18:00-06:30" : "19:00-07:00"), MO_SO),
] };
// forme « Kaiserlei » : Früh en deux équipes parallèles, Spät, Nacht ; le jeudi la Spät commence à 13:30 (vrai chevauchement).
const HAFEN = "zl-hafen-0001", HT = "Baustelle Hafenkante (erfunden)";
const KAISER = { blocks: [
  kasten(HAFEN, HT, "F", "06:00-14:00", MO_FR), kasten(HAFEN, HT, "F", "06:00-14:00", MO_FR),
  kasten(HAFEN, HT, "S", (d) => (d === 3 ? "13:30-22:00" : "14:00-22:00"), MO_FR), kasten(HAFEN, HT, "N", "22:00-06:00", MO_FR),
] };
// la condition et l'expression d'App.jsx, lues dans la source (comme le banc hotfix-1121)
const APP = lies("src/legacy/App.jsx");
const DECKUNG = /const deckung=(.+?)\?\[0,1,2,3,4,5,6\]\.map\(d=>\(\{d,befund:tagesDeckung\(week,L\.kaesten,d\)\}\)\)\.filter\(x=>x\.befund\.length\):\[\];/.exec(APP);
async function deckungApp(week) {
  const { zeilenBilden } = await import("../../lib/schichtSpuren.js");
  const { tagesDeckung } = await import("../../lib/hotfixRundUmDieUhr1215.js");   // ce qu'App.jsx importe (l.10)
  const L = zeilenBilden(week)[0];
  const an = new Function("L", `return !!(${DECKUNG[1]});`)({ ...L, kaesten: L.kaesten });
  return an ? [0, 1, 2, 3, 4, 5, 6].map((d) => ({ d, befund: tagesDeckung(week, L.kaesten, d) })).filter((x) => x.befund.length) : [];
}
const anzahl = (deckung) => deckung.reduce((n, x) => n + x.befund.length, 0);
const zeilen = (deckung) => deckung.flatMap((x) => x.befund.map((f) => `${["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"][x.d]} ${f.art} ${f.von}–${f.bis}`));

// ------------------------------------------------------------------------------------------------
describe("① les clés", () => {
  it("seul « an » allume, chacune pour soi ; la prod ne les connaît pas", async () => {
    for (const v of AUS_WERTE) {
      await lade(mit(PROD, { [KS]: v, [RS]: v }));
      expect((await import("../../lib/hotfixWochenplanKarten1215.js")).wochenplanKartenAn(), String(v)).toBe(false);
      expect((await import("../../lib/hotfixRundUmDieUhr1215.js")).rundUmDieUhrAn(), String(v)).toBe(false);
    }
    await lade(mit(PROD, { [KS]: "an" }));
    expect((await import("../../lib/hotfixWochenplanKarten1215.js")).wochenplanKartenAn()).toBe(true);
    expect((await import("../../lib/hotfixRundUmDieUhr1215.js")).rundUmDieUhrAn()).toBe(false);
    await lade(mit(PROD, { [RS]: "an" }));
    expect((await import("../../lib/hotfixWochenplanKarten1215.js")).wochenplanKartenAn()).toBe(false);
    expect((await import("../../lib/hotfixRundUmDieUhr1215.js")).rundUmDieUhrAn()).toBe(true);
    expect(PROD[KS]).toBeUndefined(); expect(PROD[RS]).toBeUndefined();
  });
});

describe("② AUS = 8483d8f83e, à l'octet", () => {
  it("PlanZwilling (6 mondes, 2 cartes, 4 valeurs éteintes) contre AppZwilling.jsx de la base", async () => {
    const alt = basisKopie(`${VZ}/AppZwilling.jsx`);
    const neu = path.join(WURZEL, `${VZ}/AppZwilling.jsx`);
    let n = 0;
    for (const [kn, k] of Object.entries(KARTEN)) for (const v of AUS_WERTE) for (const welt of Object.keys(WELTEN)) {
      await lade(mit(k, { [KS]: v, [RS]: "an" })); const a = await planHtml(alt, welt);
      await lade(mit(k, { [KS]: v, [RS]: "an" })); const b = await planHtml(neu, welt);
      expect(a.length, welt).toBeGreaterThan(200);
      expect(b, `${kn} · ${String(v)} · ${welt}`).toBe(a); n++;
    }
    expect(n).toBe(48);
  });

  it("tagesDeckung (l'import d'App.jsx) = celle d'aujourd'hui, 4 000 jours tirés au sort, pour chaque valeur éteinte", async () => {
    let s = 7; const zufall = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
    const uhr = () => { const a = Math.floor(zufall() * 48) * 30, b = Math.floor(zufall() * 48) * 30; const f = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; return zufall() < 0.05 ? "" : `${f(a)}-${f(b)}`; };
    const faelle = Array.from({ length: 4000 }, () => {
      const n = 1 + Math.floor(zufall() * 5);
      const spuren = Array.from({ length: n }, () => ["F", "S", "N", "T", ""][Math.floor(zufall() * 5)]);
      const week = { blocks: spuren.map((sp) => ({ zeile: "z", spur: sp, days: [{ uhrzeit: uhr() }] })) };
      return { week, kaesten: spuren.map((spur, bi) => ({ bi, spur })) };
    });
    const { tagesDeckung: heute } = await import("../../lib/schichtSpuren.js");
    const erwartet = faelle.map((f) => heute(f.week, f.kaesten, 0));
    expect(erwartet.filter((x) => x.length).length, "le tirage doit produire des constats").toBeGreaterThan(1000);
    for (const v of AUS_WERTE) {
      await lade(mit(PROD, { [RS]: v, [KS]: "an" }));
      const { tagesDeckung } = await import("../../lib/hotfixRundUmDieUhr1215.js");
      faelle.forEach((f, i) => expect(tagesDeckung(f.week, f.kaesten, 0), `${String(v)} #${i}`).toEqual(erwartet[i]));
    }
    // schichtSpuren.js : seulement deux mots « export » (la même lecture de l'heure), aucune ligne ajoutée
    const sAlt = basis("src/lib/schichtSpuren.js"), sNeu = lies("src/lib/schichtSpuren.js");
    expect(sNeu.split("\n").length).toBe(sAlt.split("\n").length);
    expect(sNeu.replace("export function intervall(uhrzeit) {   // exportée (hotfix:rund_um_die_uhr_1215 : la même lecture de l heure)", "function intervall(uhrzeit) {").replace("export const hm = (x) =>", "const hm = (x) =>")).toBe(sAlt);
  });

  it("App.jsx : 22520 lignes ; sans ses 3 compléments = la base à l'octet ; chaque branche AUS est la ligne d'aujourd'hui", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(ohneWochenplan1215("src/legacy/App.jsx", APP)).toBe(basis("src/legacy/App.jsx"));
    for (const [neu] of RUECKBAU_APP) expect(APP.split(neu).length, neu.slice(0, 60)).toBe(2);
    // l.10 : `tagesDeckung` vient du hotfix (AUS = celle d'aujourd'hui, banc ci-dessus) ; rien d'autre ne change d'origine
    expect(APP).toMatch(/import \{ tagesDeckung, rundUmDieUhrAn, zuLinieFrei \} from "\.\.\/lib\/hotfixRundUmDieUhr1215\.js";/);
    // zuLinie : AUS → `el.scrollIntoView({block:"start",behavior:"instant"})`, celle d'aujourd'hui
    expect(APP).toContain('if(el&&rundUmDieUhrAn())zuLinieFrei(el);else if(el)el.scrollIntoView({block:"start",behavior:"instant"});');
    // l'étiquette : AUS → l'expression d'aujourd'hui, inchangée jusqu'à sa fin
    const alt = basis("src/legacy/App.jsx"); const i = alt.indexOf("          {L.deckung.map(x=>x.befund.map((f,i)=>(");
    const block = alt.slice(i, alt.indexOf("</span>)))}", i) + "</span>)))}".length).replace("          {L.deckung.map(", "");
    expect(APP).toContain(`{rundUmDieUhrAn()?<RundDeckung1215 deckung={L.deckung} tage={DAYS_S} tt={tt}/>:L.deckung.map(${block.slice(0)}`);
    expect(DECKUNG, "la ligne `const deckung=` d'aujourd'hui est intacte").not.toBeNull();
  });
});

describe("③ la règle : équipes parallèles ≠ Überlappung ; vrai chevauchement et trou restent", () => {
  it("cas minimal : deux équipes parallèles → aucun constat ; un vrai chevauchement → un constat ; un trou → un constat", async () => {
    const { tagesDeckungParallel } = await import("../../lib/hotfixRundUmDieUhr1215.js");
    const w = (...k) => ({ blocks: k.map(([spur, u]) => ({ zeile: "z", spur, days: [{ uhrzeit: u }] })) });
    const K = (week) => week.blocks.map((b, bi) => ({ bi, spur: b.spur }));
    const par = w(["T", "07:00-19:00"], ["T", "07:00-19:00"], ["N", "19:00-07:00"]);
    expect(tagesDeckungParallel(par, K(par), 0)).toEqual([]);
    const gleich = w(["F", "06:00-14:00"], ["", "06:00-14:00"], ["S", "14:00-22:00"], ["N", "22:00-06:00"]);   // heures identiques, sans Spur
    expect(tagesDeckungParallel(gleich, K(gleich), 0)).toEqual([]);
    const echt = w(["F", "06:00-14:00"], ["S", "13:30-22:00"], ["N", "22:00-06:00"]);
    expect(tagesDeckungParallel(echt, K(echt), 0)).toEqual([{ art: "ueberlappung", von: "13:30", bis: "14:00", minuten: 30 }]);
    const nacht = w(["T", "07:00-19:00"], ["T", "07:00-19:00"], ["N", "19:00-08:00"]);   // la Nacht déborde sur le Tag du lendemain
    expect(tagesDeckungParallel(nacht, K(nacht), 0)).toEqual([{ art: "ueberlappung", von: "07:00", bis: "08:00", minuten: 60 }]);
    const loch = w(["T", "07:00-18:00"], ["T", "07:00-18:00"], ["N", "19:00-07:00"]);
    expect(tagesDeckungParallel(loch, K(loch), 0)).toEqual([{ art: "luecke", von: "18:00", bis: "19:00", minuten: 60 }]);
    const nN = w(["N", "22:00-06:00"], ["N", "22:00-06:00"]);   // deux Nacht seules : le trou de la journée reste
    expect(tagesDeckungParallel(nN, K(nN), 0)).toEqual([{ art: "luecke", von: "06:00", bis: "22:00", minuten: 960 }]);
    expect(tagesDeckungParallel(w(["T", "07:00-19:00"]), [{ bi: 0, spur: "T" }], 0)).toEqual([]);   // un seul Kasten : on ne juge pas
  });

  it("forme Mühlberg (MO–SO, rund um die Uhr) : 19 constats avant, 7 après — les 7 trous réels", async () => {
    await lade(mit(PROD, {})); const vor = await deckungApp(MUEHL);
    await lade(mit(PROD, { [RS]: "an" })); const nach = await deckungApp(MUEHL);
    expect(anzahl(vor)).toBe(19);
    expect(zeilen(vor).filter((z) => z.includes("ueberlappung 07:00–18:00")).length).toBe(12);
    expect(anzahl(nach)).toBe(7);
    expect(zeilen(nach)).toEqual(["Mo luecke 06:30–07:00", "Di luecke 06:30–07:00", "Mi luecke 06:30–07:00", "Do luecke 06:30–07:00", "Fr luecke 06:30–07:00", "Sa luecke 18:00–19:00", "So luecke 18:00–19:00"]);
  });

  it("forme Kaiserlei (Früh en deux équipes parallèles) : 6 constats avant, 1 après — le jeudi, Spät dès 13:30", async () => {
    await lade(mit(PROD, {})); const vor = await deckungApp(KAISER);
    await lade(mit(PROD, { [RS]: "an" })); const nach = await deckungApp(KAISER);
    expect(anzahl(vor)).toBe(6);
    expect(zeilen(vor).filter((z) => z.includes("ueberlappung 06:00–14:00")).length).toBe(5);
    expect(zeilen(nach)).toEqual(["Do ueberlappung 13:30–14:00"]);
  });
});

describe("④ AN (wochenplan_karten) : UNE carte, rien perdu", () => {
  const habit = (html) => html.replace(/<section class="zwk no-print" data-anker="zwilling\.plan-karten" data-karten1215="" aria-label="Zwilling · Wochenplan"><style>[\s\S]*?<\/style>/, "");
  it("6 mondes × 2 cartes : les lignes sont dans une seule carte ; AN moins l'habit = AUS (même texte, mêmes boutons, même détail)", async () => {
    const app = path.join(WURZEL, `${VZ}/AppZwilling.jsx`);
    let vier = 0;
    for (const [kn, k] of Object.entries(KARTEN)) for (const welt of Object.keys(WELTEN)) {
      await lade(mit(k, {})); const aus = await planHtml(app, welt);
      await lade(mit(k, { [KS]: "an" })); const an = await planHtml(app, welt);
      expect((an.match(/class="zwk /g) || []).length, welt).toBe(1);
      // tout ce que la carte contient est AVANT la fin de la carte ; aucune ligne zer hors de la carte
      const ende = (() => { const i = an.indexOf('class="zwk '); let t = 0; const re = /<\/?section\b/g; re.lastIndex = an.lastIndexOf("<section", i); let m; while ((m = re.exec(an))) { t += m[0] === "<section" ? 1 : -1; if (t === 0) return m.index; } return -1; })();
      expect(an.slice(ende).match(/class="zer /g), welt).toBeNull();
      // aucune Ausfall dans ces mondes : AN moins l'habit = AUS, à l'octet (l'habit = la section, sa <style> et sa fermeture)
      const ohne = habit(an); const j = ohne.lastIndexOf("</section>", ohne.length);
      expect(ohne.slice(0, j) + ohne.slice(j + "</section>".length), `${kn} · ${welt}`).toBe(aus);
      if (kn === "voll") vier = Math.max(vier, (an.match(/data-ruhig1215=""/g) || []).length);
    }
    expect(vier, "les 4 lignes de la capture (Abdeckung, Uhrzeit fehlt, Ablauf, Gewohnheit)").toBe(4);
  });

  it("l'habit : point et phrase sur la même ligne, poids normal, un bouton à droite, « Details » en lien, gestes seuls en flex-wrap", async () => {
    const { WOCHENPLAN_KARTEN_CSS: c } = await import("../../modules/zwillingRegler/verhalten/WochenplanKarten1215.jsx");
    expect(c).toMatch(/\.zwk \.zer-z\{display:grid;grid-template-columns:auto minmax\(0,1fr\) auto/);
    expect(c).toMatch(/\.zwk \.zer-satz[^{]*\{[^}]*font-weight:400/);
    expect(c).toMatch(/\.zwk \.zer-k\[data-leise\]\{[^}]*border:0;[^}]*background:transparent;[^}]*text-decoration:underline/);
    expect(c).toMatch(/\.zwk \.zer-gesten\{display:flex;flex-wrap:wrap/);
    expect(c.match(/flex-wrap:wrap/g)).toHaveLength(1);
    expect(c).toMatch(/@media\(max-width:40rem\)\{.*\.zwk \.zer-z:has\(\.zer-gesten>\.zer-k:not\(\[data-leise\]\)\)\{grid-template-columns:auto minmax\(0,1fr\)\}/);   // téléphone : le point reste avec la phrase ; les gestes d\'action dessous
    expect(c).not.toMatch(/zer-kontext\{display:none/);   // le contexte ne se tait plus au téléphone
    expect(c).toMatch(/\.zwk \.zer-kontext\{display:block/);   // le contexte reste (toute l'information)
    expect(c).toMatch(/\.zwk:not\(:has\(> :not\(style\)\)\)\{display:none\}/);
  });
});

describe("⑤ AN (rund_um_die_uhr) : UN résumé replié, le même nombre partout", () => {
  it("Mühlberg : « 7 Hinweise zur 24-Std.-Abdeckung », replié ; déplié, 7 jours ; title, aria-label, data-zahl : 7", async () => {
    await lade(mit(PROD, { [RS]: "an" }));
    const dk = await deckungApp(MUEHL);
    const R = (await import("../../modules/wochenplan/RundDeckung1215.jsx")).default;
    const html = r(h(R, { deckung: dk, tage: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"] }));
    expect(html).toMatch(/^<details class="wrd" data-anker="wochenplan\.deckung-24" data-zahl="7">/);
    expect(html).not.toMatch(/<details[^>]* open/);
    const summary = /<summary[^>]*>([\s\S]*?)<\/summary>/.exec(html)[1].replace(/<[^>]+>/g, "");
    expect(summary).toBe("⚠7 Hinweise zur 24-Std.-Abdeckung");
    const zahlen = [...html.matchAll(/(?:title|aria-label)="[^"]*?(\d+) Hinweise zur 24-Std\.-Abdeckung"/g)].map((m) => m[1]);
    expect(zahlen).toEqual(["7", "7"]);
    expect(html).toContain("7 Lücken an 7 Tagen.");
    expect((html.match(/<li>/g) || []).length).toBe(7);
    expect(html).toContain('<span class="wrd-tag">Mo</span><span class="wrd-was">Lücke 06:30–07:00</span>');
    // Kaiserlei : 1 Hinweis, singulier, et la ligne du jeudi
    const k = r(h(R, { deckung: await deckungApp(KAISER), tage: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"] }));
    expect(k).toContain(">1 Hinweis zur 24-Std.-Abdeckung<"); expect(k).toContain("1 Überlappung an 1 Tag.");
    expect(k).toContain('<span class="wrd-tag">Do</span><span class="wrd-was">Überlappung 13:30–14:00</span>');
    // rien à dire → rien rendu
    expect(r(h(R, { deckung: [], tage: [] }))).toBe("");
  });

  it("deckungZusammenfassung : le nombre = la somme des constats listés", async () => {
    const { deckungZusammenfassung: z } = await import("../../lib/hotfixRundUmDieUhr1215.js");
    expect(z([{ d: 0, befund: [{ art: "luecke" }, { art: "ueberlappung" }] }, { d: 2, befund: [{ art: "luecke" }] }, { d: 3, befund: [] }])).toEqual({ n: 3, luecken: 2, ueberlappungen: 1, tage: 2, text: "3 Hinweise zur 24-Std.-Abdeckung" });
    expect(z(null)).toEqual({ n: 0, luecken: 0, ueberlappungen: 0, tage: 0, text: "" });
  });

  it("zuLinieFrei : l'en-tête s'arrête sous la barre des jours qui colle", async () => {
    const { zuLinieFrei } = await import("../../lib/hotfixRundUmDieUhr1215.js");
    expect(() => zuLinieFrei(null)).not.toThrow();
    let gerollt = 0;
    const el = { scrollIntoView: () => {}, closest: () => ({ querySelectorAll: () => [leiste] }), getBoundingClientRect: () => ({ top: 0 }), parentElement: null };
    const leiste = { getBoundingClientRect: () => ({ top: 0, bottom: 64, height: 64 }) };
    vi.stubGlobal("getComputedStyle", (e) => (e === leiste ? { display: "flex", visibility: "visible", position: "sticky" } : { fontSize: "16px", overflowY: "visible" }));
    vi.stubGlobal("document", { documentElement: {}, body: {} });
    vi.stubGlobal("window", { scrollBy: (x, y) => { gerollt = y; } });
    zuLinieFrei(el);
    expect(gerollt).toBe(-(64 + 8));
  });
});

describe("⑥ règles du dépôt", () => {
  it("lignes épinglées ; paie, AssistentFrage, EinsatzRuhig1215 intouchés", () => {
    const EPINGLE = { "src/legacy/App.jsx": 22520, "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx": 236, "src/modules/dispoteam/komm/KommTeam.jsx": 1270,
      "src/modules/zwillingRegler/premium/BandPremium.jsx": 91, "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx": 195, [`${VZ}/ZwillingBefund.jsx`]: 131, [`${VZ}/AppZwilling.jsx`]: 202 };
    for (const [f, n] of Object.entries(EPINGLE)) expect(lies(f).split("\n").length - 1, f).toBe(n);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const geaendert = execFileSync("git", ["diff", "--name-only", BASIS_SHA, "--", "src"], { cwd: WURZEL }).toString().split("\n").filter(Boolean);
    for (const f of geaendert) expect(f, f).not.toMatch(/(^|\/)lohn[^/]*\.js$|src\/lib\/lohn|src\/modules\/lohn\/|AbwesenheitenView\.jsx|AssistentFrage\.jsx|EinsatzRuhig1215\.jsx|styles\.js$/);
    // AppZwilling : une seule ligne complétée (l.123, et l'import l.38), aucune ajoutée
    const a = basis(`${VZ}/AppZwilling.jsx`).split("\n"), b = lies(`${VZ}/AppZwilling.jsx`).split("\n");
    expect(b.length).toBe(a.length);
    expect(b.map((x, i) => (x === a[i] ? null : i + 1)).filter(Boolean)).toEqual([38, 123]);
    expect(b[122].endsWith(a[122].trim() + "   // hotfix:wochenplan_karten_1215 : AN, UNE carte calme (les Ausfälle dessous) ; AUS, la suite d aujourd hui")).toBe(true);
  });

  it("le neuf : aucun <select>, aucun champ date / time, aucun px hors 1px, aucun #000, aucun « h » pour les heures", () => {
    for (const f of ["src/lib/hotfixWochenplanKarten1215.js", "src/lib/hotfixRundUmDieUhr1215.js", `${VZ}/WochenplanKarten1215.jsx`, "src/modules/wochenplan/RundDeckung1215.jsx"]) {
      const t = lies(f);
      expect(t, f).not.toMatch(/<select|type=["'](date|time)/);
      expect(t.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+px/);
      expect(t, f).not.toMatch(/#000\b/);
      expect(t, f).not.toMatch(/\d\s?h\b(?!\w)/);
    }
  });

  it("fiches, index des fiches et manifeste à jour", () => {
    for (const k of [KS, RS]) {
      const f = `docs/schalter/${k.replace(/[:._]/g, "-")}.md`;
      expect(fs.existsSync(path.join(WURZEL, f)), f).toBe(true);
      expect(lies(f)).toMatch(/Rückweg/);
      expect(JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys[k], k).toBe(true);
    }
    skriptLauf("scripts/zwilling-fichen-index.mjs", ["--pruefen"], WURZEL);
    skriptLauf("scripts/messung-schalter-manifest.mjs", ["--pruefen"], WURZEL);
    skriptLauf("scripts/echtzeit-karte.mjs", ["--check"], WURZEL);
  });
});
