// S1, 26.12.2026 (passe/S1.md, Teil 5) — EINZELNE SÄTZE, DIE NOCH KEINE ODER EINE FALSCHE ANTWORT HATTEN. PUR.
// Hier steht nur, was der Satz meint ; die Antwort oder die Karte kommt vom Leser, den es schon gibt. Rechte, Karte und Ja bleiben dort.
import { TAGWORT, maVon, orteIm, tagLesen, txt } from "../handelnBueroHilfe.js"; import { personenImSatz, teamAmTag } from "../handelnEmpfaenger.js"; import { anzeigeTag, berlinTag } from "../../../lib/dates.js";
const HEIM = /(?:^|\s)(?:leute|leut|jungs|mannschaft|team|kolonne|alle|truppe|männer)(?!\p{L}).*(?:heimschick|nach\s?haus\p{L}*\s*schick|heim\s*schick|früher\s+(?:gehen|heim|schluss|feierabend)|nach\s?haus\p{L}*\s+gehen|heimgehen)/iu;
const SORTE = { "überstunden": "Überstunden", "plusstunden": "Überstunden", "urlaub": "Urlaub", "resturlaub": "Urlaub", "urlaubstage": "Urlaub", "krankentage": "Krankentage", "krankheitstage": "Krankentage", "stunden": "Stunden" }, S = `(${Object.keys(SORTE).join("|")})`;
const ZWEI = new RegExp(`^(?:und\\s+)?(?:wie\\s?viele?|was)\\s+(?:an\\s+)?${S}\\s+und\\s+(?:wie\\s?viele?\\s+)?${S}\\s+((?:hat|haben|hatte)\\s+\\S.*)$`, "iu"), VON = new RegExp(`^(?:zeig\\p{L}*\\s+(?:mir\\s+)?|gib\\s+mir\\s+)?(?:die\\s+|den\\s+)?${S}\\s+und\\s+(?:die\\s+|den\\s+)?${S}\\s+(?:von|bei)\\s+(\\S.*)$`, "iu");
/** « Wie viele Überstunden und wie viel Urlaub hat Enno » : die erste Hälfte ging verloren. → zwei Fragen. */
export function zweiFragen(roh) {
  const q = txt(roh).replace(/[?.!\s]+$/u, ""), m = ZWEI.exec(q), v = m ? null : VON.exec(q), a = m || v; if (!a) return null; const [x, y] = [SORTE[a[1].toLowerCase()], SORTE[a[2].toLowerCase()]]; if (x === y) return null;
  return [x, y].map((s) => { const satz = `${s === "Urlaub" ? "Wie viel" : "Wie viele"} ${s} ${m ? a[3] : `hat ${a[3]}`}?`; return { satz, zeigt: satz }; });
}
/** Der Satz des Büros → { satz } (der Leser, der ihn kann), { kopf, frage, chips } (Rückfrage) oder null. */
export function offenSatz(roh, { welt = null, jetzt = new Date(), karte = null } = {}) {
  const s = txt(roh), q = s.replace(/[?.!\s]+$/u, ""), frage = /\?\s*$/u.test(s); if (!q || q.length > 120 || /:\s/u.test(q)) return null; let m;
  if (/^(?:wem|wer|welche[mr]?)(?!\p{L}).*(?:zu\s+viel|zuviel)\s.*(?:gezahlt|bezahlt|überwiesen|ausgezahlt|geld\s+(?:bekommen|gekriegt)|lohn\s+(?:bekommen|gekriegt))$/iu.test(q)) return { satz: "⇢lohn-f13 ueberzahlt" };
  if (/^(?:zeig\p{L}*\s+(?:mir\s+)?)?(?:die\s+)?(?:entwicklung|verlauf|trend)\s+(?:der|von|bei\s+den)\s+(?:geleisteten\s+)?überstunden(?!\p{L})/iu.test(q) && !personenImSatz(q, maVon(welt)).personen.length) return { satz: `⇢lohn-f8 ${q}` };   // bekam den Umsatz je Monat
  if ((m = /^wer\s+hat\s+(?:zuletzt\s+)?(?:den|die|das|unsere?n?)\s+(.{3,40}?)\s+(?:wieder\s+)?(?:zurückgebracht|zurückgegeben|zurück\s+gebracht|abgegeben)$/iu.exec(q)) && !personenImSatz(m[1], maVon(welt)).personen.length && !/schlüssel|auto|bus|kombi|wagen|beleg|zettel|nachweis|stunden/iu.test(m[1])) return { satz: `⇢mat-f12 zurueck ${m[1]}` };
  if (/^(?:welche[srn]?|wo\s+ist\s+das)\s.*(?:haus|unterkunft|unterkünfte|pension|wohnung|häuser)(?!\p{L}).*(?:vollsten?|am\s+meisten\s+belegt|leersten?|am\s+wenigsten\s+belegt)$/iu.test(q)) return { satz: `⇢unt-f19 auslastung ${/leerst|wenigst/iu.test(q) ? "leerste" : "vollste"}` };
  if (frage && HEIM.test(q) && /^(?:kann|können|könnte|darf|dürfen|soll|sollen)\s/iu.test(q)) {   // was die App weiß, ist, wer heute wo arbeitet ; ob früher Schluss ist, entscheidet der Mensch
    const iso = berlinTag(jetzt), O = orteIm(welt).map((o) => [o, (teamAmTag(welt, o, iso) || []).length]).filter(([, n]) => n); if (!O.length) return { kopf: "Heute ist niemand eingeplant.", chips: [{ text: "Wer arbeitet morgen?", frage: "Wer arbeitet morgen?" }] };
    return { kopf: `Das entscheidest du. Heute ${O.length === 1 ? "arbeitet" : "arbeiten"} ${O.slice(0, 4).map(([o, n]) => `${n} ${n === 1 ? "Person" : "Personen"} in ${o}`).join(", ")}${O.length > 4 ? ` und auf ${O.length - 4} weiteren Baustellen` : ""}.`, frage: "Wem soll ich Bescheid geben, dass Feierabend ist?", chips: O.slice(0, 5).map(([o]) => ({ text: o, frage: `Sag allen in ${o} Bescheid: Ihr habt für heute Feierabend` })) };
  }
  if ((m = new RegExp(`^(?:bitte\\s+)?(?:tausch|wechsel|wechsle)\\p{L}*\\s+(?:(?:am|von|für)\\s+)?(?:(${TAGWORT})\\s+)?(?:die|den)\\s+fahrer(?:\\s+(?:am|von|vom|für)\\s+(${TAGWORT}))?(?:\\s+(?:bitte|aus|um))?$`, "iu").exec(q)) && personenImSatz(q, maVon(welt)).personen.length === 0) {
    const wort = m[1] || m[2], iso = wort ? tagLesen(wort, jetzt) : null, am = iso ? ` am ${anzeigeTag(iso)}` : ""; return { kopf: "Wer soll fahren?", frage: `Nenn mir die Person. Zum Beispiel: Mach ${txt((maVon(welt).find((p) => p && p.name) || {}).name) || "Max Muster"}${am} zum Fahrer`, chips: [{ text: `Wer fährt${iso ? ` am ${anzeigeTag(iso).slice(0, 6)}` : " heute"}?`, frage: `Wer fährt${am || " heute"}?` }] };
  }
  if ((m = /^(?:bitte\s+)?(?:genehmig|bewillig)\p{L}*\s+(.{2,40}?)\s+(?:die|den|seine?n?|ihre?n?)?\s*(\d{1,5}(?:[.,]\d{1,2})?)\s*(?:€|euro)$/iu.exec(q))) { const P = personenImSatz(m[1], maVon(welt)); if (P.personen.length === 1 && !/vorschuss|beleg|auslag|spesen|tank/iu.test(q)) {
    const n = P.personen[0].name, W = [["Vorschuss", `Genehmige den Vorschuss von ${n} über ${m[2]} Euro`], ["Tankbeleg", `Genehmige den Tankbeleg von ${n} über ${m[2]} Euro`]].filter(([, x]) => { try { return !karte || !!karte(x); } catch { return false; } }); return W.length === 1 ? { satz: W[0][1] } : W.length ? { kopf: "Was soll ich genehmigen?", frage: `${m[2]} Euro für ${n}:`, chips: W.map(([text, x]) => ({ text, frage: x })) } : null; } }
  return null;
}
