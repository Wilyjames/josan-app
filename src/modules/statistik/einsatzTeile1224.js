// ============================================================
//  Z2, 24.12.2026 (COORD) — « Jede Zahl öffnet, woraus sie besteht », für die Schirme neben der Statistik : Kosten & Erlöse, Monat & Statistik,
//  Wochenbilanz. Gleicher Schalter und gleiche Liste wie FONCTIONS-1 (zahlTeile1224.js, components/ZahlAuf.jsx). REIN.
//  Nichts wird neu gerechnet : jede Zahl dieser Schirme ist eine Summe über Schichten ; hier stehen genau diese Schichten, je Kasten zusammen.
//  Lohn : je Kasten, nie je Person ; Kästen mit ein oder zwei Personen stehen zusammen, wenn das Profil keinen Verdienst je Person sieht.
// ============================================================
import { clean, fmtH } from "../../lib/format.js"; import { dayDate, isoDay } from "../../lib/dates.js";
import { SUMME, POSTEN, SPALTEN_WORT, rechnungZiel, zahlTeile } from "./zahlTeile1224.js"; import { blockDays } from "../../lib/woche.js"; import { tagZaehltAlsBaustellentag } from "../../lib/tagMarken.js"; import { sonstigeMitSeauen } from "./logic.js"; import { KLEINE_GRUPPE_AB } from "./lohnSichtbarkeit.js"; import { imZeitraum, OHNE_EINSATZ } from "./finanzenKraftstoff.js";

const ct = (x) => Math.round((+x || 0) * 100), rund = (x) => Math.round(x * 100) / 100;
/** Stunden und Anzahlen statt Geld (ZahlAuf.jsx#form). Stunden kommen in Minuten, wie im ganzen Plan. */
export const ALS_STUNDEN = (x) => `${fmtH(+x || 0)} Std.`, ALS_ZAHL = (x) => String(Math.round(+x || 0));
export const planZiel = (e, weeks, darf) => { const w = e && (weeks || [])[e.wi]; return w && darf("plan") ? { view: "plan", opt: { genau: true, weekTag: w.tag, bi: e.block } } : null; };
const tagVon = (e) => (e && e.date ? isoDay(e.date) : null);
const neueste = (a, b) => String(b.tag || "").localeCompare(String(a.tag || ""));

