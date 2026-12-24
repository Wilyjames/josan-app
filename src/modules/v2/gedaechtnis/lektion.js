// ============================================================
//  V2 · L6 GEDÄCHTNIS · lektion.js (T-D, vague 2) — LA FICHE D'UNE LEÇON (concept §15.2), logique seulement.
//  Une leçon contient : question, type d'incident, conditions comparables, action, cas exclus, nombre de cas évaluables,
//  résultats défavorables, effet observé (avec dispersion si disponible), date de révision, responsable métier (un PROFIL).
//  Règles : un cas non clôturé ou sans donnée ne devient JAMAIS un succès ; il est exclu et nommé. Un ajustement de seuil
//  est d'abord rejoué sur l'historique, puis observé sur de nouvelles situations ; l'ancienne valeur et les résultats qui
//  ont motivé le changement sont gardés ; l'adoption suit les niveaux de la maison (jamais seule ici).
//  PUR : importe seulement v2/kern et ./lesen/register.js (pur).
// ============================================================
import { stundenText } from "../kern/zeit.js";
import { PROFILE } from "./lesen/register.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const NICHT = "nicht gemessen";
const quantil = (s, q) => { const i = (s.length - 1) * q, u = Math.floor(i), o = Math.ceil(i); return s[u] + (s[o] - s[u]) * (i - u); };

/**
 * faelle : [{ id, abgeschlossen: bool, guenstig: bool|null, minuten?: number|null, vergleichbar?: bool, grund? }]
 * → { frage, vorfall, bedingungen, aktion, verantwortlich, revisionAm, auswertbar, ausgeschlossen, guenstig, unguenstig,
 *     effekt: { median, p10, p90, streuung } | "nicht gemessen", vollstaendig, fehlt, text }
 */
export function lektionAnlegen({ frage, vorfall, bedingungen = [], aktion, verantwortlich, revisionAm = null, faelle = [] } = {}) {
  const fehlt = [];
  for (const [k, v] of [["frage", frage], ["vorfall", vorfall], ["aktion", aktion]]) if (!txt(v)) fehlt.push(k);
  if (!(Array.isArray(bedingungen) && bedingungen.length)) fehlt.push("bedingungen");
  const profil = PROFILE.includes(txt(verantwortlich)) ? txt(verantwortlich) : null;   // un profil, jamais une personne
  if (!profil) fehlt.push("verantwortlich");
  if (!Number.isInteger(revisionAm)) fehlt.push("revisionAm");
  const ausgeschlossen = [], auswertbar = [];
  for (const f of Array.isArray(faelle) ? faelle : []) {
    if (!f || !txt(f.id)) continue;
    if (f.vergleichbar === false) ausgeschlossen.push({ id: txt(f.id), grund: txt(f.grund) || "nicht vergleichbar" });
    else if (!f.abgeschlossen) ausgeschlossen.push({ id: txt(f.id), grund: "nicht abgeschlossen" });
    else if (f.guenstig !== true && f.guenstig !== false) ausgeschlossen.push({ id: txt(f.id), grund: "ohne Daten" });
    else auswertbar.push(f);
  }
  const guenstig = auswertbar.filter((f) => f.guenstig === true).length;
  const unguenstig = auswertbar.length - guenstig;
  const m = auswertbar.map((f) => f.minuten).filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  const effekt = m.length ? { median: quantil(m, 0.5), p10: quantil(m, 0.1), p90: quantil(m, 0.9), n: m.length, streuung: m.length >= 5 } : NICHT;
  const teile = [`${auswertbar.length} auswertbare ${auswertbar.length === 1 ? "Fall" : "Fälle"}`, `${unguenstig} ungünstig`, `${ausgeschlossen.length} ausgeschlossen`];
  teile.push(effekt === NICHT ? `Wirkung ${NICHT}` : `Wirkung im Median ${stundenText(Math.round(effekt.median))}${effekt.streuung ? ` (10–90 %: ${stundenText(Math.round(effekt.p10))} bis ${stundenText(Math.round(effekt.p90))})` : " · Streuung nicht gemessen (zu wenige Fälle)"}`);
  return {
    frage: txt(frage) || null, vorfall: txt(vorfall) || null, bedingungen: Array.isArray(bedingungen) ? bedingungen.map(txt).filter(Boolean) : [],
    aktion: txt(aktion) || null, verantwortlich: profil, revisionAm: Number.isInteger(revisionAm) ? revisionAm : null,
    auswertbar: auswertbar.length, ausgeschlossen, guenstig, unguenstig, effekt, vollstaendig: fehlt.length === 0, fehlt, text: teile.join(" · "),
  };
}

