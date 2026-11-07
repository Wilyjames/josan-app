# PREUVE — coord/dispoteam-wache1 6ddc32192 (RENDU B.dispo 20261107T071526Z) : ACCEPTÉ

Base : coord/hotfix-accueil d813a7632. Un fichier, +40 : la migration neuve `20261107140000_dispoteam_gruppe_klassen.sql`. patch-id `38b45829ee7a`, égal à l'annonce.

## Lecture
- La migration ne contient qu'un `insert … on conflict do update` dans public.tabellen_klassen. Pas de table, de fonction, de droit, de DELETE, ni de donnée touchée. Elle est rejouable.
- **ordnung** : il correspond aux clés étrangères de 150100, que j'ai relues.
  - _nachrichten → profiles (l.25) : 1.
  - _stumm → profiles (l.49) : 1.
  - _vermerke et _reaktionen → _nachrichten (l.33 et l.41) : 2.
  - Le calcul est celui de 20260912270000:146 (profondeur des clés étrangères).
- **Classe betrieb** pour les quatre : cohérente avec le précédent sakra_kanal_nachrichten et sakra_kanal_lesungen (betrieb).
- **Décision C.rel-dt sur _stumm en betrieb : JUSTE.**
  - La sourdine est une préférence d'une personne, posée en exploitation, sur un fil que la sortie d'usine vide. Elle repart donc à neuf avec lui.
  - Ce n'est pas `system` : elle est liée à une personne, pas à un appareil (comparer avec push_subscriptions).
  - Ce n'est pas `referenz` : ce n'est pas un paramétrage de la maison.

## Mesures (arbre jetable = union t24 230a0fd51 + 6ddc32192)
- Merge : seul le conflit déjà connu, hérité (hygiene-base).
- **wache1 rouge → vert** : sans 140000, 1 failed (les 4 dispo_gruppe_*) ; avec, 8/8.
- Bancs du catalogue (tabellen_klassen, KOMPLETT_LEEREN, Werksreset), pglite dispoteam et droits-fuites avec glocke-zwei-masken : 58 fichiers, **1006/1006**.
- Mutant : `ordnung` 2 → 0 sur _vermerke **SURVIT** (338 tests verts). Aucun banc ne tient l'ordnung des tables neuves.

## Mineur
- m-w1 : l'ordnung est juste, mais non banqué. La sortie d'usine ne détecterait pas un enfant classé au même rang que son parent.
