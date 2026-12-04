// ============================================================
//  M10-A16 (04.12) intégration 6 — DÉCISION M10 14 : la Höchstlast de T7 (clé zwilling:funktion_regler_1204) entre dans
//  « Was wäre » komplett (T9) comme `kapazitaet` de mehrKomplett / ausfallKomplett / ereignisKomplett.
//  Mini-rendu sans DOM (mod-1111). DONNÉES INVENTÉES (ids d'Abläufe du câblage réel), aucun nom de personne, aucune donnée de paie.
//   ① T7 AUS (T9 AN) : AUCUNE lecture de netz_funktion_last_lesen, résultats = ceux d'hier (aucune file)
//   ② T7 AN : UNE lecture au premier « Durchspielen » (gardée), la limite enregistrée fait la file — le texte de « Mehr Arbeit »
//      est celui de mehrKomplett({ …, kapazitaet }) ; les 4 scénarios calculent ; 0 écriture
//   ③ T7 AN, Höchstlast illisible ou vide : aucune file (= hier), relue au clic suivant si illisible
//   ④ le source porte les lignes marquées « décision 14 » (import, prop, lecture, passage) — et rien d'autre ne lit la Höchstlast
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", p, p.children) };
});
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzCockpit from "../components/NetzCockpit.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { WAS_WAERE_KOMPLETT_SCHALTER, mehrKomplett, komplettDraehte } from "../wasWaereKomplett.js";
import { FUNKTION_REGLER_SCHALTER, _bancFunktionReglerClientSetzen } from "../zwillingFunktionRegler.js";
import { LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";

const F = [{ id: "verwaltung", name: "Verwaltung" }, { id: "einsatzleitung", name: "Einsatzleitung" }, { id: "qm", name: "QM" }, { id: "sicherung", name: "Sicherung" }];
const M = [
  { id: "neue_baustelle", name: "Neue Baustelle", schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Angebot", frist_werktage: 2 },
    { nr: 2, funktion_id: "einsatzleitung", titel: "Sicherungspläne erstellen", frist_werktage: 3 }, { nr: 3, funktion_id: "verwaltung", titel: "Rechnung", frist_werktage: 2 }] },
  { id: "sicherungsplan", name: "Sicherungsplan", schritte: [{ nr: 1, funktion_id: "sicherung", titel: "Plan zeichnen", frist_werktage: 4 },
    { nr: 2, funktion_id: "einsatzleitung", titel: "Plan prüfen", frist_werktage: 1 }] },
  { id: "mietmaterial", name: "Mietmaterial", schritte: [{ nr: 1, funktion_id: "qm", titel: "Bestellen", frist_werktage: 2 }] },
];
const haupt = (fid) => ({ funktion_id: fid, art: "haupt", gueltig_ab: "2026-01-01" });
const ZU = [haupt("verwaltung"), haupt("einsatzleitung"), haupt("qm"), haupt("sicherung")];
const KARTE_T9 = { ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:was_waere_1203": "an", [WAS_WAERE_KOMPLETT_SCHALTER]: "an" };
const KARTE_T7 = { ...KARTE_T9, [FUNKTION_REGLER_SCHALTER]: "an" };
const AN = { netz: true, leitung: true, steuerung: true, echt: true, wasWaere: true };
const START = { vorschlaege: [], leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN };
const LAST = { max_wert: 50, last: [{ funktion: "einsatzleitung", wert: 1, version: 1 }], liste: [] };
const knopf = (r, attr, wert) => r.finde((k) => k.tag === "button" && k.props[attr] === wert)[0];
const ergebnis = (r) => r.finde((k) => k.props && k.props["data-wasw-ergebnis"] !== undefined);

let rufe; let lastRufe; let lastAntwort;
beforeEach(() => {
  zuruecksetzen(); rufe = []; lastRufe = []; lastAntwort = { data: LAST, error: null };
  globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem: vi.fn() } };
  _bancNetzClientSetzen({ rpc: async (n, a) => { rufe.push([n, a]); return { data: {}, error: null }; } });
  _bancFunktionReglerClientSetzen({ rpc: async (n, a) => { lastRufe.push([n, a]); return typeof lastAntwort === "function" ? lastAntwort() : lastAntwort; } });
});
afterEach(() => { abbauen(); _bancNetzClientSetzen(null); _bancFunktionReglerClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

const el = () => createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: [], zuordnungen: ZU, an: AN, jetzt: JETZT, start: START,
  ich: { drole: "chefin" }, steuerungRepo: { verlauf: vi.fn(async () => ({ stand: "x", vorgaenge: [] })) } });
