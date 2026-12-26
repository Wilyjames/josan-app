// ============================================================
//  DER ZWILLING ALS LEITSTAND, Teil F (Schlüssel zwilling:leitstand_1226, 26.12.2026) — PUR : kein Bildschirm, kein Netz, keine Datenbank.
//  Die Zeitleiste : jetzt → 24 Stunden → 7 Tage, mit den Schichten in Gefahr und den echten Fristen. Die Seite rechnet nichts nach (direkt/kern/eingang.js → seite/kern/kern.js).
//  Eine Schicht hat eine Uhrzeit und steht an ihrem Beginn. Eine Frist hat nur einen Tag : Sie steht in der Mitte ihres Tages und trägt nie eine Uhrzeit, die niemand eingetragen hat.
//  Zeiten sind Minuten wie im Rechenkern (v2/kern/zeit.js). Links stehen die 24 Stunden mit ihrer Uhrzeit, rechts die sechs Tage danach, ein Zeichen je Tag. `knick` = wo die 24 Stunden enden (Anteil der Breite ; am Telefon früher, damit jeder Tag Platz für den Finger hat).
// ============================================================
import { berlinMinuten, berlinTeile, plusTage } from "../../v2/kern/zeit.js";

export const ZL_TAG = 1440, ZL_ENDE = 7 * 1440, ZL_KNICK = 0.5;
const L = (x) => (Array.isArray(x) ? x : []), da = (x) => typeof x === "number" && Number.isFinite(x), WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const menge = (n, eins, viele) => `${n.toLocaleString("de-DE")} ${n === 1 ? eins : viele}`, uhr = (um) => berlinTeile(um).uhr;
const kurz = (t) => `${WT[new Date(t + "T12:00:00Z").getUTCDay()]} ${t.slice(8)}.${t.slice(5, 7)}.`;
const tagWort = (t, h) => (t === h ? "heute" : t === plusTage(h, 1) ? "morgen" : kurz(t)), gross = (t) => t && t[0].toUpperCase() + t.slice(1);

