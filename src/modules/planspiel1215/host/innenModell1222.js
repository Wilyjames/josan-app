// C2-PS-INTERIEURS-3 · 22.12.2026 — L'HÔTE des bâtiments dessinés (clé planspiel:innen_modell_1222, AUS : jamais chargé). Le modèle d'un lieu
// (celui d'aujourd'hui, entier) → le même avec `modell1222` (le contrat, lesen/innen/modell1222/_vertrag.js) et, dedans, `ort` : la clé du
// lieu, son nom, ses voisins. Les lieux de W1, W2 et W3 ont déjà reçu leur bâtiment ; ici : l'Einsatzleitung (ses propres lectures), le profil
// d'un métier (le bâtiment de son métier), les autres profils (leurs Abläufe), le Zwilling. Pas de bâtiment, ou rien de lisible : le modèle
// reçu lui-même, donc l'intérieur d'hier. LECTURE SEULE.
import { einsatzleitungModell } from "../lesen/innen/modell1222/einsatzleitung.js";
import { mitAblaeufen, profilWeg, zwillingWeg } from "../lesen/innen/modell1222/ablaufWege.js";
import { modell as signaleModell } from "../lesen/innen/modell1222/domaenen/signale.js";
import { heuteErgaenzen } from "../lesen/innen/modell1222/heute.js";
import { liste } from "../lesen/innen/_innen.js";
import { ortVon } from "../lesen/innen/modell1222/uebernehmen.js";
import { einsatzModellLesen } from "./innenModellEinsatz1222.js";
import { innenW3Quellen1222 } from "./innenW3Lesen1222.js";
import { ersatzSucherVon } from "./innenErsatz1222.js";
import { INNEN_MODELL_SCHALTER } from "../../../lib/planspielInnenModell1222.js";
import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";
import { PLANSPIEL_LEITUNG } from "./schalter.js";
import { planStandQuellen, planStandAn } from "./planStand1222.js";   // C2-NICHT-GELESEN P11 (fix:planspiel_plan_stand_1222, AUS : rien lu, le modèle tel quel)
import { planStandDazu } from "../lesen/innen/modell1222/domaenen/_planStand1222.js";
import { sechsFuer } from "./ficheSechs1222.js";

