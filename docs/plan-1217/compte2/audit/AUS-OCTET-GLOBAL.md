# C2-AUS-OCTET-GLOBAL (I132) — toute clé c2 AUS = l'app, à l'octet : la preuve globale

Compte 2, 19.12.2026. Banc : `src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js`
(référence `aus-octet-global-1219.json`, à côté). Ce banc n'ouvre et n'importe aucun fichier de paie.

## I148e — Lage voll sur echte_daten, sans Kopie en prop (19.12)

Branche `reprise/c2-aus-octet-global-1219-tete4` (neuve, 1 commit) sur `reprise/pose-1218-n-essai` @ ad8ba85aea, qui
contient déjà I148d (bbbcc89a33…134f32f4bd posés). Remplace `-tete3` (aa9eac507e, même contenu sur 4a255863a8 ; en
conflit avec la pose de `-tete2`).

Règle C1 : « un banc qui ne passe que grâce à la Kopie ne prouve rien ». La scène `lageVoll` ne passe plus de Kopie en
prop : elle monte l'écran de l'app `V2LageVoll`, qui choisit sa source (`datenWahl`). Lecteur simulé, par les portes de
l'app : l'état réel inventé `echtStand()` (`_echtWelt.js`) déposé par `appStandMelden` (clé echte_daten lue : AUS → rien
de déposé), et la table des droits STANDARD (`standardZeilen` → `setRechteZeilen`), vidés pour les autres scènes.
Scène B (echte_daten AN) : le Büro lit 5 sources, Baustellen Nord/Ost/Süd/West ; le Mitarbeiter (sans droit plan) voit
« nicht gelesen ». Nouveau cas du banc : en scène B, aucun bandeau ni marque Kopie dans la Lage voll, l'écran est monté,
et **Kopie forcée en prop → les 12 empreintes Lage voll de B changent (rouge)**. AUS à l'octet : clés c2 absentes,
« aus », « AUS », « », « false » → même empreinte partout. Contre-épreuve prod : A·lageVoll et P·lageVoll restent dans
les écarts nommés. Sur ad8ba85aea, les écrans du banc n’ont pas bougé depuis 4a255863a8 : la commande redonne le même sha256 `926f8703f324…` (deux passes).

Bancs sur ad8ba85aea + ce commit : **UTC 11/11, Berlin 11/11** (grep `failed|skipped|:: *$` vide). Build factice : 200 assets, seul hôte faux.supabase.co.

## I148d — référence relevée sur la tête d'essai, réécriture reproductible (19.12)

Branche `reprise/c2-aus-octet-global-1219-tete2` : 1 commit sur 94624ae905, puis fusion de `reprise/pose-1218-n-essai`
@ 636e18005b (fusion 291b, tête la plus récente au push ; elle contient déjà le banc de l'essai 3e8272d8cf, scène C et
contre-épreuve prod). Conflit (banc, référence, cette fiche) : version de la tête prise, puis le correctif I148d remis.

**Avant** (référence de e43327a4f1, écrite sur 99059646f0, rejouée sur 94624ae905) : 3/8 UTC, 36 empreintes, scène B
seulement : lage, terrainLeitung, terrainMa × 3 profils × 2 largeurs × 2 thèmes. DOM normalisé (AUS_OCTET_DUMP)
99059646f0 ↔ 94624ae905, même banc : **une seule ligne en plus** :
`<p class="v2e-chip" role="status" data-v2-arbeitsstand="real">Arbeitsstand: Real festgestellt</p>`.

| Écart | Auteur | Clé | Classe |
|---|---|---|---|
| puce « Arbeitsstand: Real festgestellt » (V2LageKopf/V2TerrainLeitung, V2TerrainMa) | a5ebd876d5 · **COMPTE2** (C2-AUDIT-RESTE, I8) | `concept:v2_audit_04_05_1219` (AUS par défaut, absente de la liste prod de C1) | **c2 sous clé** |

Vérifié sur 636e18005b : clé à « an » → la puce dans 84 relevés ; clés c2 absentes, « aus », « AUS », « », « false » → 0
relevé sur 768. Aucun DÉFAUT c2.

