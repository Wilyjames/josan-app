// S5 · 25.12.2026, Auftrag des Chefs : ANTWORTET WILY RICHTIG ? Je Frage des Katalogs zehn Arten zu fragen (redeweisen1225/fragen/<Gruppe>.tsv : id, Art, Satz, was in der Antwort stehen muss). Schreiber ohne Blick in den Code haben die Lösung aus dem Firmenblatt gerechnet. Alles erfunden.
// Auf Ruf : WILY_FRAGEN=an [NUR=plan] [LESER=an] BERICHT=<Datei> npx vitest run src/__tests__/wily-1224/fragen-werte-1225.test.js
// laedt : richtige Frage, der Schirm holt den Wert erst. Eine Schicht von 8 Stunden zählt die App ohne Pause mit 7,5.
// richtig : der Wert steht in der Antwort. thema : die richtige Frage, aber der Wert fehlt. gefragt : sie steht als Knopf da. karte : ein Auftrag statt einer Antwort. andere : eine andere Antwort. recht · nichts.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { it, describe, expect, beforeAll, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import { lies, laden, fragenFirmaSetzen, KARTE } from "./_lies1225.js"; import { LEUTE } from "./_firmaFragen1225.js"; import { gleich } from "../../lib/assistent/trainiert/leser1225.js"; import katalog from "../../lib/assistent/wissen/fragen/katalog-wily-1224.json";
const AN = process.env.WILY_FRAGEN === "an", K = { ...KARTE, "josan:wissen_voll_1213": "an", ...(process.env.LESER === "an" ? { "josan:wily_trainiert_1225": "an" } : {}) }, D = process.env.SAETZE || path.join(path.dirname(fileURLToPath(import.meta.url)), "redeweisen1225/fragen");
beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); if (AN) { fragenFirmaSetzen(); await laden(); } }, 60000); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });
export const lesen = () => fs.readdirSync(D).filter((f) => f.endsWith(".tsv") && (!process.env.NUR || process.env.NUR.split(",").includes(f.slice(0, -4)))).sort().map((f) => [f.slice(0, -4), fs.readFileSync(path.join(D, f), "utf8").split("\n").filter(Boolean).map((z) => { const [id, art, satz, soll] = z.split("\t"); return { id, art, satz, soll }; })]);
const LIEB = ["chefin", "einsatzleiter", "verwaltung", "lohn", "fuhrpark", "kraftstoff", "material", "unterkunft", "fahrgemeinschaft", "lnb", "projektmanager", "qm", "teamleiter", "master"], JE = new Map(katalog.themen.map((t) => [t.id, t.profile]));
export const werFragt = (id) => (id.startsWith("ma-") ? "mitarbeiter" : LIEB.find((p) => (JE.get(id) || []).includes(p)) || "chefin");
const klein = (s) => String(s).toLowerCase().replace(/ /gu, " ").replace(/[–—]/gu, "-"), re = (s) => s.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"), MON = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"];
const ZW = { 0: "kein|keine|keinen|niemand|null|noch nie", 1: "ein|eine|einen|einem|einer|eins", 2: "zwei|beide", 3: "drei", 4: "vier", 5: "fünf", 6: "sechs", 7: "sieben", 8: "acht", 9: "neun", 10: "zehn" };
const LEER = /\b(?:kein(?:e[nrms]?)?|niemand(?:em|en)?|nichts|nie|leer|alle[sr]?\b.*\b(?:bestätigt|da|vollständig)|noch nicht|0)\b|nicht (?:eingeplant|geplant)|alle geplanten|jeder tag|alles (?:da|erledigt|gut)/iu, UNBEKANNT = /(?:kennt|führt|zeigt|weiß|sieht|hat) (?:die app|wily|dein profil)[^.·]* nicht|(?:kenne|sehe|weiß|habe|finde) ich[^.·]* nicht|die app nicht|welche[rsn]? \p{L}+ meinst du|nicht in (?:deiner|der) app|nicht (?:eingetragen|bekannt|erfasst|geführt|gespeichert|hinterlegt|in der app|gefunden|zugeordnet|gelesen)|unbekannt|kein(?:e[nrm]?)? (?:angabe|eintrag|daten|preis|termin|betrag|nummer)|weiß ich nicht|führt die app nicht|steht (?:nirgends|nicht)|fehlt/iu;
/** Dasselbe Ding, wie es die App schreibt. */
const AUCH = [[/^sipo$/iu, /\b(?:100 si|sipo)\b/iu], [/^sakra$/iu, /\b(?:150 sa|sakra)\b/iu], [/^bü?p$/iu, /büp/iu], [/^nt-1$/iu, /nt-1|mehr stunden/iu], [/^nt-2$/iu, /nt-2|mehr material/iu], [/^nt-3$/iu, /nt-3|neuer zeitraum/iu], [/^nt-4$/iu, /nt-4/iu], [/^baustellenende$/iu, /baustelle\S* ende|ende der baustelle|baustellenende|abschluss/iu], [/^neuer_auftrag$/iu, /neuer auftrag|auftrag/iu], [/^enno sandmark$/iu, /\b(?:du|dich|dir|dein\p{L}*)\b/iu]];
const zahlen = (t) => [...t.matchAll(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/gu)].map((m) => Number(m[0].replace(/\.(?=\d{3})/gu, "").replace(",", ".")));
/** Was in der Antwort fehlt. */
export function fehltWas(soll, roh) {
  const t = klein(roh), weg = []; for (const teil of String(soll || "-").split(/;\s*/u).filter((x) => x.includes("="))) {
    const [k, ...r] = teil.split("="), key = k.trim(), v = r.join("=").trim(), je = v.split(/,\s+/u), ohneDatum = t.replace(/\d{1,2}\.\d{1,2}\.(?:\d{4})?/gu, " ").replace(/\d{1,2}:\d{2}/gu, " ");
    const name = (n) => { const m = LEUTE.find((x) => x.name === n); return m ? [n, n.split(" ")[0], n.split(" ").at(-1)].some((x) => new RegExp(`(?<![\\p{L}])${re(klein(x))}(?![\\p{L}])`, "u").test(t)) : t.includes(klein(n)) || t.includes(klein(n).replace(/^(?:rechnung|leistungsnachweis|haus)\s+/u, "")) || AUCH.some(([a, b]) => a.test(n) && b.test(t)); };
    if (key === "wer" || key === "ort" || key === "ding" || key === "text") { for (const n of je) if (!name(n)) weg.push(`${key} ${n}`); }
    else if (key === "zahl" || key === "betrag") { for (const n of je) { const z = Number(n.replace(/[^\d.,-]/gu, "").replace(",", ".")); if (!Number.isFinite(z)) { if (!t.includes(klein(n))) weg.push(`${key} ${n}`); continue; } const nah = key === "betrag" && Math.abs(z) >= 100 ? 0.51 : 0.051; if (!zahlen(ohneDatum).some((x) => Math.abs(x - Math.abs(z)) < nah || (z >= 8 && z % 8 === 0 && Math.abs(x - (z / 8) * 7.5) < 0.051) || (/prozent|%/u.test(ohneDatum) && Math.abs(x - z) < 0.51)) && !(ZW[z] && new RegExp(`(?<![\\p{L}])(?:${ZW[z]})(?![\\p{L}])`, "u").test(t))) weg.push(`${key} ${n}`); } }
    else if (key === "tag") { for (const n of je) { const m = /^(\d{2})\.(\d{2})(?:\.(\d{4}))?$/u.exec(n); if (m ? !new RegExp(`(?<!\\d)0?${+m[1]}\\.\\s?(?:0?${+m[2]}\\.|${MON[m[2] - 1]})`, "u").test(t) && !(n.startsWith("16.12") && /heute/u.test(t)) && !(n.startsWith("17.12") && /morgen/u.test(t)) && !(n.startsWith("15.12") && /gestern/u.test(t)) : !t.includes(klein(n))) weg.push(`tag ${n}`); } }
    else if (key === "zeit") { for (const n of je) if (![n, n.replace(/^0/u, ""), `${String((+n.slice(0, 2) + 1) % 24).padStart(2, "0")}${n.slice(2)}`].some((x) => t.includes(x))) weg.push(`zeit ${n}`); }
    else if (key === "ja") { const nein = /(?:^|· )nein\b|\bnicht\b|\bkein|\bnoch offen|abgelaufen|fehlt|überfällig|ausgetragen|abgelehnt|erst (?:ab|am)|niemand|\b0\b/iu.test(t); if (v === "ja" ? /(?:^|· )nein\b/u.test(t) : !nein) weg.push(`${v === "ja" ? "Ja" : "Nein"}`); }
    else if (key === "leer") { if (!LEER.test(t)) weg.push("nichts gefunden"); }
    else if (key === "fehlt") { if (!UNBEKANNT.test(t) && !LEER.test(t)) weg.push("sagt nicht, dass es fehlt"); }
  } return weg;
}
/** `nicht=` : die Person steht im ersten Satz als Treffer da. */
const zuviel = (soll, kopf) => { const m = /nicht=([^;]+)/u.exec(soll || ""); return m ? m[1].split(/,\s+/u).map((x) => x.trim()).filter((n) => klein(kopf).includes(klein(n))) : []; };
export function pruefe(z) {
  const p = werFragt(z.id), ok = (r) => !!r && (r.ziel === z.id || gleich(r.ziel, z.id) || gleich(z.id, r.ziel)); let r; try { r = lies(z.satz, p); } catch (e) { return { stand: "panne", tut: e.message, p }; }
  const voll = r.voll || "", hat = z.soll !== "-" && voll ? fehltWas(z.soll, voll) : null, mehr = zuviel(z.soll, r.text || voll), tut = `${r.ziel}: ${voll.slice(0, 260) || r.text || ""}`;
  if (r.art === "karte" || r.art === "zwei") return { stand: "karte", tut: `${r.ziel}: ${r.text}`, p }; if (hat && !hat.length && !mehr.length) return { stand: "richtig", thema: ok(r), tut, p }; if (z.soll === "-" && ok(r)) return { stand: "richtig", thema: true, tut, p };
  if (ok(r) && /wird gelesen/u.test(voll)) return { stand: "laedt", tut, p };   // die richtige Frage ; den Wert holt der Schirm aus der Bank
  if (ok(r) && r.art !== "refus") return { stand: "thema", weg: [...(hat || []), ...mehr.map((n) => `zu viel ${n}`)].join(", "), tut, p };
  if ((r.knoepfe || []).some((k) => { try { const q = lies(k, p); return z.soll !== "-" && q.voll ? !fehltWas(z.soll, q.voll).length : ok(q); } catch { return false; } })) return { stand: "gefragt", tut, p };
  return { stand: r.art === "refus" ? (/recht/u.test(r.text) ? "recht" : "nichts") : ["nichts", "?"].includes(r.ziel) ? "nichts" : "andere", weg: (hat || []).join(", "), tut, p };
}
describe.runIf(AN)("je Frage zehn Arten", () => {
  it.each(lesen())("%s", (gruppe, l) => {
    const je = new Map(), zahl = {}; for (const z of l) { const p = { ...z, ...pruefe(z) }; je.set(z.id, [...(je.get(z.id) || []), p]); zahl[p.stand] = (zahl[p.stand] || 0) + 1; } const alle = [...je.values()].flat(), t = (s) => String(s || "").replace(/\|/gu, "/").replace(/\n/gu, " "), falsch = alle.filter((p) => p.stand !== "richtig");
    if (process.env.BERICHT) fs.appendFileSync(process.env.BERICHT, `## ${gruppe}: ${zahl.richtig || 0} von ${l.length} (${Object.entries(zahl).map(([a, b]) => `${a} ${b}`).join(", ")})\n\n| Frage | richtig / gefragt |\n|---|---|\n${[...je].map(([id, a]) => [id, a.filter((p) => p.stand === "richtig").length, a.length]).sort((a, b) => a[1] - b[1]).map(([id, a, b]) => `| ${id} | ${a} / ${b} |`).join("\n")}\n\n| Frage | Art | Satz | muss dastehen | Stand | fehlt | was Wily sagt | Profil |\n|---|---|---|---|---|---|---|---|\n${falsch.map((p) => `| ${p.id} | ${p.art} | ${t(p.satz)} | ${t(p.soll)} | ${p.stand} | ${t(p.weg)} | ${t(p.tut)} | ${p.p} |`).join("\n")}\n\n`);
    expect(falsch.length).toBe(0);
  }, 1200000);
});
it("der Prüfer selbst : ein Wert zählt nur, wenn er dasteht", () => {
  expect(fehltWas("wer=Enno Sandmark; zahl=3", "Enno hat drei Schichten.")).toEqual([]); expect(fehltWas("wer=Enno Sandmark, Alba Testmann", "Nur Enno.")).toEqual(["wer Alba Testmann"]);
  expect(fehltWas("betrag=1900", "Brutto 1.900,00 €")).toEqual([]); expect(fehltWas("zahl=16", "am 16.12.2026")).toEqual(["zahl 16"]); expect(fehltWas("tag=17.12.2026", "Morgen, ab 06:00")).toEqual([]); expect(fehltWas("leer=ja", "Keine offenen Posten.")).toEqual([]);
});
