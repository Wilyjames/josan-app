# C2-AUS-OCTET-GLOBAL (I132) — toute clé c2 AUS = l'app, à l'octet : la preuve globale

Compte 2, 19.12.2026. Banc : `src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js`
(référence `aus-octet-global-1219.json`, à côté). Ce banc n'ouvre et n'importe aucun fichier de paie.

## I148d — référence relevée sur la tête d'essai 94624ae905, réécriture reproductible (19.12)

Branche `reprise/c2-aus-octet-global-1219-tete2`, sur `reprise/pose-1218-n-essai` @ 94624ae905 (tête la plus récente,
demande C1 de 05:10Z, au lieu de 229fb3c467).

**Avant** (référence de e43327a4f1, écrite sur 99059646f0) : 3/8 UTC, 36 empreintes, scène B seulement : lage,
terrainLeitung, terrainMa × 3 profils × 2 largeurs × 2 thèmes. Comparaison du DOM normalisé (AUS_OCTET_DUMP) 99059646f0 ↔ 94624ae905, même banc :
**une seule ligne en plus dans les 36** : `<p class="v2e-chip" role="status" data-v2-arbeitsstand="real">Arbeitsstand: Real festgestellt</p>`.

| Écart | Auteur | Clé | Classe |
|---|---|---|---|
| puce « Arbeitsstand: Real festgestellt » (V2LageKopf/V2TerrainLeitung, V2TerrainMa) | a5ebd876d5 · **COMPTE2** (C2-AUDIT-RESTE, I8) | `concept:v2_audit_04_05_1219` (AUS par défaut, absente de la liste prod de C1) | **c2 sous clé** |

Pourquoi le banc l'a vue : `concept:v2_audit_04_05_1219` n'est pas dans `REGISTRE-C2.md`, elle était donc rangée dans
`basis` et allumée en scène B. **20 clés c2** étaient dans ce cas (allumées en B, jamais vérifiées à AUS) :
abwaegung_rang, audit54, audit_04_05, audit_10_4_suite, audit_12, audit_18_20, auftrag_ein_fakt, bildschirme,
ecran_krise_voll_1218, ecran_zeit_schnitt, fristen_fragil, inverse_reel, liste_karte, neuberechnen, population,
ressource_rueckkehr, zeit_audit13, zugang_c1, zwilling_graphe, zwilling_reel (toutes `_1219` sauf mention).
**Garde durcie** : à l'écriture, clés c2 = registre ∪ clés dont le premier commit dans src/ est de COMPTE2
(`scripts/c2-aus-octet/c2-schluessel.mjs`, un seul `git log`, fichiers de paie exclus par pathspec). basis 72 → 54,
c2 46 → 70. Le banc vérifie en plus qu'aucune clé du registre n'est dans `basis`. Aucun DÉFAUT c2 (aucun écart c2 hors clé).

**Après** : UTC 8/8, Berlin 8/8 (grep `failed|skipped|:: *$` vide), contre-épreuve et contrôle Mitarbeiter verts.
Scène B : `concept:v2_echte_daten_1217` à « an » (écrans sur echte_daten, pas sur la Kopie) ; scène A : aucune clé V2.

### Réécrire la référence (C1, après chaque pose, sur la tête nue)

```
node scripts/c2-aus-octet/referenz-schreiben.mjs
```

Deux passes (TZ=UTC, --maxWorkers=1) ; les deux écritures doivent être identiques à l'octet, sinon code 1 et la
passe 1 reste. Sur 94624ae905 : sha256 `068636b466bf…` deux fois. `AUS_OCTET_SCHREIBEN=1` seul est refusé.
Une clé ajoutée mais pas encore committée n'a pas d'auteur git : committer avant d'écrire.

## Verdict (première passe)

| Branche | Tête | UTC | Berlin |
|---|---|---|---|
| `reprise/pose-1218-n-essai` (tête nue, référence écrite ici) | 82b71f3272 | 8/8 | 8/8 |
| `reprise/c2-train-essai-1219` (rejeu) | cc32ec37b4 | **3/8 : 5 rouges** | **3/8 : 5 rouges** |

**Sur le train, l'app n'est PAS identique à l'octet, clés c2 AUS.** Un seul écart, une seule clé :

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
- `AUS_OCTET_SONDE=<fichier>` écrit contre-épreuve et contrôle Mitarbeiter au lieu d'échouer.

## Build factice

`vite build`, toutes les `VITE_SUPABASE_*` à `https://faux.supabase.co` : 167 assets (≤ 400), seul hôte Supabase
dans le build : `faux.supabase.co`.
