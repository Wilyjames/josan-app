// ============================================================
//  VERNETZUNG V6.reprise · terrain (17.12.2026, B5) — LE PLAFOND D'UN PAS = CE QUE LE CODE PERMET (recadrage de la Chefin).
//  Exécuteurs : QM-Freigabe (erteilen ↔ zurückziehen, ≤ 4), l'interrupteur GF des Meldungen terrain (relu avant, ≤ 4),
//  LN freigeben, Zustand, Archiv (dokumentAblage, sans rückweg : ≤ 3 avec Ja). La porte de l'Ablage REND un refus au lieu
//  de lever : l'exécuteur le lève, pour que le Zwilling ne compte jamais un refus comme fait.
//  Restent plafonnés, raison technique ou légale : Zeitbefund (fait constaté sur place ; Krankheit : Art. 9), Unterschrift
//  et Abzeichnen (jamais vertreten), Akte/Checkliste/Kontrolle vorbereiten (rechnent sur le plan et les Kästen de la fenêtre,
//  PhaseCSchirme), Versand et Rückgabe d'un Dokument (partent avec la Vorlage de la vue), Korrektur (contenu : brouillon, 2).
//  Chargé seulement par terrain.js (clé vernetzung:wirkung_terrain_1217) : clé AUS → rien de neuf.
// ============================================================
import { qmFreigabeRepository } from "../../../modules/projekte/qmFreigabe.js";
import { dokumentAblage } from "../../dokument/ablage.js";
import { Z_ENTWURF, Z_ZU_ERGAENZEN } from "../../dokument/objekt.js";
import { freigabeSperre, freigabeVorJa } from "../../../modules/ln/freigabeVersand1223.js";
import { terrainMeldungGfSetzen, terrainMeldungGfLesen } from "../../../modules/maHeute/autopilotTerrain.js";
import { grundVon, wer } from "../wer.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const RUECK = "Rückgängig (Zwilling)";
const UNWIDERRUF = "Ohne Rückweg in der Porte: nur nach Ja";
const lnLesen = async (id) => { const l = await dokumentAblage.liste(); return (Array.isArray(l) ? l : []).find((d) => d && d.id === id) || null; };
const NUR_VERSION = "Dieser Zustand geht nicht zurück (der Weg zurück ist die nächste Version): nur nach Ja";
const HIN_UND_HER = [Z_ENTWURF, Z_ZU_ERGAENZEN];
export const OHNE_ZURUECK = "Dieser Zustand geht nicht zurück: der Weg zurück ist bei einem Dokument die nächste Version — nichts zurückgenommen.";
const ohneRefus = (r) => { if (r && r.refus) throw new Error(txt(r.refus.code || r.refus.grund || r.refus.text) || "Refus der Ablage"); return r; };

export const TERRAIN_GRUENDE = Object.freeze({
  VOR_ORT: "Ein Fakt vor Ort (Anwesenheit, Ist-Zeit, Durchführung, Kontrolle): nur wer dort war, stellt ihn fest",
  ZEITRAUM: "Eine Abwesenheit über einen Zeitraum ist ein Fakt; Krankheit sind Gesundheitsdaten (Art. 9 DSGVO): nur von Hand",
  SELBST: "Läuft schon selbst (Folge einer genehmigten Nachmeldung, zeitMeldung/folge.js); der Zwilling stellt hier nichts zusätzlich an",
  PHASE_C_FENSTER: "Rechnet auf dem Plan und den Kästen des offenen Fensters (PhaseCSchirme): kein Schreibweg ohne sie",
  UNTERSCHRIFT: "Eine Unterschrift oder ein Abzeichnen wird nie vertreten",
  VORLAGE: "Das Dokument geht mit seiner Vorlage (Gabarit) aus der Ansicht hinaus: kein Versand ohne sie",
  INHALT: "Den Inhalt kennt nur ein Mensch: der Zwilling legt einen Entwurf vor",
  MA: "Handlung des Mitarbeiters selbst",
});
const nur = (grund, deckel = 1) => ({ deckel, deckelGrund: grund });
const G = TERRAIN_GRUENDE;

