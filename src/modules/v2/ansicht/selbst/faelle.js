// ============================================================
//  V2-SELBST · faelle.js — PUR. Par domaine : losgeschickt / beantwortet / mit Nachweis geschlossen, en DOSSIERS (cas
//  distincts), les tentatives à part (concept 14.7 : « une relance de plus augmente les tentatives, pas les dossiers » ;
//  R56). Le serveur compte (v2_selbst_faelle, migration 20261218150000) ; ce module :
//   · relit la réponse sans rien deviner (entier ≥ 0, sinon null = « nicht gemessen », jamais 0) ;
//   · refuse un compte incohérent (beantwortet ou geschlossen > losgeschickt, versuche < losgeschickt) → « nicht gemessen » ;
//   · range les sept domaines du concept (ordre de la maquette), puis ceux que la page lit en plus (Projekte, Zentrale) ;
//   · dit le contrat du niveau par le moteur L7 (v2/autonomie : vertragsModus, 14.6) ;
//   · nomme les niveaux de preuve par le moteur d'exécution (v2/ausfuehrung/wirkung NIVEAU_TEXT, 12.3 / 14.7).
//  Lohn : jamais lu, jamais une ligne à compter. Geld · Lexoffice : exclu (jamais automatique), sans Stopp.
// ============================================================
import { vertragsModus } from "../../autonomie/zulaessigkeit.js";
import { NIVEAU_TEXT } from "../../ausfuehrung/wirkung.js";
import { NAME, AUSGESCHLOSSEN, STOPP_STUFE } from "../selbst.js";
import { katalogStand } from "../../autonomie/katalog.js";
import { selbstLibell } from "../libellen/modell.js";
import { selbstGeldZeileAn, GELD_NAME, GELD_HINWEIS, GELD_NACH, geldAlleinAn, GELD_NICHT_ALLEIN } from "./geldZeile1219.js"; import { nurAnsehen } from "../../../../lib/planspielRecht1223.js";   // AUDIT-SELBST D3 (fix:selbst_geld_zeile_1219 ; AUS : à l'octet)

/** L'ordre de la maquette (#selbst) et de la mission : les sept domaines, puis ce que la page lit en plus. */
export const REIHE = Object.freeze(["planung", "terrain", "leistung", "ressourcen", "konformitaet", "kommunikation", "ablaeufe", "projekte", "zentral"]);
export const ZEITRAUM = Object.freeze([{ tage: 1, text: "Heute" }, { tage: 7, text: "7 Tage" }]);
export const MODUS_TEXT = Object.freeze({ vorschlag: "schlägt vor", nach_ja: "nach deinem Ja", allein: "allein, du kannst widersprechen" });
/** Les trois colonnes, dites avec les mots du moteur d'exécution (un départ n'est pas une réponse, une réponse n'est pas un résultat). */
export const SPALTEN = Object.freeze([
  { key: "losgeschickt", titel: "losgeschickt", hilfe: `${NIVEAU_TEXT.angefragt} oder vom Modul bestätigt` },
  { key: "beantwortet", titel: "beantwortet", hilfe: NIVEAU_TEXT.antwort },
  { key: "geschlossen", titel: "mit Nachweis geschlossen", hilfe: NIVEAU_TEXT.ergebnis_geprueft },
]);

/** Par domaine : ce qui est compté, et ce qui manque (dit tel quel, jamais un 0 à la place). Sources : 150000 + 160000. */
export const HINWEIS = Object.freeze({
  planung: "Gezählt: im Plan eingetragene Tausche. Erinnerungen ohne Fall zählen nur als Versuche. Antwort und Nachweis: keine Spur.",
  terrain: "Gezählt: erledigte Schritte des Terrain-Piloten. Antwort und Nachweis: keine Spur.",
  leistung: "Kein eigener Autopilot in diesem Bereich: seine Schritte laufen über die Vernetzung. Ihre Fälle werden hier noch nicht gezählt.",
  ressourcen: "Gezählt: Gesten des Ressourcen-Piloten. Antwort und Nachweis: keine Spur.",
  konformitaet: "Gezählt: Sicherheitsrisiko-Alarme. Beantwortet: von der Geschäftsführung geschlossen, ohne Beleg. Nachweise und Nichtkonformitäten laufen über Abläufe & Netz.",
  kommunikation: "Beantwortet: von der Person selbst entschieden. Geschlossen: entschieden und datiert, auch automatisch.",
  ablaeufe: "Beantwortet: ein Mensch hat reagiert oder der Fall ist zu. Nachweis: erledigt oder Tatsache bestätigt.",
  projekte: "Keine eigene Spur: nicht gemessen.",
  zentral: "Keine eigene Spur: nicht gemessen.",
});

