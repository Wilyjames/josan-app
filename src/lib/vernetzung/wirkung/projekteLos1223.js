// ============================================================
//  P3-PROJEKT-AUTO, lot 2 (23.12.2026) — LV-ALARM → BROUILLON DE NACHTRAG, TOUJOURS APRÈS UN JA (au plus 3).
//  Chargé seulement par projekte.js (clé vernetzung:wirkung_projekte_1217). Le calcul est celui de l'écran « LV & Lose »
//  (projektLvStand, LN envoyés compris ; nachtragVorschlagAusLos) ; le geste est celui du bouton « Nachtrag beantragen ».
//  Rien si : une source n'est pas lue (« nicht gelesen » n'est pas « 0 ») ; un Nachtrag de ce Los court déjà ; le projet suit
//  le Nachtrag-Modell (son propre écran) ; l'alarme ne porte que sur le budget (aucune position : montant 0).
//  L'ordre ne porte ni montant ni texte. Après le Ja, tout est recalculé : alarme éteinte → rien n'est écrit.
//  Un cas par épisode : la clé compte les Nachträge déjà faits pour ce Los ; un Nein vaut jusqu'au prochain Nachtrag.
// ============================================================
import { sGetStand } from "../../storage.js";
import { euro } from "../../format.js";
import { NACHTRAG_KEY, PROJEKTE_KEY } from "../../../modules/projekte/logic.js";
import { RECHNUNG_ZUORDNUNG_KEY } from "../../../modules/ln/rechnungRepository.js";
import { projekteRepository } from "../../../modules/projekte/repository.js";
import { projektLvStand, nachtragVorschlagAusLos } from "../../../modules/projekte/lvLose.js";
import { laufenderLosNachtrag } from "../../../modules/projekte/lvNachtragTuer.js";
import { modellProjekt } from "../../../modules/projekte/nachtragModell.js";
import { trackerAn } from "../../../modules/projekte/trackerEinstellungen.js";
import { lnStandAktiv, lnVerbrauch, verbrauchKurz } from "../../../modules/projekte/lnStandMassgeblich.js";
import { lnStandLesen, lnStandFuer } from "../../../modules/projekte/useLnStand.js";
import { wer } from "../wer.js";   // la personne qui a dit Ja, jamais « Zwilling » en dur
import { darfNachtrag } from "./projekteAuto1223.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const RUECK = "Rückgängig (Zwilling)";
export const LOS_ABLAUF = "projekte.ablauf.nachtragBeantragen";
export const LOS_GESTE = `pj.${LOS_ABLAUF}.nachtragAusLosBeantragen`;
/** Les quatre sources de l'écran (lvCockpitLesen). Une lecture tombée, même passagère ou session morte : exception, jamais une liste vide. */
async function lesen() {
  const l = await Promise.all([[PROJEKTE_KEY, []], ["state:rechnreg", { rows: [] }], [RECHNUNG_ZUORDNUNG_KEY, {}], [NACHTRAG_KEY, []]].map(([k, d]) => sGetStand(k, d)));
  if (l.some((x) => x.gefallen)) throw new Error("LV-Abrechnung nicht gelesen");
  const [projekte, reg, zuordnung, nachtraege] = l.map((x) => x.wert);
  return { projekte: Array.isArray(projekte) ? projekte : [], reg: (reg && reg.rows) || [], zuordnung: zuordnung || {}, nachtraege: Array.isArray(nachtraege) ? nachtraege : [] };
}

