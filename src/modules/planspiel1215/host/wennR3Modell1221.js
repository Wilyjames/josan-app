// ============================================================
//  PLANSPIEL · L5 P-V2-WENN-R3 (compte 3, 21.12.2026) — le modèle PUR de la vue du lieu « Probe » (host/WennR3Ansicht1221.jsx) :
//  quelles parties du concept chaque onglet de la Zwilling-Steuerung monté porte, et sous quelles clés EXISTANTES il s'affiche. Aucune clé n'est
//  allumée ici : on LIT leur état (`an(key)`), la vue dit « an » ou « aus ». Chargé seulement avec la vue
//  (clé planspiel:v2_wenn_r3_1221 AN, à l'ouverture du lieu).
// ============================================================

export const AUS_TEXT = "ausgeschaltet";
export const NG_TEXT = "nicht gelesen";

/** Les clés que lisent les écrans montés, avec leurs mots pour la Leitung. */
export const SCHALTER_WORT = Object.freeze({
  "concept:v2_echte_daten_1217": "Echte Daten",
  "concept:v2_szenarien_echt_1219": "Szenarien auf der echten Woche",
  "concept:v2_ecran_szenarien_1218": "Szenarien (Übung)",
  "concept:v2_ecran_vergleich_1217": "Vergleich der Varianten",
  "concept:v2_inverse_1219": "Strategie 30 und 90 Tage",
  "concept:v2_inverse_reel_1219": "Strategie auf dem echten Plan",
  "concept:v2_entlastung_belegt_1219": "Gewonnene Stunden, belegt",
  "concept:v2_ecran_choix_1219": "Gewissheit und Abwägung",
  "concept:v2_abwaegung_rang_1219": "Rangfolge der Abwägung",
  "concept:v2_ecran_krise_1217": "Krise",
  "concept:v2_krise_echt_1219": "Krise auf echten Daten",
  "concept:v2_krise_voll_1218": "Krise, ganzer Ablauf",
  "concept:v2_fristen_fragil_1219": "Fristen und Fragilität",
  "concept:v2_fristen_echt_1219": "Echte Fristen",
  "concept:v2_ecran_modi_1218": "Digitaler Zwilling, vier Ansichten",
  "concept:v2_zwilling_reel_1219": "Zwilling auf dem echten Plan",
  "concept:v2_profile15_ecran_1220": "Organisation",
  "concept:v2_kataloge_vergleich_1220": "Katalog und Selbstständigkeit verglichen",
  "concept:v2_ecran_selbst_1217": "Selbstständigkeit (V2)",
  "zwilling:leitstand_voll_1213": "Reiter „Vergleich“ der Zwilling-Steuerung",
});

/** Les entrées de la vue, dans l'ordre. `tab` : l'onglet de la Zwilling-Steuerung (zwillingRegler/etape7/ReglerSeite.jsx#ReglerPanel)
 *  ouvert sur place ; `teile` : les parties du concept ; `schalter` : les clés lues par les écrans de l'onglet ; `blockiert` : la
 *  partie n'a pas d'hôte montable sans nouvel import de la V2 (la cause est dite, aucun écran). */
export const TEILE = Object.freeze([
  Object.freeze({ id: "szenarien", tab: "szenarien", teile: ["1.2", "1.4", "2.4", "8.3", "8.4", "8.5"], titel: "Szenarien und Krise",
    satz: "Eine Person, ein Fahrzeug oder eine Baustelle fällt weg: der Zwilling rechnet die Woche neu und zeigt, wo sie bricht; darunter die Krise mit drei Plänen, den Fristen und dem schwächsten Punkt. Nichts wird gespeichert.",
    schalter: ["concept:v2_szenarien_echt_1219", "concept:v2_ecran_szenarien_1218", "concept:v2_ecran_krise_1217", "concept:v2_krise_echt_1219", "concept:v2_krise_voll_1218", "concept:v2_fristen_fragil_1219", "concept:v2_fristen_echt_1219"] }),
  Object.freeze({ id: "vergleich", tab: "vergleich", teile: ["1.2", "1.4", "2.4", "8.1", "8.2", "8.5"], titel: "Vergleich, Strategie und Abwägung",
    satz: "Bis zu drei Varianten nebeneinander; vom Ziel rückwärts zur Strategie (30 und 90 Tage); Gewissheit und Rangfolge, wenn Ziele sich widersprechen.",
    schalter: ["zwilling:leitstand_voll_1213", "concept:v2_ecran_vergleich_1217", "concept:v2_inverse_1219", "concept:v2_inverse_reel_1219", "concept:v2_entlastung_belegt_1219", "concept:v2_ecran_choix_1219", "concept:v2_abwaegung_rang_1219"] }),
  Object.freeze({ id: "kataloge", tab: "autonomie", teile: ["2.5"], titel: "Grenzen des Abbilds: Katalog und Selbstständigkeit",
    satz: "Unter der Selbstständigkeit: der Katalog und die Einstellungen der Selbstständigkeit, Zeile für Zeile verglichen, bevor eine Abdeckung genannt wird.",
    schalter: ["concept:v2_ecran_selbst_1217", "concept:v2_kataloge_vergleich_1220"] }),
  Object.freeze({ id: "modi", tab: null, teile: ["10.3", "10.7"], titel: "Digitaler Zwilling: vier Ansichten und Organisation",
    satz: "Unternehmen, Karte, Szenarien, Organisation: derselbe Zwilling aus vier Blickwinkeln.",
    blockiert: "Hier noch nicht zu sehen: diese Ansicht steht heute nur unter „Digitaler Zwilling › Übersicht“. Sie kommt in den Digitalen Zwilling, sobald ein Weg ohne neue Verbindung zur V2 freigegeben ist.",
    schalter: ["concept:v2_ecran_modi_1218", "concept:v2_zwilling_reel_1219", "concept:v2_profile15_ecran_1220"] }),
]);

/** Les 11 parties du lot : chacune portée par une entrée (montée, ou bloquée avec sa cause). */
export const LOS_TEILE = Object.freeze(["1.2", "1.4", "2.4", "2.5", "8.1", "8.2", "8.3", "8.4", "8.5", "10.3", "10.7"]);

const sicher = (an, k) => { try { return an(k) === true; } catch { return false; } };

/** L'état lu des clés d'un écran : [{ key, wort, an }] (aucune clé n'est changée). */
export function schalterStand(teil, an) {
  return teil.schalter.map((key) => ({ key, wort: SCHALTER_WORT[key] || key, an: sicher(an, key) }));
}
