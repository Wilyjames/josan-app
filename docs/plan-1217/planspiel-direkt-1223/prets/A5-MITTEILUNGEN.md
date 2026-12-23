# A5 · Mitteilungen, Chat, cloche — fiche

Branche `c4/app-a5-mitteilungen-1223`, partie de `c4/app-entiere-tete-1223` @ c66425ea737. Tête : **085bbca8fd0** (tête réunie 78803576bb2 fusionnée, gardes réparées en 01f7294d501).

## Trouvé et corrigé
1. **Lot 1 (9983052f36e)** : Umfrage, Termin ou Sprachnachricht comme premier message d'un fil était refusé (403). Le fil naît maintenant d'abord. La carte se montre tout de suite et se vote aussi dans le fil du jour. Aucune clé, rien au serveur.
2. **Lot 2 (9563903711d)** : un message privé écrit depuis une Baustelle n'arrivait nulle part chez le collègue (ni ligne, ni pastille, ni cloche). Il a maintenant sa ligne dans Team, compte dans la pastille et dans « Neu in Team », et le clic d'une cloche ouvre CE fil (« Neue Mitteilung » ouvre la Disposition).
3. **Lot 2, cause cachée** : le serveur coupe l'identifiant d'une cloche à 160 signes. Pour un message privé, le destinataire, écrit à la fin, tombait : cloche refusée. L'identifiant est raccourci quand il est trop long.

4. **Lot 3 (2c55740f8b4)** : au bureau, le clic d'une cloche Tagesbericht, Tagesberichte Team, Mein Zwilling ou Kraftstoff ouvrait « Finanzen » ou « Monat ». Il ouvre maintenant l'écran nommé, si cet écran est au menu de la personne. Droits inchangés.
5. **Lot 4 (c492bb7bf89)** : au bureau, « Neue Nachricht: <Baustelle> » s'arrêtait sur « Wähle einen Chat aus ». La conversation s'ouvre.
6. **Lot 5 (4a624e17d72)** : « Neuer Aushang » ouvre le Schwarzes Brett, au bureau et chez le Mitarbeiter, au lieu de la liste.
7. **Lot 6 (71a14393ef4)** : le clic relit le fil qu'il ouvre. Quand le temps réel est coupé, le message annoncé manquait.
8. **Lot 7 (085bbca8fd0)** : « Pflichtdokument geprüft » ouvre le Plan (Lohn, Einsatzleitung) et l'alarme KV-Spiegel ouvre le Verlauf (Geschäftsführung), car ces personnes n'ont pas l'écran visé. Droits inchangés.

## À poser (COORD2 seul)
`supabase/migrations/20261223540000_a5_glocke_privat_baustelle_1223.sql`, retour `supabase/rollback/20261223540000_a5_glocke_privat_baustelle_1223_inverse.sql`.
Elle remplace une fonction (`glocke_kollegen_sachverhalt`), sans table ni donnée. Elle s'arrête si le corps en place n'est pas celui de 20261121030000 (md5 4262733281895459d13b72e375c9be13).
Sans elle, le lot 2 marche sauf la cloche du message privé d'une Baustelle, qui reste refusée comme aujourd'hui.

## Preuves
App montée sur données inventées, tableau `inventaire/A5-MITTEILUNGEN.md`, images `prets/bilder-A5-MITTEILUNGEN/`. Lots 1 et 2 regardés à 360, 390 et 1440. Lots 3, 6 et 7 : adresse et texte lus dans l'app, sans image. Lot 4 : 1440 et 390. Lot 5 : bureau à 1440, Mitarbeiter à 390.

Vérifié juste, rien à corriger : une cloche par personne pour un message de Baustelle, d'Abteilung, de groupe, d'« Alle » et pour une Mitteilung ; lire une conversation retire toutes ses cloches ; l'adresse ouverte par un push (`/?notif=`) mène au bon écran, au bureau et chez le Mitarbeiter. Aucun vrai push n'a été envoyé : l'arrivée sur un vrai téléphone n'est pas prouvée.

## Question pour Proprietaire
Un message d'un Mitarbeiter à la Disposition ne fait sonner personne au bureau. Il se voit seulement dans les compteurs (Lage, Kommunikation). Faut-il une cloche, et pour qui ? Rien n'a été changé ; COORD4 pose la question.

## Reste
- Baustellen-Postfach, réglages des Mitteilungen, vitesse : pas encore regardés.
- Les autres types de cloches n'ont été comparés au menu que par lecture automatique du code, sans clic.
