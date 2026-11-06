# Lot notfall-sakra, partie A (« Kontakt öffnen ») — CLOS (écrit par le coordinateur)

- Branche `claude/kind-franklin-29ztsw`, tête **a569f7168**, ACCEPTÉE en tour 2 (preuve `coord/preuves-anrufen`, PREUVE-T2.md).
- Contenu :
  - plus aucun numéro dans la cloche ; un bouton « Kontakt öffnen » ouvre les conversations ;
  - l'appel se fait depuis la conversation, et le numéro vient des Stammdaten ;
  - les numéros invalides sont refusés.
- Elle est dans le déploiement `k3/deploy-t21`.
- Ses 6 erreurs ESLint sont corrigées dans `coord/anrufen-glocke` (7700228ac) ; ses mineurs n1, n2 et n3 sont faits dans anrufen-glocke.
- La partie B (le bouton d'appel dans la cloche Dispo, avec la migration 140200) est le lot **anrufen-glocke**.
