// ============================================================
//  T5 · L'ERSATZ SANS BUREAU OUVERT, À BLANC (24.12.2026, ZWILLING-SMART-3) — CE QUE LA PORTE DU WOCHENPLAN REGARDE, LU PAR LE SERVEUR. Lecture seule.
//  Les sources de planTuerDarf (App.jsx) : les semaines des ordres, Stammdaten sans la paie, Anträge, Verfügbarkeit, Qualifikationen, Verwaltung
//  (Nachweise, leurs types, Schulungen, fonctions). Une source tombée lève : rien n'est jugé.
// ============================================================
import { kvLesen } from "../ks-schaetz-waechter/kvQuelle.js";
import { planLesen, PAIE_FELDER, werDaLesen } from "../zwilling-nacht/quellen.js";
import { normSd } from "../../../src/lib/lohn.js";

const objekt = (x) => !!x && typeof x === "object" && !Array.isArray(x), liste = (x) => (Array.isArray(x) ? x : null);
export async function standLesen({ db, karte, weekTags }) {
  const l = (k) => kvLesen(db, k, karte, null);
  const [weeks, sdRoh, verf, antraege, qualis, vw] = await Promise.all([planLesen({ db, karte, waehlen: (idx) => idx.filter((t) => weekTags.includes(t)) }), l("app:stammdaten"), l("state:verf"), l("state:antraege"), l("state:qualis"), l("state:verwaltung")]);
  if (!objekt(sdRoh) || !Array.isArray(sdRoh.mitarbeiter)) throw new Error("Stammdaten nicht lesbar");
  const sd = { ...normSd(sdRoh) }; for (const k of PAIE_FELDER) delete sd[k];
  const v = objekt(vw) ? vw : {}; await werDaLesen({ db, karte, weeks });   // « Wer ist da? »
  return { weeks, sd, verf: objekt(verf) ? verf : null, antraege: liste(antraege), qualis: liste(qualis), maDokumente: liste(v.maDokumente), dokumentTypen: liste(v.dokumentTypen), schulungen: liste(v.schulungen), maFunktionen: objekt(v.maFunktionen) ? v.maFunktionen : {} };
}