/** Der Platz eines Zeitpunkts auf der Leiste, 0 bis 1. Vor jetzt : 0, nach sieben Tagen : 1. */
export function zlPlatz(um, jetzt, knick = ZL_KNICK) {
  const m = Math.max(0, Math.min(ZL_ENDE, um - jetzt));
  return m <= ZL_TAG ? (m / ZL_TAG) * knick : knick + ((m - ZL_TAG) / (ZL_ENDE - ZL_TAG)) * (1 - knick);
}
/** Die Mitte eines Tages, soweit er zwischen ab und dem Ende der Leiste liegt ; null : er liegt ganz daneben. Was schon vorbei ist, steht heute. */
function tagPlatz(tag, jetzt, knick, ab = jetzt) {
  const h = berlinTeile(jetzt).tag, t = tag < h ? h : tag, a = Math.max(ab, berlinMinuten(t, "00:00")), b = Math.min(jetzt + ZL_ENDE, berlinMinuten(plusTage(t, 1), "00:00"));
  return b <= a ? null : (zlPlatz(a, jetzt, knick) + zlPlatz(b, jetzt, knick)) / 2;
}
/** Die Beschriftung : volle sechs Stunden im ersten Tag, danach jeder Tagesbeginn in der Mitte seines Tages */
export function zlMarken(jetzt, knick = ZL_KNICK) {
  const aus = [{ x: 0, t: "Jetzt", art: "jetzt" }], h = berlinTeile(jetzt).tag;
  for (let d = 0; d <= 1; d++) for (const z of ["00:00", "06:00", "12:00", "18:00"]) { const u = berlinMinuten(plusTage(h, d), z), m = u - jetzt; if (m >= 120 && m <= ZL_TAG - 180) aus.push({ x: zlPlatz(u, jetzt, knick), t: z === "00:00" ? kurz(plusTage(h, d)).slice(0, 2) : String(+z.slice(0, 2)), art: z === "00:00" ? "nacht" : "uhr", um: u }); }
  aus.push({ x: knick, t: "24 Std.", art: "knick" });
  for (let d = 1; d <= 7; d++) { const t = plusTage(h, d), a = Math.max(jetzt + ZL_TAG, berlinMinuten(t, "00:00")), b = Math.min(jetzt + ZL_ENDE, berlinMinuten(plusTage(t, 1), "00:00")); if (b - a >= 720) aus.push({ x: (zlPlatz(a, jetzt, knick) + zlPlatz(b, jetzt, knick)) / 2, t: kurz(t).slice(0, 2), lang: kurz(t), art: "tag", ab: zlPlatz(a, jetzt, knick) }); }
  return aus;
}
/** Am Telefon : acht gleich breite Tage, heute zuerst. So hat jedes Zeichen seinen Tag darunter und Platz für den Finger. */
export const zlTage = (jetzt) => { const h = berlinTeile(jetzt).tag; return [0, 1, 2, 3, 4, 5, 6, 7].map((d) => { const t = plusTage(h, d); return { x: d / 7, t: d ? kurz(t).slice(0, 2) : "Heute", lang: d ? kurz(t) : "", art: "tag", tag: t }; }); };
/** Wann : „läuft schon, bis 14:30 Uhr“ · „heute, 22:00 Uhr“ · eine Frist nur mit ihrem Tag, eine alte mit „schon vorbei“ */
export function zlWann(p, jetzt) {
  const h = berlinTeile(jetzt).tag; if (p.art === "frist") return p.tag < h ? `seit ${kurz(p.tag)} vorbei` : tagWort(p.tag, h);
  return p.von <= jetzt ? `läuft schon${da(p.bis) ? `, bis ${uhr(p.bis)} Uhr` : ""}` : `${tagWort(berlinTeile(p.von).tag, h)}, ${uhr(p.von)} Uhr`;
}
/**
 * @param o.gelesen  false : der Wochenplan ist nicht gelesen. Dann steht das da, nie „nichts in Gefahr“.
 * @param o.gefahr   [{ von, bis, was, grund, std, hin, mein }] die eine Lage der Woche (dieselbe Liste wie im Instrument Machbarkeit)
 * @param o.fristen  [{ tag, was, folge, hin, mein }] die Fristen der Vorschau, die selbst keine Schicht sind
 * @param o.fristenGelesen  false : die Fristen fehlen
 * @param o.abstand  so nah (Anteil der Breite) dürfen zwei Zeichen in den 24 Stunden stehen ; näheres wird ein Zeichen mit seiner Zahl. Danach ist es immer ein Zeichen je Tag
 * @param o.jeTag  true : ein Zeichen je Tag, von heute an, auf zlTage (Telefon) ; abstand und knick zählen dann nicht für den Platz
 * @returns { punkte: [{ x, n, schichten, fristen, laeuft, l, titel }], marken, schichten, fristen, tag: { schichten, fristen }, naechste, satz, dazu, ton, kurz: { satz, dazu } | null }
 */
