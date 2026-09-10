# Archive des sondes Lohn de la campagne v6

Ces dix-huit sondes lisaient le mois d'août 2026 des témoins P-R01-*, T4-MA-STORNO et T14-MA-B tel que la campagne v6 l'avait construit en production, semaine après semaine. Le reset d'usine de la production, avant la mise en service, a effacé ce mois partout, et aucune photo n'en subsiste. Rejouées sur staging le 10.09.2026, elles rendaient rouge par cécité d'instrument, sans rien dire de l'application.

Décision du 10.09.2026 : elles quittent le dossier des sondes jouées et restent ici, lisibles, pour ce qu'elles documentent des règles de la paie. Le lanceur ne lit que les fichiers `*.schirm.mjs` du dossier `proben` lui-même, jamais un sous-dossier.

Ce qui les remplace : les sondes `vt10f-*` jouées sur le monde VT10F versé dans staging par `scripts/v10/balayage/semis-staging.mjs`, avec `src/__tests__/vt10f/welt/orakel.json` comme référence de chaque montant.
