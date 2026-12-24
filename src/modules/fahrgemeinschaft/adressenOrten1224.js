// Z5 · 24.12.2026 — LA CARTE SE TAIT : CE N'EST PAS UNE ADRESSE FAUSSE.
// Vu sur l'app de test : en ouvrant « Fahrgemeinschaften », les services de cartes (nominatim, photon) refusent parfois (429, 403, délai) ; le
// navigateur l'écrit « CORS », parce que leur refus arrive sans l'en-tête. L'écran retenait alors « introuvable » comme si la carte avait répondu :
// l'analyse notait un problème « Adresse prüfen » et envoyait une cloche à la Verwaltung pour chaque personne, alors que l'adresse est bonne.
// Ici : `null` (« aucune carte ne la connaît ») seulement quand les sources ont RÉPONDU ; un refus ne dit rien, l'adresse reste à demander.
import { geocodeMitGrund } from "../../lib/geo.js"; import { karteRuhigAn } from "../../lib/kartenRuhe1224.js";

/** Après autant de refus d'affilée, la carte ne répond pas maintenant : on n'insiste pas (chaque adresse coûte jusqu'à trois demandes). */
export const STUMM_MAX = 3;
/** Demande les adresses inconnues l'une après l'autre. `fund(adresse, point|null)` à chaque RÉPONSE. → le nombre d'adresses restées sans réponse ; null : arrêté. */
export async function adressenOrten(adressen, { bekannt = () => false, fund, lebt = () => true, frage = geocodeMitGrund } = {}) {
  const liste = [...new Set(adressen || [])].filter((a) => a && !bekannt(a)); let stumm = 0, folge = 0;
  for (const a of liste) {
    if (folge >= STUMM_MAX) { stumm++; continue; }
    const r = await frage(a).catch(() => ({ punkt: null, grund: "netz" }));
    if (!lebt()) return null;
    if (!r.punkt && r.grund) { stumm++; folge = r.beantwortet && karteRuhigAn() ? 0 : folge + 1; continue; }   // une carte a répondu, l'autre refuse : les adresses suivantes se demandent encore (sinon trois adresses vagues arrêtaient tout)
    folge = 0; fund(a, r.punkt || null);
  }
  return stumm;
}
/** La phrase de l'écran ; « » quand la carte a tout dit. */
export const KARTE_STUMM = "Die Karte antwortet gerade nicht: Entfernungen fehlen. Die Adressen sind nicht falsch.";
