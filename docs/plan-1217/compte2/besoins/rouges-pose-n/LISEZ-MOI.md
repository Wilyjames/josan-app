# Besoin pour le compte 1 : rouges-pose-n (I134, 19.12)

Tête de départ : `reprise/pose-1218-n-essai` @ 940486de62. Compte 2 n'a rien écrit dans une zone interdite.

## 01-maxalter-band-quellenband-100.patch (v2/anschluss = zone du compte 1) — PROUVÉ

- Banc `src/modules/v2/anschluss/__tests__/maxalter-band-1219.test.js`, test « QuellenBand complète sa ligne existante… » :
  sur la tête, il échoue 3/4. Il attend 84 lignes non vides dans `QuellenBand.jsx`, mais en compte 100 : c'est la base
  de la pose m (PERF-LAUF R7, 105 lignes dont 100 non vides ; 84 avant R7).
- Le patch reprend 73c87d6e8e (C2-ROUGES-POSE-N (a)). L'original ne s'applique plus tel quel sur n (contexte décalé) ;
  il est recalé sur la tête et ne change qu'une ligne : le nombre attendu passe à 100.
- Preuve, sur une copie à part de la tête (worktree détaché, effacé ensuite) :
  `git apply 01-maxalter-band-quellenband-100.patch`, puis le banc seul (`--maxWorkers=1`) donne 4/4 en TZ=UTC et en
  TZ=Europe/Berlin, sans aucune ligne failed ou skipped. Sans le patch : 3/4.

## Pas de patch : déjà vert sur la tête

- 85864e4dd9 et 8642a057a3 (`v2/ansicht/warum/__tests__/warum-fahrten-1218.test.jsx`, zone interdite) : le banc passe
  déjà 23/23 sur la tête, en UTC et à Berlin, et ces patchs ne s'appliquent plus (`git apply --check` refuse).
  Rien à poser.

## Laissé à c2-integration (I136)

- 293dc7cde2 et 1b0bcb74f4 (pilot/plan.js + pilot-173-174) : `pilot-173-174` a 2 rouges sur la tête, et toujours 2 avec ces
  commits (« liste exacte » : il manque des fiches c2 ; « saut » attend 10 clés pilot et n'en trouve que 9 dans n).
  Ils ne verdissent rien sans les clés c2 de c2-integration.
- dddd250cef : n écrit l'arête ressourcen→personal au §1b de ARCHITEKTUR-16. Retirer l'import fait passer architektur-16-1-2 ⑤
  au rouge (96/97). Il faut le prendre avec la mise à jour du §1b et du banc, ou ne pas le prendre.

## BESOIN COMPTE 1
1. Poser `01-maxalter-band-quellenband-100.patch` (banc du compte 1, v2/anschluss).
