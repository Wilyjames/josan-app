// ZWILLING NACH PLANSPIEL 1223 · Z4-ABLAEUFE : le dernier résultat affiché, gardé sur l'appareil pour ouvrir l'écran tout de suite, avec son heure.
//  Sous le préfixe « spiegel: » du miroir de l'app (lib/storage.js) : la déconnexion et le changement de compte l'effacent avec lui (spiegelVergessen).
//  Relu seulement pour le même compte, le même profil et le même jour. Trop gros, disque plein ou démo : rien n'est gardé, l'écran lit comme avant.
import { DEMO, istGlobalDemo } from "../../../lib/storage.js";
const FACH = "spiegel:zn:ablaeufe", FORM = 1, MAX = 300000;
const disk = () => { try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; } };
const wer = (ich, profil) => (ich && ich.kontoId ? `${ich.kontoId}|${profil || ""}` : null);
const aus = () => DEMO || istGlobalDemo();

export function merken({ sicht, ich, profil, heute, am = Date.now() }, speicher = disk()) {
  const w = wer(ich, profil); if (!speicher || !w || aus() || !sicht || !sicht.gelesen) return false;
  try { const t = JSON.stringify({ form: FORM, wer: w, heute, am, sicht }); if (t.length > MAX) { speicher.removeItem(FACH); return false; } speicher.setItem(FACH, t); return true; } catch { return false; }
}
/** → { am, sicht } ou null */
export function gemerkt({ ich, profil, heute }, speicher = disk()) {
  const w = wer(ich, profil); if (!speicher || !w || aus()) return null;
  try { const o = JSON.parse(speicher.getItem(FACH) || "null"); return o && o.form === FORM && o.wer === w && o.heute === heute && o.sicht && Array.isArray(o.sicht.eintraege) ? { am: o.am, sicht: o.sicht } : null; } catch { return null; }
}
