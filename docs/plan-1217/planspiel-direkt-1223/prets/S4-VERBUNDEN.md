# S4-VERBUNDEN : « Verbunden » et « Herkunft » partout, Audit-Probe dans le groupe SMART

- Branche `c4/smart-josan-verbunden-1223` @ 61f45fff727aa5ef04977063b2eae05383b68023
- Base : S7-EINS (`e783488af57`, sur c8df5beecde), puis **la tête `c4/zwilling-smart-tete-1223` @ 9e00eb3b0ba réunie dedans, conflits réglés** : elle se prend telle quelle.
- Clé : `josan:zwilling_eins_1223` (S7), seulement lue. Éteinte = l'écran d'hier. Aucune migration, aucune clé neuve, rien de posé ni d'allumé.

## Lot 1 : Verbunden, les huit objets
- Personne, Baustelle, Schicht, LN, Fahrzeug, Monat, Dossier, Dokument : même volet, mêmes mots. Ce qui est relié est en haut ; ce qui ne l'est pas tient en une ligne. Non lu se dit « nicht gelesen ».
- Un clic mène à la chose même : le Kasten ouvert dans le plan, la carte du LN, le dossier, l'Akte. Si le profil n'a pas l'écran, la ligne n'est pas cliquable.
- Les sources se lisent à l'ouverture du volet, pas avant, et se mettent à jour sans recharger.
- Paie d'une personne : ni lue, ni montrée. « im Lohn ansehen » est un lien, pour qui a déjà cet écran.

## Lot 2 : Audit-Probe
- Une vraie vue « Audit-Probe » au groupe SMART, pour les six profils qui ont déjà le droit (`sonder.smart_radar`). Avant : trois profils, et le lien ouvrait l'Audit-Mappe. La Mappe reste dans QUALITÄT.
- Une probe lancée dans l'Akte y apparaît sans recharger. Elle demande aussi `smart.radar_lage`.

## Lot 3 : Herkunft
- « Warum? » en plus sur : Gewinn (Zahlen-Cockpit), Marge (Rentabilität), Unterkunft-Fälle, Radar, et le volet Verbunden. Au téléphone, l'appui long sur le nombre l'ouvre aussi.

## Vu dans l'app montée (base inventée, clés de la prod)
- Direction : huit objets à 360 et 768 clair, 360 et 1440 sombre ; clics vérifiés ; aucun débordement, cibles d'au moins 44, aucune erreur de page. Clé éteinte à 360 : l'ancien volet. Audit-Probe : direction et QM, puis Projektmanager plus tôt dans la journée. Warum : 360 et 1440.
- Fait sur 6151bac ; pas rejoué après la dernière réunion avec la tête (61f45ff), qui n'a apporté que le code des autres lots.
- Vitesse, téléphone, CPU ×4 : volet lisible en 1,5 à 1,6 s joué seul ; une fois 2,01 s avec un second essai en parallèle. L'ancien volet : 1,2 s dans le même essai (avec un second en parallèle). Premières lignes, joué seul : 0,7 à 1,0 s pour les deux. Pas plus rapide que l'ancien, donc, mais bien plus complet.

## Tests
- Garde de la maison, 1103 fichiers, UTC, sur 6151bac : **23 rouges, les 23 de la tête 1132842ae39 seule** : comparés un par un, messages identiques sauf le compte de `audit-schirm-rendu`, qui a un écran de plus des deux côtés (le mien, déclaré). Aucun n'est de ce lot.
- Mes ajouts dans les fichiers épinglés, jugés sans les autres lots : 368 verts sur 368.
- Europe/Berlin, mes dossiers et leurs voisins : 12640 verts, 3 rouges : deux de la tête, un délai dépassé sous charge (vert au rejeu en UTC).
- Après la dernière réunion, dossiers touchés en UTC : 4148 verts, 2 rouges, tous deux de la tête.
- **Pas joués** : la garde entière en Europe/Berlin ; la grande série après la dernière réunion ; les autres profils à l'écran ; l'appui long sur un vrai téléphone.

## Ce qui n'est pas parfait
- **Blocages de plus de 200 ms** : il en reste à l'ouverture depuis Stammdaten (0,4 à 0,8 s, CPU ×4). La grande table de cet écran en est la cause ; l'ancien volet en a autant. La règle n'y est pas tenue.
- « Was wäre, wenn » n'est pas étendu à d'autres nombres : toujours seulement dans la Lage.
- Dossier : le volet ne montre que ce que le dossier contient ; chaîne et participants y sont souvent vides.

## Rouges de la tête, à rendre à leurs lots (pas de moi)
`audit-gesten-und-gardes` ①, `audit-schirm-rendu` ⑨ (`smart/RelaisVoll` à déclarer), `dossier-audit-3-1219` ③, `b6bis-wa-leser-garde` ③, `k436-gemeldet` ②, `q9-textes-garde` ① et ②, `factice-erreichbar`, `n124-keine-systemfenster` ①, `neu-unten-1221` ④, `wortlaut-477` ③, `praefixliste` (deux), `entete-alle-1058-c` (Lage ; deux autres : délai sous charge), et les cinq gardes d'épinglés `ecrans-echt-1218`, `ecrans-172-1217`, `dossier-warum-1219`, `mz-1218`, `warum-1218` (AssistentFrage.jsx d'abord). `p057` (deux) était déjà rouge à e783488af57.

## Fichiers hors de ma zone
`App.jsx` (8 lignes complétées, aucune ajoutée), `AkteAnsicht`, `LohnBereich`, `BoxKarte`, `Lage`, `GfCockpit`, `StatistikBereich`, `VerbundenTiroir`. Bancs : liste fermée `src/__tests__/smart-verbunden-1223/`, et mes ajouts nommés dans ceux qui épinglent ces fichiers.

## Images
`compte4/captures/zwilling-1223/S4-*` ; « vorher » : pour Verbunden, clé éteinte ; pour Audit-Probe, avant d'avoir lancé la probe.
