// ============================================================
//  A1 · 24.12.2026 — DIE ÜBRIGEN PLAN-AUFTRÄGE VON WILY : einplanen an mehreren Tagen, Posten anlegen, Uhrzeit ändern, Funktion ändern, Schicht absagen.
//  Dieselbe Tür wie « Plane … », « Tausche … » und « Nimm … aus dem Plan » (planTuer.js) : nichts ohne das Ja, ein abgeschlossener Monat bewegt
//  sich nicht, jede Person wird an ihrem neuen Platz geprüft, alle Änderungen einer Woche gehen in EINEM Schritt oder gar nicht, der Server
//  bestätigt, die Spur nennt, wer Ja gesagt hat, und das Rückgängig stellt den genauen Stand wieder her.
//
//  `beginn` und `ende` sind die Uhrzeiten ; `von` ist in jeder Tür die Person, die Ja gesagt hat.
//  Der Auftrag trägt nur, was gesagt wurde (`args`) und das Bild der Karte (`stand`). Vor dem Schreiben wird neu gerechnet : kommt etwas
//  anderes heraus, als die Karte gezeigt hat, wird nichts geschrieben.
// ============================================================
import { clean } from "../format.js"; import { monatSatz } from "../monatUngelesen1224.js";
import { isoDay, dayDate, monthKey, monthLabel, anzeigeTag } from "../dates.js";
import { ersterGesperrterMonat } from "../bugs947/monatsgarde.js";
import { niemandVorOrt, emptyBlock, weekEinsaetze } from "../woche.js";
import { funktionsCode } from "../funktionen.js"; import { istStornoStatus } from "../../modules/notifications/ereignisse.js";
import { zellenEntscheidung, maSuchen } from "../../modules/einsatzsteuerung/logic.js";
import { schonEingeplantAmTag } from "../../modules/antraege/logic.js";
import { planBestaetigungFuer } from "../../modules/assistent/planBestaetigt.js";
import { updaterZeuge, PLAN_UPDATER_REFUS } from "../../modules/assistent/planUpdaterWarten.js";
import { NAMEN, tuerPruefen, wirf } from "./planTausch.js";

const R = (code, text) => Object.freeze({ code, text }), nein = (refus, mehr = {}) => ({ ok: false, refus, ...mehr }), klein = (s) => clean(s).toLowerCase();
const kopie = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
export const ORDRE_REFUS = Object.freeze({
  unbekannt: R("person_unbekannt", "Diesen Namen gibt es nicht, oder er gehört mehreren Mitarbeitern."),
  ohne_tag: R("ohne_tag", "An welchem Tag?"), keine_woche: R("keine_woche", "Für diesen Tag gibt es keine Woche im Plan."),
  ohne_tuer: R("ohne_tuer", "Die Prüfung der Einplanung ist hier nicht erreichbar; es wird nichts geschrieben."),
  geaendert: R("geaendert", "Der Plan hat sich seitdem geändert. Es wurde nichts geschrieben. Frag bitte noch einmal."),
  schon: R("schon", "Das steht schon so im Plan."),
});
export const istOrdre = (a) => !!a && clean(a.was) === "ordre";
export const ART = Object.freeze({ EINPLANEN: "einplanen", POSTEN: "posten", ZEIT: "zeit", FUNKTION: "funktion", ABSAGEN: "absagen", WIEDER: "wieder", POSTEN_WEG: "posten_weg", MATERIAL: "material" });

// ---- finden ------------------------------------------------------------------------------
/** Woche und Tag eines Datums ; `null` : keine solche Woche im Plan. */
export function wochenTag(weeks, iso) {
  for (const [wi, w] of (weeks || []).entries()) for (let d = 0; d < 7; d += 1) if (w && isoDay(dayDate(w.monday, d)) === iso) return { wi, d, week: w };
  return null;
}
const beginn = (u) => { const m = /(\d{1,2})(?:[:.](\d{2}))?/.exec(clean(u)); return m ? Number(m[1]) + Number(m[2] || 0) / 60 : null; };
/** « N » ab 18 Uhr oder vor 4 Uhr, « F » bis 12 Uhr, sonst « S » ; ohne Uhrzeit : "". */
export const spurDer = (uhr) => { const b = beginn(uhr); return b == null ? "" : b >= 18 || b < 4 ? "N" : b < 12 ? "F" : "S"; };
const passtSpur = (uhr, s) => { const x = spurDer(uhr); return !s || (s === "T" ? x === "F" || x === "S" : x === s); };
/** Die Schichten einer Baustelle an einem Tag, ohne die abgesagten : [{ bi, b, D, titel, uhr }]. */
export function schichtenAmTag(week, ort, d, { schicht = "", beginn: von = "", ende: bis = "" } = {}) {
  return ((week && week.blocks) || []).map((b, bi) => ({ b, bi, D: ((b && b.days) || [])[d] || {}, titel: clean(((b && b.titles) || [])[d]) }))
    .filter((x) => x.b && x.titel && klein(x.titel) === klein(ort) && !niemandVorOrt(x.D.status)).map((x) => ({ ...x, uhr: clean(x.D.uhrzeit) }))
    .filter((x) => passtSpur(x.uhr, schicht) && (!von || uhrGleich(x.uhr, von, bis)));
}
const min = (s) => { const m = /^(\d{1,2})(?:[:.](\d{2}))?$/.exec(clean(s)); return m ? (Number(m[1]) % 24) * 60 + Number(m[2] || 0) : null; };
export const uhrTeile = (u) => { const m = /(\d{1,2}(?:[:.]\d{2})?)\s*(?:-|–|bis)\s*(\d{1,2}(?:[:.]\d{2})?)/.exec(clean(u)); return m ? { von: min(m[1]), bis: min(m[2]) } : null; };
const uhrGleich = (u, von, bis) => { const t = uhrTeile(u); return !!t && t.von === min(von) && (!bis || t.bis === min(bis)); };
const hm = (m) => { const x = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };
const gleicheFn = (a, b) => { const x = funktionsCode(a), y = funktionsCode(b); return x && y ? x === y : klein(a) === klein(b); };
const leer = (z) => !z || (!clean(z.gemeldet) && !clean(z.abgerechnet));
const leereZeile = () => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

