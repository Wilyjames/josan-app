// JOSAN · Fragen des Katalogs : WIRTSCHAFT (wi-f1 … wi-f8). Die Zahlen sind die der Bildschirme: wirtschaftModell1222.js (Kosten, Erlös, Ergebnis je Baustelle),
// statistik/logic.js (Zuordnung, Kosten je Kategorie), anomalien.js (was aus der Reihe fällt), smart/bilanzWoche.js. Arbeitskosten: nur in der Summe einer Baustelle.
import { defizitAnalyse, kostenInventar, kostenPositionLabel, kostenQuelleLabel, periodenFenster, satzBasisImFenster } from "../../../../../modules/statistik/logic.js";
import { kostenListe, istOffeneKosten } from "../../../../../modules/statistik/offeneKosten1225.js";
import { KAT_LABEL } from "../../../../../modules/statistik/kostenKategorien.js";
import { BUERO_PROFILE } from "../../szenario.js"; import { ansichtenVon } from "../../../../roles.js";
import { rechtOderListe1219 } from "../../../../rollenRecht1219.js";
import { reiheMessen } from "../../../anomalien.js";
import { bilanzZeitraeume, bilanzDerWoche } from "../../../../smart/bilanzWoche.js";
import { entscheidungen, ZWILLING_GESCHUETZT } from "../../../../entscheidungen.js";
import { GESCHUETZT } from "../../../../../modules/zwillingZustand/zustand.js";
import { allEinsaetze } from "../../../../woche.js"; import { flachWorte } from "../../../themaWahl1224.js";
import { ding, satz, zahlWort, zeitraum, schichtenIn, wochenIn, inZeit, istOrt, monatWort, datum, txt, liste, einmal, zahl, euro, stunden, spanne, rueckfrage, nichtGelesen, sehenKann } from "../werkzeug.js";

const RENTAB = { view: "rentab" }, KOSTEN = { view: "statkosten" }, ZUORD = { view: "statzuord" }, MONAT = { view: "monat" }, LAGE = { view: "lage" };
const klein = (s) => txt(s).toLowerCase();
const runden = (n) => Math.round(n * 100) / 100;
const anker = (mk) => new Date(+mk.slice(0, 4), +mk.slice(5, 7) - 1, 15, 12);
const monatPlus = (mk, n) => { const d = new Date(+mk.slice(0, 4), +mk.slice(5, 7) - 1 + n, 15, 12); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };

// ---------- Marge ----------
/** Die Baustelle der Frage: ihr Name, sonst die A-Nummer (die Baustelle, die sie im Wochenplan trägt). */
function baustellenDerFrage(x) {
  if (x.f.baustelle) return [x.f.baustelle];
  const nr = klein(x.f.auftrag); if (!nr) return [];
  return [...new Set(allEinsaetze({ weeks: x.weeks }).filter((e) => klein(e.anr) === nr).map((e) => txt(e.baustelle)).filter(Boolean))];
}
export function karten(x) {
  if (!x.f.baustelle && !x.f.kunde && !x.f.auftrag) { const s = ` ${klein(x.f.roh || x.f.text)} `, l = liste(x.q.wirtschaftBild.baustellen).filter((k) => txt(k.titel).length > 4 && s.includes(klein(k.titel))); if (l.length === 1) x.f = { ...x.f, baustelle: l[0].titel }; }   // Z2 26.12 : eine Baustelle, die nur noch in der Statistik steht, wird trotzdem erkannt
  const alle = liste(x.q.wirtschaftBild.baustellen);
  const orte = baustellenDerFrage(x).map(klein);
  return { alle, meine: alle.filter((k) => orte.includes(klein(k.titel)) || (x.f.kunde && klein(k.kunde) === klein(x.f.kunde))) };
}
const wasGefragt = (x) => txt(x.f.auftrag && !x.f.baustelle ? x.f.auftrag : x.f.baustelle || x.f.kunde);
const prozent = (n) => (n < -999 ? "< -999 %" : `${zahl(n, Number.isInteger(n) ? 0 : 1)} %`);   // wie format.js#prozent : darunter sagt nur noch der Betrag daneben etwas
const jahreWort = (x) => (x.q.wirtschaftBild.jahre.length ? `Gerechnet über ${x.q.wirtschaftBild.jahre.join(", ")}.` : "");
const margeWort = (k) => (k.status && k.status.marge != null ? `, ${prozent(k.status.marge)} vom Erlös` : "");
const basisWort = (k) => (k.erloes && k.erloes.basis === "fakturiert" ? "Rechnungen gestellt" : "Geld eingegangen");
/** Warum es keine Marge gibt, in den Worten des Bildschirms. */
const luecken = (k) => liste(((k.urteil || {}).vollstaendigkeit || {}).luecken).map((l) => txt(l.text)).filter(Boolean);
/** Wer Umsatz und Marge sieht : dieselbe Tür wie der Schirm (planspiel1215/host/wirtschaftGeld1222.js). `nur` macht daraus eine Absage, die weiterfragen kann. */
const GELD_SICHT = ["chefin", "master"];
export function verborgen(x, was = "Marge") { const b = x.q.wirtschaftBild; if (!b.verborgen) return null; const nur = BUERO_PROFILE.filter((p) => p !== x.drole && (rechtOderListe1219("sonder.gewinn_sehen", p, GELD_SICHT) || ["rentab", "statkosten"].every((a) => (ansichtenVon(p) || []).includes(a))));
  return { gemessen: false, recht: true, nur, kopf: `${was}: für dein Profil verborgen.`, zeilen: [], grenze: b.hinweis || "Beträge sind für dein Profil verborgen.", ziel: RENTAB }; }
