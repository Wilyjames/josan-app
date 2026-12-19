# I166b · PRÉVISIONS ET GLOSSAIRE (concept §13.4 et §19.2) — compte 2, 19.12.2026

Branche `reprise/c2-seul-prevision-glossaire-1219`, posée sur la tête `reprise/pose-1218-n-essai` @ 9acce88c86.
Modèle suivi : `reprise/c2-seul-repli-22-1219` @ aa23e93b63 (I166, REPLI-22) : un lecteur SELECT seul, une clé AUS, une fiche,
un écran monté par aucun hôte, un banc AUS / ECHT / FEHLT / KOPIE forcée / MA / graphe d'import sans paie.
Paie : jamais ouverte. Le seul fichier de la liste paie rencontré est `src/lib/woche.js`, cité dans un commentaire de
`src/lib/funktionen.js` ; il n'a pas été ouvert.

## 1. Les trois questions

| § | Est-ce codé ? | Est-ce lu sur les vraies données (pas la Kopie) ? | Y a-t-il un banc qui le prouve ? |
|---|---|---|---|
| 13.4 Prévisions vérifiables | **Oui, en partie.** `zeit/audit13.js#fehlerJeHorizont` (MAE, biais, part évaluable par horizon) est affiché par `ansicht/zeit/V2ZeitBand.jsx` sous `concept:v2_ecran_zeit_schnitt_1219`. Côté hors V2 : `zwillingRegler/q2rest/prognoseIst*.js` photographie la prévision du Vorausblick dans la table `n3_prognose_ist` (clé `n3:q2_reste_1213`, compte 1). | **Avant ce lot : non.** `V2ZeitBand` ne nourrit `fehlerJeHorizont` qu'avec `kopieFehlerFaelle()` (la Kopie), sinon `fehlerJeHorizont([])` = « nicht gemessen ». La table `n3_prognose_ist` n'était lue par aucun écran V2. **Après ce lot : oui, pour les prévisions gardées** (date d'émission, horizon, périmètre, échéance, révision). L'Ist réel ne l'est toujours pas (voir §3). | Avant : `zeit-audit13-1219`, `zeit-schnitt-1219` (sur la Kopie) et `n3-q2-1213/4-prognose-ist-pglite` (écriture/lecture de la table, hors V2). **Ajouté :** `src/__tests__/c2-prevision-glossaire-1219/prognose-echt-1219.test.jsx`. |
| 19.2 Glossaire | **Oui.** `zeit/glossar.js#GLOSSAR` (27 termes, chacun avec un pointeur de code vérifié par banc), affiché par `ansicht/glossar/V2Glossar.jsx` sous `concept:v2_glossar_1219` (AUS). Le cas « liste vide → Begriffe: nicht gelesen » (`fix:v2_glossar_leer_1219`) existe sur `reprise/raccord-c1-i162-i158c-1219` @ ea2ea6ad5d, qui **n'est pas** dans la tête. | **Sans objet.** Le glossaire est un vocabulaire : il n'est la valeur d'aucune donnée, il n'y a rien à lire ni de Kopie à remplacer. La seule entrée qui renvoie à une donnée, « R, SI, SA : la définition opérationnelle provient du référentiel Josan », renvoie à un référentiel qui est lui-même du code : `src/lib/funktionen.js` (catalogue officiel : `100 SI`, `150 SA`). Aucune table à lire. | `glossar-a30.test.jsx`, `glossar-a30-chromium.test.js`, `zeit/__tests__/audit-19-g.test.js` (chaque pointeur existe). |

## 2. Ajouté : le lecteur réel §13.4

- Lecteur : `src/modules/v2/gedaechtnis/lesen/prognose134/prognoseEcht.js` (`prognoseEchtLesen`, pur : `prognosenBewerten`).
- Écran : `src/modules/v2/ansicht/prognose134/PrognoseEcht.jsx`, monté par aucun hôte. Aucun fichier épinglé n'est touché.
- Clé : `concept:v2_prognose_echt_1219`, **AUS**. Le lecteur n'agit qu'avec cette clé « an » ET `concept:v2_echte_daten_1217` « an ».
  Fiche : `docs/schalter/concept-v2-prognose-echt-1219.md`. Inventaire `c2-cles-2bis-1219.test.js` : la version de la TÊTE a été
  gardée (borne `--since`, garde `/^lohn/`), avec une seule clé ajoutée, ce qui passe le compte de 66 à 67.
- Plan de déploiement : une ligne dans `src/modules/v2/pilot/plan.js` (phase « vorbereitung », `sieht: LEITUNG`), comme pour
  chaque fiche `concept-v2-*`. Le banc `pilot-173-174` le demande. La clé du pilote est AUS : aucun effet sur l'app.
- Source : un SELECT seul sur `public.n3_prognose_ist` (`iso_jahr, kw, art, genommen_am, montag, werte`), limité aux 12 dernières
  semaines et à 500 lignes. Aucune RPC : `n3_prognose_ist_lesen` exige `n3:q2_reste_1213`, alors que la lecture directe n'exige que les droits.
- **Droits vérifiés dans la migration, pas seulement dans la policy** (`20261213660000_n3_prognose_ist.sql`) :
  `revoke all on table public.n3_prognose_ist from public, anon, authenticated;` puis `grant select … to authenticated;` (aucun
  INSERT, UPDATE ou DELETE accordé), `enable row level security`, policy `n3_prognose_ist_lesen … for select to authenticated using
  (public.n3_prognose_ist_darf())` (bureau actif, profil principal ; le Mitarbeiter ne lit rien). `n3_prognose_ist_darf()` :
  `revoke … from public, anon` et `grant execute … to authenticated`. Le banc relit ces lignes. Côté client, la porte est plus
  étroite : droit `sonder.vollzugriff`, avec repli sur `chefin` et `master`. Le Mitarbeiter, le profil Lohn et les profils sans
  profil ne lisent rien.
- Ce qui est dit à l'écran :
  - par KW et par genre : la date d'émission, l'horizon (`montag − genommen_am`), le périmètre (KW, Abdeckung ou Abwesenheit) et
    la date de première comparaison possible (`montag + 7`, jour de Berlin) ;
  - une KW échue est marquée « Ergebnis unvollständig: Ist nicht gelesen » (§13.4 : « résultat incomplet ») ;
  - deux photographies ou plus d'une même KW donnent la révision : « Defizit 4 → 2 Schichten (Revision −2 Schichten) » (§13.5) ;
  - par horizon (24 Std., 7, 30, 90 Tage) : nombre émis, nombre échu, « 0 auswertbar », et « mittlerer Fehler und Bias: nicht
    gemessen » ;
  - si la table est vide : « Für diesen Zeitraum ist keine Prognose gespeichert » (§13.5, premier démarrage).
- Jamais de nom, de montant ni de motif d'absence : la table n'en contient pas, et le genre Abwesenheit n'est rendu que par son nom
  et ses dates.

## 3. Ce qui reste — BESOIN COMPTE 1

1. **§13.4 « réalisé défini à l'avance », version de règle et données utilisées.** La table `n3_prognose_ist` ne porte ni la
   définition de l'Ist au moment de la sauvegarde (§13.5 : plan relu, exécution constatée ou LN acceptés), ni la version de règle,
   ni les données utilisées (`werte.fehlend` ne dit que les sources manquantes). Sans ces champs, aucune erreur ne peut être
   calculée honnêtement, et l'écran reste à « 0 auswertbar · nicht gemessen ». Il faut une migration additive du compte 1 :
   colonnes `ist_art`, `regel_version` et `quellen` dans `n3_prognose_ist`, remplies par `n3_prognose_ist_merken`. Il faut aussi
   une source réelle de l'Ist par KW, par exemple la photographie du plan à la clôture de la KW, écrite par le serveur. Ce n'est pas
   faisable ici : la règle commune interdit toute migration (pas de plage demandée).
2. **§13.4, la photographie n'est écrite que si `n3:q2_reste_1213` est AN** (clé compte 1, Vorausblick ouvert, au mieux une fois
   par jour et par navigateur). Recommandation : la mettre AN en même temps que `concept:v2_prognose_echt_1219`. Sinon l'écran dit
   seulement « keine Prognose gespeichert », ce qui est exact.
