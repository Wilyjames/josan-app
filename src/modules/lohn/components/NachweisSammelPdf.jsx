// ============================================================
//  30.10.2026 · W2-e LOHN-MONATSENDE, AUDIT 15-M4 — « ALLE NACHWEISE DES
//  MONATS » ALS EIN PDF. Ein Knopf neben dem Einzel-PDF : je Mitarbeiter,
//  dessen Lohn für den Monat freigegeben ist, eine Seite (Baustelle). Danach
//  wie beim Einzel-PDF Verlauf und Glocke je Mitarbeiter (`nachweisErzeugt`),
//  in einem Durchgang. Logik : ../monatsende.js#sammelNachweise.
// ============================================================
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { monthLabel } from "../../../lib/dates.js";
import { lohnRepository, LOHN_FREIGABE_QK } from "../repository.js";
import { sammelNachweise, sammelFreigegebene } from "../monatsende.js";

export default function NachweisSammelPdf({ monat, sd, einsaetze, ist = {}, befund = null, quellen = {}, toast = null, regeln = null, sonderfaelle = undefined }) {
  const fq = useQuery({ queryKey: LOHN_FREIGABE_QK, queryFn: () => lohnRepository.freigaben() });
  const [laeuft, setLaeuft] = useState(false);
  const freigaben = fq.data || {};
  const anzahl = sammelFreigegebene({ sd, monat, freigaben }).length;
  const los = async () => {
    setLaeuft(true);
    try {
      const { frischeFreigaben } = await import("../sammelFrisch.js");
      const frisch = regeln ? await frischeFreigaben({ sd, monat, einsaetze, ist, befund, quellen, freigaben, sonderfaelle, ...regeln }) : { freigaben, veraltet: [] };
      if (frisch.veraltet.length) toast && toast(`${tt("Nicht im PDF — der Betrag hat sich seit der Freigabe geändert, bitte neu freigeben")}: ${frisch.veraltet.join(", ")}`, "warn");
      if (frisch.veraltet.length >= anzahl) return;
      const liste = sammelNachweise({ sd, monat, einsaetze, ist, befund, quellen, freigaben: frisch.freigaben });
      const { nachweisSammelPdfErzeugen } = await import("../nachweisSammelPdf.js");
      const datei = await nachweisSammelPdfErzeugen(liste.map((x) => x.n), { monat });
      toast && toast(`${tt("PDF erzeugt ✓")} · ${liste.length} ${tt("Nachweise")}${anzahl - frisch.veraltet.length > liste.length ? ` · ${anzahl - frisch.veraltet.length - liste.length} ${tt("ohne Baustellen-Nachweis")}` : ""}`);
      // Wie das Einzel-PDF : der Fakt nach dem Fakt (n°119), best-effort.
      for (const { ma } of liste)
        lohnRepository.nachweisErzeugt({ monat, mitarbeiterId: ma.id, name: ma.name, bereich: "baustelle", datei })
          .catch((err) => console.warn("[nachweis-sammel] Spur/Glocke", err));
    } catch (e) {
      toast && toast(tt((e && e.message) || "PDF fehlgeschlagen"), "err");
    } finally { setLaeuft(false); }
  };
  return (
    <button className="btn-ghost sm no-print" data-testid="nachweis-sammel-pdf" disabled={!anzahl || laeuft}
      title={anzahl ? `${tt("Alle freigegebenen Nachweise (Baustelle)")} · ${monthLabel(monat)}` : fq.data === undefined ? tt(fq.isError ? "Freigaben nicht lesbar — erneut versuchen" : "Freigaben werden gelesen …") : tt("In diesem Monat ist noch kein Lohn freigegeben")}
      onClick={los}>⬇ {tt("Alle freigegebenen")} ({anzahl})</button>
  );
}
