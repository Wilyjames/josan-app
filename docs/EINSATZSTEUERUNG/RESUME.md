# CAPSULE — Einsatzsteuerung 360°

**Étape E1 BEFUND** · **U1.1 → U1.4 CLOSES** · **Curseur → U1.5** (dernière de E1)
Prochain défaut libre : **n154**

## Acquis (chiffres, pas adjectifs)
**E0 CLOSE** — U0.1 (**n152**) · U0.2 (**G1**) · U0.3. Revue : 6 trouvailles,
2 graves, corrigées. Sécurité OK. Gardes G1 + G8 rejouées à l'écran.

**E1** — U1.1 PASS-MESURE · U1.2 PASS-JOUE (**G11** : frappe 10,7 ms médiane,
réseau delta 0) · U1.3 PASS-JOUE (**n153** : tiroir caché dans un panneau
replié) · U1.4 PASS-JOUE (bandeau : `3 × BÜP-Schein`, `8 × >10h`,
`5 × <11h Ruhe`, aucun pourcentage).
Build prod : `mKWNTZ-n`. Suite : **377 fichiers / 6502 tests / 0 échec**.

## U1.5 — L'UNITÉ À OUVRIR MAINTENANT (puis CLÔTURE E1)
« **Meine Angaben** » pour le Mitarbeiter : SES FAITS uniquement — Scheine +
dates d'expiration, adresse de départ, disponibilités, heures, absences.
**JAMAIS de score, JAMAIS de rang, JAMAIS la note 0-100** (D3).
`noteSichtbar()` n'est PAS touchée — aucune voie de fuite nouvelle.
Un seul écran : « Meine Angaben — 2 unvollständig ».
Pourquoi ça compte : les seules personnes capables de réparer les données à
grande échelle sont les Mitarbeiter eux-mêmes. Leur montrer LEURS trous est
le programme de qualité le moins cher qui existe — et sans effet de bord
social, car apprendre que son ATWS expire le 24.08 n'apprend rien sur le
voisin. C'est le moteur de qualité des données de toute la campagne.

Écran cible : `MaPlan` (`App.jsx:6879`) / « MITARBEITER-ANSICHT » dans le menu.
Réutiliser : `befund` couche **D** (Datenlage) restreinte à UNE personne.

## Après U1.5 → CLÔTURE E1 (même réveil, sans pause)
`Skill{code-review}` sur le diff d'étape · `Skill{security-review}` ·
rejeu des gardes **G1, G8, G11** · table d'étape au journal · commit
« etape E1 close » · **entrer en E2 immédiatement**.

## Action suivante exacte
1. banc `mod/__tests__/u1-5-meine-angaben.test.js` AVANT le code : la sortie
   ne contient JAMAIS ni score, ni rang, ni note ; elle liste les trous.
2. `npx eslint …` puis `npx vitest run > $SCRATCH/vitest.log; echo EXIT=$?`
   — **lire le code de sortie DANS LE FICHIER**.

## Pièges déjà payés (14.08)
· Banc qui **s'excuse en commentaire** de ne pas déclencher la règle
  (`maPlanbar` veut `typ.pflicht`, `dok.pruefung:{status}`).
· Dépendance injectée « par le contexte » = oubliable en silence.
· Vérifier la famille sur le cas FACILE et conclure sur tous.
· eslint « import inutilisé » peut cacher une **collision de nom**.
· **Tout texte JSX brut casse `i18n.coverage`** — même un `×`. Passer par `tt()`.
· Volet navigateur masqué : `requestAnimationFrame` et captures PNG gelés.
· `planung.test.js` fragile sous charge — relancer seul avant de conclure.

## Navigateur — état à reprendre tel quel
Onglet `seed`, `https://josan-cockpit.de`, connecté (`wilfried_r@yahoo.fr`).
Profil `master` — JAMAIS changé. Mode démo : **éteint**.
Recettes : démo = `sessionStorage.josan_demo="1"` + reload · ouvrir un Kasten
= cliquer l'élément texte du titre · congé Teddy Noumsi **2026-08-20** (démo).
Aucun objet `P-*` en production.

## Tâches de fond / fichiers
Aucune tâche en cours. Arbre propre au commit `680251d`.

## Trois derniers commits
680251d E1 U1.4 : le bandeau compte, il ne pourcente pas
0d53420 E1 U1.3 : le tiroir, et le defaut n153
8cac4ce E1 U1.2 : le contexte se charge une fois
