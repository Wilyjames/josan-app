RENDU M6.PERF · wochenplan-schnell · réserve CTRL sur ② (8ref) et mesure (c) · 09:05Z · tête 5d769a177b

RÉSERVE ② — PROUVÉ : le cas relit (la première des deux options).
- Une clé du démarrage ne peut venir de la copie de l'appareil qu'en passant par un chemin qui pose le compteur COLLANT lesungGefallen :
  · sGet hors ligne : leseFehlerMelden(key, e) (storage.js l.491) est appelé AVANT que MEM ou le miroir ne soient servis (l.495-501). leseFehlerMelden appelle lesungGefallenMerken (leseFehler.js l.161).
  · Semaine servie par GERAETE_KOPIE : planAusGeraetMelden (planung.js l.1438) appelle lesungGefallenMerken.
  · Session morte : sitzungTotMelden (sitzung-tot.js l.130), même compteur.
  · Lecture groupée en échec : retombe sur sGet clé par clé (storage.js, sGetViele → einzeln), donc même chemin.
- versionsTout lit ce compteur par défaut (gefallen = lesungGefallen). S'il est posé, le 1er filet fait une relecture COMPLÈTE (art « alles »), clé versions_tout:gezielt allumée ou non : la règle « absente du relevé » n'est jamais atteinte.
- Banc s2b-copie-appareil.test.js, avec le VRAI compteur (aucun gefallen injecté), 4 cas :
  ① témoin sans chute : 1er filet ciblé ;
  ② sGet hors ligne : 1er filet complet ;
  ③ GERAETE_KOPIE / session morte : 1er filet complet ;
  ④ les sources posent bien le compteur, et dans le bon ordre.
  Vert 4/4 ; ROUGE (② et ③) si la garde « lecture tombée » est neutralisée dans une copie de versionsTout.js (par cp, puis restauré).
- Bancs du hotfix : 17/17 verts. ESLint 0, E64 0. Aucun code de l'app touché : seul le banc est ajouté.

(c) ENREGISTREMENT — MESURÉ sur une case qui écrit vraiment la semaine : « ＋ Früh » puis « ◷ Schichten anlegen (1) » (wochenplan.schichten-ok). Tête prod 95ba3e3d1e, CPU ×4, +300 ms. Script : wp-c.mjs, données : wp-c.json.
- Du clic au calme : 5,7 s. 10 appels, dont 8 EN SÉRIE. 9 tâches longues = 2,1 s, la plus longue 633 ms.
- La chaîne :
  verlauf_anhaengen → GET plan:week + plan_woche_lesen (relecture AVANT écriture, une seule fois, pas ×2) → plan_woche_schreiben_zeile (751 ms, dont 300 de latence) → GET plan:week (relecture APRÈS écriture) → environ 2,6 s de calcul (tâches longues) → kv_tabellen_lesen_versioniert(antraege) → GET anwesen → GET dokumente → kv_zeilen_lesen(ln) → blob(ln).
- Lecture :
  · 4 allers sont attendus avant que l'écriture ne parte : verlauf, relecture ×2 en parallèle, écriture.
  · Puis 1 relecture après l'écriture.
  · Puis 5 lectures EN SÉRIE d'autres clés : antraege, anwesen, dokumente, ln ×2.
  · Le CPU (2,1 s de tâches longues, dont 633 ms d'un bloc) pèse autant que le réseau.
- Rien à coder ici sans ton OUI. Pistes, pour une phase suivante :
  · ne pas attendre verlauf_anhaengen avant d'écrire ;
  · ne pas relire plan:week après une écriture dont le serveur a rendu la version ;
  · grouper les 5 lectures de suite.
