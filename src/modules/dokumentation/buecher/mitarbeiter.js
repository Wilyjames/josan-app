// ============================================================
//  « MEIN BUCH » — le livre d'un homme, tiré par lui-même (12.09.2026,
//  décision ⑬), et la Mitarbeiter-Chronik pour la direction (décision ⑩). Pur.
//
//  Un homme documente sa propre vie dans l'app et rien d'autre : ses
//  Schichten (prévues, confirmées, faites), ses heures et sa paie, ses
//  Anträge et absences, ses carburants, le matériel qu'il porte, son
//  véhicule, son logement, ses Fahrgemeinschaften, ses documents. Chaque
//  partie RELIT le livre de l'Abteilung concernée, construit avec le Fokus
//  sur son nom (`welt.buecher`), jamais un calcul de plus. Pour lui-même la
//  règle « Abgerechnet als » n'écarte rien : ses Schichten sont celles où il
//  est gemeldet ou abgerechnet (vue « durchfuehrung », non stricte).
// ============================================================
import { neuesBuch, objekt, postenTabelle, clean } from "./_gemeinsam.js";

export const MEIN_BUCH_REIHENFOLGE = ["durchfuehrung", "lohn", "verwaltung", "kraftstoff", "material", "fuhrpark", "unterkunft", "fahrgemeinschaft"];
export const MEIN_BUCH_TITEL = {
  durchfuehrung: "Meine Schichten", lohn: "Meine Stunden und mein Lohn", verwaltung: "Meine Dokumente, Anträge und Abwesenheiten",
  kraftstoff: "Mein Kraftstoff", material: "Mein Material", fuhrpark: "Mein Fahrzeug", unterkunft: "Meine Unterkunft", fahrgemeinschaft: "Meine Fahrgemeinschaften",
};

const kz = (buch, label) => { const k = (buch && buch.kennzahlen || []).find((x) => x && x.label === label); return k ? k.wert : null; };

/**
 *  @param welt  { name, buecher: { [abteilungId]: buch (mit Fokus = name) } }
 */
export function meinBuch(welt, { spanne } = {}) {
  const buch = neuesBuch({ abteilungId: "mitarbeiter", spanne });
  const name = clean(welt.name);
  const B = welt.buecher || {};
  const el = B.durchfuehrung, lo = B.lohn, ks = B.kraftstoff, ma = B.material;
  buch.kennzahlen = [
    { label: "Schichten geplant", wert: kz(el, "Schichten geplant") ?? "—" },
    { label: "Durchgeführt", wert: kz(el, "Durchgeführt") ?? "—" },
    { label: "Stunden geplant", wert: kz(el, "Stunden geplant") ?? "—" },
    { label: "Brutto", wert: kz(lo, "Brutto") ?? "—" },
    { label: "Kraftstoff freigegeben", wert: kz(ks, "Freigegeben") ?? "—" },
    { label: "Belege offen", wert: kz(ks, "Belege offen") ?? "—" },
    { label: "Material bei mir", wert: (ma && (ma.offen || []).filter((o) => /beim Mitarbeiter/i.test(String(o.was))).length) || 0 },
  ];
  buch.hinweise.push(`Mein Buch — ${name}: alles, was mich in diesem Zeitraum betrifft, Abteilung für Abteilung.`);
  const objekte = [];
  const auff = [];
  const offen = [];
  for (const id of MEIN_BUCH_REIHENFOLGE) {
    const b = B[id];
    if (!b || b.leer) continue;
    const bloecke = [postenTabelle(`Auf einen Blick — ${MEIN_BUCH_TITEL[id] || id}`, (b.kennzahlen || []).map((k) => [k.label, k.wert == null ? "—" : String(k.wert)]))];
    for (const o of b.objekte || []) for (const bl of o.bloecke || []) bloecke.push(bl);
    objekte.push(objekt({ art: "abteilung", id, titel: MEIN_BUCH_TITEL[id] || id, bloecke }));
    for (const a of b.auffaelligkeiten || []) if (!a.objekt || clean(a.objekt).toLowerCase().includes(name.toLowerCase()) || id === "material") auff.push(a);
    for (const o of b.offen || []) if (!o.objekt || clean(o.objekt).toLowerCase().includes(name.toLowerCase()) || clean(o.wer).toLowerCase() === name.toLowerCase()) offen.push(o);
  }
  buch.objekte = objekte;
  buch.leer = !objekte.length;
  buch.auffaelligkeiten = auff;
  buch.offen = offen;
  buch.korrekturen = [];
  buch.anlagen = [];
  return { buch, maskieren: [] };
}

