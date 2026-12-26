// MA-3, 26.12.2026 (VIER-APPS-TABELLE-1226.md, Vertrag von SMART-3) — DIE SACHE HINTER EINER ANTWORT VON WILY : { art, id?, name, tag? }, für Smart, Team und Zwilling.
// Gelesen wird, was Wily schon verstanden hat (`stand` : Person, Baustelle, Kunde, Fahrzeug, Zeit) oder der Name im Satz ; geraten wird nichts : passt der Name auf zwei, gibt es keine Sache. PUR.
import { andereApp } from "./vierApps1226.js";
const txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim(), klein = (v) => txt(v).toLowerCase(), liste = (l) => (Array.isArray(l) ? l : []);
const einer = (l, passt) => { const t = l.filter(passt); return t.length === 1 ? t[0] : null; };

/** Alles, was einen Namen hat, aus dem, was Wily schon hält : `{ weeks, stammdaten, fahrzeuge }`. */
export function dingeMitNamen({ weeks = [], stammdaten = null, fahrzeuge = [] } = {}) {
  const sd = stammdaten || {}, orte = new Set(), kunden = new Set(liste(sd.kunden).map((k) => txt(k && k.name ? k.name : k)));
  for (const w of liste(weeks)) for (const b of liste(w && w.blocks)) { for (const t of liste(b && b.titles)) orte.add(txt(t)); for (const d of liste(b && b.days)) if (d) kunden.add(txt(d.kunde)); }
  return [...liste(sd.mitarbeiter).filter((m) => m && txt(m.name)).map((m) => ({ art: "person", ...(m.id ? { id: `mitarbeiter:${m.id}` } : {}), name: txt(m.name) })), ...[...orte].filter(Boolean).map((name) => ({ art: "baustelle", name })), ...[...kunden].filter((n) => n.length > 1).map((name) => ({ art: "kunde", name })),
    ...liste(fahrzeuge).filter((f) => f && !f.deletedAt && (f.name || f.kennzeichen)).map((f) => ({ art: "fahrzeug", ...(f.id ? { id: `fahrzeug:${f.id}` } : {}), name: txt(f.name) || txt(f.kennzeichen), auch: txt(f.kennzeichen) }))];
}
const ohneAuch = ({ auch, ...d }) => { void auch; return d; };
/** Der gesagte Tag ; eine ganze Woche oder ein Monat beginnt an ihrem ersten Tag. Nichts gesagt : kein Tag. */
const tagVon = (z) => (!z || !z.genannt ? null : z.genannt === "tag" ? z.tag : z.genannt === "woche" ? z.woche && z.woche.montag : z.genannt === "monat" ? z.monat && `${z.monat}-01` : z.genannt === "spanne" ? z.spanne && z.spanne.von : null) || null;

/** Worum es in der letzten Antwort ging : das Engste zuerst (Person, Fahrzeug, Baustelle, Kunde). */
export function sacheAusStand(stand, dinge) {
  if (!stand) return null; const tag = tagVon(stand.zeit);
  for (const [art, feld] of [["person", "person"], ["fahrzeug", "fahrzeug"], ["baustelle", "baustelle"], ["kunde", "kunde"]]) {
    const n = klein(stand[feld]); if (!n) continue; const d = einer(dinge, (x) => x.art === art && (klein(x.name) === n || klein(x.auch) === n)); if (d) return { ...ohneAuch(d), ...(tag ? { tag } : {}) };
  }
  return null;
}
/** Der ganze Name im Satz ; sonst der Vorname oder das erste Wort, wenn es nur auf eine Sache passt. */
export function sacheAusSatz(satz, dinge) {
  const s = ` ${klein(satz).replace(/[^\p{L}\p{N}-]+/gu, " ").trim()} `, hat = (n) => !!n && s.includes(` ${klein(n).replace(/[^\p{L}\p{N}-]+/gu, " ").trim()} `), ganz = dinge.filter((d) => hat(d.name) || hat(d.auch)).sort((a, b) => b.name.length - a.name.length);
  if (ganz.length) return ganz.length === 1 || ganz[0].name.length > ganz[1].name.length ? ohneAuch(ganz[0]) : null;
  const erst = einer(dinge, (d) => { const w = klein(d.name).split(/[\s-]+/u)[0]; return w.length > 3 && !/^(?:bahnhof|gleis|strecke|tunnel|brücke|baustelle|muster)$/u.test(w) && (s.includes(` ${w} `) || s.includes(` ${w}s `)); }); return erst ? ohneAuch(erst) : null;
}
/**
 *  Ein gesagter Satz → { app, tut, sache } ; `sache` null : nur die Anwendung, oder `unklar` : der Name passt auf nichts oder auf mehrere (dann fragt Wily).
 *  `null` : der Satz will nicht weiter, er geht seinen Weg.
 */
export function weiterGesagt(satz, { stand = null, welt = {}, tag = null, dinge = dingeMitNamen(welt) } = {}) {
  const m = /^⇢va:(smart|team|zwilling)-(oeffnen|schreiben)-(das|name|nichts)\s+(\S[\s\S]*)$/u.exec(txt(satz)); if (m) satz = m[4];   // der trainierte Leser hat es schon entschieden
  const r = m ? { app: m[1], tut: m[2], sache: m[3] } : andereApp(satz, { namen: dinge.map((d) => d.name) }); if (!r) return null;
  if (r.sache === "nichts") return { app: r.app, tut: r.tut, sache: null };
  if (r.sache === "das") { const sache = sacheAusStand(stand, dinge); return { app: r.app, tut: r.tut, sache, ...(sache ? {} : { unklar: "das" }) }; }
  const sache = sacheAusSatz(satz, dinge); return { app: r.app, tut: r.tut, sache: sache && tag ? { ...sache, tag } : sache, ...(sache ? {} : { unklar: "name" }) };
}
