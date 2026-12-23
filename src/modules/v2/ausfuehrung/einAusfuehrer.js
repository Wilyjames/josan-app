// ============================================================
//  V2 · K-R6 (compte 3, 19.12.2026) · einAusfuehrer.js — UN SEUL EXÉCUTEUR : CELUI DE LA VERNETZUNG (concept 14.1-14.3,
//  12.2 « un seul propriétaire de l'exécution » ; LISTE-RESTE-V2 R6 ; étude-2 E2-038, E2-141, contradiction n° 5).
//  Clé concept:v2_ein_ausfuehrer_1219 (AUS par défaut). Fiche : docs/schalter/concept-v2-ein-ausfuehrer-1219.md.
//   · CLIENT : AN → `ausfuehren()` (v2/ausfuehrung/ausfuehren.js, le second exécuteur V2, appelé par aucun écran) n'envoie
//     PLUS RIEN par ses `haende` : la vérification de ce qui est déjà parti (R33) reste, puis chaque opération ouverte est
//     rendue « ueber_vernetzung ». Le seul chemin qui agit est le dossier stocké → `stufeHandeln` de la Vernetzung
//     (dossier/speicher.js `entscheiden`), puis Ja / Nein / Rückgängig de la Vernetzung (écran Lot E).
//   · SERVEUR (migration 20261219683100, écrite seulement) : AN → aucun ordre « v2dossier:… » sans dossier stocké.
//   · INVENTAIRE `AUSFUEHRUNGS_WEGE` : chaque endroit de src/modules/v2 qui peut écrire, avec sa classe ; le banc
//     `ein-ausfuehrer-r6-1219.test.js` balaie src/modules/v2 et échoue si un chemin d'écriture n'y figure pas.
//  Clé AUS : `einAusfuehrerAn` faux → ausfuehren.js se comporte exactement comme avant.
//  PUR : aucune importation.
// ============================================================
export const EIN_AUSFUEHRER_SCHALTER = "concept:v2_ein_ausfuehrer_1219";
export const UEBER_VERNETZUNG = "Ausführung nur über die Vernetzung: gespeicherte Entscheidung wählen.";

/** La clé, lue dans la carte passée par l'appelant (même lecture que `concept:v2_ausfuehrung_1216` dans ausfuehren.js). */
export function einAusfuehrerAn(karte) {
  try { return !!(karte && karte[EIN_AUSFUEHRER_SCHALTER] === "an"); } catch { return false; }
}

/** AN : aucune opération n'est envoyée par la V2 ; les opérations encore ouvertes sont dites « ueber_vernetzung ». */
export function nurVernetzung(dossier, protokoll, stand) {
  const fertig = new Set(["bestaetigt", "storniert", "abgelehnt"]);
  const schon = new Set(protokoll.map((p) => p.op));
  const plus = (dossier && Array.isArray(dossier.operationen) ? dossier.operationen : [])
    .filter((op) => !fertig.has(op.status) && !schon.has(op.id))
    .map((op) => ({ op: op.id, schluessel: op.schluessel, stand: "ueber_vernetzung", grund: UEBER_VERNETZUNG }));
  return { lauf: "vernetzung", dossier, protokoll: [...protokoll, ...plus], stand };
}

/** Classes : vernetzung (geste réel, exécuteur unique) · dossier (stockage de la décision, aucun geste) · marke (lu /
 *  pris en charge, signal) · abgeschaltet (second exécuteur, coupé par la clé AN). */