const ganz = (n) => (Number.isInteger(n) && n >= 0 ? n : null);

/** Un domaine de la réponse serveur → { losgeschickt, beantwortet, geschlossen, versuche, stimmig }. */
export function bereichLesen(b) {
  const x = b && typeof b === "object" ? b : {};
  let los = ganz(x.losgeschickt), antw = ganz(x.beantwortet), zu = ganz(x.geschlossen), vers = ganz(x.versuche);
  const stimmig = los == null || ((antw == null || antw <= los) && (zu == null || zu <= los) && (vers == null || vers >= los));
  if (!stimmig) { los = null; antw = null; zu = null; vers = null; }
  return { losgeschickt: los, beantwortet: antw, geschlossen: zu, versuche: vers, stimmig };
}

/** La réponse de v2_selbst_faelle → { gelesen, fehlt, tage, von, bis, je: { [bereich]: … } }. Jamais de Lohn, jamais de Geld. */
export function faelleLesen(roh) {
  if (!roh || typeof roh !== "object" || roh.fehler || !roh.bereiche || typeof roh.bereiche !== "object") {
    return { gelesen: false, fehlt: !!(roh && roh.fehlt), tage: null, von: null, bis: null, je: {} };
  }
  const je = {};
  for (const [k, v] of Object.entries(roh.bereiche)) if (NAME[k]) je[k] = bereichLesen(v);
  return { gelesen: true, fehlt: false, tage: ganz(roh.tage), von: typeof roh.von === "string" ? roh.von : null, bis: typeof roh.bis === "string" ? roh.bis : null, je };
}

/**
 * Les lignes de l'écran. `seite` : zwilling_selbststaendigkeit_lesen ({ global, darf, bereiche: [{ bereich, stufe, wirksam }] }).
 * `faelle` : faelleLesen(…). → null (page non lue) | { darf, zeilen, summe, ausgeschlossen, gelesen }
 */
export function faelleZeilen(seite, faelle) {
  if (!seite || typeof seite !== "object" || seite.fehler) return null;
  const f = faelle && faelle.je ? faelle : { gelesen: false, je: {} };
  const geld = selbstGeldZeileAn();   // D3 : AN → Geld est une ligne ordinaire
  const nameVon = (k) => NAME[k] || (geld && k === "geld" ? GELD_NAME : undefined);
  const rang = (k) => (geld && k === "geld" ? REIHE.indexOf(GELD_NACH) + 0.5 : REIHE.indexOf(k));
  const roh = (Array.isArray(seite.bereiche) ? seite.bereiche : []).filter((b) => b && nameVon(b.bereich));
  roh.sort((a, b) => rang(a.bereich) - rang(b.bereich));
  const zeilen = roh.map((b) => {
    const wirksam = Number.isInteger(b.wirksam) ? b.wirksam : Number.isInteger(b.stufe) ? b.stufe : Number.isInteger(seite.global) ? seite.global : null;
    const modus = vertragsModus(wirksam);
    const z = f.je[b.bereich] || { losgeschickt: null, beantwortet: null, geschlossen: null, versuche: null, stimmig: true };
    return {
      bereich: b.bereich, name: nameVon(b.bereich), wirksam, eigene: Number.isInteger(b.stufe) ? b.stufe : null,
      gestoppt: wirksam === STOPP_STUFE, modus, modusText: modus ? (b.bereich === "geld" && modus === "allein" && !geldAlleinAn() ? GELD_NICHT_ALLEIN : MODUS_TEXT[modus]) : null,
      losgeschickt: z.losgeschickt, beantwortet: z.beantwortet, geschlossen: z.geschlossen, versuche: z.versuche, stimmig: z.stimmig,
      gemessen: z.losgeschickt != null,
      hinweis: HINWEIS[b.bereich] || (geld && b.bereich === "geld" ? GELD_HINWEIS : null),
    };
  });
  const gemessen = zeilen.filter((z) => z.gemessen);
  const summe = (k) => { const l = gemessen.filter((z) => z[k] != null); return l.length ? l.reduce((s, z) => s + z[k], 0) : null; };
  const basis = (k) => { const l = gemessen.filter((z) => z[k] != null); return l.length ? l.reduce((t, z) => t + z.losgeschickt, 0) : null; };
  return {
    darf: seite.darf === true, gelesen: f.gelesen === true, zeilen,
    summe: { losgeschickt: summe("losgeschickt"), beantwortet: summe("beantwortet"), geschlossen: summe("geschlossen"), versuche: summe("versuche"), bereiche: gemessen.length,
      // « von N » : seulement les dossiers des domaines où la colonne est mesurée (jamais 6 von 24 quand 12 seulement sont suivis)
      von: { beantwortet: basis("beantwortet"), geschlossen: basis("geschlossen") } },
    ausgeschlossen: AUSGESCHLOSSEN.filter((x) => !(geld && x.key === "geld")).map((x) => ({ ...x })),
  };
}

