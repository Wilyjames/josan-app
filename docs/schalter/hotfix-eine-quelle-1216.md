# hotfix:eine_quelle_1216 — une seule source pour les chiffres de la chaîne (FIX-CHIFFRES, audit 4 point 4 ; audit 1 G4, G7, G8 — 16.12.2026)

**Clé** : `read_from["hotfix:eine_quelle_1216"] = "an"` — AUS par défaut (absente).
Module pur : `src/modules/zwillingRegler/quelle/zahlenQuelle1216.js` (`eineQuelleAn`, `wocheQuelle`, `engpassEinheitlich`,
`ENGPASS_REGEL`, `gliedZahl`, `gewichtAnzeige`, `letzteWocheAnteile`). Banc d'égalité entre les écrans :
`src/__tests__/fix-chiffres-1216/gleichheit-1216.test.js`.

**Rückweg** : clé absente ou ≠ "an" → aucun écran ne lit la source : l'app d'aujourd'hui, à l'octet. Retour : retirer la clé.

## Le choix

Trois moteurs mesuraient la même chaîne (stundenKette.wocheMessen, kettePremium/wahrheit.ketteBerechnen,
leitstand/kette.ketteVoll). Source retenue : **la mesure du Leitstand** (`leitstandRechnen` : ketteVoll avec la vérité `wahr`,
l'historique, l'ajustement des pertes, le Soll, le goulot du Soll, les poids). Les autres écrans lisent ici :

| # | Écran | AVANT | APRÈS |
|---|---|---|---|
| G8 | Kette der Stunde (Regler › Ziele, Kette) | goulot = plus grande perte | LE goulot : le plus loin sous son Soll (Std.), sinon la plus grande perte ; la règle est écrite sous le chiffre |
| G8 (lot 10) | Leitstand premium (en-tête « liegt am weitesten unter seinem Soll » / « verliert die meisten Stunden », maillon marqué) | Q1 : sous le Soll seulement, sinon aucun ; sans Q1 : la plus grande perte, Soll ignoré | la même règle que la source (`engpassEinheitlich`) : `leitstandPremium/modell.js` |
| G7 | Regler › Glieder | « letzte Woche » = la dernière semaine où CHAQUE maillon était mesuré (semaines mélangées) | une seule semaine close, la même pour tous, avec sa KW ; un maillon non mesuré cette semaine : « nicht gemessen · KW n » |
| G4 | Mein Regelkreis › « Gewicht im Gesamtziel » | recalculé (autre fenêtre, sans Soll), arrondi entier (40 %) | le poids du Leitstand (même fenêtre, même Soll), 1 décimale (25,3 %) |
| 1.2 | Lage › « Übung mit der Vorwoche », « Die langsamen Takte » | ketteVoll sans `wahr` | la même mesure que le Leitstand |
| B2 | Planspiel | (à brancher par PLANSPIEL-KORREKTUR) | `wocheQuelle(...)` : Ist prouvé + offen à part, KW, goulot et règle |

Paie : rien lu, rien écrit. Fichiers existants : lignes complétées, aucune ajoutée.
