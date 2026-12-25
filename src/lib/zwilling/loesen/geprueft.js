// ============================================================
//  WAS GEPRÜFT IST, STEHT AUCH MORGEN NOCH DA (ZWILLING-SMART-3, 25.12.2026 ; Dossier 1225, Versuch 10 ; Schlüssel zwilling:dossier_1225). PUR.
//  Eine Zeile = { id: « <Ursache>¦<Sache> », am } : wann die Quelle gesagt hat, dass es gelöst ist. Kein Name, kein Betrag ; was der Schirm zeigt, holt er aus dem Plan.
//  Eine Schicht ohne Montag (« schicht:0-1 ») meint die Woche von heute : gemerkt wird sie mit ihrem Montag, sonst wäre es nächste Woche eine andere.
//  Speicher : geprueft-speicher.js.
// ============================================================
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../dates.js"; import { uhr } from "./vertrag.js";

const txt = (v) => String(v ?? "").trim(), FEHLT = new Set(["person", "absage", "niemand"]);
/** So viele Zeilen nimmt auch der Server ; die ältesten gehen zuerst. */
export const HOECHSTENS = 200, LANG = 340;
const montag = (jetzt) => { const h = berlinTag(jetzt); return berlinTagPlus(h, -((new Date(`${h}T12:00:00Z`).getUTCDay() + 6) % 7)); };
/** Die Tabelle ist gemeinsam : eine Kennung mit einem Namen (Leerzeichen, Umlaut) oder einem Abwesenheitsgrund geht nur als Prüfsumme hinein. */
const REIN = /^[A-Za-z0-9_:.|~#-]+$/, GRUND = /krank|urlaub|attest|elternzeit|mutterschutz/i;
function summe(t) { let a = 0xdeadbeef, b = 0x41c6ce57; for (const z of t) { const c = z.codePointAt(0); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return `#${(b >>> 0).toString(16).padStart(8, "0")}${(a >>> 0).toString(16).padStart(8, "0")}`; }
const rein = (d) => (REIN.test(d) && !GRUND.test(d) && d.length <= 300 ? d : summe(d));
/** « person », « absage » und « niemand » sind dasselbe Problem (hier fehlt jemand). */
export const merkId = (ursache, id, jetzt = new Date()) => `${FEHLT.has(ursache) ? "person" : ursache}¦${rein(txt(id).replace(/^((?:[\w-]+:)*?(?:schicht|ln|ln-woche|sakra|ohne-sakra):)(?!\d{4}-\d\d-\d\d)(?=\d+(?:-|:|$))/u, (x) => `${x}${montag(jetzt)}:`))}`;
export const teile = (id) => { const [ursache, ...r] = txt(id).split("¦"); return { ursache, ding: r.join("¦") }; };
/** { ids, da: true } : geprüft ; { ids, da: false } : zurückgenommen oder wieder offen. */
export function anwenden(merk, a, am) {
  const l = (Array.isArray(merk) ? merk : []).filter((e) => e && e.id && e.am); if (!a || !Array.isArray(a.ids)) return l; const weg = new Set(a.ids), rest = l.filter((e) => !weg.has(e.id));
  return (a.da ? [...a.ids.filter((id) => id.length <= LANG).map((id) => ({ id, am })), ...rest] : rest).slice(0, HOECHSTENS);
}
/** Eine Schicht im Plan : { ort, tag } ; null : keine Schicht, oder ihre Woche ist nicht da. */
export function schichtOrt(ding, weeks) {
  const m = /(?:^|:)(?:schicht|ln|ln-woche|sakra|ohne-sakra):(\d{4}-\d\d-\d\d):(\d+)(?:-([0-6]))?/u.exec(ding); if (!m) return null;
  const w = (Array.isArray(weeks) ? weeks : []).find((x) => x && x.monday && berlinTag(new Date(x.monday)) === m[1]), b = w && Array.isArray(w.blocks) ? w.blocks[+m[2]] : null, d = m[3] == null ? null : +m[3], t = b && (b.titles || []);
  const ort = t ? txt(d == null ? "" : t[d]) || txt(t.find((x) => txt(x))) : ""; return ort ? { ort, tag: d == null ? "" : berlinTagPlus(m[1], d) } : null;
}
/** « heute um 14:05 », « gestern um 14:05 », sonst « am 23.12.2026 um 14:05 » : dieselben Worte bei « Zuletzt gelöst » und bei « Wieder offen ». */
export const wannWort = (am, jetzt = new Date()) => { const d = new Date(am), t = berlinTag(d), h = berlinTag(jetzt); return `${t === h ? "heute" : t === berlinTagPlus(h, -1) ? "gestern" : `am ${anzeigeTag(t)}`} um ${uhr(d)}`; };
