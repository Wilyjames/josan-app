// ============================================================
//  HOTFIX 15.12.2026 (REPRISE, restes des 15 corrections) — clé client `hotfix:rest_1215`.
//  Fiche : docs/schalter/hotfix-rest-1215.md. AFFICHAGE ET LECTURE SEULS : aucun calcul d'hier ne change, rien n'est écrit.
//   · R26/R53 (correction 11) — l'en-tête « Übersicht » du Digitaler Zwilling disait « N Tage offen im Zeitraum » en
//     comptant la journée en cours (pas encore due) : il sépare désormais les jours déjà dus de ceux d'aujourd'hui ;
//   · R28 (comme la correction 14) — « Vorhersage gegen Ist » ne montre plus la valeur d'un autre jour pendant la lecture
//     (jeton de période de src/lib/hotfixPeriode1215.js) ;
//   · VerbrauchWoche — l'« Abweichung » dit sa base (la Schätzung en €), sa semaine (KW) et son unité (%) ; sans
//     Schätzung complète : « nicht gemessen » au lieu de « — » ;
//   · R56 (correction 12) — la carte de l'autopilote sépare, d'après le protocole (netz_zwilling_verlauf, déjà lu par la
//     Steuerung, paie exclue par le serveur), les Erinnerungen, les Vorgänge touchés et les Vorgänge abgeschlossen du jour.
//  AUS (absente, « aus », autre valeur, carte illisible) : rien n'est appelé, rien n'est lu — l'app d'aujourd'hui, à l'octet.
//  Pur : aucun React, aucun DOM ; ne lève jamais.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { euro } from "./format.js";
import { kwText } from "./hotfixLesbar1215.js";

export const REST_SCHALTER = "hotfix:rest_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function restAn() {
  try { return schalterAn(REST_SCHALTER) === true; } catch { return false; }
}

export const NICHT_GEMESSEN = "nicht gemessen";
const zahlDe = (n) => Number(n).toLocaleString("de-DE");
const tage = (n) => `${zahlDe(n)}\u00a0${n === 1 ? "Tag" : "Tage"}`;

// ------------------------------------------------------------ R26/R53 · Übersicht du Digitaler Zwilling
/**
 * Le statut orange de l'Übersicht. `g` : le total (teamKennzahlen ; `heuteOffen` = les jours d'aujourd'hui parmi les
 * offen) ; `offen` : les offene Tage. AN et compte du jour lu : « 3 Tage überfällig · 2 heute noch offen » (seulement des
 * jours d'aujourd'hui : « 2 heute noch offen, noch nicht fällig »). AUS, ou compte du jour absent : `alt`, le texte d'hier.
 */
export function uebersichtOffenText(g, offen, alt) {
  try {
    if (!restAn() || !g || !Number.isInteger(g.heuteOffen) || !Number.isFinite(Number(offen)) || !(Number(offen) > 0)) return alt;
    const n = Number(offen), h = Math.max(0, Math.min(g.heuteOffen, n)), ue = n - h;
    if (!ue) return `${zahlDe(h)} heute noch offen, noch nicht fällig`;
    return [`${tage(ue)} überfällig`, h ? `${zahlDe(h)} heute noch offen` : ""].filter(Boolean).join(" · ");
  } catch { return alt; }
}

// ------------------------------------------------------------ VerbrauchWoche · l'Abweichung
/**
 * Le cadre de l'Abweichung d'une ligne : « von 80,00 € Schätzung · KW 50 ». `z` : la ligne (wochenVerbrauch) ; `montag` :
 * le premier jour ISO de la semaine. Sans Schätzung lisible : "".
 */
export function abweichungRahmen(z, montag) {
  try {
    const eur = z && z.schaetzung ? Number(z.schaetzung.eur) : NaN;
    if (!Number.isFinite(eur) || !(eur > 0)) return "";
    return [`von ${euro(eur)} Schätzung`, kwText(montag)].filter(Boolean).join(" · ");
  } catch { return ""; }
}

