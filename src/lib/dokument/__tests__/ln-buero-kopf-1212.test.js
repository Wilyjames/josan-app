// ============================================================
//  12.12.2026 · ln:buero_kopf_1212 — LA TÊTE D'UN LN BÜRO (LN-Nr, Projekt-Nr sur chaque Blatt ; `anr` remplacé).
//  Constat prod (lecture seule) : les 4 LN Büro d'Offenbach (LNW-INFRAGO, lnNummer F/K/L/M-2026-0001) listaient
//  `anr`, `b<n>_lnNr`, `b<n>_projektNr` en « zu ergänzen » alors que la maison les connaît.
//   ① le cœur pur (lnBueroKopf1212.js) : AUS = mêmes objets ; AN = tête remplie, main gardée, rien d'autre ;
//   ② lnwVorbereiten : AUS à l'octet (empreinte prise sur la base m3/glocke-leicht-1210) ; AN = Projekt-Nr sur
//      chaque Blatt (plan, sinon projet), `anr` hors zuErgaenzen ; un LN non Büro inchangé ;
//   ③ la VRAIE porte dokumentAblage.nachfuehren : naissance AN (numéro + tête), LN existant né AUS → version
//      neuve au prochain « Nach Plan aktualisieren », puis stable ; correction à la main gardée ; AUS = hier ;
//   ④ heures / Sakra restent « zu ergänzen ».
//  Fixtures P-, aucun serveur. Fiche : docs/schalter/ln-buero-kopf-1212.md.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createHash } from "node:crypto";
import { PAUSE_DEF, setPausenregel } from "../../lohn.js";
import { LNW_INFRAGO, LNW_FWD, AUSFALL_NACH_STATUS, normKunde } from "../../kunden.js";
import { lnwVorbereiten } from "../../lnw.js";
import { lnProjektBueroSetzen } from "../../../modules/ln/projektBuero.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { bueroKopfFuellen, bueroKopfUebernehmen, bueroKopfAmDokument, istBueroLn, LN_BUERO_KOPF_SCHALTER, lnBueroKopfAn } from "../lnBueroKopf1212.js";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const NR = "F-2026-0001";
const PNR = "P-G0115130";
const P_BUERO = { id: "p-offenbach-g0115130", name: "P-Offenbach", pnr: PNR, anrs: [], baustellen: ["P-Offenbach Hbf"], ln_modus: "infrago_buero", ln_buchstabe: "F" };
const TAGE = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12"];   // 6 jours × (Sakra + ligne vide) = 12 lignes → 2 Blätter
const KOPF_PROD = { baustelle: "P-Offenbach Hbf" };   // comme en prod le 11.12 : ni A-Nr ni Projekt-Nr dans la tête du plan

function vorbereiten({ typ = LNW_INFRAGO, kopf = KOPF_PROD, projekte = [P_BUERO], pnrTage = "" } = {}) {
  const kunde = normKunde({ name: "P-Kunde", lnwTyp: typ, vorlageVersion: "erfunden", ausfallRegel: AUSFALL_NACH_STATUS });
  const es = TAGE.map((d) => ({ id: `S-${d}`, sid: `s1-${d}`, datum: d, name: "P-Sakra Muster", funktion: "150 SA", von: "", bis: "", status: "", ...(pnrTage ? { pnr: pnrTage } : {}) }));
  return lnwVorbereiten({ kunde, einsaetze: es, kopf, material: [], akte: "AKTE-2026-1212", projekte, heute: "2026-12-12" });
}
const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");
const felderNamen = (zu) => (zu || []).map((z) => z.feld);
const KOPF_RE = /^(anr|b\d+_lnNr|b\d+_projektNr)$/;
const wert = (f) => (f && typeof f === "object" ? f.wert : f);
const karte = (an) => schalterLeserSetzen(() => (an ? { [LN_BUERO_KOPF_SCHALTER]: "an" } : {}));

beforeEach(() => { setPausenregel(PAUSE_DEF()); lnProjektBueroSetzen(true); karte(false); });
afterEach(() => { lnProjektBueroSetzen(null); schalterLeserSetzen(null); vi.unstubAllGlobals(); });

