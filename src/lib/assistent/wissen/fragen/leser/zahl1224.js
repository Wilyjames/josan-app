// JOSAN · « Woraus besteht die Zahl? », « Zeig mir die Rechnungen dahinter », « Warum ist … im Minus? » (FONCTIONS-1, 24.12.2026 ; COORD 22:18). Schalter statistik:zahl_oeffnet_1224. PUR.
// Dieselben Teile wie der Klick auf die Zahl (modules/statistik/zahlTeile1224.js), als Sätze ; je Teil ein Knopf zum Eintrag. « Die Zahl » : die zuletzt geöffnete oder zuletzt genannte.
import { satz, txt, liste, euro, zahl, datum, monatWort, rueckfrage, spanne, plusTage } from "../werkzeug.js";
import { zahlTeile, SUMME, POSTEN, SPALTEN_WORT } from "../../../../../modules/statistik/zahlTeile1224.js";
import { letzteZahl, zahlMerken } from "../../../../navigation/zielImFeld1224.js"; import { verborgen } from "./wirtschaft.js"; import { berlinTag } from "../../../../dates.js";

const klein = (s) => txt(s).toLowerCase(), ct = (n) => Math.round((+n || 0) * 100), viele = (n, ein, mehr) => `${n} ${n === 1 ? ein : mehr}`;
const SPALTE = [["zuKassieren", /noch zu kassieren|noch offen|ausstehend/iu], ["eingegangen", /eingegangen|bezahlt/iu], ["marge", /marge/iu], ["gewinn", /gewinn|ergebnis|minus|verlust|plus/iu], ["erloes", /erlös|umsatz|einnahme/iu], ["lohn", /lohn|löhne|arbeitskosten/iu], ["kraftstoff", /kraftstoff|sprit|tank/iu], ["material", /material/iu], ["unterkunft", /unterkunft|unterkünft|hotel|miete/iu], ["pauschalUmlage", /umlage/iu], ["sonstige", /sonstige/iu], ["kosten", /kosten|ausgaben/iu]];
const SATZ_WORT = { ...SPALTEN_WORT, gewinn: "Ergebnis" }, DER = { lohn: "der Lohn", kraftstoff: "der Kraftstoff", material: "das Material", unterkunft: "die Unterkunft", sonstige: "die sonstigen Kosten", pauschalUmlage: "die Umlage", kosten: "die Kosten", erloes: "der Erlös", gewinn: "der Gewinn", marge: "die Marge", eingegangen: "das eingegangene Geld", zuKassieren: "das noch offene Geld" };
const BESTEHT = (s) => (s === "kosten" || s === "sonstige" ? "bestehen" : "besteht");

/** Der Zeitraum : der genannte, sonst der der letzten Zahl, sonst der, den die Statistik gerade zeigt. */
function zeitVon(x, w, l) {
  const z = x.f.zeit || {};
  if (z.genannt === "monat") return { periode: "monat", anker: `${z.monat}-15` };
  if (z.genannt === "woche" && z.woche) return { periode: "woche", anker: z.woche.montag };
  if (z.genannt === "tag") return { periode: "tag", anker: z.tag };
  const jahr = /\b(20\d\d)\b/.exec(txt(x.f.roh)); if (jahr) return { periode: "jahr", anker: `${jahr[1]}-07-01` };
  if (/(?:dieses|in diesem|im ganzen|ganze[ns]?) jahr/iu.test(txt(x.f.roh))) return { periode: "jahr", anker: x.heute };
  return l ? { periode: l.periode, anker: l.anker } : { periode: w.periode || "jahr", anker: x.heute };
}
const isoVon = (a) => (a instanceof Date ? berlinTag(a) : txt(a).slice(0, 10));
function zeitWort({ periode, anker }) {
  const t = isoVon(anker), j = t.slice(0, 4);
  if (periode === "monat") return `im ${monatWort(t)}`; if (periode === "tag") return `am ${datum(t)}`;
  if (periode === "quartal") return `im ${Math.ceil(+t.slice(5, 7) / 3)}. Quartal ${j}`;
  if (periode === "woche") { const mo = plusTage(t, -((new Date(`${t}T12:00:00Z`).getUTCDay() + 6) % 7)); return `in der Woche vom ${spanne(mo, plusTage(mo, 6))}`; }
  return `im Jahr ${j}`;
}
/** Dasselbe in Worten, die Wily wieder versteht. */
const zeitFrage = ({ periode, anker }) => { const t = isoVon(anker); return periode === "monat" ? ` im ${monatWort(t)}` : periode === "jahr" ? ` im Jahr ${t.slice(0, 4)}` : ""; };

