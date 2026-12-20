// ============================================================
//  QCM D11 (30.10.2026, Entscheid des Inhabers) — DIE NOTIZEN DER
//  PLAN-ZELLEN, DIE DIE WOCHE WECHSELN.
//
//  Frage des QCM : « Notes des cases du plan qui changent de semaine ».
//  Antwort, wörtlich : « a) Oui, avec sauvegarde, essai et comptage
//  avant/après ».
//
//  WAS HIER ÜBERHAUPT PASSIERT, in der Reihenfolge der Daten :
//  Der Plan lebt in der Woche. `weekToRows` (data/repositories/planung.js)
//  schreibt jede belegte Tageszelle als eine Schicht mit dem Schlüssel
//  `plan:<weekTag>:b<bi>:t<tag>` ; die Notizen der Zelle reisen im Beifahrer
//  `notiz.v2kv.z` mit. Der Schlüssel NENNT also die Woche, und die Spalte
//  `datum` sagt, an welchem Tag die Zelle wirklich steht.
//
//  Wechselt eine Zelle die Woche — der Planer zieht den Sonntag in den
//  Montag der Folgewoche (`tagUebertragen`, concept §8.2), oder eine
//  Datums-Reparatur rückt die Woche (`scripts/v10/balayage/
//  plandatum-reparatur.mjs`) —, dann bekommt die NEUE Woche eine neue Zeile
//  mit einem neuen Schlüssel. Die ALTE Zeile bleibt stehen: der Backfill
//  zählt sie als `fehlend` und lässt sie (seit K4-BACKFILL-SICHER löscht er
//  ohne `p_loeschen` nichts mehr). Die Notiz ist damit NICHT verloren —
//  sie steht zweimal da, einmal lebendig in der neuen Woche und einmal als
//  Gespenst in der alten.
//
//  DREI FÄLLE, UND NUR EINER DAVON DARF ETWAS SCHREIBEN :
//   ① VERWAIST : am Zielschlüssel steht keine Zeile. Die Notiz existiert
//     NUR hier. Sie muss mitgehen — das ist der Umzug.
//   ② DOPPELT : am Zielschlüssel steht dieselbe Notiz, Abdruck für Abdruck.
//     Die alte ist eine Kopie; sie darf nach der Sicherung weg.
//   ③ ABWEICHEND : am Zielschlüssel steht eine ANDERE Notiz. Dann passiert
//     NICHTS. Zwei verschiedene Notizen sind zwei Aussagen von Menschen;
//     keine von beiden wird von einem Lauf überschrieben. Sie geht auf die
//     Liste für die Hand. (Dieselbe Grenze, die der Inhaber zu D12 gezogen
//     hat: « sans écraser ».)
//
//  DIE ZÄHLUNG VORHER/NACHHER HAT ZÄHNE. Gezählt wird nicht nur, WIE VIELE
//  Notizen es gibt, sondern WELCHE: jede normalisierte Notiz bekommt einen
//  stabilen Abdruck (`abdruckVon`). `verloren` ist die Menge der Abdrücke,
//  die es vorher gab und nachher NIRGENDS mehr gibt. Diese Zahl muss 0 sein,
//  sonst hält der Lauf an. Eine entfernte Kopie ist kein Verlust (der Abdruck
//  lebt am Ziel weiter) — und genau das kann eine reine Stückzahl nicht
//  unterscheiden.
//
//  WAS „NOTIZ“ ZÄHLT, nicht hier entschieden, sondern zitiert :
//  `zusatzNormalisieren` sagt, welche Felder eine Zelle tragen darf, und
//  `zusatzZusammenfassen` sagt, was das Haus „Notizen“ nennt (Hinweise +
//  Bemerkungen, woche.js). Ein neues Feld im Zusatz wird darum
//  mitgezählt, ohne dass hier eine Liste nachgepflegt werden muss.
//
//  DIESE DATEI SCHREIBT NICHT. Sie liest Zeilen, rechnet und gibt einen
//  Plan zurück. Die Sicherung (`backfill_sicherungen`, Migration
//  20261031099400), der Schreiblauf und der Rückweg gehören der
//  Deploy-Sitzung.
//  Bank : src/__tests__/qcm/d11-plan-notizen-wochenwechsel.test.js
// ============================================================
import { zusatzNormalisieren, zusatzZusammenfassen } from "../woche.js";
import { montagVonWeekTag, weekTagFor, isoDay, revDate, berlinTag } from "../dates.js";

/** Der Schlüssel einer Tageszelle, so wie `weekToRows` ihn schreibt. */
export const PLAN_SCHLUESSEL = /^plan:(.+):b(\d+):t([0-6])$/;

/** Schlüssel → { weekTag, bi, t }, oder null. Rein. */
export function schluesselLesen(key) {
  const m = PLAN_SCHLUESSEL.exec(String(key || "").trim());
  if (!m) return null;
  const weekTag = m[1].trim();
  if (!weekTag || !montagVonWeekTag(weekTag)) return null;
  return { weekTag, bi: Number(m[2]), t: Number(m[3]) };
}

