// WIE MAN IM QM SPRICHT (Z3, 24.12.2026). PUR. Une tournure de tous les jours → la phrase que qmRegister.js et qmSchulung.js lisent. « Mangel » et « Abweichung » sont la même chose.
// Seulement ce qui est sans doute un ordre ; une question (mot de question en tête ou « ? » à la fin) reste une question.
const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const M = "(?:mangel|abweichung)", MN = "ma(?:ß|ss)nahme", FRAGT = /^(?:wer|was|wie|wo|wann|welche\w*|warum|wieso|weshalb|gibt|ist|sind|hat|haben|zeig\w*)\b/iu;
const R = (q, f) => [new RegExp(`^(?:bitte\\s+|also\\s+)?${q}[.!]*$`, "iu"), f]; const wo = (x) => (txt(x) ? ` ${txt(x)}` : "");
const REGELN = [
  // eintragen
  R(`(?:trag|meld|erfass|leg|schreib|mach|nimm)\\S*\\s+(?:mal\\s+)?(?:einen\\s+|einen\\s+neuen\\s+)?(?:neuen\\s+)?mangel(?:\\s+(?:in|auf|zu|bei|an)\\s+(.+?))?(?:\\s+(?:ein|an|auf))?(?::\\s*(.+))?`, (m) => `Erfasse eine Abweichung${m[1] ? ` zu ${m[1]}` : ""}${m[2] ? `: ${m[2]}` : ""}`),
  R(`(?:neuer\\s+)?(?:mangel|abweichung)\\s+(?:in|auf|bei|zu)\\s+([^:]+):\\s*(.+)`, (m) => `Erfasse eine Abweichung zu ${m[1]}: ${m[2]}`),
  R(`(?:in|auf|bei)\\s+([^:,]+?)\\s+(fehlt|fehlen|ist|sind|liegt|steht)\\s+([^,]+),\\s*(?:schreib|trag|nimm|notier)\\S*\\s+(?:das\\s+)?(?:bitte\\s+)?(?:auf|ein|als mangel(?:\\s+(?:auf|ein))?)`, (m) => `Erfasse eine Abweichung zu ${m[1]}: ${m[3][0].toUpperCase()}${m[3].slice(1)} ${m[2]}`),
  // bewerten
  R(`(?:der|die)\\s+${M}\\s+(.+?)\\s+ist\\s+((?:sehr\\s+)?(?:gering|leicht|klein|mittel|hoch|schwer|gravierend|kritisch)\\b.*)`, (m) => `Bewerte die Abweichung ${m[1]} als ${m[2]}`),
  // Ursache, Ergebnis, Wirksamkeit
  R(`die\\s+ursache\\s+(?:für|von)?\\s*(?:den|die|der|des)?\\s*${M}s?\\s+(.+?)\\s+ist,?\\s*(?:dass\\s+)?(.+)`, (m) => `Halte die Ursache zu ${m[1].replace(/^(?:in|auf|bei)\s+/iu, "")} fest: ${m[2]}`),
  R(`ergebnis\\s+(?:der|zur)\\s+${MN}(.*?):\\s*(.+)`, (m) => `Trag das Ergebnis der Maßnahme${m[1]} ein: ${m[2]}`),
  R(`die\\s+${MN}\\s+(.*?)\\s*hat\\s+(nicht(?:s)?\\s+)?(?:geholfen|gewirkt|gebracht)(?::\\s*(.+))?`, (m) => `Trag das Ergebnis der Maßnahme${wo(m[1])} ein: ${m[2] ? "unverändert" : "besser"}${m[3] ? `, ${m[3]}` : ""}`),
  R(`(?:die\\s+)?wirksamkeit\\s+([^:]+):\\s*(.+)`, (m) => `Prüfe die Wirksamkeit ${m[1]}: ${m[2]}`),
  // Sofortmaßnahme, wie man sie erzählt
  R(`als\\s+sofort${MN}\\s+(?:(?:für|zu|bei|in|auf)\\s+)?(.+?)\\s+(?:haben|hat|habe)\\s+(?:wir|ich|man|er|sie|das\\s+team)\\s+(.+)`, (m) => `Halte die Sofortmaßnahme zu ${m[1]} fest: ${m[2]}`),
  R(`(?:wir\\s+haben|ich\\s+habe)\\s+(?:in|auf|bei)\\s+(.+?)\\s+sofort\\s+(.+)`, (m) => `Halte die Sofortmaßnahme zu ${m[1]} fest: ${m[2]}`),
  // fragen
  R(`frag\\S*\\s+(.+?),\\s*((?:warum|wieso|weshalb|wie es)\\b.+)`, (m) => `Fordere eine Erklärung von ${m[1]} an: ${m[2][0].toUpperCase()}${m[2].slice(1).replace(/[?.!]+$/u, "")}?`),
  // erledigt, zu, wieder auf
  R(`${MN}\\s+(.+?)\\s+(?:ist\\s+)?(?:erledigt|fertig)`, (m) => `Melde die Maßnahme ${m[1]} erledigt`),
  R(`(?:der\\s+|die\\s+)?${M}\\s+(.+?)\\s+(?:ist\\s+)?(?:erledigt|behoben|zu|abgeschlossen|weg)`, (m) => `Schließ die Abweichung ${m[1]}`),
  R(`(?:der\\s+|die\\s+)${M}\\s+(.+?)\\s+ist\\s+wieder\\s+(?:da|offen|aufgetreten)(?::\\s*(.+))?`, (m) => `Öffne die Abweichung ${m[1]} wieder${m[2] ? `: ${m[2]}` : ""}`),
  R(`(?:öffne|mach)\\s+(?:den|die)\\s+${M}\\s+(.+?)\\s+(?:nochmal|noch\\s+(?:ein)?mal|erneut)(?:\\s+auf)?(?::\\s*(.+))?`, (m) => `Öffne die Abweichung ${m[1]} wieder${m[2] ? `: ${m[2]}` : ""}`),
  // Schulungen
  R(`(?:die|der)\\s+(.+?)-(?:schulung|unterweisung)\\s+(.+)`, (m) => `Die Schulung ${m[1].replace(/-/gu, " ")} ${m[2]}`),
  R(`(?!die\\s+schulung)((?:erste\\s+hilfe|\\p{L}*(?:unterweisung|lehrgang|schulung|kurs|fortbildung))\\b.*?)\\s+(gilt\\s+(?:nur\\s+)?bis\\s+.+|ist\\s+gültig\\s+bis\\s+.+|ist\\s+(?:schon\\s+|noch\\s+nicht\\s+)?bezahlt)`, (m) => `Die Schulung ${m[1]} ${m[2]}`),
  R(`(?!die\\s+schulung)(?:die\\s+unterweisung\\s+|der\\s+lehrgang\\s+)?(\\p{L}[^:?]*?)\\s+ist\\s+(pflicht\\s+für\\s+.+|keine\\s+pflicht\\s+mehr)`, (m) => `Die Schulung ${m[1]} ist ${m[2]}`),
  R(`mach\\s+(?:die\\s+(?:schulung|unterweisung)\\s+)?(.+?)\\s+zur\\s+(pflicht(?:\\s+für\\s+.+)?)`, (m) => `Die Schulung ${m[1]} ist ${m[2]}`),
];
/** La phrase telle que les gestes du QM la lisent ; inchangée si rien ne passe. */
export function qmKlar(satz) {
  const s = txt(satz); if (!s || FRAGT.test(s) || (/\?\s*$/.test(s) && !/^(?:bitte\s+)?frag/iu.test(s))) return s;
  for (const [re, f] of REGELN) { const m = re.exec(s); if (m) return txt(f(m)); } return s;
}
/** Un geste qui lit d'abord la phrase claire. */
export const mitKlar = (g) => ({ ...g, re: { test: (s) => g.re.test(qmKlar(s)) }, lesen: (o) => g.lesen({ ...o, satz: qmKlar(o.satz) }) });
