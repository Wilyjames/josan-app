// ============================================================
//  11.11.2026 · M2 — LES INDICATEURS D'AUDIT À L'ÉCRAN (interrupteur
//  `audit:parcours_gefuehrt`).
//
//  Le moteur `auditKennzahlen` (lib/audit/kennzahlen.js) existait depuis S5 et
//  aucun écran ne l'appelait. Il s'affiche ici, tel quel : chaque mesure avec
//  sa population, les mesures non prises sous « nicht gemessen », et ce que
//  les chiffres NE prouvent pas — le moteur fait voyager cette phrase avec
//  eux, l'écran la garde à côté.
//
//  DEUX FORMES, UN SEUL RENDU : la liste (`KennzahlenListe`, pure, sans
//  requête) que le pas 6 du parcours reçoit déjà calculée, et la carte de la
//  QM-Übersicht (`AuditKennzahlenKarte`), qui lit le registre elle-même. La
//  carte n'est MONTÉE qu'interrupteur EIN : à AUS, la QM-Übersicht ne lit
//  rien de plus qu'hier (et ses bancs qui la montent sans QueryClient restent
//  ce qu'ils étaient).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { anzeigeTag, berlinTag } from "../../../lib/dates.js";
import { leseFehlerFuer } from "../../../lib/leseFehler.js";
import { selbstLesen } from "../../../lib/assistent/selbstLesen1224.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { lnRepository } from "../../ln/repository.js";
import { lnDeckungAus, vorschlaegeAus } from "../../kennzahlenSchirm/quellen1221.jsx";
import { NK_QK } from "../../../lib/audit/nichtkonformitaeten.js"; import { nkListeGelesen } from "../../../lib/audit/nkGelesen1226.js";
import { auditMappeRepository, AUDIT_MAPPE_KEY } from "../../../data/repositories/auditMappe.js";
import { kennzahlZeile, paketLaeufeAus, parcoursKennzahlen, qmZeitraum } from "../parcours.js";

/** Nur, was gelesen ist, und nur der Zeitraum der Karte : der Tag der Schicht, der Tag der Entscheidung. */
export function kennzahlenMehr({ ln = null, vorschlaege = null, mappen = null, zeitraum = null } = {}) {
  const drin = (t) => { const d = String(t || "").slice(0, 10); return !zeitraum || (d >= (zeitraum.von || "") && d <= (zeitraum.bis || "9999")); };
  return { ...(Array.isArray(ln) ? { lnDeckung: ln.filter((x) => drin(x.festgestelltAm)) } : {}), ...(Array.isArray(vorschlaege) ? { vorschlaege: vorschlaege.filter((x) => !x.zeit || drin(berlinTag(x.zeit))) } : {}), ...(Array.isArray(mappen) ? { paketLaeufe: paketLaeufeAus(mappen, zeitraum) } : {}) };
}

/** Les mesures du moteur. `bericht` : la sortie de `auditKennzahlen`. */
export function KennzahlenListe({ bericht, art = "amp", gesucht = false }) {
  if (!bericht) return null;
  const qmu = art === "qmu";
  return (
    <div data-anker="audit.kennzahlen" data-art={bericht.art}>
      <ul className={qmu ? "qmu-liste" : "amp-glieder"}>
        {bericht.messungen.map((m) => {
          const z = kennzahlZeile(m, { gesucht });
          return (
            <li key={m.schluessel} className={qmu ? "qmu-f qmu-info" : "amp-glied"}
              data-anker="audit.kennzahl" data-kennzahl={m.schluessel} data-gemessen={z.stumm ? "nein" : "ja"}>
              <span className={qmu ? "qmu-f-t" : "amp-glied-t"}>{tt(m.bezeichnung)}</span>
              {z.stumm
                ? <span className={qmu ? "qmu-z qmu-z-stumm" : "amp-stand amp-stand-nicht_gemessen"}>{tt(z.wert)}</span>
                : <b data-anker="audit.kennzahl.wert">{z.wert}</b>}
              <span className={qmu ? "qmu-f-n" : "amp-herkunft"}>{z.basis}</span>
            </li>
          );
        })}
      </ul>
      <p className={qmu ? "qmu-leer" : "amp-leer"} data-anker="audit.kennzahlen.aussage">
        {tt("Nicht belegt")}: {bericht.aussage.nichtBelegt.map((s) => tt(s)).join(" ")}
      </p>
    </div>
  );
}

/** La carte de la QM-Übersicht : les quatre-vingt-dix derniers jours du
 *  registre. Une lecture qui n'a pas répondu se dit. */
export default function AuditKennzahlenKarte({ jetzt = null }) {
  const frage = useQuery({ queryKey: NK_QK, queryFn: () => nkListeGelesen() });
  const zeitraum = useMemo(() => qmZeitraum(jetzt ? String(jetzt).slice(0, 10) : null), [jetzt]);
  const nks = frage.isError ? null : (Array.isArray(frage.data) ? frage.data : null);
  // N6 24.12 : Leistungsnachweise und vertagte oder abgelehnte Vorschläge stehen in der App ; die Karte holt sie selbst, zweimal wenn nötig.
  const qLn = useQuery({ queryKey: ["ln", "qm-kennzahlen"], staleTime: 60000, queryFn: () => selbstLesen(async () => { const x = await lnRepository.list(); return leseFehlerFuer("state:ln") ? null : lnDeckungAus(x); }) });
  const qKo = useQuery({ queryKey: ["koordination", "qm-kennzahlen"], staleTime: 60000, queryFn: () => selbstLesen(async () => vorschlaegeAus(await koordinationRepository.uebersicht({ drole: "qm", akteur: null }))) });
  const qMa = useQuery({ queryKey: ["audit", "qm-kennzahlen-mappen"], staleTime: 60000, queryFn: () => selbstLesen(async () => { const x = await auditMappeRepository.liste(); return leseFehlerFuer(AUDIT_MAPPE_KEY) ? null : x; }) });
  const mehr = useMemo(() => kennzahlenMehr({ mappen: qMa.data && qMa.data.wert, ln: qLn.data && qLn.data.wert, vorschlaege: qKo.data && qKo.data.wert, zeitraum }), [qLn.data, qKo.data, qMa.data, zeitraum]);
  const bericht = useMemo(() => parcoursKennzahlen({ nks, zeitraum, jetzt, mehr, ziel: { art: "qm", id: "qm-uebersicht", bezeichnung: "QM-Übersicht" } }),
    [nks, zeitraum, jetzt, mehr]);
  return (
    <section className="qmu-rest" data-anker="qm.kennzahlen">
      <b className="qmu-rest-t">
        {tt("Audit-Kennzahlen")} · {anzeigeTag(zeitraum.von)} – {anzeigeTag(zeitraum.bis)}
      </b>
      {frage.data === undefined && !frage.isError
        ? <p className="qmu-leer" data-anker="qm.kennzahlen.laedt">{tt("Wird geladen …")}</p>
        : null}
      <KennzahlenListe bericht={bericht} art="qmu" gesucht={qLn.isLoading || qKo.isLoading || qMa.isLoading ? "laedt" : true} />
    </section>
  );
}
