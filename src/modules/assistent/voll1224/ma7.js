// ============================================================
//  MA-3 (24.12.2026) — L'ALLEMAND COURT DU CHANTIER : « heute 7 bis 16 uhr testdorf schreib bitte », « schuh kaputt, loch, größe 44 ». Une phrase
//  sans sujet ni verbe devient la phrase entière que les gestes lisent déjà ; les mots de la personne restent. Pur : rien n'est lu, rien ne s'écrit.
//  Une phrase pas reconnue rend `null` : le chemin d'hier. Phrases tirées de l'examen (WILY-EXAMEN-1224.md).
// ============================================================
import { txt, datumZahlen, EIN_TAG, TAGWORT } from "../handelnBueroHilfe.js"; import { kahl } from "./ma4.js"; import { ausNebensatz } from "../unterwegs.js"; import { uhrWorte } from "../../../lib/assistent/uhrWorte1224.js";

const FRAGE = /\?\s*$|^(?:wann|wo|wer|wen|wem|wie|was|warum|wieso|welche\S*|wie\s*viel\S*|ob|ist|sind|darf|kann)\b/iu;
const gross = (s) => { const t = txt(s).replace(/[\s,.!]+$/u, ""); return t ? `${t[0].toUpperCase()}${t.slice(1)}` : ""; };
const MONAT = "jan(?:uar)?|feb(?:ruar)?|märz|maerz|apr(?:il)?|mai|juni|juli|aug(?:ust)?|sept?(?:ember)?|okt(?:ober)?|nov(?:ember)?|dez(?:ember)?";
/** « 30 dezember », « bis 30.12 » : le jour comme les lecteurs l'attendent. Une heure (« bis 15.30 Uhr ») et un montant restent. */
export const tageGerade = (s) => datumZahlen(txt(s).replace(new RegExp(`\\b(\\d{1,2})\\s+(?=(?:${MONAT})(?![\\p{L}]))`, "giu"), "$1. "))
  .replace(/\b((?:bis|vom|am|ab|zum|seit)\s+(?:zum\s+)?)(\d{1,2})\.(0?[1-9]|1[0-2])(?![\d.:,]|\s*(?:uhr|€|euro|std|stunden))/giu, "$1$2.$3.");

const ZEIT = /\b\d{1,2}(?:[:.][0-5]\d)?\s*(?:uhr\s*)?(?:bis|-|–)\s*\d{1,2}(?:[:.][0-5]\d)?/iu, KEINE_ZEIT = /\b(?:urlaub|frei|krank\S*|kann|will|möchte|tausch\S*|nicht|unterkunft|plan|termin|falsch|fehlt|wecker)\b/iu;
const WANN = new RegExp(`^(?:am\\s+)?(?:vorgestern|gestern|${TAGWORT})(?![\\p{L}])`, "iu");
const SACHE = "handschuh\\S*|hose\\S*|arbeitshose\\S*|jacke\\S*|warnweste\\S*|weste\\S*|schuhe?|sicherheitsschuh\\S*|arbeitsschuh\\S*|stiefel|helm\\S*|brille|schutzbrille|gehörschutz|arbeitskleidung|kleidung|regenjacke|mütze|ausweis|lampe\\S*|taschenlampe\\S*|handlampe\\S*|stirnlampe\\S*|batterie\\S*|akku\\S*|funkgerät\\S*|signalhorn|horn";
const KAPUTT = "kaputt\\S*|leer|defekt\\S*|zerrissen\\S*|loch|verschlissen|zu\\s+(?:klein|groß)", ORT = /\b(?:in|bei|nach|zu|auf|baustelle)\s+(?:der\s+)?(?:baustelle\s+)?(\p{L}[\p{L}-]{2,}(?:\s+(?:bf|hbf|gbf|bü|strecke))?)/iu;
const POST = /\b(?:lohn\S*|gehalt\S*|geld|plan|nachricht\S*|antwort|schein|vorschuss|beleg|unterlagen|vertrag|urlaub|erstattung|anruf|mail|abrechnung|einladung|passwort|zugang|schicht)\b/iu;
const BUERO = "(?:(?:dem|der|die|das|den|an|im)\\s+)*(?:büro|dispo(?:sition)?|einsatzleit\\S*|verwaltung|chef\\S*)";