export const TERRAIN_REPRISE = Object.freeze({
  // --- Zeitbefund : fait constaté ---
  ...Object.fromEntries(["praesenzQualifizieren.praesenzQualifizieren", "praesenzQualifizieren.ruecknahmeQualifizierung", "istErfassung.istSetzen",
    "istErfassung.ruecknahmeNachPlan", "durchfuehrungBefund.durchfuehrungSetzen", "korrektur.korrigieren"].map((k) => [`te.zeitbefund.${k}`, nur(G.VOR_ORT)])),
  "te.zeitbefund.abwesenheitZeitraum.abwesenheitEintragen": nur(G.ZEITRAUM),
  "te.zeitbefund.abwesenheitZeitraum.ruecknahmeAbwesenheit": nur(G.ZEITRAUM),
  "te.zeitMeldung.folge.folgeAufgabe": nur(G.SELBST),
  "te.zeitMeldung.folge.folgeErledigen": nur(G.SELBST),
  // --- Phase C ---
  ...Object.fromEntries(["akteUndCheckliste.akteAnlegen", "akteUndCheckliste.checklisteMitAkteErzeugen", "akteUndCheckliste.checklisteEntwurfLegen",
    "akteUndCheckliste.checklisteNachfuehren", "akteWaehlen.akteWaehlen", "kontrolle.kontrolleVorbereiten"].map((k) => [`te.phasec.${k}`, nur(G.PHASE_C_FENSTER)])),
  "te.phasec.checklistePruefen.punktAbzeichnen": nur(G.UNTERSCHRIFT),
  "te.phasec.dokumentVersand.dokumentUnterschreiben": nur(G.UNTERSCHRIFT),
  "te.ma.psaAusgabe.psaAusgabeUnterschreiben": nur(G.UNTERSCHRIFT),
  "te.phasec.kontrolle.kontrolleErfassen": nur(G.VOR_ORT),
  "te.phasec.dokumentVersand.dokumentInAppSenden": nur(G.VORLAGE),
  "te.phasec.dokumentVersand.lnZurueckAnManager": nur(G.VORLAGE),
  "te.phasec.lnBuero.dokumentKorrigieren": nur(G.INHALT, 2),
  "te.phasec.kontrolle.qmFreigabeErteilen": {
    entwurf: (c) => ({ vorlage: txt(c.vorlage), version: txt(c.version), drole: txt(c.drole) || null }),
    ausfuehren: async (e, ctx) => { await qmFreigabeRepository.freigabeErteilen({ vorlage: e.vorlage, version: e.version, von: wer(ctx), drole: e.drole }); return { vorlage: e.vorlage }; },
    rueckgaengig: async (e, ctx) => { await qmFreigabeRepository.freigabeZurueckziehen({ vorlage: e.vorlage, grund: RUECK, von: wer(ctx), drole: e.drole }); } },
  "te.phasec.lnBuero.lnwFreigeben": {
    entwurf: (c) => ({ id: txt(c.id) }), deckel: 3, deckelGrund: UNWIDERRUF,
    // P4 (23.12.2026) : avant le Ja, les mêmes faits que l'écran du document ; un trou non confirmé ferme le Ja ET l'exécution.
    vorJa: async (e) => freigabeVorJa(await lnLesen(e.id)),
    ausfuehren: async (e, ctx) => { const nein = freigabeSperre(await lnLesen(e.id)); if (nein) throw new Error(nein.grund); ohneRefus(await dokumentAblage.freigeben(e.id, { von: wer(ctx), grund: grundVon(ctx) })); return { id: e.id }; } },
  // JUMEAU-3 (24.12.2026, famille B) : « Entwurf » et « zu ergänzen » se rendent l'un à l'autre par cette même porte (ablage.js, Q-B1) :
  // pour ce pas-là le geste a son retour et monte à 4. Tout autre état ne recule pas (le retour est la version suivante) : 3, comme avant.
  "te.phasec.lnBuero.dokumentZustandSetzen": {
    entwurf: (c) => ({ id: txt(c.id), nach: txt(c.nach) }), deckelFuer: (c) => (HIN_UND_HER.includes(txt(c && c.nach)) ? 4 : 3), deckelFuerGrund: NUR_VERSION,
    ausfuehren: async (e, ctx) => { const alt = await lnLesen(e.id); ohneRefus(await dokumentAblage.zustand(e.id, e.nach, { grund: grundVon(ctx), von: wer(ctx) })); return { id: e.id, nach: e.nach, vorher: alt ? txt(alt.zustand) : "" }; },
    rueckgaengig: async (e, ctx, erg) => { if (!erg || !HIN_UND_HER.includes(erg.vorher) || !HIN_UND_HER.includes(e.nach) || erg.vorher === e.nach) throw new Error(OHNE_ZURUECK);
      ohneRefus(await dokumentAblage.zustand(e.id, erg.vorher, { grund: RUECK, von: wer(ctx) })); } },
  "te.phasec.dokumentArchiv.dokumentArchivieren": {
    entwurf: (c) => ({ id: txt(c.id) }), deckel: 3, deckelGrund: UNWIDERRUF,
    ausfuehren: async (e, ctx) => { ohneRefus(await dokumentAblage.archivieren(e.id, { grund: grundVon(ctx), von: wer(ctx) })); return { id: e.id }; } },
  // --- maHeute ---
  "te.maHeute.autopilotEinspruch.autopilotEinspruch": nur(G.MA),
  "te.maHeute.terrainEskalation.terrainEskalationGfSetzen": {
    entwurf: (c) => ({ an: c.an === true }),
    ausfuehren: async (e) => { const vorher = await terrainMeldungGfLesen(); const nachher = vorher === e.an ? vorher : await terrainMeldungGfSetzen(e.an); return { vorher, nachher }; },
    rueckgaengig: async (e, ctx, ergebnis = {}) => { if (typeof ergebnis.vorher === "boolean" && ergebnis.vorher !== ergebnis.nachher) await terrainMeldungGfSetzen(ergebnis.vorher); } },
});
