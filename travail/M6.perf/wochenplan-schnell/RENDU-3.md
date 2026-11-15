RENDU M6.PERF · wochenplan-schnell · ÉTAPE 3 (index et semaines) · 08:57Z
Tête f36fcfbba2 = 5b8488adeb (①, ②, fusion de 34562ee3b0) + ③. Sans clé (ordre M4). E64 0, ESLint 0.

CE QUI CHANGE :
(a) Une seule lecture de l'index des semaines en vol à la fois.
    - planung.js l.1154 (listWeeks) est REMPLACÉE ; le partage _hfIndexEinFlug est AJOUTÉ EN FIN DE FICHIER. Le fichier passe de 1980 à 2000 lignes, et les lignes du haut ne bougent pas.
    - Un appel qui arrive pendant le vol reçoit sa copie du même résultat. Une fois la lecture rendue, l'appel suivant relit.
    - Une écriture locale de plan:index ou d'une semaine lâche la lecture partagée.
    - Prod 07:08:00.224 et .363Z : plan:index ×2 + plan_wochen ×2 → ×1 chacun.
(b) Les semaines du Kraftstoff (useMeineSchichten, fenêtre de 21 jours) en UN wochenLesen : un plan_wochen_lesen et une lecture KV groupée.
    - Repli en cas de rejet : semaine par semaine, comme avant.
    - kraftstoff/hooks.js l.340-341 remplacées, lignes égales (le fichier est cité par numéro).
    - Prod 07:06:05.179Z : 6 plan_woche_lesen dans la même ms, pour les semaines du 19.10 au 29.11, soit la fenêtre de 21 jours de ce hook (déduction : le corps des POST n'est pas au journal). Désormais : 1 plan_wochen_lesen.
    - Cette racine (kraftstoff) est invalidée à chaque filet et à chaque retour au premier plan (étape 2), donc ce gain se répète à chaque salve.
BANCS :
- s3-index-semaines.test.js : 4/4 vert, rouge sur 95ba3e3d1e (par cp).
- 219 fichiers qui touchent planung.js ou kraftstoff/hooks.js (0 navigateur) : 2625 verts, 1 rouge = lauf4/banc-spielen, rouge connu sur la base.
- PIÈGE ÉVITÉ : kw42-lecteur-de-fond ④ exige que kraftstoff/hooks.js garde un readWeek(…, { basis: false }). Il le garde, dans le repli ; l'assertion n'est pas touchée.
GAIN, compté sur le journal prod (pas mesuré au navigateur : au banc, le compte master n'a pas de fiche MA, et le hook ne monte pas) :
- Par salve : index 4 → 2 requêtes, semaines 6 → 1 requête de table.
- Sur le journal 07:00-07:50Z, avec les mêmes salves : environ −7 requêtes par salve.
SUITE : étape 4, PlanEdit ne remonte pas une semaine de même version. Elle touche App.jsx, fichier À JETON. Je demande le jeton à CTRL avec les lignes visées dès qu'elles sont trouvées, et je n'y écris rien avant.
