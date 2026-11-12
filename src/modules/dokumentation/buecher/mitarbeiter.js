// ============================================================
//  LA MITARBEITER-CHRONIK — tout ce qu'un homme a vécu, pour la direction
//  (décision ⑩). Pur.
//
//  Le livre que le salarié tirait lui-même (« Mein Buch », décision ⑬) est
//  RETIRÉ le 12.09.2026 : « la documentation des Mitarbeiter ne doit pas être
//  visible chez le Mitarbeiter, mais chez le Teamleiter, l'Admin (master) et
//  la Geschäftsführerin » (le propriétaire).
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
import { neuesBuch, objekt, postenTabelle, clean, anlagenSammeln, untertitel } from "./_gemeinsam.js";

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
/** Le chiffre de tête d'un livre, par son libellé — ou null s'il n'en a pas. */
const kz = (buch, label) => { const k = ((buch && buch.kennzahlen) || []).find((x) => x && x.label === label); return k ? k.wert : null; };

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
  // R33 · 27.10.2026 — les livres que le profil n'a pas pu lire (`welt.fehlend`,
  // repository.js) se NOMMENT : sous le profil Teamleiter, dix Abteilungen sur
  // douze tombaient, et la chronique se disait pourtant complète.
  const fehlend = (welt.fehlend || []).filter((f) => f && f.id && CHRONIK_REIHENFOLGE.includes(f.id));
  if (fehlend.length) {
    buch.hinweise.push(`Mitarbeiter-Chronik — ${name}: was diese Person in diesem Zeitraum in den lesbaren Abteilungen betrifft.`);
    buch.hinweise.push(`Nicht enthalten: ${fehlend.map((f) => clean(f.label || labels[f.id] || f.id)).join(", ")}. `
      + "Diese Abteilungen sind für dieses Profil nicht lesbar oder konnten nicht gelesen werden; ihre Angaben fehlen in dieser Chronik.");
  } else buch.hinweise.push(`Mitarbeiter-Chronik — ${name}: alles, was diese Person in diesem Zeitraum in allen Abteilungen betrifft.`);
  buch.hinweise.push("Diese Chronik nennt Personen und Vorgänge. Sie gehört zur Personalakte und wird nicht weitergegeben.");
  const objekte = [], auff = [], offen = [], anlagen = [];
  for (const id of CHRONIK_REIHENFOLGE) {
    const b = B[id];
    if (!b || b.leer) continue;
    const bloecke = [postenTabelle(`Auf einen Blick — ${labels[id] || id}`, (b.kennzahlen || []).map((k) => [k.label, k.wert == null ? "—" : String(k.wert)]))];
    for (const o of b.objekte || []) { if (clean(o.titel)) bloecke.push(untertitel(o.titel, o.untertitel)); for (const bl of o.bloecke || []) bloecke.push(bl); }   // rev-dokumentation 5 · TRANCHÉ (délégation du 10.11) : chaque objet garde son titre (la Baustelle, le Fahrzeug…) — n°19 de l'audit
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
  buch.anlagen = anlagenSammeln(anlagen);   // mod-dokumentation 1 (11.11.2026) : le même Beleg, porté par plusieurs livres, n'entre qu'une fois (table « Anlagen » et ZIP)
  return { buch, maskieren: [] };
}
