// ============================================================
//  N2 · 13.12.2026 — TABLEAU C, LIGNE 82 (suite) : les DÉCISIONS réelles de la semaine close dans l'« Übung mit der
//  Vorwoche ». Pur. Chargé à la demande par VorwocheUebung.jsx, seulement sous zwilling:vorwoche_uebung_1213 (le
//  Leitstand ne l'embarque pas : rien ne change au démarrage).
//  Source : le Verlauf, chaque geste relié à l'objet du Zwilling (q5t7/gesteObjekt.js#gesteEreignis — jamais
//  l'auteur, le détail ni le motif ; jamais paie, santé, absences, Zeitbefund, accident, personne). Une question
//  n'est posée que si son chiffre est compté (et, pour « le plus », s'il est seul en tête). Rien n'est écrit.
// ============================================================
import { berlinTag } from "../../../lib/dates.js";
import { gesteEreignis } from "../q5t7/gesteObjekt.js";
import { bereichName } from "../../verlauf/bereiche.js";
import { aktionLabel } from "../../verlauf/aktionen.js";

/** Les décisions de la semaine close, réduites à ce qui peut circuler (gesteEreignis) et gardées dans la fenêtre
 *  (jour de Berlin de `ts` entre `montag` et `bis`). → [{ objekt_art, objekt_ref, domaene, aktion, ts }] */
export function vorwocheEntscheidungen(eintraege, fenster) {
  const von = fenster && fenster.montag, bis = fenster && fenster.bis;
  if (!von || !bis) return [];
  return (Array.isArray(eintraege) ? eintraege : []).map(gesteEreignis)
    .filter((e) => { if (!e || !e.ts) return false; const t = berlinTag(e.ts); return !!t && t >= von && t <= bis; });
}

/** Le premier d'un décompte, seulement s'il est seul en tête (une égalité ne fait pas une bonne réponse). */
function eindeutigErster(zaehler) {
  const l = [...zaehler.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]), "de"));
  return l.length >= 2 && l[0][1] > l[1][1] ? l : null;
}
const n = (x, eins, viele) => `${x} ${x === 1 ? eins : viele}`;

/** Les questions tirées des décisions (entrées déjà passées par vorwocheEntscheidungen). */
export function entscheidungsFragen(ereignisse) {
  const e = Array.isArray(ereignisse) ? ereignisse.filter((x) => x && x.domaene && x.aktion) : [];
  if (!e.length) return [];
  const fragen = [];
  // ④ le Bereich qui a le plus décidé
  const proBereich = new Map(); for (const x of e) proBereich.set(x.domaene, (proBereich.get(x.domaene) || 0) + 1);
  const b = eindeutigErster(proBereich);
  if (b) {
    const drei = b.slice(0, 3);
    fragen.push({ id: "entscheid_bereich", frage: "In welchem Bereich wurde in der Vorwoche am meisten entschieden?",
      optionen: drei.map(([k]) => ({ key: "b:" + k, text: bereichName(k) })).sort((x, y) => x.text.localeCompare(y.text, "de")), richtig: "b:" + b[0][0],
      erklaerung: drei.map(([k, z]) => `${bereichName(k)} ${n(z, "Entscheidung", "Entscheidungen")}`).join(" · ") + "." });
  }
  // ⑤ la décision la plus fréquente
  const proAktion = new Map(); for (const x of e) proAktion.set(x.aktion, (proAktion.get(x.aktion) || 0) + 1);
  const a = eindeutigErster(proAktion);
  if (a) {
    const drei = a.slice(0, 3);
    fragen.push({ id: "entscheid_aktion", frage: "Welche Entscheidung kam in der Vorwoche am häufigsten vor?",
      optionen: drei.map(([k]) => ({ key: "a:" + k, text: aktionLabel(k) })).sort((x, y) => x.text.localeCompare(y.text, "de")), richtig: "a:" + a[0][0],
      erklaerung: drei.map(([k, z]) => `${aktionLabel(k)}: ${z}×`).join(" · ") + "." });
  }
  // ⑥ combien de Schichten ont été touchées par une décision
  const schichten = new Set(e.filter((x) => x.objekt_art === "schicht").map((x) => x.objekt_ref)).size;
  if (schichten > 0) {
    fragen.push({ id: "entscheid_schichten", frage: "An wie vielen Schichten wurde in der Vorwoche etwas entschieden?",
      optionen: [{ key: "s1", text: "1 bis 5" }, { key: "s2", text: "6 bis 20" }, { key: "s3", text: "Mehr als 20" }],
      richtig: schichten <= 5 ? "s1" : schichten <= 20 ? "s2" : "s3",
      erklaerung: `${n(schichten, "Schicht", "Schichten")} mit mindestens einer Entscheidung (laut Verlauf).` });
  }
  return fragen;
}