export function zeitleiste({ jetzt, gefahr = [], fristen = [], gelesen = true, fristenGelesen = true, rechnet = false, abstand = 0.05, knick = ZL_KNICK, jeTag = false }) {
  const ende = jeTag ? berlinMinuten(plusTage(berlinTeile(jetzt).tag, 8), "00:00") : jetzt + ZL_ENDE;   // je Tag gezeichnet : auch der letzte Tag gilt ganz, sonst fehlte sein Abend
  const s = L(gefahr).filter((q) => da(q.von) && q.von < ende && (!da(q.bis) || q.bis > jetzt)).map((q) => ({ ...q, art: "schicht", x: zlPlatz(q.von, jetzt, knick), t: q.von > jetzt + ZL_TAG ? berlinTeile(q.von).tag : "" }));
  const f = L(fristen).filter((q) => /^\d{4}-\d\d-\d\d$/.test(q.tag || "")).map((q) => ({ ...q, art: "frist", x: tagPlatz(q.tag, jetzt, knick), t: berlinMinuten(q.tag, "00:00") > jetzt + ZL_TAG ? q.tag : "" })).filter((q) => q.x != null);
  const alle = [...s, ...f].map((q) => ({ ...q, wann: zlWann(q, jetzt) })).sort((a, b) => a.x - b.x || (a.art === b.art ? 0 : a.art === "schicht" ? -1 : 1) || !!b.mein - !!a.mein || (a.von || 0) - (b.von || 0));
  const punkte = [], tage = jeTag ? zlTage(jetzt) : null, tagVon = (q) => { const h = berlinTeile(jetzt).tag, t = q.art === "schicht" ? berlinTeile(q.von).tag : q.tag; return t < h ? h : t; };
  if (tage) for (const m of tage) { const l = alle.filter((q) => tagVon(q) === m.tag).sort((a, b) => (a.art === b.art ? 0 : a.art === "schicht" ? -1 : 1) || (a.von || 0) - (b.von || 0)); if (l.length) punkte.push({ x: m.x, t: m.tag, l }); }
  if (!tage) for (const q of alle) { const p = punkte[punkte.length - 1]; const x = q.t ? tagPlatz(q.t, jetzt, knick, jetzt + ZL_TAG) : q.x; if (p && (p.t ? p.t === q.t : x - p.x < abstand - 1e-9)) { p.l.push(q); p.t = q.t; } else punkte.push({ x, t: q.t, l: [q] }); }
  for (const p of punkte) {
    p.n = p.l.length; p.schichten = p.l.filter((q) => q.art === "schicht").length; p.fristen = p.n - p.schichten; p.laeuft = p.l.filter((q) => q.art === "schicht" && q.von <= jetzt).length; p.mein = p.l.some((q) => q.mein);
    const w = [...new Set(p.l.map((q) => (q.art === "schicht" ? (p.laeuft === p.n ? "laufen schon" : tagWort(berlinTeile(Math.max(q.von, jetzt)).tag, berlinTeile(jetzt).tag)) : tagWort(q.tag < berlinTeile(jetzt).tag ? berlinTeile(jetzt).tag : q.tag, berlinTeile(jetzt).tag))))];
    p.titel = p.n === 1 ? `${p.l[0].was}, ${p.l[0].wann}` : `${[p.schichten ? menge(p.schichten, "Schicht", "Schichten") + " in Gefahr" : "", p.fristen ? menge(p.fristen, "Frist", "Fristen") : ""].filter(Boolean).join(" und ")}, ${w.length > 2 ? `${w[0]} bis ${w[w.length - 1]}` : w.join(" und ")}`;
  }
  const im = (q) => (q.art === "schicht" ? q.von <= jetzt + ZL_TAG : q.x <= knick), naechste = s.filter((q) => q.von > jetzt).sort((a, b) => a.von - b.von)[0] || null, laufen = s.filter((q) => q.von <= jetzt).length;
  const tag = { schichten: s.filter(im).length, fristen: f.filter(im).length };
  let satz, dazu, ton;
  if (!gelesen) { satz = "Wochenplan nicht gelesen"; dazu = "Welche Schicht in Gefahr ist, ist nicht bekannt"; ton = "frage"; }
  else if (s.length) { satz = `${menge(s.length, "Schicht", "Schichten")} in Gefahr`; ton = "rot"; dazu = [laufen ? `${laufen} ${laufen === 1 ? "läuft" : "laufen"}` : "", naechste ? `nächste ${zlWann(naechste, jetzt).replace(/^heute, /, "um ")}` : ""].filter(Boolean).join(", "); }
  else if (rechnet) { satz = "Wird gerechnet …"; dazu = "Der Wochenplan ist gleich durchgerechnet"; ton = "frage"; }
  else { satz = "Keine Schicht in Gefahr"; ton = f.length || !fristenGelesen ? "gelb" : "gut"; dazu = !fristenGelesen ? "" : f.length ? `${menge(f.length, "Frist", "Fristen")} in 7 Tagen` : "Auch keine Frist in 7 Tagen"; }
  if (!fristenGelesen) dazu = [dazu, "Fristen nicht gelesen"].filter(Boolean).join(", ");
  /* Steht die Lage schon oben in einem Satz (Teil A), sagt die Leiste nicht dasselbe noch einmal, sondern wie es sich verteilt */
  const nah = [tag.schichten ? menge(tag.schichten, "Schicht", "Schichten") : "", tag.fristen ? menge(tag.fristen, "Frist", "Fristen") : ""].filter(Boolean).join(", "), kurzform = gelesen && fristenGelesen && alle.length ? { satz: "Nächste 7 Tage", dazu: nah ? `${nah} in 24 Std.` : "In 24 Std. nichts" } : null;
  return { punkte, marken: tage || zlMarken(jetzt, knick), schichten: s.length, fristen: f.length, tag, naechste, satz, dazu: gross(dazu), ton, alle, kurz: kurzform };
}
