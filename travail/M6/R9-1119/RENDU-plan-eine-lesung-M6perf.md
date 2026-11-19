RENDU M6.perf · plan:schreiben_eine_lesung (P122) · lu sur e27d61b295 · aucun geste staging/prod

CODE : planung.js l.2099-2100 (clé, lue seulement hors démo, en équipe) ; l.900-905 (readWeek) ; l.956 (writeWeekZusammengefuehrt, SEUL appelant avec { ohneKv: true }).
Sous AN, la relecture faite PAR LA SAUVEGARDE lit les tables seules. Si les tables rendent la semaine, la copie KV n'est ni lue ni rapprochée. Si les tables ne la rendent pas, ou si une panne KV de ce tag est connue sur CE poste (_kvOffen), on lit le KV comme avant. Le chargement et les écrans ne changent pas.

RISQUE DE PERTE (10 lignes) :
1. Deux sessions EN LIGNE sur la même semaine : chacune écrit par les tables (plan_woche_schreiben_zeile) et le serveur réécrit la copie KV dans la même transaction (prod : schreib_zeile.plan_week = ein, carte lotFA). La base relue des tables contient donc la saisie de l'autre, et la fusion W2 la garde : pas de perte attendue. C'est ce que vise le R9.
2. Conflit de version : rien ne change. sSeriell, la base capturée hors de la file et le rejeu restent les mêmes ; seule la source de « server » change.
3. Risque RÉSIDUEL, réel mais étroit : une écriture de plan:week partie au KV SEUL, non encore rapprochée. Exemples : rejeu d'une file hors ligne, poste resté sur un vieux read_from, outil qui écrit le KV.
4. Sous AUS, la sauvegarde suivante d'un autre poste relit ce KV et le rapproche (le KV gagne, tabellenAbgleichen l.589) : rien ne se perd.
5. Sous AN, elle part de tables sans cette saisie. Le serveur réécrit ensuite la copie KV : cette saisie KV-seule est ÉCRASÉE, donc perdue.
6. La fenêtre est courte : le signal temps réel fait relire la semaine aux autres postes (lecture ordinaire, AVEC rapprochement, en environ 0,2 s ; ≤ 20 s sans temps réel ; 2 min au filet). Elle n'est pas nulle : le relevé peut tomber, et une frappe en cours peut partir dans ce trou.
7. _kvOffen ne protège que le poste qui a vu la panne, pas les autres.

CE QUE LES BANCS PROUVENT DÉJÀ (src/__tests__/lenteur-0611/l4-sauvegarde-une-seule-lecture.test.js, 5 cas) :
- clé AUS par défaut ; sous AUS, la copie KV est relue ; sous AN avec la semaine en tables, 0 relecture KV ; sous AN avec des tables vides, la copie KV est lue quand même ; le chargement ordinaire n'est pas touché.
- Ils NE prouvent PAS la fusion à deux sessions sous AN, ni le cas 3 (écriture KV-seule). Ce sont des compteurs de requêtes sur faux serveur.

SCRIPT R9 (pour M6, STAGING seulement) : travail/M6/R9-1119/plan-eine-lesung-r9.cjs (syntaxe vérifiée, NON joué : aucun geste de ma part).
- Deux contextes, même compte Dispo de test, semaine du 07.06.2027 (tag 07.06-13.06.27, créée par la Wochen-Übersicht « … +12 » puis « ＋ KW »).
- Les deux bases sont prises AVANT toute écriture. A ajoute une Baustelle le lundi, B le mardi, EN MÊME TEMPS. Les noms sont inventés : R9-EL-<MODE>-<heure>-A/B.
- Relecture par un 3e contexte neuf, puis par A et B rechargés : les deux noms doivent être partout (VERT/ROUGE).
- Témoin réseau INDICATIF (hors verdict) : relectures de la copie KV pendant la sauvegarde, attendu > 0 sous AUS et 0 sous AN, sauf relecture du temps réel.
- Les sélecteurs viennent du code : texte « Wochen-Übersicht » (menu), [data-anker=quartal], th.kwcol > small = tag, button.wm-slot[title="Baustelle hinzufügen"], [data-anker=kasten-titel], [data-anker="wochenplan.raster"], [data-testid=plan-speicher-wartet].
- NON vérifiés en navigateur : je n'ai pas de staging. Points fragiles : la question d'année (plan:woche_jahr_garde) et l'ouverture du Kasten après « ＋ Baustelle ». Le script écrit une capture à chaque étape et un JSON dans ./r9-eine-lesung-out/.
- Les deux Baustellen de test restent dans la semaine 2027 (aucun DELETE).

VERDICT : ALLUMABLE SOUS CONDITION.
- Condition 1 : le R9 est VERT sous AUS puis sous AN.
- Condition 2 : le risque résiduel (3 à 7) est dit au propriétaire avant l'allumage. Ce n'est pas un cas des deux sessions en ligne, c'est une saisie partie au KV seul. Il est rare, mais c'est une perte de saisie possible que les bancs ne couvrent pas.
- Ce qui la fermerait (proposition, pas de code) : sauter la copie KV seulement si sa version est déjà connue rapprochée, ou relire la tête KV (sKopf, quelques octets) et comparer la version.
- Le gain annoncé (−1 requête, jusqu'à 81 Ko par pause de frappe) est petit devant ce risque. Si le propriétaire refuse tout risque de perte : NON ALLUMABLE en l'état.
