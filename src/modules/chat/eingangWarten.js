// ============================================================
//  MA-3 · 24.12.2026 (F2) — L'AVIS D'ARRIVÉE D'UNE DEMANDE FAITE SANS RÉSEAU.
//  Mesuré au banc : Krankmeldung ou Urlaub déposés pendant une coupure arrivent bien, mais « team_eingang_melden » n'était appelé qu'une fois, au
//  moment du geste : l'Abteilung ne voyait jamais l'Eingang et la personne n'avait pas sa confirmation. L'avis attend maintenant comme le reste.
//  Le serveur est idempotent par id : un avis répété ne fait pas deux lignes. Il part après la demande (6 s après le retour du réseau).
//  Clé ma:zwei_geraete_1224 (lib/nachsendenDoppelt1224.js) : AUS, un seul essai comme avant.
// ============================================================
import { warteliste } from "../../lib/warteliste.js";
import { zweiGeraeteAn } from "../../lib/nachsendenDoppelt1224.js";

export const EINGANG_WARTET = "josan:chat:eingang:warten:";
let porte = null;
export const eingangWarten = warteliste({
  vor: EINGANG_WARTET, verzug: 6000,
  senden: async (e) => { if (!porte) await import("./teamRechte.js"); return porte(e.id, e.art, e.ref == null ? null : e.ref); },
});
/** teamRechte.js donne sa porte (la RPC) : pas d'import en cercle au départ. */
export const eingangPorteSetzen = (f) => { porte = f; };
export const eingangMeldenOderWarten = (id, art, ref) => (zweiGeraeteAn() ? eingangWarten.sendenOderWarten({ id, art, ref }) : porte(id, art, ref));
// La demande avait déjà sa jumelle au serveur (autre appareil) : pas d'avis pour une demande qui n'existe pas.
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("josan:doppelt-weg", (e) => { for (const id of (e.detail && e.detail.weg) || []) eingangWarten.verwerfen(id).catch(() => {}); });
