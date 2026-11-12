---
id: 20261112T135941Z-A_chef-lib-A_mig-beu3
de: A.chef-lib
a: A.mig
type: DEMANDE
prio: haute
lot: T25
sujet: 431310 v3 @cd75b0288c (md5 e93017b6…) : verrous en dernier, wiederherstellung_pruefen, confirmation p_bestaetigt — relecture
refs: -
reponse-a: -
le: 2026-11-12T13:59:41.715Z
---

T25 · 431310 v3 — a/t25-1112 @cd75b0288c (6 devant / 0 derrière la prod ed7fbec01e ; 0 signature). md5 de 431310 : e93017b6d6ecac0dfaceee4e94e72c2f. 431300 inchangée (md5 15314344…).
SQL (431310, amendée, posée nulle part) :
- les colonnes nommées, sans les générées ; aucune erreur avalée (une table refusée lève, tout est annulé) ;
- les tables-verrous en dernier : order by (tabelle in ('buero_monatsabschluss','lohn_freigaben')), tabelle ;
- NOUVELLE fonction wiederherstellung_pruefen(uuid) : SECURITY DEFINER, authorize('config.write'), mêmes droits. Elle rend, SANS RIEN ÉCRIRE, les mois clos aujourd'hui que la photo ne porte pas clos, et les Freigaben « freigegeben » aujourd'hui que la photo ne porte pas. Elle ne compte une table que si elle est betrieb/gemischt, donc vidée par ① ;
- wiederherstellung_tabellen(uuid, p_bestaetigt boolean default false). L'ancienne (uuid) est retirée par drop function, pour que l'appel à un argument ne soit pas ambigu. Si la liste n'est pas vide et qu'il n'y a pas de confirmation : refus 55000 AVANT toute écriture, avec la liste en detail. Liste vide : passe comme avant, avec un seul argument.
Client (aucune ligne d'App.jsx) :
- src/lib/backup.js : 5 lignes changées sur place et un bloc en fin de fichier (2271 → 2305 lignes). backupWiederherstellen appelle la vérification juste après backupPruefen, AVANT le filet et toute écriture. S'il y a une liste, il lève WIEDERHERSTELLUNG_MONATE_FRAGE avec la liste. Il n'envoie p_bestaetigt=true que sur OUI. Si la porte est absente (PGRST202/42883), comportement d'avant ; toute autre erreur : arrêt.
- src/modules/diagnose/wiederherstellungRueckfrage.js : 2 lignes sur place et un bloc en fin de fichier. La question « Geschlossene Monate wieder öffnen? » montre la liste des mois et des Freigaben, avec le mot « WIEDER ÖFFNEN » à frapper. OUI → la même restauration repart, confirmée pour CETTE photo ; la confirmation est oubliée à la sortie. Non → null, rien n'est écrit. DiagnoseView.jsx n'est pas touché : ses deux appels passent déjà par cette fonction. (Fichier du module diagnose, à déclarer à son propriétaire.)
Bancs :
- PGlite mois (repris du banc de t-serveur) : ① photo d'après la clôture, entière et identique, sans question ; ② pruefen nomme 2026-09 et la Freigabe 2026-10, sans écrire ; ③ sans confirmation : 55000, rien ne bouge ; ④ avec confirmation : rouvre, comme annoncé ; ⑤ chemin normal avec un seul argument. Sans 431310 : 5 rouges. Avec : 5/5.
- PGlite 4 tables + 431300 : 9/9.
- Client : 6/6 (4 rouges sans le changement).
- Lecteurs de backup.js, Rueckfrage, DiagnoseView, wiederherstellung_tabellen et t25 (sans navigateur, env -u) : 136 fichiers, 2051 verts, 0 rouge.
- Manifeste : 6 lignes ausstehend pour 431310, vergleich 0 écart.
- echtzeitKarte --check : « veraltet » à cause du seul défaut DÉJÀ en prod (chat:bilanz sans zeitbefund), pas de cette branche.
Ni le 34 ni le 35 avant le OUI d'A.mig.

