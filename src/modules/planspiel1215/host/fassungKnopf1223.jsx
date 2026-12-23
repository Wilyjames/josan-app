// ============================================================
//  23.12.2026 · planspiel:fassung_1223 — LE BOUTON « Neue Fassung des Planspiels öffnen » (ordre du Chef, 23.12.).
//  Monté par host/PlanspielTor.jsx sous les deux onglets « Mein Zwilling | Planspiel » (une ligne existante complétée, aucune
//  ligne ajoutée). Il ne se montre que si la clé est AN ET si le profil est la Leitung : le droit sonder.vollzugriff, jugé comme
//  à la Zentrale (rechtOderListe1219 ; fix:rollen_recht_1219 AUS : PLANSPIEL_LEITUNG.includes). Le serveur rejuge avec le même
//  droit (RLS de public.planspiel_fassung). Clé absente, illisible ou ≠ "an", ou autre profil : null — l'écran d'hier à l'octet.
//  Le clic ouvre la page statique « /planspiel-fassung/ » dans le même onglet. Fiche : docs/schalter/planspiel-fassung-1223.md.
// ============================================================
import { tt } from "../../../i18n.js";
import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";
import { PLANSPIEL_LEITUNG, fassungAn } from "./schalter.js";
import { HOST } from "../../planspielFassung/einstieg/host.js";
import Direkt from "../../planspielFassung/einstieg/Direkt.jsx";

export const FASSUNG_ADRESSE = "/planspiel-fassung/";
export function fassungSeiteOeffnen() { try { window.location.assign(FASSUNG_ADRESSE); } catch { /* sans fenêtre */ } }

/** La clé ET le droit : vrai seulement pour la Leitung, clé AN. */
export function fassungZeigen(profil, an = fassungAn) {
  let allumee = false;
  try { allumee = an() === true; } catch { allumee = false; }
  return allumee && rechtOderListe1219("sonder.vollzugriff", profil == null ? "" : String(profil), PLANSPIEL_LEITUNG);
}

const REIHE = { marginBottom: "1rem" };
export function FassungKnopf({ profil, an = fassungAn, oeffnen = fassungSeiteOeffnen }) {
  if (!fassungZeigen(profil, an)) return null;
  if (HOST) return <Direkt profil={profil} Host={HOST} />;   // le cadre en direct est là : une seule entrée, l'onglet lui-même
  return (
    <div style={REIHE} data-anker="planspiel-1215.fassung">
      <button type="button" className="btn-prim" data-geste="planspiel-fassung-oeffnen" onClick={oeffnen}>{tt("Neue Fassung des Planspiels öffnen")}</button>
    </div>
  );
}
