# C2-SICHT-MA-HORS-V2 (lots I156 puis I157c, compte 2, 19.12.2026) : les 4 règles d'écran du Chef, compte Mitarbeiter, écrans hors V2

- **Branche fondue** (propriété I157c depuis le recyclage d'I156) : `reprise/c2-seul-sicht-ma-nur-ich-tete-1219`, sur l'essai
  b7a693340f. Variante prod : `reprise/c2-seul-sicht-ma-nur-ich-prod-1219` sur 0cfa530676.
- **Une seule clé** (décision C1 19.12, 05:18Z) : `ma:sicht_nur_ich_1219`, AUS par défaut, **une seule fonction** :
  `src/modules/maHeute/nurIch1219.js`. `fix:ma_nur_id_1219` (I157) est abandonnée ; son périmètre est fondu ici.
- **Verdict** : une seule famille de fuite, la **règle 4**. Elle vient d'un **HOMONYME** : une autre fiche, ou une ligne sans id,
  qui porte le même nom que le compte. Les écrans du Mitarbeiter qui cherchent la personne **par le nom** :
  1. la bande et le tiroir Zwilling du MA (`raccord7/MaZwilling.jsx`, **AN en PROD**) ;
  2. `zwillingMa/quellen.js` (tiroir « Schicht bestätigen », Anträge, Zeiten ohne Ist, Material-Verluste, Unterkunft) ;
  3. « Dein Stand » (Schicht, Unterkunft, Fahrgemeinschaft, véhicule) ;
  4. Tank (`kraftstoff/hooks.js#useMeineSchichten`, `KraftstoffPlanHinweis`) ;
  et, repris d'I157 : l'assistant (meine_schicht, meine_antraege), Heute (`maHeute/logic.js`), Deine Lage / ICS
  (`homonymRestMaId.js`), Mein Plan (`MaPlan.jsx` l. 206/337).
  Aucune fuite de paie, de motif d'absence ni de ville du compte lui-même. « Erfurt » est la ville de l'Unterkunft de l'homonyme.
- **Règle AN** (C1 05:24Z) : une ligne n'est au compte que si elle porte un id **et** que c'est le sien. Une ligne sans id n'est
  jamais lue par le nom : elle est exclue de la vue MA. Un compte sans id : rien. Bureau : identique à AUS.
- **Monde piégé, I157c** : en plus de l'homonyme avec id (jeudi, « Baustelle Ost », Pension Erfurt Mitte, FG du vendredi), une case
  **sans maId** (mercredi 14:00, « Baustelle Süd », planWirkung.js l. 53) et sa Fahrgemeinschaft (place sans id, conduite par
  Bruno). Clé AUS, fuites figées : bande Zwilling « Baustelle Süd » + « Baustelle Ost » ; Dein Stand « Baustelle Süd », « Bruno »,
  « Fremd », « Erfurt ». La règle d'I156 (id seulement quand les deux en portent) laissait passer la case sans id ; clé AN : 0.
- **Rejeu I157** (e9a847e3d3, UTC et Berlin, clé AN) : 3 trous chez I157 (quellen l. 168, DeinStand l. 127/136), fermés ici.
- **Limites** (zones interdites, non touchées) : `einsatzsteuerung/meineSchicht.js#istMeineSchicht`, `bestaetigung/logic.js#alleSchichtenVon`
  (patchs `besoins/I157/01-02`, branche I157), Material au nom (`material/logic.js`, `ma-design/kopfLogik.js`). Hors zone, à mesurer :
  « Verbrauch meine Woche » (`zeileDesMitarbeiters`, id OU nom) et `fuhrpark` `meineMeldungen` (maName).

## Les 4 règles (texte visible ET attributs du DOM ; détecteurs d'I152 repris tels quels)

1. jamais de montant de paie (€, `EUR`, « Lohn… », 18,75, 1.234,56). **Une seule exception, nommée** : sur KraftstoffPlanHinweis, le montant du trajet planifié de SA propre demande (12,60 €). C'est du carburant, pas de la paie. Tout autre montant y reste une violation.
2. jamais de motif d'absence (Krank…, Urlaub…, Unfall…, Arzt…, Attest…). La bande Zwilling montre le catalogue « In der App erledigst du », c'est-à-dire les gestes que le MA peut faire lui-même (« Krankmeldung senden », « Urlaub beantragen », « Arbeitsunfall melden »…). Ces **libellés de gestes** sont retirés phrase par phrase avant la règle 2 (liste fermée `GESTEN` dans `welt.mjs`). Ce ne sont pas des motifs d'absence de quelqu'un.
3. jamais de ville (Dresden, Erfurt, Leipzig, posées sur les personnes du monde piégé) ;
4. personne d'autre : ni « Bruno », ni « Fremd », ni les ids du collègue et de l'homonyme, **ni leurs lieux** (« Baustelle Ost » de l'homonyme, « Baustelle West » de Bruno), qui ne sont jamais des lieux d'Anna.

## Réglages de clés

| Réglage | Clés « an » | Ce qu'il allume côté MA |
|---|---|---|
| PROD | 221, `prod-an-extrait-n.json` (recopié d'I152) | bande Zwilling (raccord7), ligne carburant |
| C2 | 337 = base de l'ordre c2 + les 53 clés c2, `c2-ordre-extrait.json` (recopié d'I152) | idem |
| C2 + `tagesbericht:modul` | 338 | + carte « Mein digitaler Zwilling » (MeinZwillingPlatz → MeinZwillingMaPremium). Sans cette clé (absente de la prod comme de l'ordre c2), la carte n'est **jamais** montée. |
| C2 + `ma:zwilling_einfach_1213` | 338 | « Dein Stand » à la place de la bande et de la carte (garde de MaHeute.jsx l. 489, reprise dans la scène) |
| C2 + `ma:zwilling_einfach_1213` + `ma:mein_zwilling_sichtbar_1214` + `ma:zwilling_erweitert_1214` | 340 | « Dein Stand » sous sa forme « Mein digitaler Zwilling · tout visible » |

Sur la branche de correctif, chaque réglage passe une seconde fois avec `ma:sicht_nur_ich_1219` en plus.

## Inventaire : ce que le profil Mitarbeiter ouvre hors V2

Le banc `inventar.test.mjs` lit le composant `MA` d'App.jsx (épinglé, lu seulement, l. 19530-21869). Il résout chaque composant monté par les imports d'App.jsx (statiques et `faul(() => import(…))`) et fige la liste : **45 composants externes hors V2**, chacun classé, et 15 composants définis dans App.jsx même. Les écrans prouvés par I156 sont atteints depuis l'app MA (fermeture des imports de `scripts/c2-sicht-ma/pruefen.mjs`, paie jamais lue).

| Écran (fichier) | Par où | I156 |
|---|---|---|
| `maHeute/components/MeinZwillingPlatz.jsx` → `zwillingRegler/premium/MeinZwillingMaPremium.jsx` (ou `MeinZwillingMaKarte`) | Heute (MaHeute l. 502), repli LageMitarbeiter | **Chromium** : texte fixe, aucune donnée de personne ; monté sous C2 + tagesbericht:modul ; **0 fuite** |
| `maHeute/components/DeinStand.jsx` (`DeinStandKette`, deux formes) | Heute, sous `ma:zwilling_einfach_1213` | **Chromium** : **FUITE homonyme** (Schicht « Baustelle Ost », Unterkunft « Pension Erfurt Mitte ») ; corrigée sous la clé |
| `zwillingRegler/verhalten/KraftstoffZwilling.jsx#KraftstoffPlanHinweis` | Tank → KraftstoffAnfrage l. 1103 | **Chromium** : la ligne (`PlanHinweisZeile` sur les vraies `planFahrtVon` / `eigeneAnfrageHinweis`), avec les trajets piégés de Bruno (18,75 €) et de l'homonyme (1.234,56 €) à côté du sien. Seul « 12,60 € » sort ; **0 fuite**. Le composant complet monté rend `null` dans la scène : sans matrice de distances, le trajet n'est pas chiffrable. Il est relevé, sans faux vert. |
| `zwillingRegler/raccord7/MaZwilling.jsx` → `premium/MaZwillingPremium.jsx` (bande + tiroir), sources `zwillingMa/quellen.js` | Heute (App.jsx l. 19961), **AN en PROD** | **Chromium**, le tiroir ouvert : **FUITE homonyme** (« Nächste Schicht · Do 17.12. · Baustelle Ost » ; « 17.12.2026 · Baustelle Ost · Du bist dran · zu bestätigen ») ; corrigée sous la clé |
| `AssistentFrage.jsx` | épinglé | non couvert (déjà signalé par I152 : lot dédié) |
| MaPlan, Stunden, TeamMaB1 et les canaux de chat, MaAnschlaege, MaDokument, MeineUnterschriften, MaStellungnahme, MaNkErklaerungen, MaAbweichungMelden, MaterialMaEinstieg, ProfilMaquette, MaC2Antrag, MaUnterkunftKommend, FahrzeugProtokollSheet, SakraMappe, SakraLnBereich, MaSonstigeAntraege, NotificationBell, JosanBand, JosanKnopf, DateiVorschau ; MaC2SucheTor (zone ma-suche), MaAntragAktionen, AbwesenheitWaechter, MaAuNachreichen (zone abwesenheit) | onglets Plan, Stunden, Team, Material, Profil, Antrag | **non couverts par I156** : classés « à confier » dans le banc d'inventaire |
| écrans définis dans App.jsx : MaStunden, MaChat, MaAntraege, AntragModal, MaProfil, MaFahrzeugPanel, MaFahrgemeinschaftPanel, MaUnterkunftPanel, MaGrosseWarnung, FirstLogin (et Avatar, Ic, Sec, Spark, Empty) | App.jsx épinglé | non couverts (non montables isolément sans App.jsx) |

Relevé statique (fermeture des imports, `SENSIBEL` de pruefen.mjs) : 222 `.jsx` hors V2 atteints. 59 lisent un champ « grund » (souvent un code technique), aucun ne lit `wohnort/stadt` ni un champ de taux. Les chemins de paie atteints sont **cités sans être ouverts**, par exemple `src/lib/woche.js`, importé par DeinStand.jsx, MaZwilling.jsx, quellen.js et verbrauchSchaetzung.js.

## Bancs (`scripts/c2-sicht-ma-hors-v2/`)

- `welt.mjs` : le monde piégé d'I152. Anna Selbst est le compte. Bruno Fremd est malade, à Dresden. L'HOMONYME « Anna Selbst » a un autre id, est en Urlaub et à Erfurt. On y retrouve les taux, les Anträge et la porte de confirmation hostile. I156 y ajoute :
  - un **plan au format de l'app** : Anna le mardi et le vendredi (Baustelle Nord), l'homonyme le jeudi (Baustelle Ost), Bruno le mardi (Baustelle West) ;
  - la Fahrgemeinschaft de l'homonyme, conduite par Bruno ;
  - l'Unterkunft de l'homonyme ;
  - un Fuhrpark, la Lage d'Anna, une tâche « Für dich » chiffrée, et les trajets chiffrés des trois personnes ;
  - les lectures servies d'avance (QueryClient, staleTime infini). Il n'y a **aucune requête**.
- `sicht-ma-hors-v2.chromium.test.mjs` : la scène `_chromium.js#buendeln` (via `_c2-maquette-gemeinsam.js#vorbereiten`). FaulerBildschirm.jsx, rechte.js et fixProfileSicht1216.js y sont importés en `import * as … from "src/…"`. **La porte A61 est remplie à la main** (`appTorSetzen({ faul, hatRecht, meineProfile })`), selon l'alerte I149. La scène vérifie que les trois sont des fonctions.
  - ① Pour chaque écran MA × réglage × 390/1280, le texte et les attributs sont contrôlés. Clé du correctif éteinte : **exactement** les fuites figées (`LECKS_AUS`), ni plus ni moins. Clé allumée : aucune. L'écran doit être **monté et non vide** là où sa clé est allumée (`MONTE`), et absent là où il cède la place (`NIE`).
  - ② En vue empruntée (nurLesen), rien n'est monté.
  - ③ Contre-épreuve : le même monde rendu côté Büro montre motif, ville et autre personne.
  - ④ 0 requête, 0 erreur de page.
- `inventar.test.mjs` : banc pur. Il fige l'inventaire ci-dessus.
- `nur-ich.test.mjs` (branche de correctif) : AUS donne la même référence ; la règle de l'id.

**Preuve du rouge (mutations locales, non commises, fichiers restaurés)** :
- `zwillingMa/quellen.js` : on retire `istPerson` de la boucle des Ist-Zeiten. Le banc ① PROD tombe : `gesehen { autre: ["Baustelle Ost", "Baustelle West"] }`, alors qu'on attend `{ autre: ["Baustelle Ost"] }`. C'est la Schicht de Bruno.
- Une mutation sans effet visible n'a **pas** fait tomber le banc, et c'est normal : `ohneBetrag` → identité dans DeinStand.jsx. La ligne « Für dich » n'est pas affichée, parce que le maillon le plus grave (Sehtest) passe devant (`naechsterSchritt`).
- Sur la branche de correctif, la fuite de **Fahrgemeinschaft** est latente : tant que la Schicht de l'homonyme passe devant, la carte ne la montre pas. Elle apparaît dès que la Schicht est juste, si `eigeneFahrgemeinschaften` est retiré du correctif.

### Résultats

| Banc (seul, `--maxWorkers=1`) | TZ=UTC | TZ=Europe/Berlin |
|---|---|---|
| `sicht-ma-hors-v2.chromium.test.mjs`, branche banc | EXIT=0, 13/13 | EXIT=0, 13/13 |
| `inventar.test.mjs` | EXIT=0, 3/3 | EXIT=0, 3/3 |
| `sicht-ma-hors-v2.chromium.test.mjs`, branche correctif (AUS figé + AN propre) | voir § Correctif | voir § Correctif |

Le grep `failed|skipped|:: *$` sur les journaux donne 0 ligne.

## Correctif : `ma:sicht_nur_ich_1219` (AUS), branche `reprise/c2-seul-sicht-ma-hors-v2-korrektur-1219`

- `src/modules/maHeute/nurIch1219.js` (nouveau). La règle est celle de M8 (`maHeute/logic.js#meineSchicht`) : quand la ligne ET le compte portent un id, l'id seul décide ; une ligne sans id n'est jamais retirée. Quand la clé est AUS, la fonction rend la même référence.
- Trois branchements, hors fichiers épinglés et hors zones interdites :
  - `raccord7/MaZwilling.jsx` l. 161 : `eigeneEinsaetze(nextShifts(…), ma.id)` ;
  - `zwillingMa/quellen.js` : `faellige` / `geaenderte` / `abgelehnte` passent par `eigeneEinsaetze(…, maId)`. Les listes de la porte de confirmation (zone bestaetigung, non touchée) sont ainsi filtrées à la sortie ;
  - `maHeute/components/DeinStand.jsx` : Schicht (`eigeneEinsaetze`), Unterkunft (`eigeneUnterkuenfte` avant `maUnterkunftAm`) et Fahrgemeinschaft (`eigeneFahrgemeinschaften` avant `fgDerSchicht`).
- Fiche : `docs/schalter/ma-sicht-nur-ich-1219.md`. Générés refaits par leur script : `node scripts/zwilling-fichen-index.mjs`, `node scripts/messung-schalter-manifest.mjs` (+1 clé, +1 fiche).

## Non couvert, à confier si voulu

- **L'en-tête de Heute** (`ma-design/MaHeute.jsx`, zone interdite) : il cherche aussi la Schicht par le nom. Il suit déjà la règle M8 sous `maheute:homonym_maid_1121` + `mae:client`, deux clés absentes de la prod comme de l'ordre c2. Il n'est pas éprouvé ici.
- Les écrans classés « à confier » dans `inventar.test.mjs` (Plan, Stunden, Team, Material, Profil, Anträge), ainsi que `AssistentFrage.jsx` (épinglé).

## Rejouer

```
TZ=UTC           npx vitest run scripts/c2-sicht-ma-hors-v2/sicht-ma-hors-v2.chromium.test.mjs --maxWorkers=1
TZ=Europe/Berlin npx vitest run scripts/c2-sicht-ma-hors-v2/sicht-ma-hors-v2.chromium.test.mjs --maxWorkers=1
TZ=UTC           npx vitest run scripts/c2-sicht-ma-hors-v2/inventar.test.mjs --maxWorkers=1
# JSON détaillé (textes, extraits de chaque violation) : SICHT_MA_HORS_V2_AUS=/chemin/sortie.json
```

**BESOIN COMPTE 1** : allumer ou non `ma:sicht_nur_ich_1219` en prod. La fuite de la bande Zwilling est **visible en prod aujourd'hui** (raccord7 AN), dès que deux fiches portent le même nom. Il n'y a ni migration ni écriture.
