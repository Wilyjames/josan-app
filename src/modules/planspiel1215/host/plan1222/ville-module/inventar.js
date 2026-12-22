// ============================================================
//  PLANSPIEL 1222 · ville-module/ — L'INVENTAIRE COMMUN des modules vus dans la ville (audit du Chef, AU-5.9 et AU-5.10 ; pur).
//  Une ligne par module, tirée de sa définition (ce qui s'affiche et ce qui est inscrit ici ne peuvent pas diverger). Ce que la
//  définition ne sait pas vient de `angaben` : { [id]: { konzept: [ids des 73 modules de profile/module.js], objekt, etappe,
//  gesten: [art de hand/katalog.js], simulation: [EREIGNIS de simkern/_vertrag.js] } }. Rien n'est supposé : pas dit → null.
// ============================================================
const l = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
/** « g4 » : avant cette gare ; « quer » : ne tient à aucune gare. */
export const ETAPPEN = Object.freeze({ g1: "Beauftragt", g2: "Geplant", g3: "Bestätigt", g4: "Durchgeführt", g5: "Nachgewiesen", g6: "Freigegeben", g7: "Bilanz", quer: "keine einzelne Station" });

/** profile : les profils du bureau ; ansichtenVon : lib/roles.js. → les lignes, dans l'ordre des modules. */
export function inventarZeilen(module, angaben = {}, { profile = [], ansichtenVon = () => [] } = {}) {
  return l(module).map((m) => {
    const a = angaben[m.id] || {}, ansichten = l(m.ansichten).length ? l(m.ansichten) : l(m.rechte);
    return {
      id: m.id, name: m.name, viertel: m.viertel || null, konzept: l(a.konzept),
      quelle: l(m.quellen).map(([schluessel, wort, wahl]) => ({ schluessel, wort, pflicht: wahl !== "wahl" })),
      profile: profile.filter((p) => ansichten.some((v) => l(ansichtenVon(p)).includes(v))),
      objekt: a.objekt || null, etappe: a.etappe || null,
      orte: [...new Set([m.haus, ...l(m.orte)].filter(Boolean))],                       // carte et intérieur
      rueckweg: { ort: m.haus, ansicht: m.ansicht || null },                             // l'écran s'ouvre d'ici ; null : pas d'écran à ouvrir
      sichtbar: { eineVon: ansichten, namen: !!m.personen },                             // namen : les noms suivent host/namenRecht.js
      koennen: { lesen: true, fallOeffnen: true, modulOeffnen: !!m.ansicht, gesten: a.gesten ? l(a.gesten) : null, simulation: a.simulation ? l(a.simulation) : null },
    };
  });
}

/** Le rapprochement nominal avec les modules du concept : → { ohne: [ids du concept sans rue], doppelt: [ids dits deux fois], fremd: [ids inconnus] }. */
export function abgleich(zeilen, konzeptModule) {
  const ids = l(konzeptModule).map((x) => x.id), gesagt = l(zeilen).flatMap((z) => z.konzept);
  return { ohne: ids.filter((id) => !gesagt.includes(id)), doppelt: [...new Set(gesagt.filter((id, i) => gesagt.indexOf(id) !== i))], fremd: gesagt.filter((id) => !ids.includes(id)) };
}
