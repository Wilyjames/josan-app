// ============================================================
//  K2 · 01.10.2026 — LA COUVERTURE D'UNE PÉRIODE, SCHICHT PAR SCHICHT.
//  (Concept Datencenter v3 §8, §9 et §13 ; mission K2, livrable ③.)
//
//  LES CAS QUE LA MISSION NOMME, un par un, sur le VRAI lecteur du
//  Leistungsnachweis-Postfach (`postfachLesen`, `attentenAusPlan`) et non sur
//  des dossiers fabriqués à la main :
//   · une pièce reçue TARD : elle couvre la période, elle ne prouve pas que la
//     maison la possédait au moment de la planification ;
//   · un LN qui traverse DEUX KW : il couvre les deux, et ne compte qu'une
//     fois parmi les preuves ;
//   · une SOURCE indisponible : « non évalué », la source nommée ;
//   · le RETRAIT d'un Zeiger : la couverture tombe ;
//   · une recherche sous DROITS RESTREINTS : « non évalué », jamais « fehlt ».
//  Et ce que le §8 exige de la synthèse : les Schichten et les jours encore
//  ouverts sont NOMMÉS, un « partiellement couvert » ne cache pas un zéro.
//
//  DEUX ÉTAGES. UNITÉ : la traduction des états du Postfach. CHAÎNE : le vrai
//  Postfach sur des documents inventés, et le vrai modèle de Zeiger.
//  UN BANC N'EST PAS UN NAVIGATEUR. DONNÉES INVENTÉES : « Baustelle Muster »,
//  « Kunde Muster », « Muster Manager ».
// ============================================================
import { describe, it, expect, vi } from "vitest";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
import { schichtDeckung } from "../schichtDeckung.js";
import { DECKUNG } from "../deckung.js";
import { postfachLesen, attentenAusPlan } from "../../../modules/ln/postfach.js";
import { LNW_VORLAGE_ID } from "../../lnwVordruck.js";
import { LNW_INFRAGO } from "../../kunden.js";
import { D_ANGENOMMEN, Z_ABGELEHNT } from "../objekt.js";
import { zeigerSchliessen } from "../register.js";

const KASTEN = { key: "28.09-04.10.26|0", weekTag: "28.09-04.10.26", bi: 0,
  titel: "Baustelle Muster", kunde: "Kunde Muster", anr: "A-MUSTER-40",
  tage: { 3: "2026-10-01", 4: "2026-10-02", 5: "2026-10-03", 6: "2026-10-04" } };
const KASTEN2 = { ...KASTEN, key: "05.10-11.10.26|0", weekTag: "05.10-11.10.26",
  tage: { 0: "2026-10-05", 1: "2026-10-06" } };

const VOLL = { fehlendeQuellen: [] };
const angenommen = [{ art: D_ANGENOMMEN, am: "2026-10-07T10:00:00.000Z", von: "Muster Manager", version: 1 }];
const zurueck = { dateiId: "r-1", name: "scan.pdf", woche: "", version: 1, am: "2026-10-07T09:00:00.000Z", von: null };

/** Un LN digital, signé et revenu, puis accepté par le LN-Management. */
const ln = (id, von, bis, over = {}) => ({
  id, wurzel: id, version: 1, vorlage: LNW_VORLAGE_ID(LNW_INFRAGO), vorlageVersion: "1",
  baustelle: KASTEN.key, zeitraum: { von, bis },
  felder: { anr: { wert: "A-MUSTER-40", schicht: "plan" } },
  zustand: "zurück erhalten", rueckgabe: zurueck, entscheidungen: angenommen,
  erstelltAm: "2026-10-07T08:00:00.000Z", eingang: { art: "digital", am: "2026-10-07T09:00:00.000Z" },
  ...over,
});
const schicht = (sid, datum, kasten = KASTEN) => ({ sid, datum, baustelleKey: kasten.key, baustelle: kasten.titel,
  kunde: "Kunde Muster", bestaetigt: true, bestaetigtDurch: "befund" });
const SCHICHTEN = [schicht("s1", "2026-10-01"), schicht("s2", "2026-10-02"), schicht("s3", "2026-10-03")];
const lies = (dokumente) => postfachLesen({ dokumente, klassisch: {}, kaesten: [KASTEN, KASTEN2] }).dossiers;

