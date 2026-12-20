// ============================================================
//  V2 · ANSICHT · zeitluecken1220/gesamtFrisch.js (compte 3, 20.12.2026) — concept §13.1 l. 931 « Maintenant : lecture datée par source, AUCUN
//  indicateur global de fraîcheur si une dépendance critique est périmée » (13-04). `gesamtFrisch` (zeit/zeitachse.js) existait
//  sans appelant ; ce module l'appelle sur les sources que le bandeau montre déjà, et ne dit « aktuell » que si c'est vrai.
//  Clé concept:v2_gesamt_frisch_1220 (AUS) ET concept:v2_echte_daten_1217 : sinon l'écran Zeit rend ce qu'il rendait hier, à l'octet.
//  Monté par dazu.js dans l'écran Zeit (comme les autres cartes du dossier) ; QuellenBand.jsx n'est PAS modifié (ses bancs épinglent ses lignes).
//  DÉPENDANCES CRITIQUES = les sources que le bandeau montre et dont l'absence empêche « bereit » (QuellenBand.jsx `ZEIGEN` : les
//  sources obligatoires du domaine « personal », plus Verfügbarkeit, Mitarbeiter-Dokumente, Schulungen). Aucune décision nouvelle :
//  la liste est celle du bandeau (un banc la compare au texte de QuellenBand.jsx).
//  RÈGLES : une source critique qui n'est pas « gelesen » (nicht gelesen, teilweise, veraltet, widerspruch, nicht erlaubt, ou absente de
//  la lecture) rend le global « nicht aktuell » et la nomme. Toutes lues mais SANS durée de validité décidée (table maxalter,
//  clé concept:v2_maxalter_1219) → « gelesen », mais JAMAIS « aktuell » : la fraîcheur n'est pas mesurée (« nicht festgelegt »).
//  PUR : aucune horloge (`jetzt` passé), aucune écriture, aucune paie.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { gesamtFrisch } from "../../zeit/zeitachse.js";
import { quellenZeit } from "../../anschluss/quellenZeit.js";
import { pflichtQuellen } from "../../anschluss/quellen.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";

export const NICHT_GELESEN = "nicht gelesen";
export const V2_GESAMT_FRISCH = "concept:v2_gesamt_frisch_1220";
/** AN seulement si la clé est « an » strict ET concept:v2_echte_daten_1217 « an » strict (toute erreur → AUS). */
export const gesamtFrischAn = () => { try { return schalterAn(V2_GESAMT_FRISCH) === true && v2EchteDatenAn(); } catch { return false; } };

/** Les mêmes sources que `ZEIGEN` de QuellenBand.jsx (les sources qui empêchent « bereit »). */
export const KRITISCH = Object.freeze([...pflichtQuellen(["personal"]), "Verfügbarkeit", "Mitarbeiter-Dokumente", "Schulungen"]);

/**
 * @param o { q (la lecture de QuellenBand : q.a, q.von), stand (appStand), L (lecteur), zeiten (appStandZeiten), jetzt (minute), maxAlter ({ source: minutes }) }
 * @returns null (sans lecture ni heure de jugement : rien plutôt qu'un état inventé) | { art: "nicht_aktuell"|"gelesen_ohne_dauer"|"aktuell", frisch, schlecht[], ohneDauer[], text }
 */
export function gesamtFrischModell({ q = null, stand = null, L = null, zeiten = {}, jetzt, maxAlter = {} } = {}) {
  if (!q || !q.a || !Number.isInteger(jetzt)) return null;
  const z = quellenZeit(q.a, { zeiten, weeks: stand ? stand.weeks : null, von: q.von, L, jetzt, maxAlter });
  // une source critique ABSENTE de la lecture compte comme « nicht gelesen » (jamais ignorée : sinon un vert à tort)
  const bewertungen = KRITISCH.map((name) => { const r = z.zeilen.find((x) => x.quelle === name); return { name, fuerVerdikt: r && r.zustand === "gelesen" ? "gelesen" : "nicht gelesen" }; });
  const g = gesamtFrisch(bewertungen, KRITISCH);
  const m = (n) => maxAlter && Number.isInteger(maxAlter[n]) && maxAlter[n] > 0;
  const ohneDauer = KRITISCH.filter((n) => !m(n));
  const schlecht = bewertungen.filter((b) => b.fuerVerdikt !== "gelesen").map((b) => b.name);
  if (!g.frisch) return { art: "nicht_aktuell", frisch: false, schlecht, ohneDauer, text: `Gesamtstand: nicht aktuell · ${g.text}` };
  if (ohneDauer.length) return { art: "gelesen_ohne_dauer", frisch: false, schlecht: [], ohneDauer,
    text: `Gesamtstand: ${g.text} · Gültigkeitsdauer nicht festgelegt für ${ohneDauer.length} von ${KRITISCH.length} Quellen: Frische nicht gemessen` };
  return { art: "aktuell", frisch: true, schlecht: [], ohneDauer: [], text: `Gesamtstand: aktuell · ${g.text}, alle innerhalb ihrer Gültigkeit` };
}
