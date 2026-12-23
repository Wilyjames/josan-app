// ============================================================
//  PLANSPIEL 1222 · ville-passation (K5) — WER TRÄGT ES JETZT, PUR (audit du Chef AU-5.16 et AU-10.C11).
//  Le titulaire part, le relais agit, le titulaire revient : un dossier a À CHAQUE INSTANT un seul porteur, et il ne change de main
//  qu'UNE fois à l'aller. Au retour, ce qui est terminé reste au nom du relais ; seul ce qui est ouvert revient au titulaire.
//  La tâche stockée n'est jamais réécrite (besitzerRolle reste le titulaire ; le relais a son droit du jour, au serveur) : rien ne
//  peut donc être attribué deux fois. Entrées passées, jamais lues ici. Pas lu = null.
// ============================================================
import { berlinTagPlus } from "../../../../../lib/dates.js";

const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();

/** Deux absences qui se touchent ou se recouvrent (même titulaire, même relais) sont UNE absence : une seule remise. */
export function fensterVerbinden(fenster) {
  const out = [];
  for (const f of [...liste(fenster)].sort((a, b) => (a.von < b.von ? -1 : a.von > b.von ? 1 : 0))) {
    const v = [...out].reverse().find((x) => x.profil === f.profil), nah = v && v.durch === f.durch && (!v.bis || f.von <= berlinTagPlus(v.bis, 1));
    if (!nah) { out.push({ ...f, ids: f.fensterId ? [f.fensterId] : [] }); continue; }
    v.bis = !v.bis || !f.bis ? null : v.bis > f.bis ? v.bis : f.bis;
    if (f.fensterId) v.ids = [...v.ids, f.fensterId];
  }
  return out;
}

/**
 * Qui porte, à la phase d'une passation : { wer, seit, wechsel, offen, fertig, fertigBei, liegt }.
 *  wechsel : 0 (pas encore, ou personne pour reprendre) ou 1. `wer` null : le relais n'est pas lu.
 */
export function traegerVon({ phase, von, an, beginn, ende }) {
  const uebergeben = !!an && phase !== "geplant";
  if (an === undefined) return { wer: phase === "zurueck" ? von : null, seit: null, wechsel: null, fertigBei: null, liegt: false };
  if (phase === "zurueck") return { wer: von, seit: ende ? berlinTagPlus(ende, 1) : null, wechsel: uebergeben ? 1 : 0, fertigBei: uebergeben ? an : von, liegt: false };
  return { wer: uebergeben ? an : von, seit: uebergeben ? beginn : null, wechsel: uebergeben ? 1 : 0, fertigBei: uebergeben ? an : von, liegt: phase === "laeuft" && !an };
}

const ZU = new Set(["erledigt", "geprueft", "storniert", "verworfen"]);
/** Les tâches « kritisch » encore ouvertes d'un titulaire absent : elles vont droit à la direction, quel que soit leur poids en heures. */
export function eilige(ketten, profil) {
  if (!Array.isArray(ketten)) return null;
  const out = [];
  for (const e of ketten) {
    const k = e && e.kette; if (!k || k.abgebrochen || profil === "lohn") continue;
    const name = txt(k.kontext && k.kontext.folge && k.kontext.folge.modell && k.kontext.folge.modell.name) || "Ablauf";
    for (const z of liste(e.lage)) for (const t of liste(z && z.teile).length ? z.teile : [{ aufgabe: z && z.aufgabe, profil: z && z.aufgabe && z.aufgabe.besitzerRolle, titel: z && z.titel, k: 0 }]) {
      const a = t.aufgabe; if (!a || txt(t.profil) !== profil || txt(a.prioritaet) !== "kritisch" || ZU.has(txt(a.status))) continue;
      out.push({ id: `${txt(k.id)}#${z.nr}${t.k ? `.${t.k}` : ""}`, name, schritt: txt(t.titel) || txt(z.titel) });
    }
  }
  return out;
}
/** Le geste existant « Aufgabe zuweisen », prêt pour la direction. Le même titre deux fois : la main refuse (« schon offen »). */
export const eilAktion = (e, heute) => ({ id: "eil", art: "aufgabe.zuweisen", werte: { besitzerRolle: "chefin", titel: `Eilt: ${e.name}, ${e.schritt}`.slice(0, 140), deadline: heute, prioritaet: "kritisch", beschreibung: "Direkt an die Leitung, weil die zuständige Person abwesend ist." } });
