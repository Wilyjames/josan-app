# VERNETZUNG — spécification en lots codables (B4, 17.12.2026)

Base : le catalogue unique `KATALOG.json` (B3 : 700 Abläufe) et les dissections D1–D5 + D-LOHN.
La répartition élément par élément est **générée** par `vernetzung-bauen.mjs` :
- `VERNETZUNG-ZUORDNUNG.json` : chaque Regler ohne Wirkung, chaque Schutz, chaque trou et chaque ancien Ablauf, avec son motif et son lot ;
- `VERNETZUNG-LOSE.md` : la table chiffrée des 58 lots (dont 5 lots « Nachtrag D1 22.12.2026 » : D1 réassemblé, découpage posé gelé dans `VERNETZUNG-LOTS-GEPINNT-1222.json`).

Banc : `tests/ablaeufe-1216/vernetzung-banc.test.mjs`.

## Chiffres

| | Nombre |
|---|---:|
| Regler ohne Wirkung à brancher | 2 251 |
| … relevés par les dissections (D4 1 558 · D5 84 · D2 43 · LOHN 27) | 1 712 |
| … implicites (pas de D1 et D3, sans champs d'autonomie) | 539 |
| Schutz à transformer en Regler (D2 137 · D5 122 · LOHN 69 · D4 60) | 388 |
| … plafonds de niveau, défaut = valeur d'aujourd'hui (0 : 101 · 1 : 84 · 2 : 14 · 3 : 39 · 4 : 8 · 5 : 1) | 247 |
| … limites techniques (rétention, taille, délai), affichées comme Regler « Grenze » | 141 |
| Trous (768 trous du catalogue + 21 événements sans ligne qui les détecte) | 789 |
| … E1 : le signal de fin devient un événement | 356 |
| … E2 : tic serveur | 125 |
| … E3 : cloche ou signal manquant | 157 |
| … E4 : fin de chaîne à confirmer | 151 |
| Anciens Abläufe à effacer complètement | 14 |
| Lots | 58 |

## Règles communes à tous les lots

- **Chaque lot est sous une clé AUS** (colonne « Schlüssel »), et en plus sous la clé maîtresse `concept:vernetzung_1217`.
  - Clé absente ou différente de « an » : le chemin d'aujourd'hui est suivi. On ne compare pas les octets du bundle (le code nouveau y est présent, mais endormi). On compare ce que l'app **affiche et écrit**. Le banc de chaque lot le prouve par instantané : avec AUS, sortie et écritures identiques à l'octet.
  - Chaque clé a sa fiche `docs/schalter/<clé>.md`.
- App.jsx et AssistentFrage.jsx : aucune ligne ajoutée. Les branchements passent par `src/lib/vernetzung/` et par les modules.
- Texte de l'app en allemand. Ni `<select>` ni px (sauf 1px). Écrire « Std. » et « nicht gemessen ».
- Migrations seulement **écrites** (`supabase/migrations/…` et leur inverse `supabase/rollback/…_inverse.sql`). La coordination les applique.
- Fichiers générés seulement par script (`*.gen.js` depuis `KATALOG.json` et `VERNETZUNG-ZUORDNUNG.json`).
- Bancs en `TZ=UTC` et en `TZ=Europe/Berlin`. Build ≤ 140 assets.
- **Paie** : aucun calcul ne change. Seul V11 touche la paie, et seulement pour brancher des déclencheurs.

## ① Un seul point de lecture du niveau (V1, V2)

Aujourd'hui, le niveau vit à quatre endroits qui ne se parlent pas :

| Endroit | Échelle | Réglage | Lecture |
|---|---|---|---|
| Katalogzeile | 1–5 | `zwilling_autonomie_setzen` (`20261214120200_autopilot_autonomie.sql:139`) | `zwilling_autonomie_stufe` / `zwilling_autonomie_darf` |
| Autopilot-Domäne | 1–5 | `zwilling_selbststaendigkeit_setzen` (`…120200:32`) | `autopilot_stufen_lesen` → `src/lib/autopilot/autopilot.js:42-60`, lu une seule fois au démarrage |
| Netz-Steuerung | 0–3 | `netz_steuerung_anwenden` | `src/modules/tagesbericht/netzSteuerung.js:22`, plafonds `stufenGrenze` (:64) |
| katalog.js | constante | `NIVEAU_MAX = 3`, `NIVEAU_SCHUTZ_MAX = 1` | `src/lib/zwilling/katalog.js:76, 360` |

### V1 — le lecteur unique

**Client** : `src/lib/vernetzung/stufe.js`, fichier pur (ni I/O, ni horloge).

`stufeFuer({ ablauf, schritt = null, ausgeloestVon = null }, quellen)` renvoie :
```
{ stufe, quelle, deckel, deckelQuelle, wirksam, ohneEinspruch, grund }
```

- **Ordre de résolution**, du plus fin au plus large. Le premier qui a une valeur gagne :
  1. pas (Netz-Steuerung de l'élément) ;
  2. Katalogzeile ;
  3. Ablauf (V4) ;
  4. chaîne héritée (V4) ;
  5. domaine (Autopilot) ;
  6. défaut (`niveauDefaut`, katalog.js).
- **Plafond** : `wirksam = min(stufe, deckel)`. Le plafond vient de V3 ; tant que V3 est AUS, ce sont les constantes d'aujourd'hui.
- **Correspondance des échelles** (décision B4) : Netz 0 « Aus » → 0. Netz 1 « Vorschlagen » → 2. Netz 2 « Automatisch mit Einspruch » → 4. Netz 3 « Automatisch » → 4 avec `ohneEinspruch: true`.
  - Le 3 du Netz n'est **pas** le 3 « nach Ja » de STUFEN (`stand.js:98`). Il n'est pas non plus un 5 : Stufe 5 reste « Lernt selbst ».
- **Ablauf → domaine** : `src/lib/vernetzung/domaenen.gen.js`, généré depuis `VERNETZUNG-ZUORDNUNG.json`. Les domaines : verw, plan, terrain, ln, projekte, res, komm, netz, geld, notation, lohn.
  - Notation : plafond 2 tant que tiennent les deux décisions de la propriétaire (Schuldfrage du 08.08, décision n° 20).

**Serveur** (migration écrite) : `public.vernetzung_stufe(p_ablauf text, p_schritt text, p_ausgeloest_von text default null) returns jsonb`.
- STABLE, SECURITY DEFINER.
- Même ordre de résolution. Il lit `zwilling_autonomie`, `netz_motor_stufen`, `zwilling_selbststaendigkeit`, puis `zwilling_schutz_regler` (V3) et `zwilling_ablauf_stufe` (V4) quand ils existent.
- Inverse écrit.

**Banc** :
- un tableau de cas, une ligne par source gagnante, avec les plafonds et la correspondance 0–3 → 0–5 ;
- avec la clé AUS, aucun appelant de l'app n'importe `stufe.js` : l'app est inchangée.

### V2 — les quatre lecteurs passent par lui (clé `vernetzung:leser_1217`)

Quand la clé est AN :
- `autopilotStufe(domaene)` rend `stufeFuer({ domaene }).wirksam` ;
- `niveauMax(schritt)` rend le plafond V3 ;
- `stufenGrenze(schutz)` rend le plafond V3, ramené à l'échelle 0–3 ;
- `zwilling_autonomie_darf` et `autopilot_darf` appellent `vernetzung_stufe`.

Dans le Regler (`zwillingRegler/etape7`), chaque ligne affiche la source de sa valeur, par exemple : « Wirksam: Stufe 3 (aus Katalogzeile), gedeckelt durch Schutz: Lohn ».

Les niveaux sont relus après chaque « Ja » ou réglage. Fin de la lecture unique au démarrage (`autopilot.js:45`).

**Banc** :
- clé AUS : la matrice d'entrées des quatre lecteurs rend exactement les valeurs d'aujourd'hui (instantané) ;
- clé AN : les quatre lecteurs rendent la même valeur que `stufeFuer` pour chaque cas.

## ② Héritage le long d'une chaîne (V4, clé `vernetzung:kette_1217`)

- Les chaînes sont les composantes connexes du graphe `weiter` du catalogue. Elles sont générées dans `src/lib/vernetzung/ketten.gen.js` : Ablauf → chaîne, prédécesseurs.
- **Règle** : un Ablauf lancé par l'événement de fin d'un autre (champ `ausgeloest_von` de l'événement, V7) prend le niveau de son déclencheur. S'il a sa propre ligne, c'est elle qui compte (`zwilling_ablauf_stufe`, `quelle = 'eigen'`).
- **Regler « Kette »** :
  - table `zwilling_ablauf_stufe(ablauf_id text primary key, stufe int check (stufe between 0 and 5), quelle text, gesetzt_von, gesetzt_am, grund)` ;
  - RPC `zwilling_kette_stufe_setzen(p_kette text, p_stufe int, p_grund text)`, réservé à la Geschäftsführung (42501), avec Verlauf ;
  - un curseur par chaîne dans le Regler, qui pose la ligne `quelle = 'kette'` de chaque membre sans toucher les lignes `eigen`.
- **Banc** : une chaîne A → B → C. Le réglage de A est hérité par B et C ; une ligne propre de B arrête l'héritage ; avec la clé AUS, aucun héritage.

## ③ Chaque Schutz devient un Regler (V3, clé `vernetzung:schutz_regler_1217`)

- **Table** `zwilling_schutz_regler(id text primary key, art text check (art in ('stufe','grenze')), standard text, wert text, quelle text, beleg text, paie boolean, gesetzt_von, gesetzt_am, grund)`.
  - Elle reçoit les **388** lignes de `VERNETZUNG-ZUORDNUNG.json` (`schutz`).
  - L'INSERT est écrit par script, avec `standard = wert = valeur d'aujourd'hui`.
  - Plafonds de niveau : paie 0 ou la valeur citée (souvent 1), garde-fou 1, autres plafonds à leur chiffre.
- **Setter** `zwilling_schutz_regler_setzen(p_id, p_wert, p_grund)` :
  - Geschäftsführung seule (42501) ; Grund obligatoire (3 à 300 caractères) ; Verlauf `zwilling_regler_verlauf` ;
  - un plafond se monte jusqu'à 5, **paie comprise**, comme la Chefin l'a souhaité ;
  - une limite « grenze » est seulement affichée (sa valeur et sa ligne). La rendre réglable demande du code par limite, hors V3.
- **Lecteurs** : `stufeFuer` (V1), `niveauMax`, `stufenGrenze` et `zwilling_autonomie_grenze`. Ce dernier remplace les constantes 1/2/3/4 de `20261214120200_autopilot_autonomie.sql:107-124`.
- **Banc PGlite** :
  - le seed rend 388 lignes, défaut = aujourd'hui ;
  - le setter est refusé hors Geschäftsführung, et refusé sans Grund ;
  - un plafond monté change `wirksam`.

## ④ Faire agir chaque Regler ohne Wirkung (V5, V6.*, V12)

**V5 — les exécuteurs communs** (clé `vernetzung:ausfuehrer_1217`), fichier `src/lib/vernetzung/ausfuehren.js`.

`stufeHandeln({ ablauf, schritt, geste, entwurf, ausfuehren, rueckgaengig }, quellen)` agit selon `wirksam` :

| Niveau | Effet | Code |
|---:|---|---|
| 0 | rien | — |
| 1 | signal (la cloche ou la ligne existante) | P1 |
| 2 | proposition dans Mein Zwilling (brouillon chiffré, modèle `zwillingEntwurf.js:35-57`) | P2 |
| 3 | proposition + « Ja » ; `ausfuehren` seulement après le Ja (modèle `Stufe3VorschlagKarte`) | P3 |
| 4 | ordre au serveur, exécuté après le délai d'Einspruch, avec Rückgängig (modèle `bandHandeln.js:132` → `bandHandlungLn.js:60`) | P4 |
| 5 | V12 seulement | P5 |

- **Serveur** (migration écrite) :
  - table `zwilling_auftraege(id, ablauf, schritt, geste, entwurf jsonb, stufe, einspruch_bis, status, ausgefuehrt_am, rueckgaengig_am)` ;
  - RPC `zwilling_auftrag_einspruch` et `zwilling_auftrag_rueckgaengig` ;
  - tic `vernetzung_tick()` par pg_cron toutes les 15 min, écrit et non appliqué.
- **Registre des gestes exécutables** : `src/lib/vernetzung/gesten.js`. Un geste sans `ausfuehren` enregistré est plafonné à 2. Le Regler l'affiche : « Kein Ausführer: höchstens Stufe 2 (Vorschlag) ». Le « Regler ohne Wirkung » devient ainsi une limite dite, et non plus silencieuse.
- **Banc** : pour un geste témoin, la clé AUS ne change rien. Aux niveaux 1 à 4 : signal seul ; brouillon sans écriture métier ; écriture après Ja, et aucune avant ; écriture après le délai, sauf Einspruch, et Rückgängig la défait.

**V6.<domaine>.<n> — le branchement** (une clé par domaine).

Pour chaque élément du lot (`regler_ohne_wirkung[].lot`) :
1. enregistrer le geste dans `gesten.js`, avec son `entwurf` et son `ausfuehren`. `ausfuehren` appelle **la fonction de dépôt déjà citée par la dissection** : aucune logique métier nouvelle ;
2. appeler `stufeHandeln` au point où l'événement est déjà reconnu (champ `brancher` ou `anschluss_de` de l'élément) ;
3. banc par Ablauf : clé AUS identique ; niveaux 1–4 avec leur effet.

Les lots sont découpés à 25 Abläufe au plus. Le domaine `res` (D3) et le domaine `plan` (D1) n'ont que des éléments implicites : chaque pas suit la règle commune.

**V12 — Stufe 5** (clé `vernetzung:stufe5_1217`) :
- seulement les lignes à seuil (`zwilling_stufe5`, `20261213775000_zwilling_stufe5.sql:295`) : le seuil apprend des corrections mesurées du Verlauf ;
- les 373 autres éléments P5 restent « Noch nicht verfügbar » (`stand.js:100`), refus 0A000 ;
- c'est dit dans le Regler, jamais simulé.

## ⑤ Pour chaque trou, l'événement qui lance la suite (V7, V8.*)

**V7 — l'événement de fin devient un départ** (clé `vernetzung:ereignis_1217`) :
- RPC `zwilling_ereignis_melden(p_art text, p_ref text, p_ablauf text, p_ausgeloest_von text)` et son pendant client `ereignisMelden` ;
- registre `src/lib/vernetzung/ereignisse.gen.js`, généré depuis `KATALOG.json` : pour chaque Ablauf, les signaux de fin de ses prédécesseurs qui le lancent ;
- le moteur du Netz lance le Vorgang suivant selon `stufeFuer` : ≥ 4 démarre seul, 3 demande, ≤ 2 propose ;
- s'appuie sur l'existant : `D5.zwillingRegler.ereignisStartAnzeige`.
- **Banc** : le signal de fin de A est émis ; aux niveaux 2, 3 et 4, B est proposé, demandé ou démarré ; avec la clé AUS, rien ne part.

**V8.<domaine>.<n>** (une clé par domaine), par type de trou :
- **E1** (356) : inscrire dans le registre de V7 le signal de fin de A comme événement de B. Ce sont des données, sans code métier.
- **E2** (125) : un tic serveur versionné (pg_cron, migration écrite), avec la cloche envoyée par le serveur. Il couvre :
  - « Frist überfällig » ;
  - les cloches qui ne partent qu'avec un navigateur ouvert (Projektierung, Besetzung) ;
  - le tic du moteur du Netz, aujourd'hui sans cron versionné ;
  - les 21 événements reconnus seulement à la lecture d'un écran.
- **E3** (157) : ajouter la cloche manquante avec l'aide existante (texte allemand). Exemples : porteur d'une nouvelle Frist ; réponse du client à un Nachtrag.
- **E4** (146) : confirmer la fin de chaîne. L'état final est noté `kettenende: true` dans le registre, sans code. Si une suite existe, l'élément devient un E1.
- **Banc par lot** : chaque trou du lot a son événement ; avec la clé AUS, rien ne part.

## ⑥ Un banc par niveau qui prouve l'effet réel (V9)

- Pour un Ablauf témoin par domaine, le même événement est rejoué aux niveaux 0 à 5. Les parties serveur tournent sous PGlite, comme les bancs existants.
- Ce qui est vérifié :

  | Niveau | Ce que le banc vérifie |
  |---:|---|
  | 1 | une cloche, aucune écriture métier |
  | 2 | un brouillon dans Mein Zwilling, aucune écriture métier |
  | 3 | l'écriture métier seulement après le Ja |
  | 4 | l'écriture après le délai d'Einspruch sans humain ; un Einspruch l'arrête ; Rückgängig la défait |
  | 5 | apprentissage sur une ligne à seuil ; refus 0A000 ailleurs |

- Ensuite : clés AUS → instantanés identiques. Exécution en UTC et en Europe/Berlin.

## ⑦ Effacer les anciens Abläufe périmés (V10, clé `vernetzung:alt_weg_1217`)

- Les 14 ids `veraltet` de `KATALOG.json` → `loeschen` :
  - auslagen, ausschreibung_angebot, altfall_klaerung, projekt_wochenstatus, strafzettel, inventur ;
  - qm_jahresbewertung, prozess_verbesserung, eingangsrechnung, jahresabschluss, rechnung_verfolgung ;
  - storno_ausgangsrechnung, ust_bwa, steuer_finanzamt.
  - Chacun avec la liste exacte des fichiers qui le portent encore (git grep).
- **Sous la clé** : les lecteurs filtrent ces ids. Sont concernés :
  - catalogues de modèles (`katalogModelle*.gen.json`, `ablaeufeV2_1216.gen.json`) ;
  - répartitions `profilVerteilungV2/V3` ;
  - ancres `zwillingRegler/anker.js` ;
  - câblage QE7/QE9 (`zwillingVerteilungNetz.js`) ;
  - propositions `drahtVorschlaege.js` ;
  - `EXTRA_ABLAEUFE` (`zwillingLernenKomplett.js:42`).
- **Migration écrite**, avec son inverse : effacement des modèles du Netz et des ancres semés par les migrations de la liste.
- **Retrait physique** du code et régénération des `.gen` : seulement après validation de la clé et accord de la Chefin. Avant cela, l'app clé AUS doit rester identique.
- **À ne pas toucher** : les mots qui ne sont pas des Abläufe (`strafzettel` dans une liste de mots « Geld », `jahresabschluss` thème de démo).
- **Banc** : clé AN → aucun des 14 ids n'est lu ; clé AUS → identique.

## Paie (V11, clé `vernetzung:lohn_ausloeser_1217`) — en dernier

- **Contenu** : 44 Regler ohne Wirkung et 103 trous de la paie. Les calculs restent intouchés.
  - On branche des **déclencheurs** au niveau ≤ 2. Exemples : Klärung geklärt → proposition « Lohn freigeben » au profil lohn ; mois fermé → Lohnkosten ; Vorschuss genehmigt → la cloche existante.
  - La Schutz paie (défaut 0 ou 1) plafonne le reste.
- **Décisions de la Chefin**, notées et non codées par B :
  - la règle AZK paie seule au niveau 4, câblée en dur (`azkMonatsentscheidRegel.js:145`). En faire un Regler (défaut 4 = aujourd'hui) touche le chemin de l'argent : accord requis avant de coder ;
  - les verrous de mois laissent passer `service_role` et les écritures sans JWT ;
  - `offeneFaelleLesen` rend une liste vide quand le magasin est illisible (`klaerung.js:186`) : la Freigabe n'est alors plus bloquée.
  - Corriger ces gardes, c'est modifier la paie : hors du mandat de B.

## Ordre de mise en œuvre (B5+)

V1 → V2 → V3 → V4 → V5 → V6.* (hors paie, domaine par domaine) → V7 → V8.* → V9 → V10 → V11 (paie) → V12.

Chaque lot : commit, push, SHA vérifié, message « B LOT n PRÊT <sha> ».

Choix notés par B4 :
- correspondance Netz 3 → 4 « ohne Einspruch » ;
- les limites techniques restent des Regler affichés ;
- l'identité AUS se mesure sur l'affichage et les écritures, pas sur le bundle ;
- un geste sans exécuteur est plafonné à 2, et c'est dit ;
- E4 confirme une fin plutôt qu'il n'invente une suite.
