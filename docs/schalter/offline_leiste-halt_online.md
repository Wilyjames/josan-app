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