// ---- ändern : eine Liste kleiner Änderungen, vorwärts und rückwärts ----------------------
//  { k: "tag", bi, d, feld, vor, neu } · { k: "zelle", bi, pi, d, patch, davor } · { k: "zeile", bi, pi, zeile } · { k: "kasten", bi, kasten }
const zelle = (w, a) => { const p = (((w.blocks || [])[a.bi] || {}).pers || [])[a.pi]; return p && p.perDay ? p.perDay[a.d] : null; };
const kern = (b) => JSON.stringify([(b.titles || []).map(clean), (b.days || []).map((D) => [clean(D && D.uhrzeit), clean(D && D.status)]), (b.pers || []).map((p) => (p.perDay || []).map((z) => [...NAMEN, "funktion"].map((k) => clean((z || {})[k]))))]);
const traegtZelle = (c, a) => !!c && Object.entries(a.patch).every(([k, v]) => clean(c[k]) === clean(v));
const MAT_FELDER = ["tag", "name", "menge", "artikelId", "einheit", "status"];   // eine Materialzeile einer Schicht (FONCTIONS-1, 25.12.)
const PRUEFE = {
  tag: (w, a) => { const D = (((w.blocks || [])[a.bi] || {}).days || [])[a.d]; return !!D && clean(D[a.feld]) === clean(a.vor); },
  zelle: (w, a) => { const c = zelle(w, a); return !!c && a.davor.every(([k, , v]) => clean(c[k]) === clean(v)); },
  zeile: (w, a) => { const b = (w.blocks || [])[a.bi]; return !!b && (b.pers || []).length === a.pi; },
  kasten: (w, a) => (w.blocks || []).length === a.bi, mat: (w, a) => { const b = (w.blocks || [])[a.bi]; return !!b && (b.mat || []).length === a.mi; },
};
const TU = {
  tag: (w, a) => { w.blocks[a.bi].days[a.d][a.feld] = a.neu; }, zelle: (w, a) => { Object.assign(zelle(w, a), a.patch); },
  zeile: (w, a) => { const b = w.blocks[a.bi]; b.pers = [...(b.pers || []), kopie(a.zeile)]; }, kasten: (w, a) => { w.blocks.push(kopie(a.kasten)); }, mat: (w, a) => { const b = w.blocks[a.bi]; b.mat = [...(b.mat || []), kopie(a.zeile)]; },
};
const NOCH = {
  tag: (w, a) => PRUEFE.tag(w, { ...a, vor: a.neu }), zelle: (w, a) => traegtZelle(zelle(w, a), a),
  zeile: (w, a) => { const b = (w.blocks || [])[a.bi]; return !!b && (b.pers || []).length === a.pi + 1 && a.zeile.perDay.every((z, d) => ["funktion", ...NAMEN].every((k) => clean(z[k]) === clean(((b.pers[a.pi].perDay || [])[d] || {})[k]))); },
  kasten: (w, a) => (w.blocks || []).length === a.bi + 1 && kern(w.blocks[a.bi]) === a.kern,
  mat: (w, a) => { const m = ((w.blocks || [])[a.bi] || {}).mat || [], z = m[a.mi]; return m.length === a.mi + 1 && MAT_FELDER.every((k) => clean(z[k]) === clean(a.zeile[k])); },
};
const HEIM = {
  tag: (w, a) => { w.blocks[a.bi].days[a.d][a.feld] = a.vor; }, zelle: (w, a) => { const c = zelle(w, a); for (const [k, da, v] of a.davor) { if (da) c[k] = v; else delete c[k]; } },
  zeile: (w, a) => { w.blocks[a.bi].pers.pop(); }, kasten: (w) => { w.blocks.pop(); }, mat: (w, a) => { w.blocks[a.bi].mat.pop(); },
};
/** Eine Liste auf eine Woche (sie wird verändert). `false` : nicht alles passt, nichts ist geschehen. */
function vor(w, l) { const probe = kopie({ blocks: w.blocks }); for (const a of l) { if (!PRUEFE[a.k](probe, a)) return false; TU[a.k](probe, a); } for (const a of l) TU[a.k](w, a); return true; }
function heim(w, l) {
  const r = [...l].reverse(), probe = kopie({ blocks: w.blocks });
  for (const a of r) { if (!NOCH[a.k](probe, a)) return false; HEIM[a.k](probe, a); }
  for (const a of r) HEIM[a.k](w, a); return true;
}
/** Die Woche, wie sie mit diesen Änderungen wäre (Kopie). */
export function wocheMit(week, l) { const w = { ...week, blocks: kopie(week.blocks || []) }; return vor(w, l) ? w : null; }
const setze = (c, patch) => ({ patch, davor: Object.keys(patch).map((k) => [k, Object.prototype.hasOwnProperty.call(c, k), c[k] === undefined ? null : c[k]]) });