export const AUSFUEHRUNGS_WEGE = Object.freeze([
  { datei: "src/modules/v2/ansicht/entscheidung/EntscheidungAnlegen.jsx", aufruf: "stufeHandeln", klasse: "vernetzung", braucht: "gespeichertes Dossier (speicher.js entscheiden)" },
  { datei: "src/modules/v2/ansicht/entscheidung/EntscheidungAnlegen.jsx", aufruf: "neinSagen", klasse: "vernetzung", braucht: "Auftrag des Dossiers" },
  { datei: "src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx", aufruf: "jaSagen", klasse: "vernetzung", braucht: "Auftrag eines gespeicherten Dossiers" },
  { datei: "src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx", aufruf: "neinSagen", klasse: "vernetzung", braucht: "Auftrag eines gespeicherten Dossiers" },
  { datei: "src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx", aufruf: "rueckgaengigMachen", klasse: "vernetzung", braucht: "Auftrag eines gespeicherten Dossiers" },
  { datei: "src/modules/v2/dossier/speicher.js", aufruf: "zwilling_entscheidung_speichern", klasse: "dossier", braucht: "—" },
  { datei: "src/modules/v2/dossier/speicher.js", aufruf: "zwilling_entscheidung_reservieren", klasse: "dossier", braucht: "gespeichertes Dossier" },
  { datei: "src/modules/v2/dossier/speicher.js", aufruf: "zwilling_entscheidung_entscheiden", klasse: "dossier", braucht: "Auftrag der Vernetzung mit der Dossier-Kennung" },
  { datei: "src/modules/v2/dossier/speicher.js", aufruf: "zwilling_entscheidung_verwerfen", klasse: "dossier", braucht: "gespeichertes Dossier" },
  { datei: "src/modules/v2/dossier/speicher.js", aufruf: "zwilling_entscheidung_messen", klasse: "dossier", braucht: "entschiedenes Dossier" },
  { datei: "src/modules/v2/dossier/speicher.js", aufruf: "zwilling_entscheidung_vorpruefen", klasse: "dossier", braucht: "gespeichertes Dossier" },
  { datei: "src/modules/v2/dossier/speicher.js", aufruf: "zwilling_entscheidung_phase_notieren", klasse: "dossier", braucht: "gespeichertes Dossier" },   // lot 13 n°105 (concept:v2_dossier_phasen_1220) : une note du journal du cycle, aucun geste métier
  { datei: "src/modules/v2/dossier/speicher.js", aufruf: "zwilling_entscheidung_operationen_melden", klasse: "dossier", braucht: "Aufträge der Vernetzung mit der Schlüssel der Operation" },   // lot 14 n°105 (concept:v2_dossier_mehrere_auftraege_1220) : note les ordres déjà partis, aucun geste métier
  { datei: "src/modules/v2/dossier/zweiter.js", aufruf: "zwilling_entscheidung_zweiter_setzen", klasse: "dossier", braucht: "gespeichertes Dossier" },
  { datei: "src/modules/v2/anschluss/SignalMarken.jsx", aufruf: "upsert", klasse: "marke", braucht: "—" },
  { datei: "src/modules/v2/kanal/einmal.js", aufruf: "zwilling_ereignis_melden", klasse: "marke", braucht: "—" },
  { datei: "src/modules/v2/anschluss/zuordnungServer1220.js", aufruf: "upsert", klasse: "marke", braucht: "—" },   // cea452661ac (fix:v2_zuordnung_server_1220, ordre n°119, AUS) : « Zuordnung bestätigt » gardé au serveur, aucun geste métier
  { datei: "src/modules/v2/pilot/passage1220.js", aufruf: "insert", klasse: "marke", braucht: "—" },   // 212bfc1e392 (concept:v2_pilot_passage_1220, lot 26 n°105, AUS) : un point de passage du Pilot coché par son rôle, aucun geste métier
  { datei: "src/modules/v2/ansicht/pilot/losStand1222.jsx", aufruf: "upsert", klasse: "marke", braucht: "—" },   // C2 22.12 (planspiel:konzept_auftrag_daten_1222, AUS) : le Stand d'un Los L0–L7 posé par la direction (17.4), aucun geste métier
  { datei: "src/modules/v2/ausfuehrung/ausfuehren.js", aufruf: "haende", klasse: "abgeschaltet", braucht: "Schlüssel AN: nichts wird gesendet" },
]);