/** Le texte d'un compte : « nicht gemessen » si null ; « 3 Fälle » ; « 2 von 5 ». */
export function zahlText(n, von = null) {
  if (n == null) return "nicht gemessen";
  if (von != null) return `${n} von ${von}`;
  return `${n} ${n === 1 ? "Fall" : "Fälle"}`;
}

/** Les tentatives, à part : « 9 Versuche in 4 Fällen » — seulement si elles diffèrent des dossiers. */
export function versucheText(z) {
  if (!z || z.versuche == null || z.losgeschickt == null || z.versuche === z.losgeschickt) return null;
  return `${z.versuche} ${z.versuche === 1 ? "Versuch" : "Versuche"} in ${z.losgeschickt} ${z.losgeschickt === 1 ? "Fall" : "Fällen"}`;
}

/** La part (0–1) pour la barre ; null si non mesurée ou rien parti. */
export function anteil(n, von) {
  if (n == null || von == null || von <= 0) return null;
  return Math.max(0, Math.min(1, n / von));
}

/** Le geste Stopp → niveau 1 ; Rückgängig / Wieder starten → la valeur d'avant (null = « wie für alle Bereiche »). */
// A44 (19.12.2026, scan 403 du compte 2) : zwilling_selbststaendigkeit_zuruecknehmen (migration 20261218580000) refuse
// comme _setzen pour tout compte hors Geschäftsführung (42501). Le client garde la même règle : pas de bouton sans le droit
// lu (darf), aucun appel sans lui, et un refus dit en allemand — jamais un code. Chemin de fix:selbst_rueckgaengig_1218 seul.
export const RUECK_NUR_GF = "Nur die Geschäftsführung kann einen Stopp zurücknehmen.";
/** Le texte d'un « Rückgängig » refusé : PT409 (version bougée ; 40001 avant 20261219640000) → `inzwischen`, 42501 → RUECK_NUR_GF, sinon « Nicht gespeichert ». */
export function rueckFehlerText(a, inzwischen) {
  const c = a && a.code;
  return c === "40001" || c === "PT409" ? inzwischen : c === "42501" ? nurAnsehen(RUECK_NUR_GF) : "Nicht gespeichert — bitte erneut versuchen.";
}

export function stoppPlan(z) {
  if (!z) return null;
  return z.gestoppt ? { stufe: null, bereich: z.bereich, art: "starten" } : { stufe: STOPP_STUFE, bereich: z.bereich, art: "stopp", vorher: z.eigene };
}

/**
 * LOT 5 · le libellé §10.2 de la Selbstständigkeit (« … Aktionen laut Einstellung automatisch · … bleiben bei dir », geste
 * « Ausführung ansehen »), depuis le CATALOGUE RÉEL : `seite.vorschau` (zwilling_selbst_vorschau, une entrée par niveau),
 * l'entrée du niveau réglé pour tous les Bereiche, relue par v2/autonomie katalogStand — jamais le témoin du 14.12.
 * Lecture absente, niveau inconnu ou comptes incohérents (allein + bleiben ≠ aktionen) → « Einstellung nicht gelesen ».
 */
export function selbstKatalogLibell(seite) {
  const s = seite && typeof seite === "object" && !seite.fehler ? seite : null;
  const v = s && Array.isArray(s.vorschau) && Number.isInteger(s.global) ? s.vorschau.find((x) => x && x.stufe === s.global) : null;
  if (!v) return selbstLibell({});
  const k = katalogStand({ eintraege: v.aktionen, allein: v.allein, bleiben: v.bleiben }, null);
  if (k.stimmig !== true) return selbstLibell({});
  return selbstLibell({ automatisch: k.laut_einstellung, beiDir: k.bleiben });
}