3. **§13.4, relier `V2ZeitBand`/`fehlerJeHorizont` aux vraies prévisions.** Aujourd'hui `V2ZeitBand` ne reçoit que
   `kopieFehlerFaelle()`. Ce branchement ne vaut qu'une fois le point 1 posé. L'hôte peut alors monter `PrognoseEcht` (pose = choix
   du compte 1).
4. **§19.2, fusionner `reprise/raccord-c1-i162-i158c-1219` @ ea2ea6ad5d** (`fix:v2_glossar_leer_1219`) dans la tête. Exemption à
   acter : le glossaire est un vocabulaire constant, sans « echte Daten » à lire. Une clé « lecteur réel » n'aurait rien à lire.
5. **§19.2, pointeur « R, SI, SA ».** Il vise `l0/regeln.js#postenEinmal`, alors que le référentiel Josan est
   `src/lib/funktionen.js` (catalogue : `100 SI`, `150 SA`). **« R » n'est pas dans ce catalogue.** À trancher par le compte 1 :
   pointer vers `lib/funktionen.js` et ajouter « R » au catalogue, ou dire « R : nicht im Funktionskatalog ». `zeit/glossar.js` n'a
   pas été modifié ici pour ne pas toucher les bancs `audit-19-g` et `glossar-a30`.