function margeKopf(k) {
  if (k.erloesFehlt) return `${k.titel}: Es gibt Kosten, aber noch keinen Erlös. Eine Marge gibt es deshalb nicht.`;
  if (k.ergebnis == null) return `${k.titel}: Die Marge lässt sich noch nicht sagen, es fehlen Angaben.`;
  return k.ergebnis < 0 ? `${k.titel} macht ${euro(-k.ergebnis)} Minus${margeWort(k)}.` : `${k.titel} macht ${euro(k.ergebnis)} Plus${margeWort(k)}.`;
}
function geldZeilen(k) {
  return [
    k.erloes ? { text: `Erlös: ${euro(k.erloes.betrag)} (${basisWort(k)})`, ziel: RENTAB } : { text: "Erlös: noch keiner eingetragen", ziel: RENTAB },
    !k.kosten ? { text: "Kosten: noch keine eingetragen", ziel: RENTAB } : k.kosten.betrag == null ? { text: `Bisher bekannte Kosten: ${euro(k.kosten.bekannt)}, ohne die Arbeitskosten`, ziel: RENTAB } : { text: `Kosten: ${euro(k.kosten.betrag)}`, ziel: RENTAB },
  ];
}
/** Welche Baustelle, wenn keine genannt ist: die Liste, die schlechteste zuerst. */
function margeListe(x, alle) {
  if (/^(?:⇢\S+\s+)?nebeneinander\b/i.test(txt(x.f.text)) && alle.length) {   // A5 25.12 : Umsatz, Kosten und Ergebnis je Baustelle in einer Zeile, die größte zuerst
    const geld = (k) => (k.erloes && !k.erloesFehlt ? euro(k.erloes.betrag) : "noch keiner"), kost = (k) => (!k.kosten ? "noch keine" : k.kosten.betrag == null ? `${euro(k.kosten.bekannt)} ohne die Arbeitskosten` : euro(k.kosten.betrag)), l = [...alle].sort((a, b) => ((b.erloes || {}).betrag || 0) - ((a.erloes || {}).betrag || 0)), offen = l.filter((k) => k.ergebnis == null || k.erloesFehlt).length;
    return satz(`Umsatz und Kosten von ${zahlWort(l.length, "Baustelle", "Baustellen")}, die mit dem meisten Umsatz zuerst.`, l.map((k) => ({ text: `${k.titel}: Umsatz ${geld(k)}, Kosten ${kost(k)}${k.ergebnis == null || k.erloesFehlt ? "" : k.ergebnis < 0 ? `, ${euro(-k.ergebnis)} Minus` : `, ${euro(k.ergebnis)} Plus`}`, ziel: RENTAB })), { ziel: RENTAB, max: 20, grenze: `${jahreWort(x)}${offen ? ` Bei ${offen} fehlen Angaben für das Ergebnis.` : ""}`.trim() });
  }
  const da = alle.filter((k) => k.ergebnis != null && !k.erloesFehlt).sort((a, b) => a.ergebnis - b.ergebnis), offen = alle.length - da.length;
  const minus = da.filter((k) => k.ergebnis < 0).length;
  if (!da.length) return satz(alle.length ? "Für keine Baustelle lässt sich die Marge schon sagen." : "Es gibt noch keine Baustelle mit Kosten oder Erlös.", alle.map((k) => ({ text: margeKopf(k), ziel: RENTAB })), { ziel: RENTAB, grenze: "Oft fehlt die hinterlegte Summe der Arbeitskosten." });
  if ((x.f.viel || x.f.wenig) && /marge|gewinn|ergebnis|verdien|bringt/i.test(txt(x.f.roh))) {   // « höchste Marge » : en pour cent, « am meisten Gewinn » : en euros
    const proz = /marge/i.test(x.f.roh) && da.every((k) => k.status && k.status.marge != null), wert = (k) => (proz ? k.status.marge : k.ergebnis), l = [...da].sort((a, b) => (x.f.wenig ? wert(a) - wert(b) : wert(b) - wert(a)));
    return satz(`${proz ? (x.f.wenig ? "Die niedrigste Marge" : "Die höchste Marge") : x.f.wenig ? "Am wenigsten" : "Am meisten"}: ${margeKopf(l[0])}`, l.slice(1).map((k) => ({ text: margeKopf(k), ziel: RENTAB })), { ziel: RENTAB, grenze: `${jahreWort(x)}${offen ? ` Bei ${offen} fehlen Angaben, sie zählen nicht mit.` : ""}`.trim() });
  }
  return satz(`${minus ? `${zahlWort(minus, "Baustelle macht", "Baustellen machen")} Minus${minus > 1 ? ", am meisten" : ":"} ${da[0].titel} mit ${euro(-da[0].ergebnis)}` : "Keine Baustelle macht Minus"}. Bei ${da.length} von ${alle.length} ist die Marge bekannt.`,
    da.map((k) => ({ text: margeKopf(k), ziel: RENTAB })), { ziel: RENTAB, grenze: `${jahreWort(x)}${offen ? ` Bei ${offen} fehlen Angaben.` : ""} Nenne eine Baustelle oder A-Nummer für die Einzelheiten.`.trim() });
}

