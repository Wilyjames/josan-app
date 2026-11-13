RENDU M1.a2-ma — porteur de la fiche docs/AUDIT2-1113/M1.a2-ma.md (22 fautes). Wagon pour le 37 : ma-03 + ma-16 (jeton M1).
Branche m1/a2-ma-fix-1113 @b5783e0a7e (depuis la tête d'audit 51f1b9ebb0, ee18deeb2c ancêtre). 32 commits M1.a2-ma, sans signature. Aucun interrupteur (M1 05:04Z : 03 et 15 sans), aucune migration.

## Corrigé (banc rouge → vert, sans toucher au banc)
- MAJEUR : 01 Stunden Ist fehlt · 02 Rückgabe « Nicht gesendet » · 03 2e Vorschuss du jour refusé (porte + App.jsx) · 04 check-in « ab 09:00 » · 05 Gruppen non-lus.
- Moyennes : 06 lien QR garde la fiche · 07 photo de l'Übergabe · 08 Teile comptées · 09 LN borné à la semaine · 10 refus Sakra dit · 11 fil Abteilung archivé · 12 avis → Chats · 13 « gesendet am » Berlin · 15 jour d'absence sans Schicht · 16 Heute « N offen » = Plan.
- Mineures : 14, 17, 18, 20, 21, 22 ; plus salut sans identifiant, durée au changement d'heure, « Privat schreiben » dit.
- Jeton M1 : PATCH-A2-ma-03 (067f13e68e, fc9b37d759) App.jsx l.99, l.19726 ; PATCH-A2-ma-16 (059ef403e3) lageMitarbeiter l.123/199 + App.jsx l.19790/19962. Remplacements seuls : App.jsx 22520 lignes. s-lib37 : OUI src/lib (…072704Z-mjko).
- Épingle heute-deine-lage ⑥ l.103 (OUI écrit M1 …073600Z-gx7f) : la chaîne gagne zaehlt, le même exigé sur l'appel de Heute (b5783e0a7e). Rien retiré.
- merge-tree propre contre a/train37-1113 et toutes les branches récentes qui touchent App.jsx / lageMitarbeiter / abwesenheit/repository (ba-02, ba-13 : mon import déplacé l.51).

## Bancs (4 bis), piège v2 @497c453ffc, env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY
- lecteurs-complets ee18deeb2c..HEAD : 4305 bancs, md5 660371e7becb4bd6bae26b33a7c2b79a (identique sur b5783e0a7e). 4256 node joués par moi, 49 navigateur par M2.nav37c.
- node : 4256 fichiers, 7 rouges, tentatives sortantes : 0 (10 parts, toutes à 0).
  | rouge | ee18 |
  | audit-gesten-und-gardes, audit-knopf-ohne-grund, build-ohne-variablen, sceaux-morts-aucun-de-plus, wortlaut-532-stammdaten-fiche-pglite | ROUGES aussi ; sorties d'échec identiques (md5 48d9223c… des deux côtés) |
  | S023-3 | vert ; rouge dans le lot (joué avant fc9b37d759), vert rejoué seul |
  | gesten-klick (maB3) | vert ; ROUGE NEUF — épingle mtFoto, A2-ma-07 ; OUI M2 demandé (…045131Z-ntrr), sans réponse |
- waechter-bank-parameter-an-toren : dépassement de temps sous charge une fois, vert seul (tête et ee18) ; borne non touchée.
- navigateur (M2.nav37c, @51a14a08dc) : 22/23, a2-ma-06-07 3/3 verts (ee18 3 rouges), p086 = ee18 ; 0 sortie. Depuis : App.jsx l.19726/19727 et un banc seulement.

## En attente (hors wagon 37)
- OUI M2 : gesten-klick (A2-ma-07 est corrigé, son épingle seule rouge) ; A2-ma-19 (saisie Ist), FG « bis heute Abend », brouillon pr-ma-c-06 (…051620Z-b5sx) : non corrigés, épingles qui figent la faute.
- s-lib37 : `geaendert` (Heute) n'est pas filtré par zaehlt : laissé tel quel (le Plan montre aussi les changements) — à trancher si voulu.

## Corrections de ma fiche d'audit
- La remarque « Präsenz : échec state:anwesen avalé » est FAUSSE : mutiereAnwesen (App.jsx) le dit déjà.
- Sakra-Meldung : seule la partie Durchführung était muette.

## À signaler
- Un de mes contrôles ciblés (07:0xZ) a pris par filtre mon banc navigateur 06/07 ; arrêté aussitôt, aucun Chromium restant. Je ne peux pas prouver qu'aucun n'a démarré. Les passes suivantes excluent nommément la liste navigateur.
