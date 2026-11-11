# RAPPORT a/inter-1111 — A.inter (interrupteurs : fiches et retour arrière)

Branche `a/inter-1111`, base `origin/coord/train-ecrans-5` @ac82d59cc9 (train 29). Chef : A.chef-train.
Poste de cette session : LES FICHES et LE RETOUR ARRIÈRE. **Aucun interrupteur basculé, aucune base ouverte, aucun fichier de code touché.**
Fichiers : `docs/schalter/*.md` et ce rapport.

## Lu en entier avant d'agir (11.11)
PROTOCOLE.md (bus-1111) · ligne A.inter d'AGENTS-1111.md · REPRISE-PAR-A-1111.md · DECISIONS-1111.md (35) ·
les 20 fiches `docs/schalter/*.md` de la candidate du train 30 (2a8b95bc09), dont les 15 du train 29.

## Lecteur commun (vérifié dans le code, train 29)
- `schalterAn(nom)` — `src/data/backendFlag.js:169-172` : `konfig[nom] === "an"`, égalité stricte ; absent ou toute autre valeur = AUS.
- Stockage : `public.app_config`, ligne `key = 'read_from'`, valeur jsonb. Relecture par le navigateur toutes les 5 min (`backendFlag.js:76`).
- Les interrupteurs « ein » (`eigen_zeile`, `eigen_eintrag`, `eigen_lesen_viele`, `datei_kopf`, `schreib_zeile.*`, `lies_zeile.*`) sont lus par le SERVEUR, à chaque appel.

## POINT D'ARRÊT
Inventaire en cours (5 familles instruites en parallèle) ; tableau et fiches à suivre dans ce fichier.