Pourquoi le banc l'a vue : la clé n'est pas dans `REGISTRE-C2.md`, elle était donc dans `basis`, allumée en scène B.
**20 clés c2** étaient dans ce cas (jamais vérifiées à AUS) : abwaegung_rang, audit54, audit_04_05, audit_10_4_suite,
audit_12, audit_18_20, auftrag_ein_fakt, bildschirme, ecran_krise_voll_1218, ecran_zeit_schnitt, fristen_fragil,
inverse_reel, liste_karte, neuberechnen, population, ressource_rueckkehr, zeit_audit13, zugang_c1, zwilling_graphe,
zwilling_reel (toutes `_1219` sauf mention).
**Garde durcie** : à l'écriture, clés c2 = registre ∪ clés dont le premier commit dans src/ est de COMPTE2
(`scripts/c2-aus-octet/c2-schluessel.mjs`, un seul `git log`, fichiers de paie exclus par pathspec). Un premier commit
signé « Claude… » est affiché **ANOMALIE AUTEUR** et compté c2 (jamais C1 en silence) ; sur 636e18005b : l0, personal,
propagation, ressourcen, szenario, zeit (toutes `_1216`, déjà c2 par le registre). Le banc vérifie en plus qu'aucune clé
du registre n'est dans `basis`.

**Après, sur 636e18005b + ce correctif** : UTC 10/10, Berlin 10/10 (grep `failed|skipped|:: *$` vide), scène C,
contre-épreuves c2 et prod, contrôle Mitarbeiter verts. Scène B : `concept:v2_echte_daten_1217` à « an » (écrans sur
echte_daten) ; scène A : aucune clé V2.

### Tête b3be886821 (deuxième fusion, 06:20Z)

Référence de 636e18005b rejouée sur b3be886821 : 5/10, **48 empreintes** (scène B : lage, terrainLeitung, lageVoll,
stadt × 3 profils × 4). DOM 636e18005b ↔ b3be886821, même référence : seulement des RETRAITS (bouton « Simulation »,
« Was wäre, wenn? », section `v2.stadt` et ses styles) — **C1** : REPRISE HOTFIX7 2f742e3f78 / 7d1b3c0a52 (« echte_daten
AN → jamais la Kopie ; Übung masquée »), posés par 4dc69f3a94 / 114ac36be7. Aucun écart c2. Nouvelle clé c2 :
`concept:v2_ziel_haus_1219` (sortie de `basis`). Réécrite : sha256 `41b037cabbf2…` deux fois ; **UTC 10/10, Berlin 10/10**.

### Tête 361449359e (troisième fusion, 06:30Z)

