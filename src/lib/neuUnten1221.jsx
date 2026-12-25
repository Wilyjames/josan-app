// ============================================================
//  css:neu_unten_1221 (C2-NEU-UNTEN, compte 2, 21.12.2026) — Chef, mot pour mot : « tout ce que les clés, toutes les
//  informations qui sont données par toutes les clés qui sont allumées doivent être en bas de page, pour que ça
//  n'encombre pas ce qui était déjà là. »
//  Règle : sur chaque page, le contenu d'ORIGINE (l'écran tel qu'il est quand toutes les clés sont absentes) reste en haut,
//  dans son ordre ; tout bloc AJOUTÉ par une clé (bandeaux Zwilling, sections V2 « neu · V2 », Quellen, Planspiel…)
//  passe en bas, après lui. Relevé page par page (vraie app, toutes les clés AN contre aucune) :
//  docs/plan-1217/compte2/NEU-UNTEN-1221.md.
//  Méthode : CSS `order` seulement, ciblé par ancre (data-anker) ou par la classe des sections V2 (.v2e). Le conteneur
//  de la page (.content de la coque, et les quelques conteneurs d'écran où une clé glisse un bloc en tête) est posé en
//  colonne flex : sans cela `order` n'agit pas. DOM, lecture et clavier inchangés ; rien n'est retiré ni caché ; aucun
//  overflow (pas de second défilement).
//  Exception (relevé) : un bloc qui REMPLACE l'écran d'origine (et n'ajoute pas seulement) garde sa place.
//  Lage : l'ordre demandé par le Chef (Gruß, Leitstand / Kette der Stunde) reste en tête ; « Mehr » reste le dernier.
//  Posée par le fil d'Ariane (navigation/NavFaden.jsx, sur chaque page) ; une <style> agit sur toute la page.
//  AUS (clé absente ou ≠ « an ») : neuUntenStil() → null ; le fil rend exactement l'arbre d'hier.
//  Jetons seulement ; aucune unité px ; aucune liste déroulante.
// ============================================================
import { schalterAn } from "./schalterKarte.js"; import { infoUnten } from "./infoUnten1223.jsx"; import { platzStil } from "./platzStil1223.jsx";

export const NEU_UNTEN = "css:neu_unten_1221";
export const neuUntenAn = () => { try { return schalterAn(NEU_UNTEN) === true; } catch { return false; } };

const A = (...l) => l.map((a) => `[data-anker="${a}"]`).join(",");
const AP = (...l) => l.map((a) => `[data-anker^="${a}"]`).join(",");

/** Niveau 1 — les enfants directs de .content (la coque) ajoutés par une clé, sur toutes les pages. */
export const OBEN_NEU = [
  ".v2e", ".v2hz", AP("v2."),                                    // sections V2 (« neu · V2 », Quellen, Libell, Heute zuerst…)
  A("zwilling.modul-band"),                                      // bandeau Zwilling du module (toutes les pages)
  AP("zwilling."),                                               // bandeaux et cartes Zwilling glissés en tête d'un écran
  AP("t45-"),                                                    // cartes T45 (Fuhrpark)
  A("stammdaten.planung_nach_vertrag"),                          // Stammdaten : réglage ajouté par clé
];

/** 24.12.2026 (Chef : « tu me les remets ») — ajouté par une clé, mais c'est le travail de la page : reste à sa place d'avant, en haut.
 *  Anträge : « … Tauschantrag wartet auf die Entscheidung », avec ce qui empêche. Stammdaten : « Planung nach Vertrag » (Sperre An / Aus, Toleranz,
 *  Woche) est un réglage, en tête depuis novembre ; la feuille le mettait tout en bas, 13 000 px plus loin (Z1, 25.12, comparé au 17.12). */
export const GESTE_OBEN = ["zwilling.antr", "stammdaten.planung_nach_vertrag"];

const C = ".content";
/** Niveau 2 — conteneurs d'écran (d'origine) où une clé glisse un bloc en tête : [conteneur, blocs ajoutés, en colonne ?].
 *  « en colonne » seulement pour un conteneur relevé en `block` (les autres sont déjà flex : seul `order` est posé). */
