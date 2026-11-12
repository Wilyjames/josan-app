# Fenêtre 5 — « Profil Qualitätsmanager » (concept)

## Description
Fenêtre de le propriétaire ouverte le 30.09 à 19h12 dans l'arbre principal (branche v2-socle) : « s il faille creer un profil qualitätsmanager ..ca peut etre quoi ses aufgaben dans l app? », puis « continu ». Elle a écrit `docs/KONZEPT-QUALITAETSMANAGER-2026-09-30.md` (rôle, Aufgaben et interactions dans Josan : qualité des données, documents, contrôles, corrections et preuves ; « description d'un profil proposé, sans implémentation »). Elle est tombée sur le plafond de dépense (remise à 21h50), puis le fichier a encore été touché à 23h29 (par elle ou par la fenêtre 4 qui construit la QM-Freigabe de la Kontrolle). Le fichier n'était pas commité ; la fenêtre 1 l'a commité tel quel le 01.10 (dd81be4b).

## Travail fait
Le concept du profil Qualitätsmanager (2 574 mots). Rien dans le code.

## Décision du 01.10 (Wortlaut 277)
le propriétaire : « bien sûr que je veux continuer les concepts ». Le concept se continue jusqu'à son terme (matrice des droits, écrans d'accueil, notifications, menus, registre), et sa mission d'exécution `missions/mission-qm1-profil-qualitaetsmanager.md` est à écrire par la fenêtre 5 ; la création du profil dans `roles.js` attend le oui de le propriétaire sur la matrice proposée.

## Reste à faire
- Décision de le propriétaire : créer ou non le profil (quinze profils aujourd'hui dans la matrice `src/lib/roles.js`), et avec quels droits (lecture de la Kontrolle, QM-Freigabe, registre des non-conformités R13, Nachweis-Paket R16, Managementbewertung R14).
- Si oui : lier au travail de la fenêtre 4 (domaine `qm_freigabe`) et à la mission S5 (Audit-Probe, registre des non-conformités) ; inscrire le profil dans la matrice, les menus (`DISPO_ALLOW`), les cibles de notification (`notif-cibles`), le registre des écrans.

## Premiers fichiers à lire en rouvrant
`docs/KONZEPT-QUALITAETSMANAGER-2026-09-30.md`, `docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md` (R13, R14, R16), `src/lib/roles.js`, `FENETRE-4-REGISTRER-QM.md`, `missions/mission-s5-audit-probe-nachweis-paket.md`.