Fusion nette. Référence de b3be886821 rejouée telle quelle : **UTC 10/10, Berlin 10/10** ; la commande d'écriture y
redonne le même sha256 `41b037cabbf2…` (écrans du banc inchangés → référence inchangée, à l'octet).

### Réécrire la référence (C1, après chaque pose, sur la tête nue)

```
node scripts/c2-aus-octet/referenz-schreiben.mjs
```

Deux passes (TZ=UTC, --maxWorkers=1) ; les deux écritures doivent être identiques à l'octet, sinon code 1 et la
passe 1 reste. Sur 636e18005b : sha256 `f55bdf3ef870…` deux fois (≈ 3 min). `AUS_OCTET_SCHREIBEN=1` seul est refusé.
Une clé ajoutée mais pas encore committée n'a pas d'auteur git : committer avant d'écrire.

## Verdict sur la tête de l'essai (demande C1 #205-bis, 19.12)

Branche `reprise/c2-seul-aus-octet-global-1219-essai`, 1 commit sur l'essai 229fb3c467. **UTC 10/10, Berlin 10/10.**

1. **Référence A/B réécrite sur la tête nue de l'essai** (`aus-octet-global-1219.json`) : 77 clés d'avant c2, 46 clés c2
   (registre). Scène C (nœuds > 0 + ancres, FaulerBildschirm/rechte/fixProfileSicht chargés) verte. Alerte I149 : la
   porte `appTor` est vérifiée (`faul` est une fonction : `function → function`, l'effet de bord passe déjà) et remplie
   explicitement si vide ; sans `appTor.js` (prod), la ligne est ôtée. Empreintes inchangées.
2. **Référence prod** `aus-octet-prod-3da9.json`, écrite sur 3da90656fb : scène A (tout éteint) et scène P (« clés de
   prod ») — les 41 clés V2 lues par la prod hors clés c2, à « an ». La carte réelle des clés de prod n'est pas dans le
   dépôt (pas d'accès prod) : P suppose ces 41 clés allumées, c'est le cas le plus large. `pilot/pilotHost.jsx` absent
   en prod (rendu vide).
3. **Contre-épreuve prod rejouée sur l'essai, TOUTES les clés c2 absentes** : chaque écart est nommé dans le banc
   (`PROD_ABWEICHUNGEN`) ; un écart de plus ou de moins fait échouer le banc. **Aucune classe (d).**

| Écart (scène · écran) | Classe | Commit · propriétaire | Ce qui change |
|---|---|---|---|
| A · Ergebniskontrolle, Mein Zwilling (×2), Terrain · MA, Überwachung ; P · Dossier, Ergebniskontrolle, Mein Zwilling (×2), Selbst, Stadt, Überwachung, Vergleich, Wochenplan | (b) | d5ad28b54b · COMPTE2 (C2-ZUGANG) | `V2Stil` : 2 règles `@media` 2.75rem en plus, sans clé (voulu par C1, règle F17) |
| A · Lage voll ; P · Lage voll | (b)+(c) | d5ad28b54b · COMPTE2 ; 0f091c6ddc, 6d92b75b84 · REPRISE/COMPTE2 | `.v2l-*` 2.5 → 2.75rem, `ol.v2l-kette` sans style en ligne `0px` ; « » → „ “ ; `data-v2l-gesamt` |
| P · Lage, Terrain · Leitung | (b)+(c) | d5ad28b54b ; a131179421 · REPRISE (NULL-STATT-0) ; 0f091c6ddc · REPRISE (C LANGUE) | Lage non lue : « nicht gelesen » au lieu de « 0 » / « Kein Einsatz » ; guillemets |
| P · Terrain · Mitarbeiter | (a) | 37181e7807 · REPRISE | `concept:v2_echte_daten_1217` AN : MaEcht plante sur la prod (« reading 'length' », q null) ; l'essai rend l'écran |

Clés c2 : aucune n'apparaît dans un écart. La prod et l'essai diffèrent, clés c2 éteintes, seulement par
C2-ZUGANG sans clé (accepté, F17) et par des changements C1.

## Historique : première passe (référence sur 82b71f3272)

### Mise à jour : alerte I146, essai C1, prod)

| Branche | Tête | UTC | Berlin | Écart |
|---|---|---|---|---|
| ma branche (référence, tête nue + banc) | 82b71f3272 | 9/9 | 9/9 | — |
| essai C1 `reprise/pose-1218-n-essai` | 99059646f0 | 4/9 | 4/9 | scène B seulement, clés C1 (pas c2) |
| prod | 3da90656fb | 2/9 | 2/9 | scènes A, B, C : la prod n'est pas la pose n |
| train c2 partiel | cc32ec37b4 | 3/8 | 3/8 | `concept:v2_zugang_1219` (ci-dessous) |

**Alerte I146 prise** : la scène charge `src/components/FaulerBildschirm.jsx` (dépôt de `faul` dans kern/appTor.js),
`src/lib/rechte.js`, `src/lib/fixProfileSicht1216.js` (forme `import * as`). Nouvelle **scène C** (clés C2-ZUGANG à
« an », Büro, 1280) : chaque scène doit poser des nœuds (> 0) et ses ancres `data-anker` — verte sur la tête
(Tafel, Strategie, Nachweis, Pilot, Nutzen présents). La référence A/B n'a pas bougé avec ces imports (les écrans `faul`
sont derrière des clés c2, éteintes).

**Essai C1 99059646f0** : scène A (tout éteint) identique à l'octet. Scène B (clés d'avant c2 à « an ») : écarts dans
toutes les scènes qui posent `V2Stil`, venus de deux commits C1, chacun derrière une clé NON c2 allumée en B :
- 44379aae8a : `V2E_ECHT_CSS` (`.v2e-chip{white-space:normal…}`, `.v2e-kopie>*{min-width:0…}`) ajouté par `V2Stil`
  si `concept:v2_echte_daten_1217` AN ;
- 65c72b49e9 : `src/modules/v2/ansicht/selbst/stil.js:52` `.v2e[data-v2s] .v2e-chip{…}` (écran Selbst, clé de l'écran AN).
Aucune clé c2 en cause : clés c2 AUS = essai, à l'octet, tant que les clés C1 sont celles de la tête.

**Prod 3da90656fb** (pas descendante de la pose n : base commune d6362d262f) : 64 clés V2 lues seulement (seuil 100),
`pilot/pilotHost.jsx` absent (rendu vide, prévu), et scène C sans les ancres `v2.lage.tafel`, `v2.strategie`,
`v2.nachweis` (écrans pas encore en prod). Scène A (tout éteint) : la pose n diffère de la prod par
- les règles C2-ZUGANG 2.75rem SANS clé dans `V2Stil` et la Lage voll (la prod a 2.5rem et `ol.v2l-kette` en style en
  ligne `0px`) — c'est l'ajout c2 sans clé déjà relevé sur le train ;
- la Lage voll : guillemets « » (prod) → „ “ (pose n) et attribut `data-v2l-gesamt`.
Ces composants ne montent dans l'app que derrière une clé V2 : avec toutes les clés V2 éteintes, rien n'est visible ;
mais dès qu'un écran V2 est allumé en prod, la pose n n'est pas la prod à l'octet. **Le banc ne peut pas être vert
sur la prod avec la référence de la pose n.** Pour prouver « prod à l'octet », il faut une référence écrite sur la prod
(AUS_OCTET_SCHREIBEN sur 3da90656fb, avec le registre c2) et la rejouer sur la tête de pose.

## Verdict sur le train partiel (première passe)

| Branche | Tête | UTC | Berlin |
|---|---|---|---|
| `reprise/pose-1218-n-essai` (tête nue, référence écrite ici) | 82b71f3272 | 8/8 | 8/8 |
| `reprise/c2-train-essai-1219` (rejeu) | cc32ec37b4 | **3/8 : 5 rouges** | **3/8 : 5 rouges** |

Sur le train, l'app n'est PAS identique à l'octet, clés c2 AUS. Un seul écart, une seule clé :

- **Clé : `concept:v2_zugang_1219`** (commit du train e79ec9e5bd « C2-ROUGES-BASE (e) … les cibles 2.75rem
  de C2-ZUGANG / C2-LANGSAM derrière une clé AUS »).
- **Écrans** : tous ceux qui posent `V2Stil` (`src/modules/v2/ansicht/Teile.jsx`) et la Lage voll
  (`src/modules/v2/ansicht/lage/V2LageVoll.jsx`). Scène A (toutes clés éteintes) : Lage voll, Überwachung,
  Terrain · Mitarbeiter, Ergebniskontrolle, Mein Zwilling, Mein Zwilling (Mitarbeiter). Scène B : ces mêmes écrans
  plus Lage, Terrain · Leitung, Wochenplan, Dossier, Vergleich, Selbst, Stadt. 3 profils, 390 et 1280, clair et sombre.
- **Ce qui change** : sur la pose n, les cibles C2-ZUGANG à 2.75rem sont déjà dans l'app, SANS clé. Sur le train,
  avec la clé AUS, on revient à la feuille d'AVANT C2-ZUGANG :
  - `V2Stil` perd les deux règles `@media (max-width:37.5em),(pointer:coarse){.v2e :is(button,summary,[role=button]){min-height:2.75rem;min-width:2.75rem}}`
    et `@media (pointer:coarse){.v2e .v2e-knopf[data-klein],… .v2k-zeit button{min-height:2.75rem}}` ;
  - la Lage voll repasse `.v2l-seg button`, `.v2l-umfang summary` et `.v2l-chip` de 2.75rem à 2.5rem, et
    `<ol class="v2l-kette">` reprend un style en ligne `list-style: none; margin: 0px; padding: 0px;`
    (px en ligne à l'écran : c'est le défaut DossierWarum/LISTE déjà signalé par C2-ZUGANG).
- **Preuve que c'est cette clé et rien d'autre** : rejeu du train avec `AUS_OCTET_AN=concept:v2_zugang_1219`
  (diagnostic). Tous les `V2Stil` redeviennent identiques ; il ne reste que la Lage voll, où la feuille est la même
  au rendu mais écrite autrement (règle de base 2.5rem + surcharge 2.75rem, `list-style` dans une règle à part) :
  pas identique à l'octet.
- **À trancher** (pas par ce lot) : soit la référence « app » est la pose n (C2-ZUGANG compris), et alors e79ec9e5bd
  doit garder, clé AUS, la feuille de la pose n ; soit la référence est l'app d'avant C2-ZUGANG, et alors la pose n
  elle-même porte un ajout c2 sans clé. Le banc suit la consigne : référence = tête nue de la pose n.

Aucun autre écart : les 45 autres clés c2 du registre, éteintes de 5 façons, ne changent aucune des 384 empreintes.

## Ce que le banc fait

- **Scène** : celle de C2-ZUGANG (`src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx`) réutilisée :
  les vrais composants assemblés (rolldown, `_chromium.buendeln`) et posés dans Chromium, **sans réseau** (toute
  requête http(s) coupée et comptée comme écart), **read_from simulé** (`_readFromFuerBank`), lecteurs de clés et
  d'acteur posés à la main, un `QueryClient` au-dessus comme dans l'app. Horloge figée 2026-12-18T10:00:00Z,
  fuseau Europe/Berlin, de-DE.
- **16 scènes** : les 14 de C2-ZUGANG (Lage, Terrain · Leitung, Lage voll, Wochenplan, Dossier, Vergleich, Krise,
  Selbst, Überwachung, Stadt, Terrain · Mitarbeiter, Ergebniskontrolle, Mein Zwilling, Pilot) + Mein Zwilling et
  Pilot vus avec le profil courant. **3 profils** : Büro (`chefin`), Disponent (`einsatzleiter`), Mitarbeiter.
  **390 et 1280, clair et sombre** : 192 empreintes par scène de clés.
- **Clés** : toutes les chaînes `concept:v2_…` lues par `src/` (hors tests, hors fichiers de paie : la liste se relève
  sur la branche où le banc tourne) + celles de C2-ZUGANG écrites par concaténation : 113 sur la pose n.
  Clés c2 = celles du registre `docs/plan-1217/compte2/REGISTRE-C2.md` (45 lues par src/) ; à la relecture, toute clé
  absente de la liste `basis` de la référence (68 clés d'avant le compte 2) compte comme c2 — une clé ajoutée par le
  train y entre d'elle-même (c'est ainsi que `concept:v2_zugang_1219` a été prise).
- **Deux scènes de clés** : A — toutes les clés V2 éteintes ; B — les 68 clés d'avant le compte 2 à « an » (les écrans
  se montrent : 13 scènes non vides par profil), les clés c2 éteintes. Éteintes = absentes, puis toutes à « aus »,
  « AUS », « » et « false ».
- **Empreinte** : sha256 du `innerHTML` de `#wurzel`, normalisé (règle `normalisieren`, écrite dans le banc) :
  ids React `useId` → `ID`, heures `H:MM`/`HH:MM[:SS]` → `HH:MM`, instants ISO → `ISO`. Rien d'autre n'est touché.
- **Contre-épreuve** (scène B) : `concept:v2_inverse_1219` à « an » change 4 empreintes (Büro · Vergleich),
  `concept:v2_ecran_krise_1217` à « an » en change 24.
- **Mitarbeiter** (scènes A et B, texte affiché) : aucun montant (€/EUR), aucun motif d'absence (krank, Urlaub, AU,
  Elternzeit…), aucune ville, aucun autre `MA-…` que lui-même (`MA-T`) : 0 trouvaille, sur la pose n et sur le train.

## Rejouer

```
TZ=UTC npx vitest run src/__tests__/c2-aus-octet-global-1219/ --maxWorkers=1
TZ=Europe/Berlin npx vitest run src/__tests__/c2-aus-octet-global-1219/ --maxWorkers=1
```

- Réécrire la référence : `node scripts/c2-aus-octet/referenz-schreiben.mjs` — **seulement sur la tête nue de `reprise/pose-1218-n-essai`** (`AUS_OCTET_SCHREIBEN=1` seul est refusé).
- `AUS_OCTET_DUMP=<dossier>` écrit le DOM normalisé de chaque relevé (pour comparer deux branches avec `diff`).
- `AUS_OCTET_AN=clé,clé` (diagnostic, refusé avec l'écriture) force des clés à « an » pour isoler un écart.
- Écran absent de la branche (`pilot/pilotHost.jsx` sur la prod) : rendu vide, seul le Pilot y a droit.
- `AUS_OCTET_SONDE=<fichier>` écrit contre-épreuve et contrôle Mitarbeiter au lieu d'échouer.

## Build factice

`vite build`, toutes les `VITE_SUPABASE_*` à `https://faux.supabase.co` : 167 assets (≤ 400), seul hôte Supabase
dans le build : `faux.supabase.co`.