describe("① le cœur pur", () => {
  const inhalt = () => ({
    felder: { b1_monat: { wert: "Dezember", schicht: "plan" }, b2_monat: { wert: "Dezember", schicht: "plan" } },
    tabellen: { blatt1: [], blatt2: [] },
    zuErgaenzen: [
      { feld: "anr", label: "A-Nr.", pflicht: false }, { feld: "b1_lnNr", pflicht: false }, { feld: "b1_projektNr", pflicht: false },
      { feld: "b2_lnNr", pflicht: false }, { feld: "b2_projektNr", pflicht: false },
      { feld: "von_S-2026-12-07", pflicht: true }, { feld: "sakra_2026-12-07", pflicht: false },
    ],
  });
  it("la clé : AUS par défaut, AN seulement si la carte dit « an »", () => {
    expect(lnBueroKopfAn()).toBe(false);
    karte(true); expect(lnBueroKopfAn()).toBe(true);
    schalterLeserSetzen(() => ({ [LN_BUERO_KOPF_SCHALTER]: "ein" })); expect(lnBueroKopfAn()).toBe(false);
  });
  it("AN : LN-Nr et Projekt-Nr sur chaque Blatt, `anr` remplacé ; heures et Sakra restent ; rien d'autre ne bouge", () => {
    const i = inhalt();
    const r = bueroKopfFuellen(i, { lnNummer: NR, pnr: PNR });
    expect(wert(r.felder.b1_lnNr)).toBe(NR); expect(wert(r.felder.b2_lnNr)).toBe(NR);
    expect(wert(r.felder.b1_projektNr)).toBe(PNR); expect(wert(r.felder.b2_projektNr)).toBe(PNR);
    expect(r.felder.b1_lnNr).toEqual({ wert: NR, schicht: "plan", herkunft: "lnNummer" });
    expect(r.felder.anr).toBeUndefined();   // jamais fabriqué : le vordruck InfraGO n'a pas de case A-Nr.
    expect(felderNamen(r.zuErgaenzen)).toEqual(["von_S-2026-12-07", "sakra_2026-12-07"]);
    expect(r.felder.b1_monat).toBe(i.felder.b1_monat);
    expect(i.felder.b1_lnNr).toBeUndefined();   // l'entrée n'est pas mutée
  });
  it("un numéro mal formé ne s'écrit pas ; sans Projekt-Nr, `anr` reste à compléter", () => {
    const r = bueroKopfFuellen(inhalt(), { lnNummer: "F-26-1", pnr: "" });
    expect(r.felder.b1_lnNr).toBeUndefined();
    expect(felderNamen(r.zuErgaenzen)).toContain("anr");
    expect(felderNamen(r.zuErgaenzen)).toContain("b1_lnNr");
  });
  it("jamais par-dessus une valeur ; une correction à la main de la version d'avant est reprise", () => {
    const i = inhalt();
    i.felder.b2_projektNr = { wert: "P-PLAN-2", schicht: "plan" };
    const vorher = { b1_projektNr: { wert: "HAND-1", schicht: "befund", herkunft: "ln-manager", am: "2026-12-11T10:00:00Z" },
      b2_lnNr: { wert: "F-2026-0099", schicht: "befund", herkunft: "ln-manager" }, b1_monat: { wert: "HAND-MONAT", schicht: "befund", herkunft: "ln-manager" } };
    const r = bueroKopfFuellen(i, { lnNummer: NR, pnr: PNR, vorher });
    expect(r.felder.b1_projektNr).toEqual(vorher.b1_projektNr);
    expect(wert(r.felder.b2_lnNr)).toBe("F-2026-0099");
    expect(wert(r.felder.b2_projektNr)).toBe("P-PLAN-2");
    expect(wert(r.felder.b1_monat)).toBe("Dezember");   // hors de la tête de cette clé : la règle d'hier
  });
  it("AUS, LN non Büro, autre vorlage : les MÊMES objets", () => {
    const i = inhalt();
    const buero = { vorlage: "LNW-INFRAGO", lnProjekt: "p", lnNummer: NR };
    for (const [dok, an] of [[buero, false], [{ vorlage: "LNW-INFRAGO", lnNummer: NR }, true], [{ vorlage: "LNW-FWD", lnProjekt: "p", lnNummer: NR }, true]]) {
      const r = bueroKopfUebernehmen(dok, i, { an });
      expect(r.felder).toBe(i.felder); expect(r.zuErgaenzen).toBe(i.zuErgaenzen);
      const d = { ...dok, felder: i.felder, zuErgaenzen: i.zuErgaenzen };
      expect(bueroKopfAmDokument(d, { an })).toEqual({ ...dok, felder: i.felder, zuErgaenzen: i.zuErgaenzen });
    }
    expect(istBueroLn({ vorlage: "LNW-INFRAGO", variante: "infrago_buero" })).toBe(true);
  });
});

