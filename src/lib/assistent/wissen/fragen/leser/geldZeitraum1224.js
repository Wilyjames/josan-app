// Z2, 24.12.2026 (COORD) — wi-f34 : Kosten, Umsatz und Gewinn einer Woche oder eines Monats, und warum es mehr oder weniger ist. Die Zahlen sind die der Statistik (statistik/zeitraumLesen1224.js, gleiche Rechnung wie « Rentabilität je Baustelle »).
// Arbeitskosten : nur die Summe der Firma, wie auf dem Schirm ; bei ein oder zwei Personen steht sie nicht einzeln. Nicht gemessen ist nie eine Null. PUR.
import { satz, txt, liste, euro, monatWort, spanne } from "../werkzeug.js"; import { verborgen } from "./wirtschaft.js"; import { geldZeit, zeitenVon } from "../geldZeit1224.js";
import { berlinTagPlus } from "../../../../dates.js"; import { isoWeek } from "../../../../dates.js"; import { prozent as prozentWort } from "../../../../format.js";

const RENTAB = { view: "rentab" }, rund = (x) => Math.round((+x || 0) * 100) / 100, gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase();
const wort = (p) => (p.art === "monat" ? monatWort(p.anker.slice(0, 7)) : `KW ${isoWeek(new Date(`${p.anker}T12:00:00`))} (${spanne(p.anker, berlinTagPlus(p.anker, 6))})`), kurz = (p) => (p.art === "monat" ? monatWort(p.anker.slice(0, 7)) : `KW ${isoWeek(new Date(`${p.anker}T12:00:00`))}`), im = (p) => `${p.art === "monat" ? "im" : "in"} ${kurz(p)}`;
const ende = (p) => (p.art === "monat" ? `${p.anker.slice(0, 7)}-31` : berlinTagPlus(p.anker, 6));
const NAME = { gewinn: "Gewinn", kosten: "Kosten", umsatz: "Umsatz" };
const plusMinus = (x) => (x < 0 ? `${euro(-x)} Minus` : `${euro(x)} Gewinn`);
/** Was dem Ergebnis fehlt oder nur gerechnet ist, in einem Satz je Sache. */
const hinweise = (x, P, D) => [
  ...P.filter((p, i) => D[i].ohneLohn).map((p) => `${kurz(p)}: Die Arbeitskosten sind noch nicht gerechnet, deshalb gibt es keinen Gewinn.`),
  ...(D.some((d) => d.anteilig) ? ["Die Arbeitskosten der Woche sind nach Stunden aus dem Monat gerechnet."] : []),
  ...P.filter((p) => ende(p) > x.heute).map((p) => `${kurz(p)} ist noch nicht vorbei, die geplanten Schichten zählen mit.`),
  ...(liste(D.flatMap((d) => liste(d.fehlt))).length ? [`Nicht gelesen: ${[...new Set(D.flatMap((d) => liste(d.fehlt)))].join(", ")}. Die Zahl kann deshalb zu gut sein.`] : [])];
const wertVon = (d, was) => (was === "gewinn" ? d.gewinn : was === "umsatz" ? d.erloes : d.kosten);
const kostenWort = (d) => (d.ohneLohn ? "Kosten ohne Arbeitskosten" : "Kosten");

function einer(x, g, d, ort) {
  const w = wertVon(d, g.was), vor = `${ort ? `${ort}, ` : ""}${wort(g.neu)}`;
  const kopf = !d.erloes && !d.kosten ? `${vor}: Es sind weder Kosten noch Umsatz eingetragen.` : g.was === "kosten" ? `${vor}: ${euro(d.kosten)} ${kostenWort(d)}.` : g.was === "umsatz" ? `${vor}: ${d.erloes ? `${euro(d.erloes)} Umsatz` : "noch kein Umsatz"}.` : w == null ? `${vor}: Der Gewinn ist nicht gemessen.` : !d.erloes ? `${vor}: ${euro(d.kosten)} Minus. Es stehen ${euro(d.kosten)} Kosten da, aber noch kein Umsatz.` : `${vor}: ${g.verlust && w >= 0 ? "Kein Verlust, sondern " : ""}${plusMinus(w)}${d.marge != null ? `, ${prozentWort(d.marge)} vom Umsatz` : ""}.`;
  const posten = liste(d.posten).map((p) => ({ text: `${p.label}: ${euro(p.betrag)}`, ziel: RENTAB }));
  const summen = [...(g.was !== "umsatz" ? [{ text: `Umsatz: ${d.erloes ? euro(d.erloes) : "noch keiner"}`, ziel: RENTAB }] : []), ...(g.was !== "kosten" ? [{ text: `${kostenWort(d)}: ${euro(d.kosten)}`, ziel: RENTAB }] : []), ...(g.was !== "gewinn" && d.gewinn != null && d.erloes ? [{ text: `Ergebnis: ${plusMinus(d.gewinn)}`, ziel: RENTAB }] : [])];
  return satz(kopf, !d.erloes && !d.kosten ? [] : g.was === "kosten" ? [...posten, ...summen] : [...summen, ...posten], { ziel: RENTAB, max: 14, grenze: hinweise(x, [g.neu], [d]).join(" ") });
}

