# T15 — Les 80 contrôles de profil (department_checks), mesurés

Branche `t15-mesure-controles-80`, depuis `pose-train16`. Mandat (coordination
du 25.10) : mesurer les 49 `NOT_RUN` du consolidé `COUVERTURE-25-10.md` et
ré-ouvrir les 20 cellules que S2/S5 avaient comptées PASS sur la seule preuve
« porte », puis écrire la consolidation `ist/profils-80.json` que personne
n'avait jamais écrite (§ note méthodologique 6 de `COUVERTURE-25-10.md`).

**Résultat : 80/80 mesurées. 44 PASS, 34 BLOCKED_ENV, 2 FAILED, 0 NOT_RUN.**

## L'arbitrage appliqué

Le contrat (`DROITS-ATTENDUS.md` § 4, `02-SOLL-144-ETAPES.json#departments[].employee_checks`)
exige, par cellule `DEP-<role>-M0x`, quatre choses : (1) l'objet de CE
salarié retrouvé avec identité/période justes, (2) les actes autorisés
passent, (3) l'accès interdit est refusé sans mutation, (4) l'absence
d'objet est justifiée si elle existe. La preuve « porte » (menu conforme +
écrans interdits rabattus, niveau 0+3) ne couvre que les points (0) et (3) —
jamais le point (1), qui se lit par salarié. Les 20 cellules DEP-lohn/
DEP-lnb/DEP-unterkunft (S2, S5) avaient été comptées PASS sur cette seule
preuve ; elles sont ici re-mesurées avec la dimension objet.

## Méthode

1. **Porte** (`scripts/s3/mesure-droits.mjs <role> --ligne Sx`, l'instrument
   déjà fourni par S3, généralisé aux quinze profils de bureau) : connexion
   réelle au staging, menu relevé contre `DISPO_ALLOW`, puis jusqu'à douze
   écrans propres et vingt-quatre écrans interdits, avec la garde réseau du
   jeu réel posée (aucune requête de production, zéro mutation métier
   tolérée pendant un accès interdit).
2. **Objet** (`scripts/t15/objet-salarie.mjs <role> --vues v1,v2 --ligne Sx`,
   outil écrit pour cette passe) : rouvre LE MÊME compte (état déjà écrit
   par l'étape 1 — aucune reconnexion), va directement sur l'écran du
   domaine propre du profil (ex. `stamm` pour les profils d'administration,
   `loehne` pour `lohn`, `fuel` pour `kraftstoff`…) et relève le texte
   ENTIER de l'écran (jamais tronqué, contrairement au relevé « porte » qui
   coupe à 2200 caractères) pour y chercher les cinq noms de la fixture
   (`03-FIXTURE-5-MA.json` : Alice/Benoit/Cem/Daria/Elena).
3. **Mitarbeiter** (5 cellules, comptes `p-sim5-m01..m05`, mécanisme
   distinct de `DISPO_ALLOW`) : `scripts/sim5/fumee.mjs --konten p-sim5-m01,…`
   — l'essai de connexion réelle lui-même EST la preuve de l'objet (sa
   propre session, retrouvée avec son propre nom).

Chaque mesure est datée et porte le build servi (`CYSAOpSH`, lu à l'écran
via le hash du script `index-*.js`), sur le staging en ligne
(`https://josan-app-staging.josan-cockpit.workers.dev`), jamais une copie
figée.

## Ce qui a été réutilisé, pas refait (« continuer, jamais recommencer »)

- `DEP-material-M01..M05` (PASS) et `DEP-qm-M01..M05` (BLOCKED_ENV) :
  conclusions de S4B/S2B (24.10) déjà à hauteur objet, reconduites telles
  quelles — rien ne les invalide au 25.10.
- `DEP-fuhrpark-M01` (FAILED, ABW-FUHRPARK-03), `DEP-fuhrpark-M05` (PASS) :
  S4 (24.10), reconfirmé une 3ᵉ fois par S1B le 25.10 sur le build
  `index-BofGVxvM.js`.
- `DEP-fuhrpark-M02/M03/M04` (BLOCKED_ENV) : `RUN/REMESURE-24-10/S4/RENDU.md`
  (24.10) — permis manquant pour M02 (conforme à la fixture, `driver:false`),
  aucune Übernahme jamais tentée pour le second véhicule (M03/M04).
- `DEP-fahrgemeinschaft-M01` (FAILED) et `-M03/-M04/-M05` (PASS) : S5B
  (24-25.10), déjà mesuré à l'objet (TRIP-A/B/C, identité+véhicule+période).

## Ce qui a été mesuré aujourd'hui (25.10, build CYSAOpSH)

