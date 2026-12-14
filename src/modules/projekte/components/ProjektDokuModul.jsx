// ============================================================
//  DOK · PROJEKT-DOKUMENTATION (14.12.2026) — l'onglet « Dokumentation » du MODULE Projekte (ordre Z1, Q1 :
//  « un nouvel ONGLET Dokumentation dans le module Projekte »). Clé projekte:dokumentation_1214.
//   - monté SEULEMENT quand l'onglet est choisi (ProjekteBereich : `pjGruppe === "dokumentation" && …`, import
//     paresseux) ; AUS : l'onglet n'existe pas, ce fichier n'est jamais chargé ;
//   - le projet se choisit dans le bandeau : d'abord les projets à plusieurs Baustellen (Offenbach en tête) ;
//   - puis le MÊME écran que la section du projet ouvert (ProjektDokumentation) : Baustellen, KW, erzeugen, signer, PDF.
//  Ses propres hooks vivent ici — ProjekteBereich.jsx n'en reçoit aucun.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import ProjektDokumentation from "./ProjektDokumentation.jsx";
import { dokuProjektListe } from "../projektDoku1214.js";
import "./projektDoku.css";

export default function ProjektDokuModul({ projekte = [], weeks = [], nachtraege = [], drole, toast = null }) {
  const liste = useMemo(() => dokuProjektListe(projekte, weeks), [projekte, weeks]);
  const [wahl, setWahl] = useState(null);
  const gewaehlt = liste.find((x) => x.projekt.id === wahl) || liste[0] || null;
  return (
    <div className="pd-modul" data-pj-teil="dokumentation" data-testid="pd-modul">
      {gewaehlt ? (
        <ProjektDokumentation key={"doku-modul-" + gewaehlt.projekt.id} projekt={gewaehlt.projekt} weeks={weeks}
          nachtraege={nachtraege} drole={drole} toast={toast}
          projektWahl={{ liste, onWahl: (id) => setWahl(id) }} />
      ) : (
        <section className="sec pd" data-testid="pd-modul-leer">
          <div className="sec-b pd-b"><div className="pd-leerkarte"><LinienIcon name="doc" size={28} />
            <p className="pd-leer-titel">{tt("Noch kein Projekt")}</p>
            <p>{tt("Sobald ein Projekt angelegt ist, entsteht hier sein Wochenbericht je Baustelle.")}</p>
          </div></div>
        </section>
      )}
    </div>
  );
}
