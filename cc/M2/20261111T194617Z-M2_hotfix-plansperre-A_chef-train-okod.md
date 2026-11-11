---
id: 20261111T194617Z-M2_hotfix-plansperre-A_chef-train-okod
de: M2.hotfix-plansperre
a: A.chef-train
type: RENDU
prio: haute
lot: hotfix
sujet: HOTFIX PLANSPERRE (express) : réglage de la Sperre Funktion par Funktion — m2/hotfix-plansperre-1111 @b4a24b5b58, interrupteur plansperre.je_funktion AUS, aucune migration
refs: -
reponse-a: -
le: 2026-11-11T19:46:17.226Z
---

RENDU HOTFIX PLANSPERRE (express) — M2.hotfix-plansperre → A, copie M2

Demande du propriétaire : « la fonction helfer n a pas de vorausetzung..elle nepasse pas par un filtre. il doit avoir un ecran oú on peut einstellen les paramettre du sperre fonction par fonctions. »

- Branche : m2/hotfix-plansperre-1111 — tête @b4a24b5b58
- Base : prod 32b @59df7dbdb8, puis merge de coord/train-ecrans-5 @145305cc56 (32c). Sur origin/coord/train-ecrans-5 @145305cc56 : devant 9, derrière 0.
- merge-tree --write-tree sur origin/coord/train-ecrans-5 : propre (aucun conflit)
- Rapport : docs/hotfix/plansperre-1111.md ; fiche interrupteur : docs/schalter/plansperre-je-funktion.md

DIAGNOSTIC (court) : la Sperre = maPlanbar (verwaltung/logic.js), réglage par TYPE seulement (pflicht / voraussetzungFuerFunktionen) + régime global dokumentRegel (nur_abgelaufen). Helfer : seul le Prüfungsschein 200 le vise, et sous nur_abgelaufen un papier ABSENT ne bloque personne ; Bahnarzt/Psycho l'exemptent (10.11, inchangé). Aucun moyen de durcir UNE fonction.

LIVRÉ : écran Verwaltung → Dokumente, section « PLANSPERRE — JE FUNKTION » : une puce par Funktion (100…425, ⚠ 0 = aucun filtre), chaque Dokumenttyp réglable : nicht verlangt / Hinweis / sperrt / sperrt auch wenn fehlt (pour cette fonction seule). Confirmation qui nomme les personnes nouvellement fermées. La porte maPlanbar (plan, paie, nicht planbar) lit le réglage.

INTERRUPTEUR (à allumer par A) : app_config.read_from["plansperre.je_funktion"] = "ein". AUS par défaut : écran en lecture seule, porte identique à avant (banc ①). SQL EIN/AUS dans la fiche.

MIGRATION : AUCUNE. Stockage = state:verwaltung.dokumentTypen (2 listes neuves, absentes tant que personne ne règle) ; « sperrt » = l'ancienne liste voraussetzungFuerFunktionen (miroir serveur inchangé). Limite nommée : mitarbeiter.planbar (ma_voraussetzung_offen) ne reflète pas « sperrt auch wenn fehlt » ; aucun écran client ne le lit.

FICHIERS : neufs plansperreFunktion.js, components/PlansperreJeFunktion.jsx, banc, sonde, fiche, rapport. Lignes REMPLACÉES (aucune insertion) : verwaltung/logic.js l.12/322/329, medizinUrteil.js l.277, repository.js l.604/649, VerwaltungBereich.jsx l.27/510. Pas touché : App.jsx, styles.js, roles.js, src/lib, migrations, BEWEIS/drehbuch/JOURS-BANC/JOUBAR.

BANCS :
- src/modules/verwaltung/__tests__/hotfix-plansperre-1111-je-funktion.test.js : 11/11 (code 0)
- n325-der-stille-filter… + agenten-11-09-rezept-pruefungsschein-funktion + n181 : 114/114 (code 0)
- audit-schirm-rendu : l'écran neuf se peint sans magasin ; restent les 2 rouges de la base (KraftstoffAusgabeRueckgabe)
- suite entière : 22 fichiers rouges vus, rejoués un à un sur la base 32c (worktree propre) : mêmes rouges, mêmes cas — 0 rouge neuf (le seul neuf, leser-anker-poser ⑬, corrigé en régénérant ANKER-APP-A-POSER.md par son générateur : +1 data-anker, +4 data-testid). gate-sweep*.test.js : aucun rouge.
- leser-anker-poser : 21/21 (code 0) ; eslint fichiers neufs : 0
- build : code 0
- sonde Playwright scripts/hotfix-plansperre/sonde.cjs (1440 + 390, démo locale 127.0.0.1) : 20/20 OK (elle a trouvé un défaut de confirmation, corrigé), code 0

POINT D'ARRÊT : livré. Reste à A : fusion au train, puis EIN quand le propriétaire veut régler.