describe("CHAÎNE · la synthèse nomme ce qui manque", () => {
  it("tout couvert : GEDECKT, et le compte dit son unité", () => {
    const r = schichtDeckung({ erwartungen: attentenAusPlan(SCHICHTEN), dossiers: lies([ln("ln-1", "2026-10-01", "2026-10-03")]), stand: VOLL });
    expect(r.ergebnis).toBe(DECKUNG.GEDECKT);
    expect(r.anteil).toEqual({ gedeckt: 3, anwendbar: 3, gesamt: 3, einheit: "Schicht" });
    expect(r.belege).toEqual(["ln-1"]);
  });

  it("deux jours sur trois : TEILWEISE, et la Schicht et le jour ouverts sont nommés", () => {
    const r = schichtDeckung({ erwartungen: attentenAusPlan(SCHICHTEN), dossiers: lies([ln("ln-1", "2026-10-01", "2026-10-02")]), stand: VOLL });
    expect(r.ergebnis).toBe(DECKUNG.TEILWEISE);
    expect(r.fehlend.map((f) => [f.sid, f.datum, f.ergebnis])).toEqual([["s3", "2026-10-03", DECKUNG.FEHLT]]);
  });

  it("rien couvert : FEHLT, jamais « partiellement »", () => {
    const r = schichtDeckung({ erwartungen: attentenAusPlan(SCHICHTEN), dossiers: [], stand: VOLL });
    expect(r.ergebnis, "un zéro s'est dit partiel").toBe(DECKUNG.FEHLT);
    expect(r.fehlend.length).toBe(3);
  });

  it("un LN REFUSÉ par le LN-Management est ABGELEHNT, pas « contrôle attendu »", () => {
    const r = schichtDeckung({ erwartungen: attentenAusPlan([SCHICHTEN[0]]),
      dossiers: lies([ln("ln-1", "2026-10-01", "2026-10-01", { zustand: Z_ABGELEHNT, entscheidungen: [] })]), stand: VOLL });
    expect(r.ergebnis).toBe(DECKUNG.ABGELEHNT);
  });

  it("deux LN qui revendiquent la même prestation : KONFLIKT, jamais un double compte", () => {
    const r = schichtDeckung({ erwartungen: attentenAusPlan([SCHICHTEN[0]]),
      dossiers: lies([ln("ln-1", "2026-10-01", "2026-10-01"), ln("ln-2", "2026-10-01", "2026-10-01")]), stand: VOLL });
    expect(r.ergebnis).toBe(DECKUNG.KONFLIKT);
    expect(r.ueberschneidungen.length).toBe(1);
  });

  it("une Schicht seulement planifiée ne se juge pas : NON ÉVALUÉ, et la raison est dite", () => {
    const r = schichtDeckung({ erwartungen: attentenAusPlan([{ ...SCHICHTEN[0], bestaetigt: false }]), dossiers: [], stand: VOLL });
    expect(r.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    expect(r.fehlend[0].text).toMatch(/nicht bestätigt/);
  });
});

describe("CHAÎNE · un LN qui traverse deux KW", () => {
  it("il couvre les Schichten des deux semaines, et ne compte qu'UNE fois parmi les preuves", () => {
    const zwei = [schicht("s3", "2026-10-03"), schicht("s4", "2026-10-04"), schicht("s5", "2026-10-05", KASTEN2)];
    const d = lies([ln("ln-x", "2026-10-03", "2026-10-05")]);
    const r = schichtDeckung({ erwartungen: attentenAusPlan(zwei.map((s) => ({ ...s, baustelleKey: KASTEN.key }))), dossiers: d, stand: VOLL });
    expect(r.ergebnis).toBe(DECKUNG.GEDECKT);
    expect(r.belege).toEqual(["ln-x"]);
    expect(r.anteil.gedeckt).toBe(3);
  });
});

describe("CHAÎNE · ce qui était connu au moment de décider (§9)", () => {
  const PLANUNG = "2026-10-06T12:00:00.000Z";

  it("un LN reçu APRÈS la planification couvre aujourd'hui, pas à l'instant de la planification — et il est nommé", () => {
    const d = lies([ln("ln-1", "2026-10-01", "2026-10-03")]);   // reçu le 07.10
    expect(schichtDeckung({ erwartungen: attentenAusPlan(SCHICHTEN), dossiers: d, stand: VOLL }).ergebnis).toBe(DECKUNG.GEDECKT);
    const damals = schichtDeckung({ erwartungen: attentenAusPlan(SCHICHTEN), dossiers: d, stand: VOLL, bekanntAm: PLANUNG });
    expect(damals.ergebnis, "une pièce reçue tard a prouvé une possession passée").toBe(DECKUNG.FEHLT);
    expect(damals.zumStichtag.spaeterEingegangen).toEqual(["ln-1"]);
    expect(damals.ergebnisse[0].fehlend[0].text).toMatch(/erst später/);
  });

  it("un LN dont la RÉCEPTION est inconnue ne se juge pas à une date passée", () => {
    const d = lies([ln("ln-1", "2026-10-01", "2026-10-03", { eingang: null, erstelltAm: null })]);
    const r = schichtDeckung({ erwartungen: attentenAusPlan(SCHICHTEN), dossiers: d, stand: VOLL, bekanntAm: PLANUNG });
    expect(r.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    expect(r.zumStichtag.eingangUnbekannt).toEqual(["ln-1"]);
  });
});

describe("CHAÎNE · le Zeiger, la source, les droits", () => {
  const fremd = () => lies([ln("ln-z", "2026-10-01", "2026-10-01", { baustelle: "fremd|9", zeitraum: null })]);
  const zeiger = { id: "z1", wurzel: "ln-z", ziel: { art: "schicht", id: "s1" }, rolle: "decktSchichten",
    bestaetigt: true, herkunft: "hand", gesetztAm: "2026-10-07T09:30:00.000Z", gesetztVon: "Muster Manager" };

  it("un Zeiger confirmé couvre ; le RETRAIT du Zeiger fait tomber la couverture", () => {
    const vorher = schichtDeckung({ erwartungen: attentenAusPlan([SCHICHTEN[0]]), dossiers: fremd(), zeiger: [zeiger], stand: VOLL });
    expect(vorher.ergebnis).toBe(DECKUNG.GEDECKT);
    const zu = zeigerSchliessen(zeiger, { jetzt: "2026-10-08T08:00:00.000Z", von: "Muster Manager", grund: "falscher Tag" }).zeiger;
    const nachher = schichtDeckung({ erwartungen: attentenAusPlan([SCHICHTEN[0]]), dossiers: fremd(), zeiger: [zu], stand: VOLL });
    expect(nachher.ergebnis, "un Zeiger clos couvre encore").toBe(DECKUNG.FEHLT);
  });

  it("une PROPOSITION ne couvre rien et se montre à côté", () => {
    const r = schichtDeckung({ erwartungen: attentenAusPlan([SCHICHTEN[0]]), dossiers: fremd(),
      zeiger: [{ ...zeiger, bestaetigt: false, herkunft: "vorschlag" }], stand: VOLL });
    expect(r.ergebnis).toBe(DECKUNG.FEHLT);
    expect(r.ergebnisse[0].vorgeschlagen.length).toBe(1);
  });

  it("une source illisible : NON ÉVALUÉ, et la source se nomme", () => {
    const r = schichtDeckung({ erwartungen: attentenAusPlan(SCHICHTEN), dossiers: [], stand: { fehlendeQuellen: ["state:dokumente"] } });
    expect(r.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    expect(r.fehlend[0].quelle).toBe("state:dokumente");
    expect(schichtDeckung({ erwartungen: attentenAusPlan(SCHICHTEN), dossiers: null, stand: VOLL }).ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    expect(schichtDeckung({ erwartungen: null, dossiers: [], stand: VOLL }).ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
  });

  it("sous droits restreints : NON ÉVALUÉ, jamais « fehlt » au nom des droits", () => {
    const r = schichtDeckung({ erwartungen: attentenAusPlan(SCHICHTEN), dossiers: [], stand: VOLL,
      zugriff: { kategorien: ["tankbeleg", "foto"] } });
    expect(r.ergebnis, "une absence d'accès a été lue comme une absence de pièce").toBe(DECKUNG.NICHT_BEWERTET);
    expect(r.fehlend[0].art).toBe("zugriff");
  });

  it("le blocage d'un LN n'est décidé par personne : rien ne bloque, et le résultat le DIT", () => {
    const r = schichtDeckung({ erwartungen: attentenAusPlan(SCHICHTEN), dossiers: [], stand: VOLL });
    expect(r.blockierend).toEqual([]);
    expect(r.blockierendEntschieden).toBe(false);
  });
});
