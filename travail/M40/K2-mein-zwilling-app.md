# K2 — « Mein digitaler Zwilling » dans l'app Mitarbeiter : rapport (05.12, ~18:10Z)

**Branche** `m10/mein-zwilling-app-1205` @ **7427b9038c** (= `k2/mein-zwilling-ma-1205` de M3). **Base : prod 4673c252db**
(train24, lot serveur de R17 en prod depuis 16:41Z, clé `zwilling:mein_zwilling_1205` AN depuis 16:46Z). 5 commits, auteur
`K2 <k2@bus>`. Feu vert : inbox/M10/20261205T165029Z-M3-K2-feu-vert-mein-zwilling-ma.md (option A, sans extension).

## Ce que fait le lot
- **Clé client neuve `zwilling:mein_zwilling_ma_1205`, livrée AUS** (fiche `docs/schalter/zwilling-mein-zwilling-ma-1205.md`).
  Effective seulement avec `tagesbericht:modul` ET `zwilling:mein_zwilling_1205`.
- Sous AN : dans Heute de l'app MA, une carte **« Mein digitaler Zwilling » · « keine Funktion »** avec le texte validé par M3
  (14:35Z) : « Funktionen, Abläufe und Vertretungen werden im Büro geführt. » / « Dir ist keine Funktion zugeordnet. »
  - Place : `ma-design/MaHeute.jsx`, case `zu` (après « Zur Unterschrift »), donc aux deux mises en page ; et au repli
    « ma.heute=alt » (`LageMitarbeiter.jsx`, après « Für dich »). Vue empruntée (viewAs) : rien.
  - **Aucune lecture serveur, aucun geste, aucun droit, aucune migration.** Raison (banc des droits) : un Mitarbeiter n'a jamais
    de fonction (Zuordnung refusée : « nur ein Büro-Konto ») et toute RPC tagesbericht_* le refuse par 42501 (Audit H).
- Hors périmètre : le Zwilling MA « étendu » (reporté par la propriétaire, 14:50Z).

## Fichiers (diff contre 4673c252db)
| Fichier | Changement |
|---|---|
| `src/modules/maHeute/components/MeinZwillingPlatz.jsx` | neuf : la clé, la carte, sa feuille propre (posée sous AN seulement) |
| `src/modules/ma-design/MaHeute.jsx` | `const zu = <>…<MeinZwillingPlatz nurLesen={nurLesen} /></>` (même ligne) + import statique en fin de fichier : aucun numéro de ligne existant ne bouge, aucun morceau neuf |
| `src/modules/smart/components/LageMitarbeiter.jsx` | import posé sur la ligne d'import existante + 1 élément sur la ligne de FuerDichPlatz : 320 lignes comme la prod |
| `docs/schalter/zwilling-mein-zwilling-ma-1205.md` | fiche (allumer / zurück) |
| `docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md` | régénéré par `leser-anker-poser.mjs` (+2 ancres littérales). `liens.mjs` et `--plan` relancés : horodatage seul, non commité |
| `src/__tests__/audit-schirm-rendu.test.js` | ⑨ : `maHeute/MeinZwillingPlatz` ajouté à VIDE_PAR_DESSEIN, sur la ligne existante de GespraechTerminHeuteKarte, avec sa raison (null hors ligne sous sa clé AUS ; peint par les bancs k2). **Ajout seul, comme M9 C24-2 ; à relire.** |
| `src/__tests__/k2-mein-zwilling-ma-1205/*` | bancs (ci-dessous) |
Intouchables (App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun, lohn.js) : **non touchés.**

## AUS = prod au caractère près
Carte des clés = celle de la prod à la pose du train24, reconstituée (`karte.js` : 1370 clés relevées + les 7 clés du journal
M3) : **1377 clés, md5 e4dcc23de24f** — identique au chiffre de M3. Empreintes md5 du rendu de Heute (seed de DEV, horloge
figée) relevées sur les fichiers **de la prod 4673c252db**, puis sur la branche, sous 5 cartes AUS (prod telle quelle, clé
« aus », clé « ein », clé an sans R17, clé an sans module) : **identiques** — vor e28f4c4a…, laeuft de4bb7c2…, nach 87103a17…,
frei 25a6f155…, repli 55dbb556…. Chromium AUS : aucune trace, aucune feuille propre.

