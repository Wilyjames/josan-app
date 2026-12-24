// ============================================================
//  PUPITRE 1217 (clé planspiel:pupitre_1217) — les LECTURES du Steuerpult, par les portes EXISTANTES de l'app.
//  Chargé dans le morceau du Planspiel (spaet.js), seulement clé AN et à l'ouverture de l'onglet. Chaque lecture peut tomber
//  seule : elle vaut alors null (« nicht gemessen »), jamais une valeur inventée. Aucune fonction serveur neuve.
//   · zwilling_ablauf_stufen_lesen : la même lecture que « Ketten » (zwillingRegler/vernetzung/KettenRegler.jsx), clé
//     vernetzung:kette_1217 AN seulement (sinon le serveur refuse : rien n'est appelé) ;
//   · autopilot_stufen_lesen : la même lecture que le Planspiel A3 (appDaten.jsx), Leitung seulement ;
//   · zwilling_auftraege_lesen : AUFTRAG_PORTEN.lesen (src/lib/vernetzung/ausfuehren.js), clé des exécuteurs AN seulement ;
//   · steuerungRepository.verlauf(28) : la lecture de la Netz-Steuerung (tagesbericht/netzVorschlaege.js).
// ============================================================
import { tor } from "../../../zwillingRegler/leitstand/laden.js";
import { AUFTRAG_PORTEN } from "../../../../lib/vernetzung/ausfuehren.js";
import { auftraegeGanz } from "../../../../lib/vernetzung/auftraegeGanz.js";
import { steuerungRepository } from "../../../tagesbericht/netzVorschlaege.js";
import { readFromKarte } from "../../../../lib/schalterKarte.js"; import { teilen, werLiest, nachStadt } from "../schnell1222.js";
import { DROLE_LABEL } from "../../../../lib/roles.js";
import { lesenDarf } from "../../../../lib/planspielRechtPult1223.js"; import { PLANSPIEL_LEITUNG } from "../schalter.js"; import { rechtOderListe1219 } from "../../../../lib/rollenRecht1219.js";   /* fix:rollen_recht_1219 (AUS : PLANSPIEL_LEITUNG.includes) */
import { pupitreLesen, schluesselAus } from "../../lesen/pupitre.js";
import { pupitreGen } from "../../lesen/katalogD1Schalter1222.js";   // fix:planspiel_katalog_d1_1222 (AUS) : le pupitre d'hier, à l'octet ; AN : D1 réassemblé

/** Les RPC que le Steuerpult appelle par `tor` (toutes existent dans supabase/migrations et servent déjà un écran). */
export const PULT_RPC = Object.freeze({
  stufenLesen: "zwilling_ablauf_stufen_lesen",      // KettenRegler.jsx
  autopilotLesen: "autopilot_stufen_lesen",          // appDaten.jsx (Planspiel A3)
});

const sicher = (f) => Promise.resolve().then(f).then((r) => (r == null || (r && r.fehler) ? null : r), () => null);

/** Les portes de lecture (bancs : un objet de même forme). */
export const PULT_LESER = Object.freeze({
  karte: () => readFromKarte(),
  stufen: () => tor(PULT_RPC.stufenLesen, {}),
  autopilot: () => tor(PULT_RPC.autopilotLesen, {}),
  auftraege: () => auftraegeGanz(AUFTRAG_PORTEN.lesen),
  netzVerlauf: () => nachStadt(teilen("netzVerlauf28", werLiest(), () => steuerungRepository.verlauf(28))),
});

/** Tout lire, puis le lecteur pur. → le Steuerpult (voir lesen/pupitre.js). */
/**
 * Les lectures BRUTES du Steuerpult, telles quelles (MONTAGES 1218 : la Zentrale E6 de PLANSPIEL-2 lit exactement celles-ci).
 * → { karte, ablaufStufen, autopilot, auftraege, netzVerlauf } ; chaque lecture tombée = null.
 */
export async function pultRohLesen({ profil = null, leser = PULT_LESER } = {}) {
  let karte = null; try { karte = leser.karte(); } catch { karte = null; }
  const s = schluesselAus(karte);
  const leitung = lesenDarf(rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG));
  const [ablaufStufen, autopilot, auftraege, netzVerlauf] = await Promise.all([
    s && s.kette ? sicher(leser.stufen) : null,
    leitung ? sicher(leser.autopilot) : null,
    s && s.ausfuehrer ? sicher(leser.auftraege).then((r) => (Array.isArray(r) ? r : null)) : null,
    sicher(leser.netzVerlauf),
  ]);
  return { karte, ablaufStufen, autopilot, auftraege, netzVerlauf };
}
export async function pultLesen({ profil = null, leser = PULT_LESER, gen = pupitreGen() } = {}) {
  const { karte, ablaufStufen, autopilot, auftraege, netzVerlauf } = await pultRohLesen({ profil, leser });
  // P3 (moteur) : la lecture brute de la Netz-Steuerung jointe (le brouillon du Netz-Motor part d'elle) ; P1 ne la lit pas
  return { ...pupitreLesen({ gen, karte, ablaufStufen, autopilot, auftraege, netzVerlauf, namen: DROLE_LABEL }), netzVerlauf };
}
