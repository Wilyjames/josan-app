// M8.planung · nuit 21.11.2026 · lot n°97 (la semaine GARDÉE en file n'est pas annoncée en échec) — LES 2 ENDROITS DE
// MaPlan.jsx : `wocheFehlerMeldung` ajouté à l'import du n°72, et le `catch` de `wocheOk` (le toast).
// Joué AVANT le delta du n°72 (il ramène d'abord l'import à sa forme du n°72). maplan-e1.json n'est PAS régénérée.
export const N97_MAPLAN_TEXT = [
  { neu: " import { antwortFehlerMeldung, wocheFehlerMeldung } from \"../bestaetigung/kollisionGehalten.js\";",
    alt: " import { antwortFehlerMeldung } from \"../bestaetigung/kollisionGehalten.js\";", anzahl: 1 },
  { neu: "catch(err){toast(...wocheFehlerMeldung(err));}   /* n°97 (21.11) : semaine GARDÉE en file (Kollision veraltet) → la phrase d attente ; toute autre erreur : toast(err.message,\"err\") comme avant */",
    alt: "catch(err){toast(err.message,\"err\");}", anzahl: 1 },
];