/** Les Lose en alarme d'une position au moins, sans Nachtrag en cours. Une source non lue : exception (« fehler » du passage). */
export async function loseImAlarm() {
  const d = await lesen();
  const projekte = d.projekte.filter((p) => p && txt(p.id) && !p.geloescht && !p.archiviert && Array.isArray(p.lose) && p.lose.length && !modellProjekt(p));
  if (!projekte.length) return [];
  const ln = projekte.some((p) => lnStandAktiv(p)) ? await lnStandLesen() : null;
  if (ln && ln.gefallen) throw new Error("Leistungsnachweise nicht gelesen");
  const an = trackerAn();
  return projekte.flatMap((p) => {
    const recs = ln ? lnStandFuer(p, ln) : null;
    const stand = projektLvStand(p, { reg: d.reg, zuordnung: d.zuordnung, nachtraege: d.nachtraege, trackerAn: an, ...(recs ? { lnVerbrauch: verbrauchKurz(lnVerbrauch(p, recs)) } : {}) });
    return ((stand && stand.lose) || []).filter((s) => txt(s.id) && s.alarmPositionen.length && !laufenderLosNachtrag(d.nachtraege, p.id, s.id))
      .map((s) => ({ projektId: txt(p.id), losId: txt(s.id), nr: txt(s.projektNr), folge: d.nachtraege.filter((n) => n && n.projektId === p.id && n.ref === `lv:${s.id}`).length, stand: s }));
  });
}

/** Ce que le bouton « Nachtrag beantragen » enregistre (LvLosePanel.jsx). */
export function losNachtragFelder({ projektId, losId, folge, stand }) {
  const v = nachtragVorschlagAusLos(stand);
  const eine = v.positionen.length === 1 ? v.positionen[0] : null;
  return { projektId, ref: `lv:${losId}`, typ: "budget", betreff: v.titel, betrag: v.betrag, menge: eine ? eine.menge : 0, einheit: eine ? eine.einheit || "" : "",
    positionen: v.positionen.map((p) => ({ nr: p.nr, kurztext: p.kurztext, einheit: p.einheit, preis: p.preis, menge: p.menge })),
    begruendung: v.positionen.map((p) => `${p.nr} ${p.kurztext}: Rest ${p.rest} ${p.einheit} / ${p.soll} → NT ${p.menge} ${p.einheit} × ${euro(p.preis)} = ${euro(p.betrag)}`).join("; "),
    clientRequestId: `los:${losId}:${folge}` };
}

export const LOS_GESTEN = Object.freeze([Object.freeze({
  id: LOS_GESTE, ablauf: LOS_ABLAUF, schritt: "projekte.nachtragAusLosBeantragen", text: "Nachtrag aus dem LV-Alarm erfassen",
  entwurf: (c) => (txt(c.losId) ? { projektId: txt(c.projektId), losId: txt(c.losId), los: txt(c.nr), positionen: txt(c.positionen) } : {}),
  ausfuehren: async (e, ctx) => {
    const fall = (await loseImAlarm()).find((x) => x.projektId === e.projektId && x.losId === e.losId);
    if (!fall) return { schonVorhanden: true };   // alarme éteinte, ou Nachtrag posé entre-temps
    const n = await projekteRepository.nachtragErfassen(losNachtragFelder(fall), wer(ctx));
    return { id: txt(n.id), nr: txt(n.nr), schonVorhanden: !!n.schonVorhanden };
  },
  rueckgaengig: async (e, ctx, erg) => {
    if (!erg || !erg.id || erg.schonVorhanden) return;
    const n = (await projekteRepository.nachtraege()).find((x) => x && x.id === erg.id);
    if (!n || n.status === "storniert") return;
    if (n.status !== "erfasst" || (n.verlauf || []).length) throw new Error("Der Nachtrag wurde schon bearbeitet: nur von Hand stornieren");
    await projekteRepository.nachtragStatus(erg.id, "storniert", wer(ctx), RUECK);
  },
  darf: darfNachtrag, deckel: 3, deckelGrund: "Ein Nachtrag mit Betrag entsteht nur nach deinem Ja",
})]);

export const LOS_AUSLOESER = Object.freeze([{ id: LOS_GESTE, geste: LOS_GESTE, async finden() {
  if (!darfNachtrag()) return [];
  return (await loseImAlarm()).map((x) => ({ schluessel: `pj.losNachtrag:${x.projektId}:${x.losId}:${x.folge}`,
    ctx: { projektId: x.projektId, losId: x.losId, nr: x.nr, positionen: String(x.stand.alarmPositionen.length) } }));
} }]);
