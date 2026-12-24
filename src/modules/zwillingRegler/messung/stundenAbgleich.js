// ============================================================
//  MESURE · ligne 76 (Z1, 13.12.2026) — LES HEURES EN JEU DE CHAQUE FAIT, DÉPOSÉES AU SERVEUR (clé zwilling:messung_alles_1213).
//  Le navigateur mesure déjà, sur le Wochenplan, les heures de chaque fait de la file (conceptReste/effekt.js) ; sous la
//  clé, il les dépose (zwilling_messung_stunden_setzen) : le serveur les garde, les date et les somme
//  (zwilling_messung_im_spiel). Aucun chiffre neuf : la même règle, les mêmes Schichten. Un fait sans heures connues
//  n'est jamais déposé (jamais un zéro inventé). Au plus un dépôt par minute, seulement ce qui a changé.
//  AUS (ou plan non lu) : rien n'est calculé ni envoyé.
// ============================================================
import { useEffect } from "react";
import { messungAn } from "./schalter.js";
import { stundenFuerFakt } from "../conceptReste/effekt.js";
import { faktAlsEintrag } from "../../zwillingZustand/zustand.js"; import { nichtAllesGeladen, QUELLE } from "../../../lib/planUngelesen.js";

export const ABGLEICH_MS = 60 * 1000;
export const ABGLEICH_MAX = 200;
let GESENDET = new Map();   // id → h déjà déposé
let ZULETZT = 0;
let LAEUFT = false;

/** Les mesures à déposer : [{ id, h, schichten }] — seulement les faits aux heures connues, et ce qui a changé. */
export function stundenMessungen(fakten, schichten, { heute = "", schon = new Map() } = {}) {
  if (!Array.isArray(fakten) || !Array.isArray(schichten)) return [];
  const out = [];
  for (const f of fakten) {
    if (!f || !f.id) continue;
    const im = stundenFuerFakt(faktAlsEintrag(f, new Set()), schichten, { heute });
    if (!im || !Number.isFinite(im.h)) continue;
    if (schon.get(String(f.id)) === im.h) continue;
    out.push({ id: String(f.id), h: im.h, ...(im.schichten != null ? { schichten: im.schichten } : {}) });
    if (out.length >= ABGLEICH_MAX) break;
  }
  return out;
}

/** Un dépôt (au plus un par minute). → { gespeichert } | { fehler, code } | null (rien à faire). */
export async function stundenAbgleichen(fakten, schichten, { heute = "", porten, jetzt = Date.now() } = {}) {
  if (!messungAn() || LAEUFT || jetzt - ZULETZT < ABGLEICH_MS || nichtAllesGeladen(QUELLE.plan)) return null;   // A4 24.12 : un plan lu à moitié donne de fausses heures ; elles partent au prochain calcul
  const mess = stundenMessungen(fakten, schichten, { heute, schon: GESENDET });
  if (!mess.length) return null;
  LAEUFT = true; ZULETZT = jetzt;
  try {
    const p = porten || (await import("./laden.js")).messungPorten();
    const r = await p.stundenSetzen(mess);
    if (r && !r.fehler) for (const m of mess) GESENDET.set(m.id, m.h);
    return r;
  } finally { LAEUFT = false; }
}

/** Pour les bancs. */
export function _abgleichZuruecksetzen() { GESENDET = new Map(); ZULETZT = 0; LAEUFT = false; }

/** Le crochet : posé à côté de la bande (même plan, même file, aucune lecture de plus). */
export function useStundenAbgleich(an, plan, stand, heute) {
  const schichten = plan && Array.isArray(plan.schichten) ? plan.schichten : null;
  const fakten = stand && Array.isArray(stand.fakten) ? stand.fakten : null;
  useEffect(() => {
    if (!an || !schichten || !fakten || !messungAn()) return;
    stundenAbgleichen(fakten, schichten, { heute }).catch(() => { /* la mesure locale reste, comme hier */ });
  }, [an, schichten, fakten, heute]);
}
