// ============================================================
//  Z2, 25.12.2026 (COORD) — Krankenstand, Unfälle, Kosten je Fahrzeug, Zahlungsdauer und die Schichtliste : EINE Rechnung für die Seite « Monat & Statistik » (components/BetriebZahlen.jsx) und für Wily (wi-f36). REIN.
//  Nicht gelesen ist nie eine Null (betriebLesen1225.js gibt dann null). Wer was sieht, steht dort ; hier wird nur gezählt.
//  Eine Zeit : { art, anker, key, teile? } wie in statFrage1224.js ; `fensterVon` gibt ihren ersten und letzten Tag.
// ============================================================
import { clean, namensSchluessel } from "../../lib/format.js"; import { berlinTagPlus, isoDay } from "../../lib/dates.js"; import { istEinsatz } from "../../lib/lohn.js"; import { funktionsLabel } from "../../lib/funktionen.js";
import { kostenInventar, periodenFenster } from "./logic.js"; import { FAHRZEUG_KOSTEN_QUELLEN } from "../fuhrpark/kostenAnteil.js";

const L = (x) => (Array.isArray(x) ? x.filter(Boolean) : []), rund = (x) => Math.round((+x || 0) * 100) / 100, tag = (v) => clean(v).slice(0, 10), TAG = /^\d{4}-\d{2}-\d{2}$/;
export const teileDerZeit = (p) => (p && p.teile) || [p];
export function fensterVon(p) { const f = teileDerZeit(p).map((t) => periodenFenster(t.art, t.anker)).filter(Boolean); return f.length ? { von: f[0].von, bis: f[f.length - 1].bis } : null; }
const drin = (t, z) => TAG.test(t) && t >= z.von && t <= z.bis;
const tageZwischen = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);

/** Kalendertage aus genehmigten Krankmeldungen, bis heute ; ein Tag je Person zählt einmal. Dieselbe Regel wie « Abwesenheiten » (pers-f19). `krank` : [{ id, name, von, bis }]. */
export function krankenstand({ krank = [], offen = [], leute = 0, zeit, heute }) {
  const z = fensterVon(zeit), bis = z.bis > heute ? heute : z.bis, je = new Map(); if (z.von > heute) return { tage: 0, personen: 0, leute, kalendertage: 0, quote: null, zeilen: [], offen: [], kuenftig: true };
  for (const a of L(krank)) {
    const von = tag(a.von), ende = tag(a.bis) || von; if (!TAG.test(von) || von > bis || ende < z.von) continue;
    const k = namensSchluessel(a.name), x = je.get(k) || { name: clean(a.name), tage: new Set() }; je.set(k, x);
    for (let d = von < z.von ? z.von : von, n = 0; d <= (ende > bis ? bis : ende) && n < 400; d = berlinTagPlus(d, 1), n++) x.tage.add(d);
  }
  const zeilen = [...je.values()].map((x) => { const t = [...x.tage].sort(); return { name: x.name, tage: t.length, von: t[0], bis: t[t.length - 1] }; }).filter((x) => x.tage).sort((a, b) => b.tage - a.tage || a.name.localeCompare(b.name, "de"));
  const tage = zeilen.reduce((s, x) => s + x.tage, 0), kalendertage = tageZwischen(z.von, bis) + 1, ganz = leute * kalendertage;
  return { tage, personen: zeilen.length, leute, kalendertage, quote: ganz ? Math.round((tage / ganz) * 1000) / 10 : null, zeilen, offen: L(offen).filter((a) => tag(a.von) <= z.bis && (tag(a.bis) || tag(a.von)) >= z.von) };
}

/** Arbeitsunfälle (nur Tag und Stand) und Fahrzeugunfälle ; `null` in der Quelle : nicht für dieses Profil. */
export function unfaelleZaehlen({ arbeit = null, fahrzeug = null, zeit }) {
  const z = fensterVon(zeit), neu = (a, b) => b.tag.localeCompare(a.tag), im = (l) => (l ? L(l).filter((u) => drin(u.tag, z)).sort(neu) : null), a = im(arbeit), f = im(fahrzeug);
  return { arbeit: a, fahrzeug: f, n: (a ? a.length : 0) + (f ? f.length : 0), offen: (a || []).filter((u) => u.offen), ohneTag: L(arbeit).filter((u) => !u.tag).length };
}

