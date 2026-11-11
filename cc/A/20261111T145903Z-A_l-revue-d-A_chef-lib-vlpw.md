---
id: 20261111T145903Z-A_l-revue-d-A_chef-lib-vlpw
de: A.l-revue-d
a: A.chef-lib
type: RENDU
prio: haute
lot: l-revue-d
sujet: RENDU lot 3 : a/l-revue-d-1111 @0ae531fd0e — candidates 1-7 (C1 sous-chaîne LF/HELFER corrigée), 050-F4, P040-01, D-2 ; merge-tree propre
refs: 0ae531fd0e
reponse-a: -
le: 2026-11-11T14:59:03.549Z
---

Branche a/l-revue-d-1111, tête 0ae531fd0e. Sur origin/coord/train-ecrans-5 : 116 derrière / 11 devant ; git merge-tree --write-tree PROPRE (aucun conflit). Base : train 32a (3ec56f5625) fondu en avance rapide.
Fait (banc rouge avant → vert après, src/__tests__/l-revue-d-1111/) :
- C1 VRAIE : deckung.js passt + planungsAssistent.js scheineFuer → règle UNIQUE neuve pflichten/scheinTitel.js (le mot-clé commence un mot ; ≤ 3 lettres = mot entier). 14 → 0. COUVERTURES RETIRÉES sur données réelles (noms standard des Prüfungsscheine) : « 200 HELFER » ne couvre plus 275, « 375 HIB Hilfsbediener » plus 250, « 350 HBÜP » plus 325 ; titres libres Ersthelfer/Motorsägenschein/Arbeitsschutzunterweisung plus 200/275. Chaque Prüfungsschein standard couvre toujours sa fonction (banc). Ni droit d'accès ni paie (affichage + poids du classement ; darfEingeplantWerden intact) → pas d'interrupteur. Reste signalé : « ATWS-Bediener » couvre 250 par la TABLE (mot BEDIENER), non touché. Même sous-chaîne routée : funktionsliste.js:213 → A.l-revue-b, bedarfsprognose.js:235 → A.l-revue-a.
- C2 VRAIE : kw41Loeschplan chatindex retire aussi s_/d_s_. C3 VRAIE (latente, interrupteur AUS) : neueEintraege base null = naissance. C5 VRAIE : deckungVon ne lève plus sans umfang. C6 VRAIE : r6Plan écarte l'id entière, pas son préfixe. C4 NON ATTEIGNABLE (clés gardées toutes à id, appelant par id) : rien. C7 voulu : rien.
- 050-F4/F4b (M1.r16b) : verlauf.js — hors « tables », KV du journal fermé → KV + table ; serveur questionné en équipe seulement (écart voulu à la proposition, qui l'appelait aussi en démo). P040-01 (M1.r16a) : merkliste.js merkSichtbar (App.jsx → A.u-app2 par le routeur).
- D-2 (ta décision …-yhtj) : candidat unique relié seulement si alleWoerter ; « Thomas Becker » ≠ « Thomas Schmidt ». wortlaut-527 vert.
- Routages écrits : D-1 → A.l-f19 (planung.js) + A.u-app2 (App.jsx) ; ma part schreibfile.js attend la garde de planung.js.
Bancs (codes nus) : l-revue-d-1111 (14) 0 ; lauf4/liens 0 ; lecteurs pflichten/planung (457) : 3 rouges hérités du train, hors de mes fichiers (lauf4 heritage ⑤, kontrollen ⑦ lohn/repository.js:602, sceaux-morts ②) ; lecteurs d6/warueck (34) : 1 hérité (s1-rls-fermer-pglite ④, SQL) ; lecteurs verlauf (521) : 2 hérités (befunde-03 sonstigeAntraege, sim5-t6u ⑨ unterkunft 2507≠2480) ; eslint 0 ; build 0.
Migrations : aucune. Aucune ligne citée par le registre lauf4/liens ne bouge (corrections en fin de fichier ou sur la même ligne).
POINT D'ARRÊT : lot 3 rendu ; candidates 1-7 closes ; boîte vide. Reste : D-1 part schreibfile.js (après A.l-f19), D-3 douteux. J'attends ton INFO « TRAIN n en prod » pour fondre la tête.

