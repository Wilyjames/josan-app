# KIT M6.PERF « frise » — à jouer par M6 (SELECT seul, journal edge `logs` analytics, prod)
Même méthode et même format que travail/M6.perf/lenteur-wochenplan/edge-prod-0700-0750.txt, avec 3 différences :
1. Fenêtre : de 09:30Z jusqu'à maintenant (puis, à chaque nouvelle demande, depuis la dernière fenêtre rendue).
2. Filtre : TOUS les chemins /rest/v1/* (rpc compris), et /functions/v1/*. Seulement l'appareil du téléphone (Android, le même UA tronqué). SANS les OPTIONS.
3. Masquage : comme avant (IP, uuid, valeurs eq.), PLUS : toute clé chat:konv:* → « chat:konv:<x> », toute clé foto:* → « foto:<x> », et tout nom de personne dans une URL → « <nom> ».
Une ligne par requête : `HH:MM:SS.mmm METHODE | STATUT | chemin?requête`, triée par heure.
Si le journal porte une durée (origin_time ou autre), ajoute-la en 4ᵉ colonne ; sinon rien (la frise se lira aux écarts).
Dépôt : travail/M6.perf/frise/edge-prod-<debut>-<fin>.txt
