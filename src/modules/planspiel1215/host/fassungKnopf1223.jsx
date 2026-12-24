// ============================================================
//  23.12.2026 · planspiel:fassung_1223 — LE BOUTON « Neue Fassung des Planspiels öffnen » (ordre du Chef, 23.12.).
//  Monté par host/PlanspielTor.jsx sous les deux onglets « Mein Zwilling | Planspiel » (une ligne existante complétée, aucune
//  ligne ajoutée). Il ne se montre que si la clé est AN ET si le profil est la Leitung (ou un profil ouvert, fassungRecht1223.js) : le droit sonder.vollzugriff, jugé comme
//  à la Zentrale (rechtOderListe1219 ; fix:rollen_recht_1219 AUS : PLANSPIEL_LEITUNG.includes). Le serveur rejuge avec le même
//  droit (RLS de public.planspiel_fassung). Clé absente, illisible ou ≠ "an", ou autre profil : null — l'écran d'hier à l'octet.
//  Le clic ouvre la page statique « /planspiel-fassung/ » dans le même onglet. Fiche : docs/schalter/planspiel-fassung-1223.md.
// ============================================================
import { tt } from "../../../i18n.js";
import { fassungAn } from "./schalter.js";
import { fassungFuer } from "./fassungRecht1223.js";
import { HOST } from "../../planspielFassung/einstieg/host.js";
import Direkt from "../../planspielFassung/einstieg/Direkt.jsx";

export const FASSUNG_ADRESSE = "/planspiel-fassung/";
export function fassungSeiteOeffnen() { try { window.location.assign(FASSUNG_ADRESSE); } catch { /* sans fenêtre */ } }

/** La clé ET le droit : la Leitung, et les profils que planspiel:fassung_alle_profile_1223 ouvre (fassungRecht1223.js). */
export const fassungZeigen = (profil, an = fassungAn) => fassungFuer(profil, an);

const REIHE = { marginBottom: "1rem" };
export function FassungKnopf({ profil, an = fassungAn, oeffnen = fassungSeiteOeffnen }) {
  if (!fassungZeigen(profil, an)) return null;
  if (HOST) return <Direkt profil={profil} Host={HOST} />;   // le cadre en direct est là : une seule entrée, l'onglet lui-même
  return (
    <div style={REIHE} data-anker="planspiel-1215.fassung">
      <button type="button" className="btn-prim" data-geste="planspiel-fassung-oeffnen" onClick={oeffnen}>{tt("Neue Fassung des Digitalen Zwillings öffnen")}</button>
    </div>
  );
}
