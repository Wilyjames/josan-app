// ============================================================
//  V2 · R-C vague 2 — §12.3 RÈGLES DE NOTIFICATION. Clé concept:v2_propagation_1216 (AUS). PUR, aucun envoi.
//
//  Alignement SIGNALE (clé concept:signale_v2_1216) : R-C FOURNIT les signaux, SIGNALE DISTRIBUE. Pas de doublon :
//  aucun envoi, aucune cloche, aucune écriture ici. Les règles posées par REPRISE :
//   · le destinataire est un PROFIL (jamais une personne), et le lieu est son « Mein Zwilling » ;
//   · l'escalade n'arrive qu'À L'ÉCHÉANCE (jetzt ≥ frist et résultat non vérifié), jamais avant.
//  (La branche reprise/signale-fix-1216 n'était pas publiée au moment du lot : la forme ci-dessous, `SIGNAL_FORM`, est
//   l'interface proposée ; SIGNALE s'y raccorde ou REPRISE l'adapte à l'intégration.)
//
//  Règles du concept 12.3 :
//   1. Un signal dit ce qui a changé, qui doit agir et avant quand ; il renvoie au dossier (autorisé).
//   2. Les mises à jour informatives se regroupent ; un changement IMPORTANT (consigne, date, destinataire) donne un
//      signal explicite.
//   3. Lu, pris en charge, exécuté, résultat vérifié : quatre états distincts ; seul le dernier ferme.
//   4. La réponse utile reçue annule les rappels devenus inutiles ; une réponse sur une version dépassée est montrée
//      sans fermer la demande actuelle.
//   5. Les voies d'alerte prioritaires (alerte grave du terrain) restent distinctes du classement économique.
//  Santé : le signal ne porte jamais de motif ; un dossier « gesundheit » n'est jamais escaladé avec son contenu.
// ============================================================

export const SIGNAL_FORM = Object.freeze({
  version: 1,
  felder: ["id", "an", "ort", "dossierId", "was", "handeln", "bis", "wichtig", "anzahl", "kanal", "eskalation", "zustand", "erinnerungen", "hinweis"],
});

/** Le profil qui reçoit l'escalade à l'échéance (la direction ; pour une fonction de bureau : la leitung). */
export const ESKALATION_AN = "chefin"; import { traegerFuer, eskalationFuer, eskalationMoeglich, wasText } from "./audit1219.js";   // AUDIT 19.12 A13/A18 (fix:v2_eskalation_katalog_1219, fix:v2_signal_was_text_1219) : AUS = la règle d'hier

export const WICHTIGE_AENDERUNGEN = Object.freeze(["anweisung", "datum", "empfaenger"]);
export const ZUSTAENDE = Object.freeze(["neu", "gelesen", "uebernommen", "ausgefuehrt", "ergebnis_geprueft"]);

/** L'état d'un signal à partir de ses quatre marques (indépendantes : lire n'est pas exécuter). */
export function signalZustand(m = {}) {
  if (m.ergebnisGeprueft) return "ergebnis_geprueft";
  if (m.ausgefuehrt) return "ausgefuehrt";
  if (m.uebernommen) return "uebernommen";
  if (m.gelesen) return "gelesen";
  return "neu";
}

/**
 * Les signaux d'un ensemble de dossiers, pour SIGNALE.
 * @param {Array} dossiers   sortie de `dossiersBilden`
 * @param {object} o.jetzt   minutes epoch (pas d'horloge implicite)
 * @param {object} o.marken  { [dossierId|profil]: { gelesen, uebernommen, ausgefuehrt, ergebnisGeprueft } }
 * @param {object} o.antworten { [dossierId]: { version } } — réponse utile reçue, sur quelle version
 * @param {object} o.erinnerungen { [dossierId]: [ids de rappels planifiés] }
 * → [Signal]
 */