/** Rend « Mehr Arbeit » (défauts de l'écran : 1er Ablauf, 5 départs) ; rend le texte du résultat. */
async function mehrText(karte, mal = 1) {
  schalterLeserSetzen(() => karte);
  const e = el();
  zeichnen(e); await ruhe(); let r = zeichnen(e);
  knopf(r, "data-wasw-szenario", "mehr").props.onClick(); r = zeichnen(e);
  let text = null;
  for (let i = 0; i < mal; i += 1) {
    knopf(r, "data-wasw-geste", "rechnen").props.onClick(); r = zeichnen(e); await ruhe(); await ruhe(); r = zeichnen(e);
    const x = ergebnis(r); expect(x.length).toBe(1);
    text = r.text(x[0]);   // le résultat seul (la carte T7, montée sous sa clé, n'y entre pas)
  }
  return { text, r, e };
}

describe("décision 14 — kapazitaet de T7 dans « Was wäre » komplett", () => {
  it("① T7 AUS : aucune lecture de la Höchstlast ; ② T7 AN : UNE lecture, la file change le résultat (= mehrKomplett avec kapazitaet)", async () => {
    const aus = await mehrText(KARTE_T9, 2);
    expect(lastRufe).toEqual([]);
    abbauen(); zuruecksetzen();
    const an = await mehrText(KARTE_T7, 2);
    expect(lastRufe).toEqual([["netz_funktion_last_lesen", {}]]);   // lue une fois, gardée
    expect(an.text).not.toBe(aus.text);
    // le calcul de référence (heute du Cockpit = jour de Berlin de JETZT, 2026-12-02) : la file recule la fin, et l'écran la dit
    const a = { modelle: M, funktionen: F, laufend: [], draehte: komplettDraehte(), ablaufId: "neue_baustelle", anzahl: 5, zuordnungen: ZU, heute: "2026-12-02" };
    const h = mehrKomplett(a);
    const k = mehrKomplett({ ...a, kapazitaet: { einsatzleitung: 1 } });
    expect(k.ende > h.ende).toBe(true);
    const tag = (d) => `${d.slice(8, 10)}.${d.slice(5, 7)}.`;
    expect(an.text).toContain(tag(k.ende));
    expect(aus.text).toContain(tag(h.ende));
    expect(aus.text).not.toContain(tag(k.ende));
    expect(rufe.filter(([n]) => /schreib|anwenden|zurueck|setzen/.test(n))).toEqual([]);   // 0 écriture
  });

  it("③ T7 AN, Höchstlast illisible : aucune file (= T7 AUS), relue au clic suivant ; vide : aucune file", async () => {
    const aus = await mehrText(KARTE_T9, 1);
    abbauen(); zuruecksetzen();
    lastAntwort = { data: null, error: { message: "x", code: "42501" } };
    const kaputt = await mehrText(KARTE_T7, 2);
    expect(kaputt.text).toBe(aus.text);
    expect(lastRufe.length).toBe(2);   // illisible : jamais gardée
    abbauen(); zuruecksetzen(); lastRufe = [];
    lastAntwort = { data: { max_wert: 50, last: [], liste: [] }, error: null };
    const leer = await mehrText(KARTE_T7, 1);
    expect(leer.text).toBe(aus.text);
    expect(lastRufe.length).toBe(1);
  });

  it("④ le source : lignes marquées « décision 14 » ; la Höchstlast n'est lue que sous funktionReglerHier", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/NetzCockpit.jsx"), "utf8");
    const z = src.split("\n").filter((l) => /décision (M10 )?14/.test(l));
    expect(z.length).toBe(7);
    expect(src).toMatch(/funktionReglerHier\(an, ich && ich\.drole\) \? \{ lastRepo: funktionLastRepository \} : \{\}/);
    expect(src.match(/lastRepo\.lesen\(\)/g).length).toBe(1);
    expect(src.match(/gemeinsam\.kapazitaet = kap/g).length).toBe(1);
  });
});
