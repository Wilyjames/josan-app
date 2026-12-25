// ============================================================
//  REGLER-100 N° 2 (25.12.2026, ZWILLING-SMART-3) — UN DÉLAI, UN SEUIL, UN OBJECTIF CHANGE : CE QUI EN DÉPEND LE SUIT TOUT DE SUITE, ici et sur les autres appareils.
//  CLÉ NEUVE, ÉTEINTE : zwilling:einstellung_sofort_1225 (avec la migration 20261224018300). Fiche : docs/schalter/zwilling-einstellung-sofort-1225.md.
//  Avant : fristenWirken.js garde les Fristen dix minutes, même sur l'appareil qui venait de les changer.
//   · un changement ici (etape7/stand.js, selbst/…) appelle einstellungGeaendert() ; un changement ailleurs arrive par le thème « zwilling_einstellung » (message vide) ;
//   · alors : les Fristen sont relues d'abord, puis chaque abonné est prévenu, une fois. Relecture tombée : les valeurs gardées restent, et l'on réessaie à la prochaine
//     lecture (fristenVeraltet) ; jamais un délai inventé ;
//   · le signal perdu (réseau coupé) : au retour du réseau, on relit une fois. Clé AUS : rien n'est écouté, rien n'est relu.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const EINSTELLUNG_SCHALTER = "zwilling:einstellung_sofort_1225", EINSTELLUNG_THEMA = "zwilling_einstellung";
export const einstellungSofortAn = (lies = schalterAn) => { try { return lies(EINSTELLUNG_SCHALTER) === true; } catch { return false; } };

const HOERER = new Set(); let laeuft = null, nochmal = false;
/** f() après chaque changement, les Fristen déjà relues. → se désabonner */
export function einstellungAbonnieren(f) { HOERER.add(f); return () => { HOERER.delete(f); }; }

const fristenLesen = async () => { const m = await import("./fristenWirken.js"); m.fristenVeraltet(); await m.fristenGelesen(); };
/** Une valeur vient de changer, ici ou ailleurs. Plusieurs appels pendant une relecture : une seule de plus, derrière elle. */
export function einstellungGeaendert({ an = einstellungSofortAn, lesen = fristenLesen } = {}) {
  if (!an()) return Promise.resolve(false);
  if (laeuft) { nochmal = true; return laeuft; }
  laeuft = (async () => {
    do {
      nochmal = false;
      try { await lesen(); } catch (e) { console.warn("[einstellung] Fristen nicht gelesen", e); }
      for (const f of [...HOERER]) { try { f(); } catch (e) { console.warn("[einstellung]", e); } }
    } while (nochmal);
    return true;
  })().finally(() => { laeuft = null; });
  return laeuft;
}
/** L'écoute de la coque (zwillingZustand/laden.js). → arrêter */
export function einstellungHoeren({ an = einstellungSofortAn, abonnieren = null, neu = einstellungGeaendert } = {}) {
  if (!an()) return () => {};
  let aus = false, weg = () => {}; const ruf = () => { if (!aus) neu(); }, los = (abo) => { if (!aus) weg = abo(EINSTELLUNG_THEMA, [[EINSTELLUNG_THEMA]], { beiNachricht: ruf }) || (() => {}); };
  if (abonnieren) los(abonnieren); else import("../../../data/broadcast.js").then((m) => los(m.subscribeBroadcast)).catch(() => { /* les dix minutes restent le filet */ });
  if (typeof window !== "undefined") window.addEventListener("online", ruf);
  return () => { aus = true; if (typeof window !== "undefined") window.removeEventListener("online", ruf); try { weg(); } catch { /* rien */ } };
}
