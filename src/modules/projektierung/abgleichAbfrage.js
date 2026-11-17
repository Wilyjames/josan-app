// ============================================================
//  PROJEKTIERUNG · LA REQUÊTE DE L'ABGLEICH DER BESETZUNG
//
//  Les dossiers des Schichten des prochains jours et les réglages de la
//  maison, lus par la porte de lecture du module et gardés une minute. La
//  requête vit dans son propre fichier : elle ne nomme aucune clé d'état, et
//  le relevé de la maison (scripts/echtzeit-karte.mjs) ne lui prête donc pas
//  celles de la coque où elle est utilisée (SchichtProjektierung.jsx).
//  Le magasin et le calcul ne sont chargés qu'à la demande, module allumé.
// ============================================================
import { useQuery } from "@tanstack/react-query";

const EINE_MINUTE = 60_000;

async function abgleichDossiers(kandidaten) {
  const [{ projektierungRepository }, { abgleichLaden }] = await Promise.all([import("./repository.js"), import("./besetzungAbgleichLaden.js")]);
  return abgleichLaden(kandidaten, projektierungRepository);
}

/** @param {Array<{id:string, version:number|null}>} kandidaten  rendus par `abgleichKandidaten()` */
export function useAbgleichDossiers(kandidaten) {
  const liste = Array.isArray(kandidaten) ? kandidaten : [];
  return useQuery({ queryKey: ["projektierung", "abgleich", liste.map((k) => `${k.id}@${k.version}`).join(",")], queryFn: () => abgleichDossiers(liste), enabled: liste.length > 0, staleTime: EINE_MINUTE });
}
