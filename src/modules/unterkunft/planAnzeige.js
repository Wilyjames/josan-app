// ============================================================
//  TRAIN 7 · lot unterkunft-sichtbar — CE QUE LE PLAN MONTRE DE LA 🏠.
//
//  23.10.2026 · Wilfrid, capture du Wochenplan mobile à l'appui :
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
  const klasse = UK_PLAN_KLASSE[stufe] || "";
  const ton = UK_PLAN_TON[stufe] || "";
  const name = (uh && uh.unterkunft && String(uh.unterkunft.name || "").trim()) || "";
  let chip = null;
  let jeton = null;
  if (uh && name && (stufe === "vorhanden" || stufe === "andere_baustelle")) {
    const titel = stufe === "andere_baustelle"
      ? `🏠 ${name} · ${t("Unterkunft gehört zu einer anderen Baustelle")}`
      : `🏠 ${name}`;
    chip = { ton, text: `🏠 ${ukKurzName(name)}`, title: titel };
    jeton = { ton, zeichen: "🏠", title: titel };
  } else if (!uh && stufe === "fehlt") {
    chip = { ton, text: t("Unterkunft fehlt"), title: t("Wohnt weit — Unterkunft fehlt") };
    jeton = { ton, zeichen: "⚠", title: t("Wohnt weit — Unterkunft fehlt") };
  } else if (!uh && stufe === "pruefung") {
    jeton = { ton, zeichen: "🏠", title: t("Adresse prüfen — Bedarf unklar") };
  }
  return { klasse, chip, jeton };
}