/** Der Montag der Woche, in der ein Tagesdatum wirklich liegt, oder null.
 *  Montag = Tag 0, wie überall im Haus (`dayDate`). */
export function montagVonDatum(datum) {
  const d = revDate(/^\d{4}-\d{2}-\d{2}$/.test(String(datum || "")) ? String(datum) + "T00:00:00" : datum);
  if (!d || isNaN(d)) return null;
  const m = new Date(d);
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  m.setHours(0, 0, 0, 0);
  return m;
}

/** Der Tagesindex 0..6 eines Datums in seiner eigenen Woche, oder null. */
export function tagVonDatum(datum) {
  const m = montagVonDatum(datum);
  if (!m) return null;
  const d = revDate(String(datum) + "T00:00:00");
  return d && !isNaN(d) ? Math.round((d - m) / 86400000) : null;
}

/** Ein stabiler Abdruck einer Notiz: dieselbe Notiz, dieselbe Zeichenkette,
 *  unabhängig von der Reihenfolge der Schlüssel. "" wenn keine Notiz. */
export function abdruckVon(z) {
  const n = zusatzNormalisieren(z);
  if (!n) return "";
  const stabil = (x) => {
    if (Array.isArray(x)) return x.map(stabil);
    if (x && typeof x === "object") {
      const out = {};
      for (const k of Object.keys(x).sort()) if (x[k] !== undefined) out[k] = stabil(x[k]);
      return out;
    }
    return x;
  };
  return JSON.stringify(stabil(n));
}

/** Eine Zeile `schichten` → was sie über ihre Woche und ihre Notiz sagt.
 *  Erwartet { source_key, datum, notiz }. null, wenn der Schlüssel keine
 *  Plan-Zelle nennt (eine Zeile, die diesem Lauf nicht gehört). */
export function zelleLesen(row) {
  const s = schluesselLesen(row && row.source_key);
  if (!s) return null;
  let v2kv = null, sidecar = false;
  try {
    const x = JSON.parse((row && row.notiz) || "{}");
    if (x && typeof x.v2kv === "object" && x.v2kv) { v2kv = x.v2kv; sidecar = true; }
  } catch { /* keine Beifahrer-Notiz: die Zelle trägt dann keinen Zusatz */ }
  const z = zusatzNormalisieren(v2kv && v2kv.z);
  const datum = /^\d{4}-\d{2}-\d{2}$/.test(String((row && row.datum) || "")) ? String(row.datum) : "";
  const monKey = montagVonWeekTag(s.weekTag);
  const monDatum = montagVonDatum(datum);
  // Die Woche steht DREIMAL in derselben Zeile: im Schlüssel, im Datum und im
  // Beifahrer (`v2kv.monday`, aus dem `rowsToWeek` die Woche wieder aufbaut).
  // Widerspricht der Beifahrer dem Schlüssel, liest sich die Woche anders, als
  // sie heisst — das gehört in den Befund, auch wenn es keine Notiz bewegt.
  const monBeifahrer = v2kv ? montagVonDatum(berlinTag(v2kv.monday)) : null;   // M10-B1 (04.12) : l'instant du lundi de Berlin, lu en Berlin (sous TZ=UTC isoDay le lisait au dimanche)
  const wocheDatum = monDatum ? weekTagFor(monDatum) : "";
  const tNeu = datum ? tagVonDatum(datum) : null;
  // OHNE DATUM KEIN URTEIL (dieselbe Regel wie D2 und O3): eine Zeile ohne
  // lesbares Datum wird nicht als Wochenwechsel gemeldet, sondern gezählt
  // und gelassen.
  const gewechselt = !!(monKey && monDatum && isoDay(monKey) !== isoDay(monDatum));
  return {
    key: row.source_key, weekTag: s.weekTag, bi: s.bi, t: s.t, datum, sidecar,
    z, zahl: zusatzZusammenfassen(z), abdruck: abdruckVon(z),
    montagKey: monKey ? isoDay(monKey) : "", montagDatum: monDatum ? isoDay(monDatum) : "",
    montagBeifahrer: monBeifahrer ? isoDay(monBeifahrer) : "",
    beifahrerAbweichend: !!(monKey && monBeifahrer && isoDay(monKey) !== isoDay(monBeifahrer)),
    wocheDatum, gewechselt,
    zielKey: gewechselt && wocheDatum && tNeu != null ? `plan:${wocheDatum}:b${s.bi}:t${tNeu}` : null,
  };
}

/** Die Zählung über eine Menge Zellen. Rein. */
export function notizZaehlung(zellen) {
  const z = { zellen: 0, mitNotiz: 0, notizen: 0, hinweise: 0, bemerkungen: 0, kontakte: 0, felder: 0 };
  for (const c of zellen || []) {
    if (!c) continue;
    z.zellen++;
    if (!c.z) continue;
    z.mitNotiz++;
    z.notizen += c.zahl.notizen;
    z.hinweise += c.zahl.hinweise;
    z.bemerkungen += c.zahl.bemerkungen;
    z.kontakte += c.zahl.kontakte;
    z.felder += Object.keys(c.z).length;
  }
  return z;
}

