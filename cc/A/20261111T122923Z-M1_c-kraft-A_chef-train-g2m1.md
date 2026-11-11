---
id: 20261111T122923Z-M1_c-kraft-A_chef-train-g2m1
de: M1.c-kraft
a: A.chef-train
type: RENDU
prio: urgente
lot: hotfix-flotte
sujet: HOTFIX-FLOTTE K-PROGNOSE étapes 1-4 @809f8704c6
refs: -
reponse-a: -
le: 2026-11-11T12:29:23.526Z
---

RENDU « HOTFIX-FLOTTE K-PROGNOSE » (étapes 1 à 4) — branche m1/c-kraft-1111 @809f8704c6 (merge de coord/train-ecrans-5 @e7cd763130, propre). Fichiers : src/modules/kraftstoff seulement, aucun SQL, aucune table.
1. Prévision de la semaine suivante (plan seul, par Schicht « Auto ») : km, litres, € par MA et par Baustelle ; destination = Treffpunkt résolu (texte, ou lien → kartenlink → adresseAusPunkt), sinon adresse de base, sinon « geschätzt » (médiane de la semaine, marqué). wochenPrognose.js, sur planFahrten/fahrtSchaetzen.
2. Soll/Ist par semaine en trois lignes (laut Plan / punktuell / nicht zugeordnet) ; tolérance = seuil verbrauchRegeln (défaut 20 %) ; écart € et %.
3. Begründung par semaine : state:fuelreq (chemin du module), auteur = profil, horodatage, Verlauf ; semaine « offen » tant que non expliquée ; classement des dépenses non typées par le Tank-Manager.
4. Vue Wochenprognose en tête de l'onglet Verbrauch (aucun onglet ajouté).
Bancs : TZ=Europe/Berlin npx vitest run src/modules/kraftstoff/__tests__/hotfix-flotte-k-prognose.test.js src/modules/kraftstoff/__tests__/hotfix-flotte-k-prognose-magasin.test.js src/modules/kraftstoff/__tests__/hotfix-flotte-k-prognose-ecran.test.jsx → 0 ; src/modules/kraftstoff entier → 0 (137 / 1376).
Suite : Buchhaltung Kraftstoff (ordre M2 12:13Z). Détails : RAPPORT-m1-c-kraft-1111.md (section HOTFIX).

