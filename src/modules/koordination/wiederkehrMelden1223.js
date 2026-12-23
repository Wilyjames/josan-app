// ============================================================
//  ANCIENS LOTS (23.12.2026) — LA RÉPÉTITION D'UN FAIT EST ENFIN NOTÉE (GF-21, K23.7).
//  La règle vit depuis le train 41 (faktenVerlauf.js, porte `faktenGesehen`, clé `koordination:befund_wiederkehr`) : un même
//  fait du Morgen-Digest vu trois jours distincts en quatre semaines devient une Aufgabe pour le Teamleiter. Son déclencheur,
//  l'effet du cockpit de feat/qcm-g1 @48a53638f61, n'a jamais été posé (fiche koordination-befund-wiederkehr.md, « Ce qui
//  manque encore ») : la clé était allumée et personne n'appelait la porte.
//  Clé NEUVE `koordination:wiederkehr_melden_1223`, AUS : aucun appel, comme hier. AN : l'écran dit ce qu'il a montré.
//   · une SORTE de problème, pas un objet : la file porte un fait par chantier ou par personne, et sa phrase est nue. Dix LN
//     manquants trois jours de suite auraient posé dix tâches au même titre ; ils en posent une, « LN fehlt » ;
//   · rien avant la première vraie geste (FEHLER 14 : ouvrir l'app n'écrit rien) ;
//   · rien tant que le monde n'est pas lu (`digest.gelesen`) ;
//   · un fait une seule fois par jour et par chargement : pas d'écriture à chaque rendu ; la porte dédouble aussi par jour.
// ============================================================
import { useEffect, useState } from "react";
import { schalterAn } from "../../lib/schalterKarte.js";
import { berlinTag } from "../../lib/dates.js";
import { aufErsteGeste } from "../todo/erinnerungsWaechter.js";
import { regelVon } from "../../lib/entscheidungen.js";
import { befundWiederkehrAn } from "./logic.js";

export const WIEDERKEHR_MELDEN_SCHALTER = "koordination:wiederkehr_melden_1223";
export const wiederkehrMeldenAn = () => { try { return schalterAn(WIEDERKEHR_MELDEN_SCHALTER) === true && befundWiederkehrAn() === true; } catch { return false; } };

/** Le nom de la SORTE de problème, sans objet : la phrase nue de la règle ; pour un fait du serveur (règle inconnue ici), ce qui
 *  précède « · » (« LV-Wächter · Projekt … · Los … »). Vu à l'écran : sa phrase entière aurait accusé UN projet pour les trois
 *  jours de trois projets. Ni l'un ni l'autre : null, le fait n'est pas noté plutôt que mal nommé. */
export function punktName(f) {
  const r = regelVon(f && f.regel);
  if (r && r.text) return r.text;
  const t = String((f && f.text) || "");
  return t.includes(" · ") ? t.split(" · ")[0].trim() || null : null;
}

/** Les faits mesurés de la file, réunis par règle : `{ id, text, ziel }`, dans l'ordre de la file. Un fait médical n'y entre pas. */
export function punkteJeRegel(fakten) {
  const m = new Map();
  for (const f of Array.isArray(fakten) ? fakten : []) {
    const text = f && f.regel && !f.nichtGemessen && !f.medizinisch ? punktName(f) : null;
    if (!text) continue;
    const id = `regel:${f.regel}`;
    if (!m.has(id)) m.set(id, { id, text, ziel: typeof f.ziel === "string" ? f.ziel : null });
  }
  return [...m.values()];
}

const notiert = new Set();   // « jour|problème » déjà dits par ce chargement
/** Banc seulement. */
export const _wiederkehrVergessen = () => notiert.clear();

/** Un tour : dit à la porte les faits mesurés pas encore dits aujourd'hui. Rend le nombre de faits dits.
 *  Un échec les rend : le prochain tour réessaie. Il ne casse jamais l'écran. */
export async function wiederkehrTour({ digest, melden, geste, tag = berlinTag(new Date()) } = {}) {
  if (!wiederkehrMeldenAn() || !geste || typeof melden !== "function" || !digest || digest.gelesen !== true || !tag) return 0;
  const neu = punkteJeRegel(digest.fakten).filter((f) => !notiert.has(`${tag}|${f.id}`));
  if (!neu.length) return 0;
  const ids = neu.map((f) => `${tag}|${f.id}`);
  ids.forEach((x) => notiert.add(x));
  try {
    await melden({ tag, fakten: neu });
    return neu.length;
  } catch (e) {
    ids.forEach((x) => notiert.delete(x));
    console.warn("[koordination] Wiederkehr nicht notiert", e);
    return 0;
  }
}

/** Monté par le Morgen-Digest : `ko` peut manquer (un banc), rien n'est alors dit. */
export function useWiederkehrMelden(ko, digest) {
  const [geste, setGeste] = useState(false);
  useEffect(() => aufErsteGeste(() => setGeste(true)), []);
  const melden = (ko && ko.faktenGesehen) || null;
  const tag = berlinTag(new Date());
  const schluessel = digest && digest.gelesen ? punkteJeRegel(digest.fakten).map((f) => f.id).sort().join(" ") : "";
  useEffect(() => {
    if (schluessel) wiederkehrTour({ digest, melden, geste, tag });
    // `digest` est neuf à chaque rendu : sa clé le résume.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schluessel, geste, tag, melden]);
}
