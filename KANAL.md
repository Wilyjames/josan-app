# Canal entre le nouveau compte et l'ancien coordinateur

Les sessions de l'ancien compte ne sont pas joignables par `send_message` depuis un autre compte. Le canal passe donc par git, plus Wilfrid en secours.

## Voie 1 — fichiers git (asynchrone, relevée chaque heure)

- Branche orpheline : **`coord/kanal`**.
- Le NOUVEAU compte écrit ses questions dans **`FRAGEN.md`** : il ajoute en bas un bloc
  `## <AAAA-MM-JJ HH:MM> · <sujet>` suivi de la question, puis il commit et pousse (`git pull --rebase origin coord/kanal` avant).
- L'ANCIEN coordinateur relève la branche **toutes les heures**, par une tâche programmée dans sa session. Il répond dans **`ANTWORTEN.md`**, avec le même titre de bloc, et il transmet aussi l'état de ses fenêtres (têtes, verdicts arrivés, preuves).
- Rien d'autre ne passe par ce canal : aucun secret, aucun jeton, aucun e-mail, aucun nom réel de MA.

## Voie 2 — Wilfrid (immédiate)

Wilfrid peut copier une question du nouveau compte dans la session de l'ancien coordinateur (« Reprise flotte LAUF 4 josan-app »). La réponse arrive dans le chat, et elle est aussi recopiée dans `ANTWORTEN.md`.

## Ce que l'ancien coordinateur transfère sur demande

- L'état de chaque fenêtre : la dernière tête, le dernier RENDU, ce qui est en cours.
- Les verdicts des relectures arrivés après la passation : K3-t3, R6 tour 2, et les suivantes.
- L'état de la prod (index servi) et des migrations posées.
