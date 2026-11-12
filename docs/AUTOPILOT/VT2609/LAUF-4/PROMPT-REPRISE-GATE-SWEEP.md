# Reprise du travail « gate-sweep » (LAUF 4) — josan-app (Wilyjames/josan-app)

Tu reprends le travail de la session gate-sweep / epic-hamilton (session_013TyqLGzFx4iA3D7s4vzo9N), arrêtée le 05.11.2026 à 08:45 UTC.
Réponds court, en français, au propriétaire le propriétaire.

- Branche de travail : **`claude/epic-hamilton-bfiuy1`**, tête **a48b9bf7c**. Tout y est poussé.
- La coordination (trains, déploiements, base) est tenue par le compte K2, selon le prompt `docs/BUSINESS-AUDIT-20261104/PROMPT-REPRISE-COORDINATEUR.md` de la branche `docs/business-audit-20261104` (sections 8 et 9).

## 0. Le mandat de le propriétaire
« Tout doit être vert » :

- **Gate Sweep à 0 rouge** : `src/diagnose/gate-sweep.json`, `summe.rot` = 0. Les `ohne` sont permis s'ils sont motivés.
- **Toutes les cellules banc et écran en PASS**, ou en NS (non jouable) avec un motif écrit.
- **Seiten-Abdeckung à 100 %.**
- **Tout rejouer sur le code neuf** : banc de 28 jours et écran de 28 jours.
- « Tout FAIL, rouge, non joué doit être corrigé. »
- Délégation : « décide selon ton Vorschlag » pour les petites décisions. Paie, suppressions, droits et prod restent à le propriétaire.

## 1. Règles
- **Branche.** Ne développe et ne pousse que sur `claude/epic-hamilton-bfiuy1`. Pas de PR, pas de fusion vers l'intégration : seul le coordinateur fusionne et déploie. Ne pousse jamais sur `audit/integration-20261104`.
- **Correctifs produit.** Chacun dans son propre commit (« produit seul »). Le coordinateur les prend hunk par hunk, avec les recettes d'écran `scripts/v10/lauf4/ecran/rezepte/*`. Jamais la branche entière, jamais les drehbuch, JOURS-BANC, BEWEIS ni JOUBAR.
- **ÉTAT.** Envoie « ÉTAT gate-sweep : fait / en cours / prochain / besoin » au coordinateur (outil `send_message`) au début d'un gros travail, à chaque livraison (branche + hash) et au moins toutes les 30 min. Tout jeu d'écran sur les comptes de campagne s'annonce et attend son « go ».
- **Commits.** Pas d'identifiant de modèle dans un commit. Pas de secret, ni dans un commit ni dans un message. Les commits finissent par les lignes d'attribution de la session.
- **Invariants de longueur.**
  - `src/legacy/App.jsx` = 22520 lignes ;
  - les ancres `data-anker` se posent EN LIGNE, et le nombre de lignes des composants touchés reste inchangé. Mesures du 05.11 : BueroTab 1044, MaterialVerfolgung 1772, MaterialAktionSheet 388.
- **Écran.** Le joueur ne vise que les COPIES figées servies en local (`lauf4.staging.localhost:4609`), jamais la prod. La démo locale se fait uniquement en `?dev=…` (zéro requête sortante) : `npx vite --port 5199`, `?dev=dispo`, puis le choix du profil.
- **Course.** La course du banc relit scripts, src et drehbuch au début de chaque jour : n'y touche pas pendant une course. Corrige dans un worktree à part.
- **Drehbuch v3.** JSON `indent=1`, vérifier l'aller-retour, écrire de façon atomique (fichier temporaire puis `os.replace`).
- **Stop-hook.** Les preuves en cours (BEWEIS, JOURS-BANC…) doivent être commitées et poussées à chaque arrêt.

