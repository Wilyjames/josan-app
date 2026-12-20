// ============================================================
//  C2-MAQUETTE (lot 29) · pilot/schalterLesbar.js — une clé de la carte en mots lisibles pour les écrans Pilot
//  (V2Pilot.jsx, pilotprofil/ProfilPilot.jsx) : la maquette n'affiche jamais d'identifiant technique. Pur.
// ============================================================
/** C2-MAQUETTE : une clé en mots (« concept:v2_ecran_krise_voll_1218 » → « Krise voll ») ; la clé reste dans data-schluessel. */
const WORT = { ecran: "", v2: "", echte: "Echte", daten: "Daten", ma: "Mitarbeiter", selbst: "Selbstständigkeit", zeit: "Zeit", lage: "Lage", voll: "voll" };
const GANZ = { v2_ohne_id_null: "Keine Kennung, „nicht gelesen“ statt Zahl ohne Quelle" };   // K-OHNE-ID-NULL : une clé dont les mots (« id », « null ») seraient eux-mêmes technique ou anglais
const gross = (w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w);
/** « concept:v2_pilot_profil_1219:einsatzleiter » → « Pilot profil · Einsatzleiter » (suffixe après « : » = profil). */
export const schalterLesbar = (k) => {
  const [kern, ...rest] = String(k).replace(/^[a-z]+:/, "").split(":");
  const w = GANZ[kern.replace(/_\d{4}$/, "")] || kern.replace(/_\d{4}$/, "").split("_").map((x) => (x in WORT ? WORT[x] : x)).filter(Boolean).join(" ");
  return w ? [gross(w), ...rest.filter(Boolean).map(gross)].join(" · ") : String(k);
};