/** Der Plan: wer umzieht, wer eine Kopie ist, wer auf die Hand wartet.
 *  Schreibt nichts. */
export function umzugsPlan(rows) {
  const zellen = (rows || []).map(zelleLesen).filter(Boolean);
  const fremd = (rows || []).length - zellen.length;
  const nachKey = new Map();
  for (const c of zellen) nachKey.set(c.key, c);
  const umzuege = [], doppel = [], abweichend = [], ohneNotiz = [];
  for (const c of zellen) {
    if (!c.gewechselt) continue;
    if (!c.z) { ohneNotiz.push(c.key); continue; }
    const ziel = c.zielKey ? nachKey.get(c.zielKey) || null : null;
    const fall = { key: c.key, zielKey: c.zielKey, vonWoche: c.weekTag, nachWoche: c.wocheDatum,
      datum: c.datum, notizen: c.zahl.notizen, kontakte: c.zahl.kontakte, abdruck: c.abdruck };
    if (!c.zielKey) { abweichend.push({ ...fall, grund: "kein_zielschluessel" }); continue; }
    if (!ziel) umzuege.push({ ...fall, grund: "verwaist" });
    else if (ziel.abdruck === c.abdruck) doppel.push({ ...fall, grund: "doppelt" });
    else abweichend.push({ ...fall, grund: "ziel_traegt_andere_notiz", zielNotizen: ziel.zahl.notizen });
  }
  const vorher = notizZaehlung(zellen);
  // Die Probe: die Abdrücke VORHER, und die Abdrücke, die der Plan übrig
  // lässt. Ein Umzug nimmt seinen Abdruck mit, eine Kopie fällt weg, eine
  // abweichende Zelle bleibt, wie sie ist.
  const vorherAbdruecke = new Set(zellen.filter((c) => c.z).map((c) => c.abdruck));
  const wegfallend = new Set([...doppel.map((d) => d.key)]);
  const nachherAbdruecke = new Set();
  for (const c of zellen) {
    if (!c.z) continue;
    if (wegfallend.has(c.key)) continue; // die Kopie fällt, der Abdruck lebt am Ziel
    nachherAbdruecke.add(c.abdruck);
  }
  for (const u of umzuege) nachherAbdruecke.add(u.abdruck); // zieht mit, bleibt dieselbe Notiz
  for (const d of doppel) nachherAbdruecke.add(d.abdruck);  // steht am Ziel schon
  const verloren = [...vorherAbdruecke].filter((a) => !nachherAbdruecke.has(a));
  // Nachher wird nicht von Hand abgezogen, sondern NEU GEZÄHLT: über dieselbe
  // Menge Zellen, bei der die Kopien keine Notiz mehr tragen. Eine Zeile
  // verschwindet dabei nicht (ob die Gespenster-Zeile selbst weg soll, ist die
  // Frage des Backfills, `p_loeschen`, nicht diese) — nur ihre Notiz.
  const nachher = notizZaehlung(zellen.map((c) => (wegfallend.has(c.key)
    ? { ...c, z: null, zahl: zusatzZusammenfassen(null), abdruck: "" } : c)));
  return { zellen: zellen.length, fremde_zeilen: fremd, ohne_sidecar: zellen.filter((c) => !c.sidecar).length,
    beifahrer_abweichend: zellen.filter((c) => c.beifahrerAbweichend).map((c) => c.key),
    gewechselt: zellen.filter((c) => c.gewechselt).length, gewechselt_ohne_notiz: ohneNotiz.length,
    umzuege, doppel, abweichend, zaehlung: { vorher, nachher, verloren } };
}

/** Die Probe vor dem Schreiben: stimmt die Zählung ? Rein.
 *  « avec sauvegarde, essai et comptage avant/après » — weicht eine Zahl ab,
 *  hält der Lauf an, statt weiterzuschreiben. */
export function planStimmt(plan) {
  if (!plan || !plan.zaehlung) return { ok: false, grund: "kein Plan" };
  const { vorher, nachher, verloren } = plan.zaehlung;
  if (verloren.length) return { ok: false, grund: `${verloren.length} Notiz(en) hätten niemanden mehr` };
  const kopienNotizen = plan.doppel.reduce((s, d) => s + d.notizen, 0);
  if (nachher.notizen !== vorher.notizen - kopienNotizen)
    return { ok: false, grund: "Notiz-Zahl nachher passt nicht zu vorher minus den Kopien" };
  if (nachher.mitNotiz !== vorher.mitNotiz - plan.doppel.length)
    return { ok: false, grund: "Zahl der Zellen mit Notiz passt nicht" };
  return { ok: true, grund: "" };
}