## 4. Bancs

| Banc | UTC | Europe/Berlin |
|---|---|---|
| `src/__tests__/c2-prevision-glossaire-1219/prognose-echt-1219.test.jsx` | 11/11 | 11/11 |
| `src/modules/v2/__tests__/c2-cles-2bis-1219.test.js` | 150/150 | 150/150 |

Le banc §13.4 couvre :
- **AUS = octet** : clé absente, « aus », « AN » ou `true` → client jamais appelé, HTML vide ; personne n'importe `prognose134`.
- **AN + lecteur sain = valeur réelle** : 9 phrases exactes, 0 marque Kopie, ni €, ni motif, ni « h », ni px ; un seul appel, le SELECT.
- **AN + lecteur en échec** (erreur, exception, réponse qui n'est pas une liste) → « nicht gelesen », 0 `data-v2-kopie`, aucune valeur.
- **Table vide** → « keine Prognose gespeichert » (valeur réelle, pas « nicht gelesen »).
- **Contre-épreuve, Kopie forcée** (`echte_daten` absente) → rien lu, rien rendu : ROUGE.
- **Profils Mitarbeiter, Lohn, Disposition et sans profil** → rien lu, phrase « Keine Berechtigung ».
- **Jour de Berlin** : le 20.12.2026 à 23:30 UTC, c'est déjà le lundi 21.12 à Berlin, et la KW 51 est échue ; à 20:00 UTC, elle est
  encore ouverte. Sortie identique sous les deux fuseaux.
- **Graphe d'import** sans fichier de paie, et **migration** relue (REVOKE, GRANT SELECT seul, RLS, policy).

`scripts/messung-schalter-manifest.mjs --pruefen` : « schalterManifest.json aktuell ». `fichenIndex.json` est régénéré par
`scripts/zwilling-fichen-index.mjs` (1 ligne).

**Bancs touchés par la liste des clés**, lancés chacun seul en UTC et en Berlin, tous verts :
- `strategie-profile-1219` (4)
- `c2-maquette-pilot` (6)
- `a31-pilot-daten-1219` (20)
- `pilot-ecran-1219` (21)
- `a27-abweichung-rejeu-1219` (6)
- `audit54` (18)
- `echt-r25-rechnungen-1219` (10) : un commentaire de mon lecteur citait « rechnungenEcht » et rougissait sa garde d'importeurs ;
  le commentaire est corrigé.

**Rouges hérités**, prouvés identiques sur la tête 9acce88c86 (worktree détaché) :
- `k436-gemeldet-nur-doppelschicht` : 1 rouge.
- `aus-octet-hotfix7-1219` : 4 rouges (`steuerung-ziele`, `szenarien`, `modi`, `stadt-schicht`).
- `pilot-173-174` ① : `concept-v2-rechnungen-echt-1219.md` (I161) n'est pas au plan. C'est le seul écart restant, le même que sur
  la tête. Ma clé y est ajoutée et n'en crée pas d'autre.
- `noms-3ef` et `noms-3g` : `skipped` (fichiers privés hors dépôt), identiques sur la tête.

**Build factice** : toutes les `VITE_SUPABASE_*` (URL, KEY, ANON_KEY, *_PRODUKTION, *_STAGING) valent https://faux.supabase.co.
Résultat : rc 0, 170 assets, seul hôte supabase présent : faux.supabase.co.

## 5. Suite I166c (19.12.2026) — branche `reprise/c2-besoins-i166c-1219`

- **Appliqué sur la branche** : `prognoseEcht` lit les colonnes `ist_art`, `regel_version` et `quellen`. Deux cas donnent
  « Ist-Definition: nicht gelesen » : une base qui n'a pas ces colonnes (le lecteur se rabat alors sur la lecture d'origine) et des
  colonnes nulles. Banc : 14/14 en UTC et en Berlin.
- **PROPOSITIONS (pose C1)** :
  - `docs/plan-1217/compte2/besoins/I166c/migration/` répond au BESOIN 1 : migration 20261219506321, son inverse, la ligne NACH et
    un banc PGlite qui prouve des droits identiques.
  - `docs/plan-1217/compte2/besoins/I166c/glossaire/` répond au BESOIN 5 : « R, SI, SA » lus dans `lib/funktionen.js`, sous
    `fix:v2_glossar_funktionen_1219`, livrée AUS.
  - Chaque dossier a son LISEZ-MOI.
