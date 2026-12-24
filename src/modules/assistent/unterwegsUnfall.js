// ============================================================
//  JOSAN: EIN UNFALL (MA-1, 24.12.2026). Clé `josan:zwilling_eins_1223`, appelé par unterwegs.js pour les profils de bureau.
//  « Es hat einen Unfall gegeben » était lu comme une question sur la liste des Arbeitsunfälle : « gehört nicht zu deinem Bereich ».
//  D'abord les secours, puis qui l'enregistre. Rien n'est écrit : la Verwaltung n'est prévenue qu'après le « Ja » de la personne.
//  Ni nom ni blessure dans la tâche proposée : c'est de la santé, la déclaration se fait par la personne elle-même dans son app.
// ============================================================
import { berlinTag, anzeigeTag } from "../../lib/dates.js";
import { txt } from "./handelnBueroHilfe.js";

const UNFALL = /\b(?:arbeitsunfall|unfall|verunglückt|verletzt|schwerverletzt|verletzung|blutet|gestürzt|ohnmächtig|bewusstlos|stromschlag|notruf|notarzt|krankenwagen|rettungswagen)\b/iu;
const SACHE = /\b(?:\p{L}*(?:regeln?|vorschrift(?:en)?|pflicht(?:en)?|gesetz\p{L}*|zeit(?:en)?|frist(?:en)?|pausen?))\b/iu;   // « Die Ruhezeit ist verletzt » n'est pas un blessé
const KEINER = /\bkeine[nr]?\s+(?:\p{L}+\s+)?(?:arbeits)?unfall\b|\b(?:niemand|keiner|nicht|nie)\b.*\bverletzt\b/iu;
const LISTE = /^(?:bitte\s+)?(?:zeig\S*|öffn\S*|such\S*|find\S*|list\S*|gab|gibt|hat|hatte\S*|haben|ist|sind|war\S*|wer|wie|wieviel\S*|wann|wo|warum|welche\S*)\b|\?\s*$|\b(?:statistik|verbandbuch|unfallanzeige|unfallversicherung|berufsgenossenschaft|unfallverhütung|schulung|unterweisung)\b/iu;
const RAT = /^was\b.*\b(?:mach\S*|tun|tue|muss|soll\S*)\b|^wie\s+melde\S*\b/iu;
const WAGEN = /\b(?:auto|wagen|fahrzeug|bus|transporter|sprinter|lkw|kombi|verkehrsunfall|autounfall)\b/iu;

/** @returns null (la phrase d'hier) · { kopf, mehr, frage, chips } */
export function unfallGemeldet(roh, { jetzt = new Date() } = {}) {
  const q = txt(roh); if (!(UNFALL.test(q) || /\b(?:verkehrs|auto)unfall\b/iu.test(q)) || KEINER.test(q) || (/\bverletzt\b/iu.test(q) && SACHE.test(q)) || (LISTE.test(q) && !RAT.test(q))) return null;
  const heute = anzeigeTag(berlinTag(jetzt)), wagen = WAGEN.test(q);
  return { kopf: "Zuerst helfen. Bei einer schweren Verletzung sofort 112 anrufen.",
    mehr: ["Die verletzte Person meldet den Unfall in ihrer App: im Bereich Team oben auf „Unfall“."],
    frage: "Soll ich der Verwaltung Bescheid geben?",
    chips: [{ text: "Ja, Verwaltung", frage: `Weise der Verwaltung eine Aufgabe zu: Es gab einen Unfall, bitte sofort bei mir melden und den Unfall aufnehmen, bis ${heute}` },
      ...(wagen ? [{ text: "Lieber Fuhrpark", frage: `Weise dem Fuhrpark eine Aufgabe zu: Es gab einen Unfall mit einem Fahrzeug, bitte sofort bei mir melden, bis ${heute}` }] : [])] };
}
