// ZWILLING NACH PLANSPIEL 1223 · Z4-ABLAEUFE : ce que l'écran lit. LECTURE SEULE, avec les portes d'aujourd'hui (aucun droit de plus).
//  ① UNE lecture du serveur (Z5 : schirmLesen("ablaeufe")) : les chaînes en cours et leurs tâches, telles que rangées ; le juge reste celui de l'app (folgeLage).
//     Migration pas encore posée, partie refusée ou liste coupée : les lectures d'aujourd'hui, une par une, comme avant.
//  ② « heute niemand da » (netz_zwilling_verlauf, lent) et les modèles arrivent APRÈS, sans rien retarder. `funktionen` dans ① : ② ne le relit plus.
//  Une lecture tombée = null (« nicht gelesen »), jamais une liste vide.
import { schirmLesen } from "../server/schirm.js"; import { istAltesDossier } from "../../../lib/altWeg1217.js";
const oderNull = (p) => Promise.resolve().then(p).then((r) => (r && !r.fehler ? r : null), () => null);
const FOLGE = "funktion_folge", FEHLT = new Set(["PGRST202", "42883"]);
let ohneServer = false;   // la fonction n'est pas posée : on ne redemande pas à chaque réveil
export const _serverWiederFragen = () => { ohneServer = false; };

/** ① du serveur → la forme de l'écran, ou null (alors : les lectures d'aujourd'hui). */
export async function vomServer(lesen = schirmLesen) {
  if (ohneServer) return null;
  const r = await lesen("ablaeufe").catch(() => null);
  if (!r || r.fehler) { if (r && FEHLT.has(r.code)) ohneServer = true; return null; }
  const l = r.teile.laufend; if (!l || !Array.isArray(l.ketten) || !Array.isArray(l.todos) || Number(l.gezeigt) < Number(l.offen)) return null;
  const [{ folgeLage }, { dossierProfilAn, ketteMitModell }, { dossierModellLesen }] = await Promise.all([import("../../tagesbericht/ablauf.js"), import("../../tagesbericht/dossierProfil.js"), import("../../tagesbericht/ablaufKette.js")]);
  const fertig = l.fertig_heute && Array.isArray(l.fertig_heute.ketten) && Array.isArray(l.fertig_heute.todos) ? l.fertig_heute : null;
  const dm = dossierProfilAn() ? r.teile.dossier_modell || await dossierModellLesen(null) : null;
  const folge = (ketten, todos) => ketten.filter((k) => k && k.kette === FOLGE && !istAltesDossier(k)).map((k) => ketteMitModell(k, dm)).map((k) => ({ kette: k, lage: folgeLage(k, todos) }));
  return { dossiers: { ketten: [...folge(l.ketten, l.todos), ...(fertig ? folge(fertig.ketten, fertig.todos) : [])] }, kettenDossiers: l.ketten.filter((k) => k && k.kette !== FOLGE), fertigGelesen: !!fertig,
    ...(Array.isArray(r.teile.funktionen) ? { netzVerlauf: { stichtag: r.tag, funktionen: r.teile.funktionen } } : {}) };
}
export const zuerst = async (lesen) => {
  const s = await vomServer(lesen); if (s) return s;
  const [{ ablaufGesten }, { LESER_ABLAEUFE }] = await Promise.all([import("../../tagesbericht/ablaufRepository.js"), import("../../planspiel1215/host/plan1222/ablaeufe/laden.js")]);
  const [dossiers, kettenDossiers] = await Promise.all([oderNull(() => ablaufGesten.liste()), oderNull(() => LESER_ABLAEUFE.kettenDossiers({}))]);
  return { dossiers, kettenDossiers, fertigGelesen: !!dossiers };
};
/** @param da ce que ① a déjà donné */
export const danach = async (da = {}) => {
  const [{ ablaufRepository }, { LESER }] = await Promise.all([import("../../tagesbericht/ablaufRepository.js"), import("../../planspiel1215/host/quellen.js")]);
  const { anlassNamenLesen } = await import("../../tagesbericht/anlassName.js"), ketten = ((da && da.dossiers && da.dossiers.ketten) || []).map((d) => d && d.kette);
  const [anlassNamen, modelle, netzVerlauf] = await Promise.all([anlassNamenLesen(ketten), oderNull(() => ablaufRepository.lesen()), da && da.netzVerlauf ? da.netzVerlauf : typeof LESER.netzVerlauf === "function" ? oderNull(() => LESER.netzVerlauf({})) : null]);
  return { modelle, netzVerlauf, ...(anlassNamen ? { anlassNamen } : {}) };   // anlassNamen : le chantier et le client d'un Ablauf né d'un événement, lus seulement s'il y en a un
};

const SCHLUESSEL = /(^|:)(ketten|koordination)$/;
/** Un changement de state:ketten ou state:koordination, ici ou sur un autre appareil → `f`, une fois par rafale. → arrêt */
export function hoeren(f, { speicher = typeof window === "undefined" ? null : window.storage, ruhe = 400 } = {}) {
  if (!speicher || typeof speicher.subscribe !== "function") return () => {};
  let t = null;
  const ab = speicher.subscribe((c) => { if (c && c.key && !SCHLUESSEL.test(String(c.key))) return; clearTimeout(t); t = setTimeout(f, ruhe); });
  return () => { clearTimeout(t); if (typeof ab === "function") ab(); };
}
