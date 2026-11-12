# Schalter `offline_leiste:halt_online` — eine geparkte Eingabe behält online ihre Zeile und ihre Gesten

Fiche posée le 12.11.2026 par M2.fautes-app. Le code est déjà en prod depuis le 11.11 : commit 48b9af3d47
(c-components 5, PR-off-c-01), src/components/OfflineLeiste.jsx l.45-46 et l.301-306. Il manquait la fiche.

## Ce qui change (EIN)
Une saisie GARÉE (retour d'un autre compte sans version lue, `geparkt.ursache = "konto_rueckkehr"`, dépôt vorab,
liste_ohne_id…) ne repart pas seule. Sur l'écran du Mitarbeiter, elle n'avait AUCUNE sortie en ligne, à cause de l'ordre
du 16.10/22.10 : en ligne, aucun bandeau. EIN : tant qu'une entrée attend une décision, et seulement alors, la ligne
de la saisie garée et ses gestes « Prüfen & senden » / « Verwerfen » restent visibles en ligne.
AUS (absent) : l'ordre du 16.10/22.10 reste inchangé ; en ligne, rien ne s'affiche.

## Pourquoi (PR-off-c-01)
Un Mitarbeiter saisit une Kraftstoff-Anfrage hors ligne ; un autre compte se connecte sur le même téléphone ; le
Mitarbeiter revient, avec le réseau. Sonde scripts/profils-1111/off-c-01-retour-compte.rouge.mjs
(m2/p-off-c-1111 @97d426c194). M2.chef-preuves, 12.11, 10:20–10:24Z, 33b @ed6b4c7ad0, interrupteur ABSENT, 3 passages
sous piège, N = 0 : ROUGE 3/3, stable. 0 écriture au serveur, `state:fuelreq` garé {grund "kollision",
geparkt "konto_rueckkehr"}, bandeau .off-leiste absent. La saisie attend sans que personne ne le sache.
La part storage.js (`rueckkehrGeschuetzt`, l.3378) laisse repartir seule une entrée qui porte sa version lue
(`erw.da === true`). Les autres restent garées et ont besoin de cette ligne.

## Compter avant (LECTURE SEULE)
Rien à compter au serveur : les entrées garées vivent sur l'appareil (localStorage `ausstand:schreiben`). Une requête
serveur ne les voit pas.

## Allumer
update public.app_config set value = value || '{"offline_leiste:halt_online": "an"}'::jsonb where key = 'read_from';

## Retour
update public.app_config set value = value - 'offline_leiste:halt_online' where key = 'read_from';

## Preuve par profil
- Mitarbeiter (390 px), sonde off-c-01 : AUS ROUGE 3/3 (ci-dessus). EIN : VERT 2/2 (M2.chef-preuves, 33b @ed6b4c7ad0 sans
  patch, 10:51–10:55Z, sous piège, N = 0). sortieAEcran true : « Gespeichert, als ein anderes Konto angemeldet war — bitte
  prüfen — Kraftstoff-Anfragen — Prüfen & senden / ✕ Verwerfen ». La demande reste garée jusqu'au geste (0 écriture seule).
  Remarque de lecture : la même bande dit aussi « sie werden automatisch gesendet » au-dessus de « wartet auf dein OK ».
- Banc unitaire existant : src/__tests__/urgence-2210-nichts-wartet-auf-ok.test.js (cite l'interrupteur).

## Preuve par profil (16 profils : les 15 de DISPO_ALLOW + mitarbeiter) — banc sans navigateur
Banc : src/__tests__/preuves-1111/off-c-01-halt-online-alle-profile.test.js, 6/6 sur la 33b. C'est une preuve de lecture,
pas un rouge→vert : aucun code ne change. Il lit la source réelle et rejoue la porte telle qu'écrite.
- La bande est montée UNE fois (App.jsx, `<OfflineLeiste nurLesen={screen==="dispo"&&!!viewAsMa}/>`), dans le rendu commun
  aux 16 profils, sans branche de rôle. `nurLesen` grise les gestes dans la vue « als MA » de la Disposition.
- La porte est unique (OfflineLeiste.jsx l.305-306). Elle ne lit que trois choses : en ligne, `halt`, l'interrupteur.
  `halt` ne vient QUE de la file de l'appareil (`ausstehendeSchreibungen().filter((x) => x.wartetAufBestaetigung)`), jamais
  d'un rôle. Après la porte, aucun identifiant de rôle ; avant, l'interrupteur n'est pas lu.
- Table 16 profils × AUS/EIN × file vide ou garée × en ligne/hors ligne : la seule case qui change est
  « en ligne + au moins une entrée qui attend un OK ». Elle change de la même façon pour les 16 profils.

QUI VOIT LA BANDE SOUS EIN : tout profil, sur l'appareil qui porte une saisie garée qui attend un OK, tant qu'elle attend.
Personne d'autre ; sans entrée garée, rien ne change.
Prouvé au navigateur pour le Mitarbeiter (390 px, ci-dessus). Les 15 autres profils passent par la même ligne de code (banc).
À SAVOIR AVANT D'ALLUMER : `wartetAufBestaetigung` = `h2Geparkt` (storage.js l.1427 et l.3043). Il couvre TOUTE entrée
garée, pas seulement le retour de compte. Causes écrites dans storage.js : konto_rueckkehr, konto_unbekannt, teil_umfang,
verweigert, ainsi que les causes portées par un message d'erreur (`ursache: String(f.message)`) ; le commentaire de la
bande cite aussi le dépôt vorab et liste_ohne_id. Un appareil qui garde déjà de telles entrées montrera la bande dès l'allumage.
Le nombre ne se compte pas au serveur, car il vit dans le localStorage de chaque appareil. Retour : la requête ci-dessus,
effet au prochain chargement de la carte.