// ---------- Kosten je Kategorie und Monat ----------
const kat = (k) => KAT_LABEL[k] || k;
/** Eine Kostenart der Frage, wenn das Verstehen sie nennt (f.kostenart = Schlüssel der Kategorie). */
const artPasst = (x, k) => !txt(x.f.kostenart) || klein(k) === klein(x.f.kostenart);
/** Die Summen eines Monats je Kategorie, mit der Rechnung des Kosten-Inventars. */
export function monatKosten(x, mk, eins) {
  const { positionen, einstellungen } = x.q.wirtschaftKosten, fenster = periodenFenster("monat", anker(mk));
  const inv = kostenInventar({ kostenPositionen: positionen, einstellungen, periode: "monat", ankerIso: anker(mk), satzBasis: fenster ? satzBasisImFenster(eins, fenster.von, fenster.bis) : {} });
  return new Map(inv.filter((r) => r.anzahl && artPasst(x, r.kategorie)).map((r) => [r.kategorie, r.summe]));
}
export const summe = (m) => runden([...m.values()].reduce((s, n) => s + n, 0));
const veraendert = (d) => (d > 0 ? `${euro(d)} mehr` : d < 0 ? `${euro(-d)} weniger` : "gleich viel");
export const OHNE_LOHN = "Löhne sind hier nicht dabei.";

const EINE_ART = [[/verwaltung|büro/iu, "verwaltung"], [/leasing/iu, "leasing"], [/fremdleistung/iu, "fremdleistung"], [/verpflegung/iu, "verpflegung"], [/ausbildung/iu, "ausbildung"], [/versicherung/iu, "steuern"]];
/** Les coûts d'UN mois, par sorte ; « Fahrtkosten » : la part Kraftstoff, et ce que l'app ne compte pas est dit. */
export function monatsKostenAntwort(x) {
  const mk = x.f.zeit.monat, wort = monatWort(mk), m = monatKosten(x, mk, allEinsaetze({ weeks: x.weeks })), laeuft = mk >= x.heute.slice(0, 7) ? ` ${wort} ist noch nicht vorbei.` : "";
  if (/fahrt|reise/i.test(x.f.text)) return satz(m.get("kraftstoff") ? `${wort}: ${euro(m.get("kraftstoff"))} für Kraftstoff.` : `${wort}: Es ist kein Kraftstoff ausgezahlt.`, [], { ziel: KOSTEN, grenze: `Fahrtkosten als eine Zahl führt die App nicht. Die Kosten der Fahrzeuge stehen im Fuhrpark, dieser Betrag ist nur der Kraftstoff.${laeuft}` });
  if (!m.size) return satz(`Für ${wort} sind keine Kosten erfasst.`, [], { ziel: KOSTEN, grenze: `${OHNE_LOHN}${laeuft}` });
  const eine = EINE_ART.find(([re]) => re.test(txt(x.f.roh || x.f.text)));   // S1 25.12 : « Kosten der Verwaltung » nannte alle Kosten
  if (eine) return satz(m.get(eine[1]) ? `${wort}: ${euro(m.get(eine[1]))} für ${kat(eine[1])}.` : `${wort}: Für ${kat(eine[1])} sind keine Kosten erfasst.`, [], { ziel: KOSTEN, grenze: `Alle Kosten zusammen: ${euro(summe(m))}. ${OHNE_LOHN}${laeuft}` });
  const G = [...m].sort((a, b) => b[1] - a[1]);
  return satz(/größt/i.test(x.f.text) ? `${wort}: Am meisten kostet ${kat(G[0][0])}, ${euro(G[0][1])} von ${euro(summe(m))}.` : `${wort}: ${euro(summe(m))} Kosten.`, G.map(([k, n]) => ({ text: `${kat(k)}: ${euro(n)}`, ziel: KOSTEN })), { ziel: KOSTEN, grenze: `${OHNE_LOHN}${laeuft}` });
}

