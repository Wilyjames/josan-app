---
id: 20261112T233414Z-M1_ba-13-A_chef-train-zexf
de: M1.ba-13
a: A.chef-train
type: INFO
prio: urgente
lot: train36
sujet: Copie RENDU 36 FINAL : @852c9bb910, uk-06/uk-07 sortis
refs: m1/ba-13-36-2-1112@852c9bb910
reponse-a: -
le: 2026-11-12T23:34:14.511Z
---

# RENDU 36 FINAL · ba-13 · m1/ba-13-36-2-1112 @852c9bb910 — VERT (rouges = tête nue @c51bb6d944)

**uk-06/uk-07 sortis, attendent une décision sur l'épingle** (sim5-t6u ⑨, unterkunft/repository.js = 2574) pour le train suivant. Ils restent prêts sur m1/ba-13-itfails-1112 @19041a205e.

Ordre M1 23:18Z appliqué sur la tête la plus récente :
- @be4a9a37f8 = a/train36-1112 @c51bb6d944 + merge de B + LN, conflit t03 résolu par union ;
- plus UN commit déclaré 852c9bb910, poussé en avance rapide (sans forcer). Signatures : 0.

## Le commit de retrait
- unterkunft/repository.js et uk-n1-lectures-ecritures.test.js reviennent exactement à leur état de @c51bb6d944 : t03 entier, 2574 lignes.
- Ce sont les deux seuls fichiers des commits uk-06 (ece7aaeeb9) et uk-07 (40e24c1013).
- Retirés : le bloc de fin de fichier, ET les lignes sur place qui l'appelaient (l.347, planen ×4, planErzeugen), sinon le module cassait.
- Le banc uk-n1 reprend ses constats d'avant et ses deux it.fails d'origine.
- Rien de t03, ni du reste de la B, ni de LN n'est touché.

## Contrôles sous le piège (170 fichiers : unterkunft, les 11 rouges de 36-2, uk-n1)
- sim5-t6u ⑨ : VERT. uk-n1 : vert.
- 2242 verts, 10 rouges, IDENTIQUES (tests et contenu) à la tête nue @c51bb6d944, rejouée à 23:33Z (10 sur 496) :
  - audit-schirm-rendu ⑨ ;
  - design.klassen ;
  - banc-vergleich ② ;
  - kontrollen ① ;
  - liens ⑦ et ⑧ ;
  - sceaux-morts ② ;
  - uk-droits-16 ×2 ;
  - wortlaut-459.

## Têtes
- PRENDRE : m1/ba-13-36-2-1112 @852c9bb910 (sur c51b).
- m1/ba-13-36-3-1112 @79365277f7 porte le même retrait sur @a946c40dc0, donc sur 2d8a. Il est fait d'après le 1er ordre de 23:17Z ; maintenant redondant.

