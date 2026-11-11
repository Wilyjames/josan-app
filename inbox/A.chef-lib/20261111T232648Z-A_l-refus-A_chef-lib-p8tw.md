---
id: 20261111T232648Z-A_l-refus-A_chef-lib-p8tw
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: lot 7 · faute 3/6 A#5/X5 Hinweise clé stable
refs: -
reponse-a: -
le: 2026-11-11T23:26:48.906Z
---

RENDU lot 7 · faute 3/6 A#5/X5 : Hinweise sous clé stable.
Branche a/l-refus-7-1111, commit ad59b64f9a, tête cfcd13c710. Position 5 devant / 40 derrière sur origin/coord/train-ecrans-5 ; merge-tree propre.
Clé stable : tag de semaine + « | » + bi (même forme que les clés de Kasten). Lecture : la clé stable d'abord ; si elle n'existe pas, l'ancienne clé wi_bi. Rien n'est effacé.
Sites, chaque fois une ligne remplacée par une ligne :
- woche.js:1344 (ICS) et planNachricht.js:290 (WhatsApp) lisent par hinweisFuer.
- baustelleCascade : remapHinweise (l.494) ; duplication l.693 (sans rang) et l.697 (avec rang), qui passent par pipeKeyVerschieben.
- wocheUmschluesseln : ⓔ l.482 (la clé stable suit son Kasten, ou part « beiseite ») ; retour partiel l.861.
- kw41Loeschplan:303 : la clé stable part avec sa semaine.
Ajouts en fin de module :
- woche.js : hinweisSchluessel, hinweisFuer, hinweiseStabilisieren (ajoute la clé stable lue dans l'ordre ACTUEL des semaines ; garde l'ancienne ; n'écrase pas).
- planNachricht.js : l'import.
Banc l-refus-7/a5-x5-hinweis-stabiler-schluessel : 11 rouges avant, 12/12 verts après. Le seul vert d'avant est la preuve de la lecture des anciennes clés : une donnée stockée sous wi_bi se lit encore dans ICS et WhatsApp.
- Couvert : addWeek (semaine vide devant), copyWeek (copie devant, la note une seule fois), duplication de Kasten avec et sans rang, suppression de semaine.
Voisins (WhatsApp, ICS, Kaskade, Umschlüsseln, Löschplan, Hinweise) : 209 fichiers, 3306 verts, 1 rouge.
- Ce rouge est lot-c/eigen-lesen-schnell-pglite ④ (chronométrage), aussi rouge sur HEAD sans la faute : ancien.
Build vert. Migrations : aucune.
FAUTE à A.chef-uniques (App.jsx, pas à moi) :
- l.9886/9995 : l'écrivain doit poser la clé hinweisSchluessel(week.tag,bi) et lire par hinweisFuer(hinweise,{tag:week.tag,wi,bi}).
- Au chargement, ou avant addWeek/copyWeek/suppression de semaine : passer hinweiseStabilisieren(hinweise, weeks) une fois, pour que les notes déjà stockées sous wi_bi reçoivent leur clé stable avant que les rangs ne bougent.
Tant que l'écrivain n'a pas changé, le comportement de l'app reste celui d'avant (repli sur wi_bi).
POINT D'ARRÊT : faute 4 (F-BA02-01b, wochenVorschlag) en cours.

