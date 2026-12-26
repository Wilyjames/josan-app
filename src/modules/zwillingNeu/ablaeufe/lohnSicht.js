// ZWILLING-LOHN 1223 (Z4) — le mois de paie, lu une fois et gardé cinq minutes pour ce compte (en mémoire seulement : rien de la paie sur l'appareil).
//  Relu dès qu'un magasin de la paie change, ici ou sur un autre appareil ; pendant ce temps le dernier état reste, avec son heure.
import { aufTabellen } from "../../../data/tabellenKlingel1226.js"; import { useCallback, useEffect, useState } from "react";
import { berlinTag } from "../../../lib/dates.js";
import { aufSchreiben, kontoAktuell } from "../../../lib/storage.js";
import { medizinAbonnieren } from "../../verwaltung/medizinUrteil.js";

const FRISCH_MS = 5 * 60000, LUECKE_MS = 20000, GEHOERT = /(^|:)(lohnfreigabe|lohnklaerung|lohnkonditionen|lohnkonfig|lohnsaetze|lohnsonderfall|monatsabschluss|lohnexporte|lohn|sonstige_antraege|antraege|verwaltung|stammdaten|conf|conf2|ist|anwesen|durchfuehrung|nachweis|ln|fuelreq|fuhrpark|lohnabzug_fuhrpark|zeitbefunde|azkkorrektur|azkeinstellungen)$|^plan:week:/;
const wer = (profil) => { let k = ""; try { k = kontoAktuell() || ""; } catch { /* hors de l'app */ } return `${k}|${profil}`; };
let GEMERKT = null, LAEUFT = null;
/** Une lecture où il manquait quelque chose (serveur en panne) ne se garde pas cinq minutes : on relit bientôt, tout seul (C4-ABNAHME-3 : « nicht gelesen » restait après le retour du serveur). */
export const mitLuecke = (g) => !!(g && g.D && g.D.darf !== false && ((g.kette && g.kette.nichtGelesen && g.kette.nichtGelesen.length) || g.D.planFehlt || g.D.planFrueher));
const nochFrisch = (g, profil) => !!g && g.wer === wer(profil) && !g.alt && Date.now() - g.am < (mitLuecke(g) ? LUECKE_MS : FRISCH_MS);
/** Un magasin de la paie a changé : ce qui est gardé est vieux, même si aucun écran ne le montre (la personne libère dans « Lohn », puis revient). */
const HOERER = new Set(); let hoert = false;
export function lohnGeaendert(c) {
  const k = c && typeof c === "object" ? c.key : c; if (k && !GEHOERT.test(String(k))) return false;
  if (GEMERKT) GEMERKT.alt = true;
  if (LAEUFT) LAEUFT.alt = true;   // changé pendant la lecture : son résultat est déjà vieux
  for (const f of HOERER) f(); return true;
}
/** Une fois : les écritures de cet appareil (aufSchreiben) et celles des autres (subscribe). */
function hoeren() {
  if (hoert) return; hoert = true;
  aufSchreiben(lohnGeaendert);
  // la réponse du serveur sur les documents médicaux arrive après le jugement : qui était « nicht geprüft » se rejuge
  medizinAbonnieren(() => { const D = GEMERKT && GEMERKT.D; if (D && D.ungeprueft && D.ungeprueft.size) lohnGeaendert(); });
  const sp = typeof window === "undefined" ? null : window.storage; if (sp && typeof sp.subscribe === "function") sp.subscribe(lohnGeaendert);
  aufTabellen(/^lohn_|^material_lohnabzuege$/, () => { lohnGeaendert(); });   // bezahlt, freigegeben, abgezogen : eigene Tabellen (echtzeit:tabellen_1226)
}
export const _lohnVergessen = () => { GEMERKT = null; LAEUFT = null; HOERER.clear(); };
export async function lohnMonatLaden(profil) {
  const w = wer(profil);
  hoeren();
  if (LAEUFT && LAEUFT.wer === w && !LAEUFT.alt) return LAEUFT.p;
  const p = (async () => {
    const [{ lohnKetteLesen }, { lohnKette }] = await Promise.all([import("../../lohn/kette1223/lesen.js"), import("../../lohn/kette1223/kette.js")]);
    const heute = berlinTag(new Date()), D = await lohnKetteLesen({ profil, heute });
    return { D, kette: D.darf ? lohnKette(D, { monat: D.monat, heute, profil }) : null, am: Date.now() };
  })();
  const lauf = LAEUFT = { wer: w, p, alt: false };
  try { const r = await p; if (wer(profil) === w && (LAEUFT === lauf || !LAEUFT)) GEMERKT = { wer: w, ...r, alt: lauf.alt }; return r; } finally { if (LAEUFT === lauf) LAEUFT = null; }
}
/** Un autre bloc de la même page veut savoir quand relire ; rend le désabonnement. */
export function lohnHoeren(f) { hoeren(); HOERER.add(f); return () => HOERER.delete(f); }
/** Pour un autre bloc de la même page (les Entscheidungen de Z3) : la même lecture, { D, kette, am } ; une seule fois calculée. */
export function lohnMonatGeteilt(profil) {
  const g = nochFrisch(GEMERKT, profil) ? GEMERKT : null;
  return g ? Promise.resolve(g) : lohnMonatLaden(profil);
}
/** @returns { kette, am, laedt, fehler, neu } ; `bereit` : la liste de l'écran est là, la paie passe après elle */
export function useLohnMonat(profil, { an, bereit, laden = lohnMonatLaden } = {}) {
  const [z, setZ] = useState(() => (GEMERKT && GEMERKT.wer === wer(profil) ? { ...GEMERKT, laedt: false } : { kette: null, am: null, laedt: true, fehler: false }));
  const neu = useCallback(async () => { setZ((x) => ({ ...x, laedt: true })); try { const r = await laden(profil); setZ({ ...r, laedt: false, fehler: false }); } catch (e) { console.warn("[lohn-kette]", String((e && e.message) || e).slice(0, 160)); setZ((x) => ({ ...x, laedt: false, fehler: true })); } }, [profil, laden]);
  useEffect(() => {
    if (!an || !bereit) return undefined;
    let t = null;
    if (!nochFrisch(GEMERKT, profil)) t = setTimeout(neu, 0);
    const auf = () => { clearTimeout(t); t = setTimeout(neu, 1500); };   // plusieurs écritures de suite : une seule lecture
    HOERER.add(auf);
    return () => { clearTimeout(t); HOERER.delete(auf); };
  }, [an, bereit, profil, neu]);
  // un trou, ou une lecture tombée : encore une fois dans vingt secondes, tant que l'écran est ouvert et visible
  const luecke = !!an && !!bereit && !z.laedt && (z.fehler || mitLuecke(z));
  useEffect(() => { if (!luecke) return undefined; const t = setInterval(() => { if (typeof document === "undefined" || !document.hidden) neu(); }, LUECKE_MS); return () => clearInterval(t); }, [luecke, neu]);
  return { ...z, neu };
}
