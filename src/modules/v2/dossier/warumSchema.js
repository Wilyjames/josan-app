// ============================================================
//  V2 · DOSSIER · warumSchema.js (compte 2, fenêtre C2-MODELL, 19.12.2026) — LE SCHÉMA « POURQUOI ? » CÔTÉ MOTEUR
//  (concept 5.2), lu sur le graphe daté de dossier/graph.js. AJOUT seulement : graph.js et beziehung.js ne changent pas.
//
//   Vertrag und Los ── Bedarf ── Einsatz auf einer Baustelle          (herkunft : sens retour)
//        Schicht ─┬─ Funktionen und Bestätigungen                     (bedingungen : sens aller, par famille)
//                 ├─ Zugang und Pflichten
//                 ├─ Fahrer, Fahrzeug und Plätze ── geteilte Reserve   (geteilt : wasHaengtAb sur chaque ressource)
//                 ├─ Material rechtzeitig
//                 └─ Bett nach der Schicht
//        Ausführung ── LN ── Freigabe ── Bilanz ; Rechnung ── Zahlung  (folge : « nicht gemessen » si rien n'est relié)
//
//  · Un clic sur la vacation : `listen` = conditions geprüft / offen / unbekannt. Une famille sans relation lue est
//    « unbekannt » (nicht gelesen), jamais « geprüft ».
//  · Un clic sur le véhicule : `abhaengig(g, "fahrzeug:…")` = tous les trajets et postes qui en dépendent (graph.wasHaengtAb).
//  · Chaque conclusion nomme sa source (quelle, version, id de relation) : on remonte jusqu'à elle.
//  · `merkmale` d'une relation n'est jamais recopié (le motif d'une absence n'en sort pas).
//  · Le retour : `pfadStart` / `pfadOeffnen` / `pfadZurueck` — le point de départ reste sélectionné au retour.
//  L'écran « Warum? » (ansicht/warum) est au compte 1 : ce fichier ne l'importe pas et ne le modifie pas.
//  PUR : importe ./graph.js et ./beziehung.js. Clé : concept:v2_modell_ebenen_1219 (AUS) — aucun hôte ne l'appelle.
// ============================================================
import { abhaengigkeiten, wasHaengtAb } from "./graph.js";
import { knotenVon } from "./beziehung.js";

const artVon = (k) => String(k).split(":")[0];

export const HERKUNFT_ARTEN = Object.freeze(["vertrag", "projekt", "los", "bedarf", "einsatz", "baustelle"]);
export const FAMILIEN = Object.freeze([
  { id: "funktionen", titel: "Funktionen und Bestätigungen", arten: ["person", "funktion", "bestaetigung"] },
  { id: "zugang", titel: "Zugang und Pflichten", arten: ["dokument", "zugang", "pflicht"] },
  { id: "fahrt", titel: "Fahrer, Fahrzeug und Plätze", arten: ["fahrzeug", "fahrt", "fahrer"] },
  { id: "material", titel: "Material rechtzeitig", arten: ["artikel", "material"] },
  { id: "bett", titel: "Bett nach der Schicht", arten: ["bett", "unterkunft"] },
]);
export const FOLGE_KETTEN = Object.freeze([
  ["ausfuehrung", "ln", "freigabe", "bilanz"],
  ["rechnung", "zahlung"],
]);
const FOLGE_TITEL = Object.freeze({ ausfuehrung: "Ausführung", ln: "Leistungsnachweis", freigabe: "Freigabe", bilanz: "Menge in der Bilanz", rechnung: "Rechnung", zahlung: "Zahlungseingang" });
const ZUSTAND = Object.freeze({ geprueft: "geprüft", offen: "offen", unbekannt: "unbekannt" });
const FAMILIE_VON = new Map(FAMILIEN.flatMap((f) => f.arten.map((a) => [a, f.id])));
const FOLGE_ARTEN = new Set(FOLGE_KETTEN.flat());

const quelleVon = (b) => ({ beziehung: b.id, quelle: b.quelle, version: b.version, pruefung: b.pruefung });

/**
 * Le schéma 5.2 autour d'une vacation (ou d'un poste).
 * @returns { start, herkunft: [{knoten, art, quellen}], bedingungen: [{id, titel, zustand, text, knoten, quellen}],
 *            listen: {geprueft, offen, unbekannt}, geteilt: [{ressource, auch: [knoten]}], folge: [[{art, titel, knoten|null, text}]] }
 */
