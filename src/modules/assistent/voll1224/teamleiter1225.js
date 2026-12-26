// ============================================================
//  DER TEAMLEITER AM GLEIS (MA-3, 25.12.2026). PUR : seine kurzen Sätze → der Satz, den Wily für dieses Profil schon als Karte kann. Gesendet wird erst nach dem « Ja ».
//  Gemessen in der App : « ich bin krank » zeigte ihm die Liste der Kranken, « absperrung ist umgefallen » den Bestand im Lager, « funkgerät kaputt » eine Gegenfrage.
// ============================================================
import { berlinTag, anzeigeTag } from "../../../lib/dates.js"; import { teamBau } from "./teamBau1225.js"; import { satzAus } from "./tlAlltag1225.js";
const gross = (s) => (s ? `${s[0].toUpperCase()}${s.slice(1)}` : ""), kahl = (q) => String(q || "").trim().replace(/[\s.!]+$/u, "");
const FRAGE = /\?\s*$|^(?:wer|wie|wo|wann|was|warum|welche\S*|ist|sind|hat|gibt)(?![\p{L}])/iu;
/** Eine Aufgabe braucht einen Termin : was am Gleis los ist, gilt heute (wie beim Unfall) ; die Karte zeigt ihn vor dem « Ja ». */
const AN = (wer, was, jetzt) => `Weise ${wer} eine Aufgabe zu: ${gross(was)}, bis ${anzeigeTag(berlinTag(jetzt))}`;
const TAG = "(?:ab\\s+|seit\\s+)?(?:heute|morgen|übermorgen|gestern|(?:mon|diens|donners|frei|sams|sonn)tag|mittwoch)";
const ORT_DING = /\b(?:absperrung|absperrgitter|gitter|zaun|bauzaun|schild|leiter|gerüst|lichtmast|mast|warnbake|bake|signal|kabel)\b/iu, DAHIN = /\b(?:umgefallen|umgekippt|kaputt|beschädigt|weg|geklaut|gerissen|offen|steht\s+nicht|zu\s+nah|fehlt)\b/iu;
const GERAET = /^(?:das\s+|die\s+|der\s+|unser\S*\s+)?(funkgerät|warnlampe|lampe|handlampe|rottenwarngerät|akku|batterie|leiter|bohrmaschine|schleifmaschine|horn)\s+(?:is\s+|ist\s+|geht\s+)?(?:kaputt|defekt|nicht|tot|leer)$/iu;
/** « er morgen um 6 da sein soll » → « Du sollst morgen um 6 da sein » : so liest es der Kollege. */
const anDich = (t) => { const m = /^(?:er|sie)\s+(.+)\s+(soll|muss|darf|kann)$/iu.exec(t); return m ? `Du ${{ soll: "sollst", muss: "musst", darf: "darfst", kann: "kannst" }[m[2].toLowerCase()]} ${m[1]}` : t; };
const WAGEN = /\b(?:kleinwagen|kastenwagen|kombi|transporter|sprinter|bus)\s+(?:nr\.?\s*)?\d{1,3}(?![\p{L}\d:])/iu, WAGEN_WEH = /\b(?:reifen|platten?|platt|beule|kratzer|bremse\S*|licht|spiegel|scheibe|motor|batterie|qualmt|raucht|klappert|geräusch\S*)\b/iu;

/**
 *  « ich bin ab morgen krank » : tout profil du bureau. Mesuré à 360 px : le « Ja » de « Krankmeldung senden » disait « durchgeführt », et aucune page ne s'ouvrait (le formulaire vit dans l'app du Mitarbeiter) :
 *  personne n'aurait su que la personne est malade. La carte écrit donc vraiment, à la Verwaltung (elle-même : à la Geschäftsführung).
 */
const WANN = `(?:${TAG}|(?:ab|seit|bis|vom)\\s+(?:zum\\s+)?[\\p{L}\\d][\\p{L}\\d. ]{1,28}?)`;
const KRANK = [new RegExp(`^(?:ich\\s+(?:bin|melde?\\s+mich)|bin|ich|melde?\\s+mich)\\s+(?:leider\\s+)?(?:für\\s+(?=heute|morgen))?(?:(${WANN})\\s+)?krank(?:\\s+(${WANN}))?$`, "iu"), new RegExp(`^krank(?:meldung)?(?:\\s+(${WANN}))?$`, "iu")];
export function krankSatz(q, drole) {
  const s = kahl(q).replace(/^bitte\s+/iu, ""), m = KRANK[0].exec(s) || KRANK[1].exec(s); if (!m || /\?/u.test(s)) return null;
  const wann = [m[1], m[2]].map((x) => (x || "").trim()).filter(Boolean).join(" ");
  return `Frag die ${drole === "verwaltung" ? "Geschäftsführung" : "Verwaltung"}: Ich bin ${wann ? `${wann} ` : ""}krank. Könnt ihr es eintragen?`;
}