const neben = (n) => (!n ? "" : typeof n === "string" ? n : Array.isArray(n) ? n.filter(Boolean).map((v) => v).join(", ") : [n.schichten ? viele(n.schichten, "Schicht", "Schichten") : "", n.personen ? viele(n.personen, "Person", "Personen") : "", n.fahrten ? viele(n.fahrten, "Fahrt", "Fahrten") : ""].filter(Boolean).join(", "));
const tagText = (t) => (t ? ` vom ${datum(t instanceof Date ? berlinTag(t) : t)}` : "");
/** Ein Teil : der Satz und sein Knopf ; ein Eintrag öffnet sein Feld, eine andere Zahl fragt Wily weiter. */
function zeile(t, k, zeit) {
  const n = neben(t.neben), wort = `${t.wort}${t.nr ? ` ${t.nr}` : ""}${tagText(t.tag)}`;
  const tun = t.ziel ? { text: "Öffnen", ziel: { ...(t.ziel.opt || {}), view: t.ziel.view, ...(t.ziel.feld ? { feld: t.ziel.feld } : {}), ...(t.ziel.oeffner ? { oeffner: t.ziel.oeffner } : {}), ...(t.ziel.haus ? { haus: t.ziel.haus } : {}) } }
    : t.sprung ? { text: "Woraus?", frage: frageNach(t.sprung.k, t.sprung.s, zeit) } : null;
  return { text: `${wort}${n ? ` (${n})` : ""}: ${euro(t.betrag)}`, ...(tun ? { tun } : {}) };
}
const frageNach = (k, s, zeit) => `Woraus ${BESTEHT(s)} ${DER[s]} ${k === SUMME ? "von allen Baustellen" : `von ${k}`}${zeitFrage(zeit)}?`;