/** Pourquoi une Abweichung n'est pas mesurée (la ligne n'a pas de Schätzung complète) : un mot, jamais un chiffre. */
export function abweichungGrund(z) {
  const s = z && z.schaetzung;
  if (!s || !s.fahrten) return "keine Fahrt im Plan";
  if (!s.vollstaendig) return "Schätzung unvollständig";
  return "Schätzung 0,00 €";
}

/** L'alerte de l'en-tête : « (+12,5 % · KW 50) » — la semaine de chaque dépassement (l'alerte en regarde deux). */
export function alarmKw(weeks, weekTag, wochenTageVon) {
  try {
    const w = (weeks || []).find((x) => x && x.tag === weekTag);
    const t = w && typeof wochenTageVon === "function" ? wochenTageVon(w) : [];
    return t.length ? kwText(t[0]) : "";
  } catch { return ""; }
}

// ------------------------------------------------------------ R56 · la carte de l'autopilote
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const tagVon = (ts, berlinTag) => { try { return ts ? berlinTag(ts) : ""; } catch { return ""; } };

/**
 * Ce que le protocole du jour dit, séparé (R56 : « zwei Erinnerungen, ein Vorgang, null abgeschlossen ») :
 *   erinnert      : les Erinnerungen faites par l'autopilote aujourd'hui (aktion « erinnern », ausgeführt, pas simulées) ;
 *   vorgaenge     : les Vorgänge distincts que ces actions du jour ont touchés ;
 *   offen         : parmi eux, ceux qui sont encore ouverts ;
 *   abgeschlossen : les Vorgänge fermés aujourd'hui (par l'autopilote ou par une personne).
 * `verlauf` : la réponse de netz_zwilling_verlauf (aktionen, vorgaenge) ; `heute` : le jour de Berlin ; `berlinTag` :
 * lib/dates.js. Illisible, refusé ou sans les deux listes : null (« nicht gemessen », jamais 0).
 */
export function autopilotTeile(verlauf, heute, berlinTag) {
  try {
    if (!istObj(verlauf) || typeof verlauf.fehler === "string" || !Array.isArray(verlauf.aktionen) || !Array.isArray(verlauf.vorgaenge)) return null;
    if (typeof heute !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(heute) || typeof berlinTag !== "function") return null;
    const heuteAkt = verlauf.aktionen.filter((a) => istObj(a) && a.zustand === "ausgefuehrt" && a.simuliert !== true && a.durch_motor === true && tagVon(a.erledigt_am, berlinTag) === heute);
    const ids = new Set(heuteAkt.map((a) => a.vorgang_id).filter((x) => typeof x === "string" && x));
    const stand = new Map(verlauf.vorgaenge.filter(istObj).map((v) => [v.id, v]));
    return {
      erinnert: heuteAkt.filter((a) => a.aktion === "erinnern").length,
      vorgaenge: ids.size,
      offen: [...ids].filter((id) => !stand.has(id) || stand.get(id).stand !== "geschlossen").length,
      abgeschlossen: verlauf.vorgaenge.filter((v) => istObj(v) && v.stand === "geschlossen" && tagVon(v.geschlossen_am, berlinTag) === heute).length,
    };
  } catch { return null; }
}

/** Les trois tuiles de la carte (libellé, valeur ou null, pied). `t` : autopilotTeile(…) ; `laedt` : lecture en cours. */
export function autopilotTeileZahlen(t, laedt = false) {
  const leer = laedt ? "wird gelesen" : "Protokoll nicht gelesen";
  return [
    { key: "erinnert", label: "Erinnerungen heute", wert: t ? t.erinnert : null, fuss: t ? "laut Protokoll, verschickt vom Netz" : leer },
    { key: "vorgaenge", label: "Vorgänge betroffen", wert: t ? t.vorgaenge : null, fuss: t ? (t.vorgaenge ? `${zahlDe(t.offen)} davon noch offen` : "heute kein Vorgang") : leer },
    { key: "abgeschlossen", label: "Vorgänge abgeschlossen", wert: t ? t.abgeschlossen : null, fuss: t ? "heute, laut Protokoll" : leer },
  ];
}