describe("② lnwVorbereiten", () => {
  it("AUS : à l'octet de la base (empreintes prises sur m3/glocke-leicht-1210, UTC et Berlin)", () => {
    const buero = vorbereiten();
    const nichtBuero = vorbereiten({ projekte: [] });
    const fwd = vorbereiten({ typ: LNW_FWD, projekte: [] });
    expect(buero.vorbereitungen[0].blaetter).toBe(2);
    expect(md5(buero.vorbereitungen.map((v) => v.entwurf))).toBe("6fab5d0f0a30513459d03cdfdb488d0c");
    expect(md5(nichtBuero.vorbereitungen.map((v) => v.entwurf))).toBe("18d39693e965de12ceb1377d39593a2e");
    expect(md5(fwd.vorbereitungen.map((v) => v.entwurf))).toBe("97ca72d0030755e6136f7363345fce70");
    const zu = felderNamen(buero.vorbereitungen[0].entwurf.zuErgaenzen);
    for (const f of ["anr", "b1_lnNr", "b1_projektNr", "b2_lnNr", "b2_projektNr"]) expect(zu).toContain(f);
  });
  it("AN, LN Büro : Projekt-Nr du projet sur les 2 Blätter, `anr` et b<n>_projektNr hors zuErgaenzen (b<n>_lnNr attend le numéro)", () => {
    karte(true);
    const e = vorbereiten().vorbereitungen[0].entwurf;
    expect(e.lnProjekt).toBe(P_BUERO.id);
    expect(e.felder.b1_projektNr).toEqual({ wert: PNR, schicht: "plan", herkunft: "projekt" });
    expect(wert(e.felder.b2_projektNr)).toBe(PNR);
    const zu = felderNamen(e.zuErgaenzen);
    expect(zu.filter((f) => KOPF_RE.test(f))).toEqual(["b1_lnNr", "b2_lnNr"]);
    expect(zu.some((f) => /^(zeit|von|bis|sakra)/.test(f))).toBe(true);   // ④ les heures / la Sakra restent
  });
  it("AN : la Projekt-Nr des jours du plan (dispo:g_projektnr_1211) passe avant celle du projet", () => {
    karte(true);
    const e = vorbereiten({ pnrTage: PNR, projekte: [{ ...P_BUERO, pnr: PNR }] }).vorbereitungen[0].entwurf;
    expect(wert(e.felder.b1_projektNr)).toBe(PNR);
    const e2 = vorbereiten({ kopf: { ...KOPF_PROD, pnr: "P-PLANKOPF" } }).vorbereitungen[0].entwurf;
    expect(wert(e2.felder.b1_projektNr)).toBe("P-PLANKOPF");
  });
  it("AN, LN non Büro (InfraGO sans projet, FWD) : identique à AUS", () => {
    const a = [md5(vorbereiten({ projekte: [] }).vorbereitungen), md5(vorbereiten({ typ: LNW_FWD, projekte: [] }).vorbereitungen)];
    karte(true);
    expect([md5(vorbereiten({ projekte: [] }).vorbereitungen), md5(vorbereiten({ typ: LNW_FWD, projekte: [] }).vorbereitungen)]).toEqual(a);
  });
});