const zielZahl = (k, s, z) => ({ view: "rentab", zahl: { k, s, periode: z.periode, anker: isoVon(z.anker) } });
const ortText = (k) => (k === SUMME ? "alle Baustellen zusammen" : k);
/** Die Baustelle, die Spalte und die Zeit, um die es geht ; `offen` : es fehlt die Baustelle. */
function gemeint(x, sonst) {
  const w = x.q.zahlDetail, l = letzteZahl(x.drole), vor = x.welt.fragenVorher || null, roh = txt(x.f.roh || x.f.text);
  const genannt = txt(x.f.baustelle), alle = !genannt && /alle[nr]? baustellen|insgesamt|gesamt|zusammen|(?:die )?summe|ganze firma/iu.test(roh);
  // Die Unterhaltung geht vor, wenn dort eben von einer Baustelle die Rede war ; die eigenen Antworten merken sich ihre Zahl selbst
  const davor = !genannt && !alle && vor && vor.baustelle && /^wi-/.test(txt(vor.id)) && !/^wi-f(?:19|20|21)$/.test(vor.id) ? txt(vor.baustelle) : "";
  const ort = genannt || davor, gleich = l && (!ort || klein(l.k) === klein(ort)) && !(alle && l.k !== SUMME) ? l : null, zeit = zeitVon(x, w, gleich);
  const s = (SPALTE.find(([, re]) => re.test(genannt ? roh.replace(new RegExp(genannt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "iu"), " ") : roh)) || [])[0] || (gleich && gleich.s) || sonst;
  return { ort, alle, k: alle ? SUMME : ort || (gleich ? gleich.k : ""), s, zeit };
}
const weltFuer = (x, g) => { const q = x.q.zahlDetail.fuer(g.zeit.periode, g.zeit.anker); if (!q) return null; const r = g.k === SUMME ? q.res.summe : liste(q.res.zeilen).find((z) => klein(z.baustelle) === klein(g.k)); return { q, r: r || null, k: g.k === SUMME ? SUMME : r ? r.baustelle : g.k }; };
const teileVon = (x, W, s) => zahlTeile({ ...W.q, k: W.k, s, darf: (v) => x.menu.includes(v), tagWort: (t) => datum(berlinTag(new Date(t))) });
const merken = (x, W, s, zeit) => zahlMerken({ k: W.k, s, periode: zeit.periode, anker: zeit.anker, drole: x.drole, q: W.q });
const grenzen = (W, s) => [W.q.lohnUnbekannt && ["kosten", "gewinn", "marge", "lohn"].includes(s) ? "Der Lohn ist hier nicht drin: Dein Profil sieht ihn nicht, und es ist keine Summe hinterlegt." : "", W.r && W.r.lohnkostenFehlen ? "Für diese Baustelle ist kein Lohn hinterlegt." : ""].filter(Boolean).join(" ");
/** Keine Baustelle genannt und keine Zahl offen : die Baustellen zum Antippen. */
function welche(x, g, wort) {
  const q = x.q.zahlDetail.fuer(g.zeit.periode, g.zeit.anker), l = q ? liste(q.res.zeilen).filter((z) => ct(z.kosten) || ct(z.erloes)).slice(0, 8) : [];
  return { ...rueckfrage(l.length ? "Welche Zahl meinst du? Nenne eine Baustelle, oder öffne die Zahl in der Statistik." : `Ich finde ${zeitWort(g.zeit)} keine Kosten und keinen Erlös.`), zeilen: l.map((z) => ({ text: `${z.baustelle}: ${euro(z.kosten)} Kosten, ${euro(z.erloes)} Erlös`, tun: { text: "Zeigen", frage: wort(z.baustelle, g) } })) };
}
const unbekannt = (x) => (x.f.unbekannt && !x.f.baustelle && !/alle[nr]? baustellen|ganzen firma/iu.test(x.f.unbekannt) ? rueckfrage(`„${x.f.unbekannt}“ finde ich nicht. Schreib den Namen bitte so, wie er in der App steht.`) : null);
const nichtsDa = (g) => satz(`${ortText(g.k)}: ${zeitWort(g.zeit)} gibt es keine Kosten und keinen Erlös.`, []);

function woraus(x) {
  const zu = x.q.zahlDetail.verborgen ? VERBORGEN(x) : unbekannt(x); if (zu) return zu;
  const g = gemeint(x, "kosten"); if (!g.k) return welche(x, g, (b, h) => frageNach(b, h.s, h.zeit));
  const W = weltFuer(x, g); if (!W || !W.r) return nichtsDa(g);
  const t = teileVon(x, W, g.s), name = ortText(W.k);
  if (!t) return { gemessen: true, kopf: `${name}: ${SATZ_WORT[g.s]} ist ${zeitWort(g.zeit)} nicht bekannt.`, zeilen: [], grenze: grenzen(W, g.s), ziel: zielZahl(W.k, "kosten", g.zeit) };
  merken(x, W, g.s, g.zeit);
  const wert = g.s === "marge" ? (t.wert == null ? "noch nicht bekannt" : `${zahl(t.wert, 1)} %`) : euro(t.wert);
  const wie = { marge: " Das ist der Gewinn geteilt durch den Erlös.", gewinn: " Das ist der Erlös minus alle Kosten.", umlage: ` Das ist der Anteil an ${euro((t.satz || {}).ganz)}, die auf alle Baustellen verteilt sind.` }[(t.satz || {}).art] || "";
  return satz(`${name}, ${SATZ_WORT[g.s]} ${zeitWort(g.zeit)}: ${wert}.${wie}${liste(t.dazu).map((d) => ` Dazu kommen ${euro(d.betrag)}, ${d.wo === "umlage" ? "die auf alle Baustellen verteilt sind" : "die zu keiner Baustelle gehören"}.`).join("")}${t.teile.length ? "" : " Dahinter steht kein einzelner Eintrag."}`, t.teile.map((p) => zeile(p, W.k, g.zeit)), { max: 15, ziel: zielZahl(W.k, g.s, g.zeit), grenze: grenzen(W, g.s) || null });
}