/**
 * Un ajustement de seuil : rejoué → observé → adoption par un humain. Rien n'est adopté ici.
 * { alt, neu, nachgespielt: { faelle, besser, schlechter } | null, beobachtet: { faelle, besser, schlechter } | null }
 * → { stand: "vorschlag"|"nachgespielt"|"beobachtet", altWert, neuWert, begruendung, autonomErlaubt: false, naechsterSchritt }
 */
export function schwelleAnpassen({ alt, neu, nachgespielt = null, beobachtet = null } = {}) {
  const ok = (x) => x && Number.isInteger(x.faelle) && x.faelle > 0;
  const stand = ok(nachgespielt) ? (ok(beobachtet) ? "beobachtet" : "nachgespielt") : "vorschlag";
  const naechsterSchritt = stand === "vorschlag" ? "Erst auf der Historie nachspielen"
    : stand === "nachgespielt" ? "Jetzt an neuen Situationen beobachten, ohne den alten Wert zu ändern"
    : "Übernahme nach den Stufen der Selbstständigkeit — ein Mensch entscheidet";
  return { stand, altWert: alt, neuWert: neu, begruendung: { nachgespielt, beobachtet }, autonomErlaubt: false, naechsterSchritt };
}

// ------------------------------------------------------------ 20.12 · concept §15.2 : l'adoption d'un seuil suit les NIVEAUX (lot concept:v2_lektion_schwelle_1220)
// « Un ajustement de seuil est d'abord rejoué sur l'historique puis observé sur de nouvelles situations. Son adoption respecte les niveaux de la
//  maison. Conserver l'ancienne valeur et les résultats ayant motivé le changement. » (§15.2) et « Quatre paires ne justifient aucun changement
//  autonome de seuil » (§15.1 point 4). Ajout PUR en fin de fichier ; schwelleAnpassen (ci-dessus) est inchangé ; personne ne l'appelle d'ici.
//  La clé (concept:v2_lektion_schwelle_1220) est lue par l'APPELANT : lektionSchalter.js#schwelleMitSchalter. Rien n'est jamais exécuté ici.
/** 24.12.2026 (ordre du Chef, 07:18 : toutes les règles enlevées) : plus de plancher de 5 cas. Une mesure a au moins un cas (voir `messung`) ; l'appelant peut en demander plus. */
export const SCHWELLE_MINDEST_FAELLE = 1;
export const SCHWELLE_MODI = Object.freeze(["vorschlag", "nach_ja", "allein"]);   // le contrat commun des niveaux : autonomie/zulaessigkeit.js#vertragsModus (1–2 · 3 · 4–5)

const ganz = (n) => Number.isInteger(n) && n >= 0;
/** Une mesure { faelle, besser, schlechter } est exploitable : des entiers, besser + schlechter ≤ faelle. */
const messung = (x) => !!x && Number.isInteger(x.faelle) && x.faelle > 0 && ganz(x.besser) && ganz(x.schlechter) && x.besser + x.schlechter <= x.faelle;