// ---- rechnen, ohne zu schreiben ----------------------------------------------------------
const spurZeile = (x, mehr) => ({ bi: x.bi, d: x.d, baustelle: x.titel, ...mehr });
function tageDer(weeks, iso) {
  const l = (iso || []).map((i) => ({ iso: i, ...(wochenTag(weeks, i) || {}) })); if (!l.length) return nein(ORDRE_REFUS.ohne_tag);
  const weg = l.find((x) => !x.week); if (weg) return nein(R("keine_woche", `Für den ${anzeigeTag(weg.iso)} gibt es keine Woche im Plan.`)); if (new Set(l.map((x) => x.wi)).size > 1) return nein(R("mehrere_wochen", "Bitte eine Woche nach der anderen.")); return { ok: true, l, wi: l[0].wi, week: l[0].week };
}
const uhrText = (l) => [...new Set(l.map((x) => x.uhr || "ohne Uhrzeit"))].join(" und ");
const keine = (ort, iso) => R("keine_schicht", `Am ${anzeigeTag(iso)} steht ${ort} nicht im Plan.`);
const eine = (l, ort, iso, sache = "Schicht") => (l.length === 1 ? null : l.length ? R("mehrere_schichten", `Am ${anzeigeTag(iso)} gibt es in ${ort} mehrere Schichten: ${uhrText(l)}. Nenn bitte die Uhrzeit dazu.`) : keine(ort, iso, sache));
/** Ein neuer Kasten für diese Tage, mit seinen Zeilen. */
function neuerKasten(ort, tage, uhr, zeilen, vorbild) {
  const b = emptyBlock(); if (vorbild && clean(vorbild.addr)) b.addr = vorbild.addr;
  for (const d of tage) { b.titles[d] = ort; b.days[d] = { ...b.days[d], uhrzeit: uhr }; const V = vorbild && (vorbild.days || []).find((D) => clean(D && D.kunde)); if (V) for (const f of ["kunde", "anr", "pnr", "ap", "tp"]) if (clean(V[f])) b.days[d][f] = V[f]; }
  for (const f of zeilen) { const z = leereZeile(); for (const d of tage) z.perDay[d] = { ...z.perDay[d], funktion: f }; b.pers.push(z); } return b;
}
const vorbildDer = (week, ort) => ((week && week.blocks) || []).find((b) => b && (b.titles || []).some((t) => klein(t) === klein(ort))) || null;

function posten({ T, a }) {
  const ort = clean(a.ort), l = [], info = [], offen = [], n = Math.max(1, Math.min(20, Number(a.anzahl) || 1)), uhr = clean(a.beginn) && clean(a.ende) ? `${a.beginn}-${a.ende}` : "", neu = [];
  for (const t of T.l) { const s = schichtenAmTag(t.week, ort, t.d, a); if (s.length > 1) return nein(eine(s, ort, t.iso)); if (!s.length) neu.push(t); else offen.push({ ...t, ...s[0] }); }
  if (neu.length && !uhr) return nein(keine(ort, neu[0].iso), { iso: neu[0].iso });
  const je = new Map(); for (const x of offen) je.set(x.bi, [...(je.get(x.bi) || []), x]);
  for (const [bi, tage] of je) for (let i = 0; i < n; i += 1) { const z = leereZeile(); for (const x of tage) z.perDay[x.d] = { ...z.perDay[x.d], funktion: a.funktion }; l.push({ k: "zeile", bi, pi: (T.week.blocks[bi].pers || []).length + i, zeile: z }); }
  if (neu.length) l.push({ k: "kasten", bi: T.week.blocks.length, kasten: neuerKasten(ort, neu.map((t) => t.d), uhr, Array(n).fill(a.funktion), vorbildDer(T.week, ort)) });
  for (const t of T.l) { const x = offen.find((o) => o.iso === t.iso); info.push({ iso: t.iso, uhr: x ? x.uhr : uhr, neu: !x }); }
  return { l, info, spuren: T.l.map((t) => { const x = offen.find((o) => o.iso === t.iso); return spurZeile({ bi: x ? x.bi : T.week.blocks.length, d: t.d, titel: ort }, { aktion: "schicht_geaendert", vorher: null, nachher: `${n} × ${a.funktion}` }); }) };
}

