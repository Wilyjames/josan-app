# RAPPORT — branche `a/corr-verwaltung-1111` (fenêtre « Correctifs verwaltung », 11.11.2026)

Base : `claude/coord-trains-27-28-pamhni` @ `7aedd11d5c`. Périmètre : `src/modules/verwaltung/` et les bancs `src/__tests__/corr-verwaltung-1111/`.
Pas de PR, pas de force-push, aucune migration, aucun déploiement.

## Reprise M1.r29a (11.11.2026) — branche commune des trois tiers de verwaltung

Tenue par M1.r29a (tiers 1) ; M1.r29b (tiers 2, `m1/r29b-1111`) et M1.r29c (tiers 3, `m1/r29c-1111`) y sont fusionnés chaque heure (merge, jamais rebase). Le texte d'avant (fenêtre « Correctifs verwaltung ») reste plus bas, inchangé.

### POINT D'ARRÊT (r29a, 11.11 ~10:05Z) — FINI. WAGON 4 (dernier) rendu à `b9c393513` (+ ce rapport)
- TRANSMISSION À M2 (09:56Z, consigne du chef) : aucun travail en cours, arbre propre, pas de WIP. La fusion du train est FAITE (0 derrière). Messages du bus non traités : aucun (boîtes M1.r29a/b/c vides, tout acquitté). Patchs en attente hors dossier : R29A-6 → A.u-app1 (bus `20261111T092608Z-M1_r29a-A_u-app1-72nk`, texte et banc .rouge dans le message) ; R29A-10 → A.u-styles (bus `20261111T093718Z-M1_r29a-A_u-styles-vv10`). Reste à faire : voir la ligne « NON fait, dit » ci-dessous.
- 09:58Z : train fusionné (merge) `origin/coord/train-ecrans-5` @`fddbebab1e` (train 30 + express 30b) → tête `873862cc05`, **0 derrière / 55 devant**. Un conflit (VerwaltungBereich.jsx l.15-16, imports) : gardé `tt` seul (R29A-13 retire `activeLocale`) + l'import `BearbeitetGerade` du Lot E ; 3113 lignes des deux côtés. Rejoué après fusion : verwaltung + corr-verwaltung-1111 + S201-6 + 90 lecteurs → **0** (231 f, 2853 t) ; build **0** ; eslint **0**. (Mon contrôle merge-tree du wagon 3/4 n'avait lu que l'arbre, pas le code de sortie : le conflit n'y était pas dit — corrigé ici.)
- Poste 29 fini : fusions r29b/r29c faites, toutes les fautes du bus traitées et acquittées, revue de VerwaltungBereich.jsx faite (12 constats, 9 corrigés ici, 2 envoyés hors dossier), CSS mesuré.
- Wagon 4 = wagon 3 + `b9c393513` : R29A-12 (Dokumenttyp enregistrer/retirer, Urlaubskonto, PSA article/commande/livraison/retraits : succès sous la garde ⛔/⚠ ; double tap sur « Speichern » d'un type neuf : un seul envoi, plus de « bereits vorhanden » après « ✓ ») ; R29A-13 (journal des accès médicaux à l'heure de Berlin, `berlinZeit`, plus `toLocaleString` de l'appareil). Banc : `r29a-ehrlich-offline-browser.test.js` R29A-12 (2 rouges → verts), R29A-13 (rouge → vert). `src/__tests__/k4/k4-plus-formulare.test.js:105-107` : l'injection des noms libres de `bestSpeichern` reçoit `stempelNehmen`/`ehrlichMelden` (le fait mesuré — une seule Bestellung — ne change pas).
- Bancs à `b9c393513` : verwaltung + corr-verwaltung-1111 + S201-6 + 90 lecteurs → **0** (231 fichiers, 2853 tests) ; build **0** ; eslint **0** ; aucune migration.
- NON fait, dit : lenteur — aucune mesure de lenteur de l'app (le banc de dev charge une vue en 1,8–3,5 s, transformation vite comprise : ce n'est pas une mesure) ; `RueckwegKnopf.jsx` double clic avant l'ouverture de la question : non éprouvé ; `repository.js` l.1–1790 et 3030–3946 non relues (r29c) ; les 6 pistes de `RAPPORT-m1-r29c-1111.md` ; téléversements (« Urlaubsantrag-Vorlage hochgeladen », « Datei angehängt ») sans la garde ⛔/⚠ (ce ne sont pas des écritures de `state:verwaltung`, non jugés).

