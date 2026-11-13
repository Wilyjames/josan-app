// ============================================================
//  BANC · JA4 — l'écran du plan demande à la porte ArbZG de T37 AVANT le
//  geste (PLAN-SMART-1112 §5.c), avec le même juge et le même texte.
//
//  FIN (plan) : une Schicht de plus de dix heures, ou sans onze heures de
//  repos, n'est pas écrite (0 écriture) ; l'exception passe par T37.
//  PROFILS : Einsatzleitung, PM, TL, Verwaltung, master (arrêtés à l'écran :
//  ils n'ont pas le droit `sonder.arbzg_ausnahme`, standard « chefin ») ;
//  GF (le droit : l'écran laisse la porte de T37 juger, exception posée ou refus).
//  INTERRUPTEURS : `josan.arbzg_tor` (« ein ») ET `planung:arbzg_streng` (« an »).
//
//  ROUGE AVANT : `src/modules/assistent/arbzgZelle.js` n'existait pas ;
//  l'écran écrivait la cellule sans rien demander. Le banc retombe alors sur
//  ce chemin d'avant (« on écrit ») et ses assertions de refus échouent.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { arbzgSchreibTor, arbzgAusnahmeVormerken, _arbzgAusnahmenLeeren, ARBZG_STRENG,
  ARBZG_SCHREIB_TEXT } from "../../../lib/arbzgSchreiben.js";
import { setJosanSchalterLeser, JOSAN_SCHALTER } from "../josanSchalter.js";

const modul = await import("../arbzgZelle.js").catch(() => null);
//  Le chemin d'avant : l'écran écrivait sans demander.
const zelle = modul ? modul.arbzgZelle : () => ({ erlaubt: true, grund: null, verstoesse: null });
const projektion = modul ? modul.wocheMitZelle : (w) => w;

const NAME = "Adel Muster";
const MI = 2; const DO = 3; const FR = 4;
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
/** Un Kasten : un horaire par jour ; `name` posé sur ces jours (ligne 0), puis une ligne vide. */
function kasten(stunden, name = "") {
  const b = emptyBlock();
  for (const [d, u] of Object.entries(stunden)) { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: u, kunde: "Musterbahn" }; }
  const zeile = (n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (stunden[d] && n ? { ...leer(), funktion: "100 SI", gemeldet: n } : leer())) });
  b.pers = name ? [zeile(name), zeile("")] : [zeile("")];
  return b;
}
/** Adel travaille jeudi 07–15 (bloc 0). Bloc 1 : mercredi 05–18 (plus de
 *  dix heures). Bloc 2 : vendredi 01–07 (dix heures de repos après jeudi
 *  15 h). Bloc 3 : mardi 07–15 (légal). Ligne vide : 0 dans les blocs 1 à 3. */
const WOCHE = () => ({ tag: "KW40", monday: new Date(2026, 8, 28).toISOString(), blocks: [
  kasten({ [DO]: "07:00-15:00" }, NAME),
  kasten({ [MI]: "05:00-18:00" }),
  kasten({ [FR]: "01:00-07:00" }),
  kasten({ 1: "07:00-15:00" }),
] });

let karte = {};
const t37 = (an) => (cle) => cle === ARBZG_STRENG && an;
beforeEach(() => { karte = { [JOSAN_SCHALTER.ARBZG_TOR]: "ein" }; setJosanSchalterLeser(() => karte); _arbzgAusnahmenLeeren(); });
afterEach(() => { setJosanSchalterLeser(null); _arbzgAusnahmenLeeren(); });

/** Le geste de l'écran (`setP`) : l'essai, puis l'écriture si permis. */
function geste({ bi, d, wert = NAME, feld = "gemeldet", drole = "einsatzleiter", streng = true, week = WOCHE() }) {
  let schreibungen = 0;
  const r = zelle({ week, bi, pi: 0, d, feld, wert, drole, schalter: t37(streng) });
  if (r.erlaubt) schreibungen += 1;
  return { ...r, schreibungen, week };
}
/** Ce que dirait la porte de T37 à l'écriture de cette même cellule. */
const porte = (week, bi, d, drole, wert = NAME) => arbzgSchreibTor({ alt: week, neu: projektion(week, bi, 0, d, "gemeldet", wert),
  akteur: { name: "Erika Muster", drole }, schalter: t37(true), protokoll: async () => {} });   // le juge du droit : hatRecht, comme l'écran

