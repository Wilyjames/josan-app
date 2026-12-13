# Rapport HOTFIX 2 — « Was bei dir liegt » : seul le profil principal compte (13.12.2026)

Branche `z1/hotfix-profil-1213` (partie de `z1/zwilling-fusion-1213` @ 5707997baf). Rien n'est posé, aucune clé allumée.

## 1. La plainte et sa cause exacte (vérifiée)

Capture prod : le compte de la propriétaire (principal **Administrator** = `master`) reçoit « aus dem Katalog » :
Panne/Schaden (Fuhrpark), Fahrzeug nehmen ×2 (Fuhrpark), Monatsabschluss Stunden und Lohn, Krankmeldung oder Absage,
Projekt-Controlling. Aucune de ces lignes du catalogue ne nomme `master` (0a1d476592 → fuhrpark, material ;
c515064200 → fuhrpark ; e107707936 → lohn ; 4011837408 → verwaltung, lohn ; 4e19221872 → statistiker, projektmanager).

Cause, confirmée dans `20261213030000_zwilling_katalog_verteilung.sql` et reproduite sur PGlite :
1. `zwilling_konto_profile(uid)` = `drole` **+ tous les `droles`** → le compte master à 15 profils « porte » tout le bureau ;
2. `zwilling_meine_ablaeufe()` donne **toutes** les étapes de l'Ablauf à chaque profil de la ligne (le modèle entier).
   Le banc montre l'avant : ce compte reçoit exactement les 6 étapes de la capture.

Ce n'était pas un choix de la propriétaire : `droles` sert à basculer de vue. La voie « moteur » (Netz) avait déjà la même
correction le 08.12 (`20261208034100_zwilling_mein_fokus_profil_aktiv`) ; la voie du catalogue (13.12) l'avait perdue.

## 2. La correction — clé `fix:nur_hauptprofil_1213` (AUS par défaut)

Migration additive `supabase/migrations/20261213121300_zwilling_nur_hauptprofil.sql` (sha 81fa803ce5), inverse
`supabase/rollback/20261213121300_zwilling_nur_hauptprofil_inverse.sql` (remet les corps d'hier à l'octet, ferme les deux
portes neuves, n'efface rien). Fiche `docs/schalter/fix-nur-hauptprofil-1213.md`.

- **Seul le profil principal** compte. Comptes d'un profil, dans l'ordre : (a) les **Träger choisis par la propriétaire**
  (table neuve `zwilling_profil_traeger`, passe avant tout, même un compte de direction — cas Statistiker) ; (b) les
  comptes qui l'ont en **principal** ; (c) ceux qui l'ont en **secondaire, sauf direction** (principal master/chefin) ;
  (d) personne → **« ohne Hauptträger »** (la ligne reste au profil, visible dans la Verteilung).
- **Étape par étape** : chaque compte ne reçoit que l'étape de **son** profil (Funktion → Abteilung, sinon `besitzerRolle`
  de la tâche) ; profil inconnu : seule la **première étape ouverte** va aux profils de la ligne.
- Suit la même règle : `zwilling_meine_ablaeufe`, `zwilling_verteilung` (+ `quelle`, `ohne_haupttraeger`),
  `zwilling_vertreten_von` et `zwilling_profil_abwesend` (Vertretung), `zwilling_e6_profil_da`, `zwilling_fakten_lesen`
  (cloches, bande, compteurs), `zwilling_darf_schliessen`. **Gardes de droit inchangées** (`zwilling_buero_garde`,
  `zwilling_darf_regeln`, `zwilling_konto_profile`, `zwilling_profil_konten`, gardes Zustand/Soll/Regler).
