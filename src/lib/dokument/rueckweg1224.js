// ============================================================
//  A1 (24.12.2026, famille B des plafonds, domaine verw) — LE CHEMIN DU RETOUR DES AUSGANGSDOKUMENTE (state:dokumente).
//  Les états d'un document vont dans un seul sens à l'écran ; ici on défait UN pas que l'on vient de poser, et lui seul : le dernier pas du
//  document doit être LE NÔTRE (son instant est comparé), sinon rien n'est écrit. Le pas de retour entre dans l'histoire du document.
//  Rien n'est jamais effacé : une fassung neuve et vide de tout geste quitte la circulation par l'archive, comme la maison le fait (Q-B1).
//  Fichier à part : ablage.js est cité par numéro de ligne (Gate Sweep).
// ============================================================
import { sGet, sSet, sEntfernen, seriellesRepository } from "../storage.js";
import { torWache } from "../torwache.js";
import { mitGrund, nein } from "../rueckweg.js";
import { logEreignis } from "../verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { D_ZUORDNUNG, entscheidungEintrag, normDokument, Z_ARCHIVIERT, Z_ENTWURF, Z_ZU_ERGAENZEN, Z_UNTERSCHRIEBEN } from "./objekt.js";

const DOKUMENTE_KEY = "state:dokumente";   // = ablage.js
const neuLesen = () => { try { queryClient.invalidateQueries({ queryKey: ["dokumente"] }); } catch { /* hors React */ } };
const lesen = async () => { const l = await sGet(DOKUMENTE_KEY, []); return Array.isArray(l) ? l : []; };
/** Le document `id`, si son dernier pas est celui de `am` vers `nach`. */
async function mitUnseremSchritt(id, nach, am) {
  const l = await lesen(), d = normDokument(l.find((x) => x && x.id === id)), schritt = d && d.verlauf[d.verlauf.length - 1];
  if (!d || d.zustand !== nach || !am || !schritt || schritt.nach !== nach || schritt.am !== am) nein();
  return { l, d, davor: schritt.von };
}
async function setzen(l, d, nach, akteur, grund) {
  const am = new Date().toISOString();
  const neu = { ...d, zustand: nach, geaendertAm: am, verlauf: [...d.verlauf, { von: d.zustand, nach, am, wer: akteur || null, grund }] };
  await sSet(DOKUMENTE_KEY, l.map((x) => (x && x.id === d.id ? neu : x)), { dok: neu });
  neuLesen();
  return { domaene: "dateien", akteur, ref: { typ: "dokument", id: d.id, version: d.version, vorlage: d.vorlage }, vorher: d.zustand, nachher: nach, grund };
}

export const dokumentRueckweg = seriellesRepository(DOKUMENTE_KEY, {
  /** « unterschrieben » repart : le document est de nouveau zurück erhalten, avec sa pièce. */
  async unterschriebenZuruecknehmen({ id, am, akteur = null, grund = "" }) {
    const g = mitGrund(grund), { l, d, davor } = await mitUnseremSchritt(id, Z_UNTERSCHRIEBEN, am);
    await logEreignis({ ...(await setzen(l, d, davor, akteur, g)), aktion: "ausgangsdokument_unterschrift_zurueckgenommen" });
    return { id, zustand: davor };
  },
  /** L'archivage repart : le document retrouve l'état qu'il avait. */
  async archivierungZuruecknehmen({ id, am, akteur = null, grund = "" }) {
    const g = mitGrund(grund), { l, d, davor } = await mitUnseremSchritt(id, Z_ARCHIVIERT, am);
    await logEreignis({ ...(await setzen(l, d, davor, akteur, g)), aktion: "ausgangsdokument_archivierung_zurueckgenommen" });
    return { id, zustand: davor };
  },
  /** Le rangement repart (`dokumentAblage.zuordnen`) : la Baustelle, la période et les Schichten d'avant, vides comprises. La décision d'avant reste, le retour s'ajoute (JUMEAU-3, 25.12.2026). */
  async zuordnungZuruecknehmen({ id, am, akteur = null, grund = "" }) {
    const g = mitGrund(grund), l = await lesen(), d = normDokument(l.find((x) => x && x.id === id)), letzte = d && d.entscheidungen[d.entscheidungen.length - 1];
    if (!d || !am || d.geaendertAm !== am || !letzte || letzte.art !== D_ZUORDNUNG || letzte.am !== am || !letzte.vorher) nein();
    const jetzt = new Date().toISOString(), v = letzte.vorher, war = { baustelle: v.baustelle || null, zeitraum: v.zeitraum || null, sids: v.sids || null, kunde: v.kunde || null, vorlage: v.vorlage || d.vorlage };
    const spur = entscheidungEintrag({ art: D_ZUORDNUNG, am: jetzt, von: akteur || "", version: d.version, grund: g, vorher: letzte.nachher || null, nachher: war, schirm: "zwilling" }); if (!spur) nein();
    const neu = normDokument({ ...d, ...war, geaendertAm: jetzt, entscheidungen: [...d.entscheidungen, spur] });
    await sSet(DOKUMENTE_KEY, l.map((x) => (x && x.id === id ? neu : x)), { dok: neu }); neuLesen();
    await logEreignis({ domaene: "dateien", akteur, ref: { typ: "dokument", id: d.id, version: d.version, vorlage: neu.vorlage }, vorher: d.baustelle || "—", nachher: war.baustelle || "—", grund: g, aktion: "ausgangsdokument_zuordnung_zurueckgenommen" });
    return { id };
  },
  /** La fassung neuve repart (archive), tant que personne n'y a rien fait ; la précédente n'avait pas bougé. */
  async neueFassungZuruecknehmen({ id, am, akteur = null, grund = "" }) {
    const g = mitGrund(grund), l = await lesen(), d = normDokument(l.find((x) => x && x.id === id));
    if (!d || !am || d.erstelltAm !== am || d.geaendertAm !== am || ![Z_ENTWURF, Z_ZU_ERGAENZEN].includes(d.zustand) || l.some((x) => x && x.vorgaenger === id)) nein();
    await logEreignis({ ...(await setzen(l, d, Z_ARCHIVIERT, akteur, g)), aktion: "ausgangsdokument_fassung_zurueckgenommen" });
    return { id, zustand: Z_ARCHIVIERT };
  },
  /** Un Blatt que l'on vient de poser soi-même, encore intouché, repart au Papierkorb : le geste de qui a « dateien » mais pas l'archive (la base refuse alors l'état « archiviert »). Rien n'est effacé, `dokumente_entfernen` garde la fiche (JUMEAU-3, 25.12.2026). */
  async unberuehrtesInDenPapierkorb({ id, am, akteur = null, grund = "" }) {
    const g = mitGrund(grund), l = await lesen(), d = normDokument(l.find((x) => x && x.id === id));
    if (!d || !am || d.erstelltAm !== am || d.geaendertAm !== am || ![Z_ENTWURF, Z_ZU_ERGAENZEN].includes(d.zustand) || l.some((x) => x && x.vorgaenger === id)) nein();
    await sEntfernen(DOKUMENTE_KEY, [id]); neuLesen();
    await logEreignis({ domaene: "dateien", akteur, ref: { typ: "dokument", id, version: d.version, vorlage: d.vorlage }, vorher: d.zustand, nachher: "Papierkorb", grund: g, aktion: "ausgangsdokument_vorbereitung_zurueckgenommen" });
    return { id };
  },
}, { wache: torWache("dateien", { je: { archivierungZuruecknehmen: "dokument_archivieren" } }) });
