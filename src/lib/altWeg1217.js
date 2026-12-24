// ============================================================
//  C8 K8 (REPRISE, 17.12.2026) — Chefin : « les anciens Abläufe périmés, qui n'étaient pas fonctionnels, doivent être
//  complètement effacés ». Clé read_from["hotfix:alt_weg_1217"] = "an" ; AUS (absente) = l'app d'hier, à l'octet.
//  La liste : les « Modelle » v1 (katalogModelle*.gen.json) absents du catalogue posé, GÉNÉRÉE par
//  node scripts/alt-weg-1217/alt-weg.mjs (altWeg1217.gen.json). monatsabschluss_lohn (paie) : masqué ici, jamais effacé.
//  PUR à part la lecture de la carte des clés (schalterKarte.js, déjà posée). Aucune lecture réseau, aucune paie lue.
// ============================================================
import ALT from "./altWeg1217.gen.json";
import { schalterAn } from "./schalterKarte.js";

export const ALT_WEG_SCHALTER = "hotfix:alt_weg_1217";
const ALT_IDS = new Set(ALT.alt);

/** La clé, lue à chaque appel ; seul « an » allume. Une carte donnée (banc) est lue telle quelle. */
export function altWegAn(karte = null) {
  try { return karte && typeof karte === "object" ? karte[ALT_WEG_SCHALTER] === "an" : schalterAn(ALT_WEG_SCHALTER) === true; } catch { return false; }
}

/** Vrai : un ancien Modell v1, hors du catalogue (« id » ou « id#nr »). */
export function istAltAblauf(id) {
  const t = id == null ? "" : String(id).trim().split("#")[0];
  return ALT_IDS.has(t);
}

/** La liste sans les anciens Abläufe, clé AN ; AUS : LA MÊME liste (même objet). `idVon(x)` donne l'id d'un élément. */
export function ohneAlteAblaeufe(liste, idVon = (x) => x && x.ablauf_id, karte = null) {
  if (!Array.isArray(liste) || !altWegAn(karte)) return liste;
  return liste.filter((x) => !istAltAblauf(idVon(x)));
}

/** JUMEAU-2 (24.12.2026) : LA règle de « Laufend », une seule pour tout l'écran : un dossier né d'un ancien Ablauf supprimé n'attend plus personne,
 *  il ne se montre ni ne se compte (C2-BLOCKADEN 23.12). Le Monatsabschluss (paie) reste. Clé AUS : toujours faux. */
export function istAltesDossier(kette, karte = null) {
  const m = kette && kette.kontext && kette.kontext.folge && kette.kontext.folge.modell, id = m ? m.id : null;
  return altWegAn(karte) && istAltAblauf(id) && !/lohn/i.test(String(id));
}

/** K8b : la sorte d'une demande de la MA-App (zwillingMa/kette.js ABLAUF_ZU) → l'Ablauf ACTUEL qui la reprend
 *  ({ id, name, schritte }), null si le catalogue n'en a aucun, undefined pour une sorte inconnue. Clé non lue ici. */
export function maAblaufZu(sorte) {
  const z = ALT.ma_zu;   // écrit par scripts/alt-weg-1217/alt-weg.mjs ; absent → undefined (même réponse qu'hier)
  return z && Object.prototype.hasOwnProperty.call(z, sorte) ? z[sorte] : undefined;
}