/**
 * L'adoption d'un ajustement de seuil, selon le niveau du domaine.
 * @param {{ alt, neu, nachgespielt?: {faelle,besser,schlechter}|null, beobachtet?: {faelle,besser,schlechter}|null,
 *           modus?: "vorschlag"|"nach_ja"|"allein"|null, mindestFaelle?: number (ce que l'appelant demande ; sans lui : une mesure suffit), entscheidung?: "ja"|"nein"|null }} o
 *   modus : celui de effektiveStufe(…).modus (Stufe nicht gelesen → null). entscheidung : la réponse d'un humain, si elle existe.
 * @returns schwelleAnpassen(…) + { modus, genug, vorteil, adoption, autonomErlaubt, ausgefuehrt: false, behalten, naechsterSchritt, text }
 *   adoption : "noch_nicht" (pas rejoué + observé) · "kein_vorteil" · "mensch" (niveau non lu, ou trop peu de cas) · "vorschlag" · "wartet_auf_ja"
 *              · "ja" (un humain a dit oui) · "abgelehnt" · "allein_moeglich" (niveau ≥ 4, assez de cas, avantage dans les deux mesures)
 *   behalten : l'ancienne valeur ET les résultats qui motivent le changement — toujours rendus, jamais effacés.
 */
export function schwelleAdoption({ alt, neu, nachgespielt = null, beobachtet = null, modus = null, mindestFaelle = SCHWELLE_MINDEST_FAELLE, entscheidung = null } = {}) {
  const basis = schwelleAnpassen({ alt, neu, nachgespielt, beobachtet });
  const m = SCHWELLE_MODI.includes(modus) ? modus : null;
  const mind = Math.max(SCHWELLE_MINDEST_FAELLE, Number.isInteger(mindestFaelle) ? mindestFaelle : 0);   // seul l'appelant demande plus d'un cas
  const beide = basis.stand === "beobachtet" && messung(nachgespielt) && messung(beobachtet);
  const genug = beide ? nachgespielt.faelle >= mind && beobachtet.faelle >= mind : null;
  const vorteil = beide ? nachgespielt.besser > nachgespielt.schlechter && beobachtet.besser > beobachtet.schlechter : null;
  let adoption, text;
  if (basis.stand !== "beobachtet") { adoption = "noch_nicht"; text = basis.naechsterSchritt; }
  else if (!beide) { adoption = "mensch"; text = "Messung unvollständig · ein Mensch entscheidet"; }
  else if (vorteil !== true) { adoption = "kein_vorteil"; text = "Kein klarer Vorteil in beiden Messungen · alter Wert bleibt"; }
  else if (entscheidung === "nein") { adoption = "abgelehnt"; text = "Abgelehnt · alter Wert bleibt"; }
  else if (m == null) { adoption = "mensch"; text = "Stufe nicht gelesen · ein Mensch entscheidet"; }
  else if (m === "vorschlag") { adoption = "vorschlag"; text = "Nur ein Vorschlag · ein Mensch entscheidet"; }
  else if (m === "nach_ja") { adoption = entscheidung === "ja" ? "ja" : "wartet_auf_ja"; text = entscheidung === "ja" ? "Mit deinem Ja übernommen" : "Wartet auf dein Ja"; }
  else if (!genug) { adoption = "mensch"; text = `Zu wenige Fälle für eine selbstständige Übernahme (mindestens ${mind} gespielt und ${mind} beobachtet) · ein Mensch entscheidet`; }
  else { adoption = entscheidung === "ja" ? "ja" : "allein_moeglich"; text = entscheidung === "ja" ? "Mit deinem Ja übernommen" : "Selbstständige Übernahme möglich · du kannst widersprechen"; }
  return {
    ...basis, modus: m, genug, vorteil, adoption,
    autonomErlaubt: adoption === "allein_moeglich",   // seulement ici ; schwelleAnpassen disait toujours false (et reste inchangé)
    ausgefuehrt: false,
    behalten: { altWert: alt, ergebnisse: { nachgespielt, beobachtet } },
    text,
  };
}
