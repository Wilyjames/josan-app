// C2-PS-INTERIEURS-3 · 22.12.2026 — L'HÔTE des bâtiments dessinés (clé planspiel:innen_modell_1222, AUS : jamais chargé). Le modèle d'un lieu
// (celui d'aujourd'hui, entier) → le même avec `modell1222` (le contrat, lesen/innen/modell1222/_vertrag.js) et, dedans, `ort` : la clé du
// lieu, son nom, ses voisins. Les lieux de W1, W2 et W3 ont déjà reçu leur bâtiment ; ici : l'Einsatzleitung (ses propres lectures), le profil
// d'un métier (le bâtiment de son métier), les autres profils (leurs Abläufe), le Zwilling. Pas de bâtiment, ou rien de lisible : le modèle
// reçu lui-même, donc l'intérieur d'hier. LECTURE SEULE.
import { einsatzleitungModell } from "../lesen/innen/modell1222/einsatzleitung.js";
import { profilWeg, zwillingWeg } from "../lesen/innen/modell1222/ablaufWege.js";
import { modell as signaleModell } from "../lesen/innen/modell1222/domaenen/signale.js";
import { fensterDazu } from "../lesen/innen/modell1222/hilfeGesten.js";   // C2-PS-INNEN-W3 1222 : aucun objet arrêté sans geste
import { zwillingRaeume } from "../lesen/innen/modell1222/zwillingRaeume.js";   // C2-PS-INNEN-W3 1222 : les pièces du Zwilling
import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js"; import { PLANSPIEL_LEITUNG } from "./schalter.js";
import { ortVon } from "../lesen/innen/modell1222/uebernehmen.js";
import { einsatzModellLesen, diagnoseZahl } from "./innenModellEinsatz1222.js";
import { innenW3Quellen1222 } from "./innenW3Lesen1222.js";

/** Le métier d'un profil est un lieu de la ville : son profil ouvre ce bâtiment-là. */
export const PROFIL_ORT = Object.freeze({ fuhrpark: "fuhrpark", unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft", kraftstoff: "kraftstoff", material: "material", qm: "qm", verwaltung: "verwaltung", lnb: "berichte", mitarbeiter: "mitarbeiter" });

/** Les signaux de la personne connectée (sa Glocke), par la lecture de W3 ; illisible : null. */
async function signaleLesen(quellen, opt) {
  try { const { rechte, profil, heute, kw, an, selbst } = opt; return signaleModell({ gelesen: await innenW3Quellen1222("signale", quellen, { rechte, profil, heute, kw, an, leser: opt.leser || null }), heute, kw, rechte, profil, selbst }); } catch { return null; }
}
const istLeitung = (profil) => { try { return rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) === true; } catch { return false; } };
/** Où l'on décide ce que montre le bâtiment du Zwilling : seulement un écran que le profil ouvre (« Mein Zwilling » : la page où l'on est). */
const ZWILLING_SCHIRME = (rechte) => { const s = (view, name) => (liste(rechte).includes(view) ? { pfad: `/${view}`, name } : null); return { zwilling: { pfad: "/mein_zwilling", name: "Mein Zwilling" }, netz: s("tagesberichte_team", "Abläufe"), regler: s("zwilling_regler", "Regler"), diagnose: s("diagnose", "Diagnose") }; };
/** C2-PS-INNEN-W3 : le modèle de C2-PLAN-MOTOR (host/plan1222/motor), par ses propres lectures ; tombé : null, chaque pièce le dit. */
async function motorLesen1222(quellen, { profil, jetzt = Date.now() }) {
  try {
    const [L, M] = await Promise.all([import("./plan1222/motor/lesen.js"), import("./plan1222/motor/modell.js")]);
    return M.motorModell(await L.motorLesen({ profil, schon: { karte: quellen.karte, dossiers: quellen.dossiers, netzVerlauf: quellen.netzVerlauf } }), { jetzt, profil, namen: false });
  } catch { return null; }
}
async function eigenes(e, modell, quellen, opt) {
  if (e.domaene === "zwilling") {
    const [signale, motor] = await Promise.all([signaleLesen(quellen, opt), (opt.motorLesen || motorLesen1222)(quellen, opt)]);
    return zwillingRaeume(zwillingWeg({ alt: modell, quellen, heute: opt.heute, kw: opt.kw || (modell.stand && modell.stand.kw), rechte: opt.rechte, profil: opt.profil, ziel: e.ziel, signale }), motor, { leitung: istLeitung(opt.profil), karte: quellen.karte, fehler: diagnoseZahl(quellen.diagnose), schirme: ZWILLING_SCHIRME(opt.rechte) });
  }
  if (e.domaene !== "profil") return null;
  if (e.ziel === "einsatzleiter") { const M = opt.rechte.includes("plan") ? einsatzleitungModell(await einsatzModellLesen(quellen, opt)) : null; if (M) return { ...M, titel: "Einsatzleitung" }; }
  const ort = PROFIL_ORT[e.ziel];
  if (ort && typeof opt.lesen === "function") {   // le même chemin, avec les droits de celui qui regarde
    const r = await opt.lesen({ domaene: ort, ziel: ort === "mitarbeiter" && opt.profil === "mitarbeiter" ? opt.selbst : null }).catch(() => null), M = r && r.modell && r.modell.modell1222;
    if (M && !M.verweigert) { const { ort: weg, ...rest } = M; void weg; return rest; }
  }
  return profilWeg({ alt: modell, quellen, rechte: opt.rechte, ziel: e.ziel, profil: opt.profil, heute: opt.heute, signale: opt.profil === e.ziel ? await signaleLesen(quellen, opt) : null });
}

const liste = (v) => (Array.isArray(v) ? v : []);
export async function modell1222Fertig(e, modell, quellen, opt) {
  const M = fensterDazu(modell.modell1222 || await eigenes(e, modell, quellen, opt), e, opt.rechte);
  if (!M || M.verweigert) return modell;
  return { ...modell, modell1222: { ...M, kw: M.kw || (modell.stand && modell.stand.kw) || opt.kw || null, ort: ortVon(e, M, modell.titel, opt.offen) } };
}