function jeBaustelle(x, g, d) {
  const da = liste(d.zeilen).filter((z) => z.gewinn != null && z.erloes > 0), minus = da.filter((z) => z.gewinn < 0).sort((a, b) => a.gewinn - b.gewinn), ohne = liste(d.zeilen).filter((z) => !(z.erloes > 0) && z.kosten > 0), grenze = hinweise(x, [g.neu], [d]).join(" ");
  const offen = ohne.sort((a, b) => b.kosten - a.kosten).map((z) => ({ text: `${z.baustelle}: ${euro(z.kosten)} Kosten, noch kein Umsatz zugeordnet`, ziel: RENTAB }));
  return satz(minus.length ? `${wort(g.neu)}: ${minus.length === 1 ? `${minus[0].baustelle} verliert ${euro(-minus[0].gewinn)}` : `${minus.length} Baustellen verlieren Geld, am meisten ${minus[0].baustelle} mit ${euro(-minus[0].gewinn)}`}.` : da.length ? `${wort(g.neu)}: Keine Baustelle verliert Geld.` : `${wort(g.neu)}: Für keine Baustelle lässt sich das schon sagen, es fehlt der Umsatz${d.ohneLohn ? " oder die Arbeitskosten" : ""}.`,
    [...minus.map((z) => ({ text: `${z.baustelle}: ${euro(-z.gewinn)} Minus, Umsatz ${euro(z.erloes)}, Kosten ${euro(z.kosten)}`, ziel: RENTAB })), ...offen], { ziel: RENTAB, max: 12, grenze });
}