describe("③ la porte nachfuehren", () => {
  const frisch = async (an) => {
    const tisch = new Map();
    vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
    vi.stubGlobal("window", { addEventListener: () => {}, atob: (x) => globalThis.atob(x), btoa: (x) => globalThis.btoa(x),
      storage: {
        async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
        async set(key, value) { const r = tisch.get(key); const v = (r ? r.version : 0) + 1; tisch.set(key, { value, version: v }); return { version: v }; },
        subscribe() { return () => {}; },
      } });
    vi.resetModules();
    const m = await import("../ablage.js");
    const sk = await import("../../schalterKarte.js");   // APRÈS ablage : backendFlag pose son lecteur au chargement
    let schalter = !!an;
    sk.schalterLeserSetzen(() => (schalter ? { [LN_BUERO_KOPF_SCHALTER]: "an" } : {}));
    return { ablage: m.dokumentAblage, unveraendert: m.nachfuehrenUnveraendert, setzen: (x) => { schalter = !!x; } };
  };
  const auftrag = (e, extra = {}) => ({ ...e, baustellen: ["P-Offenbach Hbf"], von: "P-LN", grund: "Nach Plan aktualisieren", ...extra });

  it("AN : le LN Büro naît avec LN-Nr et Projekt-Nr sur chaque Blatt ; zuErgaenzen sans anr / b*_lnNr / b*_projektNr", async () => {
    karte(true);
    const e = vorbereiten().vorbereitungen[0].entwurf;
    const { ablage } = await frisch(true);
    const r = await ablage.nachfuehren(auftrag(e, { lnNummerHolen: async () => NR }));
    expect(r.refus, JSON.stringify(r.refus)).toBeUndefined();
    expect([r.art, r.dokument.lnNummer, r.dokument.lnProjekt]).toEqual(["angelegt", NR, P_BUERO.id]);
    for (const n of [1, 2]) {
      expect(wert(r.dokument.felder[`b${n}_lnNr`])).toBe(NR);
      expect(wert(r.dokument.felder[`b${n}_projektNr`])).toBe(PNR);
    }
    expect(felderNamen(r.dokument.zuErgaenzen).filter((f) => KOPF_RE.test(f))).toEqual([]);
    expect(felderNamen(r.dokument.zuErgaenzen).some((f) => /^(zeit|von|bis|sakra)/.test(f))).toBe(true);
    const gelesen = (await ablage.liste()).find((d) => d.id === r.dokument.id);
    expect(wert(gelesen.felder.b2_lnNr)).toBe(NR);
  }, 60000);

  it("LN né AUS (cas Offenbach du 11.12) : AN → « Nach Plan aktualisieren » fait UNE version neuve remplie, puis plus rien", async () => {
    const eAus = vorbereiten().vorbereitungen[0].entwurf;
    const { ablage, unveraendert, setzen } = await frisch(false);
    const v1 = await ablage.nachfuehren(auftrag(eAus, { lnNummerHolen: async () => NR }));
    expect(v1.art).toBe("angelegt");
    expect(v1.dokument.felder.b1_lnNr).toBeUndefined();
    expect(felderNamen(v1.dokument.zuErgaenzen)).toEqual(expect.arrayContaining(["anr", "b1_lnNr", "b1_projektNr", "b2_lnNr", "b2_projektNr"]));
    // AUS : le même plan ne change rien
    expect((await ablage.nachfuehren(auftrag(eAus))).art).toBe("unveraendert");
    // la clé passe AN
    setzen(true); karte(true);
    const eAn = vorbereiten().vorbereitungen[0].entwurf;
    expect(unveraendert(await ablage.liste(), auftrag(eAn))).toBeNull();   // le pruefer du planFolger voit le changement
    const v2 = await ablage.nachfuehren(auftrag(eAn));
    expect([v2.art, v2.dokument.version, v2.dokument.lnNummer]).toEqual(["neue_version", 2, NR]);
    for (const n of [1, 2]) {
      expect(wert(v2.dokument.felder[`b${n}_lnNr`])).toBe(NR);
      expect(wert(v2.dokument.felder[`b${n}_projektNr`])).toBe(PNR);
    }
    expect(felderNamen(v2.dokument.zuErgaenzen).filter((f) => KOPF_RE.test(f))).toEqual([]);
    // stable : le passage suivant ne voit plus rien (sinon « Plan geändert » à vie)
    expect(unveraendert(await ablage.liste(), auftrag(eAn))).toMatchObject({ art: "unveraendert" });
    expect((await ablage.nachfuehren(auftrag(eAn))).art).toBe("unveraendert");
  }, 60000);

  it("une correction à la main (ln-manager) d'un champ de tête survit à la version recomposée par le plan", async () => {
    karte(true);
    const e = vorbereiten().vorbereitungen[0].entwurf;
    const { ablage } = await frisch(true);
    const hand = { wert: "HAND-PNR", schicht: "befund", herkunft: "ln-manager" };
    const v1 = await ablage.nachfuehren(auftrag({ ...e, felder: { ...e.felder, b1_projektNr: hand } }, { lnNummerHolen: async () => NR }));
    expect(v1.art).toBe("angelegt");
    expect(v1.dokument.felder.b1_projektNr).toEqual(hand);
    // le plan revient (bemerkung changée pour forcer une version) : la main reste
    const v2 = await ablage.nachfuehren(auftrag({ ...e, felder: { ...e.felder, bemerkung: { wert: "P-neu", schicht: "plan" } } }));
    expect(v2.art).toBe("neue_version");
    expect(v2.dokument.felder.b1_projektNr).toEqual(hand);
    expect(wert(v2.dokument.felder.b2_projektNr)).toBe(PNR);
    expect(wert(v2.dokument.felder.b1_lnNr)).toBe(NR);
    // et le même plan ne refait pas de version pour cette main
    expect((await ablage.nachfuehren(auftrag({ ...e, felder: { ...e.felder, bemerkung: { wert: "P-neu", schicht: "plan" } } }))).art).toBe("unveraendert");
  }, 60000);

  it("AUS : la naissance d'hier (aucune tête remplie) ; AN, LN non Büro : rien ne change", async () => {
    const e = vorbereiten().vorbereitungen[0].entwurf;
    let { ablage } = await frisch(false);
    const aus = await ablage.nachfuehren(auftrag(e, { lnNummerHolen: async () => NR }));
    expect(aus.dokument.felder).toEqual(e.felder);
    expect(aus.dokument.zuErgaenzen).toEqual(e.zuErgaenzen);
    karte(true);
    const n = vorbereiten({ projekte: [] }).vorbereitungen[0].entwurf;
    ({ ablage } = await frisch(true));
    const an = await ablage.nachfuehren(auftrag(n));
    expect(an.dokument.felder).toEqual(n.felder);
    expect(an.dokument.zuErgaenzen).toEqual(n.zuErgaenzen);
  }, 60000);
});
