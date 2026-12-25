// ============================================================
//  25.12.2026 · ZWILLING-SMART-2 — « Keine geplante Schicht betroffen » stand um 07:12 bei einem Urlaub ab heute, obwohl die Person seit 07:00 eingeteilt war :
//  der Motor rechnet nur kommende Schichten. Hat ihre Schicht von heute schon begonnen, wird genau das gesagt ; läuft sie noch, sucht der Zwilling für den Rest (`ding`, ersatzLoesen.js#restSatz).
// ============================================================
import { berlinTag, berlinTagPlus, dayDate, isoDay } from "../../lib/dates.js";
import { gleicherName, parseHM } from "../../lib/format.js";
import { effektiveZelle } from "../../lib/schichtKern.js";
import { niemandVorOrt } from "../../lib/woche.js";

const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x)).trim();
/** Meint dieses Ereignis heute ? Eine Absage nennt statt der Tage ihre Zelle im Wochenplan. */
const heuteGemeint = (e, heute, weeks) => { if (e.zelle) { const w = L(weeks).find((x) => x && x.monday && txt(x.tag) === txt(e.zelle.woche)); return !!w && isoDay(dayDate(w.monday, e.zelle.tag)) === heute; } return (!e.von || String(e.von).slice(0, 10) <= heute) && (!(e.bis || e.von) || String(e.bis || e.von).slice(0, 10) >= heute); };
/** Die Schichten von heute, die schon begonnen haben und in denen eine Person dieser Geste steht. `ding` : die Schicht als Sache des Zwillings, solange sie läuft ; `vorbei` : sie ist zu Ende. → [{ bau, uhrzeit, ding? , vorbei? }] */
export function laeuftSchon(ereignisse, weeks, leute = [], jetzt = Date.now()) {
  const n = new Date(jetzt), heute = berlinTag(n), min = parseHM(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(n)), aus = [];
  const weg = L(ereignisse).filter((e) => e && (e.art === "ausfall" || e.art === "krank") && e.personId && heuteGemeint(e, heute, weeks)).map((e) => { const id = txt(e.personId), m = L(leute).find((x) => x && txt(x.id) === id); return { id, name: id.startsWith("name:") ? id.slice(5) : txt(m && m.name) }; });
  if (!weg.length) return aus;
  for (const w of L(weeks)) if (w && w.monday) for (const [bi, b] of L(w.blocks).entries()) for (let tag = 0; tag < 7; tag += 1) {
    if (isoDay(dayDate(w.monday, tag)) !== heute) continue; const bau = txt(L(b && b.titles)[tag]), D = L(b && b.days)[tag] || {}, [ab, bis] = txt(D.uhrzeit).split(/[-–]/).map((x) => parseHM(x.trim())); if (!bau || ab == null || ab > min || niemandVorOrt(D.status)) continue;
    const fehlt = L(b.pers).map((p) => effektiveZelle(p && p.perDay && p.perDay[tag])).find((z) => z.name && weg.some((x) => (x.id && txt(z.maId) === x.id) || (x.name && gleicherName(z.name, x.name)))); if (!fehlt) continue;
    const vorbei = bis != null && bis > ab && bis <= min; aus.push({ bau, uhrzeit: txt(D.uhrzeit), ...(vorbei ? { vorbei } : bis != null ? { ding: { id: `schicht:${isoDay(dayDate(w.monday, 0))}:${bi}-${tag}`, name: bau, tag: heute, fehlt: fehlt.name } } : {}) });
  }
  return aus;
}
/** Was heute schon läuft oder vorbei ist, ohne ein Wort über den Rest ; nichts : "". */
export const laeuftWort = (l) => { const V = l.filter((x) => x.vorbei), J = l.filter((x) => !x.vorbei), satz = (k, eine, viele) => (!k.length ? "" : k.length === 1 ? `Die Schicht von heute ${eine}: ${k[0].bau}, ${k[0].uhrzeit}.` : `${k.length} Schichten von heute ${viele}: ${k.map((x) => x.bau).join(", ")}.`); return [satz(J, "hat schon begonnen", "haben schon begonnen"), satz(V, "ist vorbei", "sind vorbei")].filter(Boolean).join(" "); };
/** Der Satz statt « Keine geplante Schicht betroffen », oder "" : nichts läuft. `rest` : der Zwilling sucht darunter für den Rest, also kein « nicht gerechnet », und Ort und Zeit stehen dort. */
export const laeuftSatz = (l, rest = false) => (!l.length ? "" : `${rest && l.length === 1 ? "Die Schicht von heute hat schon begonnen." : laeuftWort(l)}${rest || l.every((x) => x.vorbei) ? "" : " Ein Ersatz dafür ist hier nicht gerechnet."} Sonst ist keine geplante Schicht betroffen.`);
/** « Schichttausch » : die Schicht hat schon begonnen oder ist vorbei. Der Tausch gilt für die ganze Schicht, auch für die Stunden, die schon gearbeitet sind : das steht vor der Entscheidung da. Noch nicht begonnen, oder ohne Uhrzeit : "". PUR. */
export function tauschBegonnen(woche, { block, tag } = {}, ziel = "", jetzt = Date.now()) {
  const n = new Date(jetzt), heute = berlinTag(n), D = L((L(woche && woche.blocks)[block] || {}).days)[tag], iso = woche && woche.monday && D ? isoDay(dayDate(woche.monday, Number(tag))) : ""; if (!iso || iso > heute) return "";
  const min = parseHM(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(n)), [ab, bis] = txt(D.uhrzeit).split(/[-–]/).map((x) => parseHM(x.trim())), nacht = ab != null && bis != null && bis < ab; if (iso === heute && (ab == null || ab > min)) return "";
  const vorbei = iso === heute ? bis != null && !nacht && bis <= min : !(nacht && berlinTagPlus(iso, 1) === heute && bis > min), um = txt(D.uhrzeit).split(/[-–]/)[0].trim();
  return `${vorbei ? "Diese Schicht ist schon vorbei." : `Diese Schicht hat ${iso === heute ? "" : "gestern "}um ${um} schon begonnen.`} Mit der Genehmigung steht ${ziel || "der Kollege"} für die ganze Schicht im Plan.`;
}
