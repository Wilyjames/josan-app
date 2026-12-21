// ============================================================
//  V2 · ÉCRANS · zwilling/bueroTor.js (C2-403-C2, lot I27, 19.12.2026) — LA GARDE CLIENT de zwilling_buero_offen_lesen.
//  Le scan scripts/c2-403/scan.mjs (docs/plan-1217/audit/AUDIT-403-C2.md) : la porte serveur répond 42501 (= 403) au
//  compte connecté SANS profil et au Mitarbeiter ; les 15 profils du bureau passent. Les écrans qui la lisent
//  (BueroEcht.jsx, ReelModi.jsx) ne sont montés que sous leurs clés (concept:v2_zwilling_echt_1218,
//  concept:v2_zwilling_reel_1219) : la garde vit DANS leur porte réseau (rpcLesen), donc sous ces clés, et clé AUS rien
//  ne change. Compte hors bureau (ou pas d'acteur : pas de session) → AUCUN appel ; l'écran dit « nicht gelesen ».
//  PUR : lit l'acteur par lib/akteurKarte.js (aucun import), ni réseau ni paie.
// ============================================================
import { verlaufAkteur } from "../../../../lib/akteurKarte.js";

/** Les profils du compte (`droles`, à défaut `drole`), sans le vide ni « mitarbeiter ». */
const bueroProfile = (a) => {
  const l = a && Array.isArray(a.droles) && a.droles.length ? a.droles : a && a.drole ? [a.drole] : [];
  return l.map((d) => String(d == null ? "" : d).trim()).filter((d) => d !== "" && d !== "mitarbeiter");
};

/** Vrai si le compte a au moins un profil du bureau. `a` : l'acteur (banc) ; absent → l'acteur courant. */
export function bueroKonto(a) {
  let x = a;
  if (x === undefined) { try { x = verlaufAkteur(); } catch { x = null; } }
  if (typeof x === "string") x = { drole: x };
  return bueroProfile(x).length > 0;
}

/** L'erreur rendue SANS appel réseau à un compte hors bureau : même forme qu'un refus du serveur (42501), lue par
 *  bueroPorten → { fehler: true, code: "42501" } → « nicht gelesen · Nur für das Büro. ». */
export const nichtBueroFehler = () => Object.assign(new Error("Nur für das Büro"), { code: "42501", ohneAufruf: true });
