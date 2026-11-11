# RAPPORT m2/v06-1111 — M2.v06, vérificateur des parcours 026–030 (postes n°33–42)

Arbre fondu jugé : candidate du train 30, `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09.

## Fait (en cours)
- Bancs `.rouge` des 5 parcours copiés SANS changement dans `src/__tests__/preuves-1111/pNNN-*` (seul changement : `./_bank.mjs` → `./p029-_bank.mjs`).
- Liste des fautes dressée (25). Un seul correctif est ancêtre de 2a8b95bc09 : c113debc23 (part fahrgemeinschaft de P027-2). Tous les autres sont sur des branches pas encore fondues.
- Arbre fondu (train 30) : les 19 bancs joués seuls, tous code 1 (rouges attendus : les correctifs n'y sont pas).
- Branches des correctifs (arbres détachés) : bancs non-navigateur rejoués — 026-2, P027-4 (gruppe), P027-7/8, P028-3, P029-1, P029-2, P030-1, P030-2, P030-4 : code 0. P030-3 : banc d'origine code 1 (correctif livré derrière l'interrupteur AUS `entscheidungen:nur_recht`), banc du propriétaire (EIN) code 0.

## POINT D'ARRÊT
Passage train 30 EN COURS : les bancs navigateur tournent sur les branches des correctifs (mod-dispoteam, lot-c-sid, rev-unterkunft, rev-fuhrpark, rev-components, rev-dokumentation, l-p083). Reste : lire leurs codes, écrire docs/PREUVES-1111/026…030.md, le compte, le message au chef.
