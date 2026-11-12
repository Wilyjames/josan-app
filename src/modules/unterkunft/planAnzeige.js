// ============================================================
//  TRAIN 7 · lot unterkunft-sichtbar — CE QUE LE PLAN MONTRE DE LA 🏠.
//
//  23.10.2026 · le propriétaire, capture du Wochenplan mobile à l'appui :
//  « Sur le planning ça doit être mieux visible quand on setzen le
//  unterkunft à un mitarbeiter... j'ai l'impression que le niveau
//  unterkunft ne fonctionne toujours pas... ça doit être bien visuel. »
//
//  MESURÉ : l'état 🏠 (`hausStufeVon`, App.jsx — cinq valeurs, règle de
//  `maHausStatus`) ne se lisait qu'en infobulle et en teinte sur
//  l'ENVELOPPE de la liste (JosanWahl pose `style` sur `<div class="jw">`),
//  pas sur le bouton `.jw-knopf` qui est le cadre que l'œil voit ; et la
//  mosaïque du Wochenplan n'en disait rien du tout.
//
//  CE FICHIER NE JUGE RIEN : la stufe arrive toute faite (une seule règle,
//  dans le module). Il ne fait que la METTRE EN MOT ET EN CLASSE, pour les
//  deux surfaces du plan : la cellule 🏠 du Kasten (classe de cadre + puce)
//  et la ligne d'équipe de la mosaïque (jeton compact). Pur, sans React :
//  App.jsx peint, ce fichier décide quoi peindre — et le banc le lit
//  directement (t7-unterkunft-sichtbar-am-plan).
// ============================================================
import { tt } from "../../i18n.js";

/** Classe d'état posée sur la liste 🏠 du Kasten — la feuille la porte
 *  jusqu'au bouton (`.jw.k2-in-uk.k2-uk-… .jw-knopf`). */
export const UK_PLAN_KLASSE = Object.freeze({
  vorhanden: "k2-uk-vorhanden",
  andere_baustelle: "k2-uk-andere",
  pruefung: "k2-uk-andere",
  fehlt: "k2-uk-fehlt",
});

/** Le ton (classe de couleur) d'une stufe, commun à la puce et au jeton. */
export const UK_PLAN_TON = Object.freeze({
  vorhanden: "ok",
  andere_baustelle: "warn",
  pruefung: "warn",
  fehlt: "gefahr",
});

/** Un nom de logement tient dans une cellule de téléphone. */
export function ukKurzName(name, max = 14) {
  const s = String(name == null ? "" : name).trim();
  return s.length > max ? s.slice(0, max - 1).trimEnd() + "…" : s;
}

/**
 * Ce que le plan montre pour une stufe 🏠.
 * @param {string|null} stufe  vorhanden · andere_baustelle · pruefung · fehlt · nicht_notwendig
 * @param {{unterkunft:{name?:string}}|null} uh  le logement du jour (maUnterkunftAm), s'il existe
 * @param {(s:string)=>string} [t]  le traducteur (tt par défaut)
 * @returns {{klasse:string, chip:null|{ton:string,text:string,title:string},
 *            jeton:null|{ton:string,zeichen:string,title:string}}}
 */
export function ukPlanAnzeige(stufe, uh, t = tt) {
  // ============================================================
  //  24.10.2026 · le propriétaire, capture de la PRODUCTION à l'appui (la KW 44
  //  venait d'être posée : chaque nom planifié portait une maison rouge) :
  //  « le signal là ne doit être là que si le unterkunft a été attribué
  //  manuellement à un mitarbeiter par le einsatzleiter... déjà le signe
  //  des maisons là n'a pas sa place là-bas. »
  //
  //  Les états DÉRIVÉS — fehlt, pruefung : AUCUN logement posé sur l'homme —
  //  ne peignent donc plus rien sur le plan : ni jeton dans la mosaïque, ni
  //  puce, ni cadre sur la liste 🏠 du Kasten. Ce fichier ne parle plus que
  //  d'un fait POSÉ : l'Unterkunft que quelqu'un a réellement attribuée
  //  (vorhanden, ou andere_baustelle quand le lit appartient à un autre
  //  chantier). La QUESTION, elle, vit où elle a toujours vécu : le repère
  //  ⛽ des Wortlaut 269 ③ / 273 ③ et le tableau Unterkunft → Entscheidung.
  //  L'attribution manuelle « comme les voitures » est le chantier d'une
  //  autre fenêtre ; ce correctif n'en préjuge rien.
  // ============================================================
  const name = (uh && uh.unterkunft && String(uh.unterkunft.name || "").trim()) || "";
  if (!(uh && name && (stufe === "vorhanden" || stufe === "andere_baustelle")))
    return { klasse: "", chip: null, jeton: null };
  const klasse = UK_PLAN_KLASSE[stufe] || "";
  const ton = UK_PLAN_TON[stufe] || "";
  const titel = stufe === "andere_baustelle"
    ? `🏠 ${name} · ${t("Unterkunft gehört zu einer anderen Baustelle")}`
    : `🏠 ${name}`;
  return { klasse,
    chip: { ton, text: `🏠 ${ukKurzName(name)}`, title: titel },
    jeton: { ton, zeichen: "🏠", title: titel } };
}
