// ============================================================
//  24.12.2026 · T5, lot 6f (MA-TELEFON) — LE BOUTON DE LA CARTE « ERSATZ JETZT ENTSCHEIDEN » AGIT LUI-MÊME : « Hanno Scheinbar einsetzen », puis « Rückgängig ».
// ============================================================
import { fehlerKlartext } from "../../lib/fehlerKlartext.js"; import { verlaufAkteur } from "../../lib/akteurKarte.js"; import { darfPlanen, ENTSCHEIDET } from "../../lib/zwilling/planungNur1225.js";

/** Cette personne peut-elle inscrire un Ersatz ? (ordre du Chef, 25.12. 13:18 : l'Einsatzleitung seule ; clé éteinte : comme avant) */
export const darfEinsetzen = () => { try { return darfPlanen((verlaufAkteur() || {}).drole); } catch { return false; } };

/** Le clic EST le Ja (ordre du Chef, 24.12., 23:08 : « un bouton et ça va ») : chaque Schicht de la carte, par le chemin de l'ordre automatique (ersatzTun : relit le plan, le droit,
 *  la personne). `jetzt: 0` : une personne peut encore remplacer après le début ; seul Wily s'arrête là. Au premier refus, on s'arrête et on le dit. */
export async function eiltEinsetzen(x, { tun = null, darf = darfEinsetzen } = {}) {
  const erg = [], n = x.eilt.length; if (!darf()) return { erg, fehler: ENTSCHEIDET };
  try { const f = tun || (await import("./ersatzTun.js")).ersatzTun; for (const e of x.eilt) erg.push({ ctx: e.ctx, ergebnis: await f(e.ctx, { jetzt: 0 }) }); return { erg, fehler: "" }; }
  catch (e) { const t = e && e.sagbar ? e.message : fehlerKlartext(e); return { erg, fehler: erg.length ? `Nur ${erg.length} von ${n} Schichten sind besetzt. ${t}` : t }; }
}
export async function eiltZuruecknehmen(erg, { zurueck = null } = {}) {
  const rest = [...erg];
  try { const f = zurueck || (await import("./ersatzTun.js")).ersatzZurueck; while (rest.length) { const l = rest[rest.length - 1]; await f(l.ctx, l.ergebnis); rest.pop(); } return { rest, fehler: "" }; }
  catch (e) { return { rest, fehler: fehlerKlartext(e) }; }
}
