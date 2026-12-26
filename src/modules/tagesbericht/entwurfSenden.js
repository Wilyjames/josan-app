// ============================================================
//  TAGESBERICHT · les brouillons restés sur l'appareil partent (Z3, 26.12.2026). Le pourquoi : entwurfAblage.js, en bas.
//  Chargé à la demande, seulement quand un brouillon existe.
// ============================================================
import { editorIstOffen, entwurfLesen, entwurfLoeschen, entwurfSchreiben, nachsendenAn, zuSendende } from "./entwurfAblage.js";

const sitzungLesen = async () => { const { supabase } = await import("../../supabase.js"); return supabase; };
const schreiben = async (a) => (await import("./repository.js")).tagesberichtRepository.tagSchreiben(a);
const neuLaden = async () => (await import("./hooks.js")).tagesberichtNeuLaden();
let laeuft = null, wartet = false;

async function einer(k, wert, P) {
  const { senden, version = null, entwurf, beruehrt = [] } = wert;
  // la page peut se fermer avant la réponse : l'éditeur reconnaît alors sa propre écriture (`unklar`, TagEditor)
  entwurfSchreiben(k, { ...wert, unklar: [...(Array.isArray(wert.unklar) ? wert.unklar : []), { entwurf, beruehrt }].slice(-5) });
  let r;
  try { r = await P.schreiben({ datum: senden.datum, tag: senden.tag, version }); } catch { return false; }
  const da = entwurfLesen(k);
  if (!da || da.am !== wert.am) return false;                    // l'éditeur a repris la main entre-temps
  if (!r || r.fehler) {
    if (r && r.code && !r.ohneNetz) { const rest = { ...da }; delete rest.senden; entwurfSchreiben(k, rest); }   // refusé : la saisie reste proposée dans l'éditeur, on n'insiste pas
    return false;
  }
  if (typeof senden.tag.geplant === "string" && r.geplant == null) return false;   // le serveur ne l'a pas gardé : le texte reste ici
  entwurfLoeschen(k);
  return true;
}

/** Envoie ce qui attend pour le compte connecté. Rend le nombre de jours partis. */
export function entwuerfeNachsenden(tueren = {}) {
  if (laeuft) return laeuft;
  const P = { klient: sitzungLesen, schreiben, neuLaden, ...tueren };
  laeuft = (async () => {
    if (!nachsendenAn() || editorIstOffen()) return 0;
    const auth = (await P.klient()).auth;
    const { data } = await auth.getSession();
    const profil = data && data.session && data.session.user && data.session.user.id;
    if (!profil) {                                               // pas encore connecté : à la connexion, une fois
      if (!wartet && typeof auth.onAuthStateChange === "function") { wartet = true; auth.onAuthStateChange((_e, s) => { if (s && s.user && wartet) { wartet = false; setTimeout(() => entwuerfeNachsenden(tueren).catch(() => {}), 3000); } }); }
      return 0;
    }
    let n = 0;
    for (const { k, wert } of zuSendende(profil)) { if (editorIstOffen()) break; if (await einer(k, wert, P)) n += 1; }
    if (n) await P.neuLaden();
    return n;
  })().finally(() => { laeuft = null; });
  return laeuft;
}
