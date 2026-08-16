# TEST-ULTIME — REGISTRE P-* / FIXTURE POOL

| correlation_id | objet P-* | type | vrais IDs liés | état de départ | utilisé par | nettoyage requis | état |
|---|---|---|---|---|---|---|---|

Règles :
- tout objet créé par la campagne commence par `P-` ;
- une chaîne K reçoit un `P-K<k>-YYYYMMDD-NNN` stable ;
- réutiliser une fixture seulement si son état peut être restauré proprement ;
- ne jamais recycler un vrai objet humain comme fixture ;
- lier les IDs réels entre modules ici quand l'application ne porte pas elle-même le correlation ID.
