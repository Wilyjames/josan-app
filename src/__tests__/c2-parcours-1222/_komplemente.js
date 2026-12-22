// ============================================================
//  V2 · §4.2 (22.12.2026, clé concept:v2_parcours_1222, AUS) — LA LISTE FERMÉE des lignes complétées dans les fichiers que
//  d'autres bancs figent à l'octet. Paires exactes [aujourd'hui, avant], chacune trouvée EXACTEMENT une fois, sinon erreur.
//  Les gardes restent entières : elles comparent le fichier SANS ces ajouts. Aucune ligne ajoutée.
// ============================================================
export const PARCOURS_KOMPLEMENTE = Object.freeze({
  "src/legacy/App.jsx": Object.freeze([
    [" import WirkungAuswahl from \"../modules/zwillingRegler/vorSpeichern/WirkungAuswahl.jsx\"; import { frischDann } from \"../modules/zwillingRegler/vorSpeichern/wirkungAuswahl1222.js\";", ""],
    ["frischDann(week,()=>uebAusfuehren(bg),(t)=>toast(tt(t),\"warn\"))", "uebAusfuehren(bg)"],
    ["frischDann(week,()=>dupAusfuehren(bg),(t)=>toast(tt(t),\"warn\"))", "dupAusfuehren(bg)"],
    ["<WirkungAuswahl week={week} bogen={bg} art=\"ueb\" gesperrt={(d)=>!!monatUrteil(d)}/>", ""],
    ["<WirkungAuswahl week={week} bogen={bg} art=\"dup\" gesperrt={(d)=>!!monatSperrt(d)}/>", ""],
  ].map((p) => Object.freeze(p))),
  "src/modules/ln/components/LnManagementView.jsx": Object.freeze([
    [" import ZeitbefundZumLn from \"./ZeitbefundZumLn.jsx\";   // V2 §4.2 [T10] concept:v2_parcours_1222 (AUS : null)", ""],
    ["<ZeitbefundZumLn weeks={data && data.weeks} ist={props.ist} lnState={props.lnState} wi={wi} setWi={props.setWi} setSeg={setSeg} zumLn={(k) => { setSeg(\"offen\"); if (k) zuSchirm(\"ln\", \"tag:\" + k, { extra: { seg: \"offen\" }, aktuelleView: \"ln\" }); }} />", ""],
  ].map((p) => Object.freeze(p))),
  "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx": Object.freeze([
    [" import GliedHerkunft from \"../leitstand/GliedHerkunft.jsx\"; import { parcoursAn } from \"../../../lib/parcours1222.js\";   // V2 §4.2 [T11] concept:v2_parcours_1222 (AUS : rien)", ""],
    ["{parcoursAn() ? <GliedHerkunft offen={offen} setOffen={setOffen} zeitraum={zeitraum} setZeitraum={setZeitraum} glieder={kette.glieder} zeitraumName={(k) => (ZEITRAEUME.find((x) => x.key === k) || freiZeitraum(k, heute) || { label: \"anderer Zeitraum\" }).label} /> : null}", ""],
  ].map((p) => Object.freeze(p))),
  "src/modules/zwillingRegler/premium/LeitstandPremium.jsx": Object.freeze([
    [" import GliedHerkunft from \"../leitstand/GliedHerkunft.jsx\"; import { parcoursAn } from \"../../../lib/parcours1222.js\";   // V2 §4.2 [T11] concept:v2_parcours_1222 (AUS : rien)", ""],
    ["{parcoursAn() ? <GliedHerkunft offen={offen} setOffen={setOffen} zeitraum={zeitraum} setZeitraum={setZeitraum} glieder={kette.glieder} zeitraumName={(k) => (ZEITRAEUME.find((x) => x.key === k) || freiZeitraum(k, heute) || { label: \"anderer Zeitraum\" }).label} /> : null}", ""],
  ].map((p) => Object.freeze(p))),
});

/** Le fichier sans les ajouts de ce lot. Un fichier hors de la liste est rendu tel quel. */
export function vorParcours(pfad, quelle) {
  let s = quelle;
  for (const [neu, alt] of PARCOURS_KOMPLEMENTE[pfad] || []) {
    const n = s.split(neu).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : ${pfad} : complément trouvé ${n} fois : ${neu.slice(0, 80)}`);
    s = s.replace(neu, () => alt);
  }
  return s;
}
