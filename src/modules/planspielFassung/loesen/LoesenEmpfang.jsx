// PLANSPIEL-FASSUNG · LÖSEN — tient l'oreille ouverte tant que l'écran de la ville est là (empfang.js).
// La ville est plein écran (z 9000) : une carte de l'app ouverte par un de ses boutons (photo du Beleg, question avant de supprimer) doit passer DEVANT elle, sinon le bouton semble mort.
import { useEffect } from "react";
import { loesenAnschliessen } from "./empfang.js";
const DAVOR = "body:has(.pfh) :is(.modal-bg,.datei-vorschau-bg){z-index:9650}body:has(.pfh) .modal-bg.frage-bg{z-index:9660}";
export default function LoesenEmpfang() { useEffect(() => loesenAnschliessen(), []); return <style>{DAVOR}</style>; }