/** Die Rechnungen an den Kunden ; steht gerade eine Kostenart offen, ihre Belege. */
function dahinter(x) {
  const zu = x.q.zahlDetail.verborgen ? VERBORGEN(x) : unbekannt(x); if (zu) return zu;
  const g = gemeint(x, "erloes"), art = ["kraftstoff", "material", "unterkunft", "sonstige", "pauschalUmlage", "eingegangen", "zuKassieren"].includes(g.s) ? g.s : "erloes";
  if (!g.k) return welche(x, g, (b, h) => `Zeig mir die Rechnungen von ${b}${zeitFrage(h.zeit)}`);
  const W = weltFuer(x, g); if (!W || !W.r) return nichtsDa(g); merken(x, W, art, g.zeit);
  const einzeln = W.k === SUMME ? liste(W.q.res.zeilen).flatMap((z) => ((teileVon(x, { ...W, k: z.baustelle }, art) || {}).teile || []).map((t) => ({ ...t, neben: [z.baustelle, neben(t.neben)] }))) : (teileVon(x, W, art) || { teile: [] }).teile, name = ortText(W.k), summe = einzeln.reduce((a, t) => a + ct(t.betrag), 0) / 100;
  const ziel = zielZahl(W.k, art, g.zeit);
  if (!["erloes", "eingegangen", "zuKassieren"].includes(art)) return satz(einzeln.length ? `${name}, ${SPALTEN_WORT[art]} ${zeitWort(g.zeit)}: ${viele(einzeln.length, "Eintrag", "Einträge")}, zusammen ${euro(summe)}.` : `${name}: Für ${SPALTEN_WORT[art]} steht ${zeitWort(g.zeit)} kein Eintrag.`, einzeln.map((t) => zeile(t, W.k, g.zeit)), { max: 15, ziel });
  if (!einzeln.length) return satz(`${name}: ${zeitWort(g.zeit).replace(/^./u, (c) => c.toUpperCase())} gibt es noch keine Rechnung.${ct(W.r.kosten) ? ` Die Kosten sind ${euro(W.r.kosten)}.` : ""}`, x.menu.includes("ln") ? [{ text: "Rechnungen stehen bei den Leistungsnachweisen", tun: { text: "Öffnen", ziel: { view: "ln", unteransicht: "rechnung" } } }] : [], { ziel });
  const R = einzeln.filter((t) => t.nr).length;
  return satz(`${name}: ${R ? viele(R, "Rechnung", "Rechnungen") : viele(einzeln.length, "Eintrag", "Einträge")} ${zeitWort(g.zeit)}, zusammen ${euro(summe)}.`, einzeln.map((t) => zeile(t, W.k, g.zeit)), { max: 15, ziel });
}

