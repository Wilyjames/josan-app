// M10-V5 (04.12) porte visuelle, lot T10 (clé zwilling:lernen_komplett_1204) : la scène « Apprendre complet », + la carte
// « Entlastung » du QV-2 (zwilling:qv2_entlastung_1203, déjà AN) que T10 complète, + les clés de PROD.
import "../../../modules/tagesbericht/__tests__/browser/zwilling-lernen-komplett.jsx";
import { prodKarte } from "./_v5-prod.js";

prodKarte({ "zwilling:qv2_entlastung_1203": "an" });
