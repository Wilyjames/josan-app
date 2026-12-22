// ============================================================
//  PLANSPIEL 1222 · MOTOR — UNE lecture pour toutes les places du morceau (tête, sous la chaîne, fiche, points de la scène).
//  Rien n'est lu avant la première place montée ; tout s'arrête quand la dernière part. Relecture : à la demande, quand un
//  fait arrive (le magasin de l'app sonne déjà : la file seule est remplacée), et une minute après le prochain passage
//  attendu du moteur, onglet visible seulement. Aucune écriture.
// ============================================================
import { motorModell } from "./modell.js";

const schonGelesen = (app) => { try { return (app && app._q) || null; } catch { return null; } };
/** L'état commun des heures (morceau stunde/) ; absent ou tombé : null, dit « nicht gelesen ». */
const stundeVon = (app) => { try { return (app && app.stunde) || null; } catch { return null; } };
export function motorSpeicher({ laden = () => import("./lesen.js"), uhr = Date.now, versteckt = () => typeof document !== "undefined" && document.hidden } = {}) {
  let q = null, modell = null, wer = { profil: "", namen: false, app: null }, zahl = 0, ab = null, uhrwerk = null, lauf = 0, tief = 0, schirme = undefined, werte = null, ziele = null, abStunde = null;
  const hoerer = new Set();
  const rechnen = () => { modell = q ? motorModell({ ...q, innen: schirme ? schirme.innen : null, schichten: schirme ? schirme.schichten : null, schirmeLaden: schirme === undefined, folgen: (wer.app && wer.app.folgen) || null, werte, ziele, stunde: stundeVon(wer.app) }, { jetzt: uhr(), profil: wer.profil, namen: wer.namen }) : null; stellen(); for (const f of [...hoerer]) f(); };
  function stellen() {
    clearTimeout(uhrwerk); uhrwerk = null;
    const n = zahl && modell && modell.lauf.naechster ? modell.lauf.naechster.zeit : null; if (n == null) return;
    const los = () => { uhrwerk = setTimeout(() => { if (versteckt()) los(); else neu(); }, Math.max(60000, n + 60000 - uhr())); };
    los();
  }
  async function lesen(frisch) {
    const meine = ++lauf, s = schonGelesen(wer.app);
    let r; try { const L = await laden(); if (meine === lauf && zahl && !ab) ab = L.motorHoeren((stand) => { if (q) { q = { ...q, stand }; rechnen(); } }); r = await L.motorLesen({ profil: wer.profil, schon: frisch && s ? { karte: s.karte, modelle: s.modelle, dossiers: s.dossiers, autopilotStufen: s.autopilotStufen } : s }); } catch { r = q || {}; }
    if (meine === lauf && zahl) { q = r; rechnen(); if (tief) lesenSchirme(); }
    if (meine === lauf && zahl && !abStunde) { try { const L = await laden(); if (meine === lauf && zahl && !abStunde && L.stundeHoeren) abStunde = L.stundeHoeren(wer.app, () => { if (q && tief) rechnen(); }); } catch { /* sans écoute : relu au prochain passage */ } }
  }
  /** Les écrans : seulement quand une place les montre (l'ouverture de la ville n'attend rien). */
  async function lesenSchirme() {
    const meine = lauf; let r; try { const L = await laden(); r = L.schirmeLesen ? await L.schirmeLesen(wer.app) : { innen: null, schichten: null }; } catch { r = { innen: null, schichten: null }; }
    if (meine === lauf && zahl) { schirme = r; rechnen(); }
    if (meine !== lauf || !zahl || !q) return;
    let w; try { const L = await laden(); w = L.motorWerteLesen ? await L.motorWerteLesen(wer.app, { karte: q.karte, profil: wer.profil, jetzt: uhr() }) : {}; } catch { w = {}; }   // les moteurs sur demande, après les écrans
    if (meine === lauf && zahl) { werte = w; rechnen(); }
    let z; try { const L = await laden(); z = L.zieleLesen ? await L.zieleLesen(wer.app, { profil: wer.profil }) : null; } catch { z = null; }
    if (meine === lauf && zahl && z) { ziele = z; rechnen(); }
  }
  const neu = () => lesen(true);
  return {
    stand: () => modell, neu,
    quellen: () => q,   // K7 : les lectures brutes, pour le bâtiment de l'autopilote (une seule lecture pour les deux)
    abonnieren: (f) => { hoerer.add(f); return () => hoerer.delete(f); },
    /** Une place se monte ; rend l'arrêt. Un autre profil : tout est relu. */
    halten({ profil = "", namen = false, app = null, schirme: mit = false } = {}) {
      const anders = profil !== wer.profil, mehrNamen = !anders && namen && !wer.namen; wer = { profil, namen: namen || (!anders && wer.namen), app: app || wer.app }; zahl += 1; if (mit) tief += 1;
      if (zahl === 1 || anders) { if (anders) { q = null; modell = null; schirme = undefined; werte = null; ziele = null; } lesen(false); } else if (mit && schirme === undefined && q) lesenSchirme(); if (mehrNamen && q) rechnen();
      let da = true;
      return () => { if (!da) return; da = false; zahl -= 1; if (mit) tief -= 1; if (!zahl) { lauf += 1; clearTimeout(uhrwerk); if (ab) ab(); ab = null; if (abStunde) abStunde(); abStunde = null; } };
    },
  };
}
export const MOTOR_SPEICHER = motorSpeicher();