const istKraftstoff = (kp) => /^kraftstoff_/.test(clean(kp.quelle)), QUELLEN = new Set(FAHRZEUG_KOSTEN_QUELLEN);
/** Was jedes Fahrzeug in dieser Zeit gekostet hat, aus denselben Positionen und denselben Monaten wie das Kosten-Inventar. Wer nur den Fuhrpark sieht (`nurFuhrpark`), bekommt die Kosten ohne Kraftstoff. */
export function fahrzeugKosten({ alleKosten = [], einstellungen = null, fahrzeuge = [], zeit, nurFuhrpark = false }) {
  const meine = L(alleKosten).filter((k) => (k.fahrzeugId || QUELLEN.has(k.quelle)) && !(nurFuhrpark && istKraftstoff(k))), nach = new Map(L(fahrzeuge).map((f) => [f.id, f])), je = new Map(), ohne = { betrag: 0, teile: [] };
  for (const t of teileDerZeit(zeit)) for (const k of kostenInventar({ kostenPositionen: meine, einstellungen, periode: t.art, ankerIso: new Date(`${t.anker}T12:00:00`), mitPosten: true })) for (const { kp, betrag } of L(k.posten)) {
    if (!rund(betrag)) continue; const f = nach.get(kp.fahrzeugId), teil = { kp, betrag, tag: tag(kp.datum), kraftstoff: istKraftstoff(kp) };
    if (!kp.fahrzeugId) { ohne.betrag += betrag; ohne.teile.push(teil); continue; }
    const x = je.get(kp.fahrzeugId) || { id: kp.fahrzeugId, name: f ? fahrzeugName(f) : "Fahrzeug nicht mehr da", betrag: 0, kraftstoff: 0, teile: [] }; je.set(kp.fahrzeugId, x);
    x.betrag += betrag; if (teil.kraftstoff) x.kraftstoff += betrag; x.teile.push(teil);
  }
  const zeilen = [...je.values()].map((x) => ({ ...x, betrag: rund(x.betrag), kraftstoff: rund(x.kraftstoff), teile: x.teile.sort((a, b) => b.tag.localeCompare(a.tag)) })).filter((x) => x.betrag).sort((a, b) => b.betrag - a.betrag || a.name.localeCompare(b.name, "de"));
  const summe = rund(zeilen.reduce((s, x) => s + x.betrag, 0)); return { zeilen, summe, schnitt: zeilen.length ? rund(summe / zeilen.length) : null, ohne: { betrag: rund(ohne.betrag), teile: ohne.teile }, ohneKraftstoff: nurFuhrpark };
}
export const fahrzeugName = (f) => { const k = clean(f && f.kennzeichen), m = clean((f && f.modell) || (f && f.name) || (f && f.marke)); return k && m && m !== k ? `${k} (${m})` : k || m || "Fahrzeug ohne Kennzeichen"; };

