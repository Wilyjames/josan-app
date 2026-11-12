# RE-MESURE S5 · 24.10.2026 — RENDU

Ordre de le propriétaire du 24.10 (relayé par la coordination, session d2) : les
correctifs posés sont re-mesurés à l'écran sur le staging en ligne, IST
contre SOLL. Staging déjà semé : rien n'a été re-semé. Niveau de preuve
partout : `BROWSER_STAGING`.

**⚠ Repartage de comptes en cours de mesure (d2, 17 h 51, message reçu
après le début de ce travail) :** `p-rolle-fahrgemeinschaft` m'a été retiré,
pris par la ligne **S5B**. Je ne détiens plus que `p-rolle-unterkunft`. Un
run X16 était en cours sur les deux comptes à ce moment ; le processus a été
arrêté **immédiatement** (aucune donnée perdue : le compte
`p-rolle-unterkunft` avait fini, `p-rolle-fahrgemeinschaft` n'avait encore
rien écrit). Tout ce qui suit sous `p-rolle-fahrgemeinschaft` date d'**avant**
le repartage (les 5 contrôles DEP) ; tout le reste est rejoué après, sous
`p-rolle-unterkunft` seul.

## Tête

- Code mesuré : `sim5-remesure-s5` basée sur l'état courant de la branche de
  travail (fonte des correctifs posés, au-delà de `sim5/kampagne`).
- Staging : `https://josan-app-staging.josan-cockpit.workers.dev`.
- Harnais récupéré depuis `origin/sim5/mesure-s5` (scripts `s5-*.mjs`, non
  réinventé) et l'instrument des 80 contrôles depuis `origin/sim5/mesure-s3`
  (`scripts/s3/mesure-droits.mjs`, `DROITS-ATTENDUS.md`,
  `INSTRUMENT-DROITS.md`). Baseline de la mesure d'origine (21.10) copiée
  sous `baseline/` pour comparer IST contre IST.

## Colonne ÉCARTS — preuve d'écran

**Aucun écart neuf trouvé.** Tout ce qui avait été relevé le 21.10 sous mes
deux profils et routé aux lignes Opus tient aujourd'hui, mesuré à nouveau :

| Crosscut | Mesure d'origine (21.10) | Re-mesure (24.10) | Verdict |
|---|---|---|---|
| X16 langues+375px | 25 écarts (`ist/formes-X16.json`) | **0 écart**, 6 langues × 2 largeurs × 17 écrans, `p-rolle-unterkunft` | FIXED, confirmé |
| X18 DST (`/plan`, semaine 19-25.10) | « aucun écran n'en dit rien » (ABW-X18-DST-01) | la phrase de règle est à l'écran, **correctement traduite** en de/fr/ro, « la nuit du changement dure 25 heures », `data-anker="plan.zeitumstellung"` | FIXED, confirmé |
| X12 persistance (BL-X12-01) | 350 puis 9 lignes après rechargement — blanc nommé, pas un écart | mesuré avec attente de stabilité (3 relevés identiques) : **460 lignes, stables, identiques avant/après rechargement** sur `/unterkunft` et `/fahrgemeinschaft` (écran) | confirmé : c'était un artefact de chargement, pas un défaut |

Détail des preuves : `evidence/s5-formes-base-brut.json` (X16),
`evidence/s5-transversaux/x12-stabilite.json` (X12),
`evidence/s5-transversaux/brut.json` (X15, X18, chapitre 29) — tous écrits le
24.10, niveau `BROWSER_STAGING`.

## Colonne BLANCS — cause nommée

| Id | Quoi | Cause |
|---|---|---|
| `BL-X14-REMESURE-01` | X14 (changement de compte) non rejoué | exige de se connecter successivement aux DEUX comptes dans le même contexte navigateur ; je ne détiens plus que `p-rolle-unterkunft` depuis le repartage du 24.10. À reprendre par une mesure jointe S5+S5B, ou par la coordination. |
| `BL-X15-01` (tenu, inchangé) | la distinction inconnu/vide/zéro sur `/fahrgemeinschaft` | toujours aucune source non lue mesurable sur cet écran (0 mention d'inconnu) ; le VIDE y est bien dit. Relevé identique au 21.10, non périmé. |
| `BL-X14-ACCOUNT / X12-PERSIST langue-appareil` (tenu, SOLL_TO_DECIDE) | la langue choisie reste à l'appareil, pas au compte, après déconnexion/reconnexion | décision déjà tranchée par le propriétaire comme SOLL_TO_DECIDE (`fix/ABW-X12-PERSIST-01.md`, `fix/ABW-X14-ACCOUNT-02.md`) : `josan:anzeige` est une décision d'appareil, effacer la clef en perdrait une autre. Je n'invente pas de nouveau verdict ; je confirme que le comportement n'a pas changé. |

## Priorité du jour — le flux Unterkunft complet

Mesuré sous `p-rolle-unterkunft`, console `/unterkunft` : les cinq onglets
(`Entscheidung`, `Übersicht`, `Unterkünfte`, `Baustellen`, `Verträge &
Zahlungen`) s'ouvrent tous, chacun avec son contenu propre (`29`–`481`
lignes de la maison relevées par onglet). Chaîne complète confirmée :

