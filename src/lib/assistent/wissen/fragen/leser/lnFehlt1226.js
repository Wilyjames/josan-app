// Z2, 26.12.2026 (FEHLT-1225) — DREI FRAGEN ZUM LEISTUNGSNACHWEIS, die niemand kannte : was für eine Person draufsteht (Funktion, Zeiten, Pause, Stunden), wo die Pause fehlt, die letzte LN-Nummer.
// Der Nachweis entsteht aus dem Plan, darum stehen hier die Werte des Plans ; was jemand von Hand auf das Blatt schreibt, liest die App nicht. genau1225.js legt sie vor den Leser ; Recht und Quellen bleiben seine. PUR.
import { satz, zahlWort, zeitraum, wochenIn, inZeit, schichtenIn, datum, tagWort, txt, liste, stunden, istOrt, uhr } from "../werkzeug.js"; import { gleicherName, parseHM } from "../../../../format.js"; import { isoWeek } from "../../../../dates.js"; import { tage } from "./ln.js"; import { karten, verborgen } from "./wirtschaft.js"; import { euro } from "../werkzeug.js"; import { woher } from "./lnWoher1226.js";

const LNZ = { view: "ln" }, PLAN = { view: "plan" }, HAND = "Das sind die Werte aus dem Plan, daraus entsteht der Leistungsnachweis. Was jemand von Hand auf das Blatt schreibt, liest die App nicht.";
const spanneMin = (e) => { const a = parseHM(e.von || ""), b = parseHM(e.bis || ""); return a == null || b == null ? null : b - a + (b <= a ? 1440 : 0); }, pauseMin = (e) => { const s = spanneMin(e); return s == null || !(+e.net > 0) ? null : Math.max(0, s - +e.net); };
const eine = (e) => [txt(e.funktion) || "ohne Funktion", uhr(e), pauseMin(e) == null ? "" : pauseMin(e) ? `Pause ${pauseMin(e)} Min.` : "keine Pause", +e.net > 0 ? stunden(+e.net) : "ohne Stunden"].filter(Boolean).join(", ");