/** Eine Person an mehreren Tagen. Freie Zeile mit ihrer Funktion ; sonst ein Posten mehr. Steht sie schon woanders : nur mit `versetzen`. */
function einplanen({ T, a, stammdaten, darf }) {
  const m = maSuchen(stammdaten, clean(a.person)); if (m.length !== 1) return nein(ORDRE_REFUS.unbekannt); const ma = m[0], name = clean(ma.name), id = clean(ma.id), ort = clean(a.ort), uhr = clean(a.beginn) && clean(a.ende) ? `${a.beginn}-${a.ende}` : "";
  const l = [], info = [], spuren = [], neu = [], dazu = new Map(); let grund = null;
  const urteil = (datum, fn, zelleVon = {}) => zellenEntscheidung({ zelle: { ...zelleVon, funktion: fn }, feld: "gemeldet", wert: name, stammdaten, funktion: fn, zweitfunktion: clean(zelleVon.zweitfunktion), tuer: (_m, f, n, zf) => darf(n, datum, f, zf) || {} });
  for (const t of T.l) {
    const datum = dayDate(t.week.monday, t.d), alt = [];
    (t.week.blocks || []).forEach((b, bi) => { if (!b || niemandVorOrt((((b.days || [])[t.d]) || {}).status)) return; (b.pers || []).forEach((p, pi) => { const z = p && p.perDay ? p.perDay[t.d] : null; if (z && ((clean(z.maId) && clean(z.maId) === id) || (!clean(z.maId) && klein(z.gemeldet) === klein(name)) || (clean(z.abMaId) ? clean(z.abMaId) === id : klein(z.abgerechnet) === klein(name)))) alt.push({ bi, pi, z, titel: clean((b.titles || [])[t.d]), uhr: clean(((b.days || [])[t.d] || {}).uhrzeit) }); }); });
    const s = Number.isInteger(a.bi) ? schichtenAmTag(t.week, ort, t.d).filter((x) => x.bi === a.bi) : schichtenAmTag(t.week, ort, t.d, a); if (s.length > 1) return nein(eine(s, ort, t.iso)); const da = s[0] || null;
    if (da && alt.some((x) => x.bi === da.bi)) return nein(R("doppelt", `${name} steht am ${anzeigeTag(t.iso)} schon in ${ort}.`));
    if (!da && !uhr) return nein(keine(ort, t.iso), { iso: t.iso });
    if (alt.length && !a.versetzen) return nein(R("doppelt", `${name} ist am ${anzeigeTag(t.iso)} schon eingeplant: ${alt[0].titel}${alt[0].uhr ? `, ${alt[0].uhr}` : ""}.`), { iso: t.iso, wo: alt[0].titel });
    if (alt.length > 1) return nein(R("mehrere_schichten", `${name} hat am ${anzeigeTag(t.iso)} mehrere Schichten. Das änderst du bitte im Plan selbst.`));
    if (alt.length && clean(alt[0].z.abgerechnet) && clean(alt[0].z.gemeldet) && klein(alt[0].z.abgerechnet) !== klein(alt[0].z.gemeldet)) return nein(R("vertreten", "In dieser Zeile ist schon jemand anderes abgerechnet. Das änderst du im Wochenplan selbst."));
    for (const x of alt) { const patch = Object.fromEntries(NAMEN.filter((k) => clean(x.z[k])).map((k) => [k, ""])); l.push({ k: "zelle", bi: x.bi, pi: x.pi, d: t.d, ...setze(x.z, patch) }); spuren.push(spurZeile({ bi: x.bi, d: t.d, titel: x.titel }, { aktion: "schicht_entfernt", vorher: name, nachher: null, funktion: clean(x.z.funktion), pi: x.pi })); }
    if (!da) { neu.push({ ...t, alt }); continue; }
    const frei = (da.b.pers || []).map((p, pi) => ({ pi, z: p && p.perDay ? p.perDay[t.d] : null })).filter((x) => x.z && leer(x.z) && clean(x.z.funktion) && (!a.funktion || gleicheFn(x.z.funktion, a.funktion)));
    let platz = null; for (const x of [...frei].sort((p, q) => Number(!!alt[0] && gleicheFn(q.z.funktion, alt[0].z.funktion)) - Number(!!alt[0] && gleicheFn(p.z.funktion, alt[0].z.funktion)))) { const e = urteil(datum, clean(x.z.funktion), x.z); if (e.erlaubt) { platz = { ...x, e }; break; } grund = grund || e; }
    if (platz) { const patch = Object.fromEntries(NAMEN.filter((k) => k in platz.e.patch).map((k) => [k, platz.e.patch[k]])); l.push({ k: "zelle", bi: da.bi, pi: platz.pi, d: t.d, ...setze(platz.z, patch) });
      info.push({ iso: t.iso, uhr: da.uhr, funktion: clean(platz.z.funktion), bi: da.bi, pi: platz.pi, d: t.d, alt }); spuren.push(spurZeile({ bi: da.bi, d: t.d, titel: ort }, { aktion: "schicht_zugewiesen", vorher: null, nachher: name, funktion: clean(platz.z.funktion) })); continue; }
    if (frei.length && a.funktion) return nein(motiv(grund, name));
    const key = da.bi; dazu.set(key, [...(dazu.get(key) || []), { ...t, ...da, alt }]);
  }
  const fn = (tage, da) => {   // die gesagte Funktion ; sonst die bisherige ; sonst die der Zeilen dort
    const l2 = a.funktion ? [a.funktion] : [...new Set([...tage.flatMap((t) => t.alt.map((x) => clean(x.z.funktion))), ...(a.funktionen || []), ...((da && da.pers) || []).flatMap((p) => tage.map((t) => clean((p.perDay[t.d] || {}).funktion)))].filter(Boolean))];
    for (const f of l2) { const e = tage.map((t) => urteil(dayDate(t.week.monday, t.d), f)); if (e.every((x) => x.erlaubt)) return { f, patch: e[0].patch }; grund = grund || e.find((x) => !x.erlaubt); } return null;
  };
  const namen = (p) => Object.fromEntries(NAMEN.filter((k) => k in p).map((k) => [k, p[k]]));
  for (const [bi, tage] of dazu) { const f = fn(tage, T.week.blocks[bi]); if (!f) return nein(motiv(grund, name));
    // steht die Person in diesem Kasten schon an anderen Tagen mit dieser Funktion, kommt der Tag in ihre Zeile, nicht in eine zweite
    const eigene = (T.week.blocks[bi].pers || []).findIndex((p) => p && p.perDay && tage.every((t) => leer(p.perDay[t.d]) && !clean((p.perDay[t.d] || {}).funktion)) && p.perDay.some((c) => c && clean(c.maId) === id && gleicheFn(c.funktion, f.f)) && p.perDay.every((c) => !c || leer(c) || clean(c.maId) === id));
    if (eigene >= 0) { for (const t of tage) { const c = T.week.blocks[bi].pers[eigene].perDay[t.d] || {}; l.push({ k: "zelle", bi, pi: eigene, d: t.d, ...setze(c, { funktion: f.f, ...namen(f.patch) }) }); info.push({ iso: t.iso, uhr: t.uhr, funktion: f.f, bi, pi: eigene, d: t.d, alt: t.alt, dazu: true }); spuren.push(spurZeile({ bi, d: t.d, titel: ort }, { aktion: "schicht_zugewiesen", vorher: null, nachher: name, funktion: f.f })); } continue; }
    const z = leereZeile(), pi = (T.week.blocks[bi].pers || []).length; for (const t of tage) z.perDay[t.d] = { ...z.perDay[t.d], funktion: f.f, ...namen(f.patch) }; l.push({ k: "zeile", bi, pi, zeile: z });
    for (const t of tage) { info.push({ iso: t.iso, uhr: t.uhr, funktion: f.f, bi, pi, d: t.d, alt: t.alt, dazu: true }); spuren.push(spurZeile({ bi, d: t.d, titel: ort }, { aktion: "schicht_zugewiesen", vorher: null, nachher: name, funktion: f.f })); } }
  if (neu.length) { const f = fn(neu, vorbildDer(T.week, ort)); if (!f) return nein(motiv(grund, name)); const bi = T.week.blocks.length, k = neuerKasten(ort, neu.map((t) => t.d), uhr, [f.f], vorbildDer(T.week, ort)); for (const t of neu) Object.assign(k.pers[0].perDay[t.d], namen(f.patch)); l.push({ k: "kasten", bi, kasten: k });
    for (const t of neu) { info.push({ iso: t.iso, uhr, funktion: f.f, bi, pi: 0, d: t.d, alt: t.alt, neu: true }); spuren.push(spurZeile({ bi, d: t.d, titel: ort }, { aktion: "schicht_zugewiesen", vorher: null, nachher: name, funktion: f.f })); } }
  return { l, info: info.sort((x, y) => x.iso.localeCompare(y.iso)), spuren, person: name, maId: id };
}
const motiv = (e, name) => { const g = e && e.gruende && e.gruende[0]; return R((g && g.code) || "tuer_verweigert", g && g.text ? `${name}: ${g.ablaufAm ? `${g.text}: gilt nur bis ${anzeigeTag(g.ablaufAm)}.` : g.fehlt ? `${g.text} fehlt.` : g.text}` : `Die Prüfung der Einplanung lässt ${name} dort nicht zu.`); };

