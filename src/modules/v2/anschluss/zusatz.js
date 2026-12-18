// ============================================================
//  V2 · ANSCHLUSS · zusatz.js (plan 1217, V2-RACCORD LOT 4b, partie 3) — CE QUE L'HÔTE DU PLAN NE TIENT PAS.
//  Fuhrpark, Material, Unterkünfte et Zwilling-Katalog ne sont chargés par aucun hôte du Wochenplan (App.jsx ne les a pas ;
//  chaque module les lit quand SON écran est ouvert). Ils sont lus ici, en LECTURE SEULE, par la porte de lecture que
//  l'hôte INJECTE (`lesen(clé, défaut)` = lib/storage.js `sGet` ; le catalogue : la file déjà tenue par
//  zwillingRegler/stand.js), parce que ces modules tirent la paie par leur graphe : la V2 ne les importe pas (keine-paie).
//  Déclencheur : anschluss/QuellenBand.jsx `zusatzAnstossen` (charge à la demande lib/storage.js et zwillingRegler/stand.js) —
//  décision de la coordination : lecture dédiée côté anschluss, aucune ligne dans les hôtes.
//  Clé concept:v2_echte_daten_1217 AUS : rien n'est lu, rien n'est déposé. Une lecture par 5 minutes au plus.
//  Vertretungsplan (Büro) : non lu — sa source (tagesbericht) passe par woche.js / vertretungQuelle.js (paie) → « nicht gelesen ».
//  Une erreur = la source reste « nicht gelesen », jamais une donnée inventée.
// ============================================================
import { appStandTeilMelden } from "./appStand.js";
import { v2EchteDatenAn } from "./schalter.js";

export const ZUSATZ_SCHLUESSEL = Object.freeze({ fuhrpark: "state:fuhrpark", material: "state:material", unterkunft: "state:unterkunft" });
export const NEU_LESEN_MS = 5 * 60 * 1000;
const objekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);

/** Lit, par la porte injectée, ce qui manque au plan. → { fuhrpark, material, unterkuenfte, katalog } (null = non lu). */
export async function zusatzLesen({ lesen, katalog = null } = {}) {
  const eins = async (k) => { if (typeof lesen !== "function") return null; try { const v = await lesen(k, null); return objekt(v) ? v : null; } catch { return null; } };
  const [fp, mt, uk] = await Promise.all([eins(ZUSATZ_SCHLUESSEL.fuhrpark), eins(ZUSATZ_SCHLUESSEL.material), eins(ZUSATZ_SCHLUESSEL.unterkunft)]);
  let kat = null;
  try { const k = typeof katalog === "function" ? katalog() : null; kat = Array.isArray(k) ? k : null; } catch { kat = null; }
  return {
    fuhrpark: fp && Array.isArray(fp.fahrzeuge) ? { fahrzeuge: fp.fahrzeuge, zuordnungen: Array.isArray(fp.zuordnungen) ? fp.zuordnungen : [] } : null,
    material: mt && Array.isArray(mt.inventar) && Array.isArray(mt.bewegungen) ? { inventar: mt.inventar, bewegungen: mt.bewegungen } : null,
    unterkuenfte: uk && Array.isArray(uk.unterkuenfte) ? uk.unterkuenfte : null,
    katalog: kat,
  };
}

let zuletzt = -Infinity;
let laeuft = null;
/**
 * L'appel de l'hôte : lit (au plus une fois par NEU_LESEN_MS) et dépose dans le relais. Clé AUS → rien (false).
 * Ne lève jamais ; rend la promesse de la lecture (ou false).
 */
export function v2ZusatzMelden(lesen, { katalog = null, an = v2EchteDatenAn, jetzt = () => Date.now() } = {}) {
  try {
    if (!an()) return false;
    const t = jetzt();
    if (laeuft || t - zuletzt < NEU_LESEN_MS) return laeuft || false;
    zuletzt = t;
    laeuft = zusatzLesen({ lesen, katalog })
      .then((teil) => { appStandTeilMelden(teil, { an }); return teil; }, () => null)
      .finally(() => { laeuft = null; });
    return laeuft;
  } catch { return false; }
}
/** Bancs seulement. */
export function _zusatzLeeren() { zuletzt = -Infinity; laeuft = null; }
