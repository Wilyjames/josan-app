// ============================================================
//  PROJEKTIERUNG · L'ABGLEICH DER BESETZUNG : CHARGER ET CALCULER
//
//  La part lourde de l'Abgleich (le magasin des dossiers, le contrôle de la
//  planification et, derrière lui, les règles de calcul). Elle n'est importée
//  qu'à la demande, module allumé : la coque de la Disposition ne la porte pas.
//  Le calcul lui-même est dans besetzungAbgleich.js (pur, au banc).
// ============================================================
import { planKontrolle } from "./planKontrolle.js";
import { besetzungAbgleich } from "./besetzungAbgleich.js";

/**
 * Les dossiers des candidats et les réglages de la maison.
 * @param {Array<{id:string}>} kandidaten  rendus par `abgleichKandidaten()`
 * @param {object} repo                    `projektierungRepository` (laden, regelwerkLesen)
 * @returns {Promise<{dossiers:Array<object>, haus:object, fehlend:number, hausFehlt:boolean}>}
 */
export async function abgleichLaden(kandidaten, repo) {
  const liste = Array.isArray(kandidaten) ? kandidaten : [];
  const [gelesen, r] = await Promise.all([
    Promise.all(liste.map((k) => repo.laden(k.id).catch(() => null))),
    repo.regelwerkLesen().catch(() => null),
  ]);
  const dossiers = gelesen.filter((d) => d && !d.fehler && d.dossier).map((d) => d.dossier);
  // audit modA 08.12 : des réglages de la maison NON LUS ne sont pas « aucun réglage » — le calcul garde les valeurs
  // par défaut (comme avant), mais `hausFehlt` le dit à l'écran au lieu de le taire.
  return { dossiers, haus: r && !r.fehler && r.werte ? r.werte : {}, fehlend: liste.length - dossiers.length, hausFehlt: !r || !!r.fehler || r.frisch === false };
}

/**
 * Un Abgleich par dossier chargé. `qualis` null = registre des titres non lu (rien n'est alors
 * affirmé sur les qualifications).
 */
export function abgleichRechnen({ dossiers, haus, weeks, qualis = null, heute, vorlaufTage } = {}) {
  return (Array.isArray(dossiers) ? dossiers : []).map((dossier) => {
    const kontrolle = planKontrolle({ dossier, weeks: Array.isArray(weeks) ? weeks : [], qualis, haus: haus || {}, heute });
    return besetzungAbgleich({ kontrolle, heute, dossierId: dossier.id, ...(vorlaufTage == null ? {} : { vorlaufTage }) });
  });
}
