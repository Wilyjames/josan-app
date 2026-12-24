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
//   · une fois par jour, par chargement et par ÉTAT de la file : pas d'écriture à chaque rendu ; la porte dédouble aussi par jour ;
//   · UNE seule Aufgabe pour toutes les sortes (24.12, ordre COORD4 ; wiederkehrSammel.js) : l'écran dit donc TOUT ce qu'il montre et ce
//     qu'il n'a pas lu, même quand il ne reste rien : c'est ainsi que l'Aufgabe se ferme d'elle-même.
// ============================================================
import { useEffect, useState } from "react";
import { schalterAn } from "../../lib/schalterKarte.js";
import { berlinTag } from "../../lib/dates.js";
import { aufErsteGeste } from "../todo/erinnerungsWaechter.js";
import { regelVon, WIRD_GELESEN } from "../../lib/entscheidungen.js";
import { zustandAn, zustandStand } from "../zwillingZustand/zustand.js";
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

/** Les faits mesurés de la file, réunis par règle : `{ id, text, ziel, anzahl }`, dans l'ordre de la file. Un fait médical n'y entre pas ;
 *  un préavis (« Frist heute: … ») non plus (24.12) : son cas compte déjà, et le nom du premier préavis aurait servi pour tous. */
export function punkteJeRegel(fakten) {
  const m = new Map();
  for (const f of Array.isArray(fakten) ? fakten : []) {
    const text = f && f.regel && f.regel !== "frist_droht" && !f.nichtGemessen && !f.medizinisch ? punktName(f) : null;
    if (!text) continue;
    const id = `regel:${f.regel}`;
    if (!m.has(id)) m.set(id, { id, text, ziel: typeof f.ziel === "string" ? f.ziel : null, anzahl: 0 });
    m.get(id).anzahl += 1;
  }
  return [...m.values()];
}

/** Ce que cet écran n'a PAS lu : `true` tant qu'une source ou la file du serveur manque, sinon les règles « nicht gemessen ».
 *  Une sorte non lue n'est jamais tenue pour réglée. */
export function nichtGelesen(digest, welt, profil) {
  const l = welt && welt[WIRD_GELESEN];
  if (Array.isArray(l) && l.length) return true;
  if (zustandAn()) { const st = zustandStand(); if (!st || !Array.isArray(st.ich) || !st.ich.includes(profil)) return true; }
  return [...new Set([...((digest && digest.stumm) || []), ...((digest && digest.fakten) || []).filter((f) => f && (f.nichtGemessen || !punktName(f)))].filter((f) => f && f.regel).map((f) => `regel:${f.regel}`))].sort();
}

let gesagt = "", laeuft = false;   // « jour|état » déjà dit par ce chargement
/** Banc seulement. */
export const _wiederkehrVergessen = () => { gesagt = ""; laeuft = false; };
const abdruck = (tag, punkte, ungelesen) => `${tag}|${punkte.map((f) => f.id).sort().join(" ")}|${ungelesen === true ? "laedt" : ungelesen.join(" ")}`;

/** Un tour : dit à la porte les sortes vues et ce qui n'est pas lu, une fois par état. Rend le nombre de sortes dites ; `null` = rien dit.
 *  Un échec se réessaie au prochain tour. Il ne casse jamais l'écran. */
export async function wiederkehrTour({ digest, melden, geste, tag = berlinTag(new Date()), ungelesen = nichtGelesen(digest) } = {}) {
  if (!wiederkehrMeldenAn() || !geste || typeof melden !== "function" || !digest || digest.gelesen !== true || !tag || laeuft) return null;
  const punkte = punkteJeRegel(digest.fakten), a = abdruck(tag, punkte, ungelesen);
  if (a === gesagt || (!punkte.length && ungelesen === true)) return null;
  laeuft = true;
  try {
    await melden({ tag, fakten: punkte, ungelesen });
    gesagt = a;
    return punkte.length;
  } catch (e) {
    console.warn("[koordination] Wiederkehr nicht notiert", e);
    return null;
  } finally { laeuft = false; }
}

/** Monté par le Morgen-Digest : `ko` peut manquer (un banc), rien n'est alors dit. */
export function useWiederkehrMelden(ko, digest, welt = null, profil = "") {
  const [geste, setGeste] = useState(false), [runde, setRunde] = useState(0);
  useEffect(() => aufErsteGeste(() => setGeste(true)), []);
  const melden = (ko && ko.faktenGesehen) || null;
  const tag = berlinTag(new Date());
  const ungelesen = digest && digest.gelesen ? nichtGelesen(digest, welt, profil) : true;
  const schluessel = digest && digest.gelesen ? abdruck(tag, punkteJeRegel(digest.fakten), ungelesen) : "";
  useEffect(() => {
    let da = true;   // un état arrivé pendant l'écriture précédente est redit après elle
    if (schluessel) wiederkehrTour({ digest, melden, geste, tag, ungelesen }).then((n) => { if (da && n !== null) setRunde((x) => x + 1); });
    return () => { da = false; };
    // `digest` est neuf à chaque rendu : sa clé le résume.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schluessel, geste, tag, melden, runde]);
}
