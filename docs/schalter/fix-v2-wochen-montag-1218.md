# fix:v2_wochen_montag_1218 — V2 · Strategie 30/90 : die geladene Woche richtig erkennen (Montag in Berliner Zeit)

**Clé** : `read_from["fix:v2_wochen_montag_1218"] = "an"` — AUS par défaut (absente). Correctif d'un bug réel en production,
trouvé par le compte 2 (C2-RELECTURE-C2-ECRANS, B-I1). **Empfehlung: an**. Lue au client seulement par
`src/modules/v2/ansicht/zwilling/echt.js` (`wochenMontagFixAn`) ; aucune migration.

**Profil** : Geschäftsführung und Administrator — wer „Zwilling-Steuerung › Strategie 30/90 · echter Plan“ sieht (concept 8.5,
clé `concept:v2_zwilling_echt_1218`).

**Rückweg** : clé absente ou ≠ "an" → `wochenAbdeckung` rend la sortie d'hier, à l'octet (banc, copie de l'ancienne lecture).
Rien n'est écrit : retirer la clé suffit.

## Ce que fait la clé
L'app range le lundi d'une semaine (`monday`) à **minuit de Berlin** (« 2026-12-13T23:00:00.000Z » en hiver, « …T22:00:00.000Z »
en été, ou une Date en mémoire). L'écran le lisait par `slice(0, 10)` = le **dimanche UTC** : la semaine chargée était dite
« nicht gelesen » (surtout le soir à Berlin), et une Date faisait tomber le calcul. Clé AN : le lundi est lu en heure de Berlin
par `montagVon` de `src/modules/v2/anschluss/echt.js` (la lecture du moteur). Une semaine vraiment absente reste « fehlt ».

## Valeurs par défaut posées
Aucune : fuseau Europe/Berlin (celui de l'app).

## Ce que la clé ne fait PAS
Ne charge aucune semaine de plus, ne touche à aucun moteur aktiviert (seul l'écran lit autrement). **Lohn/Projekte : manuell,
auf Wunsch des Chefs.**

## Bancs (UTC et Europe/Berlin)
- `src/modules/v2/ansicht/zwilling/__tests__/wochen-montag-1218.test.js` (7) : les 5 cas de relecture-inverse-1219 (midi UTC,
  minuit d'hiver, minuit d'été, passage à l'heure d'hiver, Date) — AUS = sortie d'hier à l'octet (bug visible : « fehlt » ou
  TypeError), AN = semaine lue ; vraie absence ; 90 jours = 14 lundis.