describe("JA4 · EIN : l'écran ne pose pas une Schicht que T37 refuserait", () => {
  for (const drole of ["einsatzleiter", "projektmanager", "teamleiter", "verwaltung", "master"]) {
    it(`${drole} : plus de dix heures → 0 écriture, le texte est celui de la porte T37`, async () => {
      const r = geste({ bi: 1, d: MI, drole });
      expect(r.schreibungen).toBe(0);
      expect(r.grund).toContain(ARBZG_SCHREIB_TEXT.verweigert);
      expect(r.grund).toBe(await porte(r.week, 1, MI, drole));
    });
  }
  it("moins de onze heures de repos → 0 écriture, règle « ruhe »", async () => {
    const r = geste({ bi: 2, d: FR });
    expect(r.schreibungen).toBe(0);
    expect(r.verstoesse.map((v) => v.regeln).flat()).toContain("ruhe");
    expect(r.grund).toBe(await porte(r.week, 2, FR, "einsatzleiter"));
  });
  it("une journée légale s'écrit (1 écriture), et T37 la laisse passer aussi", async () => {
    const r = geste({ bi: 3, d: 1 });
    expect(r.schreibungen).toBe(1);
    expect(await porte(r.week, 3, 1, "einsatzleiter")).toBeNull();
  });
  it("retirer un nom n'est jamais refusé", () => {
    expect(geste({ bi: 0, d: DO, wert: "" }).schreibungen).toBe(1);
  });
  it("la semaine de l'écran n'est pas touchée par l'essai", () => {
    const w = WOCHE(); const avant = JSON.stringify(w);
    geste({ bi: 1, d: MI, week: w });
    expect(JSON.stringify(w)).toBe(avant);
  });
});

describe("JA4 · l'exception reste celle de T37 (droit sonder.arbzg_ausnahme)", () => {
  for (const drole of ["chefin"]) {
    it(`${drole} : l'écran laisse passer, la porte T37 refuse sans exception posée`, async () => {
      const r = geste({ bi: 1, d: MI, drole });
      expect(r.schreibungen).toBe(1);
      expect(await porte(r.week, 1, MI, drole)).toContain(ARBZG_SCHREIB_TEXT.verweigert);
    });
    it(`${drole} : avec l'exception posée (motif, base légale), la porte T37 écrit`, async () => {
      const w = WOCHE();
      arbzgAusnahmeVormerken({ name: NAME, tag: MI, grund: "Gleisbruch, kein Ersatz erreichbar", rechtsgrundlage: "Notfall, außergewöhnlicher Fall" });
      expect(geste({ bi: 1, d: MI, drole, week: w }).schreibungen).toBe(1);
      expect(await porte(w, 1, MI, drole)).toBeNull();
    });
  }
});

describe("JA4 · une clé éteinte : l'écran se tait, au bit près comme avant", () => {
  it("josan.arbzg_tor AUS (T37 allumé) : la Schicht s'écrit à l'écran, sans rien juger", () => {
    expect(modul).not.toBeNull();
    karte = {};
    const r = geste({ bi: 1, d: MI });
    expect(r.schreibungen).toBe(1);
    expect(r.verstoesse).toBeNull();
  });
  it("planung:arbzg_streng AUS (josan allumé) : l'écran ne dit pas un refus que l'écriture ne ferait pas", () => {
    expect(modul).not.toBeNull();
    const r = geste({ bi: 1, d: MI, streng: false });
    expect(r.schreibungen).toBe(1);
    expect(r.verstoesse).toBeNull();
  });
  it("une autre valeur que « ein » vaut AUS", () => {
    expect(modul).not.toBeNull();
    karte = { [JOSAN_SCHALTER.ARBZG_TOR]: "an" };
    expect(geste({ bi: 1, d: MI }).schreibungen).toBe(1);
  });
});
