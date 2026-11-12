// ============================================================
//  DOKUMENTATION — LES RÈGLES DES AUFFÄLLIGKEITEN (pur, sans I/O).
//
//  ORDRE DE LE PROPRIÉTAIRE (12.09.2026, Wortlaut 197, décision ⑥) : « les seuils des
//  Auffälligkeiten valent 7 jours pour un Leistungsnachweis, 14 pour un
//  Tankbeleg, 30 pour un article chez un Mitarbeiter, 3 pour une Ausgabe in
//  Prüfung, 30 pour l'échéance TÜV, réglables par la Geschäftsführung ».
//
//  Ce fichier est la SEULE table des seuils. Le livre de chaque Abteilung
//  (`buecher/*.js`) reçoit `schwellen(...)` et ne recopie aucun nombre ; la
//  Geschäftsführung règle les valeurs dans `state:dokumentation_regeln`
//  (repository.js#regelnLesen / regelnSpeichern) ; ce qui n'y est pas réglé
//  garde sa valeur standard, et une valeur absurde (négative, non numérique)
//  retombe sur le standard plutôt que d'éteindre une règle en silence.
// ============================================================
import { tagVon } from "./logic.js";

/** Les seuils, en jours sauf mention — chacun porte son libellé allemand
 *  (l'écran de la Geschäftsführung les nomme) et sa valeur standard. */
export const SCHWELLEN = [
  { id: "lnTage", label: "Leistungsnachweis fehlt nach (Tage)", standard: 7 },
  { id: "tankbelegTage", label: "Tankbeleg fehlt nach Auszahlung (Tage)", standard: 14 },
  { id: "materialTage", label: "Artikel beim Mitarbeiter länger als (Tage)", standard: 30 },
  { id: "ausgabePruefungTage", label: "Ausgabe in Prüfung länger als (Tage)", standard: 3 },
  { id: "tuevTage", label: "TÜV fällig in (Tage)", standard: 30 },
  { id: "anfrageTage", label: "Anfrage ohne Entscheidung nach (Tage)", standard: 5 },
  { id: "panneTage", label: "Panne ohne Kostenschätzung nach (Tage)", standard: 3 },
  { id: "problemTage", label: "Problem offen länger als (Tage)", standard: 7 },
  { id: "differenzEuro", label: "Kraftstoff-Differenz ab (Euro)", standard: 20 },
  { id: "dokumentTage", label: "Dokument läuft ab in (Tage)", standard: 30 },
];

export const SCHWELLEN_STANDARD = Object.fromEntries(SCHWELLEN.map((s) => [s.id, s.standard]));

/** Les seuils effectifs : le standard, recouvert par ce que la Geschäftsführung
 *  a réglé — tout nombre fini et NON NÉGATIF, zéro compris.
 *
 *  16.10.2026 · BUGS-947 S117-3 — LE COMMENTAIRE DISAIT « POSITIF » ET LE
 *  CODE ACCEPTAIT ZÉRO. C'est le commentaire qui avait tort, et non le code :
 *  zéro est un réglage qui a un sens — « alerte-moi dès le jour même » au
 *  lieu de « sept jours avant » — et `schwellenFehler` ne refuse d'ailleurs
 *  que les négatifs, donc l'écran le laisse régler. Passer à `v > 0` aurait
 *  RETIRÉ ce réglage à la Geschäftsführung pour faire taire un commentaire.
 *  Ce qui le trahissait vraiment vit en aval : les livres lisaient
 *  `Number(schwellen.x) || 7`, et zéro y retombait sur le standard (S112-7,
 *  corrigé par `buecher/_gemeinsam.js#schwelle`). */
export function schwellen(einstellungen = null) {
  const out = { ...SCHWELLEN_STANDARD };
  const roh = (einstellungen && typeof einstellungen === "object") ? einstellungen : {};
  for (const s of SCHWELLEN) {
    const r = roh[s.id]; const v = r == null || r === "" ? NaN : Number(r);   // rev-dokumentation 8 : vide/null = le standard (« Leer = Standardwert »), jamais 0 — la règle exacte de `_gemeinsam.js#schwelle`
    if (Number.isFinite(v) && v >= 0) out[s.id] = v;
  }
  return out;
}

/** Le refus d'un réglage, en toutes lettres (un refus exige son motif). */
export function schwellenFehler(patch = {}) {
  for (const [k, v] of Object.entries(patch || {})) {
    const s = SCHWELLEN.find((x) => x.id === k);
    if (!s) return `Unbekannte Schwelle: ${k}`;
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0) return `${s.label}: keine gültige Zahl`; if (/Tage$/.test(s.id) && !Number.isInteger(n)) return `${s.label}: nur ganze Tage`;   // P068-F5 (11.11) : `tageZwischen` compte des jours entiers — « 5.5 » ne se comparait jamais comme on le croit ; l'Euro garde ses centimes
  }
  return null;
}

/** Jours entiers entre deux jours ISO (bornes en jours, jamais en heures :
 *  une Auffälligkeit se compte en journées de travail, pas en secondes). */
export function tageZwischen(vonIso, bisIso) {
  const a = tagVon(vonIso), b = tagVon(bisIso);
  if (!a || !b) return null;
  const da = new Date(a + "T00:00:00"), db = new Date(b + "T00:00:00");
  return Math.round((db.getTime() - da.getTime()) / 86400000);
}

/** « Depuis n Tagen » — le texte que porte une Auffälligkeit, sans inventer un
 *  nombre quand la date manque. */
export function seitText(vonIso, stichtag) {
  const n = tageZwischen(vonIso, stichtag);
  if (n == null) return "";
  if (n <= 0) return "heute";
  return n === 1 ? "seit 1 Tag" : `seit ${n} Tagen`;
}

/** Une Auffälligkeit : la règle qui l'a levée, l'objet, la date depuis
 *  laquelle elle attend, le texte. Le livre les range sous « Auffälligkeiten »
 *  et les compte en Kennzahl. */
export function auffaelligkeit({ regel, objekt = "", seit = "", text, tag = "" } = {}) {
  return { regel: String(regel || ""), objekt: String(objekt || ""),
    seit: tagVon(seit) || "", tag: tagVon(tag) || tagVon(seit) || "", text: String(text || "") };
}
