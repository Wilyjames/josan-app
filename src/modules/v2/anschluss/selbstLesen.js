// ============================================================
//  V2 · ANSCHLUSS · selbstLesen.js — clé fix:v2_selbst_lesen_1219 (livrée AUS). Fiche : docs/schalter/fix-v2-selbst-lesen-1219.md.
//  Constat (prod a40fa78ada, Administrateur, mobile) : sans Wochenplan ouvert, « Mein digitaler Zwilling » et la Lage
//  disaient toutes les sources « nicht gelesen · Stand nicht gemessen » — la V2 ne lisait QUE ce que le relais du plan
//  avait déposé (appStand.js). AN : la V2 lit ELLE-MÊME, en LECTURE SEULE, par la porte storage EXISTANTE injectée
//  (`lesen(clé, défaut)` = lib/storage.js `sGet`, passée par zusatz.js `v2ZusatzMelden` — la porte que l'app remplit déjà), les sources que l'app range en app_state sans passer par la paie :
//    Stammdaten (app:stammdaten), Verfügbarkeit (state:verf), Abwesenheiten (state:antraege), Qualifikationen (state:qualis) ;
//  et déclenche la lecture des parts déjà connues (zusatz.js : Fuhrpark, Material, Unterkünfte, Verwaltung → MA-Dokumente,
//  Schulungen ; Katalog). Dépôt : appStand.js `appStandSelbstMelden` — JAMAIS dans le plan (`appStand()` reste null).
//  Restent « nicht gelesen », avec leur raison (NICHT_SELBST) : le Wochenplan (lu seulement par la planification de l'app,
//  qui passe par lib/woche.js) et le Vertretungsplan (tagesbericht → woche.js / vertretungQuelle.js).
//  Paie : aucune clé de paie n'est demandée (refus par le nom, `paieSchluessel`) ; des Stammdaten, tout champ au nom de paie
//  est retiré à la lecture (`sdOhnePaie`) — les taux de l'app sont dans une autre clé, jamais lue ici.
//  Aucune écriture, aucune notification. Clé AUS (ou concept:v2_echte_daten_1217 AUS) : rien n'est lu, rien n'est déposé.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { appStand, appStandSelbstMelden } from "./appStand.js";
import { v2EchteDatenAn } from "./schalter.js";

export const V2_SELBST_LESEN = "fix:v2_selbst_lesen_1219";
export const v2SelbstLesenAn = () => { try { return schalterAn(V2_SELBST_LESEN) === true; } catch { return false; } };
/** Les deux clés : la lecture autonome n'a de sens que sur les données réelles. */
export const selbstAn = () => v2EchteDatenAn() && v2SelbstLesenAn();

export const SELBST_SCHLUESSEL = Object.freeze({ sd: "app:stammdaten", verf: "state:verf", antraege: "state:antraege", qualis: "state:qualis" });
export const NICHT_SELBST = Object.freeze([
  Object.freeze({ quelle: "Wochenplan", grund: "Nur über die Wochenplanung der App lesbar: bitte die Woche öffnen." }),
  Object.freeze({ quelle: "Vertretungsplan", grund: "Nur über den Tagesbericht der App lesbar." }),
]);
export const NEU_LESEN_MS = 5 * 60 * 1000;

const PAIE = /lohn|gehalt|stundensatz|verg(ue|ü)tung|zuschl(a|ae|ä)g|entgelt|tarif|abrechnung|iban|bank|konto|pf(ae|ä)ndung|steuer|sozialvers/i;
/** Une clé de stockage au nom de paie : jamais demandée. */
export const paieSchluessel = (k) => PAIE.test(String(k == null ? "" : k));
const objekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const ohnePaie = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !PAIE.test(k)));

/** Les Stammdaten sans aucun champ au nom de paie (premier niveau et chaque Mitarbeiter). Illisibles → null. */
export function sdOhnePaie(sd) {
  if (!objekt(sd) || !Array.isArray(sd.mitarbeiter)) return null;
  const o = ohnePaie(sd);
  o.mitarbeiter = sd.mitarbeiter.map((m) => (objekt(m) ? ohnePaie(m) : m));
  return o;
}

/** Lit par la porte injectée. → { sd, verf, antraege, qualis } (null = non lu). Ne lève jamais, n'écrit rien. */
export async function selbstLesen({ lesen } = {}) {
  const eins = async (k) => {
    if (typeof lesen !== "function" || paieSchluessel(k)) return null;
    try { return await lesen(k, null); } catch { return null; }
  };
  const [sd, verf, antraege, qualis] = await Promise.all([eins(SELBST_SCHLUESSEL.sd), eins(SELBST_SCHLUESSEL.verf), eins(SELBST_SCHLUESSEL.antraege), eins(SELBST_SCHLUESSEL.qualis)]);
  return { sd: sdOhnePaie(sd), verf: objekt(verf) ? verf : null, antraege: Array.isArray(antraege) ? antraege : null, qualis: Array.isArray(qualis) ? qualis : null };
}

let zuletzt = -Infinity;
let laeuft = null;
/** Lit (au plus une fois par NEU_LESEN_MS, sauf `sofort`) et dépose. Clé AUS → false, rien lu. Ne lève jamais. */
export function selbstMelden(lesen, { an = selbstAn, jetzt = () => Date.now(), sofort = false } = {}) {
  try {
    if (!an() || appStand()) return false;   // plan déposé : il fait foi, rien à lire ici
    const t = jetzt();
    if (laeuft || (!sofort && t - zuletzt < NEU_LESEN_MS)) return laeuft || false;
    zuletzt = t;
    laeuft = selbstLesen({ lesen })
      .then((s) => { appStandSelbstMelden(s, { an }); return s; }, () => null)
      .finally(() => { laeuft = null; });
    return laeuft;
  } catch { return false; }
}
/** Bancs seulement. */
export function _selbstLeeren() { zuletzt = -Infinity; laeuft = null; }
