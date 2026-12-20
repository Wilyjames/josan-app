// ============================================================
//  V2 · ANSCHLUSS (plan 1217, fenêtre V2-RACCORD) · quellen.js — LE REGISTRE DES SOURCES RÉELLES (concept 16.7).
//  Chaque source que les moteurs V2 consomment, telle que l'app la lit DÉJÀ : son nom (allemand, celui du verdict),
//  l'endroit où l'app la tient (clé app_state, table ou RPC), le lot V2 qui la consomme, et les domaines pour lesquels
//  elle est OBLIGATOIRE (CONTRAT §2 règle 1 : une source obligatoire « nicht gelesen » interdit « bereit »).
//  Aucune source de paie : ni woche.js, ni lohn*, ni vertretungQuelle.js (le Vertretungsplan arrive déjà projeté par
//  l'appelant). La semaine stockée est décodée par v2/ziel/lesen/wocheEntpacken.js (copie des positions, sans woche.js).
//  PUR : aucun import.
// ============================================================

export const QUELLEN = Object.freeze([
  { name: "Wochenplan", feld: "weeks", herkunft: "app_state plan:week:<tag>", lot: "personal (R-B), dossier (T-A), ziel (T-B)", pflicht: ["personal", "fahrzeug", "betten", "material"] },
  { name: "Stammdaten", feld: "sd", herkunft: "app_state app:stammdaten (mitarbeiter[].id/name/kuerzel)", lot: "personal (R-B)", pflicht: ["personal"] },
  { name: "Qualifikationen", feld: "qualis", herkunft: "app_state state:qualis + Richter qualifikationFuer (Echtdaten: anschluss/juges qualifikationAm, ohne Lohn)", lot: "personal (R-B)", pflicht: ["personal"] },
  { name: "Mitarbeiter-Dokumente", feld: "maDokumente", herkunft: "app_state state:dokumente + Richter maPlanbar", lot: "personal (R-B)", pflicht: [] },
  { name: "Abwesenheiten", feld: "antraege", herkunft: "app_state state:antraege + Richter abwesenheitAm (nur ob, nie warum; Echtdaten: anschluss/juges abwesendAm, ohne Lohn)", lot: "personal (R-B)", pflicht: ["personal"] },
  { name: "Schulungen", feld: "schulungen", herkunft: "Schulungen + Richter schulungAm (anschluss/juges inSchulungAm, ohne Lohn; Daten noch nicht im Relais)", lot: "personal (R-B)", pflicht: [] },
  { name: "Verfügbarkeit", feld: "verf", herkunft: "app_state state:verf", lot: "personal (R-B)", pflicht: [] },
  { name: "Fahrzeuge", feld: "fahrzeuge", herkunft: "app_state state:fuhrpark (fahrzeuge)", lot: "ressourcen (R-C)", pflicht: ["fahrzeug"] },
  { name: "Fahrzeug-Zuordnungen", feld: "fahrzeugZuordnungen", herkunft: "app_state state:fuhrpark (zuordnungen)", lot: "ressourcen (R-C), dossier (T-A)", pflicht: ["fahrzeug"] },
  { name: "Führerscheine", feld: "fuehrerscheine", herkunft: "Fuhrpark-Akten + Werkzeug fuehrerscheinStatus", lot: "ressourcen (R-C)", pflicht: [] },
  { name: "Unterkünfte", feld: "unterkuenfte", herkunft: "app_state state:unterkunft (Häuser und Belegungen)", lot: "ressourcen (R-C), resilienz (T-C), dossier (T-A)", pflicht: ["betten"] },
  { name: "Material", feld: "inventar", herkunft: "app_state state:material (Inventar)", lot: "ressourcen (R-C)", pflicht: ["material"] },
  { name: "Material-Bewegungen", feld: "bewegungen", herkunft: "app_state state:material (Bewegungen) + Werkzeug artikelStand", lot: "ressourcen (R-C)", pflicht: ["material"] },
  { name: "Vertretungsplan", feld: "vertretungsplan", herkunft: "RPC tagesbericht_vertretungsplan, vom Aufrufer projiziert (planProjizieren)", lot: "ressourcen (R-C)", pflicht: ["buero"] },
  { name: "Zwilling-Katalog", feld: "katalog", herkunft: "RPC zwilling_katalog_stand (zwillingRegler/laden.js, Zustand stand.js)", lot: "autonomie (T-D), ausfuehrung (T-A)", pflicht: ["autonomie"] },
]);

export const DOMAENEN = Object.freeze(["personal", "fahrzeug", "betten", "material", "buero", "autonomie"]);

/** Les noms des sources obligatoires pour un domaine (ou plusieurs). */
export function pflichtQuellen(domaenen = DOMAENEN) {
  const d = new Set(Array.isArray(domaenen) ? domaenen : [domaenen]);
  return QUELLEN.filter((q) => q.pflicht.some((x) => d.has(x))).map((q) => q.name);
}

export const quelleNach = (name) => QUELLEN.find((q) => q.name === name) || null;