export const INNEN = [
  [A("plan"), A("plan.nicht-gesendet", "zwilling.woche", "zwilling.impakt", "autopilot.planung"), true],   // Wochenplan
  [".ub", AP("zwilling."), false],                                     // Bestätigung
  [".kf-lt", AP("zwilling."), false],                                  // Durchführung, Unterkunft
  [A("material"), AP("zwilling."), false],                             // Material
  [".stamm-schirm", AP("zwilling."), false],                           // Stammdaten
  [A("zwilling.gfcockpit-kette"), `.v2e,.v2hz,${AP("v2.")}`, true],    // Zahlen-Cockpit : le Leitstand et sa semaine d'abord, les blocs ajoutés après
  [A("finanzen"), AP("zwilling."), true],                              // Kosten & Erlöse (25.12, Chef : l'écran d'origine reste en haut)
  [A("statistik.wirtschaft"), AP("zwilling."), true],                  // Wirtschaft, comme Rentabilität et Kosten-Zuordnung
  [".zrg-koerper", `.v2e,.v2hz,${AP("v2.")}`, false],   // Zwilling-Steuerung (25.12, relevé avant / après) : « Wer fehlt — und wer übernimmt? » était à 17 000 px, 45 000 au téléphone ; l'onglet d'origine d'abord
  [A("planspiel-1215.tor"), `.v2e,.v2hz,${AP("v2.")},${A("zwilling.gemeinsame-liste")}`, true],   // Mein Zwilling
];
/** La bande « Josan denkt mit » de fin de page : toujours la dernière (« Josan: … » est un apport de clé). */
const JOSAN_ENDE = A("josan-band-ende");

/** Lage (lage.schirm) : Gruß et Leitstand (ordre du Chef) en tête ; origine ; ajouts ; Josan / Lage V2 / Zähler / Stamm ;
 *  « Mehr » en dernier.  lage.rest : le bas de la même page sous josan:zwilling_eins_1223, avec le même ordre (COORD, 24.12 : « Heute im Einsatz » et « Jetzt erledigen » reviennent à leur place du 22.12). */
const L = ':is([data-anker="lage.schirm"],[data-anker="lage.rest"])'.repeat(2);   // doublée : passe devant css:v2_lage_desktop_ordre_1221 (posée plus loin)
const LAGE_ORIGIN = A("lage.kopf", "entlasten.gruss", "zwilling.leitstand", "start.aufgaben", "start.mehr");

export function neuUntenCss() {
  const z = [];
  z.push(`${C}{display:flex;flex-direction:column}`);
  z.push(`${C}>:is(${OBEN_NEU.join(",")}){order:1}`);
  z.push(`${C}>${JOSAN_ENDE}{order:2}`);
  z.push(`${C}>:is(${A(...GESTE_OBEN)}){order:0}`);
  for (const [box, neu, spalte] of INNEN) {
    if (spalte) z.push(`${C} ${box}{display:flex;flex-direction:column}`);
    z.push(`${C} ${box}>:is(${neu}){order:1}`);
  }
  // Durchführung (24.12, Chef : « tu me les remets ») : « gesammelt feststellen » est un geste de travail, sa carte garde sa place
  // au-dessus des « Beendete Schichten ». Sans son bouton, elle informe seulement : en bas, comme les autres.
  z.push(`${C} .kf-lt>${A("zwilling.durchfuehrung-abgleich")}:has(${A("zwilling.gesammelt-feststellen")}){order:0}`);
  z.push(`${L}>:is(${A("entlasten.gruss", "lage.kopf")}){order:-2}`);
  z.push(`${L}>${A("zwilling.leitstand")}{order:-1}`);
  z.push(`${L}>:not(style,${LAGE_ORIGIN},.sx-raster){order:1}`);
  z.push(`${L}>:is(${A("lage.heute.buero", "v2.lage.voll", "v2.lage.tafel", "v2.stammqualitaet")}){order:2}`);
  z.push(`${L}>${A("start.mehr")}{order:3}`);
  return z.join("\n");
}

/** La feuille, posée dans le fil d'Ariane. AUS → null (aucun nœud). */
export function neuUntenStil({ an = neuUntenAn } = {}) {
  const info = infoUnten() || platzStil();   /* allumée, la carte est en bas : aucune place à garder en haut */   // css:info_unten_1223 (CSS-BUERO, 23.12) : AUS → null, rien ne change
  if (!an()) return info;
  const stil = <style data-neu-unten="">{neuUntenCss()}</style>;
  return info ? <>{stil}{info}</> : stil;
}
