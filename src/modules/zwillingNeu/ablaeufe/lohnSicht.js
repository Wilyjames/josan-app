// ZWILLING-LOHN 1223 (Z4) — le mois de paie, lu une fois et gardé cinq minutes pour ce compte (en mémoire seulement : rien de la paie sur l'appareil).
//  Relu dès qu'un magasin de la paie change, ici ou sur un autre appareil ; pendant ce temps le dernier état reste, avec son heure.
import { useCallback, useEffect, useState } from "react";
import { berlinTag } from "../../../lib/dates.js";
import { kontoAktuell } from "../../../lib/storage.js";

const FRISCH_MS = 5 * 60000, GEHOERT = /(^|:)(lohnfreigabe|lohnklaerung|lohnkonditionen|monatsabschluss|lohnexporte|lohn|sonstige_antraege|antraege|conf|conf2|ist|fuelreq|lohnabzug_fuhrpark|zeitbefunde|azkkorrektur|azkeinstellungen)$/;
const wer = (profil) => { let k = ""; try { k = kontoAktuell() || ""; } catch { /* hors de l'app */ } return `${k}|${profil}`; };
let GEMERKT = null, LAEUFT = null;
export const _lohnVergessen = () => { GEMERKT = null; LAEUFT = null; };
export async function lohnMonatLaden(profil) {
  const w = wer(profil);
  if (LAEUFT && LAEUFT.wer === w) return LAEUFT.p;
  const p = (async () => {
    const [{ lohnKetteLesen }, { lohnKette }] = await Promise.all([import("../../lohn/kette1223/lesen.js"), import("../../lohn/kette1223/kette.js")]);
    const heute = berlinTag(new Date()), D = await lohnKetteLesen({ profil, heute });
    return { kette: D.darf ? lohnKette(D, { monat: D.monat, heute, profil }) : null, am: Date.now() };
  })();
  LAEUFT = { wer: w, p };
  try { const r = await p; if (wer(profil) === w) GEMERKT = { wer: w, ...r }; return r; } finally { if (LAEUFT && LAEUFT.p === p) LAEUFT = null; }
}
/** @returns { kette, am, laedt, fehler, neu } ; `bereit` : la liste de l'écran est là, la paie passe après elle */
export function useLohnMonat(profil, { an, bereit, laden = lohnMonatLaden, speicher = typeof window === "undefined" ? null : window.storage } = {}) {
  const [z, setZ] = useState(() => (GEMERKT && GEMERKT.wer === wer(profil) ? { ...GEMERKT, laedt: false } : { kette: null, am: null, laedt: true, fehler: false }));
  const neu = useCallback(async () => { setZ((x) => ({ ...x, laedt: true })); try { const r = await laden(profil); setZ({ ...r, laedt: false, fehler: false }); } catch (e) { console.warn("[lohn-kette]", String((e && e.message) || e).slice(0, 160)); setZ((x) => ({ ...x, laedt: false, fehler: true })); } }, [profil, laden]);
  useEffect(() => {
    if (!an || !bereit) return undefined;
    let t = null; const alt = !(GEMERKT && GEMERKT.wer === wer(profil) && Date.now() - GEMERKT.am < FRISCH_MS);
    if (alt) t = setTimeout(neu, 0);
    const ab = speicher && typeof speicher.subscribe === "function" ? speicher.subscribe((c) => { if (c && c.key && !GEHOERT.test(String(c.key))) return; clearTimeout(t); t = setTimeout(neu, 1500); }) : null;
    return () => { clearTimeout(t); if (typeof ab === "function") ab(); };
  }, [an, bereit, profil, neu, speicher]);
  return { ...z, neu };
}