/** « Schreib der Einsatzleitung: … » : im Büro ist das eine Aufgabe an diese Abteilung. */
export const BRIEF = /^(?:bitte\s+)?(?:schreib|sag|melde?|schick)\S*\s+(?:bitte\s+)?(?:der|dem|an\s+die|an\s+den|ans)\s+(einsatzleitung|disposition|dispo|büro|verwaltung|fuhrpark|materialwirtschaft|lager|qualitätsmanagement|qm)\b(?:\s+bescheid)?[\s,:]+(?:dass\s+)?(.+)$/iu;
const STELLE = [[/verwaltung/iu, "der Verwaltung"], [/fuhrpark/iu, "dem Fuhrpark"], [/material|lager/iu, "der Materialwirtschaft"], [/qualität|qm/iu, "dem Qualitätsmanagement"], [/./u, "der Einsatzleitung"]];
/** → null · Text des neuen Satzes · { kopf, mehr } eine Antwort. */
export function teamleiterSatz(q, jetzt = new Date(), namen = [], ich = null) {
  const s = kahl(q).replace(/^(?:da|der|die|de|dr|dor)\s+(?=\p{L}{3,}\s+(?:ist|is|hat|hod|kommt|kimmt|geht|muss|will|war|soll|kann)(?![\p{L}]))/iu, (x) => (/^(?:da|de|dr|dor)\s/iu.test(x) || namen.some((n) => new RegExp(`^${x.trim()}\\s+(?:${String(n).split(/\s+/u).map((w) => w.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")).join("|")})(?![\\p{L}])`, "iu").test(kahl(q))) ? "" : x)); let m; if (!s || s.length > 300) return null;
  // « schreib Ben, dass er morgen um 6 da sein soll », « Ben kommt später », « wir brauchen neue Handschuhe » : keine Karte, oder « gehört nicht zu deinem Bereich » (25.12.)
  const wen = namen.length && namen.filter((n) => n && n.length > 2).flatMap((n) => [[n, n], ...n.split(/\s+/u).filter((w) => w.length > 2 && namen.filter((x) => String(x).split(/\s+/u).includes(w)).length === 1).map((w) => [w, n])]).sort((a, b) => b[0].length - a[0].length).find(([w]) => s.toLowerCase().includes(w.toLowerCase()));
  if (wen) { const w = wen[0].replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
    if ((m = new RegExp(`^(?:bitte\\s+)?(?:schreib|sag|melde?)\\S*\\s+(?:an\\s+|dem\\s+|der\\s+)?${w}(?:\\s+bescheid)?\\s*(?:[,:]\\s*(?:dass\\s+)?|\\s+dass\\s+)(.{3,})$`, "iu").exec(s))) return `Schick ${wen[1]} eine Nachricht: ${gross(anDich(m[1].trim()))}`;
    if ((m = new RegExp(`^${w}\\s+(?:kommt\\s+(.*?)\\s*(?:später|zu\\s+spät)|verspätet\\s+sich(.*))$`, "iu").exec(s)) && String(m[1] || m[2] || "").length < 40) return AN("der Einsatzleitung", `${wen[1]} kommt ${`${String(m[1] || m[2] || "").trim()} später`.trim()}`, jetzt); }
  { const b = teamBau(s, { jetzt, wen: wen ? wen[1] : null, ich, bekannt: !!ich && namen.includes(ich) }); if (b && String(b).toLowerCase() !== s.toLowerCase()) return b; }
  // S1 25.12 : « bin mit meinen leuten fertig in testdorf, wir fahren heim » : das soll die Einsatzleitung wissen
  if (/\bfertig\b/iu.test(s) && /\b(?:heim|nach\s+hause|feierabend|zurück)\b/iu.test(s) && !wen && !/\?|\b(?:nicht|noch|wann|wer|ob|wenn|sobald|lager|material|bericht|ln)(?![\p{L}])/iu.test(s)) { const o = /\bfertig\s+(?:in|auf|bei|an|am)\s+(?:der\s+|dem\s+)?(\p{L}+)|\b(?:in|auf|bei)\s+(?:der\s+|dem\s+)?(\p{L}{4,})\s+fertig\b/iu.exec(s), w = o && (o[1] || o[2]); if (w && !/^(?:team|mannschaft|leuten?|arbeit|schicht|feierabend)$/iu.test(w)) return `Frag die Einsatzleitung: Wir sind in ${gross(w)} fertig und fahren nach Hause`; }
  // Z0 25.12 : elf Sätze, auf die etwas anderes kam
  if (/\bwer\b.*\b(?:bei|mit)\s+mir\b.*\b(?:team|schicht|baustelle)\b/iu.test(s) && !/\b(?:morgen|gestern|\p{L}*tag|mittwoch)(?![\p{L}])/iu.test(s)) return "Wer ist heute in meinem Team?";
  if (/\bpause\b/iu.test(s) && /\bwie\s+lang\S*/iu.test(s) && !/\bnoch\b/iu.test(s)) return "Wie lang ist die Pause?";
  if ((m = /^(?:sipla|betra)\s+(?:für|von|in)\s+(.{3,40})$/iu.exec(s))) return `Hat ${gross(m[1])} eine Betra?`;
  if (/^(?:neue|letzte|gibt\s+es\s+(?:neue\s+)?)\s*änderung\S*\b.*\bbaustelle$/iu.test(s)) return "Was hat sich auf meiner Baustelle geändert?";
  if ((m = /^(?:die\s+|das\s+|der\s+)?(lampe|handlampe|warnlampe|funkgerät|akku|bohrmaschine|leiter|horn)\s+(?:nr\.?\s*)?(\d{1,4})\s+(?:is\s+|ist\s+)?(?:defekt|kaputt|hin|geht\s+nicht)$/iu.exec(s))) return AN("der Materialwirtschaft", `${gross(m[1])} ${m[2]} ist kaputt`, jetzt);
  if ((m = /^(?:bitte\s+)?(?:schickt?|bringt?|liefert?)\s+uns\s+(?:bitte\s+)?(.+?)\s+(?:nach|zur|auf|in|zu)\s+(.{3,40})$/iu.exec(s))) return AN("der Materialwirtschaft", `Bitte schickt ${m[1]} nach ${m[2].replace(/^\p{Ll}/u, (c) => c.toUpperCase())}`, jetzt);
  if (wen && (m = /\b(?:krank|grank)\s*(?:ge|g)?(?:schrieben|schriem|meldet)?\s+(?:is(?:t)?\s+)?bis\s+(.{3,30})$/iu.exec(s))) return `${wen[1]} ist krank bis ${gross(m[1])}`;
  if (/^(?:wir|ich)\s+(?:brauchen?|benötigen?)\s+(?:\S+\s+){0,3}(?:handschuhe?|warnwesten?|helme?n?|sicherheitsschuhe|schutzbrillen?|gehörschutz|jacken?|hosen?|arbeitskleidung|psa)$/iu.test(s)) return AN("der Materialwirtschaft", s, jetzt);
  if ((m = /^ich\s+kann\s+(heute|morgen|übermorgen|am\s+\p{L}+tag|am\s+mittwoch)\s+nicht\s+(?:arbeiten|kommen)$/iu.exec(s))) return AN("der Einsatzleitung", `${s}, bitte Ersatz suchen`, jetzt);
  if ((m = BRIEF.exec(s)) && m[2].trim().length > 3 && !/^(?:er|sie)\s+soll/iu.test(m[2])) return AN(STELLE.find(([re]) => re.test(m[1]))[1], /\bdass\s/iu.test(s) ? satzAus(m[2]) : m[2].trim(), jetzt);
  if (s.length > 200 || /:\s/u.test(s) || FRAGE.test(s)) return null;
  if (/\bfeierabend\b/iu.test(s) && /\b(?:team|wir|bin|sind|fertig|alle)\b/iu.test(s)) return { kopf: "Feierabend meldet jeder selbst in seiner App, auf der Seite „Heute“.", mehr: ["Wer es vergessen hat, trägt seine Zeit dort unter „Stunden“ nach."] };
  if ((m = GERAET.exec(s))) { const neu = `Das ${gross(m[1])} ist kaputt`.replace(/^Das (?=Warnlampe|Lampe|Handlampe|Batterie|Leiter|Bohrmaschine|Schleifmaschine)/u, "Die ").replace(/^Das (?=Akku)/u, "Der "); return neu.toLowerCase() === s.toLowerCase() ? null : neu; }
  if (ORT_DING.test(s) && DAHIN.test(s) && (!/\bfehlt\b/iu.test(s) || /\b(?:absperrung|absperrgitter|zaun|bauzaun|signal|gerüst)\b/iu.test(s))) return AN("dem Qualitätsmanagement", s, jetzt);
  if (/\b(?:kunde|bauleiter)\S*\b.*\bunterschreib\S*/iu.test(s) && /\b(?:nicht|kein\S*|weigert)\b/iu.test(s)) return AN("der Einsatzleitung", s, jetzt);
  if (WAGEN.test(s) && WAGEN_WEH.test(s) && !/\b(?:gewechselt|repariert|wieder)\b/iu.test(s)) return AN("dem Fuhrpark", s, jetzt);
  if ((m = /^(\p{L}+(?:\s+\p{Lu}\p{L}+)?)\s+(?:kommt|kann)\s+(?:heute\s+|morgen\s+)?nicht[,\s]+(?:und\s+)?(?:wir\s+)?(?:such\S*\s+|brauch\S*\s+|find\S*\s+)?ersatz(?:\s+(?:finden|suchen|bitte))?$/iu.exec(s)) && !/^(?:der|die|das|er|sie|es|ich|einer|kollege|jemand)$/iu.test(m[1])) return `Wer kann für ${gross(m[1])} einspringen?`;
  if (/^\p{L}+(?:\s+\p{L}+)?\s+war\s+(?:gestern|vorgestern|am\s+\S+)\s+(?:nur\s+)?(?:bis|von)\s+.*\buhr\b/iu.test(s) && !/^(?:ich|wir|es|das)\b/iu.test(s)) return AN("der Einsatzleitung", `${gross(s)}, bitte die Stunden prüfen`, jetzt);
  return null;
}
