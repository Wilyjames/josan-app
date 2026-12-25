// ============================================================
//  REGLER-100 N° 2 (25.12.2026, ZWILLING-SMART-3) — UN DÉLAI, UN SEUIL, UN OBJECTIF CHANGE : CE QUI EN DÉPEND LE SUIT TOUT DE SUITE, ici et sur les autres appareils.
//  CLÉ NEUVE, ÉTEINTE : zwilling:einstellung_sofort_1225 (avec la migration 20261224019300). Fiche : docs/schalter/zwilling-einstellung-sofort-1225.md.
//  Avant : fristenWirken.js garde les Fristen dix minutes, même sur l'appareil qui venait de les changer.
//   · un changement ici (etape7/stand.js, selbst/…) appelle einstellungGeaendert() ; un changement ailleurs arrive par le thème « zwilling_einstellung » (message vide) ;
//   · alors : les Fristen sont relues d'abord, puis chaque abonné est prévenu, une fois. Relecture tombée : les valeurs gardées restent, et l'on réessaie à la prochaine
//     lecture (GELESEN_AM = 0) ; jamais un délai inventé ;
//   · le signal perdu (réseau coupé) : au retour du réseau, on relit une fois. Clé AUS : rien n'est écouté, rien n'est relu.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const EINSTELLUNG_SCHALTER = "zwilling:einstellung_sofort_1225", EINSTELLUNG_THEMA = "zwilling_einstellung";
export const einstellungSofortAn = (lies = schalterAn) => { try { return lies(EINSTELLUNG_SCHALTER) === true; } catch { return false; } };

const HOERER = new Set(); let laeuft = null, nochmal = false;
/** f() après chaque changement, les Fristen déjà relues. → se désabonner */
export function einstellungAbonnieren(f) { HOERER.add(f); return () => { HOERER.delete(f); }; }

/** Les Fristen, les objectifs par profil (gardés cinq minutes, eineSeite/sollZiele.js), les niveaux des Abläufe et les plafonds, tenus en mémoire dès l'ouverture (vernetzung/leser.js) : un niveau baissé ailleurs vaut ici aussi, sans recharger.
 *  Niveaux non lus → null, comme au démarrage : lauf.js les redemande avant d'agir. */
/** Z3, 25.12. (Chef : le régleur « précis ») : les délais de l'entreprise et les valeurs de secours, gardés cinq minutes, sont relus aussi (signal : migration 20261224022200). Lecture tombée : l'ancienne valeur vaut. */
const betriebNeu = async () => {
  const [{ betriebswerteMerken, BETRIEBSWERT_KEYS }, s] = await Promise.all([import("../../../lib/betriebswerte1225.js"), import("../../standardwerte/repository.js")]);
  const app = async () => { const { supabase } = await import("../../../supabase.js"); const { data, error } = await supabase.from("app_config").select("key,value").in("key", BETRIEBSWERT_KEYS); if (!error && Array.isArray(data)) betriebswerteMerken(data); };
  await Promise.all([app().catch(() => { /* l'ancienne valeur reste */ }), s.standardNeuLesen()]);
};
const wertLesen = async () => {
  const [f, z, l] = await Promise.all([import("./fristenWirken.js"), import("../eineSeite/sollZiele.js"), import("../../../lib/vernetzung/leser.js"), import("../../../lib/vernetzung/leserRpc.js")]);
  z.profilSollNeu(); await Promise.all([f.fristenNeuLesen(), betriebNeu(), l.ketteAn() ? l.ablaufStufenLaden() : null, l.schutzReglerAn() ? l.schutzReglerLaden() : null]);
};
/** Un écran ouvert relit sa source après un changement ; lecture tombée : ce qu'il montre reste. `lesen` rend { fehler } ou les données. → se désabonner */
export function einstellungNachlesen(lesen, setzen) {
  let lebt = true; const ab = einstellungAbonnieren(() => { Promise.resolve().then(lesen).then((r) => { if (lebt && r && !r.fehler) setzen(r); }, () => { /* l'ancienne valeur reste */ }); });
  return () => { lebt = false; ab(); };
}
/** Une valeur vient de changer, ici ou ailleurs. Plusieurs appels pendant une relecture : une seule de plus, derrière elle. */
export function einstellungGeaendert({ an = einstellungSofortAn, lesen = wertLesen } = {}) {
  if (!an()) return Promise.resolve(false);
  if (laeuft) { nochmal = true; return laeuft; }
  laeuft = (async () => {
    do {
      nochmal = false;
      try { await lesen(); } catch (e) { console.warn("[einstellung] nicht gelesen", e); }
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
