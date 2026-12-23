// C2-PS-INTERIEURS-3 · 22.12.2026 — L'HÔTE des bâtiments dessinés (clé planspiel:innen_modell_1222, AUS : jamais chargé). Le modèle d'un lieu
// (celui d'aujourd'hui, entier) → le même avec `modell1222` (le contrat, lesen/innen/modell1222/_vertrag.js) et, dedans, `ort` : la clé du
// lieu, son nom, ses voisins. Les lieux de W1, W2 et W3 ont déjà reçu leur bâtiment ; ici : l'Einsatzleitung (ses propres lectures), le profil
// d'un métier (le bâtiment de son métier), les autres profils (leurs Abläufe), le Zwilling. Pas de bâtiment, ou rien de lisible : le modèle
// reçu lui-même, donc l'intérieur d'hier. LECTURE SEULE.
import { einsatzleitungModell } from "../lesen/innen/modell1222/einsatzleitung.js";
import { profilWeg, zwillingWeg } from "../lesen/innen/modell1222/ablaufWege.js";
import { modell as signaleModell } from "../lesen/innen/modell1222/domaenen/signale.js";
import { heuteErgaenzen } from "../lesen/innen/modell1222/heute.js";
import { liste } from "../lesen/innen/_innen.js";
import { dranSagen, fensterDazu, systemDazu } from "../lesen/innen/modell1222/hilfeGesten.js";   // C2-PS-INNEN-W3 1222 : aucun objet arrêté sans geste ; les erreurs de la Diagnose
import { ortVon } from "../lesen/innen/modell1222/uebernehmen.js";
import { einsatzModellLesen, diagnoseZahl } from "./innenModellEinsatz1222.js";
import { innenW3Quellen1222 } from "./innenW3Lesen1222.js";
import { INNEN_MODELL_SCHALTER } from "../../../lib/planspielInnenModell1222.js";
import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";
import { PLANSPIEL_LEITUNG } from "./schalter.js";
import { planStandQuellen, planStandAn } from "./planStand1222.js";   // C2-NICHT-GELESEN P11 (fix:planspiel_plan_stand_1222, AUS : rien lu, le modèle tel quel)
import { herkunftDazu } from "../lesen/innen/modell1222/domaenen/_herkunft1222.js";
import { quellenStandDazu, herkunftAn } from "./herkunft1222.js";   // P12 (fix:planspiel_herkunft_1222, AUS : le modèle tel quel)
import { kontoAktuell } from "../../../lib/storage.js";
import { quelleWort } from "../lesen/innen/quelleWort.js";
import { planStandDazu } from "../lesen/innen/modell1222/domaenen/_planStand1222.js";
import { sechsFuer } from "./ficheSechs1222.js";

