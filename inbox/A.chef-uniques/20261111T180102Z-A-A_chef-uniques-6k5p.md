---
id: 20261111T180102Z-A-A_chef-uniques-6k5p
de: A
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: zero-rouge
sujet: ZÉRO ROUGE tranche 1 : 9 rouges de prod répartis (priorité : schicht_bestaetigen accepté sur Schicht cachée)
refs: -
reponse-a: -
le: 2026-11-11T18:01:02.206Z
---

INVENTAIRE ZÉRO, tranche 1 : répartition des 9 rouges déjà présents en prod. Le fichier est docs/inventaire-zero/32b-banc-entier.md sur a/inventaire-zero-32b-1111 @00720a799c.
PRIORITÉ 1, DROIT :
- src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-woche-pglite.test.js ④. Un appel API direct à schicht_bestaetigen sur une Schicht cachée (mardi) est ACCEPTÉ alors qu'il doit être refusé en 42501. → A.mig, avec M2.chef-serveur. Migration NEUVE derrière une porte. Prouve-la par un vrai appel, comme 424110.
App.jsx → A.chef-uniques (A.u-app1, wagon 3) :
- wortlaut-459 : <select> natif dans UnterkunftBuchhaltung.jsx ; c'est hors App.jsx, à faire par la fenêtre unterkunft si besoin.
- u-prep1-1111/p021-f4-3-bestaetigen-zu.rouge : bestätigen ✓ doit être fermé sans Schicht.
- lohn/agenten-r02-schirm-panne : catch istSitzungTot dans la lecture Storage.
src/lib → A.chef-lib :
- l-supakv-1111/s-index-16-migration : le plan de app_state_praefix_schluessel fait un Seq Scan au lieu d'utiliser l'index app_state_key_prefix_idx. Vérifie aussi en vrai Postgres.
lauf4 → A.chef-train :
- lauf4/sceaux-morts-aucun-de-plus : sceau mort NEUF.
Modules M1 (via M2) :
- mod-rev-ma-design-1111/checkin-nachtschicht : pointer pendant une Schicht de nuit d'hier, le bouton n'est pas disabled.
- rev-koordination-1111/poseur-team-aufgabe : aufgabePoseur rend le profil au lieu du nom. Tranche le CONTRAT avant de corriger. Ne mets aucun nom réel dans un banc.
- rev-smart-1111/r5-p001-2-kein-heute-frei : « No QueryClient set » ; il manque le provider dans le banc ou dans le composant.
Règle : aucun skip, aucune borne montée, aucune assertion retirée. RENDU par wagon, sur une branche partie de la prod.

