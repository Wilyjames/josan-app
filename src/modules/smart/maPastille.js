// ============================================================
//  SMART · CH2 (PLAN-SMART-1112, fenêtre M2-F1) — LA PASTILLE DU BOUTON
//  JOSAN DU MITARBEITER. (Concept V5 §2 ; Wortlaut 268.)
//
//  AVANT : la coque du MA passait `zahl={null}` (App.jsx, `<JosanKnopf
//  rolltWeg …>`) : le bouton ne comptait rien, il ramenait à Heute.
//
//  APRÈS (interrupteur `smart.ma_pastille` sur « ein ») : la pastille compte
//  les phrases de SA bande « Josan denkt mit » — exactement celles que
//  `beifahrerMitarbeiterBand` montre (mêmes paramètres que la coque :
//  signer, confirmer, pièce qui expire). Aucun fait neuf, aucun compte refait.
//
//  TROIS ÉTATS. Une source non lue (la file, ses pièces, ses demandes) ne
//  donne pas « 0 » : `gelesen: false`, le bouton se tait sur le chiffre et
//  son titre dit « nicht gelesen » (JosanKnopf). Rien à dire : `zahl: 0`,
//  pas de pastille. Une pièce périmée rend le bouton rouge (`dringend`).
//
//  AUS (par défaut) : `null`, c'est-à-dire le bouton d'aujourd'hui, au bit près.
// ============================================================
import { beifahrerMitarbeiterBand, BEIFAHRER_TEXT } from "../../lib/smart/beifahrerMitarbeiter.js";
import { smartSchalterAn, SMART_SCHALTER } from "./schalter.js";

const NICHT_GELESEN = new Set([
  BEIFAHRER_TEXT.FILE_NICHT_GELESEN,
  BEIFAHRER_TEXT.VORSCHAU_NICHT_GELESEN,
  BEIFAHRER_TEXT.ANTRAEGE_NICHT_GELESEN,
]);

/**
 *  @param p  les mêmes paramètres que la bande du MA : { data, person, welt, vorschau, tab }
 *  @returns `null` (AUS) ou `{ gelesen, zahl, dringend }` pour JosanKnopf.
 */
export function maPastille(p = {}) {
  if (!smartSchalterAn(SMART_SCHALTER.MA_PASTILLE)) return null;
  const band = beifahrerMitarbeiterBand({ ...(p && typeof p === "object" ? p : {}), ohneAntrag: true });
  const saetze = band && Array.isArray(band.saetze) ? band.saetze : [];
  if (saetze.some((s) => NICHT_GELESEN.has(s.text))) return { gelesen: false, zahl: null, dringend: null };
  return {
    gelesen: true,
    zahl: saetze.length,
    dringend: saetze.filter((s) => s.text === BEIFAHRER_TEXT.VORSCHAU_ABGELAUFEN).length,
  };
}
