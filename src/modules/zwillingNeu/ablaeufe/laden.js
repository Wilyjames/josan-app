// ZWILLING NACH PLANSPIEL 1223 · Z4-ABLAEUFE : ce que l'écran lit. LECTURE SEULE, avec les portes d'aujourd'hui (aucun droit de plus).
//  ① les dossiers en cours (state:ketten, state:koordination) et les 10 chaînes : l'écran s'affiche avec eux ;
//  ② « heute niemand da » (netz_zwilling_verlauf, lent) et les modèles arrivent APRÈS, sans rien retarder.
//  Une lecture tombée = null (« nicht gelesen »), jamais une liste vide. Z5-SERVER peut remplacer ① et ② par une seule lecture : même forme.
const oderNull = (p) => Promise.resolve().then(p).then((r) => (r && !r.fehler ? r : null), () => null);

export const zuerst = async () => {
  const [{ ablaufGesten }, { LESER_ABLAEUFE }] = await Promise.all([import("../../tagesbericht/ablaufRepository.js"), import("../../planspiel1215/host/plan1222/ablaeufe/laden.js")]);
  const [dossiers, kettenDossiers] = await Promise.all([oderNull(() => ablaufGesten.liste()), oderNull(() => LESER_ABLAEUFE.kettenDossiers({}))]);
  return { dossiers, kettenDossiers };
};
export const danach = async () => {
  const [{ ablaufRepository }, { LESER }] = await Promise.all([import("../../tagesbericht/ablaufRepository.js"), import("../../planspiel1215/host/quellen.js")]);
  const [modelle, netzVerlauf] = await Promise.all([oderNull(() => ablaufRepository.lesen()), typeof LESER.netzVerlauf === "function" ? oderNull(() => LESER.netzVerlauf({})) : null]);
  return { modelle, netzVerlauf };
};

const SCHLUESSEL = /(^|:)(ketten|koordination)$/;
/** Un changement de state:ketten ou state:koordination, ici ou sur un autre appareil → `f`, une fois par rafale. → arrêt */
export function hoeren(f, { speicher = typeof window === "undefined" ? null : window.storage, ruhe = 400 } = {}) {
  if (!speicher || typeof speicher.subscribe !== "function") return () => {};
  let t = null;
  const ab = speicher.subscribe((c) => { if (c && c.key && !SCHLUESSEL.test(String(c.key))) return; clearTimeout(t); t = setTimeout(f, ruhe); });
  return () => { clearTimeout(t); if (typeof ab === "function") ab(); };
}