- RPC neuves : `zwilling_traeger_lesen()` (bureau) et `zwilling_profil_traeger_setzen(profil, konten uuid[])`
  (Geschäftsführung/Administrator, comptes actifs du bureau, journal `zwilling_profil_traeger_verlauf` + Verlauf de l'app,
  jamais effacé). Saisie possible clé AUS (pour que Z1 entre les choix avant d'allumer).
- Catalogue : aucune ligne modifiée, lignes eig intouchées.

**Preuve PGlite** (`src/modules/tagesbericht/__tests__/hotfix-profil-1213-pglite.test.js`, 22/22), 20 comptes = la
répartition de prod (chefin 3, einsatzleiter 2, lnb 3, lohn 1, master 2, material 2, projektmanager 1, qm 2, teamleiter 1,
verwaltung 3 ; fuhrpark, kraftstoff, unterkunft, fahrgemeinschaft, statistiker seulement en secondaire) :
- clé absente ou « aus » : **toutes** les sorties des 7 fonctions, pour les 20 comptes, identiques à avant la migration ;
- clé AN : master (15 profils) → **0** des 6 étapes ; direction → rien par ses secondaires ; material+fuhrpark → les
  étapes Fuhrpark ; lohn → Monatsabschluss + l'étape Lohn de Krankmeldung ; verwaltung → l'étape Verwaltung seulement ;
  Projekt-Controlling → projektmanager ; aucune étape perdue ; unterkunft → « ohne Hauptträger » ;
- Träger choisis : Statistiker → un compte master (direction) reçoit les tâches Statistiker ; Fuhrpark 1, Kraftstoff 2,
  Unterkunft 1, Fahrgemeinschaft 1 ; retrait = règle du principal ; droits (42501) ; journal ;
- Vertretung : les Träger Fuhrpark absents → la Vertretung reçoit, « durch » dit pour qui ; inverse vérifié.

## 3. L'écran « Was bei dir liegt » ultra premium — clé `zwilling:fokus_premium_1213` (AUS par défaut)

`src/modules/tagesbericht/components/FokusPremium.jsx` (sha ff6e930e83), branché dans `MeinZwillingFokus.jsx` ; fiche
`docs/schalter/zwilling-fokus-premium-1213.md`. Groupé par urgence (Überfällig → Heute → Diese Woche → Später → Ohne
Frist, chiffre par groupe) ; **une ligne par étape** : Frist · pourquoi (« Dein Profil: X », « In Vertretung für X »,
« Von der Inhaberin zugeteilt: X », « Deine Funktion: … ») + fil Ablauf → Schritt n von m + titre · action pleine ; au
téléphone, carte empilée. Plus de cartes de hauteurs disparates : aucune rangée à trous (mesuré). État vide centré.
Uniquement jetons `--tbd-*` (préfixe `tb-wbl-` : `tb-mzp-` existait déjà dans la feuille de l'app).

**Verteilung** : onglet « Träger » (sha ed1b41eaac puis 7d5364adef, sous `fix:nur_hauptprofil_1213`) : bandeau « N Profil(e) ohne
Hauptträger: … », profils sans Träger en tête, marques « Von der Inhaberin gewählt / Hauptprofil / Über Zweitprofil »,
choix des comptes par puces (jamais `<select>`), « Wahl aufheben ».

Exigence du moniteur 21:9 du bureau (2560 × 1080, sha 7d5364adef) : au-delà de 1500 px de conteneur, les groupes
d'urgence se placent côte à côte en colonnes (auto-fit : autant de colonnes que de groupes, ni colonne étroite ni trou),
l'essentiel tient en 1080 px ; Träger/Vertretung en 1 / 3 / 5 colonnes (15 profils : aucune case vide), le panneau va
jusqu'à 2400 px sous la clé. Sans `ui:responsive_gesamt`.

Captures relues (AVANT/APRÈS, 390, 1440, 1920 et 2560, clair et sombre, + Träger) : AVANT reproduit la capture (6 étapes étrangères,
cartes à trous) ; APRÈS, master ne voit que ses étapes, lignes alignées, contraste ≥ 4,5 partout.
`src/App.jsx` : aucune ligne touchée. Paie : rien touché.

## 4. Bancs

| Banc | UTC | Berlin |
|---|---|---|
| hotfix-profil-1213-pglite (serveur) | 22/22 | 22/22 |
| hotfix-profil-1213.test.jsx (AUS à l'octet contre l'empreinte d'avant, premium, Träger) | 19/19 | 19/19 |
| hotfix-profil-1213-browser (Chromium, 390/1440/1920/2560 × 1080, clair/sombre) | 32/32 | 32/32 (16/16 avant l'ajout 21:9) |
| 275 bancs liés (fichiers et fonctions touchés, Zwilling, Vertretung, design, App) | 273/275 fichiers, 5246 tests verts | 273/275, 5246 verts |

Les 2 rouges restants : `design.klassen-existieren` et `design.schrift-einheitlich`, **déjà rouges sur la base
5707997baf** (vérifié dans un worktree), pour r36/*, StundenKette, LnStandKarte, raccord7, etape5 et `.zvr-zu` 20px
(ancien) ; aucune entrée de ce hotfix n'y reste (mes 3 entrées corrigées : export par défaut de FokusPremium, onglet Träger
dans VerteilungRegler.jsx, taille au jeton).

Rouge rencontré : `vertretung-pglite.test.js` (liste des migrations postérieures à D1) — ajout de 121300 à la liste,
comme pour les six migrations du 13.12 ; assertion inchangée (sha 7786e015ba).

## 5. Après la pose (Z1)

1. Poser 20261213121300 (staging puis prod). 2. Saisir les Träger choisis par la propriétaire par
`zwilling_profil_traeger_setzen` (Fuhrpark 1 compte, Kraftstoff 2, Unterkunft 1, Fahrgemeinschaft 1, Statistiker 1 —
compte de direction, choix explicite). 3. Allumer `fix:nur_hauptprofil_1213`, puis `zwilling:fokus_premium_1213`.

Reste hors de ce hotfix (signalé) : la matrice du Regler (`zwilling_regler_lesen`, voie HF3) compte encore les comptes
par `zwilling_profil_konten` (drole + droles) — affichage seulement ; `zwilling_ablauf_kontrolle` laisse la Leitung tout
voir (droit, inchangé).

## Suite (13.12) — le profil principal partout

Base : `origin/z1/zwilling-fusion-1213` fusionnée (323b43e5d2). Migration `20261213610000_zwilling_nur_hauptprofil_ueberall.sql`
(additive, inverse dans `supabase/rollback/` qui rend les corps d'hier, rien d'effacé).

- **Matrice du Regler** : `zwilling_profil_konten` suit la clé (AN : comptes résolus — choisis par la propriétaire, sinon
  profil principal, sinon secondaire hors direction ; AUS : corps d'hier). `zwilling_regler_lesen` n'est **pas réécrite** :
  elle lit `cardinality(zwilling_profil_konten(b))`, dans le corps 090000 comme dans celui de N1 (600300, absent de la
  fusion) — la matrice suit donc la clé quel que soit le corps posé. Sur les comptes de prod (PGlite) : 69 → 27 comptes (rectifié : 69, et non 65 annoncé le 13.12 au matin) ;
  le compte maître est compté une fois (master), le compte direction choisi pour Statistiker y est compté.
- **Ablauf-Kontrolle** (corps 120000) : ce que je vois = mon profil principal ; Träger personne = son profil principal ;
  « la Leitung voit tout » inchangé.
- **Revue** — restent volontairement sur drole + droles (gardes de droit) : `zwilling_konto_profile` dans les gardes,
  `zwilling_darf_regeln`, `zwilling_regler_leitung`, gestes Leitung de 110500, traces `von_profil`,
  `zwilling_katalog_lesen.ich` (droit chefin de D1).
- **Bancs** : `hotfix-profil-1213-ueberall-pglite.test.js` 11/11 (AUS à l'octet : matrice, Kontrolle des 20 comptes,
  katalog_lesen, profil_konten ; AN ; inverse) ; liste b5 (24 fichiers lisant ces fonctions ou l'arbre des migrations)
  verte après exclusion de 610000 du monde du banc 121300 ; HF2 complets 57 + 51 — UTC et Europe/Berlin.
- **Captures** Regler (`?s=regler`) 390/1440/2560 clair/sombre avant/après : aucun débordement. À 2560, la colonne de tête
  de l'écran HF3 est étroite (texte coupé) — mise en page HF3, non touchée ici.

## Revue transversale (13.12) — « profil principal seulement » sur tout ce qui arrive

Migration `20261213670000_zwilling_nur_hauptprofil_glocke.sql` (+ inverse, corps d'hier). Banc
`hotfix-profil-1213-transversal-pglite.test.js` : garde statique (serveur ≥ 121300 et client) + PGlite sur les 20 comptes
de prod (somme d'hier **69** — rectifie le « 65 » annoncé plus haut ; clé AN **27**).

| Lot / branche | Distribution par profil trouvée | Suit le Träger ? | Suite |
|---|---|---|---|
| Fusion · `glocke_empfaenger` (r35, unique chemin des copies depuis Q7) | « dispo:<profil> » → drole, droles, tout master | non | **corrigé** 670000 sous la clé (profil sans Träger → destinataires d'hier) |
| Fusion · `zwilling_hauptprofil_konten` (cloches du catalogue, 110000) | drole seul, sans le choix | non (Fuhrpark, Kraftstoff, Unterkunft : personne) | **corrigé** 670000 sous la clé |
| Fusion · N3 `n3_lv_verbrauch_ticken`, `n3_bg_frist_ticken` | via `glocke_empfaenger` | oui (par 670000) | — |
| Fusion · concept-reste `zwilling_regler_titulare`, N1 `zwilling_regler_lesen` (600300) | via `zwilling_profil_konten` | oui (610000) | — |
| Fusion · gardes (`leitstand_garde`, `josan_ja_messen`, `vertretung_setzen`) | `zwilling_konto_profile` en garde de droit | sans objet | — |
| F5b `z1/f5b-module-1213` (54a96c400a) | panneaux par `drole` (client) | oui | rien |
| J2 `z1/j2-josan-1213` (e60bcfc76e) | noms de profils de la cloche Krank (texte) ; livraison par `glocke_empfaenger` | oui (par 670000) | rien |
| N3 `z1/n3-circuits-1213` (9598858cd6) | cloches via `glocke_empfaenger` | oui (par 670000) | rien |
| Q10, t2 (Q2) | déjà dans la fusion ; aucune distribution par profil | sans objet | — |
| MESURE `z1/mesure-1213` | branche absente du dépôt au 13.12 | à revoir à son arrivée | le banc transversal rougira si besoin |
| Client « Meine Schritte » (`ablaufSicht.js`, `rollen`) | drole + droles envoyés | serveur borné au profil actif (034100/034200, clé `zwilling:mein_fokus_1208`) | rien |
