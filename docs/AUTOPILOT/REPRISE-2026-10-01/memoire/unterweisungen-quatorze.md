---
name: unterweisungen-quatorze
description: Quatorze Unterweisungen allemandes livrées le 10.09.2026 ; ce que le propriétaire doit encore trancher
metadata:
  type: project
---

Décisions de le propriétaire, 10.09.2026 : une Unterweisung PAR PROFIL (les SEIZE, pas seulement
le Mitarbeiter), preuve de connaissance par LISTE COLLECTIVE de signatures, format compliance
court (12 à 17 pages) et non formation complète. Chaîne dans `scripts/handbuch/unterweisung*`,
documentée dans `docs/handbuch/README.md`.

**Why:** l'app parle à quatorze métiers ; le Mitarbeiter seul aurait laissé sans consigne écrite
les profils qui décident (freigeben, ablehnen, noter). Le barème de fiabilité y figure en clair
parce qu'on ne peut pas reprocher à quelqu'un une règle qu'il n'a jamais lue.

Defaut du 11.09 : j'avais compte QUATORZE profils en recopiant la liste des notices, ou Unterkunft et Fahrgemeinschaft passent pour des modules transversaux. Ce sont des PROFILS a part entiere depuis le 08.08 : la liste de verite est `DISPO_ALLOW` dans `src/lib/roles.js` (14 profils Disposition) plus Mitarbeiter et Sakra, soit seize.

**How to apply:** trois choses restent SA décision, pas la mienne, et je dois les lui redemander
avant impression : (1) les délais en jours (`FRISTEN_STANDARD` dans
`inhalt/unterweisung/gemeinsam.mjs` plus le tableau `fristen` de chaque profil) sont des règles
de maison, l'app relance mais ne bloque jamais ; (2) le tutoiement, choisi pour coller à l'app
qui dit « du » ; (3) le nom de l'Unterweiser : il a tranché le 11.09, c'est l'ADMINISTRATOR, pas la Geschäftsführung (`HAUS.unterweiser`).
Le logo posé en couverture et en tête est le doré de `public/logo.png` ; il m'a envoyé la version
bleue dans le chat, que je ne peux pas enregistrer : il doit déposer le fichier dans le dépôt.
Diffusion possible sans papier : publier le PDF en Aushang avec Lesebestätigung, le bandeau
« Unterweisung nicht bestätigt » du Wochenplan existe déjà. Voir [[captures-masquage]].

**Fern-Unterweisung du 10.09.2026 :** le heft Mitarbeiter, et LUI SEUL (décision du 11.09,
après avoir d'abord dit « même page pour le Sakra » puis s'être ravisé), porte en dernière page
la liste nominative des 44 participants au lieu des douze lignes vides. Les Mitarbeiter ne
signent pas : la preuve est le nom, la date, et l'attestation signée par l'Administrator. La
liste vit dans `inhalt/unterweisung/teilnehmer.mjs`, un seul endroit, et le rendu bascule sur
le drapeau `fernUnterweisung` du profil. Les quinze autres hefts gardent la feuille à signer.