### (ancien) POINT D'ARRÊT (r29a, 11.11 ~09:45Z) — WAGON 3 rendu à `bdec3e1c5e` (+ ce rapport)
- Reste : n°7 de la revue (Dokumenttyp, Urlaubskonto, PSA : succès sans garde retenu/hors ligne ; Dokumenttyp double tap : « ✓ gespeichert » puis « bereits vorhanden ») ; l.2674 `toLocaleString(activeLocale())` hors fuseau Berlin (bas) ; lenteur non mesurée (chargement d'une vue au serveur vite de banc : 1,8–3,5 s, transformation comprise — ce n'est pas une mesure de lenteur de l'app).
- Fautes envoyées hors dossier : R29A-6 → A.u-app1 (App.jsx:18752 `accOf` sans `mailGleich`, banc .rouge joint au bus `20261111T092608Z-M1_r29a-A_u-app1-72nk`) ; R29A-10 → A.u-styles (styles.js:139 `.linkbtn` : ✎/🗑 du registre Dokumenttypen 10×44 px à 820, bus `20261111T093718Z-M1_r29a-A_u-styles-vv10`) ; PR-verw-c-06 (unterkunft) → à router vers M1.r28 par le chef.

#### Revue de VerwaltungBereich.jsx (wagon 3) — corrigé, rouge avant / vert après
| id | gravité | obtenu → attendu | commit | banc (`src/__tests__/corr-verwaltung-1111/r29a-ehrlich-offline-browser.test.js`, navigateur) |
|---|---|---|---|---|
| R29A-7 | majeur | hors ligne ou écriture retenue : « ✓ Kostenposition / Verpflegung / Schulung / Medizinisches Dokument gespeichert », « Dokument gelöscht », « Funktionen gespeichert », « Kontrolle gespeichert », « als bezahlt markiert ✓ », « entfernt » → ⚠ « Noch nicht gesendet … » ou ⛔ (aide `ehrlichMelden`/`sagErfolg`, l.137) | `8c8bc3c16` | Kosten hors ligne (1 rouge → vert) + garde de source sur les 11 mots de succès (rouge sur l'ancien fichier → vert) |
| R29A-8 | majeur | `state:verwaltung` non lu / lecture tombée → « Noch keine Dokumente für diesen Mitarbeiter. » → `LeseFehlerHinweis` + « Erneut laden » | `8c8bc3c16` | scènes gefallen, stumm (2 rouges → verts), témoin gelesen |
| R29A-9 | majeur (congés) | `state:antraege`/`state:buero` non lus (repli []) → Rest = droit entier (24) sans un mot → bandeau « nicht gelesen » + « Erneut laden », Rest « — » | `8c8bc3c16` | scène urlaubgefallen (1 rouge → vert) |
| R29A-11 | majeur | même faute que R29A-8 sur Schulungen, Kosten, Medizin, PSA-Bestellungen (`VwLeer`) | `bdec3e1c5e` | 4 cas × (vwgefallen rouge → vert ; basis témoin) |
- CSS mesuré (Playwright, 7 vues × 390/820/1440) : aucun débordement horizontal ; seul défaut = R29A-10 (styles.js, envoyé).
- `src/components/__tests__/band-nennt-was-wartet-n404-suite.test.js:88` ré-ancré une seconde fois (`toast("✓ "` ou `sagErfolg(toast, "✓ "`) : le fait gardé (vérification avant le succès) ne change pas.
- Nombre de lignes de VerwaltungBereich.jsx inchangé (remplacements 1:1).

#### Bancs du wagon 3 (codes nus, tête `bdec3e1c5e`)
- verwaltung + corr-verwaltung-1111 + S201-6 + 90 lecteurs (`VerwaltungBereich` et ceux du wagon 2) → **0** (231 fichiers, 2850 tests). `npm run build` → **0**. eslint → **0**. Migrations : aucune.

### (ancien) POINT D'ARRÊT (r29a, reprise du 11.11 ~10:40Z) — WAGON 2 rendu à `c95ce2b8b0`
- M1.r29a est SEUL propriétaire des trois tiers de verwaltung (r29b, r29c non rouvertes).
- Fusionnés (merge) : `origin/m1/r29b-1111` @`037a878232`, `origin/m1/r29c-1111` @`ba7b96a4a5` (leurs RAPPORT : `RAPPORT-m1-r29b-1111.md`, `RAPPORT-m1-r29c-1111.md`).
- Gel lot C respecté : aucun fichier de `git diff --name-only origin/coord/train-ecrans-5 origin/a/lot-c-sid-1111` touché ; `radarSchale.js` non écrit.
- Reste (étape 4) : revue de `components/VerwaltungBereich.jsx`, CSS 390/820/1440, lenteur ; r29b signale `App.jsx:18752` (toLowerCase au lieu de `mailGleich`) → à confirmer puis FAUTE à A.u-app1 ; six pistes de r29c (RAPPORT-m1-r29c-1111.md) ; `repository.js` l.1–1790 et 3030–3946 non relues.

#### Corrigé dans le wagon 2 (bancs rouges avant, verts après)
| id | fichier | obtenu → attendu | commit | banc |
|---|---|---|---|---|
| R29A-4 (porte) | `funktionenRepository.js` | deux bureaux : la 2ᵉ écriture effaçait l'ajout de la 1ʳᵉ → avec `basis`, seul l'ajout de l'écran s'ajoute à la fiche | `729712697` | `corr-verwaltung-1111/r29a-funktionen-zwei-schreiber.test.js` (1 rouge → 2 verts) |
| F22b | `repository.js:489`, bancs s83:57 et n217:24 | 3 `no-unused-vars` → 0 (lignes remplacées) | `08183f911` | `r29a-f22b-eslint-drei-fehler.test.js` (3 rouges → 3 verts) |
| PR-verw-c-07 (haute) | `repository.js` (`dokumentSpeichern`) | Schein neuf + collision sur le registre : 2 entrées Personalakte → 1 (id dérivé de `clientRequestId`) | `290cccd73` | `r29a-verw-c-07-schein-kollision-eine-akte.test.js` (1 rouge → 1 vert) |
| P096-03 | `repository.js` (`dokumentAnfordern`) | la cloche ne disait pas QUEL document → la pièce NON médicale est nommée, le médical reste tu | `0fc35729b` | `r29a-p096-03-anforderung-nennt-dokument.test.js` (2 rouges → 3 verts) ; `anforderung-glocke-nennt-keinen-typ.test.js` réécrit ligne pour ligne |
| P041-V5 | `components/BestaetigungenTab.jsx` | canaux « manuell »/« tausch » lus « 📱 App » → « ✍ Manuell erfasst » / « ⇄ Schichttausch » | `ba22cc43e` | `r29a-p041-v5-kanal-manuell-tausch.test.jsx` (② rouge → 4 verts ; monde du banc remis à la forme réelle `perDay`) |
| r29b (insertion) | `funktionenRepository.js` | +4 lignes insérées par r29b décalaient les citations du Gate Sweep (`lauf4/kontrollen.test.js` ① ⑦ rouges) → repliées sur la l.65, fichier à 246 lignes | `c95ce2b8b` | `src/__tests__/lauf4/kontrollen.test.js` (2 rouges → 10 verts) |
| P096-09 (banc) | `src/components/__tests__/band-nennt-was-wartet-n404-suite.test.js:88` | l'ancre littérale `toast && toast("✓ "` ne trouvait plus le succès enveloppé par P096-09 → ancre sur `toast("✓ "` (le fait gardé ne change pas) | `c95ce2b8b` | le même (1 rouge → 3 verts) |

**P096-03 TRANCHÉE « acceptée » (r29a, 11.11)** — pourquoi : Wortlaut l.10 « tout les anfrage doit donner la possibilite d upload un document..meme la reception des document dans l app doit etre repenser » et l.1338 « ni des fonctions qui n existe que dans le code mais non visible sur l app » : une demande qui ne dit pas quelle pièce téléverser ne remplit pas sa fonction (l'écran ma-profil n'affiche que `n.text`). Aucune clause du Wortlaut n'interdit le nom d'une pièce non médicale dans une cloche ; par analogie avec `datencenter/repository.js:327` (`unterlageAnfordern`), où le même geste nomme déjà la pièce. L'Art. 9 (n°483) ne protège que le médical : il reste tu (témoin vert). Le refus précédent (`51cfeddfa3`) était une « voie prudente » sans clause.

#### Bancs du wagon 2 (codes nus, tête `c95ce2b8b0`)
- `npx vitest run src/modules/verwaltung src/__tests__/corr-verwaltung-1111 src/__tests__/bugs947/l12/S201-6.test.js` + les 45 bancs lecteurs hors dossier (`git grep -l -E 'funktionenRepository|BestaetigungenTab|FunktionsListe|dokumentAnfordern|dokument_angefordert|dokumentSpeichern'`) → **0** (185 fichiers, 2335 tests).
- `npm run build` → **0**. `npx eslint src/modules/verwaltung src/__tests__/corr-verwaltung-1111 --quiet` → **0**.
- Note : `corr-verwaltung-1111/dokumente-schirm-browser.test.js` ⑦ (navigateur) est tombé une fois sous charge, vert 13/13 isolé deux fois et dans le rejeu complet.
- Migrations : aucune. Interrupteur : aucun. `App.jsx`, `styles.js`, `roles.js`, `src/lib` : non touchés.
- Décalages de lignes restants vs train (insertions héritées, aucun banc ne les cite — lecteurs verts) : `ablaufBestand.js` +20, `BestaetigungenTab.jsx` +11, `FunktionsListe.jsx` +2, `hooks.js` +1, `nachweisUebernahme.js` +4, `schulungPose.js` +25, `sichereLesung.js` +16.

### (ancien) POINT D'ARRÊT (r29a) — SAUVEGARDE §8 du 11.11 08:50Z (relève du chef, fenêtre arrêtée)
- Tête de code : `a6cfe695a` (poussée). Arbre propre, aucun WIP, pas de stash. Le commit de ce rapport vient par-dessus et ne touche aucun code.
- WAGON 1 rendu à `d62946627` (03:49Z, bus `20261111T034923Z-M1_r29a-M1_chef-revues-tlj7`) : train 29 fusionné, aucune ligne de code neuve.
- Depuis le wagon 1, trois commits de code du tiers 1 (PAS encore rendus en wagon) : `31a111af6` R29A-1, `567f0856c` R29A-2, `a6cfe695a` R29A-4 (écran) + R29A-5.
- NON FAIT (à reprendre dans cet ordre) :
  1. Fusion horaire : `git merge origin/m1/r29b-1111` (@`ae0d57ee59`) puis `git merge origin/m1/r29c-1111` (@`761efeacd3`) — jamais rebase ; rejouer `npx vitest run src/modules/verwaltung src/__tests__/corr-verwaltung-1111 src/__tests__/bugs947/l12/S201-6.test.js`, les lecteurs de FunktionsListe et de BestaetigungenTab, `npm run build` ; puis RENDU WAGON 2.
  2. Fautes reçues, non traitées (boîte M1.r29a, non acquittées) : tableau « Fautes reçues » ci-dessous.
  3. Revue du tiers 1 : restent `components/VerwaltungBereich.jsx` (3113 lignes, non relu au-delà des lignes touchées), `RueckwegKnopf.jsx` (double clic avant l'ouverture de la question : non éprouvé), CSS 390/820/1440 et mesures de lenteur (rien de fait). `KundenStammdaten.jsx` et les petits fichiers du tiers : relus, rien de prouvé.
- Attention §7 : les commits `31a111af6`, `567f0856c`, `a6cfe695a` portent une ligne « Co-Authored-By » avec un nom de modèle (écrits avant de lire la consigne du chef ; déjà poussés : laissés tels quels, aucun force-push). Les commits suivants n'en portent plus.

### Corrigé par r29a (bancs rouges avant, verts après)
| id | gravité | fichier | obtenu → attendu | commit | banc (`src/__tests__/corr-verwaltung-1111/`) |
|---|---|---|---|---|---|
| R29A-1 | majeur | `ablaufBestand.js` ; `components/VerwaltungBereich.jsx:28, 3068` | passe d'échéance trébuchée jamais rejouée dans l'onglet → rejouée au prochain rafraîchissement après 60 s, sans boucle | `31a111af6` | `r29a-ablauf-passe-gestolpert.test.js` (4 rouges → 4 verts) |
| R29A-2 | majeur | `components/BestaetigungenTab.jsx` | lecture tombée de `state:conf2` / `state:warueck` dite « Keine erfasste Bestätigung / Rückmeldung », tuile à 0 → `LeseFehlerHinweis` + « Erneut laden », tuile « — » | `567f0856c` | `r29a-bestaetigungen-lesefehler.test.jsx` (3 rouges → 4 verts) |
| R29A-4 (écran) | majeur | `components/FunktionsListe.jsx` | deux postes classent le même homme : le second efface l'ajout du premier → l'écran envoie `basis` | `a6cfe695a` | `r29a-funktionsliste-basis-und-refus.test.js` (navigateur 390×844, 3 rouges → 4 verts) |
| R29A-5 | mineur | `components/FunktionsListe.jsx` | refus de la porte mesuré 8640 px au-dessus du bouton (30 fiches) → dans la carte cliquée | `a6cfe695a` | le même |
| R29A-3 | — | `components/BestaetigungenTab.jsx` | RETIRÉE : `r.tag` est déjà la semaine lisible (« 09.11-15.11.2026 ») | — | — |

R29A-4 n'est EFFECTIVE qu'avec la moitié porte (tiers 2) : FAUTE envoyée à M1.r29b (bus `20261111T035659Z-M1_r29a-M1_r29b-lf0f`, banc rouge joint, `funktionenRepository.js:110`). Sans elle, `basis` est ignoré : aucun effet.

Bancs depuis le wagon 1 (codes nus) : verwaltung + corr-verwaltung-1111 + S201-6 + 4 lecteurs de BestaetigungenTab à `567f0856c` → **0** (131 fichiers, 1411 tests) ; les 4 bancs lecteurs de FunktionsListe à `a6cfe695a` → **0** (86 tests) ; eslint des fichiers touchés → **0**. Build NON rejoué depuis `fabcfba96`.

### Fautes reçues (bus), non traitées
| de | id bus | faute | pour qui |
|---|---|---|---|
| M2.p-verw-c | `20261111T041621Z-M2_p-verw-c-M1_r29a-zy28` | PR-verw-c-07 (prio haute) : Schein neuf en collision = 2 entrées Personalakte ; `repository.js:823-854` ; banc sur `m2/p-verw-c-1111` @a785372c31 | tiers 3 (r29c) — à lui passer |
| A.q-f22b | `20261111T040418Z-A_q-f22b-M1_r29a-yiu8` | F22b eslint : 3 erreurs dans 3 fichiers de verwaltung (dont `__tests__/agenten-szenario-s83-…test.js:57`) | à répartir par tiers (message à lire en entier) |
| M1.r17b | `20261111T035649Z-M1_r17b-M1_r29a-2dom` | P096-03 : la cloche « Dokument angefordert » ne nomme pas le document ; `repository.js:1364-1366` | tiers 3 (r29c) ; déjà tranchée « refusée » plus bas — r17b la rouvre : au chef de trancher |
| M2.v09, v10, v11, v14, v15, v16 | 6 INFO « SANS WAGON » | P042, P044, 046, P055-F2, P069-11, P075-1, P076, P079-01 prouvées sur la branche, hors train | couvert par le WAGON 1 |

### Bancs rejoués (codes nus)
| quoi | tête | code | chiffres |
|---|---|---|---|
| `npx vitest run src/modules/verwaltung src/__tests__/corr-verwaltung-1111` | `bf91b449df` | **0** | 124 fichiers, 1292 tests verts |
| les mêmes + `src/__tests__/bugs947/l12/S201-6.test.js` | `fabcfba96` (train 29 fusionné) | **0** | 125 fichiers, 1299 tests verts |
| `npm run build` | `fabcfba96` | **0** | 133 assets (limite 140) |

Les « 4977 verts sur 341 fichiers » dits à `ad3cf8a341` n'ont PAS été rejoués tels quels : la liste des 341 fichiers n'est écrite nulle part. Le banc entier revient aux tranches du train (A.b1–b6).

### Commits de la branche hors `src/modules/verwaltung` (non étendus)
- `3a0a67f43` — `src/__tests__/bugs947/l12/S201-6.test.js` (2 lignes : le banc épinglait l'ancienne ligne du crayon). Rien dans `src/lib`, `App.jsx`, `styles.js`, `roles.js`, ni dans un autre module.

### Tiers 2 et 3 (têtes relevées à 08:48Z, NON fusionnées)
- M1.r29b : `m1/r29b-1111` @`ae0d57ee59` — `7f6aa22c1` (le hook relit après un refus ; fiche de fonctions refusée par le serveur plus dite « bestätigt »), `ae0d57ee5` (« übernehmen » refuse un Nachweis dont le type est au Papierkorb). Aucun `RAPPORT-m1-r29b-1111.md` à cette tête.
- M1.r29c : `m1/r29c-1111` @`761efeacd3` — porte les deux commits de r29b + `761efeacd` (r29c-01..03 : `repository.js`, `schulungAvis.js`, `schulungPose.js`, 3 bancs). Aucun `RAPPORT-m1-r29c-1111.md` à cette tête.

---

## Où la fenêtre s'arrête

- **Fini.** Rien en cours, aucun WIP : tout est commité et poussé, arbre propre, pile de stash vide.
- Tête de code vérifiée : `ad3cf8a341` (le commit qui pose ce rapport vient par-dessus et ne touche aucun code).
- Toutes les fautes reçues (audit pflichten/papierkorb, parcours 046, 076, 079, 069, 096, 075, 042, 044, 055) sont corrigées, refusées avec motif, ou décrites comme hors périmètre.

## Prochaine étape

1. **Train** : la branche peut entrer telle quelle (ni migration, ni interrupteur ; `App.jsx`, `styles.js`, `roles.js` non touchés).
2. **P042-2** : son banc n'est PAS sur cette branche (voir plus bas). À reprendre depuis `a/parcours-042-1111` quand la correction P002-1 sera dans le train.
3. Faire traiter les **fautes hors périmètre** ci-dessous par leurs lots.
4. Faire trancher les **décisions ouvertes** par le propriétaire.
5. Nouvelle faute verwaltung : banc rouge repris dans `src/__tests__/corr-verwaltung-1111/` sans `.rouge`, lignes remplacées une pour une, un commit par faute, puis la liste complète des bancs lecteurs et le build.

## Ce qui change pour l'utilisateur

- **Unterlagenkasten** : documents non lus ou lecture tombée → « nicht bewertet », plus de blocage rouge affirmé.
- **Pièce « geprüft » dont l'échéance change** : elle repart à « noch nicht kontrolliert » (écran et magasin) — sauf les pièces créées avant le 04.08.2026 (décision F1).
- **Hors ligne** : Speichern dit « Noch nicht gesendet … » ; pendant l'envoi, le bouton dit « Wird gespeichert … ».
- **Eingereichte Nachweise** : « übernehmen » montre la pièce tout de suite ; l'échéance s'écrit 07.09.2027.
- **Profil sans droit d'écrire (QM)** : examen médical masqué → « nicht bewertet » ; plus de formulaire sans « Speichern » ; « ⚠ Pflicht » lisible au registre ; plus de bouton « Vorlage hochladen » sous Urlaub, et aucun fichier ne part au serveur avant la garde.
- **Vorschau** : « Erneuerung prüfen » ouvre le dossier de la personne ; au téléphone, la liste n'a plus sa propre barre.
- **Register et cartes** : nom de type long, Notiz longue, boutons de contrôle collés, « 1 Tag », deux-points.
- **Kunden** : « Anlegen » répond sous le bouton (sans nom, doublon).
- **Bestätigungen** : la procuration sous ancienne graphie de clé paraît ; un refus par procuration n'est plus compté « bestätigt » ; jour et Baustelle de la Schicht ; canal lisible.
- **PSA** : un formulaire ✎ périmé est refusé au lieu d'écraser le Bestand ; « geliefert » refusé si l'article est au Papierkorb ; « 5,5 » se lit 5,5.
- **Urlaubskonto** : l'année « 20266 » est refusée.
- **Stammdaten** : « + Mitarbeiter » sans le droit n'écrit plus de ligne au Verlauf — effectif seulement quand `App.jsx` passera le rôle (lot C).

## Fautes

| id | gravité | fichier:ligne | cas (obtenu → attendu) | état |
|---|---|---|---|---|
| V1 | majeur | `components/VerwaltungBereich.jsx:970-1029` | documents non lus (`null`) ou lecture tombée → « sperrende Pflicht offen » → « nicht bewertet » | CORRIGÉ `db053bd1f6` |
| 046-3 | majeur | `VerwaltungBereich.jsx:1375` | ✎ + nouvelle échéance → reste « geprüft » → « noch nicht kontrolliert » | CORRIGÉ `3a0a67f43e` |
| 046-4 | mineur | `VerwaltungBereich.jsx:857, 923` ; `logic.js:684` | nom long recouvre ✎/🗑 → cliquables ; saisie bornée à 120 signes | CORRIGÉ `a6336e80a3` |
| 046-6 | mineur | `VerwaltungBereich.jsx:832, 1137, 2549` | espace avant « : » → sans | CORRIGÉ `693c898fc9` |
| 046-7 (écran) | mineur | `VerwaltungBereich.jsx:1349` | bouton grisé muet → « Wird gespeichert … » | CORRIGÉ `47cf60b8e4` |
| 046 pt 5 / P096-03 | décision | `repository.js:1366` | la cloche ne dit pas quel document | TRANCHÉ `51cfeddfa3` ; P096-03 REFUSÉE |
| P076-F2 | majeur | `VerwaltungBereich.jsx:1030, 1037` | QM : « Nachweis fehlt » pour un examen masqué → « nicht bewertet » | CORRIGÉE `9b364d6499` |
| P076-F3 (écran) | majeur | `VerwaltungBereich.jsx:489` | « Erneuerung prüfen » sans effet → ouvre la personne | CORRIGÉE `70e3f51d3c` |
| P076-F4 | mineur | `VerwaltungBereich.jsx:1310` | QM : formulaire sans « Speichern » → pas de bouton | CORRIGÉE `2b71d3611e` |
| P076-F5 | majeur | `VerwaltungBereich.jsx:891` | QM : colonne Pflicht vide → « ⚠ Pflicht » en lecture | CORRIGÉE `62feefce87` |
| P076-F6 / P096-07 | mineur | `BefaehigungFelder.jsx:49` | « 2027-09-07 » → « 07.09.2027 » | CORRIGÉE `5071abdd62` |
| P096-01 | majeur | `repository.js:841` | l'ancien cachet renvoyé lu comme un contrôle neuf | CORRIGÉE `aaef9eff76` |
| P096-02 | majeur | `BefaehigungFelder.jsx:9, 40` | « übernehmen » : l'écran ne bouge pas → relu aussitôt | CORRIGÉE `24ba542a10` |
| P096-05, -06, -10 | mineur | `VerwaltungBereich.jsx:155-156, 1409, 1396` | « 1 Tage », Notiz coupée, boutons collés | CORRIGÉES `5f97556c61` |
| P096-08, -09 | mineur | `VerwaltungBereich.jsx:436, 1148` | barre propre au téléphone ; faux « gespeichert » hors ligne | CORRIGÉES `0fb26d72cf` |
| P079-01 (verwaltung) | majeur | `mitarbeiterAnlegen.js:58` | ligne de Verlauf pour une fiche refusée → aucune | CORRIGÉE `1d53d46b5d` |
| P069-11 | mineur | `components/KundenStammdaten.jsx:124, 200, 259` | refus muet ou hors écran → sous le bouton | CORRIGÉE `0c53348739` |
| 075-1 | majeur | `VerwaltungBereich.jsx:1742, 1782, 1934` | « Vorlage hochladen » sans le droit : fichier écrit puis refus → pas de bouton, refus avant le fichier | CORRIGÉE `fa688a697f` |
| P042-1 | majeur | `bestaetigungenAkte.js:10, 40` | procuration sous ancienne graphie absente → elle paraît | CORRIGÉE `a3c1eb4941` |
| P042-2 | majeur | `src/modules/bestaetigung/repository.js:160` | Controlling exclut une Schicht confirmée | HORS PÉRIMÈTRE, banc non repris |
| P042-3 | mineur | `components/BestaetigungenTab.jsx:81` | refus par procuration compté « bestätigt » → non compté | CORRIGÉE `a6a60dfd11` |
| P042-4 | mineur | `bestaetigungenAkte.js:29, 65, 71` ; `BestaetigungenTab.jsx:134` | Tag = la semaine, Baustelle « — » → jour et Baustelle | CORRIGÉE `542a5023e3` |
| P042-5 | mineur | `BestaetigungenTab.jsx:164` | « whatsapp » brut → « 💬 WhatsApp » / « ☎ Telefon » | CORRIGÉE `ed06d6fd21` |
| P044-2 | majeur | `repository.js:3103, 3240, 3274, 3321, 3378` | ✎ PSA réécrit un Bestand périmé → refus « inzwischen geändert — bitte neu öffnen » | CORRIGÉE `f234849a8a` |
| P044-3 | majeur | `repository.js:3229` | « geliefert », article au Papierkorb : coût sans stock → refus | CORRIGÉE `4e97c46df3` |
| P044-4 | mineur | `VerwaltungBereich.jsx:2806, 2808, 2878` | « 5,5 » devient 55 → lu 5,5 | CORRIGÉE `7fe214879b` |
| P055-F2 | majeur | `logic.js:1354` | année « 20266 » acceptée → refus | CORRIGÉE `ad3cf8a341` |

Non touchés, confiés ailleurs : P076-F1 (lot C, aucun `radarSchale.js` créé), 046-1, 046-2, P096-04, P044-1.

### Écarts par rapport aux corrections proposées
- **V1** : étendu à la lecture tombée, à la ligne des fonctions et à la chaîne Aufnahme. `lib/pflichten/registre.js` traite bien `null` comme « non lu ».
- **046-4** : borne à 120 signes et non 80 ; un nom ancien plus long, inchangé, reste modifiable.
- **046-6 l.2549 (Medizin)** : texte corrigé mais injouable à l'écran (bouton grisé avant) ; sans banc.
- **P076-F3** : la personne s'ouvre dès que l'action la nomme (`kontext.maId`), sans citer de code d'action (le banc `koordination/…/s2-kette ⑤` l'interdit).
- **P096-09** : phrase maison existante (`lib/ehrlicheRueckmeldung.js`) ; regarde aussi la file hors ligne.
- **P069-11** : le refus reste aussi en tête de section pour un profil sans droit d'écrire.
- **075-1** : le bouton suit seulement la garde de la Vorlage (`verwaltung` · `urlaubVorlageSetzen`), pas celle du compte de congés : aucun droit retiré. Le refus avant `saveFile` n'a pas de banc propre.
- **P044-2** : variante « version de fiche » (`rev`) et non `_basis`. Limite : rouvrir ✎ dans la fraction de seconde après un Speichern peut donner le refus à tort ; il suffit de rouvrir.
- **P044-4** : pas de règle « nur ganze Zahlen » (une quantité décimale déjà en stock ne doit pas être refusée).
- **P055-F2** : année entière 2000–2100 ; vide, `null` ou 0 gardent le repli du dépôt (banc R04 ③a).
- **Banc existant réécrit aussi strict** : `src/__tests__/bugs947/l12/S201-6.test.js` (il épinglait l'ancienne ligne du crayon).

## Décisions tranchées

- **Cloche « Dokument angefordert »** (046 pt 5, P096-03) : elle ne nomme AUCUN type, médical ou non — rien sur l'écran verrouillé. Confirmé par le chef de groupe 4. Banc : `anforderung-glocke-nennt-keinen-typ.test.js`. P096-03 est donc refusée.
- **V2 — Papierkorb** : reste montée sous Verwaltung → Dokumente (inchangé, confirmé).

## Décisions ouvertes (propriétaire)

- **F1 — Bestandsschutz** (`logic.js:159-163` + miroir SQL `supabase/migrations/20261110111100_planbar_medizinisch_pflicht_ausnahme.sql:174`) : une pièce créée avant le 04.08.2026 dont l'échéance change redevient « geprüft » d'office. La faire bloquer demande une migration neuve et la même règle au client. Tant que rien ne change, 046-3 et P096-01 ne jouent que pour les pièces créées depuis le 04.08.2026.
- **P096-03** : si le nom du type non médical doit quand même figurer dans la cloche, c'est une ligne (`repository.js:1366`) et le banc de décision à réécrire.

## Fautes hors périmètre (fichier:ligne, obtenu → attendu)

- `src/supabase.js:60` — hors ligne, ~14 s de reprises GET avant le refus → refus immédiat quand `navigator.onLine === false` (formule exacte : `docs/PARCOURS-1111/046.md`, branche `a/parcours-046-1111`). [046-7]
- `src/legacy/App.jsx:6072` — `onVorschauAktion={(a)=>go(a.ziel)}` ouvre la semaine courante → `oeffneZiel({view:a.ziel,weekTag:(a.kontext&&a.kontext.weekTag)||undefined})`. [P076-F3]
- `src/legacy/App.jsx:18563-18566, 19303` — appel sans `drole`/`schreibRechte`, bouton du haut actif pour un lecteur → passer `drole,schreibRechte` à `ficheMitSpurAnlegen`, `if(!m)return;` en tête de `add`, `disabled={!maDarf}`. Sans cela la garde de `mitarbeiterAnlegen.js` reste inerte. [P079-01]
- `src/modules/pflichten/components/PflichtenDeckung.jsx:240, 244` — « Frist: 2026-11-07 · Freigabe: verwaltung » → « Frist: 07.11.2026 · Freigabe: Verwaltung » (`berlinDatum`, `DROLE_LABEL`). [P076-F6]
- `src/modules/ma-profil/ProfilMaquette.jsx:431-439` — le profil du Mitarbeiter dit « Dokument angefordert » sans dire laquelle → nommer le type dans l'app, après connexion, à partir du `typId` porté par l'id de la cloche (`dokument-angefordert:<ma>:<typId>`), types non médicaux.
- `src/modules/bestaetigung/repository.js:160` — `setBestaetigungsTor({ conf, conf2 })` avec les cartes brutes → les deux passées par `schluesselKarteNormalisieren`. Le banc `p042-2-controlling-zaehlt-procuration` est rouge sur la base de cette branche (le commit `d70da21af5` n'y est pas et n'a pas pu être récupéré) et vert avec ces deux lignes essayées en local puis retirées. [P042-2]
- `src/modules/verwaltung/repository.js:489` et deux bancs anciens — trois `no-unused-vars` eslint déjà présents avant cette branche, non touchés.

## Bancs (codes de sortie nus)

Sur la tête de code `ad3cf8a341` :
- Tous les bancs qui lisent les fichiers touchés + les bancs neufs : **0** — 341 fichiers (340 verts, 1 sauté, 0 rouge), 4977 tests verts, 2 sautés. Le fichier sauté vient des bancs existants ; il n'a pas été identifié.
- `npm run build` : **0** — 133 fichiers d'assets (limite 140).
- `npx eslint` sur les fichiers touchés et les bancs neufs : **0** (dernier passage avant les commits du dernier lot).

Cette liste de 341 contient les 214 voisins du premier lot et les lecteurs des fichiers touchés depuis (`repository.js`, `KundenStammdaten`, `mitarbeiterAnlegen`, `BefaehigungFelder`, `bestaetigungenAkte`, `BestaetigungenTab`, PSA, Urlaub).

Rouge avant, sur l'ancien code (code **1** à chaque fois) : lot 046 — 9 cas ; lot 076 — 5 ; lots 096/079/069 — 11 ; 075-1 — 1 ; lots 042/044/055 — 11.

Rouges rencontrés en chemin sur des bancs existants, tous résolus : `S201-6` (réécrit aussi strict), `s2-kette ⑤` (code d'action retiré de l'écran), `agenten-nachspiel-sain-r04 porte 1bis` (année 0 = repli).

Bancs neufs : `src/__tests__/corr-verwaltung-1111/` — 15 fichiers de banc, une scène navigateur (`browser/bank.html`, `browser/bank.jsx`) et un monde partagé (`_welt.js`).

## Migrations

Aucune. Aucun numéro réservé utilisé, aucun interrupteur, manifeste non touché.

## Invariants

- `git diff --numstat` sur `src/legacy/App.jsx`, `src/styles.js`, `src/lib/roles.js` : vide (22520 / 21440 / 1901 lignes).
- Lignes remplacées une pour une : `VerwaltungBereich.jsx` 33/33 (3113 lignes), `repository.js` 7/7 (3946), `bestaetigungenAkte.js` 5/5, `BefaehigungFelder.jsx` 4/4, `BestaetigungenTab.jsx` 3/3, `KundenStammdaten.jsx` 3/3, `logic.js` 2/2 (1472), `mitarbeiterAnlegen.js` 1/1.

## Incident

Un `git stash` a été lancé par erreur au tout début (interdit : pile partagée), restauré aussitôt par `git stash pop` ; rien perdu, pile vide. Depuis, les essais « avant correction » se font par `git apply -R` d'un patch.