/** Uhrzeit : `verschieben` (Dauer bleibt), nur Beginn, nur Ende, oder beides. */
function zeit({ T, a }) {
  const l = [], info = [], spuren = [], ort = clean(a.ort);
  for (const t of T.l) {
    const s = schichtenAmTag(t.week, ort, t.d, { schicht: a.schicht }).filter((y) => !Number.isInteger(a.bi) || y.bi === a.bi), e = eine(s, ort, t.iso); if (e) return nein(e, { iso: t.iso }); const x = s[0], u = uhrTeile(x.uhr); let von = min(a.beginn), bis = min(a.ende);
    if (von == null && bis == null) return nein(R("ohne_zeit", "Auf welche Uhrzeit?")); if ((von == null || bis == null) && !u) return nein(R("ohne_zeit", `Am ${anzeigeTag(t.iso)} steht in ${ort} noch keine Uhrzeit. Nenn bitte Beginn und Ende.`));
    if (bis == null) bis = a.nurBeginn ? u.bis : von + (((u.bis - u.von) % 1440) + 1440) % 1440; if (von == null) von = u.von; const neu = `${hm(von)}-${hm(bis)}`; if (u && u.von === ((von % 1440) + 1440) % 1440 && u.bis === ((bis % 1440) + 1440) % 1440) continue;
    l.push({ k: "tag", bi: x.bi, d: t.d, feld: "uhrzeit", vor: x.D.uhrzeit || "", neu }); info.push({ iso: t.iso, uhr: neu, vorher: x.uhr, bi: x.bi, d: t.d }); spuren.push(spurZeile({ bi: x.bi, d: t.d, titel: ort }, { aktion: "schicht_geaendert", vorher: x.uhr || null, nachher: neu, feld: "uhrzeit" }));
  }
  return l.length ? { l, info, spuren } : nein(ORDRE_REFUS.schon);
}
function funktion({ T, a, stammdaten, darf }) {
  const m = maSuchen(stammdaten, clean(a.person)); if (m.length !== 1) return nein(ORDRE_REFUS.unbekannt); const ma = m[0], name = clean(ma.name), id = clean(ma.id), l = [], info = [], spuren = [];
  for (const t of T.l) {
    const da = []; (t.week.blocks || []).forEach((b, bi) => { if (!b || (Number.isInteger(a.bi) && a.bi !== bi) || niemandVorOrt((((b.days || [])[t.d]) || {}).status) || (clean(a.ort) && klein((b.titles || [])[t.d]) !== klein(a.ort))) return; (b.pers || []).forEach((p, pi) => { const z = p && p.perDay ? p.perDay[t.d] : null; if (z && !leer(z) && (clean(z.abMaId || z.maId) ? clean(z.abMaId || z.maId) === id : klein(z.abgerechnet || z.gemeldet) === klein(name))) da.push({ bi, pi, z, titel: clean((b.titles || [])[t.d]), uhr: clean(((b.days || [])[t.d] || {}).uhrzeit) }); }); });
    if (da.length !== 1) return nein(da.length ? R("mehrere_schichten", `${name} hat am ${anzeigeTag(t.iso)} mehrere Schichten. Nenn bitte die Baustelle dazu.`) : R("nicht_geplant", `${name} ist am ${anzeigeTag(t.iso)}${clean(a.ort) ? ` in ${a.ort}` : ""} nicht eingeplant.`), { iso: t.iso });
    const x = da[0]; if (gleicheFn(x.z.funktion, a.funktion)) continue; const u = darf(name, dayDate(t.week.monday, t.d), a.funktion, clean(x.z.zweitfunktion)) || {}; if (!u.erlaubt) return nein(motiv(u, name));
    l.push({ k: "zelle", bi: x.bi, pi: x.pi, d: t.d, ...setze(x.z, { funktion: a.funktion }) }); info.push({ iso: t.iso, uhr: x.uhr, vorher: clean(x.z.funktion), funktion: a.funktion, baustelle: x.titel, bi: x.bi, d: t.d }); spuren.push(spurZeile({ bi: x.bi, d: t.d, titel: x.titel }, { aktion: "schicht_geaendert", vorher: clean(x.z.funktion) || null, nachher: a.funktion, feld: "funktion", person: name }));
  }
  return l.length ? { l, info, spuren, person: name, maId: id } : nein(ORDRE_REFUS.schon);
}
function absagen({ T, a }) {
  const l = [], info = [], spuren = [], ort = clean(a.ort);
  for (const t of T.l) {
    const s = schichtenAmTag(t.week, ort, t.d, a); if (!s.length) return nein(keine(ort, t.iso), { iso: t.iso });
    for (const x of s) { const leute = weekEinsaetze(t.week).filter((e) => e && e.block === x.bi && e.tag === t.d); l.push({ k: "tag", bi: x.bi, d: t.d, feld: "status", vor: x.D.status || "", neu: "Storniert" }); info.push({ iso: t.iso, uhr: x.uhr, bi: x.bi, d: t.d, leute: [...new Set(leute.map((e) => clean(e.name)).filter(Boolean))] }); spuren.push(spurZeile({ bi: x.bi, d: t.d, titel: ort }, { aktion: "schicht_status_geaendert", vorher: clean(x.D.status) || "geplant", nachher: "Storniert" })); }
  }
  return { l, info, spuren };
}
/** Offene Posten wegnehmen (A1 25.12.) : nur Zeilen ohne Namen, die letzten zuerst ; wer eingeplant ist, bleibt. */
function postenWeg({ T, a }) {
  const l = [], info = [], spuren = [], ort = clean(a.ort), n = Math.max(1, Number(a.anzahl) || 1);
  for (const t of T.l) {
    const s = schichtenAmTag(t.week, ort, t.d, a); if (!s.length) return nein(keine(ort, t.iso), { iso: t.iso }); const offen = s.flatMap((x) => (x.b.pers || []).map((p, pi) => ({ bi: x.bi, pi, uhr: x.uhr, z: p && p.perDay ? p.perDay[t.d] : null }))).filter((x) => x.z && leer(x.z) && clean(x.z.funktion) && (!a.funktion || gleicheFn(x.z.funktion, a.funktion)));
    if (offen.length < n) return nein(R("nichts_offen", offen.length ? `In ${ort} ${offen.length === 1 ? "ist" : "sind"} am ${anzeigeTag(t.iso)} nur ${offen.length} Posten offen.` : `In ${ort} ist am ${anzeigeTag(t.iso)} kein solcher Posten offen.`), { iso: t.iso });
    for (const x of offen.slice(-n)) { const f = clean(x.z.funktion); l.push({ k: "zelle", bi: x.bi, pi: x.pi, d: t.d, ...setze(x.z, { funktion: "" }) }); info.push({ iso: t.iso, uhr: x.uhr, bi: x.bi, d: t.d, funktion: f }); spuren.push(spurZeile({ bi: x.bi, d: t.d, titel: ort }, { aktion: "schicht_geaendert", vorher: f, nachher: null, feld: "funktion" })); }
  }
  return { l, info, spuren };
}
/** Eine abgesagte Schicht findet doch statt (A1 25.12.) : der Status geht auf « geplant » zurück, wie von Hand. Wer dort steht und an dem Tag inzwischen woanders arbeitet, hält den Auftrag auf. */
function wieder({ T, a }) {
  const l = [], info = [], spuren = [], ort = clean(a.ort);
  for (const t of T.l) {
    const s = (t.week.blocks || []).map((b, bi) => ({ bi, D: ((b && b.days) || [])[t.d] || {}, titel: clean(((b && b.titles) || [])[t.d]) })).filter((x) => x.titel && klein(x.titel) === klein(ort) && istStornoStatus(x.D.status) && passtSpur(clean(x.D.uhrzeit), a.schicht)); if (!s.length) return nein(R("nicht_abgesagt", `In ${ort} ist am ${anzeigeTag(t.iso)} keine Schicht abgesagt.`), { iso: t.iso });
    for (const x of s) {
      const leute = weekEinsaetze(t.week).filter((e) => e && e.block === x.bi && e.tag === t.d); for (const e of leute) { const wo = clean(e.name) && schonEingeplantAmTag(t.week, { block: x.bi, pi: e.pi, tag: t.d }, e.name, e.maId); if (wo) return nein(R("doppelt", `${clean(e.name)} arbeitet am ${anzeigeTag(t.iso)} inzwischen woanders: ${wo}.`), { iso: t.iso }); }
      l.push({ k: "tag", bi: x.bi, d: t.d, feld: "status", vor: x.D.status || "", neu: "geplant" }); info.push({ iso: t.iso, uhr: clean(x.D.uhrzeit), bi: x.bi, d: t.d, leute: [...new Set(leute.map((e) => clean(e.name)).filter(Boolean))] }); spuren.push(spurZeile({ bi: x.bi, d: t.d, titel: ort }, { aktion: "schicht_status_geaendert", vorher: clean(x.D.status), nachher: "geplant" }));
    }
  }
  return { l, info, spuren };
}
/** Die Mitteilung « findet nicht statt » gilt nicht mehr : sie wird eingezogen, wie von Hand. */
async function stornoEinziehen(week, wi, r) {
  try { const [{ notificationsRepository }, { hinfaelligeStornoNotifs }] = await Promise.all([import("../../modules/notifications/repository.js"), import("../../modules/notifications/ereignisse.js")]);
    for (const i of r.info) for (const id of new Set(weekEinsaetze(week).filter((e) => e && e.block === i.bi && e.tag === i.d).map((e) => clean(e.maId)).filter(Boolean))) await notificationsRepository.zurueckziehenAlle(hinfaelligeStornoNotifs(await notificationsRepository.list({ art: "ma", id }), { wi, weekTag: r.weekTag, block: i.bi, tag: i.d })); } catch { /* der Plan ist schon zurück */ }
}
/** Material in Schichten vormerken : `zeilen` = [{ bi, d, zeile }], der Bedarf eines Sicherungsplans (projektierung/bedarfLager.js#lagerMeldung). */
function material({ T, a }) {
  const l = [], je = new Map(), wo = []; for (const x of a.zeilen || []) { const b = (T.week.blocks || [])[x.bi]; if (!b || !clean((b.titles || [])[x.d]) || niemandVorOrt((((b.days || [])[x.d]) || {}).status)) return nein(ORDRE_REFUS.geaendert); const mi = je.get(x.bi) ?? (b.mat || []).length; je.set(x.bi, mi + 1); l.push({ k: "mat", bi: x.bi, mi, zeile: { ...x.zeile, tag: x.d } }); const w = wo.find((y) => y.bi === x.bi && y.d === x.d); if (w) w.n += 1; else wo.push({ bi: x.bi, d: x.d, n: 1, titel: clean(b.titles[x.d]) }); }
  return l.length ? { l, info: [], spuren: wo.map((x) => spurZeile(x, { aktion: "schicht_geaendert", vorher: null, nachher: `${x.n} Artikel vorgemerkt`, feld: "material" })) } : nein(ORDRE_REFUS.schon);
}
const RECHNE = { [ART.EINPLANEN]: einplanen, [ART.POSTEN]: posten, [ART.ZEIT]: zeit, [ART.FUNKTION]: funktion, [ART.ABSAGEN]: absagen, [ART.WIEDER]: wieder, [ART.POSTEN_WEG]: postenWeg, [ART.MATERIAL]: material };
/** Das Bild der Karte : steht später etwas anderes da, wird nichts geschrieben. */
const bild = (l) => JSON.stringify(l.map((a) => (a.k === "tag" ? [a.k, a.bi, a.d, a.feld, clean(a.vor), a.neu] : a.k === "zelle" ? [a.k, a.bi, a.pi, a.d, a.patch, a.davor.map(([, , v]) => clean(v))] : a.k === "zeile" ? [a.k, a.bi, a.pi, a.zeile.perDay.map((z) => clean(z.funktion) + clean(z.gemeldet))] : a.k === "mat" ? [a.k, a.bi, a.mi, MAT_FELDER.map((k) => clean(a.zeile[k]))] : [a.k, a.bi, a.kasten.titles, a.kasten.pers.length])));

