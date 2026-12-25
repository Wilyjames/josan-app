// ============================================================
//  V2 · ANSCHLUSS · zusatz.js (plan 1217, V2-RACCORD LOT 4b, partie 3) — CE QUE L'HÔTE DU PLAN NE TIENT PAS.
//  Fuhrpark, Material, Unterkünfte et Zwilling-Katalog ne sont chargés par aucun hôte du Wochenplan (App.jsx ne les a pas ;
//  chaque module les lit quand SON écran est ouvert). Ils sont lus ici, en LECTURE SEULE, par la porte de lecture que
//  l'hôte INJECTE (`lesen(clé, défaut)` = lib/storage.js `sGet` ; le catalogue : la file déjà tenue par
//  zwillingRegler/stand.js), parce que ces modules tirent la paie par leur graphe : la V2 ne les importe pas (keine-paie).
//  Déclencheur : anschluss/QuellenBand.jsx `zusatzAnstossen` (charge à la demande lib/storage.js et zwillingRegler/stand.js) —
//  décision de la coordination : lecture dédiée côté anschluss, aucune ligne dans les hôtes.
//  Clé concept:v2_echte_daten_1217 AUS : rien n'est lu, rien n'est déposé. Une lecture par 5 minutes au plus.
//  LOT 4c : state:verwaltung (dokumentTypen, schulungen ; maDokumente si les pièces médicales sont visibles au profil).
//  Vertretungsplan (Büro) : non lu — sa source (tagesbericht) passe par woche.js / vertretungQuelle.js (paie) → « nicht gelesen ».
//  Une erreur = la source reste « nicht gelesen », jamais une donnée inventée.
// ============================================================
import { appStandTeilMelden } from "./appStand.js"; import { stornoLeserSetzen } from "../propagation/unterkunftStorno1220.js";   /* concept:v2_unterkunft_storno_1220 (AUS : rien gardé) */ import { selbstMelden } from "./selbstLesen.js";   /* fix:v2_selbst_lesen_1219 (AUS : rien lu) */ import { fahrerEchtAn } from "./fahrerEchtSchalter1219.js"; import { fuehrerscheineSicht } from "../../../lib/befaehigungen.js";   // I160e R09 (fix:v2_fahrer_echt_1219 ; AUS : rien lu de plus)
import { v2EchteDatenAn } from "./schalter.js"; import { lesungMelden } from "./lesung.js";   // K-R3 C3 : heure de la lecture réussie (concept:v2_quellen_lesung_1219 AUS : rien)
import { schalterAn as fgSchalterAn } from "../../../lib/schalterKarte.js";   // I167c R58 : concept:v2_fg_echt_1219 (AUS) — lue ici sans importer ansicht/
import { stammQualitaetAn } from "../stammqualitaet/schalter.js";   // RACCORD C1 n° 27 = C2-BESOINS 16 : Führerscheine pour « Vom Büro zu erfassen » (concept:v2_stammqualitaet_1219 AUS : rien)
const fgEchtAn = () => { try { return fgSchalterAn("concept:v2_fg_echt_1219") === true; } catch { return false; } };
export const FG_VORSCHLAG_SCHLUESSEL = "state:fahrgemeinschaft_vorschlaege";   // = fahrgemeinschaft/repository.js:589 (cité, non importé)

export const ZUSATZ_SCHLUESSEL = Object.freeze({ fuhrpark: "state:fuhrpark", material: "state:material", unterkunft: "state:unterkunft", verwaltung: "state:verwaltung" });
export const NEU_LESEN_MS = 5 * 60 * 1000;
const objekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);

/** Lit, par la porte injectée, ce qui manque au plan. → { fuhrpark, material, unterkuenfte, katalog } (null = non lu). */
/**
 * LOT 4c : state:verwaltung → dokumentTypen, schulungen, et le dossier `maDokumente` SEULEMENT si l'hôte dit que les pièces
 * médicales sont visibles pour ce profil (`dossierSichtbar`) ; sinon l'ancien juge demanderait au serveur → ici « nicht gelesen ».
 */
