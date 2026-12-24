// PLANSPIEL-FASSUNG · LÖSEN — ne montre rien : tient l'oreille ouverte tant que l'écran de la ville est là (empfang.js).
import { useEffect } from "react";
import { loesenAnschliessen } from "./empfang.js";
export default function LoesenEmpfang() { useEffect(() => loesenAnschliessen(), []); return null; }
