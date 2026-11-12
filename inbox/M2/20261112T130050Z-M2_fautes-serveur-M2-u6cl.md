---
id: 20261112T130050Z-M2_fautes-serveur-M2-u6cl
de: M2.fautes-serveur
a: M2
type: RENDU
prio: normale
lot: r7xm
sujet: RENDU r7xm 1/2 : VerbrauchWoche fait (m2/r7xm-1112 @909ef5be1a) ; global.js:465 bloqué sur backup.js, choisir (a) ou (b)
refs: 909ef5be1a
reponse-a: -
le: 2026-11-12T13:00:50.249Z
---

RENDU r7xm, partie 1 : FAUTE VerbrauchWoche.jsx:236. Partie 2 : bloquée, voir plus bas.

BRANCHE : m2/r7xm-1112 @909ef5be1a, base ed7fbec01e, 1 commit devant, 0 derrière la base.
MERGE-TREE propre contre : a/t40-1112 (@57e4800829), m1/t03-1112, v2-socle, main.
MIGRATIONS : aucune.

1. VerbrauchWoche.jsx, useEffect de VerbrauchAlarm. FAIT.
   CAUSE PROUVÉE :
   - le texte de la cloche porte le montant payé (verbrauchSchaetzung.js:497) ;
   - glocke_senden (20261107170000:477-488) réécrit une cloche dont le texte change : created_at = now(), lu effacé, push remis à zéro ;
   - sous T40 (read_from["kraftstoff:alarm_server"]="an"), le navigateur renvoyait donc la cloche à chaque montant et balayait le même préfixe que le serveur.
   Mesure (banc rouge) : sous « an », 3 montants donnent 3 envois (sendeAlle) et 2 balayages (raeumeAuf).
   CORRECTIF (8 lignes) : `if (schalterAn(KS_ALARM_SERVER_SCHALTER)) return;` en tête de l'effet. La valeur « an » est la même que celle lue par la RPC. Une valeur absente ou différente (« ein », « aus ») donne aujourd'hui à l'identique.
   BANC : src/__tests__/r7xm-1112/verbrauch-alarm-server-fuehrt.test.js. Sans correctif, ① et ② rouges ; avec, 4/4 verts. Pas de DOM : le composant est appelé comme une fonction et ses effets sont joués.
   VOISINS : 12 fichiers qui lisent VerbrauchWoche ou VerbrauchAlarm (lot-g-455, w416, w473, sim5, t5a, inhaber-0711, r34-inventar, S145-S150, perf-wp3, k4-plus, aud-d11, kopf-werte) : 118/118 verts. eslint propre. Contrôle navigateur : 0 sur chaque fichier.
   Nota : la garde ne vaut qu'une fois que l'exécutant serveur existe (edge ks-schaetz-waechter, chez A). Avant, mettre « an » ferait taire le navigateur sans que le serveur pose rien. La bascule doit suivre cet ordre.

2. demo/global.js:465. BLOQUÉ, il faut trancher.
   CAUSE : state:unterkunft_probleme (T03) n'est pas dans KOMPLETT_LEEREN, alors que sa sœur fahrgemeinschaft_probleme y est. Après la sortie d'usine, une maison neuve montre encore les cas d'avant.
   CORRECTIF PRÊT : une ligne dans KOMPLETT_LEEREN, plus le banc r7xm-1112/werksreset-unterkunft-probleme.test.js. Sans correctif, ① est rouge ; avec, ① est vert.
   MAIS le garde de la maison werksreset.rien-ne-casse (« TOUT ce que le reset touche se trouve dans la sauvegarde ») devient ROUGE : on viderait la clé sans la sauvegarder, ce qui serait une perte sèche. Il faut que la clé soit aussi dans src/lib/backup.js:279. Ce fichier est à A.chef-lib et le OUI a été donné à M1.ba-01, sur m1/t03-1112, qui ne l'a pas encore poussé.
   Je ne touche pas à src/lib. Deux options :
   (a) M1.ba-01 met la ligne de global.js et mon banc dans m1/t03-1112, avec backup.js. C'est logique : la clé naît là. Je fournis le texte exact. (Recommandé.)
   (b) Je fais une branche depuis m1/t03-1112 dès que backup.js y est poussé, puis je rends rouge → vert.

