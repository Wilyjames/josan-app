// 23.12.2026 — « Noch aktuell » (Übersicht, « Belegung nachfassen ») nach dem Schreibrecht. Repris de fix/k3-waechter-server (30.10., 08-B7).
// Le choix du 10.11 (HORS-PERIMETRE-MOD-1111.md) tient tant que le propriétaire n'a pas décidé : clé absente = l'écran d'aujourd'hui.
// Fiche : docs/schalter/unterkunft-nachfassen_nach_recht_1223.md.
import { schalterAn } from "../../lib/schalterKarte.js";
import { darfSchreiben } from "../../lib/roles.js";

export const NACHFASS_RECHT_SCHALTER = "unterkunft:nachfassen_nach_recht_1223";
const an = () => { try { return schalterAn(NACHFASS_RECHT_SCHALTER) === true; } catch { return false; } };

/** Le bouton se montre-t-il ? AUS : à tout profil, la porte juge après le clic. */
export const nachfassKnopfZeigen = (drole, schreibRechte) => !an() || darfSchreiben("unterkunft", drole, schreibRechte);
/** Ce que le geste donne à la porte. AN : aussi la surcharge des Stammdaten, sinon elle refuse un profil que la direction a autorisé. */
export const nachfassWer = (akteur, drole, schreibRechte) => (an() ? { akteur, rolle: drole, schreibRechte } : { akteur, rolle: drole });
