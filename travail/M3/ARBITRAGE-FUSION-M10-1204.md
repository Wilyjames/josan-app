# Arbitrage M3 — fusion ancien conteneur ↔ grand chantier (M10), 2026-12-04T15:14Z

Lu en entier : travail/M10/GRAND-CHANTIER/ANCIEN-CONTENEUR/FUSION.md + ETAT.md l.850–880. Vérifié en lecture seule (staging et prod, schema_migrations 202612042*/3*) : SEULE 20261204300000 est posée. Aucune migration 2002xx–2019xx n'est posée nulle part.

Collisions réelles sur origin (même numéro, contenu différent) : exactement les 4 paires du plan — 200300 (a-t14 / zw-paie-schritt-stufe3), 200400 (a-t1 / zw-schritt-ende), 200500 (a-t16-verteilung / zw-verteilung). G1-bis sans migration. 201100/201110/201900/200010 : même commit des deux côtés, pas de collision.

## Verdict : plan de FUSION.md ACCEPTÉ, avec ces conditions (A1 applique, M3 vérifie avant GO)
1. **Un numéro = un fichier, partout.** Après la fusion, aucune branche m10/* qui part en pose ne doit porter l'autre version d'un numéro. Les branches de l'ancien conteneur (zw-paie-schritt-stufe3, zw-schritt-ende, zw-verteilung, zw-rejeu-global-2) ne seront JAMAIS posées telles quelles : elles servent de source de greffes.
2. **T0-bis : modification sur place de 20261204200000 ACCEPTÉE** — seulement parce qu'elle n'est posée ni en staging ni en prod (vérifié ci-dessus). Si 200000 venait à être posée avant la fusion, ce sera une migration neuve. 200310 (A3) est alors retirée.
3. **T1 : greffe en 20261204200430 ATTRIBUÉ** (libre sur origin). 200410/200420 de l'ancien conteneur ne sont pas reprises sous ces numéros. 200430 ne se pose qu'après T2 (200200–200230).
4. **Ordre des corps de netz_zwilling_verlauf** : le dernier corps posé porte les lignes « -- lot T0 » ET « -- lot T14 » ; banc qui le prouve (grep des deux marqueurs dans la définition lue en base après rejeu pglite de TOUTE la chaîne dans l'ordre de pose).
5. **T14 touche la paie par étape → contrôle renforcé** : aucun calcul de paie ne change (« tout ce qui va au Lohn reste au Lohn ») ; cmp paie IDENTIQUE staging ET prod, clé AUS ; je relis moi-même le diff de T14 avant le GO, et l'allumage de sa clé demandera la propriétaire.
6. **G1-bis** : base Worker A2 + greffe startTransition ; banc ③ CPU ×4 vert SANS relever la borne de 50 ms.
7. **Rouges hérités** : un seul ajout de 20261204300000 dans la liste vertretung-pglite ; un seul ajout de zwilling:eskalation_1204 dans ETAT-CIBLE.json.
8. **Demande de pose** (§5 de POSE-DEUX-COMPTES-1204.md) : une seule branche d'intégration à la fois, base = prod du journal (actuellement 3e526ed356, train15b), avec la liste des migrations dans l'ordre de pose et leurs inverses.
