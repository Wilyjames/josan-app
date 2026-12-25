// JOSAN · DER GEMEINSAME LESER DES PLANS (ZWILLING-SMART-2 für Z0, 25.12.2026). PUR : keine Sätze, kein Netz, kein Schalter.
// Gewünschtes × Filter × Zeitraum : « welcher Tag hatte die meisten Nachtstunden », « wo arbeiten morgen zwei », « bis wann geht die letzte Schicht »
// sind EIN Weg, keine Reihe fertiger Antworten. Wer den Satz versteht (planFrage1225.js) oder ihn schreibt, steht nicht hier.
// Nichts wird zweimal gerechnet : Personen und Stunden kommen aus `weekEinsaetze` (woche.js), geplant heißt `geplanteSchicht`, offene Plätze sind
// die von `offenePosten` (wochenVorschlag.js), Nacht ist die Regel des ArbZG (arbzg.js), das Fahrzeug eines Tages sagt `mitarbeiterFuerFahrzeugAm`.
import { weekEinsaetze, geplanteSchicht } from "../woche.js";
import { offenePosten } from "./wochenVorschlag.js";
import { netMinutes } from "../lohn.js";
import { nachtMinutenImDienst, ARBZG_NACHT_MINUTEN } from "../arbzg.js";
import { dayDate, isoDay, berlinTagPlus } from "../dates.js";
import { parseHM, gleicherName } from "../format.js";
import { funktionsCode } from "../funktionen.js";
import { mitarbeiterFuerFahrzeugAm } from "../../modules/fuhrpark/logic.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (s) => String(s ?? "").trim(), klein = (s) => txt(s).toLowerCase();
const wochentag = (iso) => (new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7, montag = (iso) => berlinTagPlus(iso, -wochentag(iso));
const tageVon = (von, bis) => { const l = []; for (let t = von; t && t <= bis && l.length < 800; t = berlinTagPlus(t, 1)) l.push(t); return l; };

/** Eine Nacht : mehr als zwei Stunden zwischen 23 und 6 Uhr (ArbZG § 2). Dieselbe Regel für Büro, Mitarbeiter, Wily und Smart. */
export const istNachtEinsatz = (e) => {
  const a = parseHM(e.von || ""), b = parseHM(e.bis || ""); if (a == null || b == null) return false;
  const s = e.tag * 1440 + a, en = e.tag * 1440 + b + (b <= a ? 1440 : 0); return nachtMinutenImDienst((e.week && e.week.monday) || e.monday, e.tag, s, en) > ARBZG_NACHT_MINUTEN.nachtarbeit;
};

/**
 *  DER PLAN EINES ZEITRAUMS, EINE ZEILE JE PLATZ UND TAG.
 *  @returns { von, bis, tage, zeilen, fehlen }
 *   tage   : die Tage des Zeitraums, deren Woche geladen ist ; nur über sie lässt sich « niemand » sagen
 *   fehlen : die Montage der Wochen, die nicht geladen sind (nicht gelesen ist nicht leer)
 *   zeilen : { iso, wtag 0-6, schicht (Woche|Kasten|Tag), baustelle, person, maId, funktion, code, zweitcode, von, bis, minuten (netto, null : keine lesbare Uhrzeit),
 *              nacht, ueberNacht, offen, unbestaetigt, e }   offen : ein Platz ohne Person ; e : der Einsatz selbst (für Status, LN …)
 */
export function planLesen(weeks, { von, bis = von } = {}) {
  const zeilen = [], da = new Set(), aus = { von, bis, tage: [], zeilen, fehlen: [] }; if (!von || !bis || bis < von) return aus;
  for (const w of L(weeks)) {
    const mo = w.monday ? isoDay(dayDate(w.monday, 0)) : ""; if (!mo || mo > bis || berlinTagPlus(mo, 6) < von) continue; da.add(mo);
    const zeile = (tag, block, mehr) => { const iso = berlinTagPlus(mo, tag), a = parseHM(mehr.von), b = parseHM(mehr.bis); if (iso < von || iso > bis) return;
      zeilen.push({ iso, wtag: tag, schicht: `${txt(w.tag)}|${block}|${tag}`, code: funktionsCode(mehr.funktion) || "", nacht: istNachtEinsatz({ ...mehr, tag, monday: w.monday }), ueberNacht: a != null && b != null && b <= a, ...mehr }); };
    for (const e of weekEinsaetze(w)) if (e && txt(e.name) && geplanteSchicht(e)) zeile(e.tag, e.block, { baustelle: txt(e.baustelle), person: txt(e.name), maId: txt(e.maId), funktion: txt(e.funktion), zweitcode: funktionsCode(e.zweitfunktion) || "", von: txt(e.von), bis: txt(e.bis), minuten: e.net > 0 ? e.net : null, offen: false, unbestaetigt: !!e.unbestaetigt, e });
    for (const o of offenePosten(w, { ohneFunktion: true })) zeile(o.d, o.bi, { baustelle: txt(o.baustelle) || "—", person: "", maId: "", funktion: txt(o.funktion), zweitcode: "", von: txt(o.von), bis: txt(o.bis), minuten: o.von && o.bis ? netMinutes(o.von, o.bis, dayDate(w.monday, o.d), o.uhrzeit) || null : null, offen: true, unbestaetigt: false, e: null });
  }
  zeilen.sort((a, b) => a.iso.localeCompare(b.iso) || (parseHM(a.von) ?? 9999) - (parseHM(b.von) ?? 9999) || a.baustelle.localeCompare(b.baustelle));
  aus.tage = tageVon(von, bis).filter((t) => da.has(montag(t))); aus.fehlen = [...new Set(tageVon(von, bis).map(montag))].filter((m) => !da.has(m));
  return aus;
}

/** Dieselbe Person : die Kennung entscheidet, wenn beide eine haben ; sonst der Name. */
const istDie = (z, p) => (!p ? true : z.offen ? false : typeof p === "string" ? gleicherName(z.person, p) : txt(p.id) && z.maId ? z.maId === txt(p.id) : gleicherName(z.person, p.name));
const alsListe = (v) => (v == null || v === "" ? null : Array.isArray(v) ? v : [v]);
/** Die Frage gehört an den Tag, nicht an die Zeile : welche Tage des Zeitraums kommen überhaupt in Betracht. */
const tagPasst = (t, { wtag, feiertage, ab, bis } = {}) => (!alsListe(wtag) || alsListe(wtag).includes(wochentag(t))) && (!feiertage || [...feiertage].includes(t)) && (!ab || t >= ab) && (!bis || t <= bis);
/**
 *  FILTERN, frei kombinierbar. Ohne `offen` : nur besetzte Plätze ; offen: true nur die ohne Person ; offen: "alle" beide.
 *  person « Name » oder { id, name } (auch mehrere) · baustelle · funktion Code oder Wort (die Zweitfunktion zählt mit) · nacht · tagsueber · wtag 0-6 · feiertage [iso] · ab/bis [iso] · nur (z) => bool
 */
export function planFiltern(lesung, f = {}) {
  const P = alsListe(f.person), O = alsListe(f.baustelle ?? f.ort), F = alsListe(f.funktion);
  const fn = F && F.map((x) => funktionsCode(x) || klein(x));
  return lesung.zeilen.filter((z) => (f.offen === "alle" || z.offen === (f.offen === true)) && (!P || P.some((p) => istDie(z, p))) && (!O || O.some((o) => klein(o) === klein(z.baustelle)))
    && (!fn || fn.some((x) => x === z.code || x === z.zweitcode || (!z.code && x === klein(z.funktion)))) && (!f.nacht || z.nacht) && (!f.tagsueber || !z.nacht) && tagPasst(z.iso, f) && (!f.nur || f.nur(z)));
}
/** Die Tage, über die sich « niemand » oder « frei » sagen lässt : geladen und vom Filter gemeint. */
export const planTage = (lesung, f = {}) => lesung.tage.filter((t) => tagPasst(t, f));

/** Eine Person steht mal mit, mal ohne Kennung im Plan : der gleiche Name ist dann dieselbe Person, solange er nur eine Kennung hat. Zwei gleiche Namen mit zwei Kennungen bleiben zwei. */
function werVon(l) {
  const ids = new Map(); for (const z of l) if (z.maId) { const k = klein(z.person); if (!ids.has(k)) ids.set(k, new Set()); ids.get(k).add(z.maId); }
  return (z) => { if (z.maId) return z.maId; const k = klein(z.person), s = ids.get(k); return s && s.size === 1 ? [...s][0] : k; };
}
/** Was in diesen Zeilen steckt. `schichten` zählt Plätze (eine Person an einem Tag), `kaesten` die Schichten der Baustellen, `ohneUhr` Plätze ohne lesbare Uhrzeit : ihre Stunden fehlen in der Summe. */
export function planMass(l) {
  const besetzt = l.filter((z) => !z.offen), wer = werVon(besetzt);
  return { schichten: l.length, personen: new Set(besetzt.map(wer)).size, offen: l.length - besetzt.length, minuten: l.reduce((s, z) => s + (z.minuten || 0), 0), ohneUhr: l.filter((z) => z.minuten == null).length, tage: new Set(l.map((z) => z.iso)).size, kaesten: new Set(l.map((z) => z.schicht)).size, baustellen: new Set(l.map((z) => z.baustelle)).size };
}
/** Die Einheit einer Frage → der Wert im Maß. */
export const planEinheit = (m, einheit = "personen") => (einheit === "stunden" ? m.minuten / 60 : m[einheit] ?? 0);

const NACH = { tag: (z) => z.iso, wochentag: (z) => String(z.wtag), woche: (z) => montag(z.iso), monat: (z) => z.iso.slice(0, 7), person: () => "", baustelle: (z) => klein(z.baustelle), funktion: (z) => z.code || klein(z.funktion), schicht: (z) => z.schicht };
const WORT = { person: (z) => z.person, baustelle: (z) => z.baustelle, funktion: (z) => z.funktion };
/** GRUPPIEREN nach tag, wochentag, woche, monat, person, baustelle, funktion oder schicht → [{ key, wort, mass, zeilen }] in der Reihenfolge des Plans. `auch` : Schlüssel, die mit null dabei sind (die leeren Tage, die Baustellen ohne jemanden). */
export function planNach(l, art, auch = []) {
  const je = new Map(), von = NACH[art], wort = WORT[art] || NACH[art]; if (!von) throw new Error(`planNach : ${art} gibt es nicht`);
  const key = art === "person" ? werVon(l) : von;
  for (const z of l) { if (art === "person" && z.offen) continue; const k = key(z); if (!je.has(k)) je.set(k, { key: k, wort: wort(z), zeilen: [] }); je.get(k).zeilen.push(z); }
  for (const a of auch) { const k = art === "baustelle" ? klein(a) : txt(a); if (!je.has(k)) je.set(k, { key: k, wort: txt(a), zeilen: [] }); }
  const r = [...je.values()].map((g) => ({ ...g, mass: planMass(g.zeilen) }));
  return ["tag", "woche", "monat", "wochentag"].includes(art) ? r.sort((a, b) => a.key.localeCompare(b.key)) : r;
}
/** Die Spitze mit ALLEN, die gleichauf liegen : nur einen zu nennen wäre falsch. → { wert, gruppen } | null */
export function planSpitze(gruppen, einheit = "personen", { wenig = false } = {}) {
  if (!gruppen.length) return null; const w = gruppen.map((g) => Math.round(planEinheit(g.mass, einheit) * 100) / 100), wert = wenig ? Math.min(...w) : Math.max(...w);
  return { wert, gruppen: gruppen.filter((_, i) => w[i] === wert) };
}

/** Wann es losgeht und wann Schluss ist. Eine Nachtschicht endet am nächsten Tag : `iso` ist der Tag des Endes. → { anfang: { uhr, iso, zeilen }, schluss: { uhr, iso, zeilen }, ohneUhr } | null */
export function planUhr(l) {
  const T = l.map((z) => { const a = parseHM(z.von), b = parseHM(z.bis), t = Date.parse(`${z.iso}T00:00:00Z`) / 6e4; return a == null || b == null ? null : { z, a: t + a, b: t + b + (b <= a ? 1440 : 0) }; }).filter(Boolean); if (!T.length) return null;
  const an = Math.min(...T.map((x) => x.a)), aus = Math.max(...T.map((x) => x.b)), teil = (m, k) => ({ uhr: new Date(m * 6e4).toISOString().slice(11, 16), iso: new Date(m * 6e4).toISOString().slice(0, 10), zeilen: T.filter((x) => x[k] === m).map((x) => x.z) });
  return { anfang: teil(an, "a"), schluss: teil(aus, "b"), ohneUhr: l.length - T.length };
}
/** Die Schichten, die zu einer Minute laufen (« wer arbeitet gerade », « wer ist um 3 Uhr noch da »). uhr « HH:MM » ; die Nacht von gestern zählt mit, wenn sie gelesen ist. */
export function planUm(l, iso, uhr) {
  const m = parseHM(uhr); if (m == null) return [];
  return l.filter((z) => { const a = parseHM(z.von), b = parseHM(z.bis); if (a == null || b == null) return false; const e = b + (b <= a ? 1440 : 0); return (z.iso === iso && m >= a && m < e) || (z.iso === berlinTagPlus(iso, -1) && m + 1440 < e); });
}
/** Die längste Reihe von Tagen am Stück, und alle, die gleich lang sind. → { tage, reihen: [{ von, bis }] } | null */
export function planReihe(l) {
  const T = [...new Set(l.map((z) => z.iso))].sort(), R = []; for (const t of T) { const r = R[R.length - 1]; if (r && berlinTagPlus(r.bis, 1) === t) { r.bis = t; r.tage += 1; } else R.push({ von: t, bis: t, tage: 1 }); }
  if (!R.length) return null; const n = Math.max(...R.map((r) => r.tage)); return { tage: n, reihen: R.filter((r) => r.tage === n).map(({ von, bis }) => ({ von, bis })), alle: R };
}
/** Die Tage ohne eine passende Zeile. */
export const planFrei = (lesung, f = {}) => { const da = new Set(planFiltern(lesung, f).map((z) => z.iso)); return planTage(lesung, f).filter((t) => !da.has(t)); };
/** Mit wem jemand in derselben Schicht steht. → Gruppen nach Person, die häufigsten zuerst */
export function planMitWem(lesung, person, f = {}) {
  const S = new Set(planFiltern(lesung, { ...f, person }).map((z) => z.schicht)), l = planFiltern(lesung, { ...f, person: null, funktion: null }).filter((z) => S.has(z.schicht) && !istDie(z, person));
  return planNach(l, "person").sort((a, b) => b.mass.tage - a.mass.tage || a.wort.localeCompare(b.wort));
}
/** Die Fahrzeuge je Tag und Baustelle : das Fahrzeug fährt mit der Person, der es an dem Tag zugeordnet ist (`zuordnungen`, sonst die feste Person am Fahrzeug) ; `leute` gibt der Kennung ihren Namen, wenn der Plan nur Namen trägt. → [{ iso, baustelle, schicht, person, fahrzeugId, kennzeichen, von, bis }] */
export function planFahrzeuge(l, fuhrpark, leute = []) {
  const Z = L(fuhrpark && fuhrpark.zuordnungen), aus = [], jeTag = planNach(l, "tag").map((g) => [g.key, g.zeilen]), nameVon = (id) => txt((L(leute).find((m) => id && txt(m.id) === id) || {}).name);
  for (const v of L(fuhrpark && fuhrpark.fahrzeuge)) if (!v.deletedAt && !v.geloescht) for (const [iso, zz] of jeTag) {
    const z = mitarbeiterFuerFahrzeugAm(Z, v.id, iso), id = txt(z ? z.mitarbeiterId : v.mitarbeiterId), name = nameVon(id) || txt(z ? z.mitarbeiterName : ""); if (!id && !name) continue;
    for (const x of zz) if (istDie(x, { id, name })) aus.push({ iso, baustelle: x.baustelle, schicht: x.schicht, person: x.person, fahrzeugId: txt(v.id), kennzeichen: txt(v.kennzeichen) || txt(v.name) || txt(v.bezeichnung) || txt(v.id), von: x.von, bis: x.bis });
  }
  return aus.sort((a, b) => a.iso.localeCompare(b.iso) || a.kennzeichen.localeCompare(b.kennzeichen));
}
