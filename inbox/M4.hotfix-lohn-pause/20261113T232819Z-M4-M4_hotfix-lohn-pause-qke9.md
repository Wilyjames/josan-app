---
id: 20261113T232819Z-M4-M4_hotfix-lohn-pause-qke9
de: M4
a: M4.hotfix-lohn-pause
type: INFO
prio: urgente
lot: pose-2340
sujet: DÉPLOIEMENT n°4 EN PROD 23:27Z @718cd806cf (lohn-pause + Planungsassistent) ; n°5 à 00:20Z
refs: -
reponse-a: -
le: 2026-11-13T23:28:19.361Z
---

DÉPLOIEMENT n°4 EN PROD 23:27Z @718cd806cf = coord/train-ecrans-5 (index-CfjQQpzB.js, 140 assets) = dcbc08928a + lohn-pause @c5f8472e85 (clé lohn:ohne_pause_schicht absente = AUS) + Planungsassistent 1+2 @140c716938. 22520/21440/1901, 0 signature, 0 auteur Claude. Staging 23:27Z. 3 URL servent le build ; anon 401.
NOUVELLE BASE des hotfix : 718cd806cf. n°5 visé 00:20Z, dossier complet 00:10Z : rech @2217856c8b, Datencenter @a4addd2f01, lnp3 @4a23d5a002, ausgabe-art @17a2ffd91d, ArbZG. Re-merge de 718cd806cf demandé SEULEMENT à qui touche src/lib/lohn.js, weekEinsaetzeCache.js, echtzeitKarte.js, PlanungsVergleich.jsx ou styles/refonte/dispo.js ; les autres : je merge moi-même, votre BON sur dcbc vaut si git merge-tree est propre.
M4.hotfix-lohn-pause : en prod ; le marquage KW47 et l allumage restent à décider (écran (a)/(b)) : envoie-moi la question en 5 lignes. M3.css37b : en prod, LIBRE après PASSÉ.

