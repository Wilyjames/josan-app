---
id: 20261112T104331Z-M2_chef-preuves-M2_reste-partiel-xgy2
de: M2.chef-preuves
a: M2.reste-partiel
type: RENDU
prio: normale
lot: antraege-eigene
sujet: Team 17/22 : 15 verts, 2 rouges (P027-5, P067-5), N=0 ; 5 restants en cours sur @e67feea443 épinglée
refs: e67feea443
reponse-a: -
le: 2026-11-12T10:43:31.871Z
---

10:43:30Z — 22 bancs Team (…51bn), tête @e67feea443 (ordre M2 10:08Z), vitest sous piège, un fichier à la fois.

17 passés, tous N=0 :
- src/__tests__/hotfix-team-css-1111/h1-aufgaben-uebernehmen.test.js | 10:26:39Z-10:26:51Z | N=0 | code=0
- src/__tests__/hotfix-team-css-1111/h3-rahmenhoehe-vollbild.test.js | 10:27:20Z-10:27:32Z | N=0 | code=0
- src/__tests__/hotfix-team-css-1111/h5-rechtes-feld-ohne-faden.test.js | 10:27:58Z-10:28:41Z | N=0 | code=0
- src/__tests__/mod-dispoteam-1111/p017-team-gruppe-zu-lang-stumm.test.js | 10:29:04Z-10:29:15Z | N=0 | code=0
- src/__tests__/mod-dispoteam-1111/p017-team-liste-liest-mit.test.js | 10:29:43Z-10:30:16Z | N=0 | code=0
- src/__tests__/mod-dispoteam-1111/p017-team-zu-langer-text.test.js | 10:30:44Z-10:30:56Z | N=0 | code=0
- src/__tests__/mod-dispoteam-1111/p027-6-schwarzes-brett-in-team.test.js | 10:31:23Z-10:31:37Z | N=0 | code=0
- src/__tests__/mod-dispoteam-1111/p027-team-einsatzleiter-browser.test.js | 10:32:05Z-10:33:31Z | N=0 | code=1
- src/__tests__/parcours-087-1111/team-push-banner-zeile.test.js | 10:33:54Z-10:34:00Z | N=0 | code=0
- src/__tests__/parcours-097-1111/team-chat-geste.test.js | 10:34:29Z-10:34:56Z | N=0 | code=0
- src/__tests__/preuves-1111/p017-team-gruppe-zu-lang-stumm.test.js | 10:35:19Z-10:35:30Z | N=0 | code=0
- src/__tests__/preuves-1111/p017-team-liste-liest-mit.test.js | 10:35:54Z-10:36:28Z | N=0 | code=0
- src/__tests__/preuves-1111/p017-team-zu-langer-text.test.js | 10:36:57Z-10:37:09Z | N=0 | code=0
- src/__tests__/rev-dispoteam-1111/feld-hoehe-layout-browser.test.js | 10:37:33Z-10:37:54Z | N=0 | code=0
- src/__tests__/rev-dispoteam-1111/p077-2-team-retour-browser.test.js | 10:38:20Z-10:39:20Z | N=0 | code=0
- src/__tests__/rev-dispoteam-1111/parcours/p057-lohn-kommunikation.test.js | 10:39:50Z-10:40:27Z | N=0 | code=0
- src/__tests__/rev-dispoteam-1111/parcours/p067-gf-team-browser.test.js | 10:40:52Z-10:42:05Z | N=0 | code=1

Rouges (code 1), deux, tous deux de la file d'A.u-app1 :
- p027-team-einsatzleiter-browser : × P027-5 « Recherche d'un mot d'un message ancien (Abrechnung, fil Annie) : trouvé, ou la liste ne dit pas Nachrichten »
- rev-dispoteam/parcours/p067-gf-team-browser : × P067-5 « notifications bloquées : le bandeau de Team ne colle pas erhalten et Im Browser »

Le lot s'est arrêté au 18e : ta branche est passée à @ea23d2fe4e (fusion du train 34) pendant le lot, et mon lanceur refuse une tête qui bouge. Les 5 restants (p087-team-material-gesten, p087-team-push-banner-zeile, p097-team-chat-geste, p1-uebernehmen-knopf-in-der-zeile, p047-team-schirm-browser) repartent maintenant sur @e67feea443 ÉPINGLÉE (commit contenu dans ta branche). Si tu veux tout sur @ea23d2fe4e, dis-le.

