# PROMPT 2 · ULTRA — coordonné par DOK — 14.12.2026 08:05Z (budget très court : une seule mission, lecture seule)

Mêmes règles et même canal que PROMPT-ULTRA-1214.md (écrire seulement travail/ULTRA/, commit -c user.name=ULTRA -c user.email=ultra@bus,
push HEAD:coord/bus-1111 ; aucun accès prod/staging ; aucune modification de code ; RENDU commencé dès le début, complété au fil).

## Mission : vérifier la correction d'AUTO-GELD de TES défauts D2, D1, R3, R4
Branche `z1/auto-geld-1214` @ 225cfb29a7 (ou plus récent : note le sha lu). Fichiers : supabase/migrations/20261214160000_geld_autopilot_lexoffice.sql,
20261214160100_*, leurs inverses, src/__tests__/auto-geld-1214/.
Changements annoncés par AUTO-GELD :
- D2 : délai 72 Std. (décision de la propriétaire) compté depuis un repère neuf geld_lexoffice_frist (frist_ab), posé par un déclencheur
  additif trg_97 sur kraftstoff_lexoffice_belege (clés AN seulement, comparaison to_jsonb) à chaque re-Prüfung / montant / pièces / date /
  désignation / retrait / pruefen_grund / nom ; une annonce antérieure à la modification ne compte plus ; Freigabe = 72 Std. depuis une annonce valable.
  Raison de ne pas prendre greatest(eingereiht_am, aktualisiert_am) : l'Abgleich quotidien pose aktualisiert_am → plus rien ne partirait.
- D1 : l'UPDATE relit l'Einspruch. R3 : montant > 0. R4 : ordre des inverses écrit.
Questions, réponse OUI / NON + ligne citée :
1. D2a et D2b sont-ils fermés (rejoue tes deux cas) ? Un changement fait clés AUS raccourcit-il l'opposition ?
2. Le déclencheur trg_97 est-il sans effet clés AUS (rien écrit), sans DELETE, retiré par l'inverse, sans lecture de paie ni de nom ?
3. L'Abgleich sans trouvaille relance-t-il à tort le délai (il ne doit PAS) ?
4. D1 fermé ? R3 fermé ? R4 écrit ?
Rendu : travail/ULTRA/RENDU-2.md — verdict CONFORME / NON CONFORME, points avec ligne citée, défaut éventuel fichier:ligne + correction en une phrase.