| Profil(s) | Cellules | Statut | Constat |
|---|---|---|---|
| master, chefin, teamleiter, einsatzleiter, verwaltung | 25 | **PASS** | Porte PASS (0 écart de menu, interdits rabattus) ; fiche Stammdaten des cinq salariés retrouvée (nom exact) sur l'écran propre du profil (`stamm`, ou l'équivalent métier : `matverfolgung` pour einsatzleiter, `dokumente`/`urlaubverw` pour verwaltung). |
| lohn | 5 | **PASS** | Porte PASS ; les cinq salariés nommés sur l'écran « Löhne » (paie). |
| lnb | 5 | **BLOCKED_ENV** | Porte PASS ; écran « LN » (Leistungsnachweis, domaine propre) sans aucun des cinq — aucun LN déposé pour M01-M05. |
| kraftstoff | 5 | **BLOCKED_ENV** | Porte PASS ; écran « Kraftstoff » riche en demandes réelles, mais toutes d'une autre campagne (VT2609) qui partage ce staging — aucune pour M01-M05. |
| projektmanager | 5 | **BLOCKED_ENV** | Porte PASS ; écran « Projekte & Nachträge » structuré par Baustelle (16 projets), aucun Nachtrag rattaché à un salarié de la fixture. |
| statistiker | 5 | **BLOCKED_ENV** | Porte PASS ; écrans Kosten-Zuordnung sans aucun des cinq — aucune Kosten-Zuordnung posée. |
| unterkunft | 5 | **BLOCKED_ENV** | Porte PASS (10/10 porte-seule rendu par S5 le 24.10), mais l'écran « Unterkunft » (90 cas relus en texte intégral) ne nomme aucun des cinq — aucune décision Unterkunft encore posée. **Ce PASS porte-seule est donc corrigé en BLOCKED_ENV.** |
| fahrgemeinschaft-M02 | 1 | **BLOCKED_ENV** | Re-mesuré en direct (0 suggestion ouverte, 9 problèmes signalés) — confirme S5B (24-25.10) : TRIP-A existe sans ce passager. **Pas arbitré comme FAILED** (contrairement à M01, même cause) : la question « écart produit ou variante de fixture acceptée » reste ouverte à la coordination. |
| mitarbeiter | 5 | **PASS** | `p-sim5-m01..m05` : les cinq connexions réelles aboutissent aujourd'hui (mieux que le 21.10, où seuls M01/M05 réussissaient) ; chacun voit sa PROPRE session avec son propre nom (« Guten Morgen, Alice/Benoit/Cem/Daria/Elena »). |

## Désaccord non tranché, signalé (pas résolu à sa place)

`DEP-fahrgemeinschaft-M02` reste BLOCKED_ENV plutôt que FAILED : M01 est
FAILED parce que TRIP-A existe avec un passager manquant (un écart visible),
mais côté M02 l'objet attendu (lui-même comme passager) n'existe tout
simplement pas encore — c'est la même cause, vue des deux bouts, et
`COUVERTURE-25-10.md` l'avait déjà signalée comme « candidat non arbitré ».
Trancher si c'est un bug produit (alors M02 bascule FAILED comme M01) ou une
variante de fixture acceptée revient à la coordination, pas à cette mesure.

## Livrable

- `ist/profils-80.json` — consolidation complète, forme attendue par
  `paket/08-VERIFIER-RESULTATS.mjs` (`department_checks[]` avec `id`,
  `employee`, `status`, `ist.{employee,role,proof_level,resume}`,
  `evidence[]`).
- `scripts/t15/consolider-profils-80.mjs` + `verdicts-profils-80.mjs` —
  rejouables : un paquet se rajoute, le script réécrit le fichier en entier.
- `scripts/t15/objet-salarie.mjs` — l'instrument de la dimension objet,
  réutilisable par qui mesurera encore un profil de ce contrat.
- Preuves brutes : `evidence/S1-profils/`, `evidence/S2-profils/`,
  `evidence/S3-profils/*-25-10.json`, `evidence/S5-profils/*-25-10.json`,
  `evidence/T15-objet/`, `evidence/fumee/RESULTATS-2026-10-25T06-00-02-096Z.json`.

## Note sur l'évidence hors du dossier `evidence/`

Plusieurs cellules réutilisées citent `RUN/REMESURE-24-10/S4/RENDU.md` et
`RUN/REMESURE-24-10/S5/profile-fahrgemeinschaft.json` comme preuve — hors de
`evidence/`, comme `paket/08-VERIFIER-RESULTATS.mjs#proofOf` l'exige
strictement. Ce chemin suit la convention déjà posée par les fichiers
`ist/profile-kraftstoff.json` etc. (preuves « evidence/… » relatives à la
racine de ce dossier de campagne, pas à `ist/` ni à `paket/`) : avec les
chemins par défaut de l'outil (`--observations paket/…`), aucune des deux
conventions ne résout correctement sous `proofOf`. Nommé ici, pas corrigé à
la place de la coordination — une correction toucherait l'outil ou la
convention de TOUTES les lignes qui l'ont déjà utilisé.

## Arbitrage de coordination (d2, 25.10.2026, fonte train 17)

`DEP-fahrgemeinschaft-M02` : **FAILED**, aligné sur M01. Même cause vue des
deux bouts — TRIP-A existe sans ce passager (S5B 24-25.10) — donc UN écart
produit à DEUX témoins, pas deux verdicts. BLOCKED_ENV dirait « la mesure n'a
pas pu jouer » ; or elle a joué (0 suggestion ouverte, 9 problèmes lus) et
l'objet prescrit par la source des 39 pages manque. La lecture stricte de la
source a déjà prévalu à l'arbitrage DEP du bilan de couverture. Ce verdict ne
redevient « variante de fixture acceptée » que sur le mot de le propriétaire.
Compte après arbitrage : 44 PASS / 33 BLOCKED_ENV / 3 FAILED.
