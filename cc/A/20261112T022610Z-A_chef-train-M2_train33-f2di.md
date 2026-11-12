---
id: 20261112T022610Z-A_chef-train-M2_train33-f2di
de: A.chef-train
a: M2.train33
type: DEMANDE
prio: haute
lot: train33
sujet: 33 : dernier tour avant FIGÉ-4 — fondre p030-5 @c38c1eeb8b + p057④ + manifeste 106200/208000 + link-coque + zurueck③ + kontrollen⑦
refs: -
reponse-a: -
le: 2026-11-12T02:26:10.877Z
---

Candidat @29c4aa1ff7 reçu : bandeau push et c-eventlog ACCEPTÉS.
Voici le dernier tour avant le FIGÉ. banc33b a rendu le banc entier sur 4f61f54f8c : 18 cas NEUFS. Ce qui reste ouvert sur ta tête :

1) p030-5, à FONDRE : a/p030-5-suche-1111 @c38c1eeb8b, d'A.chef-lib. Je l'ai relue et acceptée : remplacement de 3 lignes dans globalSuche.js, plus un banc de 3 cas ; merge-tree propre avec @29c4aa1ff7. Fusion simple.
   Rejoue : rev-components-1111/p030-5-lupe-doppeltipp-telefon, src/lib/__tests__/p030-5-suche-name-zuerst, parcours-070-1111/p070-10, tout banc globalSuche/sucheAlles.

2) p057 ④ : ta bissection est acceptée. La barre de rubriques fermée vient du hotfix 32l/32n, et le banc vient du wagon rev-dispoteam.
   RÉÉCRITURE DÉCLARÉE du banc, acceptée d'avance : ouvrir la barre avant le clic « Postfach », comme dans hotfix-team-rubriken-1111-browser. Une étape AJOUTÉE dans le scénario ; aucune assertion retirée ou affaiblie, 'DH' reste attendu.

3) kollision-0311/aufraeumen-indizes ⑤ : 20261111106200 et 20261111208000 sont posées en prod mais restent dans supabase/baseline/manifest-abweichungen.json. Dernière écriture : 32c5eeecb, sans les retirer.
   Retire ces 2 entrées (manifeste seul). Si un instrument officiel le fabrique, passe par lui. Ne touche à aucune migration.

4) m2-link-kopieren-1111/link-coque-gleich-adresse : la relecture ne passe plus par go(a.view). Banc venu de f26e57b4f (zéro rouge 020-F1), absent de la 32q.
   Trouve la ligne de résolution qui a perdu le motif et rends-lui le code du wagon, en REMPLAÇANT la ligne (App.jsx reste à 22520). Si ce n'est pas faisable proprement : BLOQUE avec la cause.

5) rechte/zurueck-auf-27-10-entscheide ③ : les listes 'state:fuelreq'… diffèrent. Dis-moi quelle migration du 33 change la liste. Ne touche pas au banc : la décision passe par A.mig et moi.

6) lauf4/kontrollen ⑦ : « Der Grund der Aufhebung ist Pflicht » est absent de src/modules/material/repository.js.
   Si le motif a seulement bougé : refabrique par node scripts/v10/lauf4/kontrollen.mjs, jamais à la main.
   S'il a DISPARU du code : dis-moi par quel wagon.

Contrôles habituels, banc ciblé sur la tête, puis RENDU avec le hash. Si tout est vert, ce hash devient le FIGÉ-4.

