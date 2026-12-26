// S1, 26.12.2026 — « WER HATTE DIE LETZTEN ZWEI WOCHEN KEIN FREIES WOCHENENDE », « WER HAT JEDES WOCHENENDE GEARBEITET ». PUR.
// Wily las nur ein Wochenende oder zählte, wer gar keine Schicht hat. Gezählt wird jedes vergangene Wochenende für sich, aus dem Wochenplan : ein Tag Dienst, und es war nicht frei.
import { berlinTag, berlinTagPlus } from "../dates.js";
const ZAHL = { ein: 1, eine: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, acht: 8, zehn: 10, zwölf: 12 }, MON = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"];
const WE = "(?:wochenenden?|we)", TUT = /(?:gearbeitet|geschafft|gschafft|arbeitet|arbeiten|schafft|im\s+einsatz|im\s+dienst|dran|eingeteilt|eingeplant|draußen|unterwegs|dienst|schicht|ran)(?!\p{L})/iu;
const JEDES = new RegExp(`(?:^|\\s)(?:jedes|jede|alle)\\s+(?:einzelne\\s+)?${WE}(?!\\p{L})|${WE}\\s+(?:immer|durchgehend)(?!\\p{L})`, "iu"), KEINS = new RegExp(`(?:^|\\s)(?:kein(?:e|en|es)?|nie(?:\\s+ein)?|nicht\\s+ein)\\s+(?:einziges\\s+)?(?:freie[sn]?\\s+${WE}(?!\\p{L})|${WE}\\s+(?:\\p{L}+\\s+)?frei(?!\\p{L}))|(?:^|\\s)nie\\s+(?:am\\s+)?${WE}\\s+frei(?!\\p{L})`, "iu"), VIELE = new RegExp(`(?:^|\\s)wie\\s?viele?\\s+(?:freie\\s+)?${WE}(?!\\p{L})`, "iu");
const datum = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`, ende = (j, m) => new Date(Date.UTC(j, m, 0)).toISOString().slice(0, 10), zz = (n) => String(n).padStart(2, "0");
/** Der Zeitraum, der gesagt ist, bis gestern ; ohne Angabe die letzten vier Wochen. */
function zeit(s, jetzt) {
  const H = berlinTag(jetzt), t = s.toLowerCase(), m = /(?:letzte[nr]?|vergangene[nr]?)\s+(\d{1,2}|\p{L}+)\s+(wochenenden|wochen|monate|tage)(?!\p{L})/u.exec(t), n = m && (+m[1] || ZAHL[m[1]]);
  if (n) { const tage = m[2] === "tage" ? n : m[2] === "monate" ? n * 30 : n * 7; return { von: berlinTagPlus(H, -tage), bis: H, wort: `Die letzten ${n} ${m[2][0].toUpperCase()}${m[2].slice(1)}` }; }
  const monat = (j, k) => ({ von: `${j}-${zz(k)}-01`, bis: ende(j, k) < H ? ende(j, k) : H, wort: `${MON[k - 1][0].toUpperCase()}${MON[k - 1].slice(1)} ${j}` }), J = +H.slice(0, 4), M = +H.slice(5, 7);
  if (/(?:letzte[nr]?|vergangene[nr]?|vorige[nr]?)\s+monat(?!\p{L})/u.test(t)) return M === 1 ? monat(J - 1, 12) : monat(J, M - 1); if (/(?:diese[nmr]?|laufende[nr]?)\s+monat(?!\p{L})/u.test(t)) return monat(J, M);
  if (/(?:diese[sm]?|laufende[sn]?)\s+jahr(?!\p{L})/u.test(t)) return { von: `${J}-01-01`, bis: H, wort: `${J}` };
  const i = MON.findIndex((w) => new RegExp(`(?:^|\\s)${w}(?!\\p{L})`, "u").test(t)); if (i >= 0) return monat(i + 1 > M ? J - 1 : J, i + 1);
  return { von: berlinTagPlus(H, -28), bis: H, wort: "Die letzten 4 Wochen" };
}
/** Die Frage : { was: "wochenenden", person, zeit, zahl } oder null. Die Zukunft (« nächste Wochen ») bleibt bei den anderen Lesern. */
export function wochenendFrage(satz, { personen = [], jetzt = new Date() } = {}) {
  const s = ` ${String(satz || "").replace(/[?.!,]+/gu, " ").replace(/\s+/gu, " ").trim()} `, keins = KEINS.test(s), jedes = JEDES.test(s) && TUT.test(s), zahl = VIELE.test(s) && (TUT.test(s) || /\sfrei/iu.test(s)); if (!(keins || jedes || zahl) || /(?:^|\s)(?:nächste\p{L}*|kommende\p{L}*|soll\p{L}*|muss|müssen|trag|plan\p{L}*|will|möchte|krank|urlaub)(?!\p{L})/iu.test(s)) return null;
  const T = new Set(s.toLowerCase().split(/\s+/u)), P = personen.filter((n) => String(n).toLowerCase().split(/[\s-]+/u).some((w) => w.length > 2 && T.has(w))); if (P.length > 1 || (zahl && !P.length) || (!P.length && !/(?:^|\s)(?:wer|welche|gibt|hat\s+(?:jemand|einer)|jemand)(?!\p{L})/iu.test(s))) return null;
  return { was: "wochenenden", zeiten: [], person: P[0] || null, zeit: zeit(s, jetzt), zahl, frei: /\sfreie\s|\sfrei\s/iu.test(s) && zahl };
}
/** schichten : [{ iso, name }] · geplant : (iso) → steht für diese Woche ein Plan? → { kopf, zeilen: [Text], grenze } */
export function wochenendAntwort(q, { schichten, geplant }) {
  const W = [], fehlt = []; for (let d = q.zeit.von; d <= q.zeit.bis; d = berlinTagPlus(d, 1)) if (new Date(`${d}T12:00:00Z`).getUTCDay() === 6 && berlinTagPlus(d, 1) <= q.zeit.bis) (geplant(d) ? W : fehlt).push(d);
  const we = (l) => l.map((d) => `${datum(d).slice(0, 6)} und ${datum(berlinTagPlus(d, 1)).slice(0, 6)}`).join(", ").replace(/\.$/u, ""), grenze = `Gezählt aus dem Wochenplan, ${W.length ? `Wochenenden ${we(W)}` : "kein Wochenende"}. Ein Dienst am Samstag oder Sonntag reicht, dann war es nicht frei.${fehlt.length ? ` Ohne Plan in der App: ${we(fehlt)}.` : ""}`;
  if (!W.length) return { kopf: `${q.zeit.wort}: Für diese Wochenenden steht kein Plan in der App.`, zeilen: [], grenze: "" };
  const je = new Map(); for (const e of schichten) { const d = W.find((s) => s === e.iso || berlinTagPlus(s, 1) === e.iso); if (d && e.name) je.set(e.name, (je.get(e.name) || new Set()).add(d)); } const n = W.length, viel = (k) => `${k} von ${n} Wochenende${n === 1 ? "" : "n"}`;
  if (q.person) { const da = je.get(q.person) || new Set(), k = da.size, frei = W.filter((d) => !da.has(d)); return { kopf: q.zahl ? (q.frei ? `${q.zeit.wort}: ${q.person} hatte ${viel(n - k)} frei.` : `${q.zeit.wort}: ${q.person} hat an ${k ? viel(k) : "keinem Wochenende"} gearbeitet.`) : k === n ? `Ja. ${q.zeit.wort}: ${q.person} hatte kein freies Wochenende, ${n === 1 ? "es war nur eines" : `es waren ${n}`}.` : `Nein. ${q.zeit.wort}: ${q.person} hatte ${k ? viel(n - k) : n === 1 ? "das eine Wochenende" : `alle ${n} Wochenenden`} frei.`, zeilen: [...(k ? [`Dienst: ${we([...da].sort())}`] : []), ...(frei.length ? [`Frei: ${we(frei)}`] : [])], grenze }; }
  const alle = [...je].filter(([, d]) => d.size === n).map(([k]) => k).sort((a, b) => a.localeCompare(b, "de")), rest = [...je].filter(([, d]) => d.size < n).sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0], "de"));
  return { kopf: alle.length ? `${q.zeit.wort}: ${alle.length === 1 ? "1 Person hatte" : `${alle.length} Personen hatten`} kein freies Wochenende${n === 1 ? ", es war nur eines" : `, bei ${n} Wochenenden`}.` : `${q.zeit.wort}: Niemand hat an ${n === 1 ? "diesem Wochenende" : `allen ${n} Wochenenden`} gearbeitet.`, zeilen: alle.length ? alle : rest.slice(0, 8).map(([k, d]) => `${k}: ${viel(d.size)}`), grenze };
}
