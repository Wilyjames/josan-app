# CAPSULE — Einsatzsteuerung 360°

**Étape E1 BEFUND** · **U1.1 CLOSE** · **Curseur → U1.2**
Prochain défaut libre : **n153**

## Acquis (chiffres, pas adjectifs)
**E0 CLOSE** — U0.1 PASS-JOUE (défaut **n152**, `maId` sur la Schicht) ·
U0.2 PASS-JOUE (porte unique, **G1**) · U0.3 PASS-MESURE (état de donnée).
Revue d'étape : 6 trouvailles, 2 graves, toutes corrigées. Sécurité propre.
**Gardes G1 + G8 rejouées à l'écran** (build `D_ZOY-F2`).

**E1 · U1.1 CLOSE, PASS-MESURE** (build `Yh2gD5pk`) — `befund(kontext,
entwurf)` : trois couches jamais fondues, `erlaubt` ne regarde que A, chaque
item porte sa `fix`. `expiredCerts` a déménagé dans le module (cycle
d'import) et `planungsAssistent` la ré-exporte.
Suite : **374 fichiers / 6485 tests / 0 échec**.
Fait mesuré : **aucun homonyme en production aujourd'hui** — le n152 est
armé mais dormant, il ne se prouve qu'en démo.

## U1.2 — L'UNITÉ À OUVRIR MAINTENANT
`Planungskontext` chargé **UNE FOIS** par semaine ouverte, mémoïsé.
**ZÉRO réseau pendant un glisser-déposer.** Garde **G11**.
PREUVE EXIGÉE : recalcul d'une semaine complète **< 50 ms**, mesuré dans la
console du navigateur. Au-dessus, le tiroir ne recalcule que la Schicht
ouverte — **et il le dit**.
Pourquoi ça compte : la garde anti-écho de `storage.js:126-138` existe parce
que des relectures **effaçaient les caractères que les gens tapaient**. Un
cockpit qui recalcule en permanence est par nature une machine à relire.

Attention : `tuerKontext` est reconstruit à CHAQUE rendu dans `App.jsx`
(pas de `useMemo` — le composant a un retour anticipé au-dessus). C'est le
point à traiter dans cette unité.

## Action suivante exacte
1. banc `mod/__tests__/u1-2-kontext-einmal.test.js` AVANT le code : le
   contexte est une valeur pure, `befund` ne lit jamais rien d'autre.
2. mesurer à l'écran : `performance.now()` autour d'un recalcul de semaine
   complète, en console, sur la vraie semaine.
3. `npx eslint …` puis `npx vitest run > $SCRATCH/vitest.log; echo EXIT=$?`
   — **lire le code de sortie DANS LE FICHIER** (le harness annonce celui du
   `echo` ; il a annoncé « 0 » sur 6 échecs et sur un déploiement raté).

## Pièges de méthode déjà payés (14.08)
· Un banc dont le montage ne déclenche pas la règle et qui **s'en excuse en
  commentaire** ne teste rien. `maPlanbar` veut `typ.pflicht` et
  `dok.pruefung:{status}`.
· Injecter une dépendance « par le contexte » la rend **oubliable en
  silence**. Importer, ou faire déménager la fonction.
· Vérifier la famille sur le cas FACILE et conclure sur tous : c'est ainsi
  que `abwesenheitAm` rapprochait les congés par le nom.

## Navigateur — état à reprendre tel quel
Onglet `seed`, `https://josan-cockpit.de`, connecté (`wilfried_r@yahoo.fr`).
Profil `master` — JAMAIS changé. Mode démo : **éteint**.
Recettes : démo = `sessionStorage.josan_demo="1"` + reload · congé approuvé
Teddy Noumsi le **2026-08-20** (démo) · la tabulation dans `computer{type}`
ne change pas de champ · le Kasten empile les jours (chercher « Donnerstag »).
Aucun objet `P-*` en production.

## Tâches de fond / fichiers
Aucune tâche en cours. Arbre propre au commit `528582c`.

## Trois derniers commits
528582c E1 U1.1 : le Befund a trois couches, et sa reparation
502e274 capsule : E0 close, curseur E1 U1.1, le Befund a trois couches arme
594b38a etape E0 close — le socle, et six trouvailles de revue sur mon propre code
