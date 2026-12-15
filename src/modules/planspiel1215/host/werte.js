// ============================================================
//  PLANSPIEL 1215 — LES VALEURS RÉELLES DE LA ZWILLING-STEUERUNG, pour la ville (demande de la propriétaire, 15.12. :
//  « tous les réglages faits ici doivent aussi régler la maquette »). Les MÊMES lectures que la Steuerung, avec les
//  mêmes gardes serveur (bureau, clés) ; rien n'est écrit. Une lecture en échec : la clé n'apparaît pas (la ville garde
//  son texte « Stand im Code »), jamais un 0 inventé.
//   · zwilling_soll_lesen               → soll.gesamt, soll.glied.N (en %), soll.bedingung.X (Std.)
//   · zwilling_regler_lesen .fristen    → frist.<art>.<element> (portée « firma » seulement : la valeur du Betrieb)
//   · zwilling_selbststaendigkeit_lesen → selbst.global, selbst.bereich.<bereich>
// ============================================================
import { sollLesen } from "../../zwillingRegler/stundenKetteLaden.js";
import { reglerPorten } from "../../zwillingRegler/etape7/stand.js";
import { selbstPorten } from "../../zwillingRegler/selbst/selbst.js";

const zahl = (x) => (x == null || x === "" || !Number.isFinite(Number(x)) ? null : Number(x));
const prozent = (x) => { const n = zahl(x); return n == null ? null : Math.round(n * 1000) / 10; };

/** Pur : les trois réponses → { clé du Planspiel: valeur }. */
export function werteAus({ soll = null, regler = null, selbst = null } = {}) {
  const w = {};
  if (soll && Array.isArray(soll.soll)) for (const z of soll.soll) {
    if (!z || typeof z.ziel !== "string") continue;
    const v = z.einheit === "anteil" ? prozent(z.wert) : zahl(z.wert);
    if (v == null) continue;
    if (z.ziel === "gesamt") w["soll.gesamt"] = v;
    else if (/^glied:[1-57]$/.test(z.ziel)) w[`soll.glied.${z.ziel.slice(6)}`] = v;   // jamais glied:6 (statut de la Freigabe, proche de la paie)
    else if (/^bedingung:[a-z_]+$/.test(z.ziel)) w[`soll.bedingung.${z.ziel.slice(10)}`] = v;
  }
  if (regler && Array.isArray(regler.fristen)) for (const f of regler.fristen) {
    if (!f || f.aktiv === false || (f.portee && f.portee !== "firma") || !f.art || !f.element) continue;
    const v = zahl(f.wert); if (v != null) w[`frist.${f.art}.${f.element}`] = v;
  }
  if (selbst && !selbst.fehler) {
    const g = zahl(selbst.global); if (g != null) w["selbst.global"] = g;
    if (Array.isArray(selbst.bereiche)) for (const b of selbst.bereiche) { const s = b && zahl(b.stufe); if (b && b.bereich && s != null) w[`selbst.bereich.${b.bereich}`] = s; }
  }
  return w;
}

/** Les trois lectures (en parallèle, chacune peut échouer seule). */
export async function werteLesen({ soll = () => sollLesen(), regler = () => reglerPorten().lesen(), selbst = () => selbstPorten().lesen() } = {}) {
  const sicher = (f) => Promise.resolve().then(f).then((r) => (r && !r.fehler ? r : null), () => null);
  const [s, r, a] = await Promise.all([sicher(soll), sicher(regler), sicher(selbst)]);
  return werteAus({ soll: s, regler: r, selbst: a });
}
