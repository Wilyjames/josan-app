// ============================================================
//  GEFAHR AM ORT (MA-3, 25.12.2026). PUR. « gas riecht hier », « oberleitung hängt runter », « bombe gefunden », « kabel getroffen », « bagger umgekippt », « hund im gleis ».
//  Gemessen am 25.12. : das wurde eine Nachricht ans Büro, ohne ein Wort zur Gefahr. Erst weg und 112, dann melden. « verletzt », Feuer und Unfall liest unterwegsUnfall.js, den Zug zugGefahr.
// ============================================================
import { harmlosesBild } from "./harmlosBild1226.js";
import { anzeigeTag, berlinTag } from "../../../lib/dates.js";
const E = "(?![\\p{L}])", R = (x) => new RegExp(x, "iu"), gross = (s) => s.slice(0, 1).toUpperCase() + s.slice(1), chip = (text, frage) => ({ text, frage });
const VORNE = "^(?:achtung[\\s,]+|hilfe[\\s,]+|hier\\s+|da\\s+|es\\s+)*(?:der\\s+|die\\s+|das\\s+|ein\\p{L}*\\s+|unser\\p{L}*\\s+|wir\\s+haben\\s+|haben\\s+|hab\\s+|ich\\s+habe\\s+|ich\\s+hab\\s+)*";
const ALLE_WEG = R(`${VORNE}(?:bombe|granate|munition|blindgänger|fliegerbombe)${E}|(?:^|\\s)(?:riecht|stinkt)${E}.*\\sgas${E}|(?:^|\\s)gas${E}\\s*(?:riecht|stinkt|tritt|strömt|leck|geruch)|^gasgeruch|^gasleitung\\s.*(?:getroffen|beschädigt|kaputt|leck|undicht|angebohrt)`);
const ABSTAND = R(`${VORNE}(?:oberleitung|fahrleitung|stromleitung|hochspannung\\p{L}*|fahrdraht)\\s.*(?:häng|runter|gerissen|liegt|unten|funk|berührt|getroffen|beschädigt|defekt)|${VORNE}(?:strom|spannung)\\s+(?:ist\\s+|liegt\\s+)?(?:auf|am)\\s+(?:dem\\s+)?(?:gleis|schiene|bagger|zaun)|${VORNE}(?:strom)?(?:kabel|leitung)\\s+(?:ist\\s+)?(?:getroffen|angebohrt|angebaggert|durchtrennt|beschädigt|gerissen|durch)(?:\\s+(?:beim\\s+\\p{L}+|mit\\s+(?:dem|der)\\s+\\p{L}+))?$|${VORNE}(?:bagger|kran|lkw|radlader|maschine|leiter|stange|gerüst|ausleger|wir|ich)\\s+(?:(?:hat|haben|ist|kam|sind|gerade|mit|dem|der|\\p{L}+)\\s+){0,4}(?:an\\s+|in\\s+|gegen\\s+)?(?:die\\s+|der\\s+|ein\\p{L}*\\s+)?(?:oberleitung|fahrleitung|stromleitung|fahrdraht|(?:strom)?kabel|gasleitung)\\s+(?:berührt|getroffen|erwischt|gekommen|gefahren|abgerissen|angebohrt|durchtrennt|beschädigt|gerissen|gekappt)$`);
const KIPPT = R(`${VORNE}(?:bagger|kran|lkw|radlader|zweiwegebagger|gerüst|maschine|baum|mast|container|böschung|graben|grube|wand)\\s+(?:ist\\s+|sind\\s+)?(?:(?:gerade|auf|ins|gleis|um|vom|von|der|die|das|dem)\\s+)*(?:umgekippt|umgefallen|umgestürzt|kippt(?:\\s+um)?|eingestürzt|abgerutscht|rutscht|entgleist|zusammengebrochen)(?:\\s+(?:ist|gerade|hier))?$`);
const IM_GLEIS = R(`${VORNE}(?:unbekannte\\p{L}*|fremde\\p{L}*|hund|hunde|kinder|kind|leute|jemand|einer|person|personen|tier|tiere|kuh|kühe|schafe|pferd|pferde|reh|rehe|wildschwein\\p{L}*|spaziergänger|jugendliche)\\s+(?:(?:ist|sind|läuft|laufen|steht|stehen|spielt|spielen|rennt|gerade|hier|mann|leute|person\\p{L}*)\\s+)*(?:im|ins|auf\\s+dem|aufs|auf\\s+der|am)\\s+(?:gleis\\p{L}*|schienen|baustelle|bahndamm)$`);
/** { kopf, frage, chips } oder null. rolle : null = Mitarbeiter, sonst das Profil. */
export function ortGefahr(roh, { rolle = null, jetzt = new Date() } = {}) {
  const t = String(roh || "").trim().replace(/[\s.!]+$/u, ""); if (!t || t.length > 120 || harmlosesBild(t) || /[?:]/u.test(t) || R(`(?:^|\\s)(?:verletzt\\p{L}*|tot|bewusstlos|blut\\p{L}*|kein\\p{L}*|nicht|wieder|repariert|behoben|weg|wer|wann|wo|wie|ob|übung)${E}`).test(t)) return null;
  const kopf = ALLE_WEG.test(t) ? "Alle sofort weg von dort, nichts anfassen, kein Feuer machen. 112 anrufen. Dann der Sicherungsaufsicht vor Ort Bescheid sagen."
    : ABSTAND.test(t) ? "Abstand halten, nichts anfassen, alle weg von dort. Sag es sofort der Sicherungsaufsicht vor Ort. Ist jemand in Gefahr oder verletzt: 112 anrufen."
      : KIPPT.test(t) ? "Alle weg von dort. Ist jemand in Gefahr oder verletzt: 112 anrufen. Sag es sofort der Sicherungsaufsicht vor Ort."
        : IM_GLEIS.test(t) ? "Sag es sofort der Sicherungsaufsicht vor Ort. Ist jemand in Gefahr oder verletzt: 112 anrufen." : null;
  if (!kopf) return null;
  const melden = !rolle ? chip("Problem melden", `Problem auf der Baustelle: ${gross(t)}`) : rolle === "teamleiter" ? chip("Einsatzleitung melden", `Weise der Einsatzleitung eine Aufgabe zu: ${gross(t)}, bis ${anzeigeTag(berlinTag(jetzt))}`) : null;
  return { kopf, frage: melden ? "Wenn alle sicher sind:" : "Ist jemand verletzt?", chips: [...(melden ? [melden] : []), chip("Jemand ist verletzt", "Jemand ist verletzt")] };
}
