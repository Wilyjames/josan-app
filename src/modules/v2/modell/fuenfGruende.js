// ============================================================
//  V2 · MODELL · fuenfGruende.js (compte 2, fenêtre C2-MODELL, 19.12.2026) — LES CINQ RAISONS DE REVOIR LE PASSAGE DU
//  DIAGNOSTIC À LA DÉCISION (concept 3.2), réunies en UN contrôle avant décision.
//   A · les mêmes ressources ne soutiennent qu'UNE réponse locale (l0 postenEinmal ; « lokal » = l'ancienne lecture par groupe) ;
//   B · un stock de journées libres n'est pas une équipe simultanée (l0 gemeinsameTage) ;
//   C · l'hébergement se prouve nuit par nuit, personne par personne (l0 naechteDecken) ;
//   D · le score d'une action n'est pas un gain : un gain s'annonce seulement avant/après, mêmes engagements, mesurés ;
//   E · le début d'une action et son résultat demandent deux preuves (gedaechtnis hebelBewerten + mesure du résultat).
//  Chaque raison rend « ok », « offen » ou « nicht gemessen » ; `entscheidbar` = les cinq « ok ». Une raison sans données
//  reste « nicht gemessen », jamais « ok » par défaut.
//  PUR : importe l0/regeln.js, gedaechtnis/beweis.js et le kern. Clé : concept:v2_modell_ebenen_1219 (AUS).
// ============================================================
import { postenEinmal, gemeinsameTage, naechteDecken } from "../l0/regeln.js";
import { hebelBewerten } from "../gedaechtnis/beweis.js";
import { stundenText } from "../kern/zeit.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const NM = "nicht gemessen";
const r = (grund, titel, stand, text, werte = {}) => ({ grund, titel, stand, text, ...werte });

/** A · lecture locale (par groupe, chacun repart avec tous ses candidats) contre affectation commune. */
export function grundA({ posten = [], kandidaten = [] } = {}) {
  const P = (Array.isArray(posten) ? posten : []).filter((p) => p && txt(p.id));
  if (!P.length) return r("A", "Gleiche Ressourcen, mehrere lokale Antworten", NM, "Keine Posten gelesen");
  const gruppen = [...new Set(P.map((p) => txt(p.block) || txt(p.engagementId)))];
  const lokal = gruppen.reduce((s, g) => {
    const gp = P.filter((p) => (txt(p.block) || txt(p.engagementId)) === g);
    const k = (kandidaten || []).filter((c) => gp.some((p) => (c.funktionen || []).map(txt).includes(txt(p.funktion)))).length;
    return s + Math.min(gp.length, k);
  }, 0);
  const e = postenEinmal(P, kandidaten);
  const doppelt = Math.max(0, lokal - e.gedeckt);
  return r("A", "Gleiche Ressourcen, mehrere lokale Antworten", e.fehlen ? "offen" : "ok",
    `${e.gedeckt} von ${e.posten} Posten gedeckt · ${e.fehlen} fehlen in ${e.bloeckeImDefizit} ${e.bloeckeImDefizit === 1 ? "Block" : "Blöcken"}${doppelt ? ` · ${doppelt} lokal doppelt gezählt` : ""}`,
    { posten: e.posten, gedeckt: e.gedeckt, fehlen: e.fehlen, bloeckeImDefizit: e.bloeckeImDefizit, lokal, doppelt });
}

/** B · journées libres cumulées contre jours où toute l'équipe est libre. */
export function grundB(team = null) {
  if (!team || !Array.isArray(team.tage) || !team.tage.length) return r("B", "Freie Tage sind kein gleichzeitiges Team", NM, "Keine Tage gelesen");
  const g = gemeinsameTage(team);
  return r("B", "Freie Tage sind kein gleichzeitiges Team", g.machbar ? "ok" : "offen",
    `${g.personentage} freie Personentage · ${g.gemeinsam.length ? `gemeinsam: ${g.gemeinsam.join(", ")}` : "kein gemeinsamer Tag"}`,
    { personentage: g.personentage, gemeinsam: g.gemeinsam, machbar: g.machbar });
}