function drauf(x) {
  const P = x.f.person, z = zeitraum(x.f, "tag"); if (!P) return satz("Von wem soll ich den Leistungsnachweis lesen? Nenn mir den Namen und den Tag.", [], { ziel: LNZ }); const l = schichtenIn(x, z).filter((e) => gleicherName(e.name, P) && (!x.f.baustelle || istOrt(x, txt(e.baustelle)))).sort((a, b) => a.iso.localeCompare(b.iso));
  if (!l.length) return satz(`${P}, ${z.wort}: Es steht keine Schicht im Plan, darum gibt es dafür keinen Leistungsnachweis.`, [], { ziel: PLAN });
  return satz(l.length === 1 ? `${P}, ${tagWort(l[0].iso)}, ${txt(l[0].baustelle)}: ${eine(l[0])}.` : `${P}, ${z.wort}: ${zahlWort(l.length, "Schicht", "Schichten")}, zusammen ${stunden(l.reduce((s, e) => s + (+e.net || 0), 0))}.`, l.length === 1 ? [] : l.map((e) => ({ text: `${tagWort(e.iso)}, ${txt(e.baustelle)}: ${eine(e)}`, ziel: PLAN })), { ziel: LNZ, max: 20, grenze: HAND });
}
/** Mehr als sechs Stunden ohne Pause : ab da braucht es eine (ArbZG § 4) ; eine kürzere Schicht ohne Pause ist in Ordnung. */
function pausen(x) {
  const z = zeitraum(x.f, "woche"), alle = schichtenIn(x, z).filter((e) => !x.f.baustelle || istOrt(x, txt(e.baustelle))), ohne = alle.filter((e) => pauseMin(e) != null && spanneMin(e) > 360 && !pauseMin(e)), leer = alle.filter((e) => pauseMin(e) == null).length, wo = x.f.baustelle ? `${x.f.baustelle}, ${z.wort}` : z.wort;
  const grenze = [leer ? `${zahlWort(leer, "Schicht hat", "Schichten haben")} keine Uhrzeit, dort lässt sich die Pause nicht sehen.` : "", HAND].filter(Boolean).join(" "); if (!alle.length) return satz(`${wo}: Es steht keine Schicht im Plan.`, [], { ziel: PLAN });
  return satz(ohne.length ? `${wo}: Bei ${zahlWort(ohne.length, "Schicht", "Schichten")} über sechs Stunden fehlt die Pause.` : `${wo}: Bei keiner Schicht über sechs Stunden fehlt die Pause.`, ohne.map((e) => ({ text: `${txt(e.name)}, ${tagWort(e.iso)}, ${txt(e.baustelle)}: ${uhr(e)}`, ziel: PLAN })), { ziel: LNZ, max: 20, grenze });
}
function nummer(x) {
  const K = txt(x.f.kunde) || (/(?:^|\s)(infrago|fwd|fsg)(?!\p{L})/iu.exec(txt(x.f.text)) || [])[1] || "", orte = K ? new Set(schichtenIn(x, { von: "0000", bis: "9999" }, { alle: true }).filter((e) => txt(e.kunde).toLowerCase() === K.toLowerCase()).map((e) => txt(e.baustelle).toLowerCase())) : null, wo = x.f.baustelle || K;
  const l = liste(x.q.lnMagazin.dokumente).filter((d) => txt(d.lnNummer) && (!x.f.baustelle || istOrt(x, txt(d.baustelle))) && (!orte || orte.has(txt(d.baustelle).toLowerCase()) || txt(d.kunde).toLowerCase() === K.toLowerCase())).sort((a, b) => txt((b.zeitraum || {}).von).localeCompare(txt((a.zeitraum || {}).von)) || txt(b.lnNummer).localeCompare(txt(a.lnNummer), "de", { numeric: true }));
  const zeile = (d) => `${txt(d.lnNummer)}${txt(d.baustelle) ? `, ${txt(d.baustelle)}` : ""}${datum((d.zeitraum || {}).von) ? `, ab ${datum(d.zeitraum.von)}` : ""}`; if (!l.length) return satz(`${wo ? `${wo}: ` : ""}Noch kein Leistungsnachweis hat eine Nummer.`, [], { ziel: LNZ, grenze: "Eine Nummer bekommt der Nachweis, wenn das Büro ihn vorbereitet." });
  return satz(`${wo ? `${wo}: ` : ""}Der letzte Leistungsnachweis hat die Nummer ${zeile(l[0])}.`, l.slice(1).map((d) => ({ text: zeile(d), ziel: LNZ })), { ziel: LNZ, max: 6 });
}
/** « Welche Wochen sind bei den Nachweisen noch offen », « Welche fehlen im Dezember » : Woche für Woche, nur was fehlt oder abgelehnt ist (nicht, was noch kommt). */
function wochen(x) {
  const z = x.f.zeit.genannt ? zeitraum(x.f) : null, l = tage(x, z ? wochenIn(x, z) : x.weeks).filter((e) => e.needsLn && e.lnStand === "fehlt" && (!z || inZeit(e.iso, z)) && (!x.f.baustelle || istOrt(x, txt(e.title))) && (!x.f.kunde || txt(e.kunde).toLowerCase() === x.f.kunde.toLowerCase())), wo = `${z ? z.wort : "Im geladenen Plan"}${x.f.baustelle || x.f.kunde ? `, ${x.f.baustelle || x.f.kunde}` : ""}`, je = new Map();
  for (const e of [...l].sort((a, b) => a.iso.localeCompare(b.iso))) { const k = isoWeek(new Date(`${e.iso}T12:00:00`)); je.set(k, [...(je.get(k) || []), e]); } if (!l.length) return satz(`${wo}: Es fehlt kein Leistungsnachweis.`, [], { ziel: LNZ });
  return satz(`${wo}: ${zahlWort(l.length, "Leistungsnachweis fehlt", "Leistungsnachweise fehlen")}, in ${zahlWort(je.size, "Woche", "Wochen")}.`, [...je].map(([k, a]) => ({ text: `KW ${k}: ${a.length}, ${[...new Set(a.map((e) => txt(e.title)))].join(", ")}`, ziel: LNZ })), { ziel: LNZ, max: 12, grenze: "Gezählt ist je Tag, bis heute. Abgelehnte ohne Ersatz zählen mit." });
}
/** « Von welcher Baustelle fehlen die meisten Nachweise » : je Baustelle gezählt, die meisten zuerst. */
function orte(x) {
  const z = x.f.zeit.genannt ? zeitraum(x.f) : null, wo = z ? z.wort : "Im geladenen Plan", je = new Map(); for (const e of tage(x, z ? wochenIn(x, z) : x.weeks)) if (e.needsLn && e.lnStand === "fehlt" && (!z || inZeit(e.iso, z))) je.set(txt(e.title), (je.get(txt(e.title)) || 0) + 1);
  const l = [...je].sort((a, b) => b[1] - a[1]), n = (k) => zahlWort(k, "Leistungsnachweis", "Leistungsnachweise"); if (!l.length) return satz(`${wo}: Es fehlt kein Leistungsnachweis.`, [], { ziel: LNZ }); const G = l.filter(([, k]) => k === l[0][1]).map(([t]) => t);
  return satz(`Am meisten fehlt bei ${G.slice(0, 3).join(" und ")}: ${G.length > 1 ? "je " : ""}${n(l[0][1])}${z ? `, ${z.wort}` : ""}.`, l.map(([t, k]) => ({ text: `${t}: ${k}`, ziel: LNZ })), { ziel: LNZ, max: 12, grenze: `Gezählt ist ${z ? "" : "der geladene Plan, "}je Tag, bis heute.` });
}
/** « Welchen Anteil am Umsatz hat … » : die Zahlen des Schirms Rentabilität, geteilt durch ihre Summe. */
function anteil(x, L) {
  const zu = verborgen(x, "Umsatz"); if (zu) return zu; const { alle, meine } = karten(x), G = (x.q.wirtschaftBild.gesamt || {}).erloes; if (!(G > 0)) return L.leser(x);
  const p = (n) => `${String(Math.round((n / G) * 1000) / 10).replace(".", ",")} %`, wert = (k) => (k.erloes && k.erloes.betrag > 0 ? k.erloes.betrag : 0), l = alle.filter(wert).sort((a, b) => wert(b) - wert(a)), wer = x.f.baustelle || x.f.kunde, s = meine.reduce((n, k) => n + wert(k), 0), jahre = x.q.wirtschaftBild.jahre.join(", ");
  return satz(wer && !s ? `${wer}: noch kein Umsatz, also auch kein Anteil.` : wer ? `${wer}: ${p(s)} vom Umsatz, ${euro(s)} von ${euro(G)}.` : `${l[0].titel} hat den größten Anteil am Umsatz: ${p(wert(l[0]))}.`, l.map((k) => ({ text: `${k.titel}: ${p(wert(k))}, ${euro(wert(k))}`, ziel: { view: "rentab" } })), { ziel: { view: "rentab" }, max: 12, ...(jahre ? { grenze: `Gerechnet über ${jahre}.` } : {}) });
}
/** « Wie viel Geld haben wir noch nicht in Rechnung gestellt » : was offen ist, zeigt der Leser ; einen Betrag gibt es erst mit der Rechnung, das sagt die Antwort. */
const betrag = (x, L) => { const a = L.leser(x); return a && a.kopf && a.gemessen !== false ? { ...a, grenze: `Den Betrag kennt die App erst, wenn die Rechnung geschrieben ist. ${a.grenze || ""}`.trim() } : a; };
export const LN_FEHLT = [["ln-f4", { drauf, pausen, nummer }], ["ln-f1", { wochen, orte, woher }], ["wi-f8", { anteil }], ["wi-f11", { betrag }]];
