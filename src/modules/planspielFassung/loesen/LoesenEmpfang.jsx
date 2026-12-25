// PLANSPIEL-FASSUNG · LÖSEN — tient l'oreille ouverte tant que l'écran de la ville est là (empfang.js).
// La ville est plein écran (z 9000) : une carte de l'app ouverte par un de ses boutons (photo du Beleg, question avant de supprimer) doit passer DEVANT elle, sinon le bouton semble mort.
import { Suspense, useEffect } from "react";
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { dossierAn } from "../direkt/dossierSchalter.js";
import { loesenAnschliessen } from "./empfang.js";
const DAVOR = "body:has(.pfh) :is(.modal-bg,.datei-vorschau-bg){z-index:9650}body:has(.pfh) .modal-bg.frage-bg{z-index:9660}";
/** Die Liste von Smart, sobald die Stadt offen ist (ZWILLING-SMART-1, 25.12. ; zwilling:dossier_1225) : wilyPlattform1224/StadtListe.jsx. */
const StadtListe = faul(() => import("../../wilyPlattform1224/StadtListe.jsx"), { still: true });
export default function LoesenEmpfang() { useEffect(() => loesenAnschliessen(), []); return <><style>{DAVOR}</style>{dossierAn() ? <Suspense fallback={null}><StadtListe /></Suspense> : null}</>; }
