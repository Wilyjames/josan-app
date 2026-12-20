// ============================================================
//  V2 · AUSFÜHRUNG · storno1220.js — LOT concept:v2_storno_bedingungen_1220 (20.12.2026, compte 3), concept 14.4, l. 1043 :
//  « Si le décideur renonce au chantier, vérifier si la voiture peut être annulée, à quel coût et avec quelle autorisation. »
//  Fichier VOISIN (wiederaufnahme.js, wiederaufnahme1220.js et ausfuehrung/index.js ne changent pas). PUR, aucune écriture.
//  Pour un dossier tombé, chaque ordre EXÉCUTÉ du même objet (ce qui tient, wiederaufnahme1220.js) reçoit :
//   · annulable ? — selon son geste de la Vernetzung : rueckgaengig → une annulation = une NOUVELLE opération (Rückgängig) ;
//     sans rueckgaengig → seulement une correction (wasRueckgaengig) ; geste illisible → « nicht gelesen » ;
//   · coût — aucun coût d'annulation n'est stocké nulle part : « Preis nicht festgelegt » (jamais inventé) ;
//   · autorisation — le droit existant : Rückgängig est réservé au bureau (lib/zweiTabs1218/rueckRecht.js NUR_BUERO, serveur
//     « kein_recht ») ;
//   · condition du module, lu du NOM de l'Ablauf de l'ordre (« D5.unterkunft.… », « D5.fuhrpark.… », domaenen.gen.js) :
//     Unterkunft = la règle de l'app (unterkunft/logic.js vertragStornoFehler, kuendigungsDeadline) ; le contrat visé par l'ordre
//     n'est pas dans le dossier → « nicht gelesen » ; Fuhrpark = aucune condition d'annulation stockée → « nicht gelesen ».
// ============================================================
import { wasRueckgaengig } from "./wiederaufnahme.js";
import { teilStandAusDossiers, operationAusDossier } from "./wiederaufnahme1220.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
export const PREIS_NICHT_FESTGELEGT = "Preis nicht festgelegt";
export const BERECHTIGUNG = "nur das Büro (wie Rückgängig)";
/** Conditions des modules, telles que l'app les applique déjà (sources ci-dessus). */
export const MODUL_BEDINGUNG = Object.freeze({
  unterkunft: "Unterkunft: stornieren nur vor Vertragsbeginn und ohne erfasste Zahlung, sonst Vertrag beenden (Kündigungsfrist) · betroffener Vertrag: nicht gelesen",
  fuhrpark: "Fuhrpark: keine Stornobedingung gespeichert · nicht gelesen",
});

/** Le module d'un Ablauf, lu de son nom (« D5.unterkunft.fristenGlocken » → « unterkunft ») ; "" sinon. */
export function modulVonAblauf(ablauf) {
  const m = /^D[0-9]+\.([A-Za-z]+)\./.exec(txt(ablauf));
  return m ? m[1] : "";
}

const optionName = (x) => {
  const o = x && Array.isArray(x.optionen) ? x.optionen.find((y) => y && y.id === x.gewaehlt) : null;
  return o ? txt(o.name || o.id) : "nicht gelesen";
};

/** Ce qu'il faut savoir pour annuler UN ordre exécuté : annulable ?, coût, autorisation, condition du module. */
export function stornoBedingung(d, geste = null) {
  const op = operationAusDossier(d, geste);
  const modul = modulVonAblauf(d && d.auftrag && d.auftrag.ablauf);
  const moeglich = op.status !== "bestaetigt" ? "nicht gelesen (nicht ausgeführt)"
    : op.art == null ? "nicht gelesen (Geste nicht gelesen)"
    : wasRueckgaengig(op).art === "wieder_frei" ? "ja, über Rückgängig (eine neue, dokumentierte Operation)" : "nein, nur eine Korrektur";
  return { name: optionName(d), moeglich, kosten: PREIS_NICHT_FESTGELEGT, berechtigung: BERECHTIGUNG,
    bedingung: MODUL_BEDINGUNG[modul] || "Bedingung des Moduls: nicht gelesen" };
}

/** En cas de renoncement à un dossier tombé : les conditions d'annulation de chaque ordre exécuté du même objet. null si pas tombé. */
export function verzichtBedingungen(d, alle = [], gesteVon = () => null) {
  const t = teilStandAusDossiers(d, alle);
  if (!t) return null;
  return t.behalten.map((x) => { let g = null; try { g = gesteVon(x.auftrag && x.auftrag.geste) || null; } catch { g = null; } return stornoBedingung(x, g); });
}
