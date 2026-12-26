// S1, 25.12.2026 — SCHWINDEL, KEINE LUFT, ALLERGIE : in jedem Profil steht 112 dabei, für einen selbst und für die Kollegen. PUR.
// In der App des Mitarbeiters liest es schon maAlltag1225.js ; hier die Büros und der Teamleiter.
const FREMD = /verschwind|kabel|kasse|preis|zahl|höhe\b|\?\s*$|^(?:wer|wie|was|wann|wo|warum|welche\p{L}*|schreib|sag|schick|frag|trag|melde?)\s/iu;
/** « Die Absperrung ist umgekippt » : ein Ding, kein Mensch. « Ben ist am Zaun umgekippt » bleibt ein Notfall. */
const DING = /(?:^|:|\s(?:ist|is|sind|san|dass|und))\s*(?:die|der|das|de|da|ein|eine|unsere?)\s+(?:\p{L}+\s+)?(?:absperr|gitter|bake|bauzaun|zaun|schild|leiter|gerüst|bagger|container|anhänger|wagen|lampe|leuchte|mast|stapel|palette|kiste|kabel|\p{L}*wagen)\p{L}*\s.*umgekippt/iu;
const WAS = /(?:^|\s)(?:schwind(?:e?l)?i[gc]h?|schwindel|schwarz\s+vor\s+(?:den\s+)?augen|(?:k(?:eine?|aum|oa|ei)|schlecht)\s+luft|umgekippt|kreislauf)(?!\p{L})/iu;
const ICH = /(?:^|\s)(?:mir|ich|mia|i|bin|hab|habe|krieg\p{L}*)(?!\p{L})/iu;
export function schwindel(roh, { namen = [] } = {}) {
  const s = String(roh || "").replace(/\s+/gu, " ").trim(); if (!s || s.length > 120 || FREMD.test(s) || !WAS.test(s) || DING.test(s)) return null;
  const wer = namen.find((n) => s.toLowerCase().split(/[^\p{L}-]+/u).includes(String(n).toLowerCase().split(" ")[0]));
  if (!wer && !ICH.test(s) && s.split(" ").length > 2) return null;
  return wer ? { kopf: `${wer} soll sich hinsetzen, weg vom Gleis, und nicht allein bleiben. Wird es schlimmer oder fehlt die Luft: 112 anrufen.`, frage: "Kann die Person nicht weiterarbeiten?", chips: [{ text: "Krank melden", frage: `Melde ${wer} heute krank` }, { text: "Ersatz suchen", frage: `Such Ersatz für ${wer} heute` }] }
    : { kopf: "Setz dich hin, weg vom Gleis, und sag jemandem Bescheid. Wird es schlimmer oder bekommst du schlecht Luft: 112 anrufen.", frage: "Kannst du nicht weiterarbeiten?", chips: [{ text: "Krank melden", frage: "Melde mich heute krank" }] };
}

const ZAHL = { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, zwölf: 12 };
/** « Alba hat sich das Bein gebrochen, die kommt sechs Wochen nicht » : der Arzt war schon da, jetzt braucht der Plan die Krankmeldung bis zum Ende. → { wer, tage } · null */
export function langKrank(roh, { namen = [] } = {}) {
  const s = String(roh || "").replace(/\s+/gu, " ").trim(); if (/\?|^(?:wer|wie|was|wann|warum|schreib|sag|frag)\s/iu.test(s) || !/krank(?!en)|gebrochen|gerissen|verstaucht|operiert|operation|bandscheibe|gips|grippe|lungenentzündung|hexenschuss|krankgeschrieben/iu.test(s)) return null;
  const m = /(?:^|\s)(\d{1,2}|eine?n?|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|zwölf)\s+(tage?|wochen?|monate?)(?!\p{L})(?!\s+(?:her|vor))/iu.exec(s); if (!m || /(?:\b|\B(?=[äöüÄÖÜ]))(?:seit|vor|war|schon|ab|morgen|übermorgen|vom|\p{L}+tag|mittwoch)\b|\d\./iu.test(s) || !/nicht|aus(?:fallen)?(?!\p{L})|krank|weg(?!\p{L})/iu.test(s)) return null;
  const da = namen.filter((n) => s.toLowerCase().split(/[^\p{L}-]+/u).includes(String(n).toLowerCase().split(" ")[0])); if (da.length !== 1) return null;
  const n = Number(m[1]) || ZAHL[m[1].toLowerCase()] || 0, je = /^t/iu.test(m[2]) ? 1 : /^w/iu.test(m[2]) ? 7 : 30; return n ? { wer: da[0], tage: n * je } : null;
}
