// ============================================================
//  V2 · REPLI · texte.js (C2-CONSTATS-REPLI, I164, compte 2, 19.12.2026) — les sorties des moteurs c2 relues quand une
//  source manque : « nicht gelesen » / « nicht gemessen » au lieu d'un zéro ou d'une affirmation favorable (règle C1).
//  Appelé SEULEMENT par les portes (szenario/equipe.js, personal/equipe.js, porte réponse de personal) quand `repliAn()` :
//  les moteurs (aenderung.js, teamNachweis.js, moteur réponse de personal) restent purs et inchangés. Une source lue → la sortie
//  d'origine, le même objet. PUR : aucun import hors de v2, ni React, ni I/O, ni horloge, ni paie.
// ============================================================
import { stundenText as std } from "../kern/index.js";

/** Les sources d'un état { [nom]: "gelesen" | … } qui ne sont pas lues, triées ; `pflicht` restreint la liste. */
export function nichtGelesen(quellen, pflicht = null) {
  const q = quellen && typeof quellen === "object" ? quellen : {};
  const namen = Array.isArray(pflicht) ? pflicht : Object.keys(q);
  return namen.filter((n) => q[n] !== "gelesen").map(String).sort();
}

/** « Daten nicht gelesen: Wochenplan, Verfügbarkeit » */
export const nichtGelesenText = (namen) => `Daten nicht gelesen: ${namen.join(", ")}`;

/** §7.7 · aenderung.js:67 — `aenderungBeziffern(welt, …)` : aucun « möglich », aucune heure chiffrée sans source personnel. */
export function aenderungOhneQuelle(r, welt) {
  const q = nichtGelesen(welt && welt.personal && welt.personal.quellen);
  if (!r || !q.length) return r;
  const ng = nichtGelesenText(q);
  const spalten = r.spalten.map((s) => {
    const kurz = `${s.tag}: nicht gemessen – ${ng}.`;
    if (!s.vorschlag) return { ...s, text: kurz, nichtGelesen: q };
    const v = s.vorschlag.verstaerkung;
    const verstaerkung = v ? { ...v, reicht: null, text: `Verstärkung ${Object.entries(v.funktionen).map(([f, a]) => `${a} × ${f}`).join(", ")} am ${s.tag}: nicht gemessen – ${ng}.` } : null;
    const andererTermin = { tag: null, text: `Anderer Termin: nicht gemessen – ${ng}.` };
    const vorschlag = { ...s.vorschlag, verstaerkung, andererTermin };
    return { ...s, vorschlag, nichtGelesen: q, text: [kurz, verstaerkung && verstaerkung.text, andererTermin.text, vorschlag.teilung].filter(Boolean).join(" ") };
  });
  return { ...r, moeglicheTermine: [], spalten, nichtGelesen: q };
}

/** §7.7 · aenderung.js:101 — `annahmenAB(welt, a, b)` : jamais « 0 Std. bereit » ni « dieselbe Deckung » sans source personnel.
 *  Les deux welt sont celles des variantes (welt + a, welt + b) : leurs sources, lues dans `r.a/r.b.ergebnis.personal.quellen`.
 *  Les hypothèses (annahmen) restent ; les heures, les différences et les états protégés d'une variante non lue → « nicht gemessen ». */
export function annahmenOhneQuelle(r) {
  const qv = (v) => nichtGelesen(v && v.ergebnis && v.ergebnis.personal && v.ergebnis.personal.quellen);
  const qa = r ? qv(r.a) : [], qb = r ? qv(r.b) : [];
  if (!qa.length && !qb.length) return r;
  const q = [...new Set([...qa, ...qb])].sort();
  const ng = nichtGelesenText(q);
  const ohne = (v, qx) => {
    if (!qx.length) return v;
    const t = `nicht gemessen – ${nichtGelesenText(qx)}`;
    const summe = (s) => ({ ...s, minutenBereit: null, minutenBedingt: null, minutenExponiert: null, minutenBetroffen: null, text: t });
    return { ...v, nichtGelesen: qx, kurz: { ...v.kurz, summe: summe(v.kurz.summe) }, ergebnis: { ...v.ergebnis, summe: summe(v.ergebnis.summe) } };
  };
  const a = ohne(r.a, qa), b = ohne(r.b, qb);
  const an = r.annahmen;
  const teil = (v, l) => `${v.name}: ${l.length ? l.join("; ") : "keine Annahme geändert"}.`;
  const geschuetzt = r.geschuetzt.map((g) => ({ ...g, a: qa.length ? null : g.a, b: qb.length ? null : g.b, basis: null }));
  const text = `${teil(a, an.a)} ${teil(b, an.b)} `
    + (r.geschuetzt.length ? `Geschützte Einsätze: nicht gemessen – ${ng}.` : "Keine geschützten Einsätze.")
    + ` ${a.name}: ${a.kurz.summe.text}. ${b.name}: ${b.kurz.summe.text}.`;
  return { ...r, a, b, gleich: null, unterschiede: [], geschuetzt, nichtGelesen: q, text };
}

/** §7.7 · teamNachweis.js:150 — ni « 0 Std. … bereit », ni « alle Posten sind gemeinsam besetzbar » ; aucun poste lu → « nicht gelesen ». */
export function teamOhneQuelle(o, eingabe) {
  const q = o ? nichtGelesen(o.quellen, Array.isArray(eingabe && eingabe.pflichtQuellen) ? eingabe.pflichtQuellen : null) : [];
  if (!q.length) return o;
  const ng = nichtGelesenText(q);
  const k = o.kontrolle;
  const kontrolle = k.bedarfGesamt
    ? { ...k, minutenBereit: null, text: k.text.replace(`${std(k.minutenBereit)} von ${std(k.minutenGefordert)} bereit`, `bereit: nicht gemessen (von ${std(k.minutenGefordert)})`) }
    : { ...k, minutenBereit: null, minutenGefordert: null, text: `Posten: nicht gelesen – ${ng}.` };
  const schranke = !k.bedarfGesamt || !o.schranke.offenInBesterLoesung ? { ...o.schranke, text: `Gemeinsame Besetzung: nicht gemessen – ${ng}.` } : o.schranke;
  const n = o.mangelNachweise;
  return { ...o, kontrolle, schranke, nichtGelesen: q, text: `${kontrolle.text} ${schranke.text}${n.length ? ` ${n[0].text}` : ""}` };
}

/** Réserve g · moteur réponse (personal, l. 88) — Verfügbarkeit non lue ≠ « Antwort offen » ; rien lu ≠ « Keine Person mit offener Antwort ». */
export function antwortOhneQuelle(r, eingabe) {
  const quellen = (eingabe && eingabe.quellen) || {};
  const q = nichtGelesen(quellen);
  if (!r || !q.length) return r;
  if (!r.personen.length) return { ...r, nichtGelesen: q, text: `Antworten: nicht gemessen – ${nichtGelesenText(q)}.` };
  if (!("Verfügbarkeit" in quellen) || quellen["Verfügbarkeit"] === "gelesen") return r;
  let text = r.text;
  const personen = r.personen.map((p) => {
    const neu = `${p.anzeige} · Verfügbarkeit nicht gelesen (nicht als sicher verfügbar gezählt). Wirkung einer Antwort: nicht gemessen.`;
    text = text.split(p.text).join(neu);
    return { ...p, text: neu };
  });
  return { ...r, personen, nichtGelesen: q, text };
}
