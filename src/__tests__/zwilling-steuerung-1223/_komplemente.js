// ============================================================
//  Z2-STEUERUNG (23.12.2026, clé zwilling:nach_planspiel_1223, AUS) — LA LISTE FERMÉE de ses ajouts dans src/legacy/App.jsx, que d'autres bancs
//  figent à l'octet. Paires exactes [aujourd'hui, avant], chacune trouvée EXACTEMENT une fois. Aucune ligne ajoutée ni retirée.
//  Les gardes restent entières : elles comparent le fichier SANS ces ajouts. Composée dans c2-parcours-1222/_komplemente.js.
//  L.225 : la page « Zwilling-Steuerung » choisie au chargement (AUS : celle d'hier) ; l.6130 : sa porte vers « Mein digitaler Zwilling », le `go` du menu.
// ============================================================
export const STEUERUNG_APP = Object.freeze([
  Object.freeze(["import { steuerungNeuAn } from \"../modules/zwillingNeu/steuerung/schalter.js\"; ", ""]),
  Object.freeze(["faul(()=>steuerungNeuAn()?import(\"../modules/zwillingNeu/steuerung/Eingang.jsx\"):import(", "faul(()=>import("]),
  Object.freeze(["<ZwillingReglerAnsicht meinsAuf={()=>go(\"mein_zwilling\")}/>", "<ZwillingReglerAnsicht/>"]),
]);
