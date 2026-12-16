// VERNETZUNG V1 (17.12.2026) — les cas COMMUNS du lecteur unique : le banc client (stufe-v1.test.js) et le banc serveur
// (stufe-v1-pglite.test.js) rejouent exactement ces lignes. Données inventées, ids factices, aucun nom.
//   netz : lignes netz_motor_stufen { art, element, stufe 0–3, schutz } — le Schutz est celui que le serveur pose lui-même
//   (netz_motor_schutz_element : monatsabschluss_lohn → paie, nachtrag → kunde) ; le banc serveur vérifie la ligne stockée. · katalog : ligne zwilling_katalog (+ zwilling_autonomie)
//   domaenen (serveur) : verw → konformitaet 3, plan → planung 5 (posés par le banc) ; komm sans ligne → global posé à 2.
export const DOMAENEN = Object.freeze({ verw: 3, plan: 5, komm: 2 });
export const SELBST = Object.freeze([["global", 2], ["konformitaet", 3], ["planung", 5]]);
const K = (id, x) => ({ id, domaene: "planung", modul: "wochenplan", art: "aktion", ...x });
export const FAELLE = Object.freeze([
  { nr: 1, was: "pas Netz 2 sans Schutz", ziel: { schritt: "v1:s1" }, netz: [{ art: "schritt", element: "v1:s1", stufe: 2 }],
    soll: { stufe: 4, quelle: "schritt", deckel: 4, deckelQuelle: "schritt", wirksam: 4, ohneEinspruch: false } },
  { nr: 2, was: "pas Netz 3 : niveau 4 sans Einspruch", ziel: { schritt: "v1:s2" }, netz: [{ art: "schritt", element: "v1:s2", stufe: 3 }],
    soll: { stufe: 4, quelle: "schritt", deckel: 4, deckelQuelle: "schritt", wirksam: 4, ohneEinspruch: true } },
  { nr: 3, was: "pas d'un Ablauf de paie : le serveur pose Schutz paie et ramène l'écriture à 0 ; plafond 0", ziel: { schritt: "monatsabschluss_lohn#1" }, netz: [{ art: "schritt", element: "monatsabschluss_lohn#1", stufe: 0, schutz: "paie" }],
    soll: { stufe: 0, quelle: "schritt", deckel: 0, deckelQuelle: "schritt", wirksam: 0, ohneEinspruch: false } },
  { nr: 4, was: "pas Netz 0 : Aus", ziel: { schritt: "v1:s4" }, netz: [{ art: "schritt", element: "v1:s4", stufe: 0 }],
    soll: { stufe: 0, quelle: "schritt", deckel: 4, deckelQuelle: "schritt", wirksam: 0, ohneEinspruch: false } },
  { nr: 5, was: "Katalogzeile 3, grenze 4", ziel: { katalogId: "a00000f001" }, katalog: K("a00000f001", { stufe: 3 }), deckel: 4,
    soll: { stufe: 3, quelle: "katalogzeile", deckel: 4, deckelQuelle: "katalogzeile", wirksam: 3, ohneEinspruch: false } },
  { nr: 6, was: "Katalogzeile 5 de paie : plafond 1", ziel: { katalogId: "a00000f002" }, katalog: K("a00000f002", { stufe: 5, modul: "lohn", domaene: "geld" }), deckel: 1,
    soll: { stufe: 5, quelle: "katalogzeile", deckel: 1, deckelQuelle: "katalogzeile", wirksam: 1, ohneEinspruch: false } },
  { nr: 7, was: "Katalogzeile 4 du domaine geld : plafond 3", ziel: { katalogId: "a00000f003" }, katalog: K("a00000f003", { stufe: 4, domaene: "geld", modul: "statistik" }), deckel: 3,
    soll: { stufe: 4, quelle: "katalogzeile", deckel: 3, deckelQuelle: "katalogzeile", wirksam: 3, ohneEinspruch: false } },
  { nr: 8, was: "Ablauf Netz 1 avec Schutz kunde (posé par le serveur, qui plafonne aussi l'écriture à 1) : plafond 2", ziel: { ablauf: "nachtrag" }, netz: [{ art: "ablauf", element: "nachtrag", stufe: 1, schutz: "kunde" }],
    soll: { stufe: 2, quelle: "ablauf", deckel: 2, deckelQuelle: "ablauf", wirksam: 2, ohneEinspruch: false } },
  { nr: 9, was: "le pas passe avant la Katalogzeile", ziel: { schritt: "v1:s9", katalogId: "a00000f004" }, netz: [{ art: "schritt", element: "v1:s9", stufe: 1 }],
    katalog: K("a00000f004", { stufe: 5 }), deckel: 4, soll: { stufe: 2, quelle: "schritt", deckel: 4, deckelQuelle: "schritt", wirksam: 2, ohneEinspruch: false } },
  { nr: 10, was: "chaîne : le niveau du déclencheur est hérité", ziel: { ablauf: "v1.ablauf.a10", ausgeloestVon: "v1.ablauf.y10" }, netz: [{ art: "ablauf", element: "v1.ablauf.y10", stufe: 2 }],
    soll: { stufe: 4, quelle: "kette", deckel: 5, deckelQuelle: "keiner", wirksam: 4, ohneEinspruch: false } },
  { nr: 11, was: "chaîne sans réglage propre du déclencheur : domaine de l'Ablauf", ziel: { ablauf: "v1.ablauf.a11", ausgeloestVon: "v1.ablauf.y11", domaene: "verw" },
    soll: { stufe: 3, quelle: "domaene", deckel: 5, deckelQuelle: "keiner", wirksam: 3, ohneEinspruch: false } },
  { nr: 12, was: "domaine plan à 5", ziel: { ablauf: "v1.ablauf.a12", domaene: "plan" },
    soll: { stufe: 5, quelle: "domaene", deckel: 5, deckelQuelle: "keiner", wirksam: 5, ohneEinspruch: false } },
  { nr: 13, was: "paie sans réglage : défaut, plafond 0", ziel: { ablauf: "v1.ablauf.a13", domaene: "lohn" }, standard: 1,
    soll: { stufe: 1, quelle: "standard", deckel: 0, deckelQuelle: "lohn", wirksam: 0, ohneEinspruch: false } },
  { nr: 14, was: "domaine inconnu de l'autopilote : défaut", ziel: { ablauf: "v1.ablauf.a14", domaene: "projekte" }, standard: 1,
    soll: { stufe: 1, quelle: "standard", deckel: 5, deckelQuelle: "keiner", wirksam: 1, ohneEinspruch: false } },
  { nr: 15, was: "Katalogzeile sans réglage, ligne aktion : défaut 2, grenze 4", ziel: { katalogId: "a00000f005" }, katalog: K("a00000f005", { domaene: "terrain", modul: "zeitbefund" }), deckel: 4, standard: 2,
    soll: { stufe: 2, quelle: "standard", deckel: 4, deckelQuelle: "katalogzeile", wirksam: 2, ohneEinspruch: false } },
  { nr: 16, was: "un Ablauf qui se déclenche lui-même n'hérite de rien", ziel: { ablauf: "v1.ablauf.a16", ausgeloestVon: "v1.ablauf.a16" }, standard: 1,
    soll: { stufe: 1, quelle: "standard", deckel: 5, deckelQuelle: "keiner", wirksam: 1, ohneEinspruch: false } },
  { nr: 17, was: "domaine komm sans ligne : global 2", ziel: { ablauf: "v1.ablauf.a17", domaene: "komm" },
    soll: { stufe: 2, quelle: "domaene", deckel: 5, deckelQuelle: "keiner", wirksam: 2, ohneEinspruch: false } },
]);
/** Les sources côté client d'un cas, telles que le serveur les lirait. */
export function quellenVon(f) {
  const netz = Object.fromEntries((f.netz || []).map((z) => [`${z.art}:${z.element}`, { stufe: z.stufe, schutz: z.schutz || null }]));
  const katalog = f.katalog ? { [f.katalog.id]: { stufe: f.katalog.stufe ?? null, deckel: f.deckel } } : {};
  return { netz, katalog, domaenen: { ...DOMAENEN }, standard: f.standard ?? 1 };
}
