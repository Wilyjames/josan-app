// ============================================================
//  R35 · 27.10.2026 — INHABER-ENTSCHEID : « la checklist, c'est par
//  Baustelle. Et on doit pouvoir mettre le temps, le Zeitraum de cette
//  checklist-là. »
//
//  Une Baustelle (son Akte, son A-Nummer) peut donc porter PLUSIEURS
//  Checklisten, une par Zeitraum. Ce module dit, pour la porte `nachfuehren`
//  (ablage.js) et pour l'écran, À QUELLE CHAÎNE un document appartient :
//    · un Zeitraum CHOISI ({ von, bis, art: "gewaehlt" }, jours AAAA-MM-JJ)
//      fait sa propre chaîne, nommée par ses deux jours ;
//    · tout autre Zeitraum — les jours réellement travaillés que la Checkliste
//      pose d'elle-même, celui des LNW, des Kontrollen, ou aucun — est la
//      chaîne STANDARD, exactement celle d'avant : une Checkliste ancienne
//      se lit telle qu'elle était, sans rien réécrire.
//  Deux Zeiträume qui se recouvrent ne se bloquent pas : l'écran avertit.
//
//  PUR : ni lecture, ni écriture.
// ============================================================
import { berlinTag } from "../dates.js";

export const ZEITRAUM_GEWAEHLT = "gewaehlt";
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const tagVon = (x) => {
  const s = String(x == null ? "" : x).trim();
  if (TAG.test(s)) return s;
  return s ? berlinTag(s) : null;
};

/** `{ von, bis }` (AAAA-MM-JJ) d'un Zeitraum choisi et cohérent, sinon `null`. */
export function gewaehlterZeitraum(z) {
  if (!z || typeof z !== "object" || z.art !== ZEITRAUM_GEWAEHLT) return null;
  const von = tagVon(z.von), bis = tagVon(z.bis);
  return von && bis && von <= bis ? { von, bis } : null;
}

/** Le Zeitraum choisi, sous la forme que le document range. */
export function zeitraumWaehlen(von, bis) {
  return gewaehlterZeitraum({ von, bis, art: ZEITRAUM_GEWAEHLT }) ? { von: tagVon(von), bis: tagVon(bis), art: ZEITRAUM_GEWAEHLT } : null;
}

/** Le nom de la chaîne : "" pour la chaîne standard, « von|bis » sinon. */
export function zeitraumKennung(z) {
  const g = gewaehlterZeitraum(z);
  return g ? `${g.von}|${g.bis}` : "";
}

export const zeitraumKetteGleich = (a, b) => zeitraumKennung(a) === zeitraumKennung(b);

/** Ce que la trace de la porte (Verlauf) retient d'un Zeitraum choisi. */
export function zeitraumSpur(z) {
  const g = gewaehlterZeitraum(z);
  return g ? { zeitraum: `${g.von} – ${g.bis}`, zeitraumArt: ZEITRAUM_GEWAEHLT } : {};
}

/** Les jours qu'un document couvre (choisis, ou lus de son Zeitraum), sinon `null`. */
export function zeitraumTage(z) {
  const g = gewaehlterZeitraum(z);
  if (g) return g;
  if (!z || typeof z !== "object") return null;
  const von = tagVon(z.von), bis = tagVon(z.bis) || von;
  return von && bis && von <= bis ? { von, bis } : null;
}

export const zeitraeumeUeberlappen = (a, b) => !!(a && b && a.von <= b.bis && b.von <= a.bis);

// ============================================================
//  R35 · 28.10.2026 (Koordinator, décision 2) — LE ZEITRAUM CHOISI SURVIT AU
//  RECHARGEMENT. L'écran rouvre la DERNIÈRE chaîne que CETTE personne a
//  utilisée pour CETTE Akte (et cette A-Nummer) ; une chaîne qui n'existe plus,
//  ou un magasin du navigateur absent, rend la chaîne standard. Préférence de
//  lecture, par appareil : `localStorage`, toujours sous try/catch.
// ============================================================
export const ZEITRAUM_MERK_PRAEFIX = "josan:checkliste:zeitraum";   // sous le préfixe admis « josan:checkliste: » (diagnose/sammler.js)

/** La clé de la préférence : personne · Akte · A-Nummer. `""` sans personne. */
export function zeitraumMerkKey({ nutzer = "", akte = "", anr = "" } = {}) {
  const n = String(nutzer || "").trim();
  return n ? `${ZEITRAUM_MERK_PRAEFIX}|${[n, String(akte || "").trim(), String(anr || "").trim()].join("|")}` : "";
}

const lager = (speicher) => {
  if (speicher !== undefined) return speicher;
  try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; }
};

/** Retient (ou oublie, pour la chaîne standard) le Zeitraum choisi. */
export function zeitraumMerken(key, zeitraum, speicher = undefined) {
  const s = lager(speicher);
  if (!key || !s) return;
  try {
    const z = gewaehlterZeitraum(zeitraum);
    if (z) s.setItem(key, JSON.stringify({ von: z.von, bis: z.bis }));
    else s.removeItem(key);
  } catch { /* navigation privée, magasin plein : la chaîne standard s'ouvre */ }
}

/** Le Zeitraum retenu, s'il est encore celui d'une chaîne de `ketten`
 *  (`checklistenZeitraeume`) ; sinon `null` (la chaîne standard). */
export function zeitraumGemerkt(key, ketten, speicher = undefined) {
  const s = lager(speicher);
  if (!key || !s) return null;
  try {
    const roh = JSON.parse(s.getItem(key) || "null");
    const z = roh ? zeitraumWaehlen(roh.von, roh.bis) : null;
    if (!z) return null;
    const k = zeitraumKennung(z);
    return (Array.isArray(ketten) ? ketten : []).some((x) => x && x.gewaehlt && x.kennung === k) ? z : null;
  } catch { return null; }
}

/** Les chaînes rangées d'un modèle et d'une A-Nummer, sous la forme que
 *  `zeitraumGemerkt` juge (`gewaehlt`, `kennung`) — lues des documents, sans
 *  effet ni état : l'hôte s'en sert au rendu. */
export function gemerkteKettenAus(dokumente, { vorlage = "", anr = "" } = {}) {
  const a = String(anr || "").trim().toLowerCase();
  return (Array.isArray(dokumente) ? dokumente : [])
    .filter((d) => d && d.vorlage === vorlage && (!a || String(d.anr || "").trim().toLowerCase() === a))
    .map((d) => ({ gewaehlt: !!gewaehlterZeitraum(d.zeitraum), kennung: zeitraumKennung(d.zeitraum) }));
}
