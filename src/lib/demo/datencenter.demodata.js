// ============================================================
//  DÉMONSTRATION · LE DATENCENTER ET SON REGISTRE (Wortlaut 345 et 346).
//
//  Ce que le visiteur doit trouver : un Datencenter dont le REGISTRE porte
//  déjà l'identité des pièces de la démonstration, de sorte que la couverture
//  d'une période se lise Schicht par Schicht et que le panneau du
//  Nachweis-Paket s'ouvre sur un dossier réel au lieu d'une page vide.
//
//  CE SEMIS NE FABRIQUE AUCUNE PIÈCE, et c'est voulu. Les pièces viennent des
//  autres semis (`dokumente.demodata.js` pose les AKTEN et les Checklisten, le
//  semis du socle pose les Tankbelege, les Leistungsnachweise et le reste) ;
//  celui-ci ne fait qu'en RELEVER L'IDENTITÉ dans le registre K1, par la porte
//  prévue pour cela. Un semis qui inventerait ses propres pièces créerait une
//  seconde source, et le registre cesserait d'être le miroir de ce que la
//  maison porte vraiment.
//
//  IL NE REFAIT PAS LE SEMIS DU REGISTRE : `registerSaen` existe, il est
//  rejouable, il lit les DEUX côtés de la couche d'affichage et il écrit par
//  `ablegenViele` et `zeigerSetzenViele`. On l'appelle, on ne le réécrit pas.
//
//  REJOUÉ, IL NE DOUBLE RIEN, et par deux gardes plutôt qu'une :
//   ① il lit le registre d'abord, et si une fiche s'y trouve déjà, il ne sème
//     rien et le dit ;
//   ② et même sans cette garde, la porte du registre range par identité
//     calculée (`wurzel|versionId`), donc rejouer ne crée pas une seconde
//     fiche pour la même pièce. La première garde évite le travail, la
//     seconde évite le doublon : l'une est une économie, l'autre est la règle.
//
//  TROIS ÉTATS, JAMAIS UN ZÉRO INVENTÉ. Si les sources du Datencenter ne sont
//  pas lues, `registerSaen` le dit (`quellen.fehlende`) et ce semis relaie :
//  il ne prétend pas avoir semé sur une lecture partielle.
// ============================================================
import { registerSaen } from "../../modules/datencenter/registerSaat.js";
import { registerRepository } from "../../modules/datencenter/registerRepository.js";

/** Qui écrit, au Verlauf. La démonstration ne se cache pas derrière un nom de
 *  personne : elle signe de son propre nom. */
const VON = "Demo";

export async function seede(l) {
  // ① LE REGISTRE D'ABORD. `null` veut dire « pas lu », et ce n'est pas
  // « vide » : on ne sème pas sur une lecture qui n'a pas eu lieu.
  let deja;
  try {
    deja = await registerRepository.liste();
  } catch (e) {
    return `Dokumentregister nicht lesbar: nichts gesät (${String((e && e.message) || e).slice(0, 60)})`;
  }
  if (deja == null) return "Dokumentregister nicht gelesen: nichts gesät";
  if (deja.length) return `${deja.length} Registereintrag/-einträge schon vorhanden: nichts gesät`;

  const weeks = [l && l.w0, l && l.w1, l && l.w2].filter(Boolean);
  if (!weeks.length) return "Keine Demo-Wochen gelesen: nichts gesät";

  // ② LE SEMIS DE LA MAISON, en écriture. `dry` à faux : c'est ici que la
  // démonstration pose vraiment les identités. Aucune date n'est écrite à la
  // main ; `registerSaen` prend l'heure du moment.
  const bericht = await registerSaen({ weeks, dry: false, von: VON });

  if (bericht && bericht.fehler) {
    return `Registersaat abgebrochen nach ${bericht.fehler.nach}: `
      + String(bericht.fehler.text).slice(0, 60);
  }
  const d = (bericht && bericht.dokumente) || {};
  const z = (bericht && bericht.zeiger) || {};
  const neu = (d.angelegt || 0) + (d.ergaenzt || 0);
  const zeiger = (z.angelegt || 0) + (z.ergaenzt || 0);

  // LA PHRASE DIT AUSSI CE QUI MANQUE. Un semis qui n'annonce que ses succès
  // laisse croire à une démonstration complète là où une source n'a pas
  // répondu, et c'est l'écran de le propriétaire qui le découvre.
  const manque = [];
  if (bericht && bericht.quellen && Array.isArray(bericht.quellen.fehlende)
    && bericht.quellen.fehlende.length) {
    manque.push(`${bericht.quellen.fehlende.length} Quelle(n) ungelesen`);
  }
  if (bericht && !bericht.vollstaendig) manque.push("unvollständig");
  if (d.abgelehnt && d.abgelehnt.length) manque.push(`${d.abgelehnt.length} abgelehnt`);

  return `${neu} Registereintrag/-einträge, ${zeiger} Zeiger`
    + (manque.length ? ` · ${manque.join(", ")}` : "");
}