/** Was geschrieben würde, rein : `{ ok, wi, weekTag, l, info, spuren, stand }` oder ein Grund. */
export function ordreVorbereiten({ weeks, args, stammdaten, darf } = {}) {
  const a = args || {}, f = RECHNE[clean(a.art)]; if (!f) return nein(ORDRE_REFUS.ohne_tuer); if ((a.art === ART.EINPLANEN || a.art === ART.FUNKTION) && typeof darf !== "function") return nein(ORDRE_REFUS.ohne_tuer);
  const T = tageDer(weeks, a.iso); if (!T.ok) return T; const r = f({ T, a, stammdaten, darf }); if (r.ok === false) return r;
  if (a.art === ART.EINPLANEN) { const w = wocheMit(T.week, r.l); if (!w) return nein(ORDRE_REFUS.geaendert); for (const i of r.info) { const wo = schonEingeplantAmTag(w, { block: i.bi, pi: i.pi, tag: i.d }, r.person, r.maId); if (wo) return nein(R("doppelt", `${r.person} ist am ${anzeigeTag(i.iso)} schon eingeplant: ${wo}.`)); } }
  return { ok: true, art: "ordre", ordre: clean(a.art), wi: T.wi, weekTag: T.week.tag, tage: T.l.map((t) => ({ iso: t.iso, d: t.d })), ...r, stand: bild(r.l) };
}

