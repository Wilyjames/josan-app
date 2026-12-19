// ============================================================
//  V2-TERRAIN · A25 (19.12.2026) — LA KENNUNG À LA PLACE DU NOM sur la carte Leitung.
//  Le moteur du personnel nomme une personne par `anzeige || id` (v2/personal/motor.js) et le lecteur pose
//  `anzeige = kuerzel || personSchluessel(id, name)` (personenLesen.js) : sans Kürzel, la raison d'un verdict porte l'id
//  interne (« Team besetzbar, aber noch zu bestätigen: <Kennung> »). Ici, chaque Kennung d'une raison passe par la RÈGLE
//  DES NOMS du Planspiel (namenRegel, lesen/innen/_innen.js — une seule règle, la même que fil.js) :
//    · profil du bureau → le vrai nom ;
//    · Mitarbeiter → « Du » pour lui-même (selbst), aucun autre nom ;
//    · sinon, ou nom inconnu → « eine Person ». Jamais l'id.
//  Clé fix:v2_leitung_kennung_1219 (AUS = la carte d'hier, à l'octet : le crochet ne lit rien, ne charge rien, rend null).
//  La règle vit avec le catalogue du Planspiel (≈ 2 Mo) : chargée PAR import() seulement clé AN ; avant qu'elle soit là,
//  une Kennung devient « eine Person » (jamais l'id). Aucun lookbehind (iOS 15) : les bords d'une Kennung, à la main.
// ============================================================
import { useEffect, useState, useSyncExternalStore } from "react";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { personSchluessel } from "../../personal/lesen/planLesen.js";
import { appStand, appStandAbonnieren } from "../../anschluss/appStand.js";   // le magasin lui-même (QuellenBand.jsx tire la paie : jamais d'ici)
import { useLeser } from "../../anschluss/leserHook.js";

export const KENNUNG_SCHALTER = "fix:v2_leitung_kennung_1219";
export const EINE_PERSON = "eine Person";
export function kennungAn(an = schalterAn) {
  try { return an(KENNUNG_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v).trim());
const WORT = /[\p{L}\p{N}_]/u;

/** Les Kennungen connues des Stammdaten → l'id du Mitarbeiter : l'id, la clé « name:… », le Kürzel. */
export function kennungTafel(mitarbeiter) {
  const t = new Map();
  for (const m of Array.isArray(mitarbeiter) ? mitarbeiter : []) {
    if (!m || typeof m !== "object") continue;
    const id = txt(m.id);
    if (!id) continue;
    for (const k of [id, personSchluessel(null, m.name), personSchluessel(m.id, m.name), txt(m.kuerzel)]) if (k && k !== "name:" && !t.has(k)) t.set(k, id);
  }
  return t;
}

/** Remplace dans `text` chaque Kennung connue (mot entier) par ce que `profil` peut lire. */
export function kennungErsetzen(text, { tafel, wort }) {
  let s = String(text == null ? "" : text);
  if (!s || !tafel || !tafel.size) return s;
  const keys = [...tafel.keys()].sort((a, b) => b.length - a.length);
  let out = "", i = 0;
  while (i < s.length) {
    let hit = null;
    if (i === 0 || !WORT.test(s[i - 1])) {
      for (const k of keys) {
        if (s.startsWith(k, i) && (i + k.length === s.length || !WORT.test(s[i + k.length]))) { hit = k; break; }
      }
    }
    if (hit) { out += wort(tafel.get(hit)); i += hit.length; } else { out += s[i]; i += 1; }
  }
  return out;
}

/** Les verdicts avec leurs raisons lisibles par `profil` (copie ; rien d'autre ne change). */
export function verdikteMitNamen(verdikte, { profil = null, selbst = null, mitarbeiter = null, namenRegel = null } = {}) {
  const tafel = kennungTafel(mitarbeiter);
  const karte = (() => { if (typeof namenRegel !== "function") return {}; const r = namenRegel(profil, { selbst, mitarbeiter }); for (const id of new Set(tafel.values())) r.add(id); return r.karte() || {}; })();
  const wort = (id) => txt(karte[`mitarbeiter:${id}`]) || EINE_PERSON;
  return (Array.isArray(verdikte) ? verdikte : []).map((v) => (v && Array.isArray(v.gruende) ? { ...v, gruende: v.gruende.map((g) => kennungErsetzen(g, { tafel, wort })) } : v));
}

let REGEL = null;
const regelLaden = () => (REGEL = REGEL || import("../../../planspiel1215/lesen/innen/_innen.js").then((m) => m.namenRegel, (e) => { REGEL = null; throw e; }));

/** Le crochet de la carte : clé AUS → null (l'appelant garde ses verdicts tels quels) ; AN → (verdikte) => verdikte nommés
 *  selon le profil connecté (useLeser) et les Stammdaten déjà lues (appStand().sd). Le Mitarbeiter n'a pas de `selbst`
 *  ici (la carte Leitung n'est pas de l'app MA) : aucun nom pour lui. */
export function useKennungNamen() {
  const an = kennungAn();
  const stand = useSyncExternalStore(appStandAbonnieren, appStand, appStand);
  const L = useLeser();
  const [regel, setRegel] = useState(null);
  useEffect(() => { if (!an || regel) return; let lebt = true; regelLaden().then((f) => { if (lebt) setRegel(() => f); }, () => {}); return () => { lebt = false; }; }, [an, regel]);
  if (!an) return null;
  const mitarbeiter = stand && stand.sd && Array.isArray(stand.sd.mitarbeiter) ? stand.sd.mitarbeiter : null;
  return (verdikte) => verdikteMitNamen(verdikte, { profil: L && L.profil, selbst: null, mitarbeiter, namenRegel: regel });
}
