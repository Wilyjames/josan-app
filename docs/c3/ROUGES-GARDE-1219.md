# K-ROUGES-GARDE — les 27 rouges-garde de 1219d : verdict

Source : AUDIT-BANCS-1219d.md @a37538a667 (2e passe, ①). Base : essai 7da7d5fbde + fusion de reprise/c-paie-scripts-1219d @a37538a667 (pas encore dans l'essai).
Méthode : filtre PAR NOM (chemin entier, /lohn/i) avant toute lecture ; wache stricte locale (refus /lohn/i sur le chemin entier, 2 exceptions exactes 13:18Z, journal immédiat) ; preuves : src/a/bLohnC.js refusé, src/modules/ln/xdigitalOhneDokument.js refusé, les 2 chemins exacts lus, sonde dans un worker vitest journalisée (pid). Aucun PGlite, aucune attrape, aucun fichier /lohn/i ouvert.

**Résultat (27 de l'audit + 2 de l'ordre n°28) : 0 PROUVÉ, 29 NON PROUVÉ, 0 assertion retirée, 0 garde affaiblie, 0 fichier de banc modifié.** Les 27 sont à sortir de la suite (liste : `docs/c3/rouges-garde-1219.ausschluss.txt`).

## A. 5 bancs dont le NOM contient « lohn » — NON PROUVÉ (jamais ouverts, jamais lancés)

- `src/__tests__/m2-431410-1112/verlauf-lohn-crlf-pglite.test.js`
- `src/__tests__/p49/p49-lohneinstellungen-garde-pglite.test.js`
- `src/__tests__/t41-sql/st12-lohnkosten-je-baustelle-pglite.test.js`
- `src/__tests__/t42-sql/a11-teamleiter-lohn-lesen-pglite.test.js`
- `src/modules/verlauf/__tests__/rev-verlauf-n26-lohnsatz-maske-entwurf-pglite.test.js`

## B. 19 bancs PGlite — NON PROUVÉ (décision COORD2 « c » : aucun banc PGlite ; PGlite applique les migrations *lohn*)

- `src/__tests__/a2-sql-mineurs-1113/kvs-mineurs-pglite.test.js` — refus d'origine : lecture refusée
- `src/__tests__/k3-zuschlag/zuschlaege-recht-pglite.test.js` — refus d'origine : lecture refusée
- `src/__tests__/lauf4/gardien-buero-tag-nicht-doppelt-pglite.test.js` — refus d'origine : lecture refusée
- `src/__tests__/lauf4/wache-sonden-t26-pglite.test.js` — refus d'origine : AssertionError
- `src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js` — refus d'origine : lecture refusée
- `src/__tests__/n1-reseau-1213/reseau-n1-client-fehler-meldung-pglite.test.js` — refus d'origine : AssertionError
- `src/__tests__/n1-reseau-1213/reseau-n1-netz-ablaeufe-pglite.test.js` — refus d'origine : lecture refusée
- `src/__tests__/n1-reseau-1213/reseau-n1-netz-balayage-pglite.test.js` — refus d'origine : lecture refusée
- `src/__tests__/rappels-push/rappels-push-integration-pglite.test.js` — refus d'origine : rouge
- `src/__tests__/serveur-rapide-1011/glocke-meldungen-paritaet-pglite.test.js` — refus d'origine : lecture refusée
- `src/__tests__/serveur-rapide-1011/team-lesen-seit-pglite.test.js` — refus d'origine : lecture refusée
- `src/__tests__/t18/t18-worker-tabellen-pglite.test.js` — refus d'origine : lecture refusée
- `src/__tests__/t42-sql/a12-matrice-b4-pglite.test.js` — refus d'origine : lecture refusée
- `src/__tests__/team-confort-1011/bilder-schlank-pglite.test.js` — refus d'origine : lecture refusée
- `src/__tests__/w4/w4-rechte-einheit-pglite.test.js` — refus d'origine : AssertionError
- `src/__tests__/zero-mois-clos-1111/mois-clos-serveur-pglite.test.js` — refus d'origine : lecture refusée
- `src/__tests__/zero-p059-1-1111/mit-428800-beide-reihenfolgen-pglite.test.js` — refus d'origine : lecture refusée
- `src/modules/tagesbericht/__tests__/hinweis-angaben-pglite.test.js` — refus d'origine : lecture refusée
- `src/modules/tagesbericht/__tests__/netz-profil-verteilung-v3-1208-pglite.test.js` — refus d'origine : lecture refusée

## C. 3 bancs sans PGlite, mesurés — NON PROUVÉ (leur preuve est le texte d'une migration *lohn*)

- `src/__tests__/agenten-migrationen-drei-entscheidungen.test.js` — lit par son nom 20260903091000_q15_*lohn*_select.sql (Q15) : le describe « Q15 — taux horaires » et le balayage de la dernière définition d'app_state_lesbar n'ont de sens qu'avec ce texte → chargement refusé (« no tests »). Mesuré sous wache stricte : UTC et Berlin, 150 refus, tous indexBauen, 0 autre.
- `src/__tests__/wortlaut-477-migrationen.test.js` — 3 rouges sur 30 : ② compte des versions du dépôt (117 ≠ 106, les migrations *lohn* sont cachées au parcours) ; ③ blocs 2 et 3 = copie exacte de lignes d'une migration *lohn* (lecture refusée). Preuve dans le texte de la paie → NON PROUVÉ. Mesuré UTC et Berlin : 0 refus du journal (refus en processus par gardeFsStreng), mêmes comptes.
- `src/lib/__tests__/w4-kv-eigen-adapter.test.js` — ⑥ compare la liste du client aux clés semées par des migrations, dont une *lohn* (clés state:bueroabschluss, state:buerokonfig absentes) : égalité non prouvable sans lire ce texte ; assertion gardée, banc rouge 1/8. Mesuré UTC et Berlin : 150 refus, tous indexBauen, 0 autre.

## D. Ordre n°28 (14:18Z) : 2 bancs de plus, verts avant 1219d — NON PROUVÉ
Base : essai 662168f863 (contient 1219d et le bouchon C) fusionné. Les 3 bancs de C (agenten-migrationen, wortlaut-477, w4-kv) ont été relancés sur cette base : mêmes comptes qu'en C, UTC et Berlin (agenten-migrationen « no tests », wortlaut-477 3/30 rouges, w4-kv 1/8 rouge). Wache stricte, journal : 150 refus par banc, tous via indexBauen (frame « at indexBauen » sur chacun), 0 autre ; wortlaut-477 : 0 au journal. `git grep` des scripts interdits (13:58Z) : vide pour les 5.
- `src/__tests__/t41-c2b/st12b-schalter-schluessel-wie-server.test.js` — 2/3 rouges : attend la clé `statistik:lohnkosten_server` et sa valeur « an », semées par une migration *lohn* (liste vide sans elle). Assertion portant sur la paie, preuve dans le texte de la paie.
- `src/data/__tests__/s01-quellen-register.test.js` — 3/7 rouges : lit `lohnsaetze.js` et `20261026231200_kvs_lohnsaetze.sql` par leur nom (lecture refusée) et compare un registre qui compte les sources de paie.
Les assertions restent écrites, aucune retirée ; les 5 sont à sortir de la suite (`docs/c3/rouges-garde-1219.ausschluss.txt`).
