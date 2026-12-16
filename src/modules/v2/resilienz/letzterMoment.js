// ============================================================
//  V2 · L5 RÉSILIENCE (T-C) · letzterMoment.js — LES DERNIERS INSTANTS ENCORE UTILES (concept 8.4, 8.3 « Marge de temps »).
//   Depuis l'heure de début de service, on déduit à rebours : la marge retenue, le trajet, la préparation, puis les
//   validations successives. Des activités PARALLÈLES (une étape = une liste) comptent pour la plus longue.
//   Une échéance de devis ou de réservation (frist) peut imposer une DÉCISION plus tôt.
//   On distingue : la limite de DÉCISION (entscheidungBis) et le DÉPART PHYSIQUE (spaetesterStart : début de la première
//   étape physique ; abfahrt : début du trajet).
//   Marge = dernier instant utile − heure courante (jetzt est TOUJOURS donné : aucune horloge lue ici).
//   Calcul en minutes epoch (instants absolus) ; affichage en heure locale Europe/Berlin (kern/zeit.js) : une nuit qui
//   traverse le lundi reste UNE mission, la nuit du changement d'heure garde les vraies durées (R05).
//  PUR : kern seulement.
// ============================================================
import { berlinTeile, stundenText } from "../kern/index.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const ganz = (n) => Number.isInteger(n) && n >= 0;
export const ARTEN = Object.freeze(["freigabe", "vorbereitung", "fahrt", "sonstig"]);

/** « 20:15 (Mo 14.12.) » en heure de Berlin. */
export function uhrText(minute) {
  const t = berlinTeile(minute);
  return `${t.uhr} Uhr (${t.tag.slice(8, 10)}.${t.tag.slice(5, 7)}.)`;
}

const dauerVon = (stufe) => (Array.isArray(stufe) ? Math.max(0, ...stufe.map((s) => s.dauerMin)) : stufe.dauerMin);

/**
 * @param o.beginn   début du service (minute epoch)
 * @param o.stufen   étapes DANS L'ORDRE chronologique : { name, art, dauerMin } ou [ {…}, {…} ] pour des activités parallèles.
 *                   Les « freigabe » (validations) viennent d'habitude avant la première étape physique.
 * @param o.margeMin marge retenue avant le début (défaut 0)
 * @param o.fristen  [{ name, bis (minute epoch) }] fins de devis / options / réservations
 * @param o.jetzt    heure courante (minute epoch), facultative
 * @returns { zustand, entscheidungBis, spaetesterStart, abfahrt, bindend, margeMin, schritte[], text, gruende[] }
 */
export function letzterMoment({ beginn, stufen = [], margeMin = 0, fristen = [], jetzt = null } = {}) {
  if (!Number.isInteger(beginn)) return { zustand: "zu_bestaetigen", gruende: ["Daten fehlen: Dienstbeginn"] };
  const fehlt = [];
  for (const s of liste(stufen).flat()) if (!s || !ganz(s.dauerMin)) fehlt.push(`Dauer von „${(s && s.name) || "?"}“`);
  if (!ganz(margeMin)) fehlt.push("Marge");
  if (fehlt.length) return { zustand: "zu_bestaetigen", gruende: [`Daten fehlen: ${fehlt.join(", ")}`] };

  // à rebours, depuis le début du service
  const schritte = [];
  let t = beginn - margeMin;
  for (let i = liste(stufen).length - 1; i >= 0; i -= 1) {
    const st = stufen[i], d = dauerVon(st);
    t -= d;
    const teile = Array.isArray(st) ? st : [st];
    schritte.unshift({ namen: teile.map((x) => x.name), art: teile[0].art || "sonstig", parallel: teile.length > 1, start: t, dauerMin: d,
      startText: uhrText(t), laengste: Array.isArray(st) ? teile.reduce((a, b) => (b.dauerMin > a.dauerMin ? b : a)).name : teile[0].name });
  }
  const erster = schritte[0] ? schritte[0].start : beginn - margeMin;
  const physisch = schritte.filter((s) => s.art !== "freigabe");
  const spaetesterStart = physisch.length ? physisch[0].start : beginn - margeMin;
  const fahrt = schritte.find((s) => s.art === "fahrt");
  const abfahrt = fahrt ? fahrt.start : null;

  // la décision : avant la première étape (validations comprises), ou avant la première échéance si elle est plus tôt
  const fr = liste(fristen).filter((f) => f && Number.isInteger(f.bis)).sort((a, b) => a.bis - b.bis);
  const frueheste = fr[0] || null;
  const bindend = frueheste && frueheste.bis < erster ? { art: "frist", name: frueheste.name, bis: frueheste.bis } : { art: "ablauf", name: schritte[0] ? schritte[0].namen.join(" + ") : "Dienstbeginn", bis: erster };
  const entscheidungBis = bindend.bis;
  const marge = Number.isInteger(jetzt) ? entscheidungBis - jetzt : null;
  const zustand = marge == null ? "zu_bestaetigen" : marge < 0 ? "nicht_moeglich" : "bereit";
  const text = [
    `Entscheidung spätestens ${uhrText(entscheidungBis)}${bindend.art === "frist" ? ` — ${bindend.name} läuft dann ab` : ""}.`,
    `Losgehen spätestens ${uhrText(spaetesterStart)}${abfahrt != null ? `, Abfahrt ${uhrText(abfahrt)}` : ""}.`,
    marge == null ? "Restzeit nicht gemessen (keine aktuelle Uhrzeit übergeben)." : marge < 0 ? `Diese Option ist seit ${stundenText(-marge)} abgelaufen.` : `Noch ${stundenText(marge)} Zeit für die Entscheidung.`,
  ];
  return { zustand, entscheidungBis, spaetesterStart, abfahrt, bindend, margeMin: marge, dienstbeginn: beginn, schritte, text, gruende: [] };
}

/** Plusieurs options de repli triées par marge (la plus urgente d'abord) ; les expirées à la fin, marquées. */
export function optionenNachDringlichkeit(optionen = [], jetzt) {
  return liste(optionen).map((o) => ({ ...o, lm: letzterMoment({ ...o, jetzt }) }))
    .sort((a, b) => {
      const rang = (m) => (m == null ? 2 : m < 0 ? 1 : 0);
      const ma = a.lm.margeMin, mb = b.lm.margeMin;
      return rang(ma) - rang(mb) || (rang(ma) === 0 ? ma - mb : 0) || String(a.id || "").localeCompare(String(b.id || ""));
    });
}
