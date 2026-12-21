# Interrupteur `read_from["abschluss.laufender_monat_zu"]` — FAUTE-A2-partiels-20 (M2.a2-durch, 13.11.2026, OUI M1 …4q8n)

Code : `src/modules/abschluss/repository.js` (`schliessen` ; `LAUFENDER_MONAT_ZU_SCHALTER` en fin de fichier).
Banc : `src/__tests__/m2-a2-durch-1113/laufender-monat-zu-schalter.test.js` (AUS, EIN mois courant, mois passé, mois futur, jour de Berlin).
Aucune migration. Côté client seulement.

## Ce que c'est
L'écran refuse « Monat schließen » tant que le mois court (AUD-D16-G5-002). La porte du dépôt, elle, acceptait le mois courant (Q15) : un appel direct, un second onglet ou un geste de fond pouvait fermer un mois qui reçoit encore ses Schichten.

## AUS (défaut)
La porte d'avant, mot pour mot : le mois courant se ferme, le mois futur est refusé. Les épingles `agenten-axe-r05-a5` ② et `rev-1111-zweiter-gang` T2 restent vraies.

## EIN
- Mois courant (jour de Berlin) : refus « Monat schließen — erst nach dem Monatsende möglich » (le texte de l'écran). Rien n'est fermé.
- Mois passé : se ferme comme avant.
- Mois futur : refus d'avant, inchangé.

## Qui perd quoi
Master / GF : ne peut plus fermer le mois en cours par un autre chemin que l'écran — l'écran le refusait déjà. Une fermeture de fond (`hintergrund`) du mois courant est refusée aussi. Aucun autre rôle ne change.

## Basculer
`… value || '{"abschluss.laufender_monat_zu":"an"}'::jsonb …` ; retour : `value - 'abschluss.laufender_monat_zu'`.
Pas de texte neuf : la phrase existe déjà à l'écran.
