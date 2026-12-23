# A5 · Mitteilungen, Chat, cloche — fiche

Branche `c4/app-a5-mitteilungen-1223`, partie de `c4/app-entiere-tete-1223` @ c66425ea737. Tête : **9563903711d**.

## Trouvé et corrigé
1. **Lot 1 (9983052f36e)** : Umfrage, Termin ou Sprachnachricht comme premier message d'un fil était refusé (403). Le fil naît maintenant d'abord. La carte se montre tout de suite et se vote aussi dans le fil du jour. Aucune clé, rien au serveur.
2. **Lot 2 (9563903711d)** : un message privé écrit depuis une Baustelle n'arrivait nulle part chez le collègue (ni ligne, ni pastille, ni cloche). Il a maintenant sa ligne dans Team, compte dans la pastille et dans « Neu in Team », et le clic d'une cloche ouvre CE fil (« Neue Mitteilung » ouvre la Disposition).
3. **Lot 2, cause cachée** : le serveur coupe l'identifiant d'une cloche à 160 signes. Pour un message privé, le destinataire, écrit à la fin, tombait : cloche refusée. L'identifiant est raccourci quand il est trop long.

## À poser (COORD2 seul)
`supabase/migrations/20261223540000_a5_glocke_privat_baustelle_1223.sql`, retour `supabase/rollback/20261223540000_a5_glocke_privat_baustelle_1223_inverse.sql`.
Elle remplace une fonction (`glocke_kollegen_sachverhalt`), sans table ni donnée. Elle s'arrête si le corps en place n'est pas celui de 20261121030000 (md5 4262733281895459d13b72e375c9be13).
Sans elle, le lot 2 marche sauf la cloche du message privé d'une Baustelle, qui reste refusée comme aujourd'hui.

## Preuves
App montée sur données inventées, tableau `inventaire/A5-MITTEILUNGEN.md`, images `prets/bilder-A5-MITTEILUNGEN/`. Le lot 1 n'a été regardé qu'à 390 ; le lot 2 à 360, 390 et 1440.

## Reste
- Lot 1 à regarder à 360 et 1440.
- Chaque type de cloche : le clic mène-t-il au bon écran pour chaque profil ? À vérifier : `kraftstoff`, `notifications`, `gfcockpit`, `koord`, `diagnose`, `heute`, `tagesbericht`.
- Lien d'un push, double cloche, Postfach, écran Mitteilungen du bureau, chats du bureau, Schwarzes Brett, Alle Mitarbeiter, Gruppen, réglages, vitesse.