## 2. Les outils
- **Banc (course).** `TZ=Europe/Berlin node scripts/v10/lauf4/course.mjs --aus <dossier hors dépôt> [--nur <jour,jour>]` : un vitest par jour, 28 jours en environ 50 min.
  - Pièces : `scripts/v10/lauf4/banc/pruefer.mjs` (les 11 contrôles), `aufrufer.mjs` (adaptateurs geste → appel : `datenTor`, `registerTor`, `mitSitzung`, `SITZUNGSFELD`, `IDENTITAET`), `sandkasten.mjs`, `akteure.mjs`, et `scripts/v10/lauf4/kontrollen.mjs` (FAKTEN en bas du fichier, un JSON compact par porte ; c'est aussi le générateur des essais `drehbuch/*.kontrolle.json`).
- **Installation d'une course.**
  1. Copier `BEWEIS-BANC-*.jsonl` du dossier de sortie vers `docs/AUTOPILOT/VT2609/LAUF-4/`.
  2. Chaîne.
  3. `ERZEUGEN=1 TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js`.
  4. Chaîne de nouveau (liens lit gate-sweep).
  5. Commit.
- **Chaîne.** Dans l'ordre, chacun avec `TZ=Europe/Berlin node …` :
  - `scripts/v10/lauf4/kontrollen.mjs` ×3 (point fixe) ;
  - `liens.mjs`, `liens.mjs --plan`, `liens.mjs --tabellen`, `liens.mjs --ancres` ;
  - `profil-tage.mjs` ;
  - `joubar.mjs --still` ;
  - `ecran/leseplan.mjs` ;
  - `leser-anker.mjs --tabelle`, puis `--lots v3 --tabelle`, puis `--lots kontrolle --tabelle` ;
  - `leser-anker-poser.mjs` ;
  - `liens.mjs --plan --controle` ;
  - `refus-motif-leer.mjs`.

  Tous doivent rendre rc=0. Sur un conflit de fichier généré au merge : prendre `--ours`, puis régénérer.
- **Écran.**
  - Recettes : `scripts/v10/lauf4/ecran/rezepte/` (`rz-*` par famille, `tor-<porte>.json` par porte). Verbes : `klick`, `fuelle`, `waehle` (`wert` → `data-wert`), `warte`. Les sélecteurs composés et `${eingabe.x}` sont permis.
  - Contrôle des ancres : `scripts/v10/lauf4/code-anker.mjs` (`ankerPruefen`).
  - Joueur : `scripts/v10/lauf4/ecran/spielen.mjs`. Juge : `pruefen.mjs --tag`. Copie : `kopie.mjs einfrieren|servieren`.

## 3. Ce qui a été fait (historique)
- **Ancres et recettes.**
  - Kraftstoff (stepper, `kraftstoff.*`, carte `mitarbeiter-kraftstoff-beleg` avec data-baustelle et data-datum).
  - Büro (`lohn.buero.pruefen` / `geprueft`).
  - Material (`material.verfolgung-tab-*`, `material-ausgeben-direkt[data-artikel]`, `material.ausgabe.*`, `material.draussen[data-baustelle]`).
  - Recettes `rz-ma-kraftstoff-anfrage`, `tor-bueroRepository-eintragen` / `-pruefen`, `rz-mat-ausgabe`.
  - Ces ancres sont en staging (8773a967b, index-C0rKbYKK, train 13), pas encore en prod.
- **Remap des ancres.** `docs/AUTOPILOT/VT2609/LAUF-4/ANKER-REMAP-LAUF-4.json` (261 renvois ancre de prose → ancre de l'app), lu par les tests de conversion.
- **Course 4 (28 jours), installée en 7120cc731.** Banc **3004 PASS / 49 FAIL** (59 avant), `rot` 0, `ohne` 3407, 716 portes. Écran 19 PASS / 73 FAIL (campagne incomplète).
- **Correctifs produit** (un commit chacun, fusionnés sur la branche ; testés au niveau des modules, PAS encore rejoués au banc) :

  | commit | correctif | tests épinglés à mettre à jour avec lui |
  |---|---|---|
  | ff7670385 | kraftstoff `einreichen` : le motif (`grund` / `besonderheitGrund`) va au journal | `src/__tests__/lauf4/gs0-d1-le-motif-sappelle-motiv-et-le-verrou-tuev-veut-un-fahrzeugid.test.js` ① |
  | 56f21ad2a | azk `zuruecknehmen` : une ligne de Monatsentscheid (`monat`, pas `ab`) respecte le mois clos | vérifier `src/__tests__/lauf4/gs0-la-copie-du-rejeu-avale-l-ecrivain-de-la-porte.test.js` ⑥ |
  | af7328f98 | `ablage.korrekturAnfordern` : la garde de l'art « manager » était inerte (porte dans `ohneWache`) → `wacheManager` | `src/lib/dokument/__tests__/dokument.ablage-wache-doublon.test.js` ① (trois gardes désormais) ; `src/__tests__/lauf4/gs0-la-garde-ecartee-ne-juge-rien.test.js` ②④ ; vérifier `profile.test.js` ⑦ |
  | 53ddac151 | `koordination.todoStatus` : même statut sans doublon ; `lohn.freigeben` après une reprise : retire les anciennes cloches ; Zeiger : chaque fait retire la cloche de son contraire | `gs0-d3-un-avis-reposes-sous-son-propre-id-est-invisible-a-la-difference.test.js` ② ; `t10-gs-notifications-die-vierzehn-glocken.test.js` ② |

- **Banc** (commits 18e08856d et 0c639d356) :
  - **Adaptateurs** (`aufrufer.mjs`) :
    - `datenTor` : l'acteur de la session d'abord ;
    - `kanalRepository.senden` : vonName/vonRolle/vonId de la session (comme ln/hooks.js:1360) ;
    - `kraftstoff.einreichen` : `fahrzeugId` lu depuis le Kennzeichen (verrou TÜV) ;
    - `backup` passe `rolle` ;
    - `akten.konsolidieren` : les `schreibRechte` vivants (absent, pas null) ;
    - `unterkunft.freigeben` : la Belegung de l'homme nommé, dans la bonne maison ;
    - nouvel adaptateur `dokumentAblage.nachfuehren` (l'Akte « AKTE-2026-VT2609-Bnn » se tire de la prose) ;
    - identité : la forme « Nom (Mnn) » est reconnue (`personVon`) ;
    - un compte `p-…` devient la personne de la session dans l'objet (akteur/wer/bearbeiter).
  - **Juge** (`pruefer.mjs`) :
    - DOUBLE CLICK : la référence se rejoue sous la même graine (`mitZufall`, seed 0x5eed2609) ;
    - NOTIFICATION : une porte de retrait (`wirkung: "retrait…"`) est jugée sur ce qui disparaît ; `glocke: []` donne PASS ;
    - RÜCKWEG : un aller sans effet donne NS ;
    - IDEMPOTENCE : NS sous DOUBLE CLICK D3/D5 ;
    - CLOSED MONTH : `monatDes` lit `datum`, puis `tag` ISO, puis `monat`, puis la clé LN ; une décision écrite du propriétaire (`monat.ergebnis: "ok"` + « Entscheid ») est jugée en M2.
  - **Fiches** (FAKTEN de `kontrollen.mjs`) :
    - `bedingung` / `wirkung` / `audit.wenn` sur empfangBestaetigen, vorschlagBestaetigen, alleDurchgefuehrt, erklaerungZurueckziehen, mitarbeiterEntfernt, praesenzSetzen, praesenzVerlassen et dokumentTypenDublettenZusammenfuehren ;
    - `keinInverse` sur umhaengen et zeigerSetzenViele ;
    - `ansicht` d'entscheidungAblehnen ;
    - `schichtStatus` pour durchgefuehrtSetzen ;
    - belegungId de unterkunft.belegen ;
    - Entscheid 40 (Nachtrag de la GF après clôture) sur abrechnungNachtragen ;
    - `wer: "Fuhrpark-Manager"` et `von: "Qualitätsmanagement VT2609"` retirés des gestes.
  - **Drehbuch 2026-12-06** : t11-5 devient `2026-12-06|gf|t11-5-stellungnahme|M13#v3`. La Stellungnahme se pose sous la GF, puisque le compte MA n'écrit pas dans la Notation.
  - **Tests mis à jour** : gs0-d2 ③ (monatDes), gs0-d2 kanal ③, gs0-d3 QM ④.

## 4. Ce qui reste, dans l'ordre
1. **Régénérer la chaîne** (section 2). La dernière passe a été interrompue : les artefacts sont à moitié régénérés, et `LIENS-LAUF-4.json` a été pris `--ours` au merge.
2. **Course 5** (28 jours, section 2), puis l'installation. Mesurer : combien des 49 FAIL tombent ?
3. **Les 32 tests rouges** du dernier passage (vitest sur `src/__tests__/lauf4` et les modules touchés). Trois groupes :
   - **Épingles d'un rouge maintenant réparé** : les réécrire pour documenter la réparation, comme gs0-d2 ③.
     - gs0-d1 dix-cellules ①② (comptes 51 et 11·10·30 à remesurer après la course 5) ;
     - le-droit-se-demande ④ (backup `rolle`) ;
     - le-motif-sappelle-motiv ① ;
     - un-caractere-de-moins ④ (DOUBLE CLICK et la graine) ;
     - un-dossier-en-prose ③ (adaptateur nachfuehren) ;
     - gs0-d2 une-annotation ③④ ;
     - gs0-d3 le-rueckweg-choisit ① ;
     - gs0-d3 un-avis-repose ② ;
     - gs0 la-copie-du-rejeu ⑥ ;
     - gs0 la-garde-ecartee ②④ ;
     - dokument.ablage-wache-doublon ① ;
     - t10-gs-notifications ②.
   - **Artefacts** qui reverdissent après les étapes 1 et 2 : kontrollen ①⑦, liens ⑦⑨, profil-tage ⑤, leser-anker-poser ⑬, sceaux-morts ②, m4-rejeu (le test de la chaîne du 11-28, `ketteVermerken`, a aussi dépassé son temps à 80 s).
   - **À juger** : `banc-spielen.test.js` A①/A② (covoiturage, `aktualitaetPruefen`) et « conduite des chantiers » A①, rougis par `datenTor` session d'abord. Soit épingler le nom de session, soit revenir à « geste puis session » et ne forcer la session que pour `distanzRepository.adresseGeaendert`.
4. **Rouges probablement encore ouverts après la course 5** :
   - DOUBLE CLICK `verwaltungRepository.dokumentAblaufMelden` (« 832 → 826 avis ») : remesurer à partir de la logique serene `5f0997c55`. S'il reste un défaut produit : commit produit séparé, parti de 5f0997c55.
   - DOUBLE CLICK `unterkunftVertragRepository.anlegen`, `abschlussRepository.schliessen`, `dokumentation*`, `papierLnAnlegen`, `rueckgabe`, `baustellenQrErzeugen` : en principe réglés par la graine, à vérifier.
   - RÜCKWEG `todoRepository.aufgabeErinnerungenSenden` : il faut une tâche due au monde le 07.12.
   - Geste 12-03 `lohn|nachweise-erzeugen` (`maenner: 15`) : geste de masse sans adaptateur.
   - `zeitbefundRepository.abrechnungNachtragen`, essai `einsatzleiter|veraltet` : le refus est normal (réservé à la GF), c'est l'oracle à corriger.
   - Les gestes Kontrolle `pruefen` du Büro ont un id fictif (« <id de la ligne Büro…> ») : `kontrollen.mjs` doit émettre `maId` et `datum`.
   - Deux gestes `rz-mat-ausgabe-qr` (baustelle « B05 », empfaenger « m02 ») ne sont pas reliés à leur recette.
5. **Écran (28 jours)**. À annoncer au coordinateur, puis attendre son « go ».
   1. Refaire la copie : elle était dans l'ancien conteneur et elle est perdue. Worktree sur 8773a967b, `ln -s <repo>/node_modules node_modules`, `npx vite build`, puis `node scripts/v10/lauf4/ecran/kopie.mjs einfrieren --von dist --erwartet index-C0rKbYKK.js`. Le build est reproductible et redonne index-C0rKbYKK.
   2. La servir : `node scripts/v10/lauf4/ecran/kopie.mjs servieren --kopie /root/JosanV10/lauf4-kopie/index-C0rKbYKK --port 4609`.
   3. Pour chaque jour (2026-11-26 … 2026-12-16, 12-24, 12-25, 12-26, 12-31, 2027-01-04, 01-06, 01-07) : `TZ=Europe/Berlin node scripts/v10/lauf4/ecran/spielen.mjs --tag <jour> --kanal chromium --ohne-trace --fortsetzen --kopie <copie>`. `--fortsetzen` saute les gestes déjà PASS.
   4. 11-29 n'a été joué qu'en partie, ses preuves sont commitées.
   5. Corriger les ancres manquantes au fil du jeu : ancres en ligne, recettes, `code-anker.mjs`.
   6. Quand de nouvelles ancres arrivent en staging, refaire la copie depuis le commit du staging.
6. **Seiten-Abdeckung à 100 %** : les lignes non vertes viennent des campagnes LAUF-2/3 (« ausgelassen (497) », « braucht Staging (500) »). Elles sont à rejouer au niveau écran, après le point 5.
7. **Fin de course** : signaler au coordinateur que la course de 28 jours est finie. Lui seul pose alors E4 `20261105030100` (staging puis prod) et rallume les interrupteurs E6 `dokumente:fristen_server`, `unterweisung:fristen_server` et `ln:unterschrift_server`. Jusque-là, 030100 reste hors du staging et les E6 sur « aus ».
8. **Après chaque étape** : commit, push, et ÉTAT au coordinateur (hash, et les correctifs produit à prendre avec leurs tests).

## 5. Documents utiles
- `docs/AUTOPILOT/VT2609/LAUF-4/RELAIS-K2-GATE-SWEEP-2026-11-05.md` : la note de relais, plus courte.
- `src/diagnose/gate-sweep.json` : le registre. Cellules `tore[].kontrollen[k].banc|ecran.stand`, avec `beweis.geste`, `beweis.datei` et `beweis.grund`.
- `docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-BANC-<jour>.jsonl` : les preuves du banc, un geste par ligne (`verdict`, `motif`, `kontrollen[]`, `gespielt.eingabeRoh`).
- `docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-<jour>.jsonl` : les preuves de l'écran.
- `docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/<jour>.v3.json` (les gestes) et `<jour>.kontrolle.json` (les essais générés).
