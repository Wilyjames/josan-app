// ============================================================
//  Z2 (24.12.2026, ordre du Chef de 13:19) — LES NACHWEISE DU MOIS, PRÉPARÉS PAR L'ASSISTANT, SORTIS PAR UNE PERSONNE.
//  Deux temps : `nachweiseVorbereiten` lit et calcule, sans rien écrire ; `nachweiseErzeugen` fait le PDF, la trace et la cloche, après le Ja.
//  Les mêmes briques que le bouton « Alle freigegebenen » (NachweisSammelPdf) : mêmes personnes, mêmes feuilles, même fichier.
//  Pas de Freigabe, pas de feuille. Une Freigabe dont le montant a changé n'en donne pas non plus, et la personne est nommée.
// ============================================================
import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { clean } from "../../lib/format.js";
import { frischeFreigaben } from "./sammelFrisch.js";
import { sammelFreigegebene, sammelNachweise } from "./monatsende.js";
import { nachweisQuellenLesen } from "./nachweisQuellen.js";
import { freigabeSchluessel, istFreigegeben, lohnRepository } from "./repository.js";

export const NICHT_LESBAR = "Eine Quelle der Nachweise ist gerade nicht lesbar. Es wurde nichts vorbereitet, bitte neu laden.";

/** @param o { monat, sd, einsaetze, ist, befund, sonderfaelle, regeln: { konfig, statusMap }, rows (berechneLohnMonat), maIds ([] = alle) }
 *  @returns { blaetter: [{ ma, n }], veraltet: [Name], ohneBlatt: [Name], nichtFrei: [Name] } */
export async function nachweiseVorbereiten({ monat, sd, einsaetze, ist = {}, befund = null, sonderfaelle = undefined, regeln = {}, rows = [], maIds = [] },
  { quellenLesen = nachweisQuellenLesen, freigabenLesen = () => lohnRepository.freigaben(), fehler = leseFehlerFuer } = {}) {
  const [quellen, alle] = await Promise.all([quellenLesen(), freigabenLesen()]);
  if ((quellen.unlesbar || []).length || !alle || fehler("state:lohnfreigabe")) throw new Error(NICHT_LESBAR);
  const nur = maIds.length ? new Set(maIds) : null, freigaben = nur ? Object.fromEntries([...nur].map((id) => freigabeSchluessel(monat, id)).filter((k) => alle[k]).map((k) => [k, alle[k]])) : alle;
  const frei = sammelFreigegebene({ sd, monat, freigaben });
  const nichtFrei = [...new Set(rows.filter((r) => r && r.maId && (!nur || nur.has(r.maId)) && !istFreigegeben(alle, monat, r.maId)).map((r) => clean(r.name)))].sort((a, b) => a.localeCompare(b, "de"));
  if (!frei.length) return { blaetter: [], veraltet: [], ohneBlatt: [], nichtFrei };
  const frisch = await frischeFreigaben({ sd, monat, einsaetze, ist, befund, quellen, freigaben, sonderfaelle, ...regeln });
  const blaetter = sammelNachweise({ sd, monat, einsaetze, ist, befund, quellen, freigaben: frisch.freigaben }), da = new Set(blaetter.map((b) => b.ma.id)), alt = new Set(frisch.veraltet);
  return { blaetter, veraltet: frisch.veraltet, ohneBlatt: frei.filter((ma) => !da.has(ma.id) && !alt.has(ma.name)).map((ma) => ma.name), nichtFrei };
}

const dateiName = (monat, blaetter, auswahl) => (!auswahl ? undefined : blaetter.length === 1 ? `Nachweis_Baustelle_${monat}_${clean(blaetter[0].ma.name).replace(/[^\p{L}\p{N}-]+/gu, "_")}.pdf` : `Nachweise_Baustelle_${monat}_Auswahl.pdf`);
/** Après le Ja : UN PDF, une page par personne ; puis la trace et la cloche de chacune. `ohneNachricht` : le PDF est fait, sa cloche n'est pas partie. */
export async function nachweiseErzeugen({ monat, blaetter, auswahl = false },
  { pdf = async (ns, o) => (await import("./nachweisSammelPdf.js")).nachweisSammelPdfErzeugen(ns, o), melden = (a) => lohnRepository.nachweisErzeugt(a) } = {}) {
  const datei = await pdf(blaetter.map((b) => b.n), { monat, dateiname: dateiName(monat, blaetter, auswahl) });
  const erg = await Promise.allSettled(blaetter.map(({ ma }) => melden({ monat, mitarbeiterId: ma.id, name: ma.name, bereich: "baustelle", datei })));
  return { datei, anzahl: blaetter.length, ohneNachricht: blaetter.filter((_, i) => erg[i].status === "rejected").map((b) => b.ma.name) };
}