/** Tage von der Rechnung bis zur Zahlung, für die Zahlungen dieser Zeit. Ohne Tag der Zahlung lässt sich nichts messen : `ohneTag` zählt diese Rechnungen. */
export function zahlungsdauer({ rechnungen = [], zeit, heute }) {
  const z = fensterVon(zeit), R = L(rechnungen), zeilen = R.filter((r) => drin(tag(r.bezahltAm), z) && TAG.test(tag(r.gestellt)) && tag(r.bezahltAm) >= tag(r.gestellt)).map((r) => ({ nr: clean(r.nr), kunde: clean(r.kunde), tage: tageZwischen(tag(r.gestellt), tag(r.bezahltAm)), gestellt: tag(r.gestellt), bezahltAm: tag(r.bezahltAm) })).sort((a, b) => b.tage - a.tage || a.nr.localeCompare(b.nr));
  const mittel = (l) => (l.length ? Math.round(l.reduce((s, r) => s + r.tage, 0) / l.length) : null), je = new Map(); for (const r of zeilen) { const k = r.kunde || "Ohne Kunde"; je.set(k, [...(je.get(k) || []), r]); }
  return { n: zeilen.length, schnitt: mittel(zeilen), zeilen, kunden: [...je].map(([kunde, l]) => ({ kunde, n: l.length, schnitt: mittel(l) })).sort((a, b) => b.schnitt - a.schnitt || a.kunde.localeCompare(b.kunde, "de")),
    ohneTag: R.filter((r) => (r.stufe === "bezahlt" || r.stufe === "abgeschlossen") && !tag(r.bezahltAm) && drin(tag(r.gestellt), z)).length,
    ueberfaellig: R.filter((r) => r.stufe === "ueberfaellig" || (r.stufe === "offen" && TAG.test(tag(r.faellig)) && tag(r.faellig) < heute)).map((r) => ({ nr: clean(r.nr), kunde: clean(r.kunde), faellig: tag(r.faellig) })).sort((a, b) => a.faellig.localeCompare(b.faellig)) };
}

const klein = (s) => clean(s).toLowerCase();
/** Eine Zeile je Schicht, wie « Monat & Statistik » sie zählt. Zeiten und Stunden, nie ein Satz oder ein Betrag. */
export function schichtZeilen({ einsaetze = [], istVon = null, zeit = null, person = null, baustelle = null, kunde = null }) {
  const z = zeit && fensterVon(zeit), p = person && namensSchluessel(person);
  return L(einsaetze).filter((e) => e.date && (!z || drin(isoDay(e.date), z)) && (!p || namensSchluessel(e.name) === p) && (!baustelle || klein(e.baustelle) === klein(baustelle)) && (!kunde || klein(e.kunde) === klein(kunde))).map((e) => {
    const r = istVon ? istEinsatz(e, istVon(e), e.date) : { ist: false }, i = r.ist ? r.e : null;
    return { tag: isoDay(e.date), baustelle: clean(e.baustelle), kunde: clean(e.kunde), anr: clean(e.anr), name: clean(e.name), funktion: clean(e.funktion), von: clean(e.von), bis: clean(e.bis), plan: +e.net || 0, ist: i ? +i.net || 0 : null };
  }).sort((a, b) => a.tag.localeCompare(b.tag) || a.baustelle.localeCompare(b.baustelle, "de") || a.von.localeCompare(b.von) || a.name.localeCompare(b.name, "de"));
}
/** Das Blatt für Excel (lib/export/excel.js). Stunden als Zahl, damit Excel rechnen kann. */
export function schichtBlatt(zeilen, wort) {
  const h = (m) => (m == null ? null : rund(m / 60)), de = (t) => t.split("-").reverse().join("."), S = (k) => rund(zeilen.reduce((s, z) => s + (z[k] || 0), 0) / 60);
  return { titel: "Schichtliste", untertitel: wort, blaetter: [{ name: "Schichten", kopf: ["Tag", "Baustelle", "Kunde", "A-Nummer", "Mitarbeiter", "Funktion", "Von", "Bis", "Stunden Plan", "Stunden bestätigt"], breiten: [12, 30, 24, 12, 24, 12, 8, 8, 13, 17],
    format: ["text", "text", "text", "text", "text", "text", "text", "text", "num2", "num2"], zeilen: zeilen.map((z) => [de(z.tag), ...[z.baustelle, z.kunde, z.anr, z.name, z.funktion ? funktionsLabel(z.funktion) || z.funktion : "", z.von, z.bis], h(z.plan), h(z.ist)]),
    summe: ["Summe", "", "", "", `${zeilen.length} ${zeilen.length === 1 ? "Schicht" : "Schichten"}`, "", "", "", S("plan"), S("ist")] }] };
}
