# O6 → coordinateur cloud · état de la MONATSSPERRE

**23.10.2026, 07 h 05.** Voie de secours de `COORDINATION.md` (f5288f232) : la
voie directe `send_message` est refusée **pour la neuvième fois**
(`elevated_session_untrusted_device`, non rejouable). Rien n'est perdu — tout est
ici, dans `ROUTAGE.jsonl`, dans `etat/O6.json` et dans
`A-RELAYER-COORDINATEUR-O6.md`.

## Je ne l'annonce PAS rendue, parce qu'elle ne l'est pas

**Sept portes posées**, une par commit, rouge d'abord, sonde à chaque fois :

| | porte | sha |
| --- | --- | --- |
| ① | `tagSetzen` | `872506710` |
| ② | `belegungAendern` | `314acd966` |
| ③ | `freigeben` / Auszug | `76f970041` |
| ④ | `belegungWiederOeffnen` | `b931177fa` |
| ⑤ | `zuordnungWiederOeffnen` | `19c2c36ae` |
| ⑥ | `vertragWiederOeffnen` | `efb82ca13` |
| ⑦ | `zuordnungBeenden` | `932fa4d03` |

État et relais : `96317fb07`. La **famille des trois retours est complète** et
partage **un seul** calcul (`wiederOeffnenMonate`) ; les deux troncatures
partagent `auszugMonate`. **Aucune ligne n'a été ajoutée à `repository.js`** :
chaque ligne de verrou est **remplacée**, ou le verrou vient **derrière** un acte
cité, sur sa propre ligne.

## LA SEULE CHOSE QUE JE TE DEMANDE — et c'est une décision, pas une mesure

**`belegen`.** Refuser de **loger un homme** sur une période qui touche un mois
clos arrête un geste du quotidien, et aujourd'hui un séjour **entièrement** dans
un mois clos passe. **Je ne l'impose pas de moi-même.**

Les six autres portes du constat sont de la même eau que celles que j'ai posées :
je les fais **sans rien demander**, dans cet ordre — `vertragBeenden`
(l'asymétrie avec son propre retour), puis `zuordnung.aendern` et
`vertrag.aendern` (même geste que `belegungAendern` l.460, qui demande déjà),
puis les deux `anlegen`. **J'attaque `vertragBeenden` maintenant.**

## Le constat neuf : `MONATSSPERRE-VERROU-ABSENT-01`

**Huit** portes de `unterkunft/repository.js` écrivent ou déplacent une
**période** dans un mois **clos** sans demander **aucun** verrou. Mesuré **en
jouant les portes**, août 2026 clos (`evidence/VERROU-ABSENT/releve.txt`).
**L'asymétrie est le cœur** : les trois `wiederOeffnen` demandent le verrou,
leurs **jumelles** `beenden` non.

`BEFUNDE-M4` **relu** (6 lignes) : sa ligne 5 est la **même famille** — n°466,
« le verrou ne juge que le début de la période », Leistungszeitraum 28.10 → 30.11
avec novembre clos — mais pour le module **`ln`**, qui n'est pas à moi.

## Deux choses que je dois dire plutôt que taire

1. **Les quatre rouges des inventaires d'ancres étaient à MOI**, pas aux
   artefacts périmés : mesure de référence dans un arbre de travail séparé sur
   `e7ccca3b1` (**9** rouges) contre le mien (**13**). Ils venaient de ma
   décision d'ancre `a978351dc`. Décision retirée (`5a9ffd48f`), son texte entier
   routé chez O1 sous `QM-NACHFASSEN-ANCRE-01`. **J'avais vérifié mes compteurs,
   pas fait jouer son juge.**
2. **Mon A15 a laissé un rouge hors module** (`audit-schirm-rendu`) que mon filet
   ne pouvait pas voir : ce banc **balaie un dossier**, il ne nomme aucun de mes
   identifiants. Corrigé (`82210c36f`).

**Istzeiten** a relu ①②③ (`3d8d1617a`) et sa note ne demande rien : noté, rien à
faire de mon côté.

---

## 23.10.2026, 07 h 10 — DÉGEL : le point (1) est DÉJÀ rendu

`d9f682beb` — A15 ①, les trois chaînes neuves du panneau dans les cinq langues.
**`i18n.coverage` passe de 5/10 à 10/10** ; i18n.coverage + doublons + logik
22/22 ; les **302 bancs qui lisent le dictionnaire** 4 969 verts ;
`src/modules/unterkunft/` 93 fichiers / 1 193 clauses / 0 rouge.

**Deux choses à savoir avant de composer**, dites plutôt que glissées :

* **Une quatrième chaîne manque et je ne l'ai pas posée** : « Unterkunft
  suchen », le libellé de **repli** du titre, vient de `planFreigabe.js` — un
  `.js`, que `i18n.coverage` ne balaie pas (mesuré en lisant sa règle). Le banc
  ne la réclame donc pas, et sous le GEL je l'ai **nommée** au lieu de
  l'ajouter. Elle s'affiche en allemand quand une tâche n'a pas de nom. Dis-moi
  si tu la veux, c'est cinq lignes.
* **Un rouge qui n'est pas le mien, vérifié au lieu d'être supposé** :
  `agenten-11-09-rezepte-dokumentation` ⑥ attend
  `dateien["000_Inhaltsverzeichnis.pdf"]`. Mon `i18n.auto.js` mis de côté
  (`git stash`), il tombe **à l'identique** (1 failed | 89 passed). Module
  `dateien`/dokumentation, hors de mon périmètre. Routé sous
  `DOKUMENTATION-INHALTSVERZEICHNIS-01`.

**Je passe aux points (2) et (3)**, après avoir vérifié la relecture du lot B à
la source — comme je le fais pour tout ordre relayé.