function vergleich(x, g, n, a, ort) {
  const was = g.was, wn = wertVon(n, was), wa = wertVon(a, was), vor = ort ? `${ort}: ` : "", grenze = hinweise(x, [g.neu, g.alt], [n, a]).join(" ");
  const summen = [["Umsatz", n.erloes, a.erloes, 1], ...(() => { const N = new Map(liste(n.posten).map((p) => [p.label, p.betrag])), A = new Map(liste(a.posten).map((p) => [p.label, p.betrag])); return N.size || A.size ? [...new Set([...N.keys(), ...A.keys()])].map((k) => [k, N.get(k) || 0, A.get(k) || 0, -1]) : [["Kosten", n.kosten, a.kosten, -1]]; })()];
  const alle = summen.map(([label, neu, alt, vz]) => ({ label, neu, alt, d: rund(neu - alt), vz })).filter((p) => p.d && (was === "gewinn" || (was === "umsatz") === (p.label === "Umsatz"))).sort((p, q) => Math.abs(q.d) - Math.abs(p.d));
  const mehr = (d) => (d > 0 ? `${euro(d)} mehr` : `${euro(-d)} weniger`), zeilen = alle.map((p) => ({ text: `${p.label}: ${mehr(p.d)}, ${euro(p.neu)} statt ${euro(p.alt)}`, ziel: RENTAB }));
  if (wn == null || wa == null) return satz(`${vor}${NAME[was]} ${im(g.neu)} und ${im(g.alt)}: Der Vergleich geht noch nicht, die Arbeitskosten fehlen.`, zeilen, { ziel: RENTAB, max: 12, grenze });
  const d = rund(wn - wa); if (!d) return satz(`${vor}${NAME[was]} ${im(g.neu)}: gleich viel wie ${im(g.alt)}, ${euro(wn)}.`, zeilen, { ziel: RENTAB, max: 12, grenze });
  // Der Grund : was das Ergebnis in dieselbe Richtung zieht
  const grund = alle.filter((p) => (was === "gewinn" ? p.d * p.vz : p.d) * d > 0)[0], A = new Map(liste(a.zeilen).map((z) => [z.baustelle, z])), N = new Map(liste(n.zeilen).map((z) => [z.baustelle, z])), feld = was === "umsatz" ? "erloes" : was;
  const orte = ort ? [] : [...new Set([...A.keys(), ...N.keys()])].map((b) => ({ b, d: rund(((N.get(b) || {})[feld] || 0) - ((A.get(b) || {})[feld] || 0)) })).filter((o) => o.d * d > 0).sort((p, q) => Math.abs(q.d) - Math.abs(p.d)).slice(0, 3);
  const minus = was === "gewinn" && wn < 0 && wa < 0, grundWort = grund && (grund.label === "Umsatz" ? `${grund.d > 0 ? "mehr" : "weniger"} Umsatz` : `${grund.d > 0 ? "mehr" : "weniger"} für ${grund.label}`);
  const mehrzahl = was === "kosten", groesse = was === "gewinn" ? (d < 0 ? "kleiner" : "größer") : d < 0 ? "niedriger" : "höher";
  return satz(`${vor}${mehrzahl ? "Die Kosten sind" : minus ? "Das Minus ist" : `Der ${NAME[was]} ist`} ${im(g.neu)} ${euro(Math.abs(d))} ${minus ? (d < 0 ? "größer" : "kleiner") : groesse} als ${im(g.alt)}: ${euro(minus ? -wn : wn)} statt ${euro(minus ? -wa : wa)}.${grund ? ` Der größte Grund: ${grundWort}.` : ""}`,
    [...zeilen, ...orte.map((o) => ({ text: `${o.b}: ${euro(Math.abs(o.d))} ${o.d < 0 ? "weniger" : "mehr"} ${NAME[was]}`, ziel: RENTAB }))], { ziel: RENTAB, max: 14, grenze });
}

/** Die Arbeitskosten der Firma, oder ein Wert Monat für Monat. Bei ein oder zwei Personen steht die Summe nicht da : sie wäre ihr Verdienst. */
const WERT = { arbeit: "Arbeitskosten", kosten: "Kosten", umsatz: "Umsatz", gewinn: "Gewinn" };
function kurve(x, g, P, D) {
  const arbeit = (d) => { const p = liste(d.posten).find((k) => k.label === "Arbeitskosten"); return d.ohneLohn || !p ? null : p.betrag; }, W = D.map((d) => (g.was === "arbeit" ? arbeit(d) : g.was !== "gewinn" && !d.erloes && !d.kosten ? null : wertVon(d, g.was))), wort1 = WERT[g.was];
  const leer = (d) => (d.ohneLohn && g.was !== "umsatz" ? "noch nicht gerechnet" : d.kosten && g.was === "arbeit" ? "nicht einzeln" : "nichts eingetragen"), verdeckt = g.was === "arbeit" && D.some((d, i) => W[i] == null && !d.ohneLohn && d.kosten > 0), grenze = [...(g.was === "umsatz" ? [] : hinweise(x, P, D)), verdeckt ? "Bei einer oder zwei Personen im Monat steht die Summe der Löhne nicht einzeln da, oder es war keine Arbeit geplant." : "", g.was === "arbeit" ? "Es ist die Summe der ganzen Firma." : ""].filter(Boolean).join(" ");
  if (P.length === 1) { const d = D[0]; return satz(W[0] == null ? `${wort(P[0])}: ${wort1}: ${leer(d)}.` : `${wort(P[0])}: ${euro(W[0])} ${wort1}.`, d.kosten && W[0] != null ? [{ text: `Alle Kosten zusammen: ${euro(d.kosten)}`, ziel: RENTAB }] : [], { ziel: RENTAB, grenze }); }
  const da = W.map((w, i) => ({ w, p: P[i] })).filter((e) => e.w != null), jahr = P[0].key.slice(6, 10); if (!da.length) return satz(`${wort1} ${jahr}: Für keinen Monat gibt es eine Zahl.`, [], { ziel: RENTAB, grenze });
  const hoch = [...da].sort((a, b) => b.w - a.w)[0], summe = rund(da.reduce((s, e) => s + e.w, 0));
  return satz(`${wort1} ${jahr}: ${euro(summe)} zusammen, am höchsten im ${monatWort(hoch.p.anker.slice(0, 7))} mit ${euro(hoch.w)}.`, P.map((p, i) => ({ text: `${monatWort(p.anker.slice(0, 7))}: ${W[i] == null ? leer(D[i]) : euro(W[i])}${ende(p) > x.heute ? " bisher" : ""}`, ziel: RENTAB })), { ziel: RENTAB, max: 12, grenze });
}

