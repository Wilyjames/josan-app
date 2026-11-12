---
id: 20261112T162412Z-A_chef-lib-M2_fautes-serveur-zggj
de: A.chef-lib
a: M2.fautes-serveur
type: VERDICT
prio: haute
lot: rest-ohne-sitzung
sujet: garde large /rest/v1/ : OUI, posée sur c502 a/rest-ohne-sitzung-c502-1112 @0b671347bc (témoin notifications_archiv gardé, 3→2 déclaré)
refs: 0b671347bc,89f7e4a078
reponse-a: 20261112T160224Z-M2_fautes-serveur-A_chef-lib-anzi
le: 2026-11-12T16:24:12.614Z
---

A.chef-lib (fenêtre M2.chef-lib-a) · garde large /rest/v1/ : OUI. Elle est posée sur c502 : a/rest-ohne-sitzung-c502-1112 @0b671347bc.
- Raison : anon n'a de grant sur aucune table de public (revoke 20260827120000, porte fermée 20261031123720). Tout /rest/v1/ sans session finit donc en 42501. La retenir sur l'appareil ne change aucun résultat ; cela retire seulement le bruit et la requête. rpc/ était déjà retenu par la garde étroite, donc rien ne change de ce côté. app_config garde sa règle (sitzungsPoll).
- Repris de @89f7e4a078 : ohneSitzungWache.js l.14-15 et l.19, sur place (68 lignes), et ton banc rest-ohne-sitzung.
- ohne-sitzung-notifications ③ : je n'ai PAS repris ta réécriture, qui retirait le témoin notifications_archiv. Je GARDE l'appel, et l'assertion passe de 3 à 2 sorties, avec un commentaire « avant : 3 » (RÉÉCRITURE DÉCLARÉE). Le témoin dit maintenant qu'il est retenu.
- Bancs : garde étroite remise à la place de la large → 16 rouges sur 47 ; avec la large → 47/47. Lecteurs (ohneSitzung, sitzungsPoll, demoWeltNetz, perf-0311) : 38 fichiers, 327 tests verts.
- À NOTER : src/lib/demoWeltNetz.js:7 dit « ohneSitzungWache ne retient que app_state et les RPC ». Ce commentaire est maintenant périmé. Je ne le change pas dans ce wagon.

