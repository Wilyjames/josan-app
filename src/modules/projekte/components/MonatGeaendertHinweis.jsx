// ============================================================
//  PN-20 (train 42, couloir C3b, 14.11.2026) — le bandeau « der Monat hat sich seit dem Abschluss
//  geändert », sur l'onglet Projekte ouvert. Il relit les clôtures à chaque relecture de la liste
//  (sa clé commence par « projekte » : l'invalidation de la liste après un Nachtrag décidé la relit aussi).
//  Lecture seule de state:monatsabschluss (import dynamique : pas de cycle au chargement).
//  Monté seulement si read_from["projekte:monat_geaendert_hinweis"] = "an". Composant à part :
//  ProjekteBereich.jsx est cité par numéro de ligne, il ne gagne qu'un appel sur une ligne existante.
// ============================================================
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { monatGeaendertSeitAbschluss, monatDe } from "../monatGeaendert.js";

export const ABSCHLUSS_LESEN_QK = ["projekte", "abschluss-lesen"];

export default function MonatGeaendertHinweis({ nachtraege = [] }) {
  const q = useQuery({ queryKey: ABSCHLUSS_LESEN_QK, queryFn: async () => {
    const { abschlussRepository } = await import("../../abschluss/repository.js");
    return (await abschlussRepository.list()) || {};
  } });
  if (!q.data) return null;
  const liste = monatGeaendertSeitAbschluss({ nachtraege, abschluesse: q.data });
  if (!liste.length) return null;
  return (
    <div className="hint pj-abstand" role="status" data-anker="projekte.monat-geaendert">
      ⚠️ {liste.map((e) => `${tt("Der Monat")} ${monatDe(e.monat)} ${tt("hat sich seit dem Abschluss geändert")} (${e.nachtraege.length} ${tt("Nachtrag/Nachträge danach entschieden")})`).join(" · ")}
      {" — "}{tt("der Abschluss wird nicht automatisch geöffnet; bitte im Monatsabschluss prüfen.")}
    </div>
  );
}
