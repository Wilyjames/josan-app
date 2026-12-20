// ============================================================
//  V2 · AUSFÜHRUNG (T-A, 16.12.2026, vague 2) · wiederaufnahme.js — REPRISE D'UNE OPÉRATION PARTIELLE (concept 14.4 ; R17, R60).
//  « La voiture est réservée, la demande de logement échoue, la notification attend » :
//   · on GARDE ce qui est confirmé (la voiture) ;
//   · on SUSPEND seulement ce qui dépend de l'échec (la notification qui suppose le lit) ;
//   · on PROPOSE la suite : une alternative pour l'opération échouée (pour un lit : la tâche de recherche avec les liens
//     existants suchLinks / suchFiche — unterkunft/entscheidung.js:772, :789 — jamais une réservation par Josan), ou le
//     renoncement : chaque opération confirmée et réversible devient une ANNULATION = nouvelle opération documentée
//     (dossier/entscheidung.js stornoPlanen) ; ce qui ne se défait pas reste listé (« bleibt »), avec ses frais
//     « nicht gemessen » tant qu'aucun prix n'est lu.
//  Le bouton « annuler » dit ce qu'il peut restaurer (14.4) : `wasRueckgaengig`.
//  PUR : importe le dossier (T-A vague 1).
// ============================================================
import { ausfuehrungsStand, stornoPlanen, operationPlanen } from "../dossier/entscheidung.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
/** Alternative proposée selon le module de l'opération échouée (textes allemands, « du »). Rien n'est envoyé. */
export const ALTERNATIVE = Object.freeze({
  unterkunft: { geste: "aufgabe", text: "Anderes Bett suchen: Suchlinks und Suchfiche öffnen, dann bestätigen lassen (Josan bucht nie selbst)." },
  fuhrpark: { geste: "aufgabe", text: "Anderes Fahrzeug prüfen: Fuhrpark fragen, dann neu berechnen." },
  fahrgemeinschaft: { geste: "aufgabe", text: "Fahrgemeinschaft neu berechnen und bestätigen lassen." },
  material: { geste: "aufgabe", text: "Material an einem anderen Ort prüfen, dann neu berechnen." },
});

/** Ce qu'une annulation peut restaurer pour une opération confirmée (14.4) : wieder_frei | korrektur_noetig | nichts. */
export function wasRueckgaengig(op) {
  if (!op || op.status !== "bestaetigt") return { art: "nichts", text: "Noch nichts ausgeführt: nichts zurückzunehmen." };
  if (op.art === "unumkehrbar") return { art: "korrektur_noetig", text: "Nicht umkehrbar: nur eine Korrektur ist möglich. Die Wirkung bleibt im Dossier." };
  if (op.art === "vorbereitend") return { art: "wieder_frei", text: "Vorbereitung: kann ohne Folgen verworfen werden." };
  return { art: "wieder_frei", text: "Umkehrbar: eine Stornierung als neue Operation, Kosten nicht gemessen." };
}

/**
 * La situation d'une exécution partielle et la suite proposée.
 * @returns { phase, behalten: [opId], gescheitert: [opId], ausgesetzt: [opId], offen: [opId],
 *            vorschlaege: [{ art: "alternative"|"verzicht", fuer?, text, geste? , stornos?: [opId], bleibt?: [opId] }] }
 */
export function teilStand(dossier) {
  const st = ausfuehrungsStand(dossier);
  const byId = new Map(dossier.operationen.map((o) => [o.id, o]));
  const vorschlaege = [];
  for (const id of st.gescheitert) {
    const o = byId.get(id);
    const a = ALTERNATIVE[txt(o.modul)] || { geste: "aufgabe", text: "Andere Lösung suchen, dann neu berechnen." };
    vorschlaege.push({ art: "alternative", fuer: id, geste: a.geste, text: o.status === "ohne_antwort" ? "Erst beim Modul nachsehen, ob es angekommen ist; nicht erneut senden." : a.text });
  }
  if (st.gescheitert.length) {
    const bestaetigt = st.erfolgreich.map((id) => byId.get(id));
    vorschlaege.push({ art: "verzicht", text: "Verzichten: bestätigte umkehrbare Schritte stornieren (jede Stornierung ist eine neue Operation); der Rest bleibt.",
      stornos: bestaetigt.filter((o) => wasRueckgaengig(o).art === "wieder_frei").map((o) => o.id),
      bleibt: bestaetigt.filter((o) => wasRueckgaengig(o).art === "korrektur_noetig").map((o) => o.id) });
  }
  return { phase: st.phase, behalten: st.erfolgreich, gescheitert: st.gescheitert, ausgesetzt: st.ausgesetzt, offen: st.offen, vorschlaege };
}

/** Choisir l'alternative : une tâche humaine NOUVELLE, rattachée à l'opération échouée (jamais un renvoi de la même). */
export function alternativePlanen(dossier, opId) {
  const o = dossier.operationen.find((x) => x.id === opId);
  if (!o) return { ok: false, dossier, fehler: "Operation unbekannt" };
  const a = ALTERNATIVE[txt(o.modul)] || { geste: "aufgabe" };
  return operationPlanen(dossier, { schritt: `alternative:${o.schritt}`, modul: o.modul, geste: a.geste, art: "vorbereitend", ziel: o.ziel, extern: true });
}

/** Renoncer : une annulation documentée par opération confirmée réversible ; ce qui ne se défait pas est rendu dans `bleibt`. */
export function verzichten(dossier, { grund = "Verzicht" } = {}) {
  let d = dossier;
  const bleibt = [];
  for (const o of dossier.operationen.filter((x) => x.status === "bestaetigt")) {
    if (wasRueckgaengig(o).art !== "wieder_frei") { bleibt.push(o.id); continue; }
    const r = stornoPlanen(d, o.id, { bleibt: `${txt(grund)}: Kosten der Stornierung nicht gemessen` });
    if (r.ok) d = r.dossier;
  }
  return { dossier: d, bleibt };
}
