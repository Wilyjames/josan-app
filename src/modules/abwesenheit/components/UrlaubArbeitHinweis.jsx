// ============================================================
//  AUDIT 10.11.2026 · URLAUB B1 — l'avertissement de la décision A.
//  Montré dans Abwesenheiten et dans le Lohn-Monat : les jours d'Urlaub
//  accordé qui cèdent au travail (arbeitStattUrlaub.js). Lecture seule —
//  rien n'est effacé, la Verwaltung corrige le plan ou l'Antrag elle-même.
//  Les Freigaben se lisent sous la MÊME clé que la file « Einsatz freigeben »
//  (invalidée par ["verwaltung"]) : un écran déjà chargé ne relit rien.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { urlaubArbeitKonflikte } from "../arbeitStattUrlaub.js"; import { useIstFuerUrlaub } from "../useIstFuerUrlaub.js";   // B1c (17.11)

const datumDe = (iso) => { const [j, m, t] = String(iso || "").split("-"); return t ? `${t}.${m}.${j.slice(2)}` : "—"; };

export default function UrlaubArbeitHinweis({ antraege = [], data = null }) {
  const q = useQuery({ queryKey: ["verwaltung", "einsatzfreigaben"], queryFn: () => verwaltungRepository.einsatzFreigaben(), retry: false });
  const liste = q.data; const ist = useIstFuerUrlaub();
  const konflikte = useMemo(() => {
    const freigaben = Array.isArray(liste) ? Object.fromEntries(liste.filter((f) => f && f.antragId).map((f) => [f.antragId, f])) : null;
    const einsaetze = data && Array.isArray(data.weeks) ? allEinsaetze(data) : [];
    return urlaubArbeitKonflikte({ antraege: Array.isArray(antraege) ? antraege : [], einsaetze, freigaben, ist });
  }, [antraege, data, liste, ist]);
  if (!konflikte.length) return null;
  return (
    <div className="hint orange no-print" data-testid="urlaub-arbeit-hinweis" role="status">{/* M9 (30.11) : hint orange, l'avertissement de la maison, comme la couche HINTORANGE (hier : hint warn, sans règle) */}
      <b>⚠ {tt("Urlaub an Arbeitstagen — die Arbeit geht vor")} ({konflikte.length})</b>
      <div>{tt("An diesen Tagen hat der Mitarbeiter eine bezahlte Schicht: der Urlaubstag wird weder bezahlt noch vom Urlaubskonto abgezogen. Nichts wurde gelöscht — bitte Plan oder Antrag prüfen.")}</div>
      <ul style={{ margin: "0.3em 0 0", paddingLeft: "1.2em" }}>
        {konflikte.map((k) => (
          <li key={`${k.antragId || k.name}|${k.datum}`} data-grund={k.grund}>
            {k.name} · {datumDe(k.datum)} — {k.grund === "gearbeitet"
              ? tt("gearbeitet: Urlaubstag zählt nicht")
              : tt("Einsatz-Freigabe abgelehnt: die Schicht bleibt; wird sie gearbeitet, zählt der Tag nicht als Urlaub")}
          </li>))}
      </ul>
    </div>
  );
}
