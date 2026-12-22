// C2-PS-INTERIEURS-3 · 22.12.2026 — L'HÔTE des bâtiments dessinés (clé planspiel:innen_modell_1222, AUS : jamais chargé). Le modèle d'un lieu
// (celui d'aujourd'hui, entier) → le même avec `modell1222` (le contrat, lesen/innen/modell1222/_vertrag.js) et, dedans, `ort` : la clé du
// lieu, son nom, ses voisins. Les lieux de W1, W2 et W3 ont déjà reçu leur bâtiment ; ici : l'Einsatzleitung (ses propres lectures), le profil
// d'un métier (le bâtiment de son métier), les autres profils (leurs Abläufe), le Zwilling. Pas de bâtiment, ou rien de lisible : le modèle
// reçu lui-même, donc l'intérieur d'hier. LECTURE SEULE.
import { einsatzleitungModell } from "../lesen/innen/modell1222/einsatzleitung.js";
import { profilWeg, zwillingWeg } from "../lesen/innen/modell1222/ablaufWege.js";
import { modell as signaleModell } from "../lesen/innen/modell1222/domaenen/signale.js";
import { ortVon } from "../lesen/innen/modell1222/uebernehmen.js";
import { einsatzModellLesen } from "./innenModellEinsatz1222.js";
import { innenW3Quellen1222 } from "./innenW3Lesen1222.js";
import { planStandQuellen, planStandAn } from "./planStand1222.js";   // C2-NICHT-GELESEN P11 (fix:planspiel_plan_stand_1222, AUS : rien lu, le modèle tel quel)
import { planStandDazu } from "../lesen/innen/modell1222/domaenen/_planStand1222.js";

/** Le métier d'un profil est un lieu de la ville : son profil ouvre ce bâtiment-là. */
export const PROFIL_ORT = Object.freeze({ fuhrpark: "fuhrpark", unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft", kraftstoff: "kraftstoff", material: "material", qm: "qm", verwaltung: "verwaltung", lnb: "berichte", mitarbeiter: "mitarbeiter" });

/** Les signaux de la personne connectée (sa Glocke), par la lecture de W3 ; illisible : null. */
async function signaleLesen(quellen, opt) {
  try { const { rechte, profil, heute, kw, an, selbst } = opt; return signaleModell({ gelesen: await innenW3Quellen1222("signale", quellen, { rechte, profil, heute, kw, an, leser: opt.leser || null }), heute, kw, rechte, profil, selbst }); } catch { return null; }
}
async function eigenes(e, modell, quellen, opt) {
  if (e.domaene === "zwilling") return zwillingWeg({ alt: modell, quellen, heute: opt.heute, kw: opt.kw || (modell.stand && modell.stand.kw), rechte: opt.rechte, profil: opt.profil, ziel: e.ziel, signale: await signaleLesen(quellen, opt) });
  if (e.domaene !== "profil") return null;
  if (e.ziel === "einsatzleiter" && opt.rechte.includes("plan")) {
    const [W, q] = await Promise.all([einsatzModellLesen(quellen, opt), planStandAn(opt.an) ? planStandQuellen("wochenplan", quellen, { rechte: opt.rechte, an: opt.an, ...(opt.planLesen ? { lesen: opt.planLesen } : {}) }) : null]);
    const M = einsatzleitungModell(W); if (M) return { ...(q ? planStandDazu(M, W, q) : M), titel: "Einsatzleitung" };
  }
  const ort = PROFIL_ORT[e.ziel];
  if (ort && typeof opt.lesen === "function") {   // le même chemin, avec les droits de celui qui regarde
    const r = await opt.lesen({ domaene: ort, ziel: ort === "mitarbeiter" && opt.profil === "mitarbeiter" ? opt.selbst : null }).catch(() => null), M = r && r.modell && r.modell.modell1222;
    if (M && !M.verweigert) { const { ort: weg, ...rest } = M; void weg; return rest; }
  }
  return profilWeg({ alt: modell, quellen, rechte: opt.rechte, ziel: e.ziel, profil: opt.profil, heute: opt.heute, signale: opt.profil === e.ziel ? await signaleLesen(quellen, opt) : null });
}

export async function modell1222Fertig(e, modell, quellen, opt) {
  const M = modell.modell1222 || await eigenes(e, modell, quellen, opt);
  if (!M || M.verweigert) return modell;
  return { ...modell, modell1222: { ...M, kw: M.kw || (modell.stand && modell.stand.kw) || opt.kw || null, ort: ortVon(e, M, modell.titel, opt.offen) } };
}