/** Le métier d'un profil est un lieu de la ville : son profil ouvre ce bâtiment-là. */
export const PROFIL_ORT = Object.freeze({ fuhrpark: "fuhrpark", unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft", kraftstoff: "kraftstoff", material: "material", qm: "qm", verwaltung: "verwaltung", lnb: "berichte", mitarbeiter: "mitarbeiter" });

/** Les signaux de la personne connectée (sa Glocke), par la lecture de W3 ; illisible : null. */
async function signaleLesen(quellen, opt) {
  try { const { rechte, profil, heute, kw, an, selbst } = opt; return signaleModell({ gelesen: await innenW3Quellen1222("signale", quellen, { rechte, profil, heute, kw, an, leser: opt.leser || null }), heute, kw, rechte, profil, selbst }); } catch { return null; }
}
/** Le moteur et ses pièces (./plan1222/motor, C2-PLAN-MOTOR) : ce que la ville a déjà lu (`opt.stadt`) est repris, les écrans viennent par la même porte,
 *  sans bâtiment (rien ne revient ici). { modell, zimmer } ; illisible : null, les pièces le disent. `opt.motor` : la porte des bancs. */
async function motorLesenFuer(quellen, opt) {
  try {
    const [L, Mo, Z] = await Promise.all([import("./plan1222/motor/lesen.js"), import("./plan1222/motor/modell.js"), import("./plan1222/motor/zimmer.js")]);
    const ohne = (k) => k !== INNEN_MODELL_SCHALTER && opt.an(k), app = { _q: { ...(opt.stadt || {}), ...(quellen && quellen.dossiers ? { dossiers: quellen.dossiers } : {}) }, innen: { lesen: (d) => opt.lesen(d, ohne) } };
    const [q, S] = opt.motor ? [await opt.motor(), {}] : await Promise.all([L.motorLesen({ profil: opt.profil, schon: app._q }), typeof opt.lesen === "function" ? L.schirmeLesen(app) : {}]);
    const modell = Mo.motorModell({ ...q, ...S }, { jetzt: opt.jetzt || Date.now(), profil: opt.profil, namen: opt.rechte.includes("plan") });
    return { modell, zimmer: Z.zwillingZimmer(modell, { leitung: rechtOderListe1219("sonder.vollzugriff", opt.profil, PLANSPIEL_LEITUNG) }) };
  } catch { return null; }
}
async function eigenes(e, modell, quellen, opt) {
  if (e.domaene === "zwilling") { const [signale, motor] = await Promise.all([signaleLesen(quellen, opt), motorLesenFuer(quellen, opt)]); return zwillingWeg({ alt: modell, quellen, heute: opt.heute, kw: opt.kw || (modell.stand && modell.stand.kw), rechte: opt.rechte, profil: opt.profil, ziel: e.ziel, signale, motor }); }
  if (e.domaene !== "profil") return null;
  const profilFuer = async () => profilWeg({ alt: modell, quellen, rechte: opt.rechte, ziel: e.ziel, profil: opt.profil, heute: opt.heute, signale: opt.profil === e.ziel ? await signaleLesen(quellen, opt) : null });
  if (e.ziel === "einsatzleiter" && opt.rechte.includes("plan")) {
    const [W, q] = await Promise.all([einsatzModellLesen(quellen, opt), planStandAn(opt.an) ? planStandQuellen("wochenplan", quellen, { rechte: opt.rechte, an: opt.an, ...(opt.planLesen ? { lesen: opt.planLesen } : {}) }) : null]);
    const M = einsatzleitungModell(W); if (M) return { ...(q ? planStandDazu(M, W, q) : M), titel: "Einsatzleitung" };
  }
  if (e.ziel === "teamleiter" && opt.rechte.includes("plan")) {   // le chemin de la Schicht (Bedarf → Nachweis), et ses Abläufe dans la première pièce
    const [W, A] = await Promise.all([einsatzModellLesen(quellen, opt).then((m) => (m && m.woche ? einsatzleitungModell(m) : null), () => null), profilFuer()]);
    if (W && A) return mitAblaeufen(W, A);
    if (A) return A;
  }
  const ort = PROFIL_ORT[e.ziel];
  if (ort && typeof opt.lesen === "function") {   // le même chemin, avec les droits de celui qui regarde
    const r = await opt.lesen({ domaene: ort, ziel: ort === "mitarbeiter" && opt.profil === "mitarbeiter" ? opt.selbst : null }).catch(() => null), M = r && r.modell && r.modell.modell1222;
    if (M && !M.verweigert) { const { ort: weg, ...rest } = M; void weg; return rest; }
  }
  return profilFuer();
}

export async function modell1222Fertig(e, modell, quellen, opt) {
  const roh = modell.modell1222 || await eigenes(e, modell, quellen, opt);
  if (!roh || roh.verweigert) return modell;
  const M = heuteErgaenzen(roh, e.domaene === "profil" ? (PROFIL_ORT[e.ziel] && e.ziel !== "einsatzleiter" ? PROFIL_ORT[e.ziel] : `profil:${e.ziel}`) : e.domaene === "zwilling" && !liste(roh.achse && roh.achse.stufen).some((x) => x.id === "sinne") ? "werkstatt" : e.domaene);
  const ersatzSuchen = M.objekte.some((o) => o.ersatz) ? ersatzSucherVon({ ...opt, kw: M.kw || opt.kw || null }, opt.ersatzPorten) : null;
  const sechs = sechsFuer(opt.rechte, opt.an);   // les six gestes de la fiche (planspiel:fiche_sechs_gesten_1222) ; AUS : aucun champ
  return { ...modell, modell1222: { ...M, ...(sechs ? { sechs } : {}), ...(ersatzSuchen ? { ersatzSuchen } : {}), kw: M.kw || (modell.stand && modell.stand.kw) || opt.kw || null, ort: ortVon(e, M, modell.titel, opt.offen) } };
}
