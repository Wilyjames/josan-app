# Rapport A7 — lot t6a (Steuerung, ligne « Signal » : seuils en jours et priorité)

**Branche** `m10/a-t6a-1204` @ **6efe659f62**. Base : prod `ecb654f141`. La branche est poussée.
Auteur : M10-A7 <m10@bus>. Aucune ligne d'attribution.

## Ce que j'ai repris (REPRISE)
- **24be283fef** (agent précédent) : les empreintes AUS sur la base, prises avant toute retouche.
  - Je les juge justes. Le générateur se trouve dans `scratchpad/fixture.test.jsx`.
  - Le banc AUS est vert contre elles.
- **7bbf6fb1fa** (WIP de l'agent précédent) : je l'ai relu en entier et gardé tel quel, sauf le point corrigé plus bas. Il contient :
  - la migration 20261204200700 et son inverse ;
  - `signalRegler.js` (le rejeu pur) ;
  - `zwillingSignalRegler.js` (la clé et le dépôt) ;
  - `SignalReglerTeil.jsx` ;
  - la ligne de montage dans `SignalSchwelleTeil.jsx` ;
  - le banc pur et le banc PGlite.
- **Corrigé** : dans le banc pur, une assertion était fausse. Elle attendait une ligne « heute wichtig » alors que la valeur ne change pas (2 → 2). Une autre assertion était tautologique. Les deux sont remplacées par l'assertion exacte.
- **Retiré** : rien.
- **Ajouté par moi** :
  - un banc AUS md5 ;
  - un banc de la carte ;
  - un **gleichlauf** jumeau ↔ serveur (describe ⑦ du banc PGlite) ;
  - la fiche ;
  - ETAT-CIBLE.md et .json (une ligne chacun) ;
  - une entrée dans `manifest-abweichungen.json`.
- Aucune passation ni note de t6a n'existe dans `rapports/` ni dans le scratchpad. Les fichiers `mig/` concernent t6b : je n'y ai pas touché.

## Clé
`zwilling:signal_regler_1204`, côté serveur ET côté client. Elle est livrée **AUS** (absente).
- Elle exige `tagesbericht:netz`.
- Elle vit dans la partie du lot S, elle-même dans la carte du lot R. Elle exige donc `zwilling:rejeu_reglage_1203` et `zwilling:signal_schwelle_1204` à AN. Les deux sont déjà AN en prod.
- **Ordre d'allumage :**
  1. Poser la migration 200700 (staging, puis prod).
  2. Poser le front.
  3. Mettre la clé à AN.
- **Contrôle après allumage :**
  - la Leitung ouvre la sous-partie : 2 lectures ;
  - « Simulieren » : 0 appel ;
  - un Übernehmen de test puis un Zurücksetzen : 2 versions dans la table ;
  - un compte Büro reçoit 42501.

## Migrations (ordre)
1. `supabase/migrations/20261204200700_netz_signal_regler.sql`
   - Inverse : `supabase/rollback/20261204200700_netz_signal_regler_inverse.sql`. Il n'est jamais joué d'office. Il refuse (55000) tant que la clé est AN. Il retire les 9 fonctions ; les 2 tables restent. 0 DELETE.
   - **Aucune fonction existante n'est redéfinie.** Aucun corps n'est donc parti d'une autre migration.
   - Objets neufs :
     - 2 tables : `netz_signal_regler` et `netz_signal_regler_versionen`. RLS active, aucune policy, service_role seul, classe « system » ;
     - 9 fonctions : `_katalog` (liste blanche fermée), `_an`, `_leitung`, `_tage`, `_prio`, `_lesen`, `_lage`, `_anwenden`, `_zurueck`.
   - Toutes les fonctions sont SECURITY DEFINER avec `search_path ''`. Les 4 RPC (lesen, lage, anwenden, zurueck) sont ouvertes à authenticated et service_role, jamais à anon.

**Edges :** aucune.

## Ce qui est livré (sous AN, Leitung seule)
- **Liste blanche serveur :**
  - TÜV 60/30/7 (bornes 1–180) : réglable ;
  - Führerschein 60/30/7 : réglable ;
  - Beleg 3/7/14 : nommé mais **verrouillé** (22023). Il appartient au module Kraftstoff, donc à l'argent ;
  - retour de matériel 7 j : nommé mais **verrouillé**. Les cas ne sont pas lus, donc il n'y a pas de simulation possible.
- **Priorité :** niedrig, normal ou hoch. Elle décale la cloche de chaque palier d'un cran sur l'échelle info < wichtig < kritisch. Une échéance dépassée reste toujours kritisch.
- **Simulieren :**
  - calcul au clic, 0 appel ;
  - rejoué sur `netz_signal_regler_lage()`, qui ne rend que des entiers (jours jusqu'à l'échéance), sans id, Kennzeichen, nom ni date ;
  - montre : aujourd'hui, les 4 semaines passées, les 4 semaines à venir, et la répartition par priorité.
- **Übernehmen :** un appel versionné.
  - 55000 sans simulation ;
  - PT409 si la version a changé ;
  - 22023 hors de la liste blanche, hors des bornes ou hors de l'ordre des paliers.
- **Zurücksetzen :** un clic, qui crée une version neuve.

## Bancs — tête finale, UTC ET Europe/Berlin
| banc | UTC | Berlin |
|---|---|---|
| netz-signal-regler-1204-pglite (① AUS, ② droits, ③④ liste blanche / Übernehmen / Zurücksetzen, ⑤ lage, ⑦ GLEICHLAUF, ⑥ objets / inverse) | 15/15 | 15/15 |
| zwilling-signal-regler-1204 (rejeu pur) | 14/14 | 14/14 |
| zwilling-signal-regler-1204-karte | 6/6 | 6/6 |
| zwilling-signal-regler-1204-aus (md5 contre la base ecb654f141, clé absente / aus / AN / true / vide) | 3/3 | 3/3 |
| lot S : aus, karte, pur | 18/18 | 18/18 |
| audit-schirm-rendu + src/__tests__/schalter (12 fichiers) | 647/647 | 647/647 |
| bancs qui parcourent les migrations : versionen-eindeutig, p4 / p6 / paie-7 / l5b, netz-lauf, s01, papierkorb, komm-vertrag, w2-glocke… (13 fichiers) | 182/182 | 181/182 puis 9/9 rejoué seul (voir ci-dessous) |
| build `npx vite build` | 0 erreur, **140 assets** | — |
| db-manifest vergleich | avant l'entrée : exactement 61 écarts, tous des objets du lot ; après l'entrée « ausstehend » 20261204200700 : **0 écart** | — |

- **w2-glocke-rueckzug (Berlin)** : un échec au premier passage, sur un PGlite interne, la machine étant chargée. Rejoué seul, il passe 9/9. Ce banc n'a aucun lien avec le lot.
- **Gleichlauf ⑦** :
  - les seuils standard, rejoués par le jumeau sur la lage, donnent exactement les cloches que `_fz_tuev_soll` et `_fz_fs_soll` poseraient au même instant : mêmes objets aux paliers 30 / 7 / J / dépassé, même priorité. Le test couvre des horodatages, des véhicules stillgelegt et des données cassées ;
  - pour chaque choix de priorité et chaque palier, `netz_signal_regler_prio` donne le même résultat que `reglerStufePrio` ;
  - `netz_signal_regler_tage` donne le même résultat que `geltenderRegler`.

## Fichiers partagés (ajout seul)
- `docs/schalter/ETAT-CIBLE.md` : +1 ligne.
- `docs/schalter/ETAT-CIBLE.json` : +1 entrée.
- `supabase/baseline/manifest-abweichungen.json` : +1 entrée « ausstehend » 20261204200700.
- Fichier existant touché dans mon périmètre : `SignalSchwelleTeil.jsx`, +2 imports et 1 montage. Sous AUS, il donne `null`, et le md5 est égal à la base.

## Écarts au concept et questions (propriétaire / M3)
1. **Les gardiens ne lisent pas encore le réglage.** Les cloches sonnent toujours aux seuils standard, et l'écran le dit.
   - Les lecteurs `netz_signal_regler_tage` et `netz_signal_regler_prio` existent. Ils forment le contrat d'adoption.
   - Pourquoi je n'ai pas branché les gardiens : `_fz_tuev_soll`, `_fz_fs_soll` et le palier 60 du navigateur sont refaits par T4+T5 (dans l'intégration 4, pas encore posée). Les redéfinir ici effacerait ses lignes.
   - **Question à M3 :** branche-t-on les gardiens dans un lot suivant, après la pose de l'intégration 4 ? Ou A1 le fait-il dans l'intégration ?
2. **Beleg 3/7/14 est verrouillé** (module Kraftstoff, argent). **Question :** faut-il l'ouvrir ? Il faudrait alors toucher au module Kraftstoff, qui appartient à M9 / M13.
3. **Retour de matériel 7 j est verrouillé**, parce que le serveur ne lit pas les cas ouverts. **Question :** faut-il une lecture serveur de `state:material` ? Ce serait un lot suivant.
4. La lecture du Führerschein passe par le juge existant `_fz_fs_karte`. Elle extrait la seule branche `maDokumente` de `state:verwaltung` et ne sort que des nombres de jours. **Question :** cette lecture convient-elle ?

## Sources lues
- En entier : BRIEF-AGENTS, PROMPT-GRAND-CHANTIER (§1), ETAT.md, et du dossier intégral du concept : la partie 0, la partie 1 et les fiches R, was-waere et signal-schwelle.
- **Lu partiellement**, faute de place en mémoire : les parties 2 et 3 et les autres fiches du dossier intégral. Je les ai cherchées par mots-clés (Schwelle, seuils, priorité, TÜV, Beleg). Je n'y ai trouvé aucune autre exigence pour T6a.
