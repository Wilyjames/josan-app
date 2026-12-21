// ============================================================
//  AUTO-KOMM (14.12.2026) — clé `concept:dispo_nach_stunden_1214`. Fiche : docs/schalter/concept-dispo-nach-stunden-1214.md
//  Audit AUTO-GELD #98 (concept ch. 6, Dispoteam : « offene Anfragen nach Wirkung gereiht ») : Dispoteam › Anfragen ne
//  rangeait pas par heures en jeu (aucun appel nachStunden dans dispoteam ; seul Mitteilungen le faisait).
//
//  LA RÈGLE (AN), la même que verhalten/listenNachStunden.js (concept § 5, geste G3 : « toute liste se range par heures
//  en jeu ») : les heures en jeu d'une Anfrage = les heures planifiées de SA personne (maId, sinon le nom) dans les
//  14 prochains jours — c'est là que la réponse agit (comme msgsZwilling : l'objet d'une Anfrage est la Schicht à venir).
//  Heures nettes du plan (weekEinsaetze `net`, Schichten qui comptent : geplanteSchicht), sommées par `einsatzStunden`.
//  Tri : nachEffektSortieren (conceptReste/effekt.js, celui du Kompass, du Radar et des listes F5b) — heures décroissantes,
//  à heures égales l'ordre d'hier (stable), une ligne sans heures connues après, marquée « ohne Stundenwert ».
//  Le tri se fait DANS chaque bande de l'écran (la dringlichkeit d'hier reste la première clé).
//  AUS (absente, autre valeur, carte illisible) : les bandes d'hier, rendues telles quelles ; aucun texte ajouté.
//  PUR : aucune lecture (le plan arrive de l'écran), aucune écriture. Heures seulement, jamais un montant ; PAIE : rien.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { weekEinsaetze, geplanteSchicht } from "../../../lib/woche.js";
import { dayDate, isoDay, heuteIso } from "../../../lib/dates.js";
import { namensSchluessel } from "../../../lib/format.js";
import { nachEffektSortieren } from "../conceptReste/effekt.js";
import { einsatzStunden } from "./listenNachStunden.js";

export const DISPO_NACH_STUNDEN_SCHALTER = "concept:dispo_nach_stunden_1214";
/** Seul « an » allume ; toute erreur = AUS. */
export const dispoNachStundenAn = () => { try { return schalterAn(DISPO_NACH_STUNDEN_SCHALTER) === true; } catch { return false; } };

const VORLAUF = 14;
const plus = (t, n) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** Les Einsätze planifiés de heute à heute + 13 jours, par personne : clés id:<maId> et n:<nom>. */
export function einsaetzeJePerson(weeks = [], heute = "") {
  const m = new Map();
  if (!heute) return m;
  const bis = plus(heute, VORLAUF - 1);
  const add = (k, e) => { if (!k) return; const l = m.get(k) || []; l.push(e); m.set(k, l); };
  for (const w of Array.isArray(weeks) ? weeks : []) {
    let l;
    try { l = weekEinsaetze(w); } catch { l = []; }
    for (const e of l) {
      if (!geplanteSchicht(e)) continue;
      const d = dayDate(w.monday, e.tag); const iso = d ? isoDay(d) : "";
      if (!iso || iso < heute || iso > bis) continue;
      if (e.maId) add(`id:${e.maId}`, e);
      if (e.name) add(`n:${namensSchluessel(e.name)}`, e);
    }
  }
  return m;
}

/** Les heures en jeu d'une ligne de la file (null : inconnues — pas de personne, ou rien au plan). */
export function anfrageStunden(z, jePerson) {
  if (!z || !jePerson) return null;
  const l = [...new Set([...(z.maId ? jePerson.get(`id:${z.maId}`) || [] : []), ...(z.maName ? jePerson.get(`n:${namensSchluessel(z.maName)}`) || [] : [])])];   // une Schicht comptée une fois
  return einsatzStunden(l);
}

/** Les bandes de l'écran (gruppiereWarteschlange) rangées par heures en jeu. AUS ou plan non lu : les bandes d'hier. */
export function dispoBaender(baender, weeks, heute = undefined) {
  if (!dispoNachStundenAn() || !Array.isArray(baender) || !Array.isArray(weeks)) return baender;
  const jePerson = einsaetzeJePerson(weeks, heute || heuteIso());
  return baender.map((g) => {
    const zeilen = (g.zeilen || []).map((z) => ({ ...z, dispoStunden: anfrageStunden(z, jePerson) }));
    return { ...g, zeilen: nachEffektSortieren(zeilen, (z) => z.dispoStunden), nachWirkung: true };
  });
}

const zahl = (h) => String(Math.round(h * 10) / 10).replace(".", ",");
/** Le texte d'une ligne rangée (AN) : « 24 Std. im Plan » / « ohne Stundenwert » ; AUS (ligne non rangée) : null. */
export const dispoStundenText = (z) => (!z || !("dispoStunden" in z) ? null : z.dispoStunden == null ? " · ohne Stundenwert" : ` · ${zahl(z.dispoStunden)} Std. im Plan`);
/** Le complément d'en-tête d'une bande rangée (AN) ; AUS : null. */
export const dispoBandText = (g) => (g && g.nachWirkung ? " · nach Wirkung" : null);