/** C · nuits prouvées par occupant nommé ; « Unterkunft gebucht » seulement si toutes les nuitées-personnes le sont. */
export function grundC(bedarf = null, buchungen = []) {
  if (!bedarf || !txt(bedarf.anreise) || !txt(bedarf.abreise)) return r("C", "Unterkunft hat mehrere Nachweisstufen", NM, "Kein Übernachtungsbedarf gelesen");
  const n = naechteDecken(bedarf, buchungen);
  const offen = n.benoetigt - n.namentlich;
  return r("C", "Unterkunft hat mehrere Nachweisstufen", offen ? "offen" : "ok",
    `${n.namentlich} von ${n.benoetigt} Personennächten nachgewiesen · ${offen} zu klären`,
    { benoetigt: n.benoetigt, nachgewiesen: n.namentlich, zuKlaeren: offen });
}

/**
 * D · un score classe des pistes ; un gain s'annonce seulement mesuré avant/après sur les MÊMES engagements.
 * @param o { score, vorher: { minuten, einsaetze: [id] }, nachher: { minuten, einsaetze: [id] } }
 */
export function grundD({ score = null, vorher = null, nachher = null } = {}) {
  const v = vorher && zahl(vorher.minuten), n = nachher && zahl(nachher.minuten);
  const ids = (x) => [...new Set(((x && x.einsaetze) || []).map(txt))].sort().join("|");
  const gleich = vorher && nachher && ids(vorher) !== "" && ids(vorher) === ids(nachher);
  const rang = zahl(score) != null ? `Rang ${String(score).replace(".", ",")} (kein Gewinn)` : "";
  if (v == null || n == null || !gleich) {
    return r("D", "Ein Score ist kein gemessener Gewinn", NM, [rang, `Gewinn ${NM}${vorher && nachher && !gleich ? " (andere Einsätze)" : ""}`].filter(Boolean).join(" · "), { gewinnMinuten: null });
  }
  return r("D", "Ein Score ist kein gemessener Gewinn", "ok", [rang, `Gewinn vorher/nachher: ${stundenText(n - v)}`].filter(Boolean).join(" · "), { gewinnMinuten: n - v });
}

/** E · démarrage, exécution attestée, résultat mesuré : trois marches, deux preuves pour « wirkt ». */
export function grundE({ schleife = null, operationen = [], ergebnis = null } = {}) {
  if (!schleife) return r("E", "Start und Ergebnis brauchen zwei Nachweise", NM, "Kein Hebel gelesen");
  const h = hebelBewerten(schleife, operationen);
  const gemessen = !!(ergebnis && ergebnis.gemessen === true);
  const stufe = h.ausgefuehrt && gemessen ? "ergebnis_belegt" : h.ausgefuehrt ? "ausfuehrung_belegt" : h.gestartet ? "gestartet" : "nicht_gestartet";
  const text = { ergebnis_belegt: "Ausführung und Ergebnis belegt", ausfuehrung_belegt: "Ausführung belegt · Ergebnis nicht gemessen",
    gestartet: "gestartet · nichts ausgeführt · Ergebnis nicht gemessen", nicht_gestartet: "nicht gestartet" }[stufe];
  return r("E", "Start und Ergebnis brauchen zwei Nachweise", stufe === "ergebnis_belegt" ? "ok" : stufe === "ausfuehrung_belegt" ? NM : "offen", text,
    { stufe, ausgefuehrt: h.ausgefuehrt, ergebnisGemessen: gemessen });
}

/** Le contrôle complet avant décision (3.2). */
export function fuenfGruende({ posten, kandidaten, team, unterkunft, buchungen, gewinn, hebel } = {}) {
  const gruende = [grundA({ posten, kandidaten }), grundB(team), grundC(unterkunft, buchungen), grundD(gewinn), grundE(hebel)];
  const offen = gruende.filter((g) => g.stand !== "ok").map((g) => g.grund);
  return { gruende, entscheidbar: offen.length === 0, offen, text: offen.length ? `Vor der Entscheidung offen: ${offen.join(", ")}` : "Alle fünf Prüfungen erfüllt" };
}