/** Je Kasten eine Zeile : Baustelle, erster Tag, wie viele Schichten und Personen, die Summe. */
export function jeKasten(liste, wert, { weeks = [], darf = () => true, klein = false } = {}) {
  const je = new Map(); let rest = 0, zahl = 0;
  for (const e of liste || []) {
    const w = +wert(e) || 0; if (!w) continue; const k = `${e.wi}|${e.block}|${clean(e.baustelle)}`, x = je.get(k) || { e, summe: 0, schichten: 0, personen: new Set(), tag: tagVon(e) };
    x.summe += w; x.schichten += 1; x.personen.add(clean(e.name).toLowerCase()); const t = tagVon(e); if (t && (!x.tag || t < x.tag)) x.tag = t; je.set(k, x);
  }
  const teile = [];
  for (const x of je.values()) { if (klein && x.personen.size < KLEINE_GRUPPE_AB) { rest += x.summe; zahl += 1; continue; }
    teile.push({ wort: clean(x.e.baustelle) || "—", name: true, tag: x.tag, neben: { schichten: x.schichten, personen: x.personen.size }, betrag: x.summe, ziel: planZiel(x.e, weeks, darf) }); }
  teile.sort(neueste); if (zahl) teile.push({ wort: "Kästen mit ein oder zwei Personen", betrag: rest });
  return teile;
}
/** Je Schicht eine Zeile : für eine Person ihre Baustellen, sonst die Person. */
export function jeSchicht(liste, wert, { weeks = [], darf = () => true, wer = "name" } = {}) {
  return (liste || []).filter((e) => +wert(e)).map((e) => ({ wort: clean(wer === "baustelle" ? e.baustelle : e.name) || "—", name: true, tag: tagVon(e), neben: wer === "baustelle" ? clean(e.funktion) : clean(e.baustelle), betrag: +wert(e), ziel: e.ziel ? (darf(e.ziel.view) ? e.ziel : null) : planZiel(e, weeks, darf) })).sort(neueste);
}
/** Je Rechnung eine Zeile : was von ihr in diese Schichten kam. */
export function jeRechnung(liste, G, { weeks = [], darf = () => true } = {}) {
  const je = new Map(), nrTag = new Map(((G && G.rechnungen) || []).map((r) => [clean(r.nr), clean(r.datum || r.von).slice(0, 10)])); let rest = 0;
  for (const e of liste || []) { let da = 0; for (const [nr, b] of Object.entries(((G && G.erloesQuellen) || {})[e.id] || {})) { const x = je.get(nr) || { b: 0, e, orte: new Set() }; x.b += +b || 0; da += +b || 0; x.orte.add(clean(e.baustelle)); je.set(nr, x); } rest += (+(G.erloes || {})[e.id] || 0) - da; }
  const teile = [...je].filter(([, x]) => ct(x.b)).map(([nr, x]) => ({ wort: nr === "manuell" ? "Von Hand eingetragen" : "Rechnung", nr: nr === "manuell" ? null : nr, tag: /^\d{4}-\d{2}-\d{2}$/.test(nrTag.get(nr) || "") ? nrTag.get(nr) : null, neben: [...x.orte].filter(Boolean).slice(0, 3).join(", "), betrag: rund(x.b),
    ziel: nr === "manuell" ? null : rechnungZiel(nr, darf, ((weeks || [])[x.e.wi] || {}).tag || null) })).sort(neueste);
  return ct(rest) ? [...teile, { wort: "Nicht einzeln belegt", betrag: rund(rest) }] : teile;
}
/** Unter einem Euro ist es Rundung, darüber steht es mit Namen da. */
function aufDenCent(teile, wert, wort = "Nicht einzeln belegt") { const d = ct(wert) - teile.reduce((a, t) => a + ct(t.betrag), 0); return d ? [...teile, { wort: Math.abs(d) < 100 ? "Rundung" : wort, betrag: d / 100 }] : teile; }

const SPALTE = Object.freeze({ ein: "Eingegangen", lohn: "Lohn", fuel: "Kraftstoff", aus: "Ausgaben und Pauschalen", h: "Stunden", n: "Schichten" });
export const REST = "rest", LISTE = "\u0000liste";
/**
 * KOSTEN & ERLÖSE. `auf` : { k, s } ; k = SUMME oder eine Baustelle ⇒ die Zahl der Statistik (zahlTeile) ;
 * k = « tag:2026-12-04 », « kunde:DB », « fn:SI », « monat:2026-12 », « kasten:3|1 », « kasten:3|1|2026-12-04 », LISTE (alle Schichten des Zeitraums).
 */
