// ============================================================
//  L'UNTERNEHMENSBUCH — le livre de la maison pour la Geschäftsführung
//  (12.09.2026, décision ⑫). Pur.
//
//  En tête, les chiffres tranchés par le propriétaire : Schichten faites et tombées,
//  heures, carburant en euros, matériel dehors en euros, LN manquants, hommes
//  freigegeben, Erlös, Kosten et Gewinn du mois, points ouverts par
//  Abteilung. Puis une page par Abteilung : ses Kennzahlen, ses
//  Auffälligkeiten, ses Offene Posten. Les livres complets restent chacun
//  à leur place ; celui-ci les RELIT (`welt.buecher[id]`), il ne recalcule rien.
// ============================================================
import { neuesBuch, objekt, tabelle, postenTabelle, clean } from "./_gemeinsam.js";

/** L'ordre de lecture de la Geschäftsführung. */
// 16.10.2026 · BUGS-947 S114-6 — LA QUALITE N'AVAIT PAS DE PAGE. Le
// repository passe bien le livre `qualitaet` dans `welt.buecher`, mais cet
// ordre de lecture l'oubliait : aucune page QM dans l'Unternehmensbuch, alors
// que `auffGesamt` et `offenGesamt` (qui balaient `Object.values(B)`, juste
// dessous) comptaient DEJA ses Auffaelligkeiten et ses points ouverts. La
// maison lisait donc des chiffres de tete qu'aucune page ne justifiait.
export const UNTERNEHMEN_REIHENFOLGE = ["einsatzleitung", "lohn", "kraftstoff", "material", "fuhrpark", "ln", "statistik", "verwaltung", "unterkunft", "fahrgemeinschaft", "projekte", "koordination", "qualitaet"];

const kz = (buch, label) => { const k = (buch && buch.kennzahlen || []).find((x) => x && x.label === label); return k ? k.wert : null; };

/**
 *  @param welt  { buecher: { [abteilungId]: buch }, labels: { [abteilungId]: label },
 *                 fehlend: [{ id, label, grund }] — les Abteilungen dont le
 *                 livre n'a pas pu etre lu (S118-5) }
 */
export function unternehmensbuch(welt, { spanne } = {}) {
  const buch = neuesBuch({ abteilungId: "unternehmen", spanne });
  const B = welt.buecher || {};
  const labels = welt.labels || {};
  const el = B.einsatzleitung, lo = B.lohn, ks = B.kraftstoff, ma = B.material, ln = B.ln, st = B.statistik;
  const offenGesamt = Object.values(B).reduce((s, b) => s + ((b && b.offen) || []).length, 0);
  const auffGesamt = Object.values(B).reduce((s, b) => s + ((b && b.auffaelligkeiten) || []).length, 0);
  buch.kennzahlen = [
    { label: "Schichten durchgeführt", wert: kz(el, "Durchgeführt") ?? "—" },
    { label: "Schichten nicht durchgeführt", wert: kz(el, "Nicht durchgeführt") ?? "—" },
    { label: "Stunden geplant", wert: kz(el, "Stunden geplant") ?? "—" },
    { label: "Kraftstoff freigegeben", wert: kz(ks, "Freigegeben") ?? "—" },
    { label: "Material draußen (Wert)", wert: kz(ma, "Wert draußen (Ende)") ?? "—" },
    { label: "Leistungsnachweise fehlend", wert: kz(ln, "Leistungsnachweise fehlend") ?? kz(el, "Leistungsnachweise fehlen") ?? "—" },
    { label: "Lohn-Freigaben", wert: kz(lo, "Freigaben") ?? "—" },
    { label: "Erlös", wert: kz(st, "Erlös") ?? "—" },
    { label: "Kosten", wert: kz(st, "Kosten") ?? "—" },
    { label: "Gewinn", wert: kz(st, "Gewinn") ?? "—" },
    { label: "Auffälligkeiten (alle Abteilungen)", wert: auffGesamt },
    { label: "Offene Posten (alle Abteilungen)", wert: offenGesamt },
  ];
  const objekte = [];
  const auff = [];
  const offen = [];
  for (const id of UNTERNEHMEN_REIHENFOLGE) {
    const b = B[id];
    if (!b) continue;
    const label = labels[id] || id;
    const bloecke = [postenTabelle(`Auf einen Blick — ${label}`, (b.kennzahlen || []).map((k) => [k.label, k.wert == null ? "—" : String(k.wert)]))];
    if ((b.auffaelligkeiten || []).length)
      bloecke.push(tabelle(buch, { titel: `Auffälligkeiten — ${label}`, spalten: [["Datum", "tag", "datum"], ["Regel", "regel"], ["Objekt", "objekt"], ["Hinweis", "text"]], objekte: b.auffaelligkeiten }));
    if ((b.offen || []).length)
      bloecke.push(tabelle(buch, { titel: `Offene Posten — ${label}`, spalten: [["Was", "was"], ["Objekt", "objekt"], ["Seit", "seit", "datum"], ["Wer", "wer"]], objekte: b.offen }));
    objekte.push(objekt({ art: "abteilung", id, titel: label, untertitel: `${(b.auffaelligkeiten || []).length} Auffälligkeit(en) · ${(b.offen || []).length} offene(r) Posten${b.leer ? " · keine Vorgänge im Zeitraum" : ""}`, bloecke }));
    for (const a of b.auffaelligkeiten || []) auff.push({ ...a, objekt: `${label} · ${clean(a.objekt)}` });
    for (const o of b.offen || []) offen.push({ ...o, objekt: `${label} · ${clean(o.objekt)}` });
  }
  // 16.10.2026 · BUGS-947 S118-5 — LE TROU SE DIT, A SA PLACE DANS L'ORDRE.
  // Une Abteilung dont le livre n'a pas pu etre lu recoit SA page, qui nomme
  // le motif. Sans elle, l'absence avait exactement la meme forme qu'une
  // Abteilung sans aucun vorgang — et ce livre est signe et archive.
  const fehlend = (welt.fehlend || []).filter((f) => f && f.id);
  for (const f of fehlend) {
    const label = f.label || labels[f.id] || f.id;
    objekte.push(objekt({ art: "abteilung", id: f.id, titel: label,
      untertitel: "nicht verfügbar — das Buch dieser Abteilung konnte für diesen Zeitraum nicht gelesen werden",
      bloecke: [postenTabelle(`Nicht verfügbar — ${label}`, [
        ["Abteilung", label],
        ["Stand", "nicht gelesen"],
        ["Grund", clean(f.grund) || "unbekannt"],
      ])] }));
  }

  buch.objekte = objekte;
  buch.leer = !objekte.length;
  buch.hinweise.push("Das Unternehmensbuch liest die Bücher aller Abteilungen des Zeitraums; jedes Buch bleibt für sich abrufbar.");
  // S118-5 : le trou se dit AUSSI en tete, pour qui ne lit que les Hinweise.
  if (fehlend.length)
    buch.hinweise.push(`Nicht gelesen: ${fehlend.map((f) => clean(f.label || f.id)).join(", ")}. `
      + "Die Kennzahlen und Summen dieses Buches enthalten diese Abteilung(en) daher NICHT.");
  buch.auffaelligkeiten = auff;
  buch.offen = offen;
  buch.korrekturen = [];
  buch.anlagen = [];
  return { buch, maskieren: [] };
}
