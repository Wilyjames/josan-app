// ============================================================
//  V2 · AUSFÜHRUNG · konfliktAlternative.js (compte 2, C2-AUDIT-14-15, 19.12.2026) — LE SECOND DOSSIER REÇOIT UN CONFLIT
//  ET UNE ALTERNATIVE (concept 14.3 point 4 : « Si deux responsables demandent la même ressource, la réservation fait foi
//  dans le métier. Le second dossier reçoit un conflit et une alternative. »).
//  Écart trouvé à l'audit (AUDIT-14-15.md, E-14.3) : vorpruefung.js `vorAnwendung` rend le conflit avec le texte
//  « Alternative nötig », mais aucune alternative concrète ; seul `teilStand` (wiederaufnahme.js) en propose une, et
//  seulement APRÈS un échec d'envoi.
//  Ici : AJOUT SEULEMENT (vorpruefung.js et wiederaufnahme.js inchangés). Pour chaque conflit, l'alternative du module
//  (la même table ALTERNATIVE que la reprise : une tâche humaine, jamais une réservation par Josan) et l'opération
//  préparatoire à planifier (wiederaufnahme.js `alternativePlanen`), rien n'est envoyé.
//  Clé concept:v2_audit_14_15_1219 (AUS) → { aktiv: false }.
//  PUR : importe seulement ./wiederaufnahme.js et ../dossier/variantenVerlauf.js (la clé).
// ============================================================
import { ALTERNATIVE, alternativePlanen } from "./wiederaufnahme.js";
import { audit1415An } from "../dossier/variantenVerlauf.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const STANDARD = Object.freeze({ geste: "aufgabe", text: "Andere Lösung suchen, dann neu berechnen." });

/**
 * @param dossier  dossier de décision
 * @param pruefung rendu de vorpruefung.vorAnwendung
 * @returns { aktiv, konflikte: [{ op, objekt, durch, text, alternative: { geste, text } }], dossier, text }
 */
export function konfliktMitAlternative(dossier, pruefung, karte = null) {
  if (!audit1415An(karte)) return { aktiv: false };
  const liste = pruefung && Array.isArray(pruefung.konflikt) ? pruefung.konflikt : [];
  let d = dossier;
  const konflikte = [];
  for (const k of liste) {
    const op = dossier && dossier.operationen.find((o) => o.id === k.op);
    const a = (op && ALTERNATIVE[txt(op.modul)]) || STANDARD;
    if (op) { const r = alternativePlanen(d, op.id); if (r.ok) d = r.dossier; }
    konflikte.push({ op: k.op, objekt: txt(k.objekt), durch: txt(k.durch), text: `${txt(k.objekt)}: schon von einer anderen Entscheidung belegt (die Reservierung im Modul zählt).`, alternative: { geste: a.geste, text: a.text } });
  }
  const text = konflikte.length
    ? `${konflikte.length} ${konflikte.length === 1 ? "Konflikt" : "Konflikte"} · je eine Alternative vorbereitet, nichts gesendet`
    : "Kein Konflikt";
  return { aktiv: true, konflikte, dossier: d, text };
}
