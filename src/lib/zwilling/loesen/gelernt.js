// ============================================================
//  DER ZWILLING LERNT AUS DEN DRÜCKEN (ZWILLING-SMART-3, 25.12.2026 ; V9 im Dossier-Konzept ; Schlüssel zwilling:dossier_1225). PUR.
//  Wer bei derselben Ursache den vorgeschlagenen Knopf immer wieder liegen lässt und einen anderen nimmt, findet diesen beim nächsten Mal vorn, mit dem Grund daneben und « Vergessen ».
//   · Nur die Reihenfolge : kein Knopf kommt dazu, keiner fällt weg, keiner wird gedrückt. « Aufgabe an … » zählt nicht mit.
//   · Gezählt wird immer gegen den Vorschlag des Registers. Wer wieder diesen nimmt, holt ihn also selbst zurück.
//   · Je Konto und Profil. Gemerkt sind nur Nummern von Ursachen und Lösungen und eine Zahl : keine Sache, kein Name.
//  Speicher : gelernt-speicher.js.
// ============================================================
/** Ab dreimal, wie beim Lernen des Assistenten (josan.lernen : « weil du 3× Nein gesagt hast »). */
export const GENUG = 3;
const T = "~";
export const merkId = (wer, ursache, statt, nimmt) => [wer.drole, ursache, statt, nimmt].join(T);
const zahl = (l, id) => { const x = l.find((e) => e && e.id === id); return x ? Number(x.n) || 0 : 0; };
const echte = (l) => l.filter((x) => !x.loesung.aufgabe);
/** Der Vorschlag des Registers unter den echten Lösungen ; null, wenn es keine Wahl gibt. */
export function vorschlagVon(l) { const e = echte(l); return e.length < 2 ? null : (e.find((x) => x.haupt) || e[0]).loesung.id; }

/** Was die Person hier meist statt des Vorschlags nimmt : mindestens dreimal, und öfter als alles andere zusammen ; sonst null. */
export function meist(l, merk, ursache, wer) {
  const statt = vorschlagVon(l); if (!statt || !Array.isArray(merk) || !merk.length || !wer.drole) return null;
  const kopf = merkId(wer, ursache, statt, ""), alle = merk.filter((e) => e && String(e.id).startsWith(kopf)).reduce((s, e) => s + (Number(e.n) || 0), 0);
  return echte(l).find((x) => { const n = x.loesung.id === statt ? 0 : zahl(merk, kopf + x.loesung.id); return n >= GENUG && n * 2 > alle; }) || null;
}
/** Wie eine Lösung als Wahl heißt : ihr eigenes Wort (« die zweite Lösung »), sonst das des Knopfs, in Anführung ; null : ohne ihre Sache nicht zu sagen. */
export function wortDer(l, dinge = []) {
  if (l.lernwort) return l.lernwort; const n = dinge.length || 1;
  for (const f of [() => (typeof l.kurz === "function" ? l.kurz(n, dinge) : l.kurz), () => l.knopf(n, dinge)]) try { const t = String(f() || "").trim(); if (t) return `„${t}“`; } catch { /* das Wort braucht seine Sache */ }
  return null;
}
/** Die Lösungen in der Reihenfolge dieser Person. Nichts gelernt : dieselbe Liste. */
export function folgeNach(l, merk, ursache, wer) {
  const x = meist(l, merk, ursache, wer); if (!x) return l;
  return [{ ...x, haupt: true, gelernt: `Du nimmst hier meist ${wortDer(x.loesung, x.dinge)}.` }, ...l.filter((y) => y !== x).map((y) => ({ ...y, haupt: false }))];
}
/** Alles, was bei diesem Profil gerade vorn steht, für « Das habe ich gelernt » : [{ weg, ursache, statt, nimmt, n, am }]. */
export function gelerntesAus(merk, wer) {
  const je = new Map(); for (const e of Array.isArray(merk) ? merk : []) { const [d, ursache, statt, nimmt] = String((e && e.id) || "").split(T), n = Number(e && e.n) || 0; if (!nimmt || d !== wer.drole || n < 1) continue; const weg = merkId(wer, ursache, statt, ""), x = je.get(weg) || { alle: 0, l: [] }; x.alle += n; x.l.push({ weg, ursache, statt, nimmt, n, am: e.am || null }); je.set(weg, x); }
  return [...je.values()].flatMap(({ alle, l }) => l.filter((x) => x.nimmt !== x.statt && x.n >= GENUG && x.n * 2 > alle));
}
/** Ein Druck als Änderung des Merkzettels ; null : hier gab es nichts zu wählen. */
export function druckVon(l, loesung, ursache, wer) { const statt = vorschlagVon(l); return statt && wer.drole && echte(l).some((x) => x.loesung.id === loesung) ? { id: merkId(wer, ursache, statt, loesung), um: 1 } : null; }
/** « Vergessen » : alles, was bei diesem Vorschlag gemerkt ist. */
export function vergessenVon(l, ursache, wer) { const statt = vorschlagVon(l); return statt ? { weg: merkId(wer, ursache, statt, "") } : null; }

/** So viele Zeilen nimmt auch der Server ; die ältesten gehen zuerst. */
export const HOECHSTENS = 200;
/** Den Merkzettel ändern : { id, um: 1 | -1 } oder { weg: Anfang }. */
export function anwenden(merk, a, am) {
  const l = (Array.isArray(merk) ? merk : []).filter((e) => e && e.id && Number(e.n) > 0); if (!a) return l; if (a.weg) return l.filter((e) => !String(e.id).startsWith(a.weg));
  const n = zahl(l, a.id) + a.um, rest = l.filter((e) => e.id !== a.id); return (n > 0 ? [{ id: a.id, n, am }, ...rest] : rest).slice(0, HOECHSTENS);
}
