# AUDIT-FINAL-RESTE — état des lieux de AUDIT-FINAL-V2-12-20 sur la pose n essai (compte 2, lot I99, 19.12.2026)

**Source** : `docs/plan-1217/audit/AUDIT-FINAL-V2-12-20.md` (reprise/plan-1217 `359bbc945a`), audité sur la pose n `2dabda9b7e`.
**Relu sur** : `reprise/pose-1218-n-essai` **`f07082ce10`** (244 commits de plus, 315 fichiers src/supabase modifiés) et la file
`docs/plan-1217/audit/CORRECTIONS-AUDIT.md` (A1–A63), `docs/plan-1217/compte2/PRETS.md`, `docs/plan-1217/allumage-pose-n.md`.
**Branche** : `reprise/c2-audit-final-reste-1219` (depuis `f07082ce10`). Aucune paie ouverte : `zweiterStand.js → src/lib/rechte.js →
src/lib/lohnKontoProfile.js` est cité depuis la sortie du banc keine-paie, la cible n'est pas ouverte.
**Exclu (en cours chez nous)** : A54 → I96 ; audit12 GF → I94 (`9430a45e28`) ; zugang → I95 ; paie zweiterStand → I100.

## Méthode

1. Toutes les lignes de tableau classées ERREUR / MANQUE / OUBLI / LANGUE (Id `12-…` à `20.…`, `R..`, `T3-..`), hors tableaux de synthèse : **228**.
2. Pour chaque ligne : correctif nommé dans CORRECTIONS-AUDIT (sha → `merge-base --is-ancestor` dans `f07082ce10`), puis lecture du
   fichier:ligne cité sur la tête ; sinon test automatique « un fichier cité a-t-il changé depuis `2dabda9b7e` » (`git diff --name-only`),
   et relecture des lignes touchées.
3. États : **fermée** (preuve sur la tête, banc nommé) · **moi (I99)** (fermée par ce lot) · **prise ailleurs** (lot A.. en file chez un
   propriétaire, ou décision COORD) · **ouverte**.

## Synthèse

| Classe | fermée | dont I99 | prise ailleurs | ouverte |
|---|---:|---:|---:|---:|
| ERREUR (19) | 17 | 0 | 2 (A10 16-49, A11 15-26) | 0 |
| OUBLI (11) | 6 | 0 | 2 (A4 16-52, A46 15-21) | 3 (13-30, 14-34, 15-12 : V2 / QUELLEN) |
| LANGUE (6) | 6 | 0 | 0 | 0 |
| MANQUE (192) | 16 | 2 (18.6b ; 12-31) | 15 | 161 |

La ligne 12-31 (MANQUE qui contient l'ERREUR AUDIT-12 n° 4 « zyklus porteur + Projekte ») est comptée fermée par I99 (correctif posé, branchement ouvert, BESOIN COMPTE 1 n° 1).
Lecture : **aucune ERREUR ni LANGUE ne reste ouverte sans propriétaire** ; les 161 MANQUE ouverts sont surtout « moteur sans écran /
sans donnée réelle » (règle en place, appelant ou lecteur absent), dont la majorité en zones du compte 1 (`v2/anschluss`, DOSSIER, TERRAIN).

## Ajouté par I99 (2 corrections, clés AUS, AUS = octet)

| # | Ligne | Commit | Clé (fiche) | Banc | AUS = octet |
|---|---|---|---|---|---|
| 1 | 12-31 (AUDIT-12 n° 4, ERREUR) : `zyklus.js` déduisait la marque pour `reagieren[0]` (= chefin) et n'excluait pas Projekte | `c8b7ee5907` | `fix:v2_zyklus_traeger_1219` (`docs/schalter/fix-v2-zyklus-traeger-1219.md`) | `propagation/__tests__/zyklus-traeger-1219.test.js` rouge 4/6 → vert 6/6 ; `zyklus-1219` 10/10 | banc ① (sortie identique pour 5 formes d'AUS) ; `zyklus.js` sans importeur dans l'app |
| 2 | 18.6b (MANQUE) : `bilanzKontext` sans écran | `c1d6a5502d` | `fix:v2_nutzen_bilanz_1219` (`docs/schalter/fix-v2-nutzen-bilanz-1219.md`) | `ansicht/nutzen/__tests__/nutzen-bilanz-1219.test.jsx` rouge 3/4 → vert 4/4 ; `ecran-nutzen-1219` 14/14, `c2-maquette-nutzen` 10/10, `rechte-c2-ecrans-1219` 15/15 | banc ① : sha256 du rendu = celui de `f07082ce10` (`29cb74a3…0984`), carte explicite et carte lue |

