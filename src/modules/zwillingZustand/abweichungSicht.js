// ============================================================
//  S5-LAGE · 23.12.2026 — UNE ABWEICHUNG SUIT LA RÈGLE DE SON REGISTRE (MA-2 ; décidé par COORD4 : aucun droit élargi, aucun droit changé).
//  Le serveur partage les faits entre collègues : le titre d'une Abweichung arrivait chez des profils à qui le registre ne la montre pas
//  (lib/audit/nichtkonformitaeten.js#nkSichtbarFuer : évaluer ou traiter). Ici, un seul endroit pour la Lage, Josan, le menu et le Planspiel :
//  même liste, même nombre. Un préavis (« Frist morgen: … ») porte le titre du fait qu'il annonce : il suit le même chemin.
//  Clé josan:zwilling_eins_1223 ; éteinte, la liste telle quelle.
// ============================================================
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";
import { zwillingEinsAn } from "../planspielFassung/josan/schalter.js";

const NK = (r) => /^nk_/.test(String(r || ""));
export const siehtAbweichungen = (profil) => ["nichtkonformitaet", "nichtkonformitaet_massnahme"].some((b) => darfSchreiben(b, profil, schreibRechteAktuell()));
export function ohneFremdeAbweichungen(profil, liste) {
  if (!Array.isArray(liste) || !zwillingEinsAn() || siehtAbweichungen(profil)) return liste;
  return liste.filter((f) => f && !NK(f.regel) && !NK(f.quelleRegel));
}
