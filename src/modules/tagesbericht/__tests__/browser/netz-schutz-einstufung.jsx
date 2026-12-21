// ============================================================
//  NETZ · SCÈNE DU BANC NAVIGATEUR « Einstufung » (netz-schutz-einstufung-1202-browser.test.js ; M9, 02.12).
//  La VRAIE Steuerung (ouverte, verlauf inventé) avec le VRAI bloc NetzSchutzEinstufung ouvert sur une liste INVENTÉE aux
//  libellés et ids les plus longs, une question « frei » ouverte, une ligne périmée et une ligne « frei » (relecture M3) ;
//  la VRAIE feuille de l'app ; aucun réseau.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import NetzSteuerung from "../../components/NetzSteuerung.jsx";
import NetzSchutzEinstufung from "../../components/NetzSchutzEinstufung.jsx";
import { STANDARD } from "../../../../lib/zwilling/reglerSimulation.js";

const LANG = "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Erstkontrolle nach dem Baustellenstart";
const M = [{ id: "qualitaet_baustelle_mit_einem_sehr_langen_kennzeichen", name: "Qualitätsprüfung und Ecota-Nachweis mit Nachhaltigkeitsbewertung",
  schritte: [{ nr: 1, funktion_id: "ausschreibung_qm", titel: LANG }, { nr: 2, funktion_id: "qm", titel: "Ergebnisdokumentationsverantwortlichkeitsübergabeprotokoll" }] }];
const VERLAUF = { format: 2, stichtag: "2026-12-02", von: "2026-11-04", tage: 28, schalter: { stufen_an: false, testmodus: true },
  einstellungen: { version: 2, werte: { ...STANDARD } }, stufen: [], ablaeufe: [], stand: "0".repeat(32),
  schutz: { "ablauf:qualitaet_baustelle_mit_einem_sehr_langen_kennzeichen": "neu" }, feiertage: [], funktionen: [], gf_anzahl: 1,
  vorschlaege: [], aktionen: [], dossiers: [], vorgaenge: [] };
const DATEN = { an: false, anzahl_offen: 4, klassen: {}, offen: [
  { art: "ablauf", element: M[0].id, version: 0, schutz_jetzt: null },
  { art: "schritt", element: `${M[0].id}#1`, version: 0, schutz_jetzt: "kunde" },
  { art: "schritt", element: `${M[0].id}#2`, version: 0, schutz_jetzt: null },
  { art: "signal", element: "ereignis:fuhrpark:versicherung_faellig_fuer_das_fahrzeug_mit_dem_kennzeichen_der_baustelle", version: 0, schutz_jetzt: "geld" },
  { art: "schritt", element: `${M[0].id}#3`, version: 7, kategorie: null, vorher: "unumkehrbar", schutz_jetzt: "signatur" },   // périmée (modèle changé)
  { art: "signal", element: "glocke:material_nicht_erhalten_zurueckgezogen_mit_einem_noch_laengeren_kennzeichen", version: 3, kategorie: "frei", schutz_jetzt: null }] };   // frei : descendre

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
createRoot(document.getElementById("root")).render(
  <main className="content">
    <div className="tb-modul">
      <NetzSteuerung modelle={M} funktionen={[]} start={VERLAUF} startVersionen={{ version: 2, liste: [] }} startOffen schutzListe={false} />
      <NetzSchutzEinstufung modelle={M} start={DATEN} startOffen startWahl={{ [`ablauf:${M[0].id}`]: "frei", [`schritt:${M[0].id}#2`]: "unumkehrbar" }} startFrage={`ablauf:${M[0].id}`} />
    </div>
  </main>
);
