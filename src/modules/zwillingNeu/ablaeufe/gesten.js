// ZWILLING NACH PLANSPIEL 1223 · Z4-ABLAEUFE : le geste qui débloque une étape, son bouton et où il mène. PUR : rien n'est ouvert ni écrit ici.
//  art : « weitergeben » (écrit, sur le clic, avec les droits d'aujourd'hui) · « vertretung » (l'onglet) · « schirm » (l'écran où ce travail se fait) · « detail ».
//  Suit gesteFuer du Planspiel (plan1222/ablaeufe/gesten.js) et les lieux de WO_FUNKTION / WO_PROFIL (tagesbericht/ablaufSicht.js), avec la vue exacte.
//  Une chaîne : son oui se donne ici (KetteJa.jsx) quand la main de l'app est là et que le profil a le droit de ce pas (`e.hand.recht`) ; sinon « Lage », où le
//  bouton dit « ansehen » : il ne promet pas un oui que la personne ne peut pas donner.
//  La paie n'est jamais ouverte d'ici ; un écran sans droit non plus : il reste le détail de l'étape.
import { DISPO_ALLOW } from "../../../lib/roles.js";

export const SCHIRM_NAME = Object.freeze({ plan: "Wochenplan", ln: "Leistungsnachweise", fuel: "Kraftstoff", material: "Material", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", fzliste: "Fahrzeugliste",
  fzprotokoll: "Übergabe-Protokolle", fzwartung: "TÜV & Wartung", dokumente: "Dokumente", abweichungen: "Abweichungen", abwesenheiten: "Abwesenheiten", todosall: "Alle Aufgaben", lage: "Lage" });
const FUNKTION = { einsatzleitung: "plan", verwaltung: "dokumente", qm: "abweichungen", ln_ausgang: "ln", tank_ln: "fuel", lager_fuhrpark: "fzliste", fuhrpark_uebergabe: "fzprotokoll", material_logistik: "material", rechnung_unterkunft: "unterkunft" };
const PROFIL = { einsatzleiter: "plan", lnb: "ln", kraftstoff: "fuel", unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft", fuhrpark: "fzliste", material: "material", verwaltung: "dokumente", qm: "abweichungen" };
const LN = /\bLN\b|Leistungsnachweis/, TUEV = /\bTÜV\b|Wartung/, FEHLT = /Krankmeldung|\bAU\b|Abwesenheit/;
const LANG = 34;   // plus long : le bouton nomme l'écran, le titre de l'étape est déjà sur la carte

/** L'écran où l'étape se fait ; le titre de l'étape d'abord, puis le nom de l'Ablauf, puis qui la porte. "" : inconnu, rien n'est deviné. */
export function schirmFuer({ jetzt = "", name = "", funktion = null, profile = [] }) {
  if (LN.test(jetzt)) return "ln";
  if (TUEV.test(jetzt)) return "fzwartung";
  if (FEHLT.test(jetzt)) return "abwesenheiten";
  if (LN.test(name) && ["tank_ln", "ln_ausgang"].includes(funktion)) return "ln";
  if (TUEV.test(name) && (funktion === "lager_fuhrpark" || profile.includes("fuhrpark"))) return "fzwartung";
  const eigen = (o, k) => (k && Object.hasOwn(o, k) ? o[k] : "");
  return eigen(PROFIL, profile[0]) || eigen(FUNKTION, funktion);
}

/** @param e l'entrée de sicht.js ; @param drole le profil courant (null : aucun filtre, la coque juge) → { art, text, schirm?, ort? } */
export function gesteFuer(e, drole = null, hand = false) {
  const darf = (v) => !!v && (!drole || (DISPO_ALLOW[drole] || []).includes(v));
  const oder = (text, schirm) => (darf(schirm) ? { art: "schirm", text, schirm, ort: SCHIRM_NAME[schirm] } : { art: "detail", text: "Schritt ansehen" });
  if (e.lohn) return { art: "detail", text: "Schritt ansehen" };
  if (e.kette && hand && e.hand && e.hand.recht) return { art: "ja", text: e.stand === "fehlgeschlagen" ? "Schritt wiederholen" : "Ja geben" };
  if (e.kette) return oder(e.stand === "zu_genehmigen" ? "Freigabe ansehen" : e.stand === "fehlgeschlagen" ? "Fehler ansehen" : e.stand === "blockiert" ? "Vorbedingung ansehen" : "Ablauf öffnen", "lage");
  if (e.niemand) return { art: "vertretung", text: "Vertretung bestimmen" };
  if (e.wartet) return { art: "weitergeben", text: `Weitergeben an ${e.wer}` };
  if (e.stand === "storniert") return { art: "detail", text: "Entscheiden, wie es weitergeht" };
  if (e.stand === "blockiert") return oder("Blockade klären", "todosall");
  const v = schirmFuer(e);
  return oder(e.jetzt.length <= LANG ? e.jetzt : `${SCHIRM_NAME[v] || ""} öffnen`, v);
}