// ============================================================
//  DÉCISION ⑩ — LA MITARBEITER-CHRONIK POUR LA DIRECTION.
//
//  « Tout ce qu'une personne a vécu dans toutes les Abteilungen sur la
//  période, pour la Notation, une Stellungnahme ou un litige. »
//
//  Ce n'est pas « Mein Buch » vu d'en haut : « Mein Buch » écarte ce qui
//  nomme d'autres hommes (décision ⑬) et ne connaît que huit Abteilungen.
//  La chronique de la direction ne retire rien : les quatorze livres, avec
//  le Fokus sur son nom, dans l'ordre où l'entreprise le rencontre — son
//  travail, sa paie, son dossier, ce qu'il consomme et porte, ce qu'on dit
//  de lui (Koordination : Stellungnahmen, Aufgaben, Berichte).
// ============================================================
export const CHRONIK_REIHENFOLGE = ["einsatzleitung", "durchfuehrung", "lohn", "verwaltung", "ln",
  "kraftstoff", "material", "fuhrpark", "unterkunft", "fahrgemeinschaft", "koordination", "projekte"];

/** @param welt { name, buecher: { [abteilungId]: buch (Fokus = name) }, labels } */
export function mitarbeiterChronik(welt, { spanne } = {}) {
  const buch = neuesBuch({ abteilungId: "mitarbeiter", spanne });
  const name = clean(welt.name);
  const B = welt.buecher || {};
  const labels = welt.labels || {};
  const el = B.durchfuehrung || B.einsatzleitung, lo = B.lohn, ks = B.kraftstoff;
  buch.kennzahlen = [
    { label: "Schichten geplant", wert: kz(el, "Schichten geplant") ?? "—" },
    { label: "Durchgeführt", wert: kz(el, "Durchgeführt") ?? "—" },
    { label: "Nicht durchgeführt", wert: kz(el, "Nicht durchgeführt") ?? "—" },
    { label: "Stunden geplant", wert: kz(el, "Stunden geplant") ?? "—" },
    { label: "Brutto", wert: kz(lo, "Brutto") ?? "—" },
    { label: "Kraftstoff freigegeben", wert: kz(ks, "Freigegeben") ?? "—" },
    { label: "Belege offen", wert: kz(ks, "Belege offen") ?? "—" },
  ];
  buch.hinweise.push(`Mitarbeiter-Chronik — ${name}: alles, was diese Person in diesem Zeitraum in allen Abteilungen betrifft.`);
  buch.hinweise.push("Diese Chronik nennt Personen und Vorgänge. Sie gehört zur Personalakte und wird nicht weitergegeben.");
  const objekte = [], auff = [], offen = [], anlagen = [];
  for (const id of CHRONIK_REIHENFOLGE) {
    const b = B[id];
    if (!b || b.leer) continue;
    const bloecke = [postenTabelle(`Auf einen Blick — ${labels[id] || id}`, (b.kennzahlen || []).map((k) => [k.label, k.wert == null ? "—" : String(k.wert)]))];
    for (const o of b.objekte || []) for (const bl of o.bloecke || []) bloecke.push(bl);
    objekte.push(objekt({ art: "abteilung", id, titel: labels[id] || id, bloecke }));
    for (const a of b.auffaelligkeiten || []) auff.push(a);
    for (const o of b.offen || []) offen.push(o);
    for (const a of b.anlagen || []) anlagen.push(a);
  }
  buch.objekte = objekte;
  buch.leer = !objekte.length;
  buch.auffaelligkeiten = auff;
  buch.offen = offen;
  buch.korrekturen = [];
  buch.anlagen = anlagen;
  return { buch, maskieren: [] };
}
