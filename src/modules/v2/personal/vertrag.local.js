// ============================================================
//  V2 · R-B — COPIE LOCALE DU CONTRAT §2 (docs/v2-1216/CONTRAT.md).
//  `src/modules/v2/kern/` appartient à R-A et n'était pas encore poussé (reprise/v2-r-a-1216 absente le 16.12).
//  Ce fichier reprend MOT POUR MOT les formes du contrat ; dès que kern/vertrag.js existe, R-B importe le kern
//  et ce fichier disparaît (ou ne fait plus que le ré-exporter). AUCUN import : pur.
//
//  Temps : minutes depuis epoch, intervalle demi-ouvert [von, bis).
//  Segment   = { von, bis }
//  Bedarf    = { engagementId, baustelle, segment, posten: [{ funktion, anzahl, team?, pflicht: true }] }
//  Ressource = { typ: "person"|…, id, verfuegbar: Segment[], eigenschaften: {} }
//  Zuteilung = { ressourceId, engagementId, segment, rolle }
//  Verdikt   = { id, zustand, gruende: [{ code, text, quelle }], fehlend: [{ funktion|typ, segment, anzahl }],
//                quellen: { [name]: "gelesen"|"nicht gelesen" }, kopie: true }
// ============================================================

export const ZUSTAND = Object.freeze({ BEREIT: "bereit", ZU_BESTAETIGEN: "zu_bestaetigen", NICHT_MOEGLICH: "nicht_moeglich" });
export const GELESEN = "gelesen";
export const NICHT_GELESEN = "nicht gelesen";

/** Un segment valide : deux entiers finis, von < bis. */
export function segmentGueltig(s) {
  return !!s && Number.isFinite(s.von) && Number.isFinite(s.bis) && s.von < s.bis;
}

/** Demi-ouvert : [a, b) et [b, c) ne se chevauchent pas. */
export function ueberlappt(a, b) {
  return a.von < b.bis && b.von < a.bis;
}

/** Les minutes entre deux segments disjoints (0 s'ils se touchent ou se chevauchent). */
export function abstand(a, b) {
  return Math.max(0, a.von <= b.von ? b.von - a.bis : a.von - b.bis);
}

/** L'union de segments (règle 4 : on fait l'union, pas la somme). */
export function vereinigung(segmente) {
  const l = (segmente || []).filter(segmentGueltig).map((s) => ({ von: s.von, bis: s.bis })).sort((x, y) => x.von - y.von || x.bis - y.bis);
  const out = [];
  for (const s of l) {
    const letzte = out[out.length - 1];
    if (letzte && s.von <= letzte.bis) letzte.bis = Math.max(letzte.bis, s.bis);
    else out.push({ ...s });
  }
  return out;
}

export const dauer = (segmente) => vereinigung(segmente).reduce((n, s) => n + (s.bis - s.von), 0);

/** Le segment est-il entièrement couvert par l'union de `liste` ? */
export function abgedeckt(segment, liste) {
  return vereinigung(liste).some((s) => s.von <= segment.von && s.bis >= segment.bis);
}

/** FNV-1a 32 bits, en hexadécimal : stable, sans dépendance, identique sur tous les postes. */
export function hash(text) {
  let h = 0x811c9dc5;
  const s = String(text);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}

/** L'identifiant stable d'un verdict : hash(engagementId|segment|domaine) — le même dans Lage, Wochenplan, Vergleich. */
export function verdiktId(engagementId, segment, domaine) {
  return `v2-${hash(`${engagementId}|${segment ? `${segment.von}-${segment.bis}` : ""}|${domaine}`)}`;
}

/** « 8 Std. », « 7,5 Std. » — jamais « h ». */
export function std(minuten) {
  const h = Math.round((minuten / 60) * 10) / 10;
  return `${String(h).replace(".", ",")} Std.`;
}