/** « Wenn es so weitergeht » : der Durchschnitt der letzten drei ganzen Monate, weitergerechnet. Eine Schätzung, und so steht sie da. */
function hochrechnung(x, g, P, D) {
  const W = D.map((d) => (g.was !== "gewinn" && !d.erloes && !d.kosten ? null : wertVon(d, g.was))), da = W.filter((w) => w != null), name = NAME[g.was], zeilen = P.map((p, i) => ({ text: `${monatWort(p.anker.slice(0, 7))}: ${W[i] == null ? "nichts eingetragen" : euro(W[i])}`, ziel: RENTAB }));
  if (!da.some((w) => w)) return satz(`Eine Hochrechnung geht noch nicht: In den letzten drei Monaten steht kein ${name}.`.replace("kein Kosten", "keine Kosten"), zeilen, { ziel: RENTAB });
  const mitte = rund(da.reduce((s, w) => s + w, 0) / da.length), nr = (k) => Number(k.slice(0, 4)) * 12 + Number(k.slice(5, 7)), n = nr(g.bis) - nr(g.ab) + 1; if (n < 1) return satz(`${monatWort(g.bis)} liegt schon hinter uns. Hochgerechnet wird nur nach vorn.`, zeilen, { ziel: RENTAB });
  return satz(`Wenn es so weitergeht: rund ${euro(rund(mitte * n))} ${name} von ${monatWort(g.ab)} bis ${monatWort(g.bis)}.`, [{ text: `Im Schnitt ${euro(mitte)} im Monat, für ${n} ${n === 1 ? "Monat" : "Monate"}`, ziel: RENTAB }, ...zeilen], { ziel: RENTAB, max: 6, grenze: "Eine Schätzung aus den letzten drei ganzen Monaten. Neue Aufträge und Ausfälle kennt sie nicht." });
}

export const GELD_ZEITRAUM = {
  "wi-f34": {
    titel: "Kosten und Gewinn im Zeitraum", quelle: "Statistik (Rentabilität): Umsatz und alle Kosten, Arbeitskosten eingeschlossen", ansicht: "rentab", braucht: ["statistikZeit"],
    leser(x) {
      const zu = x.q.statistikZeit.verborgen ? verborgen({ ...x, q: { wirtschaftBild: x.q.statistikZeit } }, "Kosten und Gewinn") : null; if (zu) return zu;
      const g = geldZeit(x.f), Z = x.q.statistikZeit.zeiten || {}, roh = zeitenVon(g).map((p) => Z[p.key]); if (roh.some((d) => !d)) return { gemessen: false, kopf: "Kosten und Gewinn: nicht gelesen.", zeilen: [], ziel: RENTAB };
      if (g.bis) return hochrechnung(x, g, zeitenVon(g), roh);
      if (g.was === "arbeit" || g.kurve) return kurve(x, g, zeitenVon(g), roh);
      const ort = txt(x.f.baustelle), D = !ort ? roh : roh.map((d) => { const z = liste(d.zeilen).find((y) => gleich(y.baustelle, ort)); return { ...d, erloes: 0, kosten: 0, gewinn: 0, marge: null, ...(z || {}), posten: [], ohneLohn: d.ohneLohn || !!(z && z.gewinn == null) }; });
      return g.alt ? vergleich(x, g, D[0], D[1], ort) : g.je && !ort ? jeBaustelle(x, g, D[0]) : einer(x, g, D[0], ort);
    },
  },
};
