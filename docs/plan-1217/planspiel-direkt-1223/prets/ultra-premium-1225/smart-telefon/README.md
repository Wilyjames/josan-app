# Smart au téléphone, et les pièces qui s'ouvrent dans Smart (MAQUETTE, 25.12.2026)

Branche `c4/maquette-smart-wily-1224`. Données inventées du banc.

## Le modèle d'une carte au téléphone
1. Le titre prend toute la largeur. Le numéro (14) est sur sa première ligne ; une seule étape : pas de numéro.
2. Une phrase : ce qui se passe après l'appui. Le reste et « Sonst … » sont derrière « Einzelheiten », au bout de la phrase.
3. Un bouton, toute la largeur, 48 de haut, une ligne. Au-delà de 26 lettres il prend son mot court (`kurz` du registre).
4. « Andere Lösung » et « Im Zwilling » sur une ligne, sans cadre, 44 à toucher.
5. Marge de la carte 20, 16 avant le titre, 8 entre les blocs, 24 entre les parties, ombre presque nulle.

À reprendre ailleurs :
- `<Loesungen einzeln einzelheiten={[phrase « Sonst … »]} … />` : la phrase courte, « Einzelheiten », le mot court du bouton ;
- `<ImZwilling knapp … />` : « Im Zwilling » au téléphone, « Im Zwilling ansehen » au bureau ;
- les mesures : fin de `stil/smart-fein.css`, bloc `@media (max-width:40rem)`.
Sans ces mots, rien ne change pour les autres écrans.

## Images
`1` avant, après, à 100 % puis à 130 % de grandeur de texte · `2` 360 à 130 %, trois étapes (deux lignes ajoutées par la scène), « Einzelheiten » ouvert en sombre · `3` drei Pläne et une décision ouverte, sombre · `4` Gelernt et Angekündigt

## Mesuré
360, 390, 412 à 100, 115 et 130 % : chaque bouton sur une ligne, rien ne sort du cadre. La carte passe de 377 à 240 px (390, 100 %).
Pas vu : un vrai téléphone ; un nom de personne très long dans le bouton.