export function signaleBilden(dossiers = [], { jetzt, marken = {}, antworten = {}, erinnerungen = {} } = {}) {
  if (!Number.isInteger(jetzt)) throw new TypeError("signaleBilden: jetzt (Minuten) fehlt");
  const out = [];
  for (const d of Array.isArray(dossiers) ? dossiers : []) {
    const wichtig = d.aenderung.some((a) => WICHTIGE_AENDERUNGEN.includes(a));
    const antwort = antworten[d.id];
    const aktuell = !!antwort && antwort.version >= d.version;
    const handeln = traegerFuer(d) || d.reagieren[0] || null;   // A13 : AN = le porteur du catalogue
    for (const profil of d.reagieren) {
      const m = marken[`${d.id}|${profil}`] || {};
      const zustand = signalZustand(m);
      const erledigt = zustand === "ergebnis_geprueft";
      const faellig = Number.isInteger(d.frist) && jetzt >= d.frist;
      const s = {
        id: `signal:${d.id}|${profil}`,
        an: { profil },                         // jamais une personne
        ort: "mein_zwilling",
        dossierId: d.id,
        was: d.gesundheit ? "Schicht ohne Besetzung" : wasText(d, d.ursachen.map((u) => u.typ).join(", ")),   // A18 : AN = les titres allemands
        handeln: profil === handeln ? "du" : handeln,
        bis: d.frist,
        wichtig,
        anzahl: d.ursachen.reduce((s0, u) => s0 + u.meldungen, 0),
        kanal: d.prioritaet ? "vorrang" : "normal",
        eskalation: faellig && !erledigt && profil === handeln && eskalationMoeglich(d, handeln, ESKALATION_AN)
          ? { an: { profil: eskalationFuer(d, ESKALATION_AN) }, ab: d.frist, grund: "Frist erreicht, Ergebnis nicht geprüft", ohneInhalt: d.gesundheit }
          : null,
        zustand,
        erinnerungen: aktuell ? [] : [...(erinnerungen[d.id] || [])],
        hinweis: antwort && !aktuell ? "Antwort auf eine ältere Version — die aktuelle Anfrage bleibt offen" : null,
      };
      out.push(s);
    }
  }
  return out;
}

/** Regroupe les signaux informatifs d'un même profil (un par profil), garde à part les importants et les prioritaires. */
export function buendeln(signale = []) {
  const gruppen = new Map(), einzeln = [];
  for (const s of signale) {
    if (s.wichtig || s.kanal === "vorrang" || s.eskalation) { einzeln.push(s); continue; }
    const k = s.an.profil;
    if (!gruppen.has(k)) gruppen.set(k, { an: { profil: k }, ort: "mein_zwilling", gebuendelt: true, dossiers: [], anzahl: 0 });
    const g = gruppen.get(k);
    g.dossiers.push(s.dossierId); g.anzahl += 1;
  }
  return [...einzeln, ...gruppen.values()];
}

/** R26 — l'état personnel du profil dans « Mein Zwilling » : précis, jamais « tout est fait » quand une surveillance
 *  reste ouverte, jamais « rien » quand la lecture est incomplète. */
export function meinZwillingStand(signale = [], profil, { vollstaendigGelesen = true } = {}) {
  const meine = signale.filter((s) => s.an && s.an.profil === profil && s.zustand !== "ergebnis_geprueft");
  const eigene = meine.filter((s) => s.handeln === "du");
  const beobachten = meine.length - eigene.length;
  if (!vollstaendigGelesen) return { text: "Noch nicht vollständig geprüft", eigene: eigene.length, beobachten };
  if (!eigene.length) return { text: beobachten ? `Keine eigene Aufgabe offen · ${beobachten} im Blick behalten` : "Keine eigene Aufgabe offen", eigene: 0, beobachten };
  return { text: `${eigene.length} eigene Aufgabe${eigene.length === 1 ? "" : "n"} offen`, eigene: eigene.length, beobachten };
}

