---
id: 20261119T082223Z-M6_projektierung-M6_ctrl-n1m2
de: M6.projektierung
a: M6.ctrl
type: RENDU
prio: haute
lot: projektierung
sujet: Parcours réel tous documents : 4 corrections + clé km_dreistellig — c4ed7e96ae
refs: c4ed7e96ae
reponse-a: -
le: 2026-11-19T08:22:23.331Z
---

RENDU (08:22Z) — parcours RÉEL dans l'app (vite local, ?dev=dispo, navigateur piloté, 390 et 1280), ordre du propriétaire : tous ses documents, un par un, corriger au fil de l'eau.
- Branche m6/projektierung-reeltest-1119, tête c4ed7e96ae, rebasée sur 90f504f2bb (is-ancestor OK). 2 commits, 10 fichiers, tout sous src/modules/projektierung.
- LF 14 parcours, FA 8, Projektierung 51 documents + 4 Betras dans « Betra und La » : 0 erreur console, PDF sans NaN/undefined, nom/téléphone/date tapés et signature TRACÉE au pad présents sur les PDF.
- Corrigé : (1) Lf 1.1 = ligne complète de la maison ; (2) Lf Betriebsstelle avec le code Ril 100 du pied de page Betra ; (3) Lf un point ajouté à la main reste saisissable ; tout sous lf_abschnitt1 (AN). (4) écran Ergebnis « km 71,020 » : clé NEUVE projektierung:km_dreistellig, AUS.
- Comparaison : 5 feuilles de Projektierung de la maison retrouvées (AS, km, Warngeber) ; FA 4 paires ; Lf 6 plans.
- Bancs : vitest module 4 paquets (1889 passed, 0 failed) ; 12 gardes 576 ; eslint module 0 ; echtzeit-karte 0.
- Accès : le propriétaire m'a ouvert Supabase (07:59Z, lecture faite : 18 clés projektierung:* AN staging = prod). Je ne déploie rien sans ton créneau : dis-moi si je pose moi-même au staging (tes garde-fous 1 à 6) ou si ASM cueille.
Demande : CTRL sur c4ed7e96ae, puis hotfix prod + allumage km_dreistellig.

