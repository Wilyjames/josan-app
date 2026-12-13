// ============================================================
//  Z1 · Q3 (13.12.2026) — R3 : Unterkunft et Fahrgemeinschaft connaissent le plan PROPOSÉ avant qu'il soit écrit
//  (clé zwilling:q3_konzept_1213). PUR : ni React, ni réseau.
//  Le Planungsassistent range déjà chaque proposition du brouillon par ses axes (r36/klassement.js, kandidatAchsen :
//  trajet, Fahrgemeinschaft du lieu, lit, matériel, LV). Ce fichier en tire, par chantier, ce qui concerne les deux
//  modules — SANS nom de personne : combien de personnes le brouillon y pose, combien ont un long trajet (un lit),
//  combien n'en ont pas besoin, combien ne sont pas mesurées ; et l'état de la Fahrgemeinschaft du lieu.
//  Un même classement pour tous : aucune règle nouvelle, seulement le résumé du classement du Planungsassistent.
// ============================================================
import { STAND } from "../r36/klassement.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const achse = (w, key) => (Array.isArray(w && w.achsen) ? w.achsen.find((a) => a && a.key === key) : null) || null;

/**
 * `wirkungen` : `vorschlaegeNachWirkung(...)` (les lignes vides sont ignorées : elles ne posent personne).
 * → [{ baustelle, personen, bett, keinBett, bettUngemessen, bettOrtOffen, fahrt: offen|frei|ungemessen }] trié par chantier.
 */
export function entwurfJeOrt(wirkungen) {
  const je = new Map();
  for (const w of Array.isArray(wirkungen) ? wirkungen : []) {
    if (!w || w.leer || !w.zeile || !w.zeile.vorschlag) continue;
    const ort = txt(w.zeile.baustelle) || "Ohne Baustelle";
    const o = je.get(ort) || { baustelle: ort, personen: 0, bett: 0, keinBett: 0, bettUngemessen: 0, bettOrtOffen: false, fahrt: "ungemessen" };
    o.personen += 1;
    const weg = achse(w, "weg"), uk = achse(w, "unterkunft"), f = achse(w, "fahrt");
    if (weg && weg.stand === STAND.MINUS) { o.bett += 1; if (uk && uk.stand === STAND.MINUS) o.bettOrtOffen = true; }
    else if (weg && (weg.stand === STAND.PLUS || weg.stand === STAND.NEUTRAL)) o.keinBett += 1;
    else o.bettUngemessen += 1;
    // kandidatAchsen ne pose l'axe « fahrt » que si la Fahrgemeinschaft du lieu est à réordonner ou non mesurée : absent = frei.
    o.fahrt = !f ? "frei" : f.stand === STAND.NEUTRAL ? "offen" : "ungemessen";
    je.set(ort, o);
  }
  return [...je.values()].sort((a, b) => a.baustelle.localeCompare(b.baustelle, "de"));
}

const n = (x, eins, viele) => `${x} ${x === 1 ? eins : viele}`;

/** La phrase d'un chantier pour un module (« unterkunft » | « fahrgemeinschaft ») et son ton (warn | ok | grau). */
export function entwurfZeile(o, modul) {
  const kopf = n(o.personen, "Person", "Personen") + " im Vorschlag";
  if (modul === "unterkunft") {
    const teile = [];
    if (o.bett) teile.push(`${n(o.bett, "braucht", "brauchen")} ein Bett${o.bettOrtOffen ? " — am Ort fehlt schon eine Unterkunft" : ""}`);
    if (o.keinBett) teile.push(`${o.keinBett} ohne Bettbedarf`);
    if (o.bettUngemessen) teile.push(`${o.bettUngemessen} nicht gemessen (Adresse oder Entfernung fehlt)`);
    return { text: `${kopf}: ${teile.join(" · ")}`, ton: o.bett ? "warn" : o.bettUngemessen ? "grau" : "ok" };
  }
  const f = o.fahrt === "offen" ? "Fahrgemeinschaft zu dieser Baustelle wird schon neu geordnet — die neuen Personen mit einplanen"
    : o.fahrt === "frei" ? "keine offene Neuordnung — die neuen Personen einer Fahrgemeinschaft zuordnen"
      : "Fahrgemeinschaft am Ort nicht gemessen";
  return { text: `${kopf}: ${f}`, ton: o.fahrt === "offen" ? "warn" : o.fahrt === "frei" ? "ok" : "grau" };
}
