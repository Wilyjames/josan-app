// Z0 (24.12.2026, COORD : « Wily ouvre l'écran des niveaux à la bonne ligne ») — l'endroit demandé dans la Zwilling-Steuerung.
// Le saut de l'app (App.jsx, zumAnker) n'essaie qu'une fois, avant que la page soit lue : l'ancre demandée est gardée (hotfixEntlasten1215.js) et reprise ici.
// Ouvre seulement ce qui cache la ligne ; ne règle rien.
import { falteAnmelden, ankerErwartet } from "../../../lib/hotfixEntlasten1215.js";
export const STELLE = Object.freeze({ zuletzt: "zst.zuletzt", bereich: (id) => `zst.bereich.${id}` }), VOR = "zst.";
const finde = (a, doc) => { try { return doc.querySelector(`[data-anker="${String(a).replace(/[^\w.-]/g, "")}"]`); } catch { return null; } };
/** Les blocs fermés autour s'ouvrent, la ligne du Bereich se déplie. Rend l'élément, ou null s'il n'est pas (ou pas encore) là. */
export function stelleOeffnen(a, doc = globalThis.document) {
  const e = doc ? finde(a, doc) : null; if (!e) return null;
  for (let d = e.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;
  const z = e.querySelector('button[data-bereich][aria-expanded="false"]'); if (z) z.click();
  return e;
}
/** Déjà à l'écran : le saut de l'app ouvre d'abord. Rend le désinscrit. */
export const stelleAnmelden = () => falteAnmelden({ enthaelt: (a) => String(a).startsWith(VOR) && !!finde(a, globalThis.document), oeffnen: (a) => { stelleOeffnen(a); } });
/** La page vient d'être lue : l'endroit demandé il y a moins d'une minute vient sous les yeux, une fois. */
export function stelleHolen(doc = globalThis.document) {
  const a = ankerErwartet(VOR); if (!a) return () => {};
  if (!stelleOeffnen(a, doc)) return () => {};
  const hin = () => { const e = finde(a, doc); if (e) (e.querySelector("button[data-bereich]") || e).scrollIntoView({ block: "center", behavior: "instant" }); }, t = [60, 600].map((ms) => setTimeout(hin, ms));   // zweimal : was darunter und darüber noch lädt, verschiebt die Zeile
  return () => t.forEach(clearTimeout);
}