// ---- schreiben ---------------------------------------------------------------------------
async function monate(h, iso) {
  const zu = await ersterGesperrterMonat([...new Set(iso.map((i) => monthKey(new Date(`${i}T12:00:00`))))], h.istGeschlossen);
  if (zu) wirf(R("monat_geschlossen", monatSatz(`${monthLabel(zu)} — Monat abgeschlossen: keine Änderung mehr möglich.`)));
}
async function schreibe(h, wi, weekTag, tun, zurueck) {
  const best = planBestaetigungFuer(h), seit = best ? best.marke() : 0, zeuge = updaterZeuge(); let gesetzt = false;
  h.updateWeek(wi, (w) => { zeuge.lief(); gesetzt = tun(w) || gesetzt; });
  if (!gesetzt && zeuge.an && !(await zeuge.warten())) wirf(PLAN_UPDATER_REFUS); if (!gesetzt) wirf(ORDRE_REFUS.geaendert); if (!best) return;
  const b = await best.warten(weekTag, seit); if (b && b.ok === true) return;
  if (b && b.hart) try { h.updateWeek(wi, (w) => { zurueck(w); }); } catch { /* der Bildschirm liest den Plan neu */ }
  wirf((b && b.refus) || R("nicht_bestaetigt", "Der Server hat das Speichern nicht bestätigt."));
}
async function spur(h, r, von, zurueck, grund) {
  let ok = true;
  for (const s of r.spuren) try {
    const { aktion, vorher, nachher, ...rest } = s, d = zurueck && aktion === "schicht_zugewiesen" ? "schicht_entfernt" : zurueck && aktion === "schicht_entfernt" ? "schicht_zugewiesen" : aktion;
    await h.logEreignis({ domaene: aktion === "schicht_status_geaendert" ? "planung" : "plan", aktion: d, akteur: "Wily", ref: r.weekTag, vorher: zurueck ? nachher : vorher, nachher: zurueck ? vorher : nachher, ...(grund ? { grund } : {}),
      details: { woche: r.weekTag, block: rest.bi, tag: rest.d, baustelle: rest.baustelle || null, ...(rest.funktion ? { funktion: rest.funktion } : {}), ...(rest.feld ? { feld: rest.feld } : {}), ...(rest.person ? { person: rest.person } : {}), ...(Number.isInteger(rest.pi) ? { zeile: rest.pi } : {}), ...(r.maId ? { maId: r.maId } : {}), ueber: "assistent", ...(zurueck ? { rueckgaengig: true } : {}), freigegebenVon: clean(von) } });
  } catch { ok = false; }
  return ok;
}
/** Wer zugesagt oder den Plan schon bekommen hat ; nicht lesbar : niemand. Wird VOR dem Schreiben gelesen. */
async function bestaetigungen(h, week) {
  try { if (typeof h.statusMap === "function") return await h.statusMap(week); const [{ bestaetigungRepository }, { wochenStatus }] = await Promise.all([import("../../modules/bestaetigung/repository.js"), import("../../modules/bestaetigung/logic.js")]); const d = (await bestaetigungRepository.list(week.tag)) || {}; return wochenStatus(week, d.conf, d.conf2); } catch { return new Map(); }
}
const zugesagt = (m, e) => { const s = m && m.get ? m.get(e.id) : null; return !!s && (s.st === "bestaetigt" || s.st === "geaendert"); };
/** Dieselben Mitteilungen wie von Hand : Absage an alle Eingeplanten, neue Uhrzeit und Entfernen an alle, die zugesagt haben. */
async function bescheid(h, r, week, status, a) {
  if (typeof h.sende !== "function") return []; const eins = weekEinsaetze(week), E = await import("../../modules/notifications/ereignisse.js"), l = [];
  for (const i of r.info) {
    const ziel = { wi: r.wi, weekTag: r.weekTag, block: i.bi, tag: i.d }, da = eins.filter((e) => e && e.block === i.bi && e.tag === i.d);
    if (r.ordre === ART.ABSAGEN) l.push(...E.stornoNotifikationen(da, "Storniert", () => "", status, ziel, a.grund || ""));
    if (r.ordre === ART.ZEIT) { const { uhrzeitAenderungNotif } = await import("../../modules/notifications/uhrzeitGlocke.js"); for (const e of da.filter((x) => clean(x.maId) && zugesagt(status, x))) l.push(uhrzeitAenderungNotif(clean(e.maId), e.baustelle, ziel, { feld: "uhrzeit", alt: i.vorher, neu: i.uhr }, { tagText: anzeigeTag(i.iso) })); }
    if (r.ordre === ART.EINPLANEN) for (const x of i.alt || []) { const e = eins.find((y) => y && y.block === x.bi && y.tag === i.d && y.pi === x.pi); if (e && r.maId && zugesagt(status, e)) l.push({ id: `schicht-entfernt:${r.weekTag}:${x.bi}:${i.d}:${x.pi}:${r.maId}`, an: `ma:${r.maId}`, typ: "schicht_entfernt", prioritaet: "kritisch", titel: "Aus Schicht entfernt", text: `${x.titel || "—"} — du bist für diesen Einsatz NICHT mehr eingeplant.`, ziel: { tab: "plan", wi: r.wi, weekTag: r.weekTag, block: x.bi, tag: i.d } }); }
  }
  const n = []; for (const m of l) try { await h.sende(m); n.push(m.an); } catch { /* der Plan ist geschrieben ; die Zahl sagt, wie viele Bescheid haben */ } return n;
}
/** Der Hinweg, gerufen von `planSchreiben`. */
export async function ordreSchreiben(h, args) {
  tuerPruefen(h, args.von); const r = ordreVorbereiten({ weeks: h.weeks ? h.weeks() : [], args, stammdaten: h.stammdaten ? h.stammdaten() : null, darf: h.darf }); if (!r.ok) wirf(r.refus);
  if (args.stand && args.stand !== r.stand) wirf(ORDRE_REFUS.geaendert); await monate(h, r.tage.map((t) => t.iso)); const week = h.weeks()[r.wi], status = r.ordre === ART.POSTEN || r.ordre === ART.POSTEN_WEG || r.ordre === ART.FUNKTION || r.ordre === ART.MATERIAL ? null : await bestaetigungen(h, week);
  await schreibe(h, r.wi, r.weekTag, (w) => vor(w, r.l), (w) => heim(w, mitKern(r.l))); const ok = await spur(h, r, args.von, false, args.grund), n = await bescheid(h, r, week, status, args);
  if (r.ordre === ART.ABSAGEN) try { const { sonstigeAntraegeRepository } = await import("../../modules/antraege/repository.js"); for (const i of r.info) await sonstigeAntraegeRepository.schichtStorniert({ tag: r.weekTag, schichtRef: { weekTag: r.weekTag, block: i.bi, tag: i.d }, akteur: clean(args.von), grund: args.grund || null }); } catch { /* wie im Plan : die Anträge gleichen sich beim nächsten Öffnen ab */ }
  if (r.ordre === ART.WIEDER) await stornoEinziehen(week, r.wi, r);
  return { ok: true, art: "ordre", ordre: { ...r, l: mitKern(r.l), text: clean(args.text) }, spur: ok, glocke: n.length > 0, bescheid: n };
}
const mitKern = (l) => l.map((a) => (a.k === "kasten" ? { ...a, kern: kern(a.kasten) } : a));
/** Kann man es noch zurücknehmen ? (rein) */
export function ordreRueckgabe({ weeks, ergebnis } = {}) {
  const r = ergebnis && ergebnis.ordre, wi = r ? (weeks || []).findIndex((w) => w && w.tag === r.weekTag) : -1; if (wi < 0) return nein(ORDRE_REFUS.keine_woche);
  return heim({ blocks: kopie(weeks[wi].blocks) }, r.l) ? { ok: true, wi } : nein(R("geaendert", "Im Plan wurde inzwischen etwas geändert. Wily nimmt es nicht blind zurück."));
}
/** Das Rückgängig, gerufen von `planZuruecknehmen` : nur, wenn der Plan noch trägt, was Wily geschrieben hat. */
export async function ordreZuruecknehmen(h, args) {
  tuerPruefen(h, args.von); const weeks = h.weeks ? h.weeks() : [], g = ordreRueckgabe({ weeks, ergebnis: args.ergebnis }); if (!g.ok) wirf(g.refus); const r = { ...args.ergebnis.ordre, wi: g.wi }, hatten = new Set(args.ergebnis.bescheid || []), status = r.ordre === ART.ZEIT && hatten.size ? new Map(weekEinsaetze(weeks[g.wi]).filter((e) => e && hatten.has(`ma:${clean(e.maId)}`)).map((e) => [e.id, { st: "bestaetigt" }])) : null;
  await monate(h, r.tage.map((t) => t.iso)); await schreibe(h, g.wi, r.weekTag, (w) => heim(w, r.l), (w) => vor(w, r.l)); const ok = await spur(h, r, args.von, true);
  const jetztDa = (h.weeks ? h.weeks() : weeks)[g.wi]; if (r.ordre === ART.ABSAGEN) await stornoEinziehen(jetztDa, g.wi, r);
  if (r.ordre === ART.WIEDER) await bescheid(h, { ...r, ordre: ART.ABSAGEN }, jetztDa, await bestaetigungen(h, jetztDa), {});   // wieder abgesagt : die Leute erfahren es wieder
  if (status) await bescheid(h, { ...r, info: r.info.map((i) => ({ ...i, uhr: i.vorher, vorher: i.uhr })) }, weeks[g.wi], status, {});   // wer die neue Uhrzeit bekommen hat, bekommt auch die alte wieder
  if (r.ordre === ART.EINPLANEN && r.maId) try { const { schichtGlockenErledigen } = await import("../../modules/notifications/repository.js"); for (const i of r.info) await schichtGlockenErledigen(r.maId, { weekTag: r.weekTag, block: i.bi, tag: i.d }); } catch { /* der Plan ist schon zurück */ }
  return { ok: true, spur: ok, glocke: false };
}
