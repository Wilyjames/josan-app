// ============================================================
//  24.12.2026 · T5, lot 6 (ZWILLING-SMART-3 ; ordre du Chef de 18:24, tranché par COORD à 18:33 : « pas de règle de plafonnement »).
//  LE GESTE « Ersatz über die Ersatzkette einplanen » REÇOIT SON EXÉCUTEUR ET SON RÜCKGÄNGIG : il peut aller jusqu'au niveau 4
//  (annoncé, Einspruch, fait, rendu compte). Hier : plafond 1, « Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie ».
//  Le niveau RÉGLÉ ne bouge pas : seul le possible monte. C'est le Chef qui met 4 à l'écran.
//  L'écriture est celle du « Ja » d'aujourd'hui : la main (plan1222/hand), qui relit le plan, vérifie le droit, la semaine, la personne,
//  et garde de quoi défaire. Elle n'est chargée qu'au moment d'exécuter (zwillingNacht/ersatzTun.js).
//  Le brouillon ne porte aucun nom : la case du Wochenplan et deux ids.
//  CLÉ NEUVE, ÉTEINTE : zwilling:ersatz_stufe_1224 (lue par plan.js#registrieren). AUS : le geste d'hier, plafond 1, à l'octet.
// ============================================================
import { darfSchreiben, schreibRechteAktuell } from "../../roles.js";
import { verlaufAkteur } from "../../verlauf.js"; import { einspruchStundenFuer } from "../../einspruchFrist.js";

export const ERSATZ_STUFE_SCHALTER = "zwilling:ersatz_stufe_1224";
export const ERSATZ_GESTE_ID = "pl.app.ersatzKette.ersatzSchichtUebernehmen";
const txt = (v) => (v == null ? "" : String(v).trim());
const ganz = (v) => (Number.isInteger(Number(v)) && txt(v) !== "" ? Number(v) : -1);
const tun = () => import("../../../modules/zwillingNacht/ersatzTun.js");

export const ERSATZ_GESTE = Object.freeze({
  id: ERSATZ_GESTE_ID, ablauf: "D1.app.ersatzKette", schritt: "app.ersatzSchichtUebernehmen", text: "Ersatz über die Ersatzkette einplanen",
  entwurf: (c = {}) => ({ weekTag: txt(c.weekTag), block: ganz(c.block), tag: ganz(c.tag), pi: ganz(c.pi), ersatzMaId: txt(c.ersatzMaId), abwesenderMaId: txt(c.abwesenderMaId) }),
  /** Lot 6c (COORD, 24.12. 20:15) : le délai suit le début de la Schicht (`ctx.beginn`, ms) ; il n'est pas gardé dans le brouillon. null : trop tard, une personne dit Ja. */
  einspruchFuer: (c = {}) => einspruchStundenFuer(c.beginn),
  /** Une seule exécution, même avec trois postes ouverts : jamais sans la réservation du serveur (20261223205000), même clé éteinte. */
  reservieren: true, puenktlich: true,
  /** Le droit de la session : écrire dans le Wochenplan. Une session sans ce droit laisse l'ordre à une autre. */
  darf: () => { try { const a = verlaufAkteur() || {}; return darfSchreiben("plan", a.drole, schreibRechteAktuell()) === true; } catch { return false; } },
  /** Lot 6b, 6c : la coque du bureau a-t-elle lu le plan (n'importe quel écran) ? À l'ouverture de l'app pas encore : l'ordre attend, il n'est pas « nicht gelungen ». */
  bereit: async (e) => (await tun()).ersatzBereit(e),
  ausfuehren: async (e) => (await tun()).ersatzTun(e),
  rueckgaengig: async (e, ctx, ergebnis) => (await tun()).ersatzZurueck(e, ergebnis),
});