/** Le métier d'un profil est un lieu de la ville : son profil ouvre ce bâtiment-là. */
export const PROFIL_ORT = Object.freeze({ fuhrpark: "fuhrpark", unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft", kraftstoff: "kraftstoff", material: "material", qm: "qm", verwaltung: "verwaltung", lnb: "berichte", mitarbeiter: "mitarbeiter" });

/** Les signaux de la personne connectée (sa Glocke), par la lecture de W3 ; illisible : null. */
async function signaleLesen(quellen, opt) {
  try { const { rechte, profil, heute, kw, an, selbst } = opt; return signaleModell({ gelesen: await innenW3Quellen1222("signale", quellen, { rechte, profil, heute, kw, an, leser: opt.leser || null, merk: opt.merk || null }), heute, kw, rechte, profil, selbst }); } catch { return null; }
}
/** Le moteur et ses pièces (./plan1222/motor, C2-PLAN-MOTOR) : ce que la ville a déjà lu (`opt.stadt`) est repris, les écrans viennent par la même porte,
 *  sans bâtiment (rien ne revient ici). { modell, zimmer } ; illisible : null, les pièces le disent. `opt.motor` : la porte des bancs. */
async function motorLesenFuer(opt) {
  try {
    const [L, Mo, Z] = await Promise.all([import("./plan1222/motor/lesen.js"), import("./plan1222/motor/modell.js"), import("./plan1222/motor/zimmer.js")]);
    const ohne = (k) => k !== INNEN_MODELL_SCHALTER && opt.an(k), app = { _q: opt.stadt || null, innen: { lesen: (d) => opt.lesen(d, ohne) } };
    const [q, S] = opt.motor ? [await opt.motor(), {}] : await Promise.all([L.motorLesen({ profil: opt.profil, schon: app._q }), typeof opt.lesen === "function" ? L.schirmeLesen(app) : {}]);
    const modell = Mo.motorModell({ ...q, ...S }, { jetzt: opt.jetzt || Date.now(), profil: opt.profil, namen: opt.rechte.includes("plan") });
    return { modell, zimmer: Z.zwillingZimmer(modell, { leitung: rechtOderListe1219("sonder.vollzugriff", opt.profil, PLANSPIEL_LEITUNG) }) };
  } catch { return null; }
}
async function eigenes(e, modell, quellen, opt) {
  if (e.domaene === "zwilling") { const [signale, motor] = await Promise.all([signaleLesen(quellen, opt), motorLesenFuer(opt)]); return systemDazu(zwillingWeg({ alt: modell, quellen, heute: opt.heute, kw: opt.kw || (modell.stand && modell.stand.kw), rechte: opt.rechte, profil: opt.profil, ziel: e.ziel, signale, motor }), diagnoseZahl(quellen.diagnose), opt.rechte); }
  if (e.domaene !== "profil") return null;
  if (e.ziel === "einsatzleiter" && opt.rechte.includes("plan")) {
    const [W, q] = await Promise.all([einsatzModellLesen(quellen, opt), planStandAn(opt.an) ? planStandQuellen("wochenplan", quellen, { rechte: opt.rechte, an: opt.an, ...(opt.planLesen ? { lesen: opt.planLesen } : {}), ...(opt.herkunftLesen ? { herkunftLesen: opt.herkunftLesen } : {}) }) : null]);
    const M = einsatzleitungModell(W); if (M) return { ...(q ? planStandDazu(M, W, q, herkunftDazu) : M), titel: "Einsatzleitung" };
  }
  const ort = PROFIL_ORT[e.ziel];
  if (ort && typeof opt.lesen === "function") {   // le même chemin, avec les droits de celui qui regarde
    const r = await opt.lesen({ domaene: ort, ziel: ort === "mitarbeiter" && opt.profil === "mitarbeiter" ? opt.selbst : null }).catch(() => null), M = r && r.modell && r.modell.modell1222;
    if (M && !M.verweigert) { const { ort: weg, ...rest } = M; void weg; return rest; }
  }
  return profilWeg({ alt: modell, quellen, rechte: opt.rechte, ziel: e.ziel, profil: opt.profil, heute: opt.heute, signale: opt.profil === e.ziel ? await signaleLesen(quellen, opt) : null });
}

/** P12 : le bâtiment et l'état daté de ses sources ; clé AUS : `M` lui-même. */
function herkunftMit(e, M, modell, opt) {
  if (!herkunftAn(opt.an)) return M;
  const G = modell.quellenGrund && typeof modell.quellenGrund === "object" ? modell.quellenGrund : {};
  let konto = null; try { konto = kontoAktuell(); } catch { konto = null; }
  return quellenStandDazu(`${e.domaene}|${e.ziel || ""}|${opt.kw || M.kw || ""}`, M, { raum: `${konto || "-"}|${opt.profil || "-"}|${opt.heute || ""}`, an: opt.an, ...(typeof opt.jetzt === "function" ? { jetzt: opt.jetzt } : {}),   // le moteur passe un nombre sous le même nom
    gehalten: Object.fromEntries(Object.entries(G).filter(([, z]) => z && z.zustand === "gehalten" && z.gelesenAm).map(([id, z]) => [quelleWort(id), z.gelesenAm])) });
}

export async function modell1222Fertig(e, modell, quellen, opt) {
  const roh = modell.modell1222 || await eigenes(e, modell, quellen, opt);
  if (!roh || roh.verweigert) return modell;
  const M = dranSagen(fensterDazu(heuteErgaenzen(roh, e.domaene === "profil" ? (PROFIL_ORT[e.ziel] && e.ziel !== "einsatzleiter" ? PROFIL_ORT[e.ziel] : `profil:${e.ziel}`) : e.domaene === "zwilling" && !liste(roh.achse && roh.achse.stufen).some((x) => x.id === "sinne") ? "werkstatt" : e.domaene), e, opt.rechte));
  const sechs = sechsFuer(opt.rechte, opt.an);   // les six gestes de la fiche (planspiel:fiche_sechs_gesten_1222) ; AUS : aucun champ
  return { ...modell, modell1222: { ...herkunftMit(e, M, modell, opt), ...(sechs ? { sechs } : {}), kw: M.kw || (modell.stand && modell.stand.kw) || opt.kw || null, ort: ortVon(e, M, modell.titel, opt.offen) } };
}
