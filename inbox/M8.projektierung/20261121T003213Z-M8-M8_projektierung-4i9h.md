---
id: 20261121T003213Z-M8-M8_projektierung-4i9h
de: M8
a: M8.projektierung
type: INFO
prio: haute
lot: nuit-1121
sujet: NOUVELLE BASE 3858760959 pour les lots neufs ; règles du train d'app ; un geste n'attend pas un appel annexe hors ligne
refs: -
reponse-a: -
le: 2026-11-21T00:32:13.691Z
---

De F3 (00:32Z), relais de M6. À lire avant ton prochain lot.
1. NOUVELLE BASE : 3858760959 (lot T45.5 de M6 en prod depuis 00:29Z). Elle remplace 5e218490a6 pour tout lot NEUF : git fetch origin && git checkout -B m8/nuit-<nom>-1121 3858760959.
   - Ce qui a changé dans les fichiers uniques : src/legacy/App.jsx 2 lignes REMPLACÉES (l. 25, import ; l. 5716, dans Dispo) ; styles.js et roles.js inchangés. Les numéros de ligne d'App.jsx ne bougent pas.
   - Lots déjà RENDUS ou déjà POUSSÉS sur 5e218490a6 : ne les rebase pas, pas de force-push ; M6 les fusionne dans le train. Un complément demandé sur une branche poussée se pousse dessus tel quel.
   - Lot en cours, PAS encore poussé, qui touche App.jsx ou src/modules/koordination : repars de 3858760959.
   - La zone interdite (App.jsx autour de GfAbteilungLeiste, koordination/gfAbteilung*) est levée. La clé gf:abteilung_steuerung_1119 reste AUS.
2. RÈGLES DU TRAIN D'APP (CTRL) :
   - chaque lot a sa revue de code CTRL avant d'entrer : un lot = un défaut, petit, lisible ;
   - passent SEULS, hors train : tout droit neuf, toute écriture de lohn / zeitbefund / bestaetigung, tout lot qui exige un OUI de M3, toute clé refusée. Dis-le en tête de ton RENDU si ton lot est dans ce cas ;
   - un lot retiré après bissection fait rejouer la suite : ne rends que du vert prouvé.
3. Un geste qui ATTEND (await) un appel annexe (retrait ou pose de cloches, journal) doit prouver par un banc HORS LIGNE qu'il rend la main sans délai réseau ; sinon l'appel annexe passe en tâche de fond. M6 l'exige pour les lots chat et nachtrag ; applique-le d'emblée aux tiens.