Tous les bancs : chaque fichier seul, `--maxWorkers=1`, TZ=UTC et TZ=Europe/Berlin, grep `failed|skipped|:: *$` vide.
Fichiers générés : `fichenIndex.json` (scripts/zwilling-fichen-index.mjs) et `schalterManifest.json` (scripts/messung-schalter-manifest.mjs).
`scripts/c2-fichen/pruefen.mjs` : les deux fiches sans défaut. Aucun lookbehind, aucun `<select>`, aucun px. Aucune migration.
Épingles : 0 ligne (App.jsx, AssistentFrage.jsx, ZwillingModulBand.jsx, MeinZwilling.jsx, LeitstandPremium.jsx, planZwilling.js,
NetzCockpit.jsx, KraftstoffLeitstand.jsx non touchés).

**Build factice** (toutes les VITE_SUPABASE_* = https://faux.supabase.co) : EXIT 0, 162 assets, seul hôte `faux.supabase.co`.

**Rouge préexistant, à part** : `src/modules/v2/__tests__/keine-paie.test.js` 2 rouges / 419, **identiques sur `f07082ce10`** (arbre
jetable) : `ansicht/zweiter/zweiterStand.js` (→ I100) **et `src/modules/v2/audit104/HeuteZuerst.jsx`** (garde A61 .jsx,
monté par E-1/E-2 f172f69a52) — ce second rouge n'est couvert par aucun lot nommé : à signaler à COORD.

## Reste ouvert, par ordre de gravité (candidats)

**Code du compte 2 hors zones interdites (prochain lot c2 possible)** :
- 13-09 `audit13.js zeitSchnitt` et 13-32 `fehlerJeHorizont` sans appelant → monter dans `ansicht/zeit/V2ZeitBand.jsx` sous clé AUS.
- 12-16 `geldAuftrag.js` : lire l'encaissement (source à décider par COORD) ; `serverId` pour les factures.
- 17.4e saisie des validations par rôle : la migration 506100 a été annulée → décision COORD avant tout code.

**BESOIN COMPTE 1** (zones interdites ou code du compte 1 ; aucun patch nouveau ici, les demandes existent déjà mot pour mot) :
1. `v2/anschluss/signale.js` : appeler `audit12.js` (`ereignisseRejeu` avant `dossiersBilden`, `signaleNachAudit12`, `abschlussStand`)
   — AUDIT-12 § 4 n° 1 (lignes 12-02, 12-24, 12-X2) ; et passer `markenAusSpuren(marken, dossiers, spuren, { karte, signale })`
   (fiches `concept-v2-signal-zyklus-1219.md` et `fix-v2-zyklus-traeger-1219.md`) (12-31).
2. `v2/anschluss/QuellenBand.jsx` : afficher le service responsable de `zeit/voreinstellung.js` (13-44).
3. DOSSIER : monter `ausfuehrung/konfliktAlternative.js` et `dossier/variantenVerlauf.js` depuis l'écran A2 / `entscheidung.js:101-104` (14-13, 14-18).
4. TERRAIN : L3 `20261218520000` (version dépassée côté serveur, A15 ②③) (12-33) ; producteurs `schicht_ende`, `lv_knapp` (AUDIT-12 § 4 n° 2).

## Tableau ligne par ligne

| Id | Classe | État sur la pose n `f07082ce10` (+ I99) | Preuve (fichier:ligne, sha, clé, banc) | Propriétaire (audit) |
|---|---|---|---|---|
| 12-02 | MANQUE | ouverte | `audit12.js:129` `abschlussStand` dans la pose n, sans appelant → BESOIN COMPTE 1 (`anschluss/`) | TERRAIN / compte 2 |
| 12-03 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (geldAuftrag.js), l'écart de la ligne reste | COORD (Projekte manuel) |
| 12-04 | ERREUR | fermée (id) · écran ouvert | A17 6aa6923afe : `propagation/geldAuftrag.js:33,95` (clé `concept:v2_auftrag_ein_fakt_1219`), banc `a17-auftrag-ein-fakt-1219` ; `geldAuftrag.js` toujours sans importeur (12-16) | compte 2 / COORD |
| 12-05 | ERREUR | fermée (porteur) · GF → I94 | A13 82b9389adb : `propagation/audit1219.js:47` `traegerFuer`, `benachrichtigung.js:58` (clé `fix:v2_eskalation_katalog_1219`), banc `audit-1219.test.js` ; escalade GF = I94 (exclu) ; geste « Restfolge annehmen » ouvert (TERRAIN) | compte 2 (audit12) / TERRAIN |
| 12-06 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD / compte 2 |
| 12-07 | MANQUE | fermée (domaine) · producteurs ouverts | A22 82b9389adb : `anschluss/signale.js:19` `andereVerdikte` (clé `fix:v2_signal_domaenen_1219`), banc `audit-1219.test.js` | TERRAIN / RACCORD |
| 12-08 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | TERRAIN |
| 12-09 | MANQUE | fermée (domaine) · producteurs ouverts | A22 (idem 12-07) | TERRAIN |
| 12-10 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | TERRAIN / COORD (prix Chefin) |
| 12-11 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| 12-12 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 12-13 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | TERRAIN |
| 12-14 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| 12-15 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | B / COORD |
| 12-16 | MANQUE | ouverte | `geldAuftrag.js` sans importeur ; encaissement non lu (AUDIT-12 § 4 n° 5) — source de données à décider (COORD) | compte 2 / RACCORD |
| 12-17 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| 12-18 | ERREUR | fermée (porteur) · GF → I94 | A13 82b9389adb (idem 12-05) ; GF sofort `arbeitsunfall` = I94 `9430a45e28` (exclu) | compte 2 (audit12) |
| 12-19 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | B / TERRAIN |
| 12-20 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | TERRAIN / MZ |
| 12-22 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | TERRAIN |
| 12-24 | MANQUE | fermée (ETAT-CIBLE) · rejeu ouvert | A37 2fd7bb83ec/1e0c4e75f3 (ETAT-CIBLE) ; `audit12.js:98` `ereignisseRejeu` sans appelant → BESOIN COMPTE 1 | compte 2 / COORD |
| 12-25 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 12-27 | ERREUR | fermée | A18 82b9389adb : `benachrichtigung.js:69` `wasText` (clé `fix:v2_signal_was_text_1219`), banc `audit-1219.test.js` ③ | compte 2 / RACCORD |
| 12-28 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (SignalMarken.jsx,signale.js), l'écart de la ligne reste | RACCORD / DOSSIER |
| 12-29 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (benachrichtigung.js), l'écart de la ligne reste | RACCORD |
| 12-30 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | TERRAIN |
| 12-31 | MANQUE | moi (I99) (porteur, Projekte) · importeur ouvert | c8b7ee5907 : `propagation/zyklus.js` `markenAusSpuren(…, { karte, signale })` (clé `fix:v2_zyklus_traeger_1219`), banc `zyklus-traeger-1219` rouge 4/6 → vert 6/6 ; branchement = BESOIN COMPTE 1 (`anschluss/`) | RACCORD / compte 2 |
| 12-32 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (SignalMarken.jsx), l'écart de la ligne reste | TERRAIN / RACCORD |
| 12-33 | ERREUR | fermée côté client · serveur ouvert | A15 ① b77d58951f `quellen/bestaetigungVersion.js` (clé `fix:bestaetigung_version_1219`), banc `bestaetigung-version-a15-1219` ; L3 `20261218520000` l. 19-20 inchangé (zone interdite) → A15 ②③ TERRAIN | TERRAIN |
| 12-X1 | OUBLI | fermée (bus) | `allumage-pose-n.md` (reprise/plan-1217) cite désormais les 8 clés (ex. l. 73 `v2_signal_zyklus_1219`, l. 79 `zwilling:chat_ereignis_1219`) — A19/I93 | COORD |
| 12-X2 | OUBLI | fermée (livraison) · branchement ouvert | fusion 71 b5c1091a6d (2dec4196a6) dans la pose n ; `audit12.js` sans importeur → BESOIN COMPTE 1 (`anschluss/signale.js`), allumage l. 97 | COORD / compte 2 |
| 13-01 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 13-03 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 13-04 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 13-05 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 / P |
| 13-07 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (genau.js), l'écart de la ligne reste | RACCORD |
| 13-08 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 |
| 13-09 | MANQUE | ouverte | `audit13.js` `zeitSchnitt` toujours sans appelant (candidat c2 : `ansicht/zeit/V2ZeitBand.jsx`) | RACCORD / PLANSPIEL |
| 13-11 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (speicher.js), l'écart de la ligne reste | DOSSIER |
| 13-12 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (genau.js), l'écart de la ligne reste | QUELLEN / B |
| 13-13 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (zeit.test.js), l'écart de la ligne reste | RACCORD |
| 13-17 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | TERRAIN |
| 13-19 | MANQUE | fermée (bornage) | A16 fd2eaef39e (même chemin que 13-21), banc `a16-a20-quellen-1219` ⑤ | RACCORD |
| 13-21 | ERREUR | fermée | A16 fd2eaef39e : `zeit/schlussFolge.js` + `zeit/lage.js` via `audit13#schluesseNachQuellen` (clé `fix:schluss_veraltet_1219`), banc `a16-a20-quellen-1219` | RACCORD / COORD (durées) |
| 13-22 | OUBLI | fermée | A20/A42 fd2eaef39e + 40ade67b36 : `zeit/widerspruch.js`, `quellen/widerspruchLage.js`, `quellen/WiderspruchBand.jsx` dans `V2LageVoll.jsx` (clé `fix:quellen_widerspruch_1219`), bancs `widerspruch-lage-a42-1219` (+ chromium) | RACCORD |
| 13-24 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (modell.js), l'écart de la ligne reste | TERRAIN / RECETTE |
| 13-25 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (ausfuehren.js), l'écart de la ligne reste | TERRAIN / B |
| 13-26 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 13-27 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | B / RACCORD |
| 13-28 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (V2ZeitBand.jsx), l'écart de la ligne reste | RACCORD |
| 13-29 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 13-30 | OUBLI | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 |
| 13-32 | MANQUE | ouverte | `audit13.js` `fehlerJeHorizont` toujours sans appelant (candidat c2 : `ansicht/zeit/V2ZeitBand.jsx`) | RACCORD |
| 13-35 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (genau.js), l'écart de la ligne reste | RACCORD |
| 13-37 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | B |
| 13-38 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 13-40 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 13-41 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 13-42 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 13-43 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 13-44 | MANQUE | ouverte | `zeit/voreinstellung.js` est dans la pose n mais sans importeur ; montage dans `anschluss/QuellenBand.jsx` = zone interdite → BESOIN COMPTE 1 | RACCORD / compte 2 |
| 13-L1 | LANGUE | fermée | 739bc6a81e : `ansicht/zeit/V2ZeitBand.jsx:95` « (Berliner Zeit) », banc `ecran-zeit-1219.test.jsx:33,129` | compte 2 / COORD |
| 13-X1 | OUBLI | fermée (bus) | `allumage-pose-n.md` cite `v2_zeit_audit13_1219`, `v2_zeit_genau_1219`, `v2_ecran_zeit_1219` (A19/I93) | COORD |
| 14-01 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (speicher.js), l'écart de la ligne reste | DOSSIER |
| 14-05 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER / COORD (prix) |
| 14-06 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| 14-07 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (speicher.js), l'écart de la ligne reste | DOSSIER / B |
| 14-08 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| 14-09 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (V2Ausfuehrung.jsx), l'écart de la ligne reste | DOSSIER |
| 14-10 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | B |
| 14-11 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| 14-13 | MANQUE | ouverte | `dossier/variantenVerlauf.js` (c2) sans chemin d'appel réel (`konfliktAlternative.js`, `rahmenZeilen.js` sans appelant) ; `dossier/entscheidung.js:101-104` (DOSSIER) → BESOIN COMPTE 1 | compte 2 / DOSSIER |
| 14-15 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (speicher.js), l'écart de la ligne reste | DOSSIER |
| 14-17 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| 14-18 | MANQUE | ouverte | `ausfuehrung/konfliktAlternative.js` (c2) sans appelant ; à monter par DOSSIER dans l'écran A2 → BESOIN COMPTE 1 | DOSSIER / compte 2 |
| 14-19 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (ausfuehren.js,speicher.js), l'écart de la ligne reste | DOSSIER / B |
| 14-21 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (V2Ausfuehrung.jsx), l'écart de la ligne reste | DOSSIER |
| 14-22 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER / COORD |
| 14-24 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| 14-26 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER / B |
| 14-28 | MANQUE | prise ailleurs | A23 (SELBST, donné 00:56) : `selbst.js:44-45` chiffres en dur | SELBST / compte 2 |
| 14-29 | MANQUE | fermée (allumage) | `allumage-pose-n.md` cite `v2_niveau4_1219` ; écran `V2Nutzen.jsx` déjà monté | compte 2 / COORD |
| 14-30 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | SELBST |
| 14-32 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | SELBST (BESOIN compte 1) |
| 14-33 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | TERRAIN |
| 14-34 | OUBLI | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 |
| 14-35 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | B |
| 14-36 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | TERRAIN / compte 2 |
| 14-37 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | SELBST |
| 14-40 | ERREUR | fermée | A14 b6ba18d476 : `autonomie/zulaessigkeit.js:44-46,84-90` (clé `concept:v2_projekte_deckel_1219`), banc `a14-a21-projekte-stufe-1219` | SELBST / B |
| 14-45 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | B |
| 14-46 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | B |
| 14-47 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (ausfuehren.js,zulaessigkeit.js), l'écart de la ligne reste | B |
| 14-48 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (ausfuehren.js), l'écart de la ligne reste | B |
| 14-50 | ERREUR | fermée | A14 : `zulaessigkeit.js:90` le texte affiche « Projekte: höchstens Stufe 2 … » ; banc `a14-a21-projekte-stufe-1219` | SELBST |
| 14-52 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (ausfuehren.js,zulaessigkeit.js), l'écart de la ligne reste | B / DOSSIER |
| 14-54 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | SELBST |
| 14-56 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | B / DOSSIER |
| 14-57 | MANQUE | prise ailleurs | A57 (RECETTE) ; texte du chemin mort `kraftstoff/geldAutopilot1214.js:50` inchangé (jamais affiché : `lexoffice_nie_automatisch`) | compte 2 / B |
| 14-59 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | SELBST |
| 14-60 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | TERRAIN |
| 14-61 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | TERRAIN |
| 14-62 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | SELBST |
| 14-63 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | SELBST |
| 14-64 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | SELBST |
| 14-65 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (SelbstFaelle.jsx), l'écart de la ligne reste | SELBST |
| 14-67 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD / COORD |
| 14-68 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (tore.js), l'écart de la ligne reste | DOSSIER |
| 14-L1 | LANGUE | fermée | A24 739bc6a81e : `ausfuehrung/ausfuehren.js` « Schnittstelle » (clé `fix:v2_sprache_1219`), banc `sprache-1219.test.js` | compte 2 / RACCORD |
| 14-L2 | LANGUE | fermée | A24 : `ausfuehrung/tore.js:104,129` « Schritt », banc `sprache-1219.test.js` | compte 2 / RACCORD |
| 14-L3 | LANGUE | fermée | A24 : `zulaessigkeit.js` `PUNKT_TEXT` « Schritt », banc `sprache-1219.test.js` | compte 2 / SELBST |
| 14-X1 | OUBLI | fermée | A2 0bc4298ac0 : `ansicht/entscheidung/EntscheidungAnlegen.jsx` (dossierSpeichern / vorpruefen / entscheiden), bancs `entscheidung-anlegen-a2` (+ chromium) | DOSSIER |
| 14-X2 | OUBLI | fermée (bus) | `allumage-pose-n.md` cite les 8 clés (A12/A19/I93) | COORD |
| 15-01 | MANQUE | prise ailleurs | A8 (V2, file) | V2 + DOSSIER |
| 15-05 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 |
| 15-06 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 |
| 15-09 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 |
| 15-10 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 / SELBST |
| 15-12 | OUBLI | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 + QUELLEN |
| 15-13 | MANQUE | prise ailleurs | A8 (V2, file) | V2 |
| 15-16 | MANQUE | ouverte | `gedaechtnis/voreinstellung.js` sans importeur ; aucune table de leçons (V2) | V2 + compte 2 |
| 15-17 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 + TERRAIN (transport) |
| 15-18 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 / SELBST |
| 15-20 | MANQUE | prise ailleurs | A7 (RACCORD, file) | RACCORD |
| 15-21 | OUBLI | prise ailleurs | A46 décision COORD : « Preis: nicht gelesen » (C, texte) | RACCORD + décision Chefin |
| 15-22 | MANQUE | prise ailleurs | A7 (RACCORD, file) | RACCORD + DOSSIER |
| 15-23 | MANQUE | prise ailleurs | A5 (RACCORD, file) | RACCORD |
| 15-24 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 15-26 | ERREUR | prise ailleurs | A11 (RACCORD, file) — `anschluss/` zone interdite | RACCORD |
| 15-28 | MANQUE | ouverte | `kontextBehalten` : épingle (AssistentFrage.jsx) — décision COORD | COORD (épingle) |
| 15-29 | MANQUE | prise ailleurs | A6 (RACCORD, file) | RACCORD |
| 15-30 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 15-32 | MANQUE | prise ailleurs | A6 (RACCORD, file) | RACCORD |
| 16-03 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | TERRAIN (L1) |
| 16-06 | MANQUE | fermée | A2 0bc4298ac0 (idem 14-X1) | DOSSIER + RACCORD |
| 16-07 | MANQUE | prise ailleurs | A8 (V2, file) | DOSSIER + V2 |
| 16-09 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 + QUELLEN |
| 16-11 | MANQUE | prise ailleurs | A9 (V2, file) | V2 + TERRAIN |
| 16-14 | MANQUE | fermée | A2 0bc4298ac0 (idem 14-X1) | DOSSIER + RACCORD |
| 16-15 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER + QUELLEN |
| 16-17 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (lage.js), l'écart de la ligne reste | V2 |
| 16-23 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 |
| 16-27 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 (PERF) |
| 16-28 | MANQUE | prise ailleurs | A47 décision COORD (périmètre = toute l'entreprise, filtre proposé) → V2 | QUELLEN + décision |
| 16-29 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | QUELLEN |
| 16-30 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (sicht.js,sicht.js), l'écart de la ligne reste | QUELLEN |
| 16-31 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (tore.js,sicht.js), l'écart de la ligne reste | DOSSIER + QUELLEN |
| 16-32 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (zulaessigkeit.js), l'écart de la ligne reste | QUELLEN |
| 16-33 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (geldAuftrag.js,sicht.js), l'écart de la ligne reste | QUELLEN |
| 16-34 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | QUELLEN |
| 16-38 | ERREUR | fermée | A3 81487c2748 : banc `rueckweg-16-6-dossier-pglite` sur le chemin réel (R6 + Vernetzung) | DOSSIER + compte 2 |
| 16-39 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 |
| 16-40 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 |
| 16-41 | MANQUE | prise ailleurs | A9 (V2, file) | V2 + TERRAIN |
| 16-42 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (lage.js), l'écart de la ligne reste | V2 |
| 16-43 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 |
| 16-44 | MANQUE | fermée | A2 0bc4298ac0 (idem 14-X1) | DOSSIER + MZ |
| 16-48 | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (speicher.js), l'écart de la ligne reste | V2 + DOSSIER |
| 16-49 | ERREUR | prise ailleurs | A10 (V2, file) — `zeit/vertraege.js:120` `neuBewerten` toujours présent | V2 |
| 16-50 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD, DOSSIER, TERRAIN, ROUGES |
| 16-52 | OUBLI | prise ailleurs | A4 (TERRAIN, file) | TERRAIN + DOSSIER |
| 17.1c | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | QUELLEN |
| 17.1g | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RECETTE |
| 17.1j | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 17.1l | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 / MZ |
| 17.1m | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (ecrans-172-1217.test.jsx), l'écart de la ligne reste | RACCORD |
| 17.1q | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (speicher.js), l'écart de la ligne reste | DOSSIER |
| 17.1r | MANQUE | fermée (écran) · keine-paie → I100 | A32 be1e8b1155 : `ansicht/zweiter/V2Zweiter.jsx` monté par `V2Ausfuehrung.jsx`, bancs `a32-zweiter-1219` ; `zweiterStand.js` rouge keine-paie = I100 (exclu) | DOSSIER / B |
| 17.1t | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (V2Ausfuehrung.jsx,tore.js), l'écart de la ligne reste | DOSSIER |
| 17.1v | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| 17.1w | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| 17.2c | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| 17.2f | MANQUE | fermée | fusion 56 da0351a8bd : `ansicht/tranchevgl/stil.js` (390 px) | QUELLEN |
| 17.2i | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD / Chef |
| 17.3b | MANQUE | fermée | A31 490baa21b3 : `ansicht/pilot/pilotDaten.js` (vergleichEcht branché), banc `a31-pilot-daten-1219` | compte 2 (C2-VERGLEICH) |
| 17.3d | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| 17.3f | ERREUR | fermée | A26 d08329d8d9 : `pilot/population.js:63` « Unbekanntes Profil », banc `a26-population-unbekannt-1219` | compte 2 (C2-POPULATION) |
| 17.3g | MANQUE | fermée (compteurs) | A31 490baa21b3 (idem 17.3b) | compte 2 / B |
| 17.4a | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (plan.js), l'écart de la ligne reste | COORD / Chef |
| 17.4c | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | COORD |
| 17.4d | ERREUR | fermée | A27 1fcba352ae : `pilot/plan.js` `abweichungAnlegen` exige le rejeu, banc `a27-abweichung-rejeu-1219` | compte 2 (C2-PILOT) |
| 17.4e | MANQUE | ouverte | saisie / stockage des validations : migration 506100 annulée ; à décider (COORD) | compte 2 / COORD |
| 17.4f | MANQUE | fermée (données) | A31 490baa21b3 (idem 17.3b) | compte 2 |
| 18.0b | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RECETTE |
| R05 | LANGUE | fermée | idem 13-L1 | compte 2 (C2-RECETTE-AN) |
| R07 | MANQUE | prise ailleurs | A46 (prix) + allumage `v2_audit_18_20_1219` exclu (allumage-pose-n.md l. 24) | compte 2 (C2-AUDIT-18-20) / RECETTE |
| R20 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| R25 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RECETTE / compte 1 |
| R30 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RECETTE / RACCORD |
| R31 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD |
| R33 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RECETTE |
| R34 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | QUELLEN / DOSSIER |
| R35 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RECETTE / compte 1 |
| R36 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 |
| R55 | LANGUE | fermée | fusion 56 da0351a8bd : `ansicht/lagekopf/modell.js:32-33` « nicht gemessen / nicht gelesen » | DOSSIER |
| R59 | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RECETTE |
| 18.5b | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RECETTE / COORD |
| 18.5c | MANQUE | prise ailleurs | A33 (RECETTE, file) | RECETTE |
| 18.5d | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RECETTE |
| 18.6a | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | COORD / Chef |
| 18.6b | MANQUE | moi (I99) | c1d6a5502d : `ansicht/nutzen/V2Nutzen.jsx` `BilanzKarte` (clé `fix:v2_nutzen_bilanz_1219`), banc `nutzen-bilanz-1219` rouge 3/4 → vert 4/4 | compte 2 (C2-AUDIT-18-20) |
| 18.6c | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | compte 2 (C2-NUTZEN) |
| 18.6d | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | compte 2 / RECETTE |
| 19.1a | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | COORD / Chef |
| 19.1b | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| 19.1c | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (modell.js), l'écart de la ligne reste | RACCORD / Chef |
| 19.1d | ERREUR | fermée (tranché) | A29 : décision R-A (indivisible par défaut) — renvoi dans le concept §19.1 (8b1e88e901) | DOSSIER / Chef |
| 19.1e | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| 19.1h | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | Chef |
| 19.1i | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | QUELLEN / propriétaires |
| 19.1l | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (glossar.js), l'écart de la ligne reste | COORD / MZ / TERRAIN |
| 19.2a | MANQUE | fermée | A30 9855818ce0 : `ansicht/glossar/V2Glossar.jsx` affiché sous « Experte » de la Lage (clé `concept:v2_glossar_1219`) | DOSSIER |
| 19.2b | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| 19.2c | ERREUR | fermée | A30 9855818ce0 : glossaire Projektierung, banc `glossar-a30` | DOSSIER |
| 19.2d | ERREUR | fermée | G2 déjà dans la pose n : `modell/lv.js#pruefeLvPosition` | DOSSIER |
| 19.2e | ERREUR | fermée | A30 9855818ce0 : glossaire Netz (`Vernetzung#stufeFuer`, de2f44248a), banc `glossar-a30` | DOSSIER |
| 19.2f | ERREUR | fermée | G2 déjà dans la pose n : `dossier/entscheidung.js#uebergang` | DOSSIER |
| 19.2g | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | DOSSIER |
| 19.2h | ERREUR | fermée | G2 déjà dans la pose n : `resilienz/fragilitaet.js#entfernen` | DOSSIER |
| 19.3a | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | V2 / COORD |
| 19.3c | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RACCORD / DOSSIER |
| 19.3d | MANQUE | ouverte | fichier(s) retouché(s) par d'autres correctifs (V2Ausfuehrung.jsx), l'écart de la ligne reste | DOSSIER |
| 20.7b | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | COORD |
| 20.7c | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | compte 2 / COORD |
| 20.7e | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RECETTE / compte 1 |
| 20.7f | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | COORD / SELBST |
| 20.7g | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | RECETTE |
| 20.7h | MANQUE | ouverte | inchangée : aucun fichier cité modifié depuis `2dabda9b7e` | COORD / Chef |
