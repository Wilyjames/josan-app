// ============================================================
//  NETZ · SCÈNE DU BANC NAVIGATEUR « Automatisch ohne Schutz » (netz-schutz-liste-1202-browser.test.js ; M9, 02.12).
//  La VRAIE Steuerung (ouverte, verlauf inventé) avec le VRAI bloc NetzSchutzListe ouvert sur une liste INVENTÉE aux
//  libellés et ids les plus longs ; la VRAIE feuille de l'app ; aucun réseau.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import NetzSteuerung from "../../components/NetzSteuerung.jsx";
import NetzSchutzListe from "../../components/NetzSchutzListe.jsx";
import { STANDARD } from "../../../../lib/zwilling/reglerSimulation.js";

const LANG = "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Erstkontrolle nach dem Baustellenstart";
const M = [{ id: "qualitaet_baustelle_mit_einem_sehr_langen_kennzeichen", name: "Qualitätsprüfung und Ecota-Nachweis mit Nachhaltigkeitsbewertung",
  schritte: [{ nr: 1, funktion_id: "ausschreibung_qm", titel: LANG }, { nr: 2, funktion_id: "qm", titel: "Ergebnisdokumentationsverantwortlichkeitsübergabeprotokoll" }] }];
const VERLAUF = { format: 2, stichtag: "2026-12-02", von: "2026-11-04", tage: 28, schalter: { stufen_an: false, testmodus: true },
  einstellungen: { version: 2, werte: { ...STANDARD } }, stufen: [], ablaeufe: [], stand: "0".repeat(32),
  schutz: { "ablauf:qualitaet_baustelle_mit_einem_sehr_langen_kennzeichen": null }, feiertage: [], funktionen: [], gf_anzahl: 1,
  vorschlaege: [], aktionen: [], dossiers: [], vorgaenge: [] };
const LISTE = { stufen_an: false, anzahl: 4, liste: [
  { art: "ablauf", element: M[0].id, stufen: { starten: 3, schliessen: 3, weitergeben: 2, erinnern: 3 }, hoechste: 3, jetzt_automatisch: true },
  { art: "schritt", element: `${M[0].id}#1`, stufen: { starten: 3, schliessen: 3, weitergeben: 3, erinnern: 3 }, hoechste: 3, jetzt_automatisch: true },
  { art: "schritt", element: `${M[0].id}#2`, stufen: { erinnern: 2 }, hoechste: 2, jetzt_automatisch: false },
  { art: "signal", element: "ereignis:fuhrpark:versicherung_faellig_fuer_das_fahrzeug_mit_dem_kennzeichen_der_baustelle", stufen: { starten: 3 }, hoechste: 3, jetzt_automatisch: false }] };

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
createRoot(document.getElementById("root")).render(
  <main className="content">
    <div className="tb-modul">
      <NetzSteuerung modelle={M} funktionen={[]} start={VERLAUF} startVersionen={{ version: 2, liste: [] }} startOffen schutzListe={false} />
      <NetzSchutzListe modelle={M} start={LISTE} startOffen />
    </div>
  </main>
);
