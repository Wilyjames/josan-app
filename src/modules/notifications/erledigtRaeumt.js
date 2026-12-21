// ============================================================
//  n°1061-a · « LA CLOCHE S'ÉTEINT QUAND L'ÉLÉMENT EST ERLEDIGT » (ordre du propriétaire, 23.11.2026, 11:5xZ :
//  « quand quelque chose est erledigt la cloche ne s'update pas … corrige tt ca »).
//  Clé NEUVE `read_from["glocke:erledigt_raeumt_1123"] = "an"`, STANDARD AUS (absente, toute autre valeur, carte
//  illisible). Fiche : docs/schalter/glocke-erledigt-raeumt-1123.md
//
//  CAUSE 1 (enquête M8) : une cloche ne s'éteint que par un retrait EXPLICITE, avec un id fixe. Une cloche émise
//  sans `id` recevait `nx-<ts>-<rand>` (ohneKvMeldung, repository.js) : personne ne pouvait plus la nommer, donc
//  personne ne pouvait la retirer.
//   AN  : · l'id naît de la cloche elle-même : `gx:<typ>:<an>:<ref>`, où <ref> est la référence de l'élément que
//           la cloche porte (dans `ziel` : id, dokumentId, dossierId, nk, matId, lnKey, konvId, nummer ; sinon la
//           Schicht : baustelleKey · weekTag/wi · bi/block · tag). Sans référence : l'id aléatoire d'aujourd'hui
//           (fondre deux faits distincts en une cloche effacerait l'un d'eux) — et l'inventaire le dit.
//         · les familles qui ne portaient AUCUNE référence reçoivent un id à l'émission (Tankbeleg, LN-Klärung,
//           Lohn-Klärung, Unterkunft, Statistik) et le retirent là où l'élément devient erledigt.
//   AUS : rien n'est lu ni changé : l'id aléatoire, les mêmes émissions, aucun retrait de plus. Octet pour octet.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const GLOCKE_ERLEDIGT_SCHALTER = "glocke:erledigt_raeumt_1123";
export function glockeErledigtRaeumtAn() { try { return schalterAn(GLOCKE_ERLEDIGT_SCHALTER) === true; } catch { return false; } }

const kurz = (v) => String(v == null ? "" : v).trim();
/** Les champs de `ziel` qui NOMMENT un élément (relevé sur les 1067 `ziel:` de src, 23.11). `view`, `tab`, `art`,
 *  `anker`, `bereich`… disent OÙ regarder, pas QUOI : ils ne font pas une référence. */
export const ZIEL_REF_FELDER = Object.freeze(["id", "dokumentId", "dossierId", "nk", "matId", "lnKey", "konvId", "nummer"]);
const SCHICHT_FELDER = Object.freeze([["baustelleKey"], ["weekTag", "wi"], ["bi", "block"], ["tag"]]);

/** La référence de l'élément que la cloche porte, ou `null`. Pure. */
export function glockeRef(n) {
  const z = n && n.ziel && typeof n.ziel === "object" ? n.ziel : null;
  if (!z) return null;
  for (const f of ZIEL_REF_FELDER) if (kurz(z[f])) return `${f}=${kurz(z[f])}`;
  const teile = SCHICHT_FELDER.map((alt) => { const f = alt.find((k) => kurz(z[k])); return f ? `${f}=${kurz(z[f])}` : null; }).filter(Boolean);
  // une Schicht se nomme par sa semaine ET son bloc au moins ; un jour seul ou un chantier seul ne désigne pas un élément
  return teile.some((t) => /^(weekTag|wi)=/.test(t)) && teile.some((t) => /^(bi|block)=/.test(t)) ? teile.join("|") : null;
}

/** L'id STABLE d'une cloche sans id, ou `null` (pas de référence : l'id aléatoire reste). Pure. */
export function stabileGlockeId(n) {
  const ref = glockeRef(n);
  if (!ref) return null;
  return `gx:${kurz(n.typ) || "glocke"}:${kurz(n.an) || "-"}:${ref}`.slice(0, 160);   // 160 : la longueur que quelleVon garde
}

/** Sous AN seulement : `{ id }` à étaler dans une émission ; sous AUS, `{}` (l'émission d'aujourd'hui). */
export const glockeIdWennAn = (id) => (glockeErledigtRaeumtAn() && id ? { id } : {});