/** Chaque ligne : ce qui reconnaît, puis la phrase entière. La première qui répond gagne. */
const REGELN = [
  // « ja ich komme montag, sag büro ok » : la Schicht se confirme, le bureau le voit là
  (s) => { const m = new RegExp(`^(?:ich\\s+)?(?:komme|bin\\s+da)\\s+((?:am\\s+)?${TAGWORT})[\\s,.]+(?:und\\s+)?sag\\S*\\s+${BUERO}(?:\\s+(?:ok|okay|bescheid|ja|passt))?$`, "iu").exec(s); return m && !/\bnicht\b/iu.test(s) ? `Ich bestätige meine Schicht ${/^am\b/iu.test(m[1]) || /^(?:heute|morgen|übermorgen)$/iu.test(m[1]) ? m[1] : `am ${m[1]}`}` : null; },
  // « Ich habe eine neue Bankverbindung, bitte sag dem Büro, dass sie mich anrufen sollen »
  (s) => { const m = new RegExp(`^(.{8,}?)[,.;]\\s*(?:und\\s+)?(?:bitte\\s+)?(?:sag|schreib|gib)\\S*\\s+(?:bitte\\s+)?${BUERO}\\b[\\s,:]*(.*)$`, "iu").exec(s); if (!m) return null; const r = txt(m[2]).replace(/^bescheid\b[\s,]*/iu, ""), ruf = /\b(?:mich|mir)\b.*\b(?:anruf\S*|zurückruf\S*|meld\S*)\b/iu.test(r) ? "Bitte ruft mich an" : gross(ausNebensatz(r)); return `Schreib der Disposition: ${gross(m[1])}${ruf ? `. ${ruf}` : ""}`; },
  // ses heures, sans « ich habe gearbeitet »
  (s) => (ZEIT.test(uhrWorte(s)) && WANN.test(s) && !KEINE_ZEIT.test(s) && /\buhr\b|\bschreib\S*\b|\beintrag\S*\b|\btrag\b|\bpause\b|\bgearbeitet\b|\barbeit\b/iu.test(s) ? `Melde meine Ist-Zeiten ${s}` : null),
  (s) => { const m = /^ich\s+hab\S*\s+(?:(?:den|die|das|meine?n?|unsere?n?|heute|noch|immer|keine?n?)\s+)*(\p{L}[\p{L}\s-]*?)\s+(?:noch\s+|immer\s+)*(?:nicht\s+)?(?:erhalten|bekommen)$/iu.exec(s); return m && /\b(?:nicht|keine?n?)\b/iu.test(s) && !POST.test(m[1]) ? `Melde Material als nicht erhalten: ${txt(m[1]).replace(/\s*\bnicht$/iu, "")}` : null; },
  // la photo d'une chose cassée sur un chantier : un écart, avec son chantier
  (s) => { if (!/\b(?:foto|bild)\b/iu.test(s) || !new RegExp(`\\b(?:${KAPUTT}|umgefallen|beschädigt\\S*|fehlt)(?![\\p{L}])`, "iu").test(s) || /\b(?:auto|bus|wagen|kombi|transporter|beleg|krank\S*)\b/iu.test(s)) return null; const o = ORT.exec(s.replace(/^.*?,/u, "")) || null, was = gross(s.split(",")[0].replace(/\b(?:ich\s+)?(?:schicke?|sende?)\b(?:\s+ich)?/iu, " ").replace(/\s+/gu, " ")); return `Melde eine Abweichung${o ? ` in ${gross(o[1])}` : ""}: ${was}`; },
  (s) => (/^ich\s+melde\b.*\babweichung\b/iu.test(s) ? s.replace(/^ich\s+/iu, "") : null),
  // le ticket de carburant
  (s) => (/\bgetankt\b/iu.test(s) && /\b(?:foto|beleg|quittung)\b/iu.test(s) && !/\b(?:nicht|verloren|notfall|kein\S*)\b/iu.test(s) || /^(?:(?:mein\S*|der|die|hier|ist)\s+)*tank(?:beleg|quittung)\b(?!.*\b(?:nicht|verloren|weg|wann|wo|fehlt|angekommen|da|genehmigt|geprüft|offen|bezahlt)\b)/iu.test(s) ? `Lade meinen Tankbeleg hoch, ${s}` : null),
  // l'équipement et le petit matériel : le bureau l'envoie
  (s) => (new RegExp(`^(?:(?:mein\\S*|die|der|das|\\d+)\\s+)*(?:${SACHE})(?![\\p{L}])(?:\\s+(?:ist|sind))?[\\s,]+(?:.*\\b)?(?:${KAPUTT}|neue?)(?![\\p{L}])`, "iu").test(s) || new RegExp(`^(?:brauche?n?|benötige)\\b.*\\b(?:${SACHE})(?![\\p{L}])`, "iu").test(s) || new RegExp(`^ich\\s+brauche?\\b.*\\b(?:lampe|taschenlampe|batterie|akku|funkgerät)\\S*`, "iu").test(s)) ? `Mein Anliegen: ${gross(s)}` : null,
  (s) => (/^(?:mein\S*|die)\s+(?:lohn\S*|gehalt\S*|abrechnung)\b.*\b(?:stimm\S*\s+nicht|falsch|fehlt|nicht\s+(?:da|richtig|gekommen|angekommen))\b/iu.test(s) || /^(?:schick|send|gib|besorg|brauch)\S*\s+(?:mir\s+)?(?:bitte\s+)?.*\b(?:lohnzettel|lohnabrechnung|gehaltsabrechnung|bescheinigung|arbeitsvertrag|verdienstbescheinigung)\b/iu.test(s) || /^ich\s+brauche\b.*\b(?:lohnzettel|lohnabrechnung|bescheinigung|arbeitsvertrag)\b/iu.test(s) ? `Mein Anliegen: ${gross(s)}` : null),
  (s) => { const m = /^(?:antworte?|antwort)\b(?:\s+(?:auf|zu|zur)\s+(?:die|der|meine)?\s*rückfrage)?\s*(?:zum\s+\S+)?[\s,:]+(.{3,})$/iu.exec(s); return m && /\brückfrage\b/iu.test(s) ? `Schreib der Disposition: Antwort auf die Rückfrage: ${gross(m[1])}` : null; },
  (s) => (/^ich\s+bin\b.*\bnicht\s+erreichbar\b/iu.test(s) ? `Schreib der Disposition: ${gross(s)}` : null),
  (s) => { const m = /^ich\s+(?:will|möchte|muss)\s+(?:(?:die|meine)\s+schicht\s+)?tauschen\b(.*)$/iu.exec(s); return m && EIN_TAG.test(m[1]) ? `Tausch meine Schicht${m[1]}` : null; },
  // libre pour un collègue : le bureau décide, la phrase lui arrive
  (s) => (/^(?:mach|gib|geb|trag)\S*\s+(?:dem\s+|der\s+|den\s+)?(?!mich\b|mir\b|bitte\b|meine?\b)\p{L}+\b.*\bfrei\b/iu.test(s) && EIN_TAG.test(s) ? `Schreib der Disposition: ${gross(s)}` : null),
];
/** La phrase entière, ou `null` : rien à changer. */
export function kurzdeutsch(roh) { const s = kahl(roh).replace(/\s+/gu, " "); if (!s || FRAGE.test(s)) return null; for (const r of REGELN) { const n = r(s); if (n) return n; } return null; }