export function finanzenTeile(auf, darf, { q, G, pe = [], alle = null, fuE = () => 0, kostZ = () => 0, zr = {}, wortVon = (k) => k, status = null } = {}) {
  const { k, s } = auf || {}, S = q && q.res && q.res.summe; if (!k || !s) return null;
  if (s === REST) { if (!S) return null; const p = POSTEN.filter(([x]) => x !== "lohn" && x !== "kraftstoff").map(([x, w]) => ({ wort: w, betrag: x === "sonstige" ? sonstigeMitSeauen(S) : S[x] || 0, sprung: { k: SUMME, s: x } })).filter((t) => ct(t.betrag)), wert = rund(S.kosten - S.lohn - S.kraftstoff); return { titel: [null, "Übrige Kosten"], wert, teile: aufDenCent(p, wert) }; }
  if (SPALTEN_WORT[s] && s !== "lohn" || (s === "lohn" && !/^(tag|kunde|fn|monat|kasten):/.test(k) && k !== LISTE)) return zahlTeile({ ...q, k, s, darf });
  const [art, wo] = k === LISTE ? [LISTE, ""] : [k.slice(0, k.indexOf(":")), k.slice(k.indexOf(":") + 1)], weeks = (q && q.weeks) || [];
  const [wi, bi, tag] = wo.split("|"), passt = { [LISTE]: () => true, tag: (e) => tagVon(e) === wo, kunde: (e) => (e.kunde || "— ohne Kunde —") === wo, fn: (e) => (e.funktion || "—") === wo, monat: (e) => (tagVon(e) || "").slice(0, 7) === wo, kasten: (e) => String(e.wi) === wi && String(e.block) === bi && (!tag || tagVon(e) === tag) }[art];
  if (!passt) return null;
  const l = (status || (art === "monat" ? alle || pe : pe)).filter(passt), o = { weeks, darf }, titel = [art === LISTE ? null : art === "kasten" ? [clean((l[0] || {}).baustelle), tag ? wortVon(`tag:${tag}`) : ""].filter(Boolean).join(", ") : wortVon(k), SPALTE[s]];
  if (s === "ein") { const wert = l.reduce((a, e) => a + (+(G.erloes || {})[e.id] || 0), 0); return { titel, wert, teile: aufDenCent(jeRechnung(l, G, o), wert) }; }
  if (s === "h") { const min = (e) => (G.netBy && G.netBy[e.id]) || e.net; return { titel, form: ALS_STUNDEN, wert: l.reduce((a, e) => a + (+min(e) || 0), 0), teile: jeKasten(l, min, o) }; }
  if (s === "n") return { titel, form: ALS_ZAHL, wert: l.length, teile: jeKasten(l, () => 1, o) };
  if (s === "selbst") { const m = l.reduce((a, e) => ({ h: a.h + ((G.netBy && G.netBy[e.id]) || e.net) / 60, lohn: a.lohn + (+(G.lohnBy || {})[e.id] || 0), fuel: a.fuel + (+fuE(e) || 0), aus: a.aus + (+kostZ(e) || 0) }), { h: 0, lohn: 0, fuel: 0, aus: 0 }), ganz = m.lohn + m.fuel + m.aus; if (!(m.h > 0)) return null;
    return { titel: [titel[0], "Selbstkosten je Stunde"], wert: ganz / m.h, satz: { art: "geteilt", ganz, zahl: rund(m.h), wort: "Stunden" }, teile: ["lohn", "fuel", "aus"].filter((x) => ct(m[x])).map((x) => ({ wort: SPALTE[x], betrag: m[x], sprung: { k, s: x } })) }; }
  const f = { lohn: (e) => (G.lohnBy || {})[e.id], fuel: fuE, aus: kostZ }[s]; if (!f) return null;
  const ohne = s === "fuel" ? ((fuE && fuE.ohneEinsatz) || []).filter((p) => (art === "monat" ? String(p.datum).slice(0, 7) === wo : imZeitraum(p.datum, zr) && (art === LISTE || (art === "tag" ? p.datum === wo : art === "kunde" && wo === OHNE_EINSATZ)))).map((p) => ({ wort: "Kraftstoff ohne Schicht an diesem Tag", tag: p.datum || null, neben: p.baustelle, betrag: p.betrag, ziel: darf("fuel") ? { view: "fuel" } : null })) : [];
  const wert = l.reduce((a, e) => a + (+f(e) || 0), 0) + ohne.reduce((a, t) => a + t.betrag, 0);
  return { titel, wert, teile: aufDenCent([...jeKasten(l, f, { ...o, klein: s === "lohn" && !(q && q.jePerson) }).map((t) => ({ ...t, betrag: rund(t.betrag) })), ...ohne], wert) };
}

