// ============================================================
//  Z1 · C-reste (13.12.2026) — R7 : LES OBJETS DE LA FILE UNIQUE (concept ch. 7 raccordement 1 « reliés aux mêmes objets :
//  personne, Schicht, chantier, position LV, véhicule, logement, LN » ; ch. 8 Celonis « un événement touche plusieurs
//  objets » ; clé zwilling:concept_reste_1213).
//  Hier, un fait du Kompass publié dans la file ne portait que Schicht ou chantier. Ici, sous la clé, l'objet que la règle
//  nomme : le véhicule (TÜV, besoin), la position LV (alarme LV), la Schicht, sinon le chantier. Les assistants de fix4
//  (ln, baustelle, schicht) et les événements (dont la Panne → fahrzeug) remplissent déjà les leurs.
//  La référence d'un véhicule ou d'une position est un hachage court (kurzHash de fix4) : jamais un nom en clair.
//  Logement : aucune règle ne nomme un logement existant (unterkunft_fehlt = un chantier SANS logement) — rien n'est inventé.
//  Pur.
// ============================================================
import { kurzHash } from "../../zwillingZustand/kurzHash.js";   // Z1-HF4 (13.12) : plus assistenten.js (cycle d'import)
import { materialObjektAn, MATERIAL_REGEL_OBJEKT } from "../../zwillingZustand/materialObjekt.js";   // N4 ligne 189 (zwilling:material_objekt_1213 ; AUS : rien)

/** La règle → la sorte d'objet qu'elle nomme dans `objekte[0]`. */
export const REGEL_OBJEKT = Object.freeze({
  fahrzeug_tuev_laeuft_ab: "fahrzeug",
  fahrzeug_bedarf: "fahrzeug",
  lv_alarm: "lv_position",
});

/** { objekt_art, objekt_ref } d'un fait du Kompass. */
export function objektFuerFakt(e) {
  const art = e && (REGEL_OBJEKT[e.regel] || (materialObjektAn() ? MATERIAL_REGEL_OBJEKT[e.regel] : null));
  const name = e && Array.isArray(e.objekte) && e.objekte[0] ? String(e.objekte[0]) : "";
  const fz = art === "fahrzeug" && objektSchluesselAn() ? fahrzeugKette(fahrzeugIdAusFakt(e)) : "";   // Z1 N3 339 (2) : AN → « fahrzeug-id:<id> » (t7)
  if (fz) return { objekt_art: "fahrzeug", objekt_ref: kurzHash(fz) };
  if (art && name) return { objekt_art: art, objekt_ref: kurzHash(`${art}:${name}`) };
  return { objekt_art: e && e.sid ? "schicht" : e && e.baustelle ? "baustelle" : null, objekt_ref: (e && e.sid) || null };
}
import { objektSchluesselAn, fahrzeugKette, fahrzeugIdAusFakt } from "../../zwillingZustand/objektSchluessel1213.js";   // Z1 N3 (13.12) ligne 339 (2) — AUS : la clé d'hier