export function warumSchema(g, startKnoten, { fenster = null } = {}) {
  const s = knotenVon(startKnoten);
  const kante = (id) => g.kanten.get(id);
  const letzte = (r, k) => [...new Set((r.pfade[k] || []).map((p) => p[p.length - 1]).filter(Boolean))].map(kante).filter(Boolean);

  const rueck = abhaengigkeiten(g, s, { richtung: "rueck", fenster });
  const herkunft = rueck.erreicht.filter((k) => HERKUNFT_ARTEN.includes(artVon(k)))
    .map((k) => ({ knoten: k, art: artVon(k), quellen: letzte(rueck, k).map(quelleVon) }));

  // le sens aller s'arrête aux nœuds de la suite (exécution, LN…) : ils ne sont pas des conditions
  const vor = abhaengigkeiten(g, s, { richtung: "vor", fenster, filter: (b) => !FOLGE_ARTEN.has(artVon(knotenVon(b.von))) });
  const bedingungen = FAMILIEN.map((f) => {
    const knoten = vor.erreicht.filter((k) => FAMILIE_VON.get(artVon(k)) === f.id);
    const rel = knoten.flatMap((k) => letzte(vor, k));
    const zustand = !rel.length ? "unbekannt" : rel.some((b) => b.pruefung === "offen") ? "offen"
      : rel.some((b) => b.pruefung !== "geprueft") ? "unbekannt" : "geprueft";
    return { id: f.id, titel: f.titel, zustand, text: rel.length ? `${f.titel}: ${ZUSTAND[zustand]}` : `${f.titel}: nicht gelesen`,
      knoten, quellen: rel.map(quelleVon) };
  });
  const listen = { geprueft: [], offen: [], unbekannt: [] };
  for (const b of bedingungen) listen[b.zustand].push(b.id);

  const geteilt = bedingungen.flatMap((b) => b.knoten).filter((k) => ["fahrzeug", "bett", "artikel"].includes(artVon(k)))
    .map((k) => ({ ressource: k, auch: wasHaengtAb(g, k, { fenster, zielArt: artVon(s) }).betroffen.filter((x) => x !== s) }))
    .filter((x) => x.auch.length);

  const alleVor = abhaengigkeiten(g, s, { richtung: "vor", fenster });
  const folge = FOLGE_KETTEN.map((kette) => kette.map((art) => {
    const k = alleVor.erreicht.find((x) => artVon(x) === art) || null;
    return { art, titel: FOLGE_TITEL[art], knoten: k, text: k ? FOLGE_TITEL[art] : `${FOLGE_TITEL[art]}: nicht gemessen` };
  }));
  return { start: s, herkunft, bedingungen, listen, geteilt, folge };
}

/** Clic sur une ressource (véhicule, lit, article) : tout ce qui en dépend, avec les chemins (5.2). */
export function abhaengig(g, ressource, { fenster = null } = {}) {
  const r = abhaengigkeiten(g, ressource, { richtung: "rueck", fenster });
  return { ressource: r.start, betroffen: r.erreicht, fahrten: r.erreicht.filter((k) => artVon(k) === "fahrt"),
    posten: r.erreicht.filter((k) => ["posten", "schicht"].includes(artVon(k))) };
}

/** La source d'une conclusion : la relation et ce qui la fonde (sans merkmale). */
export function quelleDerAussage(g, beziehungId) {
  const b = g.kanten.get(beziehungId);
  return b ? { ...quelleVon(b), von: knotenVon(b.von), nach: knotenVon(b.nach), typ: b.typ } : null;
}

// ---- le parcours et le retour : le point de départ reste sélectionné ----
export const pfadStart = (knoten) => Object.freeze({ start: knotenVon(knoten), stapel: Object.freeze([knotenVon(knoten)]), ausgewaehlt: knotenVon(knoten) });
export function pfadOeffnen(p, knoten) {
  const k = knotenVon(knoten);
  if (!k || k === p.ausgewaehlt) return p;
  return Object.freeze({ start: p.start, stapel: Object.freeze([...p.stapel, k]), ausgewaehlt: k });
}
export function pfadZurueck(p) {
  if (p.stapel.length <= 1) return p;
  const stapel = p.stapel.slice(0, -1);
  return Object.freeze({ start: p.start, stapel: Object.freeze(stapel), ausgewaehlt: stapel[stapel.length - 1] });
}
