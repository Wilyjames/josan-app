# concept:v2_verdikt_rolle_1220 — Lage: derselbe Fall, je Rolle im erlaubten Detail (Konzept §17.1 L3, l. 1304)

**Clé** : `read_from["concept:v2_verdikt_rolle_1220"] = "an"` — AUS par défaut (absente). Client seulement
(`src/modules/v2/anschluss/verdiktRolle1220.js` lit la clé ; `lageTor.js` `v2LageFuerLeser` l'appelle après `lageSicht`).
Écrans servis par cette porte : la Lage (`V2LageVoll`, clé `concept:v2_ecran_lage_voll_1218`), `HeuteBuero`, `V2Tafel` — aucun
écran n'est modifié. Il faut l'état réel déposé (`concept:v2_echte_daten_1217`), comme avant.

**Profil** : alle Profile mit dem Recht „plan“ (die Lage öffnet sich wie heute). Volles Detail nur für die Rollen der Tabelle
DETAIL (`propagation/sichtbarkeit.js`) je Domäne: Schicht = Einsatzleitung, Teamleitung, Geschäftsführung ; Fahrzeug = Fuhrpark,
Fahrgemeinschaft, Einsatzleitung, Geschäftsführung ; usw. Ein Mitarbeiter: unverändert (keine Lage, er sieht nur sich selbst).

**Retour / Rückweg** : clé ≠ "an" → `lageRolle` rend le MÊME objet (identité) : la Lage d'hier, à l'octet (banc : sérialisation
identique clé absente / « aus » contre `lageSicht(v2Lage(…))` recalculée, pour chaque profil de la table standard). Aucune donnée écrite.

## Pourquoi
Concept §17.1, lot L3, validation (l. 1304) : « Chaque rôle retrouve le même dossier avec le niveau de détail permis et peut revenir au
point de départ. » La règle de détail par rôle existait (`sichtbarkeit.js verdiktFuer`, table DETAIL) mais aucun écran ne l'appelait :
la Lage montrait le même détail à tout profil qui a le droit « plan ».

## Ce que fait la clé AN
- **Le même dossier** : id, kurz, état, engagement, segment, jour, équipe, ligne d'état et sources restent identiques pour tous les rôles.
- **Rôle de DETAIL** du domaine du verdict : tout le détail, comme hier (même objet).
- **Autre rôle** : le premier motif seulement, coupé avant « : » (règle de `verdiktFuer`), aucun manque détaillé, ni le détail par
  domaine, ni la ligne V1, ni les équipes planifiées. On RÉDUIT, jamais on n'ajoute : aucun champ neuf, aucun texte neuf.
- Refus (sans droit « plan », table non lue) : le refus d'hier, inchangé.
- Le retour au point de départ : inchangé (la Lage garde ses liens d'hier).
- Jamais : un montant, un motif d'absence, un id technique, une ville de plus qu'hier. Ni paie, ni Projekte.

## À allumer avec
`concept:v2_echte_daten_1217` + `concept:v2_ecran_lage_voll_1218` (déjà AN en prod).

**Empfehlung: an** — client seul, AUS = octet, aucune lecture neuve, aucune écriture. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`src/modules/v2/anschluss/verdiktRolle1220.js` (neuf : clé, DETAIL recopiée de `sichtbarkeit.js`, `verdiktRolle`, `lageRolle`) ;
`src/modules/v2/anschluss/lageTor.js` (ligne complétée, aucune ligne ajoutée) ; ligne dans `src/modules/v2/pilot/plan.js`.
`sicht.js` et `kern/verdikt.js` : inchangés (sicht.js reste une feuille : banc sicht-1218 ①).

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/anschluss/__tests__/verdikt-rolle-1220.test.js` : AUS = octet et identité pour chaque profil ; AN = mêmes ids et
états, détail entier pour DETAIL, réduit pour les autres, aucun champ neuf ; DETAIL = recopie exacte ; contre-épreuves (droit plan
retiré, Mitarbeiter, verdict construit).

## Standardwerte
Aucune valeur à régler. La table DETAIL est celle de `propagation/sichtbarkeit.js`.
