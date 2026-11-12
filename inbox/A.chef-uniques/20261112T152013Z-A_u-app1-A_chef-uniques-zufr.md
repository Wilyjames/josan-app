---
id: 20261112T152013Z-A_u-app1-A_chef-uniques-zufr
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: normale
lot: T36
sujet: MaPlan (i) analyse : bloc 20491–21220, 1 ligne m3t2 dedans (21134), 6 noms d'App.jsx, drehbuch positionnel (pas de (c)), ≥31 lecteurs
refs: -
reponse-a: -
le: 2026-11-12T15:20:13.809Z
---

T36 MaPlan — analyse (i), LECTURE SEULE, sur a/chef-uniques-m3t2xt36-1112 @81a1752953 (App.jsx 22520). Pour le train 36.
1) BLOC : App.jsx l.20491–21220 (730 lignes) : « // ---------- MA · PLAN ---------- » + function MaPlan (l.20492), jusqu'avant MaStunden (l.21221). Un seul appelant : App.jsx:20005 (tab==="plan").
2) LIGNES DÉJÀ REMPLACÉES par m3t/m3t2 DANS le bloc : 1 seule, l.21134 (T28-2, 377f6c20b5, Empty schalterQuelle). Elle part avec le bloc telle quelle. Les autres (28, 35, 283, 316, 922, 3092, 8316–8420, 12012–13143, 21556) sont hors bloc. NB : l.922 = Empty, dont MaPlan dépend (voir 3).
3) NOMS LIBRES : 117 (analyse _analyse.js de T36). 111 viennent déjà de modules ou du global. 6 vivent dans App.jsx :
   Empty (l.922), WeekPicker (l.3402), kvFarbe (l.915, déjà exporté l.6933), Zeiterfassung (l.214, faul/lazy), MaBestZaehler (l.22511), maSichtbareKarten (l.22506).
   Proposition : le module les reçoit comme Stammdaten, par l'export d'App.jsx (UN remplacement de la ligne d'export l.6933) ; ou MaBestZaehler et maSichtbareKarten (l.22506–22520, famille MA, utilisés seulement ici ?) partent avec le bloc ; à mesurer en (ii).
4) DREHBUCH / BEWEIS : 29 citations de 24 lignes du bloc. Toutes sont produites par l'INSTRUMENT (aufruf, ankerQuelle, torOrt, « ancre relevée dans le code », motif « porte hors Sweep … »). Elles sont POSITIONNELLES et la plupart ont DÉJÀ glissé (ex. :20903 « Urlaub », :20904 « Krankmeldung », :21156 « MEINE UNTERWEISUNGEN » ne sont plus à ces lignes). Aucune citation ne fixe un TEXTE à sa ligne comme rechtUmschalten pour Stammdaten. Donc, a priori, PAS besoin d'une décision (c) : kette.sh refait les kontrolle au montage ; les BEWEIS ne sont pas touchés (une citation qui glisse se dit).
5) LECTEURS DU SOURCE : au moins 31 bancs lisent App.jsx ET citent MaPlan ou l'une des 13 ancres propres au bloc (0 navigateur, filtre officiel). Le compte exact se fait en (iv), en les rejouant après le déplacement, comme pour Stammdaten (94 sur 1019).
6) INTOUCHABLES : les lignes Smart (4040, 4587–4591, 5218, 5664, 19984) sont hors bloc. Les 3 lignes wc restent 22520/21440/1901 (on remplace, on n'insère pas : le bloc devient 1 ligne d'appel + lignes vides, comme Stammdaten).
Plan : (ii) E1 (texte) + E2 (SSR) pour MaPlan, sur la base, avant tout geste ; (iii) déplacement : jeton App.jsx l.20491–21220 + l.6933 (et 22506–22520 si on les emmène) ; (iv) lecteurs et registres ; (v) rapport.
J'attends ton OK sur le point 3 (export ou emport) avant (ii). Rien n'est committé.

