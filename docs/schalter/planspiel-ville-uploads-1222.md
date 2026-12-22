# `planspiel:ville_uploads_1222` — Planspiel · der Weg der Belege, vom Handy bis zur Ablage

**Clé** : `read_from["planspiel:ville_uploads_1222"] = "an"` — livrée AUS (absente). Clé client seulement. Paquet K4 (compte 4), ligne de recette H.4.
**Empfehlung: an** — ordre du Chef du 22.12.2026 : les uploads, Belege, Fotos et documents d'aujourd'hui, visibles dans les bâtiments.

**Profil** : Alle Profile, die das Planspiel öffnen und das Gebäude sehen dürfen. Eine Quelle wird nur gelesen, wenn das Profil ihren Bildschirm öffnet; sonst « nicht gelesen ». Kein Recht wird erweitert.

**AN** (`src/modules/planspiel1215/host/plan1222/ville-uploads/`) : sous l'intérieur d'un lieu qui reçoit des fichiers, un bâtiment ouvert, dessiné comme les intérieurs, avec quatre pièces reliées par le chemin :
Eingang (erhalten) → Zuordnung (zugeordnet) → Prüfung (geprüft) → Ablage (angenommen).
- Chaque Beleg se tient là où il attend ; beaucoup de Belege d'un même chemin = un paquet avec son nombre ; un Beleg refusé est devant une porte fermée, avec la raison.
- Toucher un objet : sa fiche (son chemin depuis le téléphone, ce qui manque, qui prüft, depuis quand) et le bouton vers le vrai écran.
- Les étapes viennent du moteur de l'app (`v2/dossier/belegStand.js`) ; une étape que l'app n'a pas pour ce chemin est dite, jamais sautée.
- Source pas lue : « nicht gelesen ». Chemin que l'app ne sait pas compter : dit en toutes lettres. Jamais un faux 0.
- Lot 2 · du téléphone au bureau : un bâtiment ouvert relit la source touchée dès que l'app sonne (canal déjà existant, au plus toutes les 2 s) et dit « Gerade angekommen: … ». Canal coupé : une relecture par minute. LN per E-Mail, Bautagebuch et Verbandbuch : à la prochaine ouverture ou relecture de la ville.
- Lot 2 · Einsatzleitung : son bureau montre les Belege des Anträge et de la Kommunikation (ces deux domaines n'ont pas de maison à eux dans la ville).
- Lot 2 · « Beleg · Stand » (`concept:v2_beleg_stand_1220`, Dossier et gares) reçoit les vraies pièces qui ont les quatre étapes (LN, Rückgabe, Material, Nachtrag), douze au plus, ce qui attend d'abord ; le reste est compté, le non lu est nommé.

**Jamais montré** : nom d'une personne, nom de fichier, montant, motif d'une absence, paie. Aucun fichier n'est ouvert, rien n'est écrit.

**Standardwerte** : clé absente = AUS = la ville d'hier, rien n'est chargé ni lu.

**Rückweg** : clé absente ou ≠ "an", puis rouvrir le lieu. SQL : `update public.app_config set value = value - 'planspiel:ville_uploads_1222' where key = 'read_from';` Rien ne reste.

**À allumer avec** : rien d'obligatoire. `planspiel:innen_modell_1222` dessine l'intérieur au-dessus avec les mêmes murs.
