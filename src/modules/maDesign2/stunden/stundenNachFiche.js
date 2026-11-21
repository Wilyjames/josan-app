// ============================================================
//  21.11.2026 · n°38 — « STUNDEN » JUGEAIT AU NOM (OUI de M3, cupy).
//
//  L'écran Stunden du Mitarbeiter (maDesign2/stunden/Stunden.jsx) prenait ses Schichten par
//  `gleicherName(e.name, name)` et sa fiche (Urlaubskonto) par `maByName(sd, name)`. Deux fiches au
//  même nom : chacune voyait les heures des deux et le compte de congés de la PREMIÈRE. Latent en
//  prod (mesure F3 saqc : un nom porté par deux fiches, aucune planifiée) ; vrai dès deux homonymes
//  planifiés.
//
//  INTERRUPTEUR : `read_from["ma:stunden_nach_fiche_1121"] = "an"`. AUS (défaut, carte illisible
//  comprise) = l'écran d'hier, octet pour octet : par le nom. EIN, et l'identifiant de la session
//  connu (`stundenSitzungMaId` : l'acteur de la session, posé par App.jsx à la connexion avec
//  account.mitarbeiter_id — seulement un compte Mitarbeiter dont le nom est celui de l'écran ; vue
//  empruntée : rien, par le nom) : une Schicht qui porte un maId compte si c'est le sien ; une Schicht sans maId (cellule ancienne) se juge au nom comme hier ; la fiche est celle de
//  l'identifiant. Fiche : docs/schalter/ma-stunden-nach-fiche-1121.md
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { clean, gleicherName } from "../../../lib/format.js";
import { maByName } from "../../../lib/lohn.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";

export const STUNDEN_NACH_FICHE_SCHALTER = "ma:stunden_nach_fiche_1121";
const forciert = new Map();
export function stundenNachFicheAn() {
  if (forciert.has(STUNDEN_NACH_FICHE_SCHALTER)) return forciert.get(STUNDEN_NACH_FICHE_SCHALTER);
  try { return schalterAn(STUNDEN_NACH_FICHE_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force, `null` rend la main à la carte. */
export function stundenNachFicheSetzen(an) {
  if (an == null) forciert.delete(STUNDEN_NACH_FICHE_SCHALTER); else forciert.set(STUNDEN_NACH_FICHE_SCHALTER, !!an);
}
/** L'identifiant de la session pour l'écran de `name`, ou `null` (AUS, pas un compte Mitarbeiter, autre nom, vue empruntée). */
export function stundenSitzungMaId(name) {
  if (!stundenNachFicheAn()) return null;
  try { const a = verlaufAkteur(); return a && String(a.drole || "") === "mitarbeiter" && clean(a.maId || "") && gleicherName(a.name, name) ? clean(a.maId) : null; } catch { return null; }
}
const mit = (maId) => stundenNachFicheAn() && !!clean(maId || "");

/** La Schicht `e` est-elle celle du Mitarbeiter de l'écran ? AUS (ou identifiant inconnu) : par le nom. */
export function stundenSchichtGehoert(e, name, maId = null) {
  if (!e) return false;
  if (mit(maId) && clean(e.maId || "")) return clean(e.maId) === clean(maId);
  return gleicherName(e.name, name);
}
/** La fiche du Mitarbeiter de l'écran. AUS (ou identifiant inconnu / introuvable) : `maByName`. */
export function stundenFiche(sd, name, maId = null) {
  if (mit(maId)) { const m = ((sd && sd.mitarbeiter) || []).find((x) => x && clean(x.id) === clean(maId)); if (m) return m; }
  return maByName(sd, name);
}
