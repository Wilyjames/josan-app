// ============================================================
//  ROUGES · 19.12.2026 — MONDE DE DÉMO : un Verlauf du Netz minimal, INVENTÉ et MARQUÉ (clé fix:planspiel_demo_netzverlauf_1219, AUS).
//  Pourquoi : dans le monde de démo (?dev=dispo, aucune base), steuerungRepository.verlauf(28) répond « in der Demo nicht
//  verfügbar » → q.netzVerlauf = null → toute Probe d'une ligne netz.signal.* du Planspiel dit « Die Steuerung konnte nicht
//  geladen werden. » (relevé app-pruefen, essai 7f29601cca : 92 Probes ; ④ strict = rouge). Ce n'est pas un défaut de la
//  Probe : c'est le monde de démo qui n'a pas de Verlauf.
//  Ce que fait ce fichier : SEULEMENT dans le monde de démo (demoAktiv) ET clé AN, le lecteur « netzVerlauf » rend un Verlauf
//  minimal — la forme de netz_zwilling_verlauf (format 1), les réglages STANDARD du jumeau, AUCUN Vorgang, AUCUNE action,
//  aucune fonction, aucun nom, aucune personne. Il est marqué : `demo: true`, `quelle` = DEMO_NETZ_QUELLE, et son `stand`
//  le dit aussi. La Probe tourne alors pour de vrai sur ce Verlauf vide, et sa phrase porte DEMO_NETZ_HINWEIS (demoSatz,
//  appelée par steuerung.probeMachen) : jamais une mesure présentée comme réelle. Seule la porte « netz » de l'onglet Einstellen
//  le reçoit (appDaten.jsx) — les autres lecteurs (Spiegel, pupitre, Was wäre) restent « nicht gemessen ».
//  Hors démo (prod, staging, bancs avec client) ou clé AUS : undefined → la lecture d'avant (steuerungRepository.verlauf), à l'octet.
//  Rien n'est écrit, aucune paie lue.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { demoAktiv } from "../../tagesbericht/repository.js";
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";

export const FIX_PLANSPIEL_DEMO_NETZVERLAUF_SCHALTER = "fix:planspiel_demo_netzverlauf_1219";
export const DEMO_NETZ_QUELLE = "Demo-Daten — erfunden, kein echter Verlauf";
export const DEMO_NETZ_HINWEIS = "Demo-Daten: erfundener Verlauf ohne Vorgänge, keine echte Messung.";

const an = (f) => { try { return f(FIX_PLANSPIEL_DEMO_NETZVERLAUF_SCHALTER) === true; } catch { return false; } };
const istDemo = (f) => { try { return f() === true; } catch { return false; } };
const ISO = /^\d{4}-\d{2}-\d{2}$/;
/** Le jour de Berlin (JJJJ-MM-TT) — le même jour que l'app, quel que soit le fuseau de la machine. */
const berlinTag = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const tagMinus = (iso, n) => { const t = new Date(`${iso}T12:00:00Z`); t.setUTCDate(t.getUTCDate() - n); return t.toISOString().slice(0, 10); };

/** Le Verlauf inventé (forme netz_zwilling_verlauf, format 1), vide de tout fait. `heute` : JJJJ-MM-TT ou Date (sinon le jour de Berlin). */
export function demoNetzVerlauf(heute) {
  const stichtag = ISO.test(String(heute || "")) ? String(heute) : heute instanceof Date && !Number.isNaN(heute.getTime()) ? berlinTag(heute) : berlinTag();
  return Object.freeze({
    demo: true, quelle: DEMO_NETZ_QUELLE, stand: `demo:${stichtag}`,
    format: 1, stichtag, von: tagMinus(stichtag, 28), tage: 28,
    einstellungen: { version: 0, werte: { ...STANDARD } }, stufen: [],
    ablaeufe: [], schutz: {}, feiertage: [], funktionen: [], gf_anzahl: 0,
    vorschlaege: [], vorgaenge: [], aktionen: [], dossiers: [],
  });
}

/** Le lecteur « netzVerlauf » : le Verlauf inventé (démo + clé AN), sinon undefined (→ la lecture d'avant). */
export function demoNetzVerlaufFuer({ heute } = {}, { schalter = schalterAn, demo = demoAktiv } = {}) {
  if (!an(schalter) || !istDemo(demo)) return undefined;
  return demoNetzVerlauf(heute);
}

/** La phrase d'une Probe faite sur le Verlauf inventé : marquée (clé AN et Verlauf `demo`) ; sinon la même phrase. */
export function demoSatz(satz, quellen, { schalter = schalterAn } = {}) {
  const v = quellen && typeof quellen === "object" ? quellen.verlauf : null;
  if (!v || v.demo !== true || v.quelle !== DEMO_NETZ_QUELLE || !an(schalter) || !satz) return satz;
  return `${satz} ${DEMO_NETZ_HINWEIS}`;
}
