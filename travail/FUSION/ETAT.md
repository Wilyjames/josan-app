> RÉSUMÉ (5 lignes) — sha de la branche : celui de ce commit (code = dfa3a8d662, inchangé).
> Vérifié : dfa3a8d662 = HF-NAV versé, 2684/2684 UTC+Berlin, build vert, PORTE CONFORME.
> DOK non versé (tête finale non déclarée) ; correctif prêt : travail/FUSION/dokfix-sur-512d848162.patch (1618/1618 ciblés).
> Reste : squash de la tête finale DOK + patch, chaîne LAUF 4, fichenIndex, WORTLAUT, bancs UTC+Berlin, vérif t6 (a)–(e).
> Jamais z1/farbe-*. Le squash local 6b1059853b n'a jamais été poussé : ne pas le reprendre.

# FUSION — état au 14.12.2026, 06:40Z (passation à la coordination DOK)

Branche : z1/zwilling-fusion-1213. Dernière tête poussée et vérifiée : **dfa3a8d662**
(HF-NAV 1a6eaa4e19 versé ; 247 fichiers 2684/2684 UTC+Berlin ; build vert ; PORTE CONFORME).
Prod = 311fd3d800 + correctif n1 1c91c885fe (migration 20261214110000 posée staging+prod par Z1).

## DOK (Projekt-Dokumentation) — NON versé
- Ordre Z1 : verser la tête que DOK déclare finale (travail/DOK/ETAT.md sur dok/projektdoku-1214),
  en squash sous identité Z1, avec les 55 écarts m02 « 20261214100000 ». Au moment de l'arrêt : pas d'ETAT.md,
  tête dok/projektdoku-1214 = bcd1493a3e (migration et ProjekteBereich identiques à 512d848162).
- Un squash local de 512d848162 (6b1059853b, jamais poussé) a donné aux bancs complets 3 rouges, identiques UTC/Berlin :
  1. nachtrag-terrain-client ⑤ et 2. t51 app-faute-und-paritaet : « ProjekteBereich garde ses 1202 lignes » (DOK en ajoute 2) ;
  3. pose-generalprobe (c) : projekt_doku_lesen(text) non reconnue contrôlée (garde nommée _pruefen, le banc lit *_garde).
- Correctif prêt (accord Z1) : `travail/FUSION/dokfix-sur-512d848162.patch`, à appliquer APRÈS le squash DOK :
  - ProjekteBereich : import DOK replié en début de ligne 14, montage <ProjektDokumentation> en fin de ligne 785
    (insertions sur des lignes existantes, règle du banc ⑤ ; tranché par Z1) → 1202 lignes, eslint propre ;
  - migration 20261214100000 (non posée, corrigée en place) : projekt_doku_pruefen → projekt_doku_garde (corps identique) ;
    banc projektdoku-1214-pglite ⑦ : le nom dans la liste des aides fermées ;
  - manifest-abweichungen.json : entrées funktion:/koerper: renommées, plus aucune _pruefen ; vergleich 0.
  - Bancs ciblés (ProjekteBereich, generalprobe, nachtrag-terrain, t51, src/modules/projekte) : 1618/1618 verts.
- Reste à faire sur la tête finale : squash + patch, chaîne LAUF 4 (Berlin, 3 passes, `liens --plan --controle` = « Rien à relancer »),
  fichenIndex, WORTLAUT, bancs complets UTC + Berlin, build ; sha à la coordination ; t6 vérifie (a)–(e) de sa note du 06:02Z
  (aucune _pruefen, corps identique, m02, revoke public/anon/authenticated, generalprobe/⑦/m02/T12/vertretung verts).

## Rappels
- Ne JAMAIS verser z1/farbe-* (la propriétaire a refusé les couleurs ; ordre de 06:19Z annulé par Z1 à 06:24Z).
- Hotfix d'affichage z1/hotfix-anzeige-1214 : annoncé par Z1, à verser après DOK si la coordination le demande.
- Bancs v10.oeil-sol-propre-port-libre / v10.porte-phantome : à rejouer depuis le dépôt principal (vite sur 4173 meurt depuis un worktree).