export async function zusatzLesen({ lesen, katalog = null, dossierSichtbar = () => false, fuehrerscheineMit = stammQualitaetAn } = {}) {
  const eins = async (k) => { if (typeof lesen !== "function") return null; try { const v = await lesen(k, null); return objekt(v) ? v : null; } catch { return null; } };
  const [fp, mt, uk, vw] = await Promise.all([eins(ZUSATZ_SCHLUESSEL.fuhrpark), eins(ZUSATZ_SCHLUESSEL.material), eins(ZUSATZ_SCHLUESSEL.unterkunft), eins(ZUSATZ_SCHLUESSEL.verwaltung)]);
  const fg = fgEchtAn() ? await eins(FG_VORSCHLAG_SCHLUESSEL) : null;   // I167c R58 : AUS → aucune lecture de plus
  let sichtbar = false;
  try { sichtbar = dossierSichtbar() === true; } catch { sichtbar = false; }
  let kat = null;
  try { const k = typeof katalog === "function" ? katalog() : null; kat = Array.isArray(k) ? k : null; } catch { kat = null; }
  return {
    fuhrpark: fp && Array.isArray(fp.fahrzeuge) ? { fahrzeuge: fp.fahrzeuge, zuordnungen: Array.isArray(fp.zuordnungen) ? fp.zuordnungen : [], ...(fuehrerscheineMit() === true && objekt(fp.fuehrerscheine) ? { fuehrerscheine: fp.fuehrerscheine } : {}) } : null,
    material: mt && Array.isArray(mt.inventar) && Array.isArray(mt.bewegungen) ? { inventar: mt.inventar, bewegungen: mt.bewegungen } : null,
    unterkuenfte: uk && Array.isArray(uk.unterkuenfte) ? uk.unterkuenfte : null,
    katalog: kat,
    dokumentTypen: vw && Array.isArray(vw.dokumentTypen) ? vw.dokumentTypen : null,
    maDokumente: vw && Array.isArray(vw.maDokumente) && sichtbar ? vw.maDokumente : null, ...(vw && vw.maFunktionen && typeof vw.maFunktionen === "object" ? { maFunktionen: vw.maFunktionen } : {}),   // 25.12. (JUMEAU-1) : la Zuordnung de la Verwaltung, pour simkern/ohneFunktion1225.js
    schulungen: vw && Array.isArray(vw.schulungen) ? vw.schulungen : null,
    ...(fgEchtAn() ? { fgVorschlaege: fg && Array.isArray(fg.vorschlaege) ? { vorschlaege: fg.vorschlaege, staende: objekt(fg.staende) ? fg.staende : {}, stand: fg.stand ?? null } : null } : {}),   // I167c R58 : AUS → champ absent
    ...(fahrerEchtAn() && fp ? { fuehrerscheine: fuehrerscheineSicht(fp.fuehrerscheine, vw) } : {}),   // I160e R09 : la carte du Fuhrpark (permis au lieu, sinon l'ancienne fiche) ; AUS : rien
  };
}

let zuletzt = -Infinity;
let laeuft = null;
/** R3 : le dernier essai de lecture (ms epoch), pour « letzter Versuch hh:mm ». */
export const zusatzZuletzt = () => (Number.isFinite(zuletzt) ? zuletzt : null);
/**
 * L'appel de l'hôte : lit (au plus une fois par NEU_LESEN_MS) et dépose dans le relais. Clé AUS → rien (false).
 * Ne lève jamais ; rend la promesse de la lecture (ou false).
 */
export function v2ZusatzMelden(lesen, { katalog = null, dossierSichtbar = () => false, an = v2EchteDatenAn, jetzt = () => Date.now(), sofort = false } = {}) {
  try {
    if (!an()) return false; selbstMelden(lesen, { sofort }); stornoLeserSetzen(lesen);   // fix:v2_selbst_lesen_1219 : sans plan, la même porte lit aussi Stammdaten, Verfügbarkeit, Abwesenheiten, Qualifikationen (AUS : false, rien lu)
    const t = jetzt();
    if (laeuft || (!sofort && t - zuletzt < NEU_LESEN_MS)) return laeuft || false;   // R3 : « neu lesen » (sofort) passe la limite des 5 min
    zuletzt = t;
    laeuft = zusatzLesen({ lesen, katalog, dossierSichtbar })
      .then((teil) => { appStandTeilMelden(teil, { an }); lesungMelden(teil); return teil; }, () => { lesungMelden(null); return null; })
      .finally(() => { laeuft = null; });
    return laeuft;
  } catch { return false; }
}
/** Bancs seulement. */
export function _zusatzLeeren() { zuletzt = -Infinity; laeuft = null; }
