// ============================================================
//  K2 · 01.10.2026, LES DOMAINES QUI ENTRENT AU REGISTRE, ET DANS QUEL ORDRE.
//  (Concept Datencenter v3 §13 ; mission K2, livrable ①.)
//
//  L'ORDRE EST CELUI DU CONCEPT, ET IL N'EST PAS ENCORE UNE DÉCISION. Le §13
//  range K2 ainsi : Tankbelege et Anfragen, puis la Personalakte et
//  `state:qualis` réunis (défaut C4), le Fuhrpark, les Anträge, l'Aushang, les
//  Berichte ; la paie EN DERNIER parmi les domaines anciens ; l'Unterkunft à
//  part, puisqu'elle n'a rien à migrer (C10). L'ordre définitif est la
//  décision ② de le propriétaire (§15) : elle n'est pas tombée (Q-Datencenter ① ne
//  tranche que la bascule de lecture, et la refuse). Ce fichier suit donc la
//  recommandation du concept, et le rapport le met dans `offen`.
//
//  CE QUE VEUT DIRE « ENTRER AU REGISTRE » ICI, ET CE QUE CELA NE VEUT PAS
//  DIRE. Un domaine `nachfuehren: true` voit ses pièces INSCRITES au registre
//  à chaque écriture de sa source (`registerNachfuehrung.js`) : le Datencenter
//  les lit alors par leur fiche (identité persistante, Zeiger), sans doublon,
//  par la passerelle de K1. Ce n'est PAS la bascule de lecture vers les
//  tables (Q-Datencenter ① : NON pour aucun domaine tant qu'aucun déversement
//  n'est écrit et compté), et ce n'est pas non plus la fin de la fiche du
//  domaine : `fichePflege` NOMME les champs documentaires que le domaine écrit
//  encore lui-même. La condition de sortie du §13 (« aucun module ne doit plus
//  écrire sa propre forme documentaire pour les pièces passées au registre »)
//  n'est atteinte que quand cette liste est vide, et le banc la compte au lieu
//  de la taire.
//
//  UN SEUL DOMAINE À LA FOIS (mission : « jamais plus d'un à la fois »). Seul
//  le premier est allumé.
// ============================================================

export const K2_DOMAENEN = Object.freeze([
  Object.freeze({
    id: "tankbelege", reihenfolge: 1,
    module: Object.freeze(["tb", "anf"]),
    quellen: Object.freeze(["state:fuelreq"]),
    // 26.10.2026 · W2 P02 — ce que le semis de CE domaine doit LIRE (clés de
    // `datencenterRepository.quellen`) : les pièces `tb`/`anf` naissent toutes
    // dans `state:fuelreq`. Un domaine sans `lesen` relit les seize sources.
    lesen: Object.freeze(["state:fuelreq"]),
    autoritaet: "kraftstoff",
    nachfuehren: true,
    // Ce que le module Kraftstoff écrit ENCORE comme forme documentaire sur
    // le Beleg (`kraftstoff/repository.js`) : le nom du fichier. Les
    // identifiants des fichiers (`dateiId`, `dateien`) restent légitimes : le
    // §4 permet au domaine de garder « l'identifiant du document » quand sa
    // logique en a besoin (l'OCR et la Prüfung du Beleg lisent ses fichiers).
    fichePflege: Object.freeze(["fname"]),
  }),
  Object.freeze({
    id: "personal", reihenfolge: 2,
    module: Object.freeze(["md", "quali"]),
    quellen: Object.freeze(["state:verwaltung", "state:personalakte", "state:qualis"]),
    autoritaet: "verwaltung",
    nachfuehren: false,
    // Le cas le plus difficile (mission : « après les Tankbelege, pas
    // avant ») : deux cycles de vie, deux cascades de retrait, dont
    // `nachweiseArchivieren` qui écrit dans une clé qui n'est pas la sienne.
    grund: "C4: zwei Lebenszyklen, nachweiseArchivieren schreibt in state:qualis",
    fichePflege: Object.freeze(["fname", "dateiId", "ablaufAm", "fileId", "ablauf"]),
  }),
  Object.freeze({ id: "fuhrpark", reihenfolge: 3, module: Object.freeze(["fz", "pr"]),
    quellen: Object.freeze(["state:fuhrpark"]), autoritaet: "fuhrpark", nachfuehren: false,
    fichePflege: Object.freeze(["dateiId", "name", "gueltigBis", "unterschriftId"]) }),
  Object.freeze({ id: "antraege", reihenfolge: 4, module: Object.freeze(["au"]),
    quellen: Object.freeze(["state:antraege"]), autoritaet: "verwaltung", nachfuehren: false,
    fichePflege: Object.freeze(["fileId", "fname"]) }),
  Object.freeze({ id: "aushang", reihenfolge: 5, module: Object.freeze(["anschlag"]),
    quellen: Object.freeze(["state:anschlaege"]), autoritaet: null, nachfuehren: false,
    fichePflege: Object.freeze(["dateiId", "gueltigBis"]) }),
  Object.freeze({ id: "berichte", reihenfolge: 6, module: Object.freeze(["bericht"]),
    quellen: Object.freeze(["state:koordination"]), autoritaet: null, nachfuehren: false,
    fichePflege: Object.freeze(["dateiId"]) }),
  // LA PAIE EN DERNIER : la plus protégée (§13), et sa lecture est fermée aux
  // profils sans `lohn.select` (n°450).
  Object.freeze({ id: "lohn", reihenfolge: 7, module: Object.freeze(["lohn", "lohnexport"]),
    quellen: Object.freeze(["state:lohn", "state:lohnexporte"]), autoritaet: "lohn", nachfuehren: false,
    fichePflege: Object.freeze(["fileId"]) }),
  // L'UNTERKUNFT À PART (C10) : aucun chemin de document à migrer. Elle naîtra
  // au registre le jour où elle aura une porte de dépôt de pièce, et pas avant.
  Object.freeze({ id: "unterkunft", reihenfolge: null, module: Object.freeze([]),
    quellen: Object.freeze([]), autoritaet: "unterkunft", nachfuehren: false,
    grund: "C10: keine Belegablage im Modul, nichts zu migrieren",
    fichePflege: Object.freeze([]) }),
]);

/** Le domaine d'un module d'origine (`tb` → tankbelege), ou `null`. */
export const domaeneVonModul = (modul) => K2_DOMAENEN.find((d) => d.module.includes(String(modul || ""))) || null;

/** Les domaines allumés dont une clé source vient d'être écrite. */
export const domaenenFuerSchluessel = (key) =>
  K2_DOMAENEN.filter((d) => d.nachfuehren && d.quellen.includes(String(key || "")));

/** La condition de sortie du §13, comptée domaine par domaine : un domaine
 *  allumé dont `fichePflege` n'est pas vide n'a PAS fini, et le dit. */
export function ausgangsBedingung() {
  return K2_DOMAENEN.filter((d) => d.nachfuehren).map((d) => ({
    id: d.id, erfuellt: d.fichePflege.length === 0, nochGeschrieben: [...d.fichePflege],
  }));
}