## Preuve 137 (tête contenant la prod 4673c252db ; bancs `--maxWorkers=1`, UTC PUIS Berlin)
| Banc | UTC | Berlin |
|---|---|---|
| zone du lot + voisins (k2, R17 client/pglite/browser, ma-design, maDesign2, smart, maHeute, l5, hotfix-heute-ordre, mod-rev-ma-design, rev-smart, barrels, t12) | 237/237 fichiers, 1218 tests | 237/237, 1218 |
| lauf4 (251 fichiers) | 247/251 : les 4 rouges sont les bancs Berlin-seuls (banc-befunde, banc-doublon, banc-last, banc-spielen : « TZ=Europe/Berlin attendu ») | **251/251**, 2402 tests |
| audit+design (921 fichiers) | 1 rouge (audit-schirm-rendu ⑨, causé par le lot) → corrigé (ligne ci-dessus) ; audit-schirm-rendu rejoué **575/575** | idem → 575/575 |
| t12 (m2-t12) | vert (dans la zone) | vert |
| manifeste db (`db-manifest.mjs vergleich`, hors ligne) | 0 écart | — |
| build 140 (D70 : `VITE_SUPABASE_URL_*` = http://127.0.0.1:9, `VITE_SUPABASE_KEY_*` = sb_publishable_banc_ohne_prod) | exit 0, **140 assets** ; 0 domaine réel (seul `bank.supabase.co`, hôte factice d'une liste blanche du code, déjà en prod) ; dist/ ignoré, non commité | — |
| droits PGlite (`rechte-ma-pglite`) | 8/8 | 8/8 |
| Chromium (`mein-zwilling-ma-browser`) | 24/24 | 24/24 |
Note honnête : la grande passe (lauf4, audit+design, zone) a tourné sur @2cb7f927cd ; le seul commit après (7427b9038c) ne
change que la liste de ⑨, rejouée seule en UTC et Berlin. Premier essai de build fait avec de mauvais noms de clés
(`…PUBLISHABLE_KEY_*`) : refait avec les bons noms, chiffres ci-dessus.

## Banc des droits (serveur réel, prod 4673c252db, droits de production)
⓪ la Leitung ne peut affecter aucune fonction à un Mitarbeiter (22023) ; ① un Mitarbeiter : 42501, clé absente, aus ou an ;
② chaque rôle Büro ne voit que sa part (titulaire, remplaçant du jour avec le seul nom affiché du titulaire, remplaçant qui ne
porte pas = rien ; jamais étape geld, Ablauf de paie, signal de Lohn, uuid) ; ③ Büro sans fonction (GF, Statistiker) : état vide
propre ; ④ « Übernehmen » refusé au Mitarbeiter ; ⑤ aucune migration neuve.

## Porte visuelle (captures relues par K2) — `travail/K2/captures-mein-zwilling-ma-1205/`
Carte des clés prod 1377 + clé AN ; 3 moments de Heute (vor, laeuft, frei — avec et sans Schicht) + repli, 390/1280, clair et
sombre (`karte-an-*`, 16) ; Heute entier AN (`heute-an-*`) ; AUS (`heute-aus-*`). Mesuré : 0 débord horizontal, texte ≥ 8 px du
bord, ≤ 2 graisses dans la carte, contraste ≥ 4,5, aucun bouton, aucun ModulKopf.
| Défaut vu | Corrigé | Capture |
|---|---|---|
| (brouillon) 3 graisses dans la carte | texte des lignes en graisse de texte, titre seul en graisse forte | karte-an-* |
| (brouillon) puce or sur fond pâle : contraste 4,0 | puces retirées (carte statique) | — |
| repli « ma.heute=alt » : la carte garde le style mx- (ombre), les voisines l'ancien style à bordure | **non corrigé** (repli seulement ; signalé) | heute-an-lage-390-hell |
L'état plein « hypothétique » prévu à 14:35Z n'existe plus : la carte ne lit rien (feu vert 16:50Z).

## Allumer (M3 seule, après relecture et revue)
`update public.app_config set value = value || '{"zwilling:mein_zwilling_ma_1205":"an"}'::jsonb where key = 'read_from';`
Zurück : `update public.app_config set value = value - 'zwilling:mein_zwilling_ma_1205' where key = 'read_from';`
