// ============================================================
//  GF-20 · K23.13b (train 41, C1a, M2.a2-durch, 14.11.2026 ; source feat/qcm-g1 @25a02790c4,
//  partie K23.13b seule, réécrite sur le gel 39). Décision : « Les chiffres de la tuile du
//  service joints automatiquement, sans saisie ».
//
//  Un Bericht porte des Kennzahlen (`berichtSpeichern` les garde, `berichtKennzahlen` et le
//  BerichtLeser les lisent), mais aucun écran ne les produisait. Sous
//  read_from["koordination:bericht_kennzahlen"] = "an", le formulaire du Bericht joint les
//  chiffres de la TUILE de l'Abteilung, pris à l'envoi, en lecture seule. AUS (défaut) : le
//  formulaire d'aujourd'hui, rien joint.
//
//  CE QUI N'EST PAS MESURÉ N'ENTRE PAS : une clé absente reste absente, jamais un zéro (K23.16).
//  Ce fichier vit à part pour ne pas écrire dans koordination/logic.js (GF-19 y a écrit après
//  GF-07) ; les clés sont celles que `abteilungsKacheln` lit dans son monde `d`.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { computeWeek } from "../../lib/woche.js";
import { KACHEL_NICHT_GEMESSEN_SCHALTER } from "./logic.js";
import { belegFehlt } from "../kraftstoff/logic.js";
import { wartungFaellig, kfzKostenSumme } from "../fuhrpark/logic.js";
import { nichtPlanbar, kostenSumme, laeuftAbListe } from "../verwaltung/logic.js"; import { nurBeantwortet } from "../verwaltung/medizinUrteil.js";
import { materialKachel } from "../material/logic.js";
import { lnManagementListe, mgmtBilanz } from "../ln/management.js";

export const BERICHT_KENNZAHLEN_SCHALTER = "koordination:bericht_kennzahlen";

/** Le seul lecteur de l'interrupteur (AUS par défaut, et en cas d'erreur). */
export function berichtKennzahlenAn() {
  try { return schalterAn(BERICHT_KENNZAHLEN_SCHALTER) === true; } catch { return false; }
}

/** Les clés de la tuile de chaque Abteilung, dans l'ordre où elle les montre. */
export const KACHEL_KENNZAHLEN = Object.freeze({
  einsatzleiter: Object.freeze(["schichten", "unbestaetigt", "stellungnahmen"]),
  kraftstoff: Object.freeze(["betrag", "offen", "belegeFehlen"]),
  fuhrpark: Object.freeze(["kfzKosten", "fahrzeuge", "tuevFaellig"]),
  verwaltung: Object.freeze(["kosten", "nichtPlanbar", "dokLaeuftAb"]),
  lohn: Object.freeze(["summe", "mitarbeiter", "stunden"]),
  lnb: Object.freeze(["offen", "gesamt", "abgelehnt"]),
  material: Object.freeze(["positionen", "radar", "nachbestellen"]),
  statistiker: Object.freeze(["gewinn", "plus", "minus", "ohneErloes"]),
});

/** Les Kennzahlen d'un Bericht, prises de la tuile. Ne garde que les nombres finis (`0` entre :
 *  c'est une mesure) ; `null` quand rien n'est mesuré ou que l'Abteilung n'a pas de tuile. */
export function kachelKennzahlen(abteilung, gemessen = {}) {
  const schluessel = KACHEL_KENNZAHLEN[String(abteilung || "").trim()];
  if (!schluessel) return null;
  const g = gemessen && typeof gemessen === "object" ? gemessen : {};
  const out = {};
  for (const k of schluessel) {
    const v = g[k];
    if (typeof v !== "number" || !Number.isFinite(v)) continue;
    out[k] = v;
  }
  return Object.keys(out).length ? out : null;
}

/** Les Schichten de la tuile Einsatzleitung, par la même règle que le Zahlen-Cockpit : sous
 *  gf:kachel_nicht_gemessen (GF-08), le prévu ; sinon `computeWeek(week).schichten`. */
export function einsatzSchichtenWieKachel(week) {
  if (!week) return undefined;
  let geplant;
  try { geplant = schalterAn(KACHEL_NICHT_GEMESSEN_SCHALTER) === true; } catch { geplant = false; }
  return geplant ? computeWeek(week, (e) => e.ab || e.gm, { basis: "geplant" }).schichten : computeWeek(week).schichten;
}

/** Le monde de la tuile, tel que CET écran l'a lu. Chaque bloc ne nomme que ce qu'il a lu ;
 *  `undefined` ou un bloc vide = pas mesuré. L'argent agrégé de la direction (Lohn de l'année,
 *  Gewinn du Statistiker, Betrag Kraftstoff) n'est pas lu ici : sa clé reste absente.
 *  `lt` Leitstand, `vw` Verwaltung, `fp` Fuhrpark, `mat` Material, `ub` Unbestätigt : les
 *  objets des hooks de la maison. */
export function berichtKachelWelt({ week = null, lnState = null, dokumente = null, mitarbeiter = null, data = null, lt = {}, vw = {}, fp = {}, mat = {}, ub = {}, jetzt = new Date() } = {}) {
  const anfragen = lt.anfragen || [];
  const weeks = (data && Array.isArray(data.weeks)) ? data.weeks : null;
  const sd = (data && data.stammdaten) || null;
  const ma = mitarbeiter || [];
  return {
    einsatzleiter: {
      schichten: einsatzSchichtenWieKachel(week),
      unbestaetigt: (week && !ub.laedt && typeof ub.badge === "number") ? ub.badge : undefined,
    },
    kraftstoff: lt.laedt ? {} : {
      offen: anfragen.filter((a) => a.status === "eingereicht").length,
      belegeFehlen: anfragen.filter((a) => belegFehlt(a)).length,
    },
    fuhrpark: fp.geladen ? {
      kfzKosten: kfzKostenSumme(fp.kfzKosten),
      fahrzeuge: (fp.fahrzeuge || []).length,
      tuevFaellig: wartungFaellig(fp.fahrzeuge, jetzt).length,
    } : {},
    verwaltung: vw.laedt ? {} : {
      kosten: kostenSumme(vw.kostenPositionen),
      nichtPlanbar: (nurBeantwortet(nichtPlanbar(ma, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, jetzt, sd)) || {}).length,   // sans réponse du serveur : pas mesuré
      dokLaeuftAb: laeuftAbListe(vw.maDokumente, vw.dokumentTypen, ma, jetzt).length,
    },
    lohn: { mitarbeiter: ma.length || undefined },
    lnb: week ? (() => { const b = mgmtBilanz(lnManagementListe(week, lnState || {}, sd, dokumente, jetzt));
      return { offen: b.ohneLn, gesamt: b.gesamt, abgelehnt: b.abgelehnt }; })() : {},
    // Sans inventaire QR, `nachbestellen` voudrait les seuils de la direction : pas de chiffre.
    material: (!mat.laedt && weeks && (mat.inventar || []).length)
      ? (() => { const k = materialKachel(weeks, { inventar: mat.inventar, bewegungen: mat.bewegungen, now: jetzt });
        return { positionen: k.positionen, radar: k.radar, nachbestellen: k.nachbestellen }; })()
      : {},
    statistiker: {},
  };
}
