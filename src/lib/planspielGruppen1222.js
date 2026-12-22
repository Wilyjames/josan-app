// ============================================================
//  planspiel:gruppen_namen_1222 (C2-CSS-RESSOURCEN, compte 2, 22.12.2026) — dans les bâtiments du Planspiel, les groupes
//  portaient le début brut de l'identifiant (« Ev · 8 », « Stoer · 12 », « Kat · 11 », « Ki · 1 », « Quartier · 1 ») faute de
//  nom dans ART_TEXT. Ici un nom allemand simple par famille d'éléments (préfixes de lesen/fiche.gen.json).
//  AUS (clé absente ou ≠ « an ») : gruppenName() === null, l'écran d'hier. PUR ; import : le lecteur de clés seulement.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const GRUPPEN_NAMEN = "planspiel:gruppen_namen_1222";

export const GRUPPEN_1222 = new Map(Object.entries({
  quartier: "Hauptgebäude",
  abl: "Abläufe", ap: "Autopilot", audit: "Auditmappe", auf: "Aufgaben", aus: "Ausnahmen", auto: "Selbstständigkeit",
  basis: "Grundlagen", bed: "Bedingungen", beobachter: "Schätzer", ber: "Bereiche", bilanz: "Bilanz", blk: "Blockaden",
  boulevard: "Phasen", bs: "Baustellen", dossier: "Vorgänge", esk: "Eskalation", ev: "Ereignisse", fakt: "Fakten",
  fn: "Funktionen", frische: "Aktualität", g1: "Beauftragt", g2: "Geplant", g3: "Bestätigt", g4: "Durchgeführt",
  g6: "Freigegeben", g7: "Bilanz", gewicht: "Gewichte", grenze: "Grenzen", hand: "Handgriffe", hebel: "Hebel",
  karte: "Wartet auf dich", kat: "Katalog", kette: "Ketten", ki: "KI", korr: "Korrekturen", lex: "Lexoffice",
  luecke: "Was fehlt", lv: "Leistungsverzeichnis", ma: "Mitarbeiter-App", mod: "Module", motor: "Motor-Uhr",
  netz: "Netz der Abläufe", org: "Organe", ort: "Orte", phase: "Entwicklung", plan: "Plan", prof: "Profile",
  schalter: "Schalter", schicht: "Schicht", schritt: "Schritte", schutz: "Schutz", sicht: "Ansichten", sig: "Signale",
  sim: "Simulator", start: "Von allein erkannt", stoer: "Arten von Störungen", ter: "Außendienst", totzeit: "Wartezeit",
  uw: "Was wäre, wenn?", ver: "Vertretungen", verh: "Verhalten im Betrieb", verteilung: "Verteilung", weiche: "Weichen",
  wochenplan: "Wochenplan", ziel: "Ziele der Profile",
}));

/** Nom du groupe pour ce préfixe, ou null (clé AUS, ou préfixe inconnu : la table d'hier décide). */
export function gruppenName(art) {
  return GRUPPEN_1222.has(art) && schalterAn(GRUPPEN_NAMEN) ? GRUPPEN_1222.get(art) : null;
}