1. **Console (Entscheidung)** : 90 cas évalués, règle de décision affichée
   en clair (« Es wird nichts gebucht » — rien n'est réservé par la seule
   lecture), colonnes « Unterkunft prüfen / vorhanden / Angaben fehlen /
   Kandidat von Hand eintragen » toutes distinctes et peuplées.
2. **Besoins du plan (Baustellen)** : la règle du besoin est énoncée à
   l'écran mot pour mot (« Wer weit von der Baustelle wohnt, braucht
   wahrscheinlich ein Bett — die Schwelle ist einstellbar […] Das System
   zeigt, es entscheidet nicht »), colonne « Bedarf wahrscheinlich »
   peuplée par chantier.
3. **Einquartieren (Unterkünfte)** : le bouton `+einquartieren` d'une carte
   de logement ouvre le volet de saisie (`unterkunft.haeuser.belegen.*`),
   avec son bouton `speichern` présent — la chaîne console → besoin →
   Einquartieren est reliée de bout en bout. **Aucune soumission jouée** :
   le staging est déjà semé, je n'ai pas créé de nouvelle occupation pour
   ne pas altérer les données d'une autre ligne.

Détail : `RUN/REMESURE-24-10/S5/unterkunft-manager-console.json`.

## Mes 10 contrôles DEP — COMPLET, PASS

Mesurés avec l'instrument de S3 (`scripts/s3/mesure-droits.mjs`), **avant**
le repartage de comptes (les deux comptes m'appartenaient encore) :

| Profil | Menu Soll=Ist | Écrans interdits servis | Écritures spontanées |
|---|---|---|---|
| `p-rolle-unterkunft` | 17/17, 0 manquante, 0 en trop | 0/24 | 8, toutes sur `state:unterkunft_entscheidungen` (territoire propre) |
| `p-rolle-fahrgemeinschaft` | 19/19, 0 manquante, 0 en trop | 0/24 | 0 |

Détail : `RUN/REMESURE-24-10/S5/profile-unterkunft.json`,
`profile-fahrgemeinschaft.json`.

## Chapitre 29, part bureau (bornée à mes comptes)

- **S141** : navigation (menu, recherche, lien, rechargement, retour) —
  PASS entier. La langue sur les libellés, qui avait échoué le 21.10 (25
  écarts renvoyés à X16), tient maintenant : FIXED, confirmé par le X16
  ci-dessus.
- **S142** : cloche et panneau de notifications — PASS pour la lecture ;
  le push reste `BLOCKED_ENV` (aucun appareil, aucune autorisation possible
  dans ce conteneur — pas un défaut de Josan).
- **S143** : je ne suis pas Administrator — refus de `/diagnose` et
  `/speicher` vérifié et nommé (« Diese Ansicht ist für dein Profil nicht
  freigegeben (Unterkunft) »). `DENY_VERIFIE`, aucun droit ajouté.
- **S144** : mes deux métiers retrouvent leurs objets (`bilanz`, `monat`,
  `unterkunft`, `fahrgemeinschaft` tous `ok`) — `PARTIEL` par construction
  (le reste du chapitre appartient aux autres lignes).

Détail : `evidence/s5-transversaux/brut.json`.

## Ce qui n'est pas de moi désormais

Les instances `fahrgemeinschaft` du chapitre 13, ses DEP (déjà complets et
livrés ci-dessus, datés d'avant le repartage) et sa part des crosscuts de
forme appartiennent à la ligne **S5B** à partir du message de 17 h 51. Je ne
m'y reconnecte plus.

## Livré

Push sur `sim5-remesure-s5`. Rien ne reste en file pour moi dans ce
périmètre réduit, hors X14 (blanc nommé, hors de ma portée seule).
