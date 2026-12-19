// C2-BANCS-MANQUANTS-N (I111) · mutations du lot ansicht/rang (clé concept:v2_abwaegung_rang_1219). Attendu : ROUGE pour chacune.
// Usage : node scripts/c2-mutation/muter.mjs scripts/c2-mutation/liste-rang-1219.mjs --arbre <arbre jetable portant le lot> --tz UTC
const BANC = "src/modules/v2/ansicht/rang/__tests__/rang-schalter-1219.test.jsx";
const S = "src/modules/v2/ansicht/rang/schalter.js";
const CH = "src/modules/v2/ansicht/choix/Choix.jsx";
const CW = "src/modules/v2/ansicht/choix/choixWelt.js";
const IE = "src/modules/v2/ansicht/inverse/InverseEcht.jsx";
const RW = "src/modules/v2/ansicht/inverse/reelWelt.js";
export default [
  // AUS cassé : la clé allumée sans carte
  { id: "rang-toujours-an", banc: BANC, fichier: S, avant: "return schalterAn(V2_ABWAEGUNG_RANG) === true;", apres: "return true;" },
  { id: "rang-choixwelt-toujours", banc: BANC, fichier: CW, avant: "rang === true);", apres: "true);" },
  { id: "rang-reelwelt-toujours", banc: BANC, fichier: RW, avant: "varianten: !e ? [] : rang === true", apres: "varianten: !e ? [] : true" },
  // AN cassé : la clé lue ailleurs, ignorée par un écran, ou la place non affichée
  { id: "rang-mauvaise-cle", banc: BANC, fichier: S, avant: "schalterAn(V2_ABWAEGUNG_RANG)", apres: 'schalterAn("concept:v2_abwaegung_rang_1218")' },
  { id: "rang-choix-ignore", banc: BANC, fichier: CH, avant: "rang: rangAn }), [vorrang", apres: "rang: false }), [vorrang" },
  { id: "rang-inverse-ignore", banc: BANC, fichier: IE, avant: "rang: rangAn }), [stand", apres: "rang: false }), [stand" },
  { id: "rang-inverse-sans-place", banc: BANC, fichier: IE, avant: "{v.platz ? `${v.platz}. ${tt(v.titel)}` : tt(v.titel)}", apres: "{tt(v.titel)}" },
  // la fiche : montants — AN rendrait les montants non masqués
  { id: "rang-montants-ouverts", banc: BANC, fichier: RW, avant: "({ ...varianteZeile(e[v.key]), platz", apres: "({ ...varianteZeile(roh[v.key]), platz" },
];