const WAS = Object.freeze({ n: "Einsätze", h: "Netto-Stunden", personen: "Mitarbeiter", tage: "Baustellen-Tage" });
/** MONAT & STATISTIK, WOCHENBILANZ : Schichten und Stunden, nie Geld. `liste` : genau die Schichten der Zahl ; `k` : « ma:… », « fn:… », « bst:… », « status:… » oder ein Wort aus `sorten`. */
export function planTeile(auf, darf, { liste = [], weeks = [], sorten = {}, schluessel = (n) => clean(n).toLowerCase(), wortVon = null } = {}) {
  const { k, s } = auf || {}; if (!k || !s) return null; const i = k.indexOf(":"), art = i < 0 ? k : k.slice(0, i), wo = i < 0 ? "" : k.slice(i + 1), so = sorten[k] || null;
  const l = so ? so.liste : art === "alle" ? liste : liste.filter({ ma: (e) => schluessel(e.name) === wo, fn: (e) => e.funktion === wo, bst: (e) => e.baustelle === wo, status: (e) => e.status === wo }[art] || (() => false)); if (!l) return null;
  const titel = [so ? null : art === "alle" ? null : wortVon ? wortVon(k, l) : wo, so ? so.wort : WAS[s]], o = { weeks, darf };
  if (s === "personen") { const je = new Map(); for (const e of l) { const n = schluessel(e.name), x = je.get(n) || { name: clean(e.name), z: 0, min: 0 }; x.z += 1; x.min += +e.net || 0; je.set(n, x); }
    return { titel, form: ALS_ZAHL, zeilenForm: ALS_STUNDEN, wert: je.size, teile: [...je].sort((a, b) => b[1].min - a[1].min).map(([n, x]) => ({ wort: x.name || "—", name: true, neben: { schichten: x.z }, betrag: x.min, sprung: { k: `ma:${n}`, s: "h" } })) }; }
  const h = s === "h", wert = h ? (e) => e.net : () => 1, summe = l.reduce((a, e) => a + (+wert(e) || 0), 0);
  return { titel, form: h ? ALS_STUNDEN : ALS_ZAHL, wert: so && so.wert != null ? so.wert : summe, teile: art === "ma" || (so && so.einzeln) ? jeSchicht(l, wert, { ...o, wer: art === "ma" ? "baustelle" : "name" }) : jeKasten(l, wert, o) };
}
/** Der Name über der Liste, aus dem Schlüssel der Zeile. */
export function zeilenWort(k, { tagWort = (t) => t, monatWort = (m) => m } = {}) {
  const i = String(k).indexOf(":"), art = String(k).slice(0, i), wo = String(k).slice(i + 1); if (i < 0) return "";
  if (art === "tag") return tagWort(wo); return art === "monat" ? monatWort(wo) : wo;
}
/** Die Kacheln von Monat & Statistik und der Wochenbilanz, die eine Sorte Schichten zählen. `doppel` zählt Personen-Tage, nicht Schichten. */
export function monatSorten(liste) {
  const je = {}; for (const e of liste || []) if (e.gm) { const k = `${e.gm}|${tagVon(e) || `${e.wi}-${e.tag}`}`; (je[k] = je[k] || []).push(e); }
  const d = Object.values(je).filter((l) => l.length > 1);
  return { kritisch: { wort: "Kritisch", liste: (liste || []).filter((e) => e.kritisch) }, auto: { wort: "Auto-Einsätze", liste: (liste || []).filter((e) => e.auto) }, doppel: { wort: "Doppel (Gemeldet)", wert: d.length, einzeln: true, liste: d.flat() } };
}
/** Die Wochenbilanz : ihre Schichten (`E`, Name = « Abgerechnet als »), ihre Tage (wie woche.js#computeWeek) und was sie nicht zählt. Eine Woche, also `wi` 0. */
export function bilanzListen({ week, E = [], ohneLn = [], alle = [], abwesend = () => false, abgelehnt = () => false } = {}) {
  const mit = (l) => l.map((e) => ({ ...e, wi: 0, date: dayDate(week && week.monday, e.tag) })), liste = mit(E), BD = blockDays(week), einzeln = true;
  const tage = (l, ziel) => mit(l.map((x) => ({ block: x.block, tag: x.tag, name: x.name, baustelle: x.uhrzeit || "", ...(ziel ? { ziel } : {}) })));
  return { liste, sorten: { tage: { wort: "Baustellen-Tage", einzeln, liste: tage(BD.filter((b) => tagZaehltAlsBaustellentag(week.blocks[b.block], b.tag))) }, erfolgreich: { wort: "Erfolgreich", einzeln, liste: tage(BD.filter((b) => b.status === "Erfolgreich")) },
    kritisch: { wort: "Kritisch", einzeln, liste: tage(BD.filter((b) => b.kritisch)) }, doppel: monatSorten(mit(alle)).doppel, ohneLn: { wort: "ohne LN", einzeln, liste: tage(ohneLn, { view: "ln", opt: { genau: true, weekTag: week && week.tag } }) },
    abwesend: { wort: "Abwesend (nicht gezählt)", einzeln, liste: mit(alle.filter((e) => abwesend(e))) }, abgelehnt: { wort: "Abgelehnt (nicht gezählt)", einzeln, liste: mit(alle.filter((e) => !abwesend(e) && abgelehnt(e))) } } };
}
