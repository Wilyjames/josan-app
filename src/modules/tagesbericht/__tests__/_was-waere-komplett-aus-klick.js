// M10 (04.12) lot T9 zwilling-was-waere-komplett : LES CLICS « AUS » COMPARÉS À L'OCTET. La carte « Was wäre, wenn? » du Cockpit
// est rendue par le mini-rendu sans DOM (mod-1111 ; le fichier de test pose le faux React), chaque scénario ouvert puis lancé ;
// l'arbre de la carte (balises, attributs, textes ; les fonctions écartées) est mis en texte. Ce fichier n'importe RIEN de neuf :
// il tourne tel quel sur la base 05c911c11 et sur la branche. DONNÉES INVENTÉES, aucun nom de personne.
import { createElement } from "react";
import NetzCockpit from "../components/NetzCockpit.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";

const F = [{ id: "verwaltung", name: "Verwaltung" }, { id: "einsatzleitung", name: "Einsatzleitung" }, { id: "qm", name: "QM" }];
// des modèles inventés aux ids du câblage réel (DRAHT_VORSCHLAEGE) : un fait, une suite, un sous-Ablauf
const M = [
  { id: "neue_baustelle", name: "Neue Baustelle", schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Angebot", frist_werktage: 2 },
    { nr: 2, funktion_id: "einsatzleitung", titel: "Sicherungspläne erstellen", frist_werktage: 3 }, { nr: 3, funktion_id: "verwaltung", titel: "Rechnung", frist_werktage: 2 }] },
  { id: "sicherungsplan", name: "Sicherungsplan", schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Plan zeichnen", frist_werktage: 4 }] },
  { id: "arbeitsunfall", name: "Arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Aufnehmen", frist_werktage: 1 },
    { nr: 2, funktion_id: "verwaltung", titel: "Melden", frist_werktage: 2 }] },
  { id: "abwesenheit_ersatz", name: "Ersatz", schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Ersatz suchen", frist_werktage: 1 }] },
  { id: "mietmaterial", name: "Mietmaterial", schritte: [{ nr: 1, funktion_id: "qm", titel: "Bestellen", frist_werktage: 2 }] },
];
const kette = (id, lage) => ({ kette: { id, kontext: { folge: { modell: { id: "neue_baustelle", name: "Neue Baustelle" } } } }, lage });
const LAUFEND = [
  kette("k1", [{ nr: 1, funktion_id: "verwaltung", titel: "Angebot", frist_werktage: 2, stand: "erledigt" },
    { nr: 2, funktion_id: "einsatzleitung", titel: "Sicherungspläne erstellen", frist_werktage: 3, stand: "offen", aufgabe: { deadline: "2026-12-07" } },
    { nr: 3, funktion_id: "verwaltung", titel: "Rechnung", frist_werktage: 2, stand: "wartet" }]),
];
const ZU = [{ funktion_id: "verwaltung", art: "vertretung", gueltig_ab: "2026-01-01", archiviert: false }, { funktion_id: "verwaltung", art: "haupt", gueltig_ab: "2026-01-01" }];
const AN = { netz: true, leitung: true, steuerung: true, echt: true, wasWaere: true };
const START = { vorschlaege: [], leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN };

const ohneFn = (p) => Object.fromEntries(Object.entries(p || {}).filter(([n, v]) => n !== "children" && typeof v !== "function").sort((a, b) => a[0].localeCompare(b[0])));
const text = (k) => (k.text != null ? JSON.stringify(k.text) : `<${k.tag} ${JSON.stringify(ohneFn(k.props))}>${(k.kinder || []).map(text).join("")}</${k.tag}>`);

/**
 * Les scènes : la carte fermée ; chaque scénario ouvert ; chaque scénario lancé (avec et sans affectations, dossiers lisibles ou non).
 * `mini` = { zeichnen, zuruecksetzen } du mini-rendu ; `karte` = les clés (on y ajoute celle du lot sous ses formes AUS).
 * → { nom: texte de la carte }
 */
export function klickSzenen(mini, karte) {
  const { zeichnen, zuruecksetzen } = mini;
  const aus = {};
  schalterLeserSetzen(() => karte);
  try {
    const varianten = { voll: { zuordnungen: ZU, laufendFehler: false }, leer: { zuordnungen: [], laufendFehler: false }, blind: { zuordnungen: null, laufendFehler: true } };
    for (const [vn, v] of Object.entries(varianten)) {
      for (const art of ["ausfall", "ereignis", "mehr"]) {
        zuruecksetzen();
        const el = createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, laufendFehler: v.laufendFehler, zuordnungen: v.zuordnungen, an: AN, jetzt: JETZT, start: START });
        let r = zeichnen(el);
        const karteVon = (x) => x.finde((k) => k.props && k.props["data-cockpit"] === "was-waere")[0];
        if (art === "ausfall" && vn === "voll") aus.zu = text(karteVon(r));
        r.finde((k) => k.tag === "button" && k.props["data-wasw-szenario"] === art)[0].props.onClick(); r = zeichnen(el);
        aus[`${vn}_${art}_offen`] = text(karteVon(r));
        r.finde((k) => k.tag === "button" && k.props["data-wasw-geste"] === "rechnen")[0].props.onClick(); r = zeichnen(el);
        aus[`${vn}_${art}_ergebnis`] = text(karteVon(r));
      }
    }
  } finally { schalterLeserSetzen(null); }
  return aus;
}
export const KLICK_KARTE = { ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:was_waere_1203": "an" };