export const WIRTSCHAFT = {
  "wi-f1": {
    titel: "Marge eines Auftrags", quelle: "Statistik (Rentabilität): Kosten und Erlös je Baustelle, Rechnungsausgang", braucht: ["wirtschaftBild"], gern: ["plan"],
    leser(x) {
      const zu = verborgen(x); if (zu) return zu;
      const { alle, meine } = karten(x);
      if (!wasGefragt(x)) { const a = margeListe(x, alle), z = x.f.zeit; return ["tag", "woche", "monat"].includes(z.genannt) && !/\bbis\b/i.test(txt(x.f.roh)) ? { ...a, kopf: `Für ${zeitraum(x.f).wort} allein rechne ich die Marge nicht. Alles bis jetzt: ${a.kopf}` } : a; }
      if (!meine.length) return satz(`Zu ${wasGefragt(x)} gibt es noch keine Kosten und keinen Erlös.`, [], { ziel: RENTAB });
      const grenze = [jahreWort(x), ...(meine.length === 1 ? luecken(meine[0]) : [])].filter(Boolean).slice(0, 3).join(" ");
      if (meine.length > 1) return satz(`${wasGefragt(x)} hat ${meine.length} Baustellen.`, meine.map((k) => ({ text: margeKopf(k), ziel: RENTAB })), { ziel: RENTAB, grenze });
      const k = meine[0];
      return satz(margeKopf(k), [...geldZeilen(k), ...(k.erloes && k.erloes.offen ? [{ text: `Noch nicht bezahlt: ${euro(k.erloes.offen)}`, ziel: RENTAB }] : [])], { ziel: RENTAB, ...(grenze ? { grenze } : {}) });
    },
  },
  "wi-f2": {
    titel: "Schlechte Marge", quelle: "Statistik (Rentabilität): Kosten je Art, verglichen mit den anderen Baustellen", braucht: ["wirtschaftBild"], gern: ["plan"],
    leser(x) {
      const zu = verborgen(x); if (zu) return zu;
      const { alle, meine } = karten(x);
      const wahl = wasGefragt(x) ? meine : alle.filter((k) => k.ergebnis != null && k.ergebnis < 0).sort((a, b) => a.ergebnis - b.ergebnis);
      if (!wahl.length) return satz(wasGefragt(x) ? `Zu ${wasGefragt(x)} gibt es noch keine Kosten und keinen Erlös.` : (() => { const o = alle.filter((k) => k.ergebnis == null).length; return !alle.length ? "Es gibt noch keine Baustelle mit Kosten oder Erlös." : o === alle.length ? `Das lässt sich noch nicht sagen: Bei ${o === 1 ? "der einen Baustelle" : `allen ${o} Baustellen`} fehlt der Erlös oder ein Teil der Kosten.` : o ? `Bei ${zahlWort(alle.length - o, "Baustelle", "Baustellen")} mit allen Angaben gibt es kein Minus. Bei ${o} fehlen noch Angaben.` : "Keine Baustelle macht Verlust."; })(), wasGefragt(x) ? [] : alle.filter((k) => k.ergebnis == null).slice(0, 6).map((k) => ({ text: margeKopf(k), ziel: RENTAB })), { ziel: RENTAB, ...(wasGefragt(x) || !alle.some((k) => k.ergebnis == null) ? {} : { grenze: "Sobald die Rechnungen und die Kosten zugeordnet sind, rechne ich es aus." }) });
      if (wahl.length > 1 && wasGefragt(x)) return rueckfrage(`${wasGefragt(x)} hat mehrere Baustellen. Welche meinst du?`, wahl.map((k) => k.titel));
      const k = wahl[0], zeile = (c) => ({ baustelle: c.titel, kunde: txt(c.kunde), erloes: c.erloes ? c.erloes.betrag || 0 : 0, kosten: c.kosten ? c.kosten.bekannt || 0 : 0, gewinn: c.ergebnis || 0,
        ...Object.fromEntries(liste(c.kosten && c.kosten.arten).map((a) => [{ pauschal: "pauschalUmlage" }[a.key] || a.key, a.betrag])) });
      const an = defizitAnalyse(zeile(k), alle.map(zeile));
      const posten = liste(an.posten).filter((p) => p.key !== "lohn" && p.wert > 0);
      const hoch = posten.filter((p) => p.median > 0 && p.ueberMedian > 0).sort((a, b) => b.ueberMedian - a.ueberMedian);
      const grund = k.erloesFehlt ? "Der Erlös fehlt noch: Keine Rechnung ist zugeordnet." : hoch.length ? `Am meisten zieht ${hoch[0].label} nach unten: ${euro(hoch[0].ueberMedian)} über dem üblichen Wert.` : posten.length ? `Der größte Posten ohne Arbeit ist ${posten[0].label} mit ${euro(posten[0].wert)}.` : "Es sind keine Kosten außer der Arbeit gebucht.";
      return satz(`${k.erloesFehlt ? `${k.titel}:` : margeKopf(k)} ${grund}`, [...geldZeilen(k), ...posten.map((p) => ({ text: `${p.label}: ${euro(p.wert)}${p.median > 0 ? `, üblich sind ${euro(p.median)}` : ""}`, ziel: RENTAB }))],
        { ziel: RENTAB, grenze: ["Die Arbeitskosten stecken nur in der Summe. Einzeln zeigt Wily sie nicht.", ...luecken(k)].slice(0, 3).join(" ") });
    },
  },
  "wi-f3": {
    titel: "Zwei Monate im Vergleich", quelle: "Statistik (Kosten-Inventar): alle Kostenpositionen der Abteilungen", braucht: ["wirtschaftKosten"], gern: ["plan"],
    leser(x) {
      const z = x.f.zeit, genannt = [...new Set(liste(z.monate))].sort(), dieser = x.heute.slice(0, 7);
      const neu = genannt.length > 1 ? genannt[genannt.length - 1] : genannt[0] || (z.genannt === "monat" ? z.monat : dieser), alt = genannt.length > 1 ? genannt[0] : monatPlus(neu, -1);
      const eins = allEinsaetze({ weeks: x.weeks }), a = monatKosten(x, alt, eins), n = monatKosten(x, neu, eins), arten = [...new Set([...n.keys(), ...a.keys()])];
      if (!arten.length) return satz(`Für ${monatWort(alt)} und ${monatWort(neu)} sind keine Kosten erfasst.`, [], { ziel: KOSTEN, grenze: OHNE_LOHN });
      const diff = runden(summe(n) - summe(a));
      const zeilen = arten.map((k) => { const w = n.get(k) || 0, v = a.get(k) || 0; return { d: Math.abs(w - v), text: `${kat(k)}: ${monatWort(neu)} ${euro(w)}, ${monatWort(alt)} ${euro(v)}, ${veraendert(runden(w - v))}`, ziel: KOSTEN }; }).sort((p, q) => q.d - p.d).map(({ text, ziel }) => ({ text, ziel }));
      return satz(`${monatWort(neu)} ${diff ? `kostet ${euro(Math.abs(diff))} ${diff > 0 ? "mehr" : "weniger"} als` : "kostet gleich viel wie"} ${monatWort(alt)}: ${euro(summe(n))} gegen ${euro(summe(a))}.`,
        zeilen, { ziel: KOSTEN, grenze: [OHNE_LOHN, neu >= dieser ? `${monatWort(neu)} ist noch nicht vorbei.` : ""].filter(Boolean).join(" ") });
    },
  },
  "wi-f4": {
    titel: "Kosten ohne Zuordnung", quelle: "Statistik (Zuordnung der Kosten)", braucht: ["wirtschaftKosten"], gern: ["plan"],
    leser(x) {
      const { positionen, zuordnungen, einstellungen } = x.q.wirtschaftKosten, eins = allEinsaetze({ weeks: x.weeks }), z = x.f.zeit.genannt ? zeitraum(x.f) : null;
      const gemein = /gemeinkosten|overhead/iu.test(txt(x.f.text)) || /gemeinkosten|overhead/iu.test(txt(x.f.roh)); 
      const offen = kostenListe({ alleKosten: positionen, zuordnungen, einstellungen }, eins).filter((k) => (gemein ? k.status === "vorschlag" && k.nichtUmlegen : istOffeneKosten(k)) && (!z || inZeit(k.datum, z)));
      const wann = z ? `${z.wort}: ` : "";
      if (gemein) { const g = runden(offen.reduce((t, k) => t + (Number(k.betrag) || 0), 0)); return satz(offen.length ? `${wann}${euro(g)} Gemeinkosten, das sind Kosten, die auf keine Baustelle verteilt werden.` : `${wann}Es sind keine Gemeinkosten gebucht.`, offen.map((k) => ({ text: `${txt(kostenPositionLabel(k)).replace(/\s*\[[^\]]+\]$/, "")}: ${euro(Number(k.betrag) || 0)}, ${datum(k.datum)}`, ziel: ZUORD })), { ziel: ZUORD, max: 10, grenze: OHNE_LOHN }); }   // S1 25.12
      if (!offen.length) return satz(`${wann}Alle Kosten sind zugeordnet.`, [], { ziel: ZUORD, grenze: OHNE_LOHN });
      const fest = offen.filter((k) => k.satzModus !== "satz"), s = runden(fest.reduce((t, k) => t + (Number(k.betrag) || 0), 0));
      return satz(`${wann}${zahlWort(offen.length, "Kostenposition ist", "Kostenpositionen sind")} noch nicht zugeordnet, zusammen ${euro(s)}.`,
        offen.map((k) => ({ text: `${[txt(kostenPositionLabel(k)).replace(/\s*\[[^\]]+\]$/, "").replace(/ — /g, ", "), k.satzModus === "satz" ? "nach Satz" : euro(Number(k.betrag) || 0), datum(k.datum), kostenQuelleLabel(k)].filter(Boolean).join(", ")}. Vorschlag: ${txt(k.vorschlag && k.vorschlag.label).replace(" — ", ", ") || "keiner"}`, ziel: ZUORD, ...ding(txt(k.id) && `kosten:${txt(k.id)}`, txt(kostenPositionLabel(k)).replace(/\s*\[[^\]]+\]$/, "")) })),
        { ziel: ZUORD, grenze: [OHNE_LOHN, fest.length < offen.length ? "Positionen nach Satz stehen nicht in der Summe." : ""].filter(Boolean).join(" ") });
    },
  },
  "wi-f5": {
    titel: "Auffällige Kosten", quelle: "Statistik (Kosten-Inventar), sechs Monate im Vergleich", braucht: ["wirtschaftKosten"], gern: ["plan"],
    leser(x) {
      const z = x.f.zeit, ziel = z.genannt === "monat" ? z.monat : monatPlus(x.heute.slice(0, 7), -1), eins = allEinsaetze({ weeks: x.weeks });
      const erster = liste(x.q.wirtschaftKosten.positionen).map((k) => txt(k.datum).slice(0, 7)).filter((m) => /^\d{4}-\d{2}$/.test(m)).sort()[0];
      const monate = [-5, -4, -3, -2, -1, 0].map((n) => monatPlus(ziel, n)).filter((m) => erster && m >= erster), je = new Map(monate.map((m) => [m, monatKosten(x, m, eins)]));
      const arten = [...new Set([...je.values()].flatMap((m) => [...m.keys()]))];
      if (monate.length < 5) return { gemessen: true, leer: true, kopf: `${monatWort(ziel)}: Ob Kosten auffällig sind, lässt sich noch nicht sagen, es sind zu wenige Monate erfasst.`, zeilen: [], ziel: KOSTEN, grenze: "Wily braucht mindestens fünf Monate mit Kosten." };
      const auff = arten.map((k) => { const r = reiheMessen(monate.map((m) => ({ titel: m, wert: je.get(m).get(k) || 0, gemessen: true }))), t = r.ausreisser.find((o) => o.titel === ziel); return t ? { k, ...t, median: r.median } : null; }).filter(Boolean).sort((a, b) => Math.abs(b.ueberMedian) - Math.abs(a.ueberMedian));
      const grenze = `Verglichen mit ${monatWort(monate[0])} bis ${monatWort(monate[monate.length - 1])}. ${OHNE_LOHN}`;
      if (!auff.length) return satz(`${monatWort(ziel)}: Keine Kostenart fällt auf.`, arten.filter((k) => je.get(ziel).get(k)).map((k) => ({ text: `${kat(k)}: ${euro(je.get(ziel).get(k))}`, ziel: KOSTEN })), { ziel: KOSTEN, grenze });
      return satz(`${monatWort(ziel)}: ${zahlWort(auff.length, "Kostenart ist", "Kostenarten sind")} auffällig.`, auff.map((a) => ({ text: `${kat(a.k)}: ${euro(a.wert)}, üblich sind ${euro(a.median)}, also ${veraendert(a.ueberMedian)}`, ziel: KOSTEN })), { ziel: KOSTEN, grenze });
    },
  },
  "wi-f6": {
    titel: "Stunden je Kunde", quelle: "Wochenplan (Stunden der Schichten)", braucht: ["plan"],
    leser(x) {
      const z = zeitraum(x.f, "monat");
      if (!wochenIn(x, z).length) return satz(`${z.wort}: Dafür gibt es noch keinen Wochenplan.`, [], { ziel: MONAT });
      const fkt = (/\b(?:funktion|als) (\d{3})\b/i.exec(txt(x.f.roh || x.f.text)) || /\b(\d{3}) (?:SAS|SA|SI|BÜP|HELFER|HiBa|MO)\b/.exec(txt(x.f.roh)) || [])[1] || (/\bsas\b/i.test(txt(x.f.roh)) ? "300" : ""), mitF = fkt ? ` (Funktion ${fkt})` : "";   // S1 25.12 : « Stunden SAS bei Kunde Zwei » waren alle Funktionen
      const l = schichtenIn(x, z).filter((e) => e.wirk && e.wirk.zaehlt && istOrt(x, e.baustelle) && (!x.f.auftrag || klein(e.anr) === klein(x.f.auftrag)) && (!x.f.kunde || klein(e.kunde) === klein(x.f.kunde)) && (!fkt || txt(e.funktion).startsWith(fkt)));
      const fremd = x.f.kunde ? "" : (/\b(infrago|fwd|fsg)\b/iu.exec(txt(x.f.roh || x.f.text)) || [])[1] || "", heissen = fremd ? einmal(schichtenIn(x, z).map((e) => txt(e.kunde)).filter((k) => klein(k).includes(klein(fremd)))) : []; if (heissen.length === 1) x = { ...x, f: { ...x.f, kunde: heissen[0] } }; else if (fremd && !heissen.length) return satz(`${z.wort}: Zu ${/infrago/iu.test(fremd) ? "InfraGo" : fremd.toUpperCase() === "FWD" ? "Fwd" : fremd} steht keine Schicht im Plan.`, [], { ziel: MONAT, grenze: "Der Kunde einer Schicht kommt aus den Projekten und dem Wochenplan. Dort steht dieser Name nicht." });   // S1 25.12 : sonst kamen die Stunden aller Kunden
      const satzWort = ` ${flachWorte(x.f.roh || x.f.text)} `, ZK = einmal(schichtenIn(x, z).map((e) => txt(e.kunde)).filter((k) => k && satzWort.includes(` ${flachWorte(k)} `)));
      if (ZK.length > 1) { const S = ZK.map((k) => ({ k, h: schichtenIn(x, z).filter((e) => e.wirk && e.wirk.zaehlt && istOrt(x, e.baustelle) && txt(e.kunde) === k).reduce((s, e) => s + (Number(e.net) || 0), 0) })).sort((a, b) => b.h - a.h); return satz(`${z.wort}: ${S.map((e) => `${e.k} ${stunden(e.h)}`).join(", ")}.`, [], { ziel: MONAT, grenze: `Das sind die Stunden aus dem Wochenplan, Pausen abgezogen${z.bis > x.heute ? ", geplante Schichten zählen mit" : ""}.` }); }   // S1 24.12 : zwei Kunden nebeneinander
      const wer = x.f.kunde || x.f.auftrag || x.f.baustelle, min = (xs) => xs.reduce((s, e) => s + (Number(e.net) || 0), 0), je = (xs, von) => { const m = new Map(); for (const e of xs) { const k = von(e); m.set(k, [...(m.get(k) || []), e]); } return [...m].sort((a, b) => min(b[1]) - min(a[1])); };
      const war = l.filter((e) => e.iso <= x.heute), dann = l.filter((e) => e.iso > x.heute);
      if (!l.length) return satz(`${z.wort}: ${wer ? `Für ${wer} ist` : "Es ist"} keine Schicht${mitF} im Plan.`, [], { ziel: MONAT });
      const nachher = dann.length ? ` Geplant sind noch ${stunden(min(dann))}.` : "", ohne = l.filter((e) => !(Number(e.net) > 0)).length;
      const gruppen = wer ? je(war, (e) => txt(e.baustelle) || "ohne Baustelle") : je(war, (e) => txt(e.kunde) || "Ohne Kunde");
      return satz(wer ? `${wer} hat im Zeitraum ${z.wort} bisher ${stunden(min(war))}${mitF} bekommen.${nachher}` : `${z.wort}: bisher ${stunden(min(war))} für ${zahlWort(gruppen.filter(([k]) => k !== "Ohne Kunde").length, "Kunde", "Kunden")}.${nachher}`,
        gruppen.map(([k, xs]) => ({ text: `${k}: ${stunden(min(xs))} in ${zahlWort(xs.length, "Schicht", "Schichten")}`, ziel: MONAT })),
        { ziel: MONAT, grenze: `Das sind die Stunden aus dem Wochenplan, Pausen abgezogen.${ohne ? ` ${zahlWort(ohne, "Schicht hat", "Schichten haben")} keine Uhrzeit und zählen nicht mit.` : ""}` });
    },
  },
  "wi-f7": {
    titel: "Bilanz von Wily", quelle: "Bilanz der Woche (Momentaufnahmen der Lage)", braucht: ["wirtschaftBilanz", "file"],
    leser(x) {
      const b0 = x.q.wirtschaftBilanz, ziel = { ...LAGE, anker: "lage.bilanz-tor" };
      if (b0.keinRecht) return { gemessen: false, recht: true, kopf: "Die Bilanz von Wily ist für dein Profil nicht freigegeben.", zeilen: [], grenze: sehenKann(b0.wer, x.drole), ziel: LAGE };
      const alle = bilanzZeitraeume(b0.wochen, { jetzt: x.jetzt }) || [], w = x.f.zeit.woche, zr = x.f.zeit.genannt === "woche" ? alle.find((t) => t.woche === `${w.jahr}-W${String(w.kw).padStart(2, "0")}`) : alle[0];
      const keine = "Gerettete Stunden misst die Bilanz noch nicht: Sie zählt Fälle, keine Stunden.";
      if (!zr) return satz(x.f.zeit.genannt === "woche" && alle.length ? `Für KW ${w.kw} gibt es keine Momentaufnahme.` : "Es gibt noch keine Momentaufnahme.", [], { ziel, grenze: keine });
      let jetztFile; try { jetztFile = entscheidungen(x.welt.file); } catch { jetztFile = null; }
      const b = bilanzDerWoche(zr, { fileJetzt: jetztFile, akten: Array.isArray(x.welt.file.akten) ? x.welt.file.akten : null });
      const frei = (l) => liste(l.liste).filter((e) => { const r = txt(e.id).replace(/^kompass:/, "").split(":")[0]; return !ZWILLING_GESCHUETZT.includes(r) && !GESCHUETZT.includes(r) && r !== "arbeitsunfall"; });
      const weg = [...frei(b.angenommen), ...frei(b.verschwunden).filter((e) => e.grund !== "quelle_stumm")], akten = b.geschlossen.gelesen ? frei(b.geschlossen) : [];
      const wann = `${zr.kw ? `KW ${zr.kw}, ` : ""}${spanne(zr.von, zr.bis)}`;
      if (!b.verschwunden.gelesen) return nichtGelesen("Bilanz von Wily", "Die Aufgaben der Lage konnten gerade nicht gelesen werden.", LAGE);
      const zeilen = [...weg.map((e) => ({ text: txt(e.text) || "Fall ohne Text", ziel })), ...akten.map((e) => ({ text: `Entscheidung festgehalten: ${txt(e.text) || txt(e.grund)}`, ziel }))];
      return satz(weg.length ? `${wann}: ${zahlWort(weg.length, "Fall ist", "Fälle sind")} von der Lage verschwunden, ${weg.length === 1 ? "den" : "die"} Wily gemeldet hatte.` : `${wann}: Noch kein gemeldeter Fall ist verschwunden.`, zeilen,
        { ziel, grenze: `Ob Wily den Schaden verhindert hat, ist nicht gemessen: Man sieht nur, dass der Fall weg ist. ${keine}` });
    },
  },
  "wi-f8": {   // le total est celui de l'écran Finanzen (gesamt.erloes) ; un mois n'y est pas calculé, donc jamais dit
    titel: "Umsatz", quelle: "Statistik (Rentabilität): Erlös je Baustelle, Rechnungsausgang", ansicht: "rentab", braucht: ["wirtschaftBild"], gern: ["plan"],
    leser(x) {
      const zu = verborgen(x, "Umsatz"); if (zu) return zu;
      const { alle, meine } = karten(x), G = x.q.wirtschaftBild.gesamt || {}, l = (wasGefragt(x) ? meine : alle).filter((k) => k.erloes && k.erloes.betrag > 0).sort((a, b) => b.erloes.betrag - a.erloes.betrag);
      const ganz = wasGefragt(x) ? (l.length ? runden(l.reduce((s, k) => s + k.erloes.betrag, 0)) : 0) : G.erloes;
      if (ganz == null) return nichtGelesen("Umsatz", "Der Rechnungsausgang konnte gerade nicht gelesen werden. Das ist keine Null.", RENTAB);
      const jahre = x.q.wirtschaftBild.jahre.join(", "), kopf = `${wasGefragt(x) || "Alle Baustellen"}${jahre ? `, ${jahre} zusammen` : ""}: ${ganz ? `${euro(ganz)} Umsatz` : "noch kein Umsatz"}.`;
      const grenze = "Nenne eine Woche oder einen Monat, dann rechne ich nur diese Zeit.";
      return satz(x.f.zeit.genannt ? `Umsatz nur für diesen Zeitraum: nicht berechnet. ${kopf}` : kopf, l.length < 2 && wasGefragt(x) ? [] : l.map((k) => ({ text: `${k.titel}: ${euro(k.erloes.betrag)} (${basisWort(k)})`, ziel: RENTAB })), { ziel: RENTAB, grenze });
    },
  },
};
