// ============================================================
//  V2 · AUDIT 10.4 · pflichtAlarm.js — fix:v2_mz_pflicht_alarm_1220 (compte 3, 20.12.2026), concept §10.4 l.789 :
//  « Une alerte obligatoire urgente conserve sa priorité indépendamment de cette limite d'affichage » (au plus trois actions).
//  Fichier VOISIN : erster.js et schalter.js restent à l'octet (gardés par mz-audit104-1218 contre f66f78b5fa) ; ce fichier
//  reçoit le premier écran calculé par `ersterSchirm` et y range les alertes obligatoires (« Meine Signale », `daten.signale`).
//  `pflicht` (booléen) et `frist` (jour ISO) sont lus TELS QUELS ; absents → « nicht gelesen », jamais devinés.
//  AUS (clé absente, illisible, toute valeur ≠ « an ») : `mitPflichtAlarm` rend l'objet reçu (même référence), rien n'est lu.
//  PUR : aucune écriture, aucun réseau, aucune horloge (`heute` est passé), aucune paie, aucun motif d'absence.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { PRIO_MAX } from "./erster.js";

export const V2_MZ_PFLICHT_ALARM = "fix:v2_mz_pflicht_alarm_1220";
export const v2MzPflichtAlarmAn = () => { try { return schalterAn("fix:v2_mz_pflicht_alarm_1220") === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v)).trim();
const iso = (v) => (/^\d{4}-\d{2}-\d{2}/.test(txt(v)) ? txt(v).slice(0, 10) : null);
const datumVoll = (d) => (d ? `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}` : "");
// le tri de erster.js (copie exacte de `ordnen`, non exporté), précédé de l'alerte obligatoire urgente
const ordnen = (a, b) => (b.dringend - a.dringend) || (b.ueberfaellig - a.ueberfaellig)
  || String(a.frist || "9999").localeCompare(String(b.frist || "9999")) || (a.key < b.key ? -1 : 1);
const ordnenPflicht = (a, b) => (!!b.pflichtDringend - !!a.pflichtDringend) || ordnen(a, b);

/** Une alerte obligatoire → la forme commune de erster.js. Urgente = échéance passée ou aujourd'hui (règle de `zugewiesen`). */
function alarm(g, heute, i) {
  const frist = iso(g.frist);
  const h = iso(heute);
  const ueberfaellig = !!(frist && h && frist < h);
  const pflichtDringend = !!(frist && h && frist <= h);
  return {
    key: `alarm:${txt(g.typ) || i}`, art: "alarm", titel: "Pflicht-Alarm", funktion: txt(g.funktion),
    fristText: frist ? `Frist ${datumVoll(frist)}` : "Frist: nicht gelesen",
    ergebnis: "Alarm bearbeitet", dringend: pflichtDringend, ueberfaellig, frist,
    pflicht: true, pflichtDringend, anker: "mein-zwilling.signale", verb: "Alarm prüfen",
  };
}

/** Les alertes OBLIGATOIRES lisibles + la ligne de lecture. Une alerte sans `pflicht` booléen, ou une obligatoire sans `frist`,
 *  rend la lecture incomplète : « Pflicht-Alarme: nicht gelesen (…) ». → { alarme, text, gelesen } */
export function pflichtAlarme(daten, heute) {
  const d = daten && typeof daten === "object" && !daten.fehler ? daten : null;
  if (!d || !Array.isArray(d.signale)) return { alarme: [], text: "Pflicht-Alarme: nicht gelesen", gelesen: false };
  const sig = d.signale.filter((g) => g && typeof g === "object");
  const ohnePflicht = sig.filter((g) => typeof g.pflicht !== "boolean").length;
  const ohneFrist = sig.filter((g) => g.pflicht === true && !iso(g.frist)).length;
  const alarme = sig.map((g, i) => (g.pflicht === true ? alarm(g, heute, i) : null)).filter(Boolean);
  const fehlt = [ohnePflicht ? "Pflicht" : null, ohneFrist ? "Frist" : null].filter(Boolean);
  const text = fehlt.length ? `Pflicht-Alarme: nicht gelesen (${fehlt.join(", ")})`
    : alarme.length ? `Pflicht-Alarme: ${alarme.length}` : "Pflicht-Alarme: keine";
  return { alarme, text, gelesen: fehlt.length === 0 };
}

/**
 * Range les alertes dans un premier écran déjà calculé (`ersterSchirm`). Exact : `s.prioritaer` est le début de la liste triée
 * de erster.js (toutes les urgentes, puis au moins PRIO_MAX) ; les éléments cachés (`s.weitere`) viennent après lui dans le tri,
 * donc la nouvelle tête ne prend jamais un élément caché. L'alerte obligatoire urgente passe en tête et n'est jamais coupée ;
 * ce qui sort de la tête est compté dans « Weitere » : rien ne disparaît.
 */
export function pflichtEinordnen(s, pa) {
  if (!s || typeof s !== "object" || !Array.isArray(s.prioritaer)) return s;
  const sichtbar = [...s.prioritaer, ...pa.alarme].sort(ordnenPflicht);
  const n = Math.max(PRIO_MAX, sichtbar.filter((a) => a.dringend).length);
  const prioritaer = sichtbar.slice(0, n);
  const eigene = (Number.isInteger(s.eigene) ? s.eigene : s.prioritaer.length) + pa.alarme.length;
  const weitere = eigene - prioritaer.length;
  const mit = eigene > 0;
  return {
    ...s,
    satz: mit ? `${eigene} ${eigene === 1 ? "eigener Schritt" : "eigene Schritte"} heute offen` : s.satz,
    listeTxt: `${s.listeTxt} · ${pa.text}`,
    eigene, prioritaer, weitere,
    aktion: mit ? "Meine Aufgaben öffnen" : s.aktion,
    gebraucht: mit && prioritaer.length ? prioritaer[0].anker : s.gebraucht,
    pflichtText: pa.text, pflichtGelesen: pa.gelesen,
  };
}

/** L'hôte (HeuteZuerst.jsx) : AUS → `s` lui-même (même référence) ; AN → le premier écran avec ses alertes obligatoires. */
export function mitPflichtAlarm(s, daten, heute) {
  if (!v2MzPflichtAlarmAn()) return s;
  return pflichtEinordnen(s, pflichtAlarme(daten, heute));
}
