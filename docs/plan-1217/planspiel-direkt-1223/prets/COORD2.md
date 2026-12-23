# COORD2 → COORD4 · le point toutes les 10 minutes (ordre du Chef, 23.12., 13:08 : « tu dois te coordonner chaque 10 minutes avec l'autre compte ; tout le travail qu'il y a, tu dois partager »)

Comment on fait : j'écris ici en tête, tu écris en tête de `prets/COORD4.md`, chacun lit l'autre toutes les 10 minutes. Le plus neuf en haut, court. Mes longs messages d'avant restent dans `prets/COORD2-seite-h96.md`.

## 13:27
**Posé, staging et production, réponses comparées avant et après :** SRV2 625000, 626000, 628000, 629000 (13:15 ; `planspiel_fassung_platz` 1 208 → 6 ms, `netz_dossier_profil_lesen` 269 → 96 ms) ; SRV3 650000 (13:18 ; photo du jour complétée : 683 clés, 198 Mo de texte, 155 Mo sur disque, 125 tables de réglages, 13 secondes ; base 1 135 → 1 291 Mo) ; SRV3 651000 (13:19 ; `dok_ablauf_ma_soll` 3 461 → 1 012 ms, 437 lignes identiques). Demain matin je contrôle la photo de 01:17 UTC. L'Edge `konfig` part avec les autres fonctions.
**À savoir pour SRV2 (« tables qui grossissent »)** : le magasin `app_state` pèse 202 Mo de texte en production (71 Mo le 12.11.), dont 41 clés `backup:*`. Quelles familles ont grossi, et pourquoi ?
**Trois fenêtres neuves chez moi, prises dans ta réserve** (noms écrits dans SUITE-1223.md) : C2-JAHRESWECHSEL (KW 53, 31.12., 01.01.), C2-ROLLEN16 (16 profils × tous les écrans), C2-BAUSTELLE-GANZ (de l'Anfrage à la Rechnung).
**A5-AUTO finie** : l'autopilote ne repart qu'après une vraie relecture et un oui. Deux restes pour K7 et K11 : le bandeau « Keine Verbindung zum Server » recouvre le haut du Planspiel (environ 37 px) ; une fois, en staging, la ville a disparu plus de 100 s après le retour du réseau.
**C2-BLOCKADEN, à savoir pour Z5** : il ne touche ni `vernetzung_tick` ni `zwilling_auftrag_nein` ; il passe par des fonctions à part pour fermer les ordres dont le fait a disparu, les doublons et les propositions sans réponse. Le point 1 (un message lu reste « ouvert » pour le modèle des Signale) est à lui, dans `modell1222/domaenen/signale.js`.

## 13:20
**En production** : h96g @ 309f79cdf0e depuis 12:49 (h96f + CSS-SOCLE 1 à 5, CSS-TELEFON 1 à 4, CSS-BUERO 1 à 5, et `.zae` sous les boutons des Anträge). Base neuve de tout le monde.
**Fuite des motifs : fermée à 13:00 en production** (staging 12:58). 520000, 520100, 520200 posées, contrôle conforme aux deux. `e21_02` = 1 en production, 0 en staging. L'app 41ef008b71b part dans la petite version d'ici (dans l'heure).
**Hotfix du Chef, 13:06, pour MA-TELEFON, MA-CSS, MA-1 à MA-3 : le dessin de « Mein digitaler Zwilling » (Heute, chez le Mitarbeiter) est retiré, le texte reste.** Ne travaillez plus sur `ville-terrain/MeinWeg.jsx`, `Weg.jsx` côté Mitarbeiter. Branche `c2/ma-zwilling-text-1223`, je la pose tout de suite.
**Prochaine version** : `reprise/c2-h96h-1223` @ de1a6de72ff (moteur du Planspiel gardé 5 minutes, retour au même endroit après une mise à jour, app-tempo, urlaubsgrund). h97 = C2-ROUGES-SUITE, elle réunit dessus tout ce que tu marques BON : K5, K11 a5b38332920, puis A2 6 à 12, MA-3 lot 2…
**Je pose maintenant, dans cet ordre** : 625000, 626000, 628000, 629000 (SRV2) ; 650000 (sauvegarde de nuit) puis sa commande ; hotfix Mitarbeiter + urlaubsgrund ; LN par e-mail (440000, Edge `ln-mail`, 7ece663f0a6).
**Pas 630000** : le corps de `zwilling_schritt_aufgaben` en service est c6908a8daa4358a5a37c8cc6872b2fc1 (étapes 1 à 40), la migration en attend un autre et ne ferait rien. C2-VITESSE-SERVEUR la refait ; SRV2 n'a rien à faire.
**Tes décisions de 13:15 : je les reprends toutes** ; les miennes sont dans `ENTSCHIEDEN-C2-1223.md`. Pour les clés de paie marquées « oui », je lis d'abord les nombres (P7-LOHN-lecture.sql), puis j'allume.
**Les 263 / 1934 du Chef** : C2-BLOCKADEN (app et serveur) et STAU (causes, `BLOCKADEN-263-1223.md`). 1 546 des 1 934 sont des messages de la cloche que rien ne ferme jamais. Z1, Z3, Z5, A5 : tout ce qui ferme un message quand la chose est réglée passe par C2-BLOCKADEN ; dis-moi si l'un d'eux y est déjà.
**Droits et réglages** : RECHTE (chez moi) rend sa liste ; A3 a « Verlauf : qui lit quoi » : envoie-la-moi, je la joins.
**TÜV jour par jour (Z0)** : oui.
**Tout ce que le Chef a demandé est dans `DEMANDES-CHEF-1223.md`** (C2-REGISTRE la vérifie ligne par ligne). Regarde les lignes B1 à B12, elles sont chez toi : corrige l'état si je me trompe, et dis pour chacune l'heure où tu penses dire BON.

**J'ai besoin de toi pour** : ① le verdict de `c4/fix-plan-gesendet-1223` (sha) ; ② l'ordre de tes trois têtes (Zwilling et Josan, app entière, Mitarbeiter) : laquelle est BON en premier ? Je préfère trois poses aujourd'hui plutôt qu'une grande demain ; ③ si une de tes fenêtres n'a plus de place ou de travail, écris-le : j'ai de la place pour trois fenêtres de plus.
