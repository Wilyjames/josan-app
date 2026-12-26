// 26.12.2026 (ZWILLING-SMART-4) — DAS KENNZEICHEN, DAS JEMAND NENNT, auch gesprochen : « am bus xx ue hundertsieben » → « XX-UE 107 ». PUR.
//  Der Schaden am XX-UE 107 stand auf dem eigenen XX-UE 100, und ließ sich nicht zurücknehmen. Ein genanntes Schild geht vor « mein Auto ».
const Z = { null: 0, ein: 1, eins: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, sechzehn: 16, siebzehn: 17, zwanzig: 20, dreißig: 30, vierzig: 40, fünfzig: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90 };
for (const e of ["drei", "vier", "fünf", "acht", "neun"]) Z[`${e}zehn`] = Z[e] + 10;
for (const z of ["zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"]) for (const e of ["ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"]) Z[`${e}und${z}`] = Z[e] + Z[z];
/** « hundertsieben » → 107, « 107 » → 107 ; sonst null. */
export function zahlGesagt(w) { const t = String(w || "").toLowerCase(); if (/^\d{1,4}$/u.test(t)) return Number(t); if (t in Z) return Z[t]; const m = /^(\p{L}*?)hundert(?:und)?(\p{L}*)$/u.exec(t); if (!m || (m[1] && !(m[1] in Z)) || (m[2] && !(m[2] in Z))) return null; return (m[1] ? Z[m[1]] : 1) * 100 + (m[2] ? Z[m[2]] : 0); }
const WORT = /^(?:ist|hat|war|der|die|das|dem|den|und|mit|am|im|an|in|da|so|es|zu|von|vom|bei|ein|nr|wo|ich|du|er|sie|wir|uns|mir|auf|aus|vor|ab|um|ja|nur|bis|für|rad|tür)$/iu;
export function schildIm(satz) {
  const t = String(satz || ""), m = /(?:^|[^\p{L}\d-])(\p{L}{1,3})-(\p{L}{1,2})[\s-]?(\d{1,4})(?![\p{L}\d])/u.exec(t) || /(?:^|\s)(?:auto|bus|wagen|fahrzeug|transporter|kennzeichen)\s+(\p{L}{1,3})\s+(\p{L}{1,2})\s+(\d{1,4}|\p{L}+)(?![\p{L}\d])/iu.exec(t);
  if (!m || WORT.test(m[1]) || WORT.test(m[2])) return null; const z = zahlGesagt(m[3]); return z === null || z < 1 ? null : `${m[1].toUpperCase()}-${m[2].toUpperCase()} ${z}`;
}
export const gleichesSchild = (a, b) => { const f = (x) => String(x || "").toUpperCase().replace(/[^\p{L}\d]/gu, ""); return !!f(a) && f(a) === f(b); };