function warumMinus(x) {
  const zu = x.q.zahlDetail.verborgen ? VERBORGEN(x) : unbekannt(x); if (zu) return zu;
  const g = gemeint({ ...x, f: { ...x.f, roh: "", text: "", zeit: x.f.zeit } }, "gewinn"), roh = txt(x.f.roh || x.f.text); g.zeit = zeitVon(x, x.q.zahlDetail, letzteZahl(x.drole)); g.s = "gewinn"; if (/alle[nr]? baustellen|firma|\bwir\b/iu.test(roh) && !g.ort) g.k = SUMME; if (/^(?:welche|wie viele)/iu.test(roh) && !txt(x.f.baustelle)) g.k = "";
  if (!g.k || (g.k === SUMME && !/alle[nr]? baustellen|firma|\bwir\b/iu.test(roh))) {
    const q = x.q.zahlDetail.fuer(g.zeit.periode, g.zeit.anker), l = q ? liste(q.res.zeilen).filter((z) => !z.erloesFehlt && ct(z.gewinn) < 0).sort((a, b) => a.gewinn - b.gewinn) : [], ohne = q ? liste(q.res.zeilen).filter((z) => z.erloesFehlt).length : 0;
    return satz(l.length ? `${viele(l.length, "Baustelle ist", "Baustellen sind")} ${zeitWort(g.zeit)} im Minus.` : `Keine Baustelle mit Rechnung ist ${zeitWort(g.zeit)} im Minus.`, l.map((z) => ({ text: `${z.baustelle}: ${euro(z.gewinn)}`, tun: { text: "Warum?", frage: `Warum ist ${z.baustelle} im Minus${zeitFrage(g.zeit)}?` } })), { ziel: { view: "rentab" }, grenze: ohne ? `Bei ${viele(ohne, "Baustelle", "Baustellen")} fehlt noch die Rechnung, dort lässt sich das nicht sagen.` : null });
  }
  let W = weltFuer(x, g);
  // Keine Zeit genannt und dort kein Minus : das ganze Jahr ansehen, bevor « stimmt nicht » gesagt wird
  if ((!W || !W.r || ct(W.r.gewinn) >= 0) && g.zeit.periode !== "jahr" && !(x.f.zeit || {}).genannt) { const j = { ...g, zeit: { periode: "jahr", anker: g.zeit.anker } }, V = weltFuer(x, j); if (V && V.r && ct(V.r.gewinn) < 0) { W = V; g.zeit = j.zeit; } }
  if (!W || !W.r) return nichtsDa(g);
  const z = W.r, name = ortText(W.k), wann = zeitWort(g.zeit); merken(x, W, "gewinn", g.zeit);
  const posten = POSTEN.filter(([s]) => !(s === "lohn" && W.q.lohnUnbekannt) && ct(z[s]) > 0).map(([s, wort]) => ({ s, wort, b: z[s] })).sort((a, b) => b.b - a.b), ziel = zielZahl(W.k, "gewinn", g.zeit);
  const zeilen = [{ text: `Erlös: ${euro(z.erloes)}`, tun: ct(z.erloes) ? { text: "Rechnungen", frage: `Zeig mir die Rechnungen von ${W.k === SUMME ? "allen Baustellen" : W.k}${zeitFrage(g.zeit)}` } : null }, ...posten.map((p) => ({ text: `${p.wort}: ${euro(p.b)}${ct(z.kosten) ? `, ${zahl((p.b / z.kosten) * 100)} % der Kosten` : ""}`, tun: { text: "Woraus?", frage: frageNach(W.k, p.s, g.zeit) } }))];
  if (W.k !== SUMME && z.erloesFehlt) return satz(`${name} hat ${wann} ${euro(z.kosten)} Kosten, aber noch keine Rechnung. Darum steht dort ein Minus.`, zeilen.slice(1), { ziel, grenze: [grenzen(W, "gewinn"), "Ob die Baustelle Geld verliert, zeigt erst die Rechnung."].filter(Boolean).join(" ") });
  if (ct(z.gewinn) >= 0) return satz(`${name} ist ${wann} nicht im Minus. Der Erlös ist ${euro(z.erloes)}, die Kosten sind ${euro(z.kosten)}. Es bleiben ${euro(z.gewinn)}.`, zeilen, { ziel, grenze: grenzen(W, "gewinn") || null });
  const gross = posten[0];
  return satz(`${name} ist ${wann} ${euro(-z.gewinn)} im Minus. Der Erlös ist ${euro(z.erloes)}, die Kosten sind ${euro(z.kosten)}.${gross ? ` Am meisten kostet ${DER[gross.s]}.` : ""}`, zeilen, { ziel, grenze: grenzen(W, "gewinn") || null });
}
const VERBORGEN = (x) => verborgen({ ...x, q: { ...x.q, wirtschaftBild: x.q.zahlDetail } }, "Diese Zahl");

const KOPF = { quelle: "Statistik (Rentabilität)", ansicht: "rentab", nenntSelbst: true, braucht: ["zahlDetail"] };
export const ZAHL = {
  "wi-f21": { ...KOPF, titel: "Rentabilität", leser: woraus },
  "wi-f19": { ...KOPF, titel: "Rentabilität", leser: dahinter },
  "wi-f20": { ...KOPF, titel: "Rentabilität", leser: warumMinus },
};
/** Nach der offenen Zahl gefragt, ohne Baustelle und ohne Zeit : der Schirm hat sie schon gerechnet. */
export const nurOffene = (f, drole) => { const l = letzteZahl(drole); return !!(l && l.q && /^wi-f(?:19|21)$/.test(txt(f && f.id)) && !txt(f.baustelle) && !(f.zeit && f.zeit.genannt)); };
