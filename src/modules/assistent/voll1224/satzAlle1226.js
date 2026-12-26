// S1, 26.12.2026 (Auftrag von COORD) — EIN STUNDENSATZ FÜR ALLE, DIE NOCH KEINEN HABEN. « Trag für alle 15 Euro ein, außer Hanno » nach der Antwort, wem der Stundensatz fehlt.
// Die Leute kommen aus den echten Sätzen, nie aus der gekürzten Liste der Antwort. Wer schon einen Stundensatz oder ein festes Gehalt hat, bleibt unberührt. Geprüft wird jede Person wie allein ; geschrieben und zurückgenommen wird einmal, für alle oder für niemand.
import { txt, klein, maVon } from "../handelnBueroHilfe.js"; import { zahlen } from "./klartextWorte.js"; import { VORN, ausserIm } from "./ausser1226.js"; import { betragIm, euro, monatText, tagWort, wer } from "./geldHilfe.js";
const OHNE = "(?:ohne\\s+(?:einen\\s+)?stundens[aä]tz\\p{L}*|(?:die|denen)\\s.*(?:kein\\p{L}*|fehlende[nr]?)\\s+stundens[aä]tz)", ALLE = /(?:^|\s)(?:alle[nr]?|jede[mnr]|sämtliche[nr]?)(?=[\s,])/iu, GRUPPE = new RegExp(`(?:^|\\s)(?:alle[nr]?|jede[mnr]|sämtliche[nr]?)\\s.*${OHNE}`, "iu");
const NENNT = new RegExp(`(?:^|[\\s,])${VORN}(?=\\s)`, "iu"), BEGINNT = new RegExp(`^${VORN}\\s`, "iu");
export const fuerAlleOhne = (s) => GRUPPE.test(txt(s));
/** « Setz den Stundensatz für alle auf 15 € », « Erhöh alle Stundensätze um 1 Euro » : auch, wer schon einen hat ; die Karte zeigt je Person den alten und den neuen. */
export const fuerAlle = (s) => ALLE.test(txt(s).split(/:\s/u)[0]);
const UM = /(?:^|\s)um\s+\S+\s*(?:€|euro)/iu;
/** Heißen zwei Personen so, bleibt der gesagte Vorname stehen, und die Karte fragt, wer gemeint ist. */
const genannt = (a) => (a ? [...a.namen.filter((n) => !a.mehrdeutig.includes(n)), ...new Set(a.mehrdeutig.map((n) => a.wort || n))] : []);
const zahlText = (w) => (Number.isInteger(w) ? String(w) : w.toFixed(2).replace(".", ","));
export const alleSatz = ({ wert, ab = "", rest = "", namen = [] }) => `Setz den Stundensatz für alle ohne Stundensatz auf ${zahlText(wert)} €${ab ? ` ab ${ab}` : rest}${namen.length ? `, außer ${namen.length > 1 ? `${namen.slice(0, -1).join(", ")} und ${namen.at(-1)}` : namen[0]}` : ""}`;
/** Die Karte : { zeilen, offen, schritte } oder { halt }. q : die gelesenen Sätze ; lage, monatZu : wie für eine Person (geldLohn.js). */
export async function alleLesen(o, q, { heute, ab, lage, monatZu, tuer }) {
  const leute = maVon(o.welt), a = ausserIm(o.satz, leute), rest = txt(o.satz).replace(new RegExp(OHNE, "iu"), " ");
  if (!a && NENNT.test(rest)) return { halt: "Wen soll ich auslassen? Diesen Namen kenne ich nicht." };
  if (a && a.mehrdeutig.length) return { halt: `Mehrere Personen heißen so: ${a.mehrdeutig.join(", ")}. Wen soll ich auslassen? Nenn bitte den ganzen Namen.` };
  const { stundensatzAm } = await import("../../lohn/stundensatz.js"), hat = (m, tag) => stundensatzAm(q.sd, m.id, "std", tag, q.k).satz != null, wert = betragIm(o.satz);
  const da = leute.filter((m) => m && m.id && txt(m.name) && !m.deletedAt), nurOhne = fuerAlleOhne(o.satz), plus = !nurOhne && UM.test(o.satz), tag = ab || heute, alt = (m, d = tag) => stundensatzAm(q.sd, m.id, "std", d, q.k).satz, namen = (l) => l.map((m) => txt(m.name)).join(", ");
  const raus = a ? a.namen : [], fix = da.filter((m) => (q.buero[m.id] || {}).modus === "fix" && !hat(m, heute)), rest0 = da.filter((m) => !fix.includes(m) && (!nurOhne || !hat(m, heute))), dabei = rest0.filter((m) => !raus.includes(txt(m.name)));
  const neu = (m) => (plus ? Math.round((alt(m) + wert) * 100) / 100 : wert), bleibt = nurOhne ? (ab ? dabei.filter((m) => hat(m, ab)) : []) : plus ? dabei.filter((m) => !hat(m, tag)) : wert ? dabei.filter((m) => alt(m) === wert) : [], L = dabei.filter((m) => !bleibt.includes(m));
  const zeilen = [[`Für ${L.length} ${L.length === 1 ? "Person" : "Personen"}`, !L.length ? "niemand" : nurOhne || !wert ? namen(L) : L.map((m) => `${txt(m.name)}: ${hat(m, tag) ? euro(alt(m)) : "bisher keiner"}, neu ${euro(neu(m))}`).join("; ")], ...(raus.length ? [["Nicht dabei", raus.join(", ")]] : []), [plus ? "Mehr je Stunde" : "Neuer Stundensatz", wert ? euro(wert) : "fehlt"], ["Gilt ab", ab ? tagWort(ab) : "fehlt"], ...(fix.length ? [["Mit festem Gehalt, bleibt", namen(fix)]] : []), ...(bleibt.length ? [[nurOhne ? "Hat dann schon einen" : plus ? "Ohne Stundensatz, bleibt" : "Hat diesen Betrag schon", namen(bleibt)]] : [])];
  if (!L.length) return { halt: nurOhne ? (raus.length && rest0.length ? "Sonst fehlt niemandem ein Stundensatz." : "Alle haben einen Stundensatz. Es fehlt keiner.") : "Hier ändert sich bei niemandem etwas.", zeilen };
  if (Number.isNaN(wert)) return { halt: "Bitte nur einen Betrag nennen.", zeilen }; if (!wert) return { halt: "Wily braucht den Betrag. Zum Beispiel: nein, 15 Euro", zeilen }; if (L.some((m) => neu(m) > 100)) return { halt: "Das ist ein ungewöhnlich hoher Stundensatz. Trag ihn bitte selbst bei den Stundenlöhnen ein.", zeilen }; if (!ab) return { halt: "Ab wann soll das gelten? Zum Beispiel: ab Januar", zeilen };
  const liste = [], spaeter = []; for (const m of L) {
    const w = neu(m), zu = await monatZu(q, m.id, w, ab); if (zu) return { halt: `${monatText(zu.monat)} ist abgeschlossen, dieser Stundensatz würde ihn ändern. Nenn bitte einen späteren Beginn.`, zeilen };
    const g = await lage(q, m.id, ab); if (g.spaeter) spaeter.push(`${txt(m.name)} ab ${tagWort(txt(g.spaeter.gueltigAb))}: ${euro(g.spaeter.wert)}`);
    liste.push({ maId: m.id, name: txt(m.name), wert: w, stempel: g.stempel });
  }
  const gleich = new Set(liste.map((e) => e.wert)).size === 1; return { zeilen, schritt: { porte: tuer, args: { liste, ab, ...wer(o) }, text: `${gleich ? `${euro(liste[0].wert)} je Stunde` : "Den neuen Stundensatz"} für ${liste.length === 1 ? liste[0].name : `${liste.length} Personen`} ab ${tagWort(ab)} eintragen` }, offen: [...(nurOhne ? ["Das sind alle ohne Stundensatz, auch wer noch keine Schicht hatte."] : []), ...(spaeter.length ? [`Hier gilt später schon ein anderer Satz, der bleibt: ${spaeter.join(", ")}.`] : []), "Zuschläge für Funktionen ändern sich nicht. Schichten vor dem Beginn behalten ihren Satz.", "Geschäftsführung und Lohnbuchhaltung bekommen zu jeder Person eine Nachricht."] };
}
const FEHLT = /(?:kein\p{L}*|ohne|fehl\p{L}*)\s+(?:\p{L}+\s+){0,2}stundens[aä]tz|stundens[aä]tz\p{L}*\s.*fehl|stundenl[oö]hn\p{L}*\s.*fehl|(?:kein\p{L}*|fehl\p{L}*)\s+stundenl[oö]hn/iu, TRAG = /^(?:(?:bitte|dann|gut|ok|okay)[\s,]+)*(?:trag\p{L}*|setz\p{L}*|gib|nimm|mach\p{L}*)\s/iu;
const BEGINN = /\sab\s+(?:dem\s+)?(?:sofort|heute|morgen|(?:nächste\p{L}*|kommende\p{L}*)\s+monat|\d{1,2}\.\d{1,2}\.\d{4}|(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+20\d{2})?)/iu;
/** Die Folge im Gespräch : x ist der letzte Eintrag. { satz, statt? } oder null. */
export function alleFolge(roh, x, { welt = null } = {}) {
  const q = txt(roh).replace(/[.!\s]+$/u, ""), leute = maVon(welt); if (!x || !q || /\?\s*$/u.test(txt(roh))) return null; const B = x.befehl && x.befehl.buero, karte = B && B.id === "stundensatz" && x.stand !== "lauf" ? txt(B.satz) : "", auf = karte && fuerAlleOhne(karte);
  if (auf) {   // « außer Hanno », « Hanno nicht », « ohne Enno » auf der Karte, die noch wartet : er kommt zu den Ausgenommenen dazu
    { const d = ausserIm(karte, leute), voll = d && d.mehrdeutig.find((n) => klein(n) === klein(q.replace(/^(?:den|die|der|ich\s+meine)\s+/iu, ""))); if (voll) return { satz: `${d.rest}, außer ${[...genannt(d).filter((n) => n !== d.wort), voll].join(" und ")}`, statt: x }; }   // « Welcher Stefan? », « Stefan Muster »
    const tb = /^(?:(?:nein|nee|doch|lieber|erst|bitte)[\s,]+)*(?=ab\s)/iu.exec(q) && BEGINN.exec(` ${q}`); if (tb && tb[0].length > q.replace(/^.*?(?=ab\s)/iu, "").length - 1) { const s = BEGINN.test(karte) ? karte.replace(BEGINN, tb[0]) : karte.replace(/(?=,\s+außer\s|$)/u, tb[0]); return { satz: s, statt: x }; }
    const s = q.replace(/^(?:nein|nee|ja|aber|und|doch|bitte|halt)[\s,]+/iu, "").replace(/^(?:lass|nimm)\s+(.+?)\s+(?:raus|weg|aus)$/iu, "außer $1").replace(/^(?:nur\s+|aber\s+)?(?:für\s+)?(?:den\s+|die\s+)?(\S+?(?:\s\S+?)??)\s+(?:aber\s+|bitte\s+|auch\s+)?(?:nicht|nich|net|ned|nit)$/iu, "außer $1"), n = BEGINNT.test(s) && ausserIm(`alle ${s}`, leute); if (!n || ausserIm(`alle ${s}`, leute).rest !== "alle") return null;
    const da = ausserIm(karte, leute), alt = da ? da.namen : []; return { satz: `${da ? da.rest : karte.replace(/[.!\s]+$/u, "")}, außer ${[...new Set([...alt, ...genannt(n)])].join(" und ")}`, statt: x };
  }
  const f = x.f || {}, worte = [x.text, ...(Array.isArray(f.saetze) ? f.saetze.slice(0, 1).map((s) => s && s.text) : [])].map(txt).join(" "); if (!(karte ? /fehlende\p{L}*\s+stundens[aä]tz/iu.test(karte) : !x.befehl && FEHLT.test(worte))) return null;
  const klar = zahlen(q) || q, w = betragIm(klar); if (!TRAG.test(klar) || !(/(?:^|\s)(?:alle[nr]?|jede[mnr]|denen|ihnen|sie)(?=[\s,]|$)/iu.test(klar)) || !(w > 0) || /vorschuss|prämie|kosten|spesen|bonus|zulage/iu.test(klar)) return null;
  const a = ausserIm(klar.replace(/(^|\s)(?:denen|ihnen|sie)(?=[\s,]|$)/iu, "$1allen"), leute); if (!a && NENNT.test(klar.replace(new RegExp(OHNE, "iu"), " "))) return { satz: `${alleSatz({ wert: w })}, außer ${txt(klar.split(new RegExp(`${VORN}\\s+`, "iu")).at(-1))}` };
  const t = BEGINN.exec(klar); return { satz: alleSatz({ wert: w, rest: t ? t[0] : "", namen: genannt(a) }), ...(karte ? { statt: x } : {}) };
}
