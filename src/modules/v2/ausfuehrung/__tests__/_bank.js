// V2 · T-A vague 2 · Aide de banc : une porte métier SIMULÉE (données fictives, en mémoire) et un dossier prêt à exécuter.
// La porte se comporte comme les portes existantes : idempotente par clé de requête (clientRequestId), et la réservation
// fait foi : une ressource tenue par une autre demande rend « belegt ».
import { berlinMinuten } from "../../kern/zeit.js";
import { dossierOeffnen, varianteHinzufuegen, waehlen, uebergang, operationPlanen } from "../../dossier/entscheidung.js";

export const T16 = berlinMinuten("2026-12-14", "16:00");
export const LAGE = Object.freeze({
  karte: { "concept:v2_ausfuehrung_1216": "an", "zwilling:autopilot_1214": "an", "autopilot:res_1214": "an" },
  stufen: { res: 4 }, jetzt: T16 + 20,
});
export const GELESEN = { wochenplan: "gelesen", fuhrpark: "gelesen", unterkunft: "gelesen" };

export function modulTuer({ verlierenBeim = new Set() } = {}) {
  const effekte = new Map();          // schluessel → ziel   (un effet par clé, jamais deux)
  const halter = new Map();           // ziel → schluessel   (exclusivité de la ressource)
  const aufrufe = [];
  const hand = async (auftrag) => {
    aufrufe.push(auftrag.schluessel);
    if (effekte.has(auftrag.schluessel)) return "ok";                         // même demande rejouée : même résultat, aucun second effet
    const h = halter.get(auftrag.ziel);
    if (h && h !== auftrag.schluessel) return "belegt";                       // autre demande, même ressource
    effekte.set(auftrag.schluessel, auftrag.ziel); halter.set(auftrag.ziel, auftrag.schluessel);
    if (verlierenBeim.has(auftrag.schluessel)) throw new Error("Antwort verloren");   // l'écriture est faite, la réponse se perd
    return "ok";
  };
  const nachsehen = async (schluessel) => (effekte.has(schluessel) ? "da" : "nicht_da");
  return { hand, nachsehen, effekte, halter, aufrufe };
}

/** Un dossier autorisé puis passé en exécution, avec ses opérations (gestes EXISTANTS de l'inventaire des ressources). */
export function dossierBereit({ objekt = "engagement:C", schritte = null, kostenGrenze = 470 } = {}) {
  let d = dossierOeffnen({ mandat: { objekt, verantwortlich: "Projektmanager", ziel: "C annehmen", geschuetzt: ["engagement:A", "engagement:B"], kostenGrenze },
    ausgang: { stichtag: T16, versionen: { wochenplan: "v12", fuhrpark: "v3", unterkunft: "v7" }, quellen: GELESEN } });
  d = varianteHinzufuegen(d, { name: "P1", kosten: { wert: 465, quelle: "Testdaten (Kap. 09)" } });
  d = waehlen(d, { varianteId: d.varianten[0].id, autor: "Geschäftsführung" }).dossier;
  d = uebergang(d, "autorisiert", { zeit: T16 + 12 }).dossier;
  d = uebergang(d, "revalidierung", { zeit: T16 + 19 }).dossier;
  d = uebergang(d, "in_ausfuehrung", { zeit: T16 + 20 }).dossier;
  for (const s of schritte || [
    { schritt: "fahrzeug-c", modul: "fuhrpark", geste: "res-fz-bedarf-zuordnen", art: "umkehrbar", ziel: "fahrzeug:V-R" },
    { schritt: "bett-c", modul: "unterkunft", geste: "aufgabe", art: "zustimmungspflichtig", ziel: "bett:C#2", extern: true },
  ]) d = operationPlanen(d, s).dossier;
  const bett = d.operationen.find((o) => o.schritt === "bett-c");
  if (bett && !schritte) d = operationPlanen(d, { schritt: "nachfassen-c", modul: "unterkunft", geste: "res-uk-nachfassen", art: "umkehrbar", ziel: "bett:C#2", abhaengig: [bett.id] }).dossier;
  return d;
}

export const alleRechte = (d) => Object.fromEntries(d.operationen.map((o) => [o.id, true]));
