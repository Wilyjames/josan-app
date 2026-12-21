// ============================================================
//  V2 · L0 · verdikte.js (R-A, 16.12.2026) — DES MESURES L0 AU VERDIKT DU KERN.
//  Règles du contrat : 1 (bereit interdit si source non lue — appliquée par kern/verdikt.js), 2 (équipe indivisible),
//  3 (chaque nuit vérifiée), 5 (stock une fois par lieu et intervalle). Logement : aucune réservation par Josan, aucune API ;
//  un lit qui manque = « zu_bestaetigen » et une recherche humaine (suchLinks/suchFiche, unterkunft/entscheidung.js:772,789).
//  PUR : importe seulement le kern.
// ============================================================
import { verdikt, GRUND, datenFehlen } from "../kern/verdikt.js";

const n = (x, eins, viele) => `${x} ${x === 1 ? eins : viele}`;

/**
 * Verdikt « personal » d'un engagement à partir de postenEinmal (a). Une équipe est indivisible : un poste ouvert empêche
 * tout l'engagement. Recherche arrêtée (vollstaendig=false) : jamais « nicht_moeglich » (l'échec d'une tentative ne prouve rien).
 */
export function personalVerdikt({ engagementId, segment, posten = [], ergebnis, quellen = {} }) {
  const hier = posten.filter((p) => p.engagementId === engagementId);
  const offen = hier.filter((p) => ergebnis.offen.includes(p.id));
  const fehlend = Object.entries(offen.reduce((m, p) => ({ ...m, [p.funktion]: (m[p.funktion] || 0) + 1 }), {}))
    .sort().map(([funktion, anzahl]) => ({ funktion, segment, anzahl }));
  if (!offen.length) return verdikt({ engagementId, segment, domaene: "personal", zustand: "bereit", quellen });
  const gruende = [{ code: GRUND.TEAM_UNVOLLSTAENDIG, quelle: "personal",
    text: `${n(offen.length, "Posten fehlt", "Posten fehlen")} (${fehlend.map((f) => `${f.anzahl} ${f.funktion}`).join(", ")}). Das Team ist unteilbar: ohne ${offen.length === 1 ? "diesen Posten" : "diese Posten"} ist der Einsatz nicht besetzt.` }];
  if (!ergebnis.vollstaendig) gruende.push({ code: GRUND.FEHLT, quelle: "personal", text: "Suche abgebrochen: beste gefundene Lösung, andere können existieren." });
  return verdikt({ engagementId, segment, domaene: "personal", zustand: ergebnis.vollstaendig ? "nicht_moeglich" : "zu_bestaetigen", gruende, fehlend, quellen });
}

/** Verdikt « bett » à partir de naechteDecken (c). Lits manquants → zu_bestaetigen + recherche humaine ; rien n'est réservé. */
export function bettVerdikt({ engagementId, segment, ergebnis, quellen = {} }) {
  if (ergebnis.benoetigt === 0) return verdikt({ engagementId, segment, domaene: "bett", zustand: "bereit", quellen });
  const gruende = [], fehlend = [];
  if (ergebnis.offen > 0) {
    fehlend.push({ typ: "bett", segment, anzahl: ergebnis.offen });
    gruende.push({ code: GRUND.FEHLT, quelle: "unterkunft",
      text: `${ergebnis.gedeckt} von ${ergebnis.benoetigt} Personen-Nächten gedeckt, ${ergebnis.offen} offen. Suche ein Bett über die Links der Unterkunft; Josan bucht nicht selbst.` });
  }
  if (ergebnis.namentlich < ergebnis.gedeckt) {
    gruende.push({ code: GRUND.FEHLT, quelle: "unterkunft",
      text: `${ergebnis.gedeckt - ergebnis.namentlich} Personen-Nächte nur als freie Betten, ohne Namen zugeordnet. Bestätige die Belegung.` });
  }
  const zustand = gruende.length ? "zu_bestaetigen" : "bereit";
  return verdikt({ engagementId, segment, domaene: "bett", zustand, gruende, fehlend, quellen });
}

/** Verdikt « artikel » à partir de bestandEinmal (f) pour UNE ligne article×lieu. */
export function artikelVerdikt({ engagementId, segment, position, quellen = {} }) {
  const domaene = `artikel:${position.artikel}|${position.ort}`;
  if (position.zustand === "unbekannt") {
    return verdikt({ engagementId, segment, domaene, zustand: "zu_bestaetigen", quellen,
      gruende: [datenFehlen([position.verfuegbar == null ? `Bestand ${position.artikel}` : `Menge ${position.artikel}`], "material")] });
  }
  if (position.zustand === "gedeckt") {
    return verdikt({ engagementId, segment, domaene, zustand: position.hinweis ? "zu_bestaetigen" : "bereit", quellen,
      gruende: position.hinweis ? [{ code: GRUND.FEHLT, text: position.hinweis, quelle: "material" }] : [] });
  }
  const gruende = [{ code: GRUND.FEHLT, text: position.text, quelle: "material" }];
  if (position.hinweis) gruende.push({ code: GRUND.FEHLT, text: position.hinweis, quelle: "material" });
  return verdikt({ engagementId, segment, domaene, zustand: position.hinweis ? "zu_bestaetigen" : "nicht_moeglich", gruende, quellen,
    fehlend: [{ typ: "artikel", segment, anzahl: Math.ceil(position.fehlt) }] });
}
