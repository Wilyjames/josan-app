// C2-PLAN-QUELLEN 1222 — R23 : l'âge d'une source se voit dans « Zeit › Quellen » (clé fix:planspiel_quellen_alter_1222, AUS par défaut).
// AVANT : une source lue il y a six semaines restait « gelesen » : ni l'heure de lecture ni la durée de validité n'arrivaient à la règle.
// AN : la durée vient de la table de l'app (v2/anschluss/maxAlter.js, clé concept:v2_maxalter_1219), l'heure de la vraie lecture
// (quellen/halten.js quand une valeur est gardée, sinon l'heure de la dernière ouverture). Aucun seuil écrit ici, aucune lecture.
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { maxAlterFuer } from "../../../../v2/anschluss/maxAlter.js";
import { quellenStand } from "../quellen/halten.js";

export const QUELLEN_ALTER_SCHALTER = "fix:planspiel_quellen_alter_1222";
export function quellenAlterAn(an = schalterAn) { try { return an(QUELLEN_ALTER_SCHALTER) === true; } catch { return false; } }

/** source de la ville → son nom dans la table des durées, et la partie du Leitstand dont l'heure peut être plus ancienne. */
export const ALTER_NAME = Object.freeze({ wochenplan: ["Wochenplan", "weeks"], durchfuehrung: ["Durchführung", "wahr.durch"], ln: ["Leistungsnachweise", "lnState"], freigabe: ["Freigabe", "istState"], bilanz: ["Bilanz", "lvMeldungen"], verlauf: ["Verlauf", "historie"] });
const minute = (iso) => { const t = Date.parse(iso || ""); return Number.isFinite(t) ? Math.floor(t / 60000) : null; };

/** L'heure de lecture d'une source, ISO ou null. */
function gelesenUm(q, teil, stadt) {
  const e = (Array.isArray(stadt) ? stadt : []).find((x) => x && x.quelle === "leitstand") || null;
  const t = e && Array.isArray(e.teile) ? e.teile.find((x) => x && x.teil === teil) : null;
  if (t) return t.gelesenAm || null;                       // partie gardée : SON heure (null = inconnue, jamais celle d'aujourd'hui)
  return (e && e.gelesenAm) || (q && q.baustellenNamenAm) || null;
}
/** Les lectures avec leur âge. AUS : la même liste. */
export function lesungenMitAlter(lesungen, q, { an = schalterAn, jetzt = Date.now(), tabelle = maxAlterFuer(), stadt = quellenStand() } = {}) {
  if (!quellenAlterAn(an) || !Array.isArray(lesungen)) return lesungen;
  return lesungen.map((l) => {
    const n = ALTER_NAME[l.name]; if (!n || !l.gelesen) return l;
    const iso = gelesenUm(q, n[1], stadt), stand = minute(iso), maxAlter = tabelle ? tabelle[n[0]] : null;
    return { ...l, standAm: iso, jetzt: Math.floor(jetzt / 60000), ...(stand != null ? { stand } : {}), ...(Number.isInteger(maxAlter) ? { maxAlter } : {}) };
  });
}
/** Une ville restée ouverte sans relecture vieillit aussi : la mémoire de « Zeit » se refait toutes les dix minutes. AUS : jamais (0). */
export const alterTakt = (an = schalterAn) => (quellenAlterAn(an) ? Math.floor(Date.now() / 600000) : 0);
