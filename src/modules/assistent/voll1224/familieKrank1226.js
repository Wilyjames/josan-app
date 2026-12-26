// ============================================================
//  DAS KIND IST KRANK, NICHT ICH (MA-3, 26.12.2026, Ordre von COORD). PUR. « mei Kleine hod Fieber i ko heid Nacht ned kemma » wurde die eigene Krankmeldung.
//  Ein Mensch der Familie + krank, und nichts davon, dass man selbst krank ist : nie eine Krankmeldung, nie ein Krankenschein. Ein Brief, eine Absage und die Frage danach bleiben, wie sie sind ; sonst fragt Wily.
// ============================================================
import { anzeigeTag, berlinTag } from "../../../lib/dates.js";
const R = (t) => new RegExp(`(?:^|[^\\p{L}])(?:${t})(?!\\p{L})`, "iu");
const KIND = "kind|kinder|kinners?|baby|bub|bube|bua|buam|sohn|söhnchen|tochter|töchter|dochter|madl|mädel|mädchen|klein(?:e|er|en|es)|klää?ne[rn]?|kloan[er]*|kurze[rn]?|enkel\\p{L}*|kids|zwillinge|çocu\\p{L}*|cocuk|dziecko|copil\\p{L}*|enfant|bambino", ANDERE = "frau|mann|freundin|partner(?:in)?|mama|mutter|mudder|muada|papa|vater|vadder|oma|opa|bruder|schwester|eltern|schwieger\\p{L}+";
const FAMILIE = R(`${KIND}|(?:mein\\p{L}*|mei|unser\\p{L}*|der|die|de)\\s+(?:${ANDERE})|(?:${ANDERE})\\s+(?:ist\\s+|is\\s+|isch\\s+|liegt\\s+|hat\\s+)?(?:krank|im\\s+krankenhaus|fieber)`);
const LEIDET = R("krank|krank\\s?schein\\p{L}*|krankenschein\\p{L}*|kränk\\p{L}*|kronk|fieber|temperatur|grippe|magen\\s?-?\\s?darm|durchfall|windpocken|masern|scharlach|läuse|übergeben|übergibt|spuckt|kotzt|speit|speibt|bricht|erbricht|gebrochen|hustet|erkältet|krankenhaus|klinik|not\\s?aufnahme|kinderarzt|operiert|op|hasta|chor\\p{L}*|bolnav\\p{L}*|malade|unfall");
const SELBST = R("(?:ich|i|ick|isch)\\s+(?:bin|bi)\\s+(?:auch\\s+|selbst\\s+|selber\\s+|jetzt\\s+|heute\\s+)*(?:krank|erkältet)|(?:bin|bi)\\s+(?:ich\\s+)?(?:auch\\s+|selbst\\s+|selber\\s+|jetzt\\s+)*(?:krank|erkältet)|(?:ich|mich)\\s+(?:auch|angesteckt)|mich\\s+(?:\\p{L}+\\s+)?angesteckt|angesteckt|meld\\p{L}*\\s+mich\\s+krank|(?:ich\\s+hab\\p{L}*|hab\\p{L}*\\s+ich)\\s+(?:auch\\s+)?(?:fieber|grippe)|wir\\s+(?:sind\\s+)?(?:alle|beide)|geschlecht|urlaub|kleine[rsnm]?\\s+(?:unfall|unfälle|wunde|schnitt|verletzung|problem\\p{L}*|finger|zeh\\p{L}*|schaden|panne|stück|frage|sache|bitte|kratzer|beule)|(?:klein\\p{L}*|kurze[rn]?)\\s+\\p{Lu}?\\p{L}*(?:bagger|pause|schicht|auto|bus)");
const FREMD = /(?:^|\s)(?:schreib|sag|frag|schick|erinner|melde?|gib|trag|bericht|bautagebuch)\p{L}*(?!\p{L})|:\s|\?\s*$|(?:kolleg\p{L}*|sein\p{L}*|ihr\p{L}*|\p{L}+s)\s+(?:kind|sohn|tochter|frau|baby|kleine\p{L}*)(?!\p{L})/iu;
/** Wer ist krank ? « Dein Kind » · « Jemand aus deiner Familie » · null. */
export function familieKrank(roh) { const t = String(roh || "").trim(); if (!t || t.length > 250 || !FAMILIE.test(t) || !LEIDET.test(t) || SELBST.test(t) || FREMD.test(t)) return null; return R(KIND).test(t) ? "Dein Kind" : "Jemand aus deiner Familie"; }
/** Was schon richtig gelesen ist : ein Brief ans Büro, die Absage, freie Tage. */
const GUT = /^(?:Schreib |Ich sage die Schicht|Ich lehne die Schicht|Ich kann |Mein Anliegen|Ich brauche|Weise |⇢g:(?:ma_absage|ma_nachricht|ma_anliegen|ma_urlaub))/u, SCHLECHT = /^(?:Ich bin (?:\p{L}+ )?krank|Ich melde mich krank)/u;
export const familieGut = (r) => !!(r && ((r.satz && GUT.test(r.satz) && !SCHLECHT.test(r.satz)) || (r.f && !r.satz && /krank|zu Hause|Kind/u.test(`${r.f.kopf || ""}`) && !/112|Meinst du/u.test(r.f.kopf || ""))));
export function familieFrage(roh, wer, { rolle = null, jetzt = new Date() } = {}) {
  const t = String(roh).trim().replace(/[\s.!]+$/u, ""), g = t.slice(0, 1).toUpperCase() + t.slice(1), chip = (text, frage) => ({ text, frage }), brief = rolle ? `Weise der Einsatzleitung eine Aufgabe zu: ${g}, bis ${anzeigeTag(berlinTag(jetzt))}` : `Schreib der Disposition: ${g}`;
  return { kopf: `${wer} ist krank, das tut mir leid.`, frage: "Was soll ich tun?", chips: [chip(rolle ? "Der Einsatzleitung sagen" : "Dem Büro schreiben", brief), ...(rolle ? [] : [chip("Frei beantragen", `Mein Anliegen: ${g}, ich brauche frei`)]), chip("Ich bin selbst krank", "Ich bin krank")] };
}
const LEIDEN = "(?:rücken|kreuz|knie|schulter|fuß|bein|arm|hand|kopf|bauch|magen|hals|zahn|hüfte|nacken)", MIR = R(`(?:bin\\s+(?:\\p{L}+\\s+)?krank|krank|fieber|grippe|erkältet|migräne|${LEIDEN}\\s+(?:\\p{L}+\\s+)?(?:kaputt|weh|schmerz\\p{L}*|verrenkt|verstaucht|gezerrt|im\\s+eimer)|(?:kopf|bauch|rücken|hals|zahn|knie)schmerz\\p{L}*|mir\\s+(?:ist|geht\\s*(?:es|s)?)\\s+(?:\\p{L}+\\s+)?(?:schlecht|übel|nicht\\s+gut))`);
/** « Warum möchtest du tauschen? » stand offen, « rücken kaputt » kam : krank, oder nur der Grund ? Wily fragt (COORD 26.12.). `letzte` : der letzte Eintrag im Gespräch. */
export function tauschKrank(roh, letzte) {
  const b = letzte && letzte.stand === "offen" && letzte.befehl, t = String(roh || "").trim().replace(/[\s.!]+$/u, ""); if (!b || !t || !MIR.test(t) || FAMILIE.test(t) || /\?|^(?:weil|wegen|denn)\s/iu.test(t) || !(b.pruefungen || []).some((p) => p && /Warum möchtest du tauschen/u.test(String(p.text)))) return null;
  const satz = String(letzte.kiSatz || (b.buero && b.buero.satz) || letzte.text || "").replace(/[\s.!?]+$/u, ""); if (!satz) return null;
  return { kopf: "Bist du krank?", frage: "Dann melde dich krank, statt zu tauschen.", chips: [{ text: "Ja, krank melden", frage: "Ich bin krank" }, { text: "Nein, Grund für den Tausch", frage: `${satz}, wegen ${t}` }] };
}
