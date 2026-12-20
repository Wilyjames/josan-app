# SESSION B — état lot par lot (branche `reprise/ablaeufe-katalog-1217`)

Départ : D2 3e0fdcfe03, avec D4 ea146178c4, D5bis + D-LOHN 9408934cd1, D1 9b87ac0319 et D3 915b1ab33c fusionnés sans conflit (a5242693c1).

## B1 — Finir D2

- Banc rouge levé : `tagesbericht.fristUmziehen` est rattaché comme pas de `D2.tagesbericht.fristenPflegen` par `d2-korrekturen.json` (« rattachements », appliqués par `d2-zusammenfuehren.mjs`). D2 passe de 112 à **111 Abläufe**.
- `d2-alt-zuordnung.json` : **20 anciens ids** tranchés pour D2 : 15 ersetzt, 3 veraltet, 2 ausserhalb_D2.
  - veraltet : `ausschreibung_angebot` (29 fichiers à effacer), `altfall_klaerung` (13), `projekt_wochenstatus` (13). Aucun geste métier ne les porte. Ils ne vivent plus que comme modèles du Netz : semis SQL, ancre `anker.js`, câblage QE7/QE9, étiquettes. La liste `spuren` est écrite par `d2-alt-spuren.mjs` : c'est la liste d'effacement pour B3/B4.
  - **Correction** : `fall_dossier` n'est PAS périmé. D2bis le proposait, mais le code existe hors D2 (`src/modules/smart/dossierRepository.js:112`) et D4 le tranche « ersetzt ». La liste « périmés sûrs » de l'inventaire §7 est donc fausse sur ce point.
  - ausserhalb_D2 : `fall_dossier` (D4), `wochenplan_bestaetigung` (D1).
- `d2-stufen-referenz.json` reçoit les **70 stufen_befunde**, rangés par domaine (projekte 24, netz 19, ln 15, komm 7, keiner 5). Il reçoit aussi le domaine `komm` (seul exécuteur réel du périmètre) et `netz_skalen` (deux échelles 0–3 et 1–5). Script : `d2-referenz-befunde.mjs`.
- `D2.md` est régénéré (1 926 lignes) avec la synthèse d'autonomie : chaîne de chaque Ablauf, 139 trous, Regler ohne Wirkung, Schutz, constats par domaine, table des anciens ids. Un bug d'objet rendu « [object Object] » est corrigé dans l'assemblage.
- Bancs, en UTC et en Europe/Berlin : `d2-banc` **10/10**, `d2-alt-zuordnung` **4/4**, D3.banc 9/9.
- Relevé pour B3 : 3 rouges dans `d1-dissection.test.js`, **déjà rouges sur la branche D1 seule** :
  - `koordination.leserBreiteMerken` sans champ ni droit ;
  - `ma.istKorrekturNachAbschluss` dans aucun Ablauf ;
  - le banc D1 lit `dissection/registre-lecture.json`, qui est le registre de D2 : collision de nom.

## B2 — Finir D-LOHN (`docs/ablaeufe-1216/dissection/lohn/`)

- **Fusion** : `zusammenfuehren.mjs` a tourné. Sorties : `DL.json`, `DL.md` (1 322 lignes) et `registre-lecture.json`. Lecture intégrale prouvée : 268 fichiers, 54 145 lignes.
  - 22 doublons entre lots sont fusionnés (`verkettung.json` « duplikate », raison donnée pour chacun) : on passe de 89 à **67 Abläufe**, 169 pas, 0 preuve sans ligne.
- **Ligne contre contenu, lots 01, 03, 05 et 06** : nouveau script `belege-inhalt.mjs`. Il vérifie que la ligne citée contient, à ±3 lignes, un identifiant de ce qui est prétendu.
  - 131 écarts relevés par le script, tous relus à la main : 130 justes (autre nom que le geste : sSet de la clé, RPC, ligne de droit), notés dans `korrekturen.json` « inhalt_geprueft ».
  - **1 faux corrigé** : la Schutz `lohn.keineAutoKuerzung` citait la ligne de la 7ᵉ semaine de maladie ; la règle du propriétaire « l'app ne réduit rien » est à `abwesenheitHinweise.js:26`.
- **Enchaînement** :
  - 14 liens internes prouvés (ligne qui écrit → ligne qui lit). Chaîne principale : Klärung → Freigabe → Export → Ablage ; Vorschuss/Kraftstoff/Fuhrpark → calcul du mois ; Monatsabschluss → Lohnkosten et Ausgleich ; Büro-Monat → DATEV.
  - 3 liens avec D5 : AU nachgereicht → fin de D5.abwesenheit.auFehlt ; D5.durchfuehrung.gesammeltFeststellen → recalcul du Lohn ; Prüfassistent → D5.zustand.sinneFaktenMelden.
  - 3 suites « Soll » sans code.
  - Abläufe isolés : de 83 à **40**, chacun avec son branchement proposé.
- **`vorschuss` tranché : PAS périmé.** Le lot 01 le disait « veraltet » avec la preuve `lohnAuditFix1208.js:21`. Or cette ligne est `vorschussZielMonat`, une fonction vivante qui calcule le mois de la retenue : la preuve réfute le verdict. Le code porte les trois pas du modèle :
  - décider : `lohndroits_d45…sql:85`, cloche `antraege/repository.js:655` ;
  - couper : `LohnabzuegeTab.jsx:367` ;
  - retenir : `logic.js:826`.
  - Verdict : ersetzt, par DL.lohn.vorschussEntscheiden → vorschussAbziehen → lohnmonatAbrechnen. Le modèle Netz est identique : DL.netz.vorschuss.
- `monatsabschluss_lohn` : ersetzt, par DL.lohn.monatAbschluss.
- Banc `tests/ablaeufe-1216/dlohn-banc.test.mjs` : **8/8** en UTC et en Europe/Berlin.
- Aucun fichier de `src/` ni de `supabase/` n'est modifié. La paie a seulement été lue.

## B3 — Catalogue unique (`docs/ablaeufe-1217/`)

- **Un seul fichier** : `KATALOG.json`, avec son rendu `KATALOG.md`. Il est généré par `katalog-bauen.mjs` à partir des six dissections : D1, D2 (B1), D3, D4, D5 et D-LOHN (B2).
- **728 Abläufe bruts → 700 dans le catalogue**, 1 559 pas. Après fusion : D1 171, D2 107, D3 65, D4 168, D5 123, LOHN 66.
  - **28 doublons fusionnés**, chacun motivé dans `b3-zusammenlegung.json` :
    - les 44 recouvrements entre dissections (même geste ou même ligne d'écriture) ont été relevés par script, puis tranchés à la main : 21 fusions et 18 liens « verwandt » (devenus des suites) ; les 5 autres sont des lignes partagées sans lien de processus ;
    - le banc de cohérence a trouvé 4 doublons de plus à l'intérieur de D2 ;
    - D1 portait un id en double (`D1.app.wocheKopieren`).
- **Chaque Ablauf** a son événement, ses pas (geste et profil), son signal de fin et sa suite. Quand il n'y a pas de suite, le trou est noté.
  - 324 Abläufe ont une suite, 376 n'ont qu'un trou noté, 266 sont isolés. 763 trous au total.
  - D1 et D3 n'avaient pas de champs d'événement : 311 Abläufe portent un événement ou un signal de fin « abgeleitet » (tiré du premier ou du dernier geste).
  - 14 événements D2 sans ligne qui les détecte sont marqués « trou de détection ».
  - 72 Abläufe touchent la paie.
- **Table « ancien id → nouveau ou périmé »** : les 67 anciens ids des cinq sources, tous tranchés : **53 ersetzt, 14 veraltet**, 0 ouvert.
  - 2 divergences sont résolues : `vorschuss` et `monatsabschluss_lohn` étaient « veraltet » pour D5, « ersetzt » pour D-LOHN ; tranché ersetzt.
  - La session B a tranché elle-même 22 ids, notés dans `b3-alt-urteile.json`.
- **Liste exacte des anciens Abläufe à effacer complètement** (`loeschen`), avec les fichiers qui les portent encore, recalculés par git grep : auslagen, ausschreibung_angebot, altfall_klaerung, projekt_wochenstatus, strafzettel, inventur, qm_jahresbewertung, prozess_verbesserung, eingangsrechnung, jahresabschluss, rechnung_verfolgung, storno_ausgangsrechnung, ust_bwa, steuer_finanzamt.
  - 2 listes « nicht anfassen » : `strafzettel` n'apparaît que comme mot d'une liste « Geld », `jahresabschluss` comme thème de démo.
  - `fall_dossier` n'est PAS périmé.
- **Gestes sans Ablauf** : D5 213, LOHN 16 (surtout des réglages). Ils sont gardés pour B4 ③.
- Banc `tests/ablaeufe-1216/katalog-banc.test.mjs` : **8/8** en UTC et en Europe/Berlin. Bancs de la session : 30/30.
- **D1, collision levée, et manque découvert** :
  - le registre de D1 s'écrit désormais dans `registre-lecture-d1.json` (avant, D1 et D2 écrasaient le même fichier) ;
  - le banc D1 montre alors que **la lecture de D1 n'est pas intégrale sur le code actuel** : 82 fichiers absents (11 261 lignes : abwesenheit, bestaetigung, durchfuehrung, ma-*), `App.jsx` 3050–3131 et 6746–14248 sautés, et 2 défauts de données déjà relevés en B1 ;
  - ce n'est pas un lot de B : signalé à la coordination ;
  - le catalogue reprend D1 tel qu'il a été livré.

## B4 — Spécification VERNETZUNG (`docs/ablaeufe-1217/VERNETZUNG.md`)

- **Document** `VERNETZUNG.md`. La répartition élément par élément est **générée** par `vernetzung-bauen.mjs` :
  - `VERNETZUNG-ZUORDNUNG.json` : chaque élément avec son motif et son lot ;
  - `VERNETZUNG-LOSE.md` : la table chiffrée des lots.
- **Couverture** :
  - ① un lecteur unique `stufeFuer`, avec son jumeau SQL `vernetzung_stufe`, qui remplace les 4 endroits (V1, puis V2 pour brancher les quatre lecteurs) ;
  - ② héritage le long des chaînes, plus un Regler « Kette » (V4) ;
  - ③ **388 Schutz → Regler** (V3) : 247 plafonds, avec pour défaut la valeur d'aujourd'hui (0 : 101, 1 : 84, 2 : 14, 3 : 39, 4 : 8, 5 : 1), et 141 limites techniques affichées ;
  - ④ **2 245 Regler ohne Wirkung** (1 712 relevés et 533 implicites, issus de D1/D3) : exécuteurs communs P1–P4 (V5), branchement par domaine (V6.*, 29 lots), Stufe 5 (V12, 373 éléments) ;
  - ⑤ **784 trous**, dont 21 de détection : E1 signal de fin → événement 356, E2 tic serveur 125, E3 cloche 157, E4 fin de chaîne à confirmer 146 (V7 et V8.*, 19 lots) ;
  - ⑥ bancs par niveau 1–5 (V9) ;
  - ⑦ effacement des 14 périmés (V10 : filtre sous clé et migration écrite ; retrait physique seulement après accord de la Chefin).
- **53 lots**, tous sous une clé AUS `…_1217`, avec leurs dépendances (sans cycle) et leurs chiffres.
  - Paie en dernier, dans un lot isolé : V11, 44 Regler et 103 trous, déclencheurs seulement.
  - 3 points de paie restent à la décision de la Chefin : le niveau 4 câblé en dur de la règle AZK, les verrous `service_role` et sans JWT, `offeneFaelleLesen` qui laisse passer quand le magasin est illisible.
- **Choix notés** :
  - Netz 3 → niveau 4 « ohne Einspruch » ;
  - l'identité AUS se mesure sur l'affichage et les écritures, pas sur le bundle ;
  - un geste sans exécuteur est plafonné à 2, et c'est dit dans le Regler ;
  - E4 confirme une fin de chaîne au lieu d'inventer une suite.
- Banc `tests/ablaeufe-1216/vernetzung-banc.test.mjs` : **7/7**. Session : **37/37** en UTC et en Europe/Berlin.

## B5 · V1 — Le lecteur unique du niveau (clé `concept:vernetzung_1217`, AUS)

- **Client** : `src/lib/vernetzung/stufe.js` (`stufeFuer`), fichier pur.
  - Ordre de lecture : pas → Katalogzeile → Ablauf → chaîne → domaine → défaut. Le résultat porte un plafond.
  - Netz 0–3 → 0, 2, 4, 4 (3 = 4 sans Einspruch).
  - La phrase affichée est en allemand.
  - `domaenen.gen.js` (700 Abläufe) est généré par `scripts/vernetzung/domaenen-bauen.mjs`.
- **Serveur** : migration ÉCRITE `20261217120000_vernetzung_stufe.sql`, avec son inverse. Elle ajoute 2 fonctions, sans table ni clé lue, fermées à anon et authenticated. Les 2 fonctions sont déclarées dans `manifest-abweichungen.json` (« ausstehend ») : `db-manifest vergleich` donne 0 écart.
- **Constat en route** : le serveur pose lui-même le Schutz d'une ligne Netz (`netz_motor_schutz_element`), ramène la paie à 0 et un élément protégé à 1 dès l'écriture. Le lecteur suit cette réalité.
- **Clé AUS** : aucun fichier de l'app n'importe `src/lib/vernetzung/` (prouvé par le banc), et aucune fonction serveur n'appelle `vernetzung_stufe`. L'app est donc identique.
- **Fiche** : `docs/schalter/concept-vernetzung-1217.md`.
- **Bancs** (client et PGlite, mêmes 17 cas, serveur = client = attendu) : **46/46** en UTC et en Europe/Berlin. t12 (ETAT-CIBLE) et s01 restent verts.

## B5 · V2 — Les quatre lecteurs passent par le lecteur unique (clé `vernetzung:leser_1217`, AUS)

- **Client** : `src/lib/vernetzung/leser.js`. Il est branché sous `leserAn()`, c'est-à-dire la maîtresse ET la clé du lot :
  - `autopilotStufe` (`autopilot.js`) → `domaeneStufe` = `stufeFuer({ domaene }).wirksam` ;
  - `niveauMax` (`katalog.js`) → `katalogNiveauMax` ;
  - `stufenGrenze` (`netzSteuerung.js`) → `netzGrenzeMax`, même texte.
- **Relecture** : les niveaux sont relus à chaque carte des clés et après chaque réglage (`autopilotNachReglung`, appelée par Regler etape7 et `selbst.js`). C'est la fin de la lecture unique au démarrage.
- **Regler etape7** : une marque « Wirksam: Stufe n (Quelle), gedeckelt auf g (…) » par ligne.
- **Serveur** : migration ÉCRITE `20261217120100_vernetzung_leser.sql`, avec son inverse.
  - `vernetzung_leser_an()` lit les deux clés.
  - `zwilling_autonomie_darf` et `autopilot_darf` passent par `vernetzung_stufe` quand la clé est AN. Quand elle est AUS, leur corps d'avant V2 est recopié mot pour mot.
  - `ETAT-CIBLE.json` : +2 entrées (`concept:vernetzung_1217`, `vernetzung:leser_1217`). `manifest-abweichungen.json` : +1 entrée. `db-manifest vergleich` : 0 écart.
- **Choix notés** :
  1. V3 n'est pas posé, donc les plafonds restent les constantes d'aujourd'hui, rendues par `stufe.js` (`netzDeckel`, ramené à 0–3 par `stufeZuNetz`). Le client rend les mêmes valeurs AUS et AN. V3 changera la source, pas l'appel.
  2. Dans `katalog.js`, la paie reste au garde-fou commun (1) jusqu'à V11 ; décision de paie laissée à la Chefin.
  3. Au serveur, `zwilling_autonomie_darf` sous la clé suit l'ordre unique (Katalogzeile → domaine de l'autopilote du bereich → défaut).
     - Il peut donc différer d'aujourd'hui pour une ligne **sans réglage propre** : le bereich « projekte », sans domaine d'autopilote, tombe au défaut.
     - Le banc PGlite vérifie que chaque écart AN/AUS touche une telle ligne.
  4. L'inverse de V2 passe avant celui de V1 : `vernetzung_leser_an` appelle `vernetzung_stufe`.
- **Importeurs de `src/lib/vernetzung/`** : liste FERMÉE de 5 fichiers (`stufe-v1.test.js`). App.jsx et AssistentFrage.jsx ne sont pas touchés.
- **Fiche** : `docs/schalter/vernetzung-leser-1217.md`. La fiche maîtresse est mise à jour.
- **Bancs** :
  - `leser-v2.test.js` (12) et `leser-v2-pglite.test.js` (4) : AUS = instantané et corps d'avant (rejoués par l'inverse) ; une seule clé = AUS ; AN = `stufeFuer` / `vernetzung_stufe`.
  - Lecteurs voisins, Regler, selbst, V1, t12 : **523/523** en UTC et en Europe/Berlin.
  - Build : 139 assets (≤ 140).

## B5 · V3 — Chaque Schutz devient un Regler (clé `vernetzung:schutz_regler_1217`, AUS)

- **Serveur** : migration ÉCRITE et GÉNÉRÉE `20261217120200_vernetzung_schutz_regler.sql`, avec son inverse. Script : `scripts/vernetzung/schutz-regler-bauen.mjs` (`--check`).
  - Table `zwilling_schutz_regler` : **388** lignes d'inventaire (247 plafonds, 141 « grenze » seulement affichées) et **6** plafonds lus par les lecteurs. Standard = wert = aujourd'hui.
  - `vernetzung_schutz_wert(id, constante)` : `zwilling_autonomie_grenze` et `vernetzung_stufe` sont recopiés de leur dernière migration ; seules leurs constantes de plafond y passent.
  - Setter : Geschäftsführung seule ; Grund de 3 à 300 caractères ; Grenze refusée (0A000) ; Verlauf écrit ; plafond 0–5, paie comprise.
- **Client** :
  - les plafonds sont lus à la carte des clés (`backendFlag.konfigSetzen` → `vernetzungKarteGekommen`, appel ajouté sur la même ligne, aucune ligne ajoutée) ;
  - `netzDeckel`, `stufenGrenze` et `niveauMax` les utilisent sous V2 ;
  - écran « Schutz als Regler » dans l'onglet Autonomie : 6 plafonds nommés en allemand, inventaire replié et marqué « Noch ohne Wirkung ».
- **Choix notés** :
  1. Les 247 plafonds d'inventaire n'ont pas encore de lecteur. Leurs valeurs (tirées de la dissection) sont gardées telles quelles. Seuls les 6 plafonds lus s'offrent au réglage dans l'écran ; les autres deviennent effectifs lot par lot (V6.*).
  2. Le Verlauf passe par l'art `autonomie`, avec le ziel `schutz:<id>`. Aucune contrainte touchée.
  3. Les plafonds « frei » ne sont pas réglables : au-dessus, c'est la Stufe 5, qui a sa propre clé.
  4. Le trigger Netz (`netz_motor_stufen_schutz`) ramène toujours une écriture de paie à 0 et un élément protégé à 1. Un plafond Netz monté change ce que le client offre et `vernetzung_stufe`, pas encore l'écriture : V11 (paie), V5/V6.
- **Correction de V2 (lot 6)** : le banc g6 (`g6-inverse-gardes-1204-pglite`) était rouge depuis V2. Ce banc défait toutes les migrations qui s'appuient sur l'autopilote, et V2 redéfinit des fonctions de 120400 et 090000. Correction : V2 et V3 sont ajoutés à `SANS_AUCH` (ajout de liste, comme pour 121500). g6 : 10/10.
- **Contrôles** : `ETAT-CIBLE` +1 entrée ; `manifest-abweichungen` +27 (table, colonnes, 4 fonctions et 2 corps redéfinis) ; `db-manifest` : 0 écart ; build : 139 assets.
- **Bancs** : `schutz-v3.test.jsx` (13) et `schutz-v3-pglite.test.js` (5). Avec les lecteurs voisins, V1, V2, g6, t12 et `src/data` : **1038/1038** en UTC et en Europe/Berlin. m2-s-droits : 21/21.

## B5 · V4 — Héritage le long d'une chaîne (clé `vernetzung:kette_1217`, AUS)

- **Chaînes** : composantes connexes du graphe `weiter` de KATALOG.json, soit **88** chaînes et **434** membres (266 Abläufe seuls). Id d'une chaîne : `kette:<plus petit id>`.
  - Générées par `scripts/vernetzung/ketten-bauen.mjs` (`--check`) : `src/lib/vernetzung/ketten.gen.js` (titres allemands, paie, prédécesseurs), plus la migration et son inverse.
- **Serveur** : migration ÉCRITE et GÉNÉRÉE `20261217120300_vernetzung_kette.sql`.
  - Tables `zwilling_ablauf_kette` (700 lignes) et `zwilling_ablauf_stufe` (`eigen` / `kette`).
  - `vernetzung_stufe` est redéfinie sur le corps de V3. Sous la clé : ligne propre de l'Ablauf, puis héritage du déclencheur. Clé AUS : ni l'une ni l'autre.
  - Setters de chaîne et d'Ablauf : Geschäftsführung, Grund, Verlauf. La paie n'est jamais réglée : membres sautés, 0A000 pour un Ablauf de paie.
- **Client** :
  - `leser.js` : `ketteAn`, `ablaufStufen`, `vernetzungQuellen` (les sources du lecteur unique telles que l'app les connaît : plafonds V3, lignes V4, drapeau d'héritage) ;
  - `stufeFuer` respecte `kette: false` ;
  - écran « Ketten » dans l'onglet Autonomie.
- **Choix notés** :
  1. Pour une ligne posée par la chaîne, `vernetzung_stufe` rend `quelle = 'ablauf'`, comme pour une ligne propre : c'est la ligne de l'Ablauf qui a gagné. `kette` reste la source quand le niveau est **hérité d'un déclencheur** sans ligne.
  2. Pas d'effacement d'une ligne propre (aucun DELETE). Pour revenir à la chaîne, on pose la même valeur.
  3. `ausgeloest_von` n'est transmis par personne avant V7 : l'héritage agit pour les appels qui le passent.
  4. Le banc commun V1 (PGlite) pose la clé V4 pour décrire le lecteur entier (cas 10, héritage).
  5. g6 : V4 entre dans `SANS_AUCH` avec V2 et V3 (ajout de liste).
- **Contrôles** : `ETAT-CIBLE` +1 ; `manifest-abweichungen` +32 ; `db-manifest` : 0 écart ; build : 139 assets (ketten.gen dans un morceau partagé tardif, pas dans l'entrée).
- **Bancs** : `kette-v4.test.jsx` (8) et `kette-v4-pglite.test.js` (5). Ensemble des bancs voisins : **1051/1051** en UTC. En Europe/Berlin, 1050/1051 au premier passage : le banc de vitesse `reseau-n1-langsam-gleich` a échoué pendant un build lancé en parallèle ; relancé seul, il passe (3/3 en UTC et en Berlin).

## B5 · V5 — Les exécuteurs communs des niveaux 2, 3 et 4 (clé `vernetzung:ausfuehrer_1217`, AUS)

- **Client** :
  - `src/lib/vernetzung/gesten.js` : registre des gestes, plafond dit (sans exécuteur ≤ 2, sans Rückgängig ≤ 3) ;
  - `src/lib/vernetzung/ausfuehren.js` : `stufeHandeln` (0 rien · 1 signal · 2 brouillon · 3 après le Ja · 4 après le délai d'Einspruch, avec Rückgängig), plus `jaSagen`, `neinSagen`, `rueckgaengigMachen` et `faelligeAusfuehren` ;
  - carte « Aufträge des Zwillings » dans « Mein Zwilling » (MeinZwillingD1, montée sous la clé).
- **Serveur** : migration ÉCRITE `20261217120400_vernetzung_auftraege.sql`, avec son inverse.
  - Table `zwilling_auftraege` et 6 RPC réservées au Büro.
  - Le niveau est revérifié par `vernetzung_stufe`. Une clé d'unicité par fait.
  - `vernetzung_tick()`, avec un job pg_cron de 15 min écrit sous garde (sans pg_cron : avis, rien posé).
- **Choix notés** :
  1. Un ordre échu est exécuté par le client à l'ouverture de « Mein Zwilling » : un geste est une fonction de dépôt client. Le serveur garde l'ordre, le délai et l'état.
  2. Le niveau 4 exige un Rückgängig, sinon le geste est plafonné à 3. Le niveau 5 est plafonné à 4 jusqu'à V12.
  3. Le brouillon et le résultat sont aplatis : seulement des nombres, textes et booléens, aucun objet, donc aucune fiche de personne.
  4. La carte est montée dans MeinZwillingD1, la vue Büro « Mein digitaler Zwilling ». Les autres variantes de Mein Zwilling suivront avec le premier lot V6 qui y produit des ordres.
- **Contrôles** : `ETAT-CIBLE` +1 ; `manifest-abweichungen` +48 ; `db-manifest` : 0 écart.
- **Bancs** : `ausfuehrer-v5.test.jsx` (11, geste témoin) et `ausfuehrer-v5-pglite.test.js` (4). Ensemble des bancs voisins (lecteurs, Regler, premium, V1–V5, g6, t12, src/data, m2-s-droits) : **1104/1104** en UTC et en Europe/Berlin. Bancs Mein Zwilling : 58/58. Build : 139 assets.

## B5 · V6 — Socle des branchements par domaine, puis V6.verw.1a : les Abweichungen (clé `vernetzung:wirkung_verw_1217`, AUS)

- **Découpage** : V6.verw.1 compte 25 Abläufe dans 5 modules. Il est livré en sous-lots, un par module :
  - 1a Abweichungen (6 Abläufe) ;
  - 1b Audit-Mappe et QM (2) ;
  - 1c Arbeitsunfall (2) ;
  - 1d Dateien (12) ;
  - 1e Datencenter (3).
- **Socle client** : `src/lib/vernetzung/lauf.js`.
  - Un « Auslöser » réutilise la reconnaissance déjà écrite par le module et rend des faits ; chaque fait passe par `stufeHandeln`. Aucun effet de bord n'est ajouté dans les fonctions de lecture des modules.
  - Les branchements sont réunis dans **un seul** morceau chargé à la demande (`wirkung/index.js`), et seulement sous la clé de leur domaine.
  - Le passage se fait à l'ouverture de « Mein Zwilling ».
  - Sources : le domaine de chaque Ablauf et le niveau de l'autopilote.
- **Socle serveur** : migration ÉCRITE et GÉNÉRÉE `20261217120500_vernetzung_wirkung.sql`, avec son inverse.
  - Table `zwilling_ablauf_domaene` (700 lignes) et `vernetzung_wirkung_an(domaine)` : 10 clés en toutes lettres, pour t12.
  - `zwilling_auftrag_anlegen` exige la clé du domaine et revérifie le niveau **avec** le domaine.
  - Correction de V5 : sans le domaine, le serveur aurait refusé tout ordre dont le niveau vient de la Selbstständigkeit du domaine.
- **`gesten.js`** reçoit `deckel` et `deckelGrund` (acte humain par nature) ainsi que `deckelFuer(ctx)` (plafond selon le fait).
- **V6.verw.1a** (`wirkung/verw.js`) : 6 Abläufe, 11 gestes (un par pas de la dissection) et 8 déclencheurs, sur le registre `nichtkonformitaeten.js`.
  - **Exécuteurs** (les portes du registre, avec leur garde de droits) :
    - schliessen, avec Rückgängig = wiedereroeffnen ;
    - wiedereroeffnen ;
    - bewerten, avec le jugement d'un cas antérieur du même fait ;
    - massnahmeHinzufuegen, qui reprend la mesure d'un cas antérieur et pose une Frist à +3 Werktage ; Rückgängig = massnahmeZurueckziehen.
  - **Plafonds selon la dissection** :
    - clôture seule seulement pour « gering, nicht wesentlich », sinon après le Ja ;
    - réouverture : ≤ 3 ;
    - Ursache, Sofortmaßnahme, Korrektur, Wirksamkeit : ≤ 2 (Vorschlag) ;
    - Erklärung, Meldung du Mitarbeiter, Erfassen depuis les sources : ≤ 1, avec la raison dite (pour Erfassen, le déclencheur des sources viendra avec V8).
  - **Brouillons** : des ids et des mots-clés, jamais un nom. La mesure reprise est relue au registre au moment d'agir.
- **Choix notés** :
  1. Un acte exécuté par le Zwilling passe par la porte du registre **avec les droits du compte qui a ouvert « Mein Zwilling »**. Si ce compte n'a pas le droit, le registre refuse et l'ordre passe à « fehler » ; rien n'est forcé.
  2. Les dissections proposent parfois un niveau 4 sans retour possible (« zurück: fehlt »). La règle commune l'emporte : sans Rückgängig, au plus 3.
  3. **Build** : 140 assets, la limite est atteinte. Le morceau `wirkung` est unique ; les domaines suivants s'y ajoutent sans nouveau fichier.
- **Contrôles** : `ETAT-CIBLE` +10 ; `manifest-abweichungen` +10 ; `db-manifest` : 0 écart.
- **Bancs** : `wirkung-verw-1a.test.js` (15) et `wirkung-v6-pglite.test.js` (4). Avec les bancs voisins (V1–V5, g6, t12, src/data, m2-s-droits, src/lib/audit, Mein Zwilling) : **1446/1446** en UTC et en Europe/Berlin.

## LOT 11 · V6.verw.1b — Audit-Mappe et Nachfassen du QM

- **Fichier** : `src/lib/vernetzung/wirkung/verwAudit.js`, enregistré par `verw.js`.
  - Même clé `vernetzung:wirkung_verw_1217` et même morceau `wirkung` : aucun nouveau fichier de build (**140 assets**).
  - Aucune migration : les deux Abläufe sont déjà rattachés à `verw` dans `zwilling_ablauf_domaene`.
- **2 Abläufe, 8 gestes (un par pas de la dissection), 5 déclencheurs.**
  - `D4.audit.auditMappeVorbereiten` (7 pas) :

    | Pas | Plafond | Raison |
    |---|---|---|
    | mappeAnlegen | ≤ 1 | « Kein Auditdatum im System » : le déclencheur « N jours avant l'échéance » attend une échéance d'audit, qui n'existe pas encore |
    | mappeUmfangSetzen | ≤ 1 | Zeitraum et Kunde ne sont écrits qu'avec le Umfang |
    | mappeBefundSetzen | ≤ 1 | aucune source d'où reprendre un stand (dissection, niveau 4 : aucun) |
    | parcoursKorrekturZuweisen | ≤ 3 | voir ci-dessous |
    | parcoursKorrekturErledigt | ≤ 3 | pas de retour |
    | parcoursWirksamkeit | ≤ 2 | la preuve d'efficacité reste au QM |
    | mappeZurueckziehen | ≤ 3 | Rückgängig = wiederherstellen |

    - **parcoursKorrekturZuweisen**, par la porte `korrekturZuweisen` :
      - le registre : `erfassen`, puis `massnahmeHinzufuegen` ;
      - Frist à +5 Tage ;
      - Rückgängig = massnahmeZurueckziehen.
  - `D4.audit.qmNachfassen` : ≤ 3 (une cloche partie ne se reprend pas). Après le Ja : `nachfassen` puis `nachfassGlockeLaeuten`.
- **Déclencheurs** :
  - **lacune « fehlt » sans correction vivante** :
    - calculée sur ce que la Mappe porte (constats à la main, Gleis) ;
    - les sources de la semaine ne sont pas rechargées (`mappeQuellenLaden` est trop lourd pour un passage) ;
    - « nicht gemessen » n'est jamais pris pour « fehlt ».
  - **correction « offen » dont le maillon est passé à « vorhanden »** → « erledigt melden ».
  - **correction d'audit « erledigt, Wirksamkeit offen »** → audit.wirksamkeit. `nk.wirksamkeit` (1a) se tait pour ce dossier : un fait, un dossier.
  - **Mappe à retirer** : la période est passée, et rien n'a été écrit depuis sa fin. Une Mappe travaillée après la période n'est pas proposée.
  - **Tankanfrage « Überfällig »** :
    - même lecture que la Bilanz (`kraftstoffRepository.leitstand`), avec `regardJe` et `antwortLage` ;
    - la demande doit attendre la maison ;
    - un seul dossier par palier et par dernier regard.
- **Choix notés** :
  1. La dissection autorise le niveau 4 pour « Korrektur zuweisen », mais la personne responsable du chantier n'est pas lue dans les Stammdaten, et un brouillon ne porte jamais de nom. La mesure est donc adressée à « Bauleitung der Baustelle <A-Nr.> », après le Ja : plafond 3, avec la raison dite.
  2. Les Urlaubsanträge du Nachfassen restent hors de ce lot : leur file voisine la paie (AbwesenheitenView). Ils viendront avec V11.
  3. Retirer une Mappe reste à « nach Ja » (dissection : 4 = aucun). Le déclencheur exige qu'il n'y ait eu aucune activité après la période, pour ne pas proposer le retrait d'un audit mené.
- **Bancs** : `wirkung-verw-1b.test.js` (9) ; `wirkung-verw-1a.test.js` (15), qui compte maintenant 19 gestes et 13 déclencheurs pour verw. Avec les bancs voisins (V1–V6, g6, t12, src/data, m2-s-droits, src/lib/audit, src/modules/audit, Mein Zwilling) : **1660/1660** en UTC et en Europe/Berlin. Bancs qui lisent le code des portes Nachfassen, Mappe, Kraftstoff et antwortLage : 1120/1120.

## LOT 12 · V6.verw.1c — Arbeitsunfall

- **Fichier** : `src/lib/vernetzung/wirkung/verwUnfall.js`, enregistré par `verw.js`.
  - Même clé et même morceau `wirkung` : **140 assets**.
  - Aucune migration : les deux Abläufe sont déjà rattachés à `verw`.
- **Données de santé (Art. 9 DSGVO)** :
  - aucun brouillon ni aucune clé de dossier ne porte un nom, un Hergang, un Körperteil ou l'Arbeitsunfähigkeit : seulement l'id de la déclaration et un jour ;
  - les lectures passent par les RPC du module (`arbeitsunfaelle_eigene`, `verbandbuch_lesen`), qui refusent à qui n'a pas le droit ; un refus ne donne aucun fait.
- **2 Abläufe, 4 gestes, 3 déclencheurs** :

  | Pas | Plafond | Raison |
  |---|---|---|
  | unfallMelden | ≤ 1 | déclaration légale personnelle ; de plus, la Krankmeldung n'écrit aucune marque « Arbeitsunfall » (le lien vit au Verbandbuch), donc aucun fait à reconnaître |
  | krankVerknuepfen | ≤ 2 | le lien naît à l'envoi de la Krankmeldung, dont l'id n'existe pas avant |
  | verbandbuchBearbeiten | ≤ 3 ; ≤ 2 si la ligne est déjà bearbeitet | la BG-Anzeige est un acte légal hors app |
  | nkErfassen | ≤ 3 | pas de retour |

  - **krankVerknuepfen** : signalé quand il y a une seule déclaration des 3 derniers jours, sans Krankmeldung liée.
  - **verbandbuchBearbeiten** :
    - déclenché par AU = ja, sans décision BG, à J+3 (la règle de `n3_bg_frist`) ;
    - après le Ja : `bearbeiten(id)`, puis `nkNachBearbeitung`, la suite du module sous SA clé.
  - **nkErfassen** :
    - déclenché par une ligne traitée, avec AU ou BG erstattet, sans dossier `arbeitsunfall:<id>` ;
    - la phrase est celle de `nkAusUnfall` : Baustelle et jour, rien de médical ;
    - si `arbeitsunfall:nk_auto_1130` est AN, le dossier existe déjà et il n'y a aucun fait.
- **Choix notés** :
  1. Pour le lien Krankmeldung, la dissection autorise un 4 (« lien seul »). Le Zwilling n'a pas l'id de la Krankmeldung, et deviner qu'une maladie vient d'un accident serait une affirmation de santé. Le pas reste donc un Vorschlag.
  2. Le Zwilling ne pose jamais la décision BG (erstattet ou nicht nötig) : il marque « bearbeitet » après le Ja, et la cloche BG-Frist du serveur continue tant que la décision manque.
- **Réparations de bancs (rouges depuis les lots V1–V6, absents de mes jeux voisins)** :
  - `vertretung-pglite.test.js` tient la liste fermée des migrations postérieures à D1. J'y ajoute les noms de 120000–120500, ajout de liste seulement, comme le banc le prévoit.
  - `messung-alles-1213` vérifie que `schalterManifest.json` est à jour.
    - Le manifeste est régénéré par `node scripts/messung-schalter-manifest.mjs`.
    - La fiche `vernetzung-wirkung-1217.md` nomme maintenant les 10 clés en toutes lettres : avant, 9 n'avaient pas de fiche.
    - Il reste 61 clés sans fiche, toutes antérieures à B.
  - J'ai cherché les autres listes fermées de migrations (bancs qui citent les dernières migrations antérieures) : 29/29.
- **Bancs** :
  - `wirkung-verw-1c.test.js` : 7 ;
  - 1a, mis à 23 gestes et 16 déclencheurs : 15 ;
  - 1b : 9 ;
  - bancs voisins : 1667/1667 en Europe/Berlin. En UTC, le seul rouge est le banc de vitesse `reseau-n1-langsam-gleich`, qui tombe sous charge et passe seul ;
  - 116 bancs qui citent l'Arbeitsunfall ou le Verbandbuch, après les deux réparations : verts. `t4-fachbereiche-chromium` est un rendu Chromium qui tombe sous charge et passe seul.

## LOT 13 · V6.verw.1d — Dateien (12 Abläufe)

- **Fichiers**, enregistrés par `verw.js`, dans le même morceau `wirkung` :
  - `src/lib/vernetzung/wirkung/verwDateien.js` : Ablage, Fotos, Speicher ;
  - `src/lib/vernetzung/wirkung/verwDokumente.js` : documents.
- Aucune migration : les 12 Abläufe sont déjà rattachés à `verw`.
- **Règle du lot** : une porte n'est appelée que si elle écrit SON magasin (`dateienRepository`, `kraftstoffRepository`, `dokumentAblage`).
  - Ce que l'écran garde dans l'état de la fenêtre n'est jamais écrit d'ici, car l'écran le réécrirait par-dessus : `state:ln` par `setLnState`, la semaine et le Wochenplan par `updateWeek`.
  - Ces pas restent à 1 ou 2, avec leur raison.
- **25 gestes (un par pas de la dissection), 6 déclencheurs** :

  | Geste | Plafond | Détail |
  |---|---|---|
  | Foto doppelt | ≤ 3 | même fichier deux fois dans le même Kasten ; la plus récente va à la corbeille ; Rückgängig = `fotoWiederherstellen` ; « Ein Foto ist ein Nachweis » |
  | Tankbeleg doppelt | ≤ 3 | Beleg direct (sans Tankanfrage) avec la même `dateiId` → `tankbelegDirektLoeschen`, vers la corbeille, motif dit. Le retour exige rôle et motif : pas de Rückgängig ici |
  | LN-Dateien freigeben | ≤ 2 | semaine entièrement geprüft depuis plus de 6 mois (formes ISO et « 03.08-09.08.26 ») ; l'effacement reste à la vue Speicher |
  | Dokument zurück erhalten → unterschrieben | ≤ 3 | porte `zustand` |
  | abgelehnt sans version suivante → neue Fassung | ≤ 3 | porte `versionAnlegen` |
  | Fassung ersetzt → archivieren | ≤ 3 | porte `archivieren` (droit étroit, motif) |
  | Unterschrift (MA, Bauüberwacher) | ≤ 1 | « Eine Unterschrift leistet nur ein Mensch » |
  | Alle Uploads freigeben | ≤ 1 | « Löscht auch Lohnunterlagen » |
  | AU-Dateien | ≤ 1 | pièces de la paie, avec V11 |
  | Hochladen (LN, Beleg, Foto, Rückläufer) | ≤ 1 | aucune liste d'entrée |
  | Rechnungszuordnung (zuordnen, aufheben), LN entfernen | ≤ 1 | Wochenplan ou état de la fenêtre |
  | Status setzen, entfernen | ≤ 1 | le statut suit déjà la source ; la liste de toutes les pièces n'est pas lue |
  | Foto verschieben, wiederherstellen | ≤ 1 | aucun indice, aucune contestation enregistrée |
  | Dokument versenden, freigeben, korrigieren, an Manager zurück | ≤ 1 | le gabarit n'est chargé que par l'écran ouvert |
- **Choix notés** :
  1. « N mois » de la Speicher-Frist : 6 mois (`SPEICHER_MONATE`).
  2. Le même fichier dans deux Kästen n'est pas un doublon : il peut prouver deux chantiers.
  3. Une version remplacée est proposée à l'archivage : l'archive garde la fiche, elle ne l'efface pas.
- **Bancs** :
  - `wirkung-verw-1d.test.js` : 8 (Ablage, Fotos, Speicher, Tankbelege, Dokumente) ;
  - 1a (48 gestes, 22 déclencheurs), 1b et 1c : 39/39 au total, en UTC et en Europe/Berlin ;
  - build : 140 assets ; morceau `wirkung` : 29,8 kB ;
  - la suite complète (11 010 fichiers de bancs) tourne en arrière-plan ; son verdict sera rendu au lot suivant.

## LOT 14 · V6.verw.1e — Datencenter (3 Abläufe)

- **Fichier** : `src/lib/vernetzung/wirkung/verwDatencenter.js`, enregistré par `verw.js`.
  - Même morceau `wirkung`.
  - Aucune migration.
- **6 gestes, 2 déclencheurs** :

  | Geste | Plafond | Détail |
  |---|---|---|
  | Zeiger schließen | ≤ 3 | Zeiger ouvert vers une personne ou un véhicule absent d'un index lu **en entier et non vide**. Seules les sources `app:stammdaten` et `state:fuhrpark` sont lues (`quellen({ nur })`). Un index illisible ou vide ne fait jamais fermer un Zeiger. Kästen et Schichten ne sont pas jugés, comme dans la veille. Rückgängig = `zeigerWiederOeffnen` |
  | Auffälligkeit zurückholen | ≤ 4 | report dont la date est atteinte, au jour de Berlin ; Rückgängig = `zurueckstellen` avec la même date et la même empreinte |
  | Stand setzen, Wieder in Arbeit, Dublette, Papierkorb zurück | ≤ 1 | raison dite pour chacun |

- **Choix notés** :
  1. Zeiger schließen : la dissection autorise un 4 avec « plus de 7 jours ». La veille ne garde pas le jour où l'objet a disparu, donc ce délai n'est pas mesurable : le pas est plafonné à 3, après le Ja.
  2. Dublette : la liste des doublons est bâtie par la vue Datencenter. La recalculer ici serait un second calcul de la même règle (la faute n°97), donc pas de déclencheur.
  3. Avec 1e, V6.verw.1 est complet : 25 Abläufe, 54 gestes, 24 déclencheurs.
- **Bancs** :
  - `wirkung-verw-1e.test.js` : 6 ;
  - 1a à 1e avec `stufe-v1` (liste fermée des importeurs) : 69/69 en UTC et en Europe/Berlin ;
  - build, avec 1e : 140 assets.

## LOT 15 · V6.verw.2a — Registre du Datencenter (7 Abläufe) et lecteur des automatismes existants

- **`lauf.js` : `automatikStufe({ ablauf, schritt })`**, le niveau d'un automatisme qui existe déjà (une inscription ou une proposition qui partait sans lire de niveau). Il rend `null`, c'est-à-dire « comme aujourd'hui », dans trois cas :
  - la clé du domaine est AUS ;
  - l'Ablauf est hors domaine ;
  - **le niveau n'a jamais été réglé** (source « Standard »). Un Regler que personne n'a touché ne change rien à un automatisme existant.
  - Sinon, il rend le niveau réglé, plafonds V3 compris, borné à 4.
- **`registerNachfuehrung.js`** (l'écouteur d'inscription, chargé au démarrage) :
  - **Clés AUS** : la carte est lue de façon synchrone ; aucun import, le chemin d'avant est inchangé.
  - **Clés AN** :
    - niveau réglé sous 4 → semis à blanc ; les pièces neuves attendent (`nachfuehrungWartend`) et le Zwilling demande. Après le Ja, `nachfuehrungNachholen` inscrit par le même chemin.
    - propositions de Zeiger : aucune sous 2.
  - Le corps d'avant est gardé mot pour mot (`einschreiben`).
  - La liste fermée des importeurs de `src/lib/vernetzung` reçoit `registerNachfuehrung.js` (import dynamique, sous la clé).
- **`src/lib/vernetzung/wirkung/verwRegister.js`** : 9 gestes, 3 déclencheurs.

  | Geste | Plafond | Détail |
  |---|---|---|
  | inscription en attente | ≤ 3 | aucun retour par pièce |
  | proposition de Zeiger confirmée | ≤ 4 | au moins **deux indices d'art différente** ; Rückgängig = `zeigerSchliessen` avec motif |
  | demande partie (cloche `unterlage_angefordert`) et Stand encore « neu » → « In Bearbeitung » | ≤ 4 | Rückgängig = retour à « neu » |
  | vorschlaegeAuto | ≤ 2 | gouverné dans l'écouteur |
  | Vorschläge suchen, Ziel zuordnen, Unterlage anfordern | ≤ 1 | Wochenplan ou écran de rattachement |
  | Zeiger wieder öffnen | ≤ 1 | aucune contestation enregistrée |
  | Nachweispaket | ≤ 1 | un paquet naît au téléchargement |

- **Choix notés** :
  1. Les pièces en attente vivent dans la session qui écrit, comme l'écouteur lui-même. Après un rechargement, la prochaine écriture du domaine les recompte.
  2. Le Zwilling ne confirme jamais une proposition à un seul indice, même au niveau 4.
- **Build** : 139 assets. `registerNachfuehrung` n'a plus de petit morceau à lui : il rejoint le morceau partagé `geteilt` (vérifié par un build de HEAD dans un worktree temporaire). `lauf.js` était déjà dans `geteilt-spaet`.
- **Bancs** :
  - `wirkung-verw-2a.test.js` : 6, dont l'écouteur réel avec clés AUS, niveau jamais réglé, et niveaux 1, 3 et 4 ;
  - `src/lib/vernetzung` : 164/164 en UTC et en Europe/Berlin ;
  - `src/modules/datencenter` et bancs Nachführung : 548/549. Le seul rouge, `agenten-responsive-planung` (`LagerZuordnen.jsx`, `minWidth: 0`), est déjà dans la base (hotfix `lager_zuordnen_1215`, d586a3c6c6) ; je n'y touche pas.

## LOT 16 · V6.verw.2b + 2c — Papierkorb, Rückgängig, Pflichten, Rechte, Demo ; Stammdaten (18 Abläufe)

- **Fichier** : `src/lib/vernetzung/wirkung/verwStamm.js`, enregistré par `verw.js`, même morceau (`wirkung` : 39,7 kB ; build : **139**).
- **29 gestes (un par pas de la dissection), 3 déclencheurs, AUCUN exécuteur** : la fiche, les comptes et les droits restent au geste humain.
- **2b** : aucune donnée ne permet une règle sûre (la dissection dit elle-même « décision humaine », « interdit », « aucune proposition »). Les 9 pas restent à 1, chacun avec sa raison en allemand :
  - Papierkorb : seul un humain voit qu'une suppression était une erreur ; la purge des 30 jours est déjà faite par le serveur ;
  - Rückgängig : c'est un choix humain ;
  - Pflichten : la couverture se calcule dans l'Akte ouverte ;
  - Rechte : un droit ne change que par un humain ;
  - Demo : aucun créneau n'est enregistré ; la remise à l'état d'usine relève de la mise en service.
- **2c Stammdaten** : trois Vorschläge (2 au plus). Le reste est à 1.

  | Vorschlag | Déclencheur |
  |---|---|
  | Pflichtangaben manquantes (Funktion, DATEV-PNr., Eintritt) d'une fiche active | même jugement que l'écran (`ficheLuecken`), avec les Funktionen confirmées de la Verwaltung (`maFunktionen`). Sans la Verwaltung lue, rien : « Funktion fehlt » serait faux |
  | sortie atteinte → « Mitarbeiter entfernen » | « unwiderruflich und berührt die Lohnmonate » : jamais au-delà du Vorschlag |
  | actif sans contrat ni Wochenkontingent → « Wochenkontingent setzen » | `maOhneVertrag` |

  - **À 1, raison dite** :
    - comptes (lecture Admin seulement) ;
    - éléments qui viennent du plan : Funktionskürzel, adresses, archivage de Baustelle, Kontingent-Freigabe ;
    - réglages humains : ArbZG, paramètres, Regelung ;
    - pas de paie (austrittLohnMelden, Bundesland), qui viennent avec V11 ;
    - cascade du geste « Entfernen ».
- **Données de personnes** : un brouillon porte l'id de la fiche et le libellé des champs, jamais un nom, un e-mail ni une valeur.
- **Bancs** : `wirkung-verw-2bc.test.js` 4 ; `src/lib/vernetzung` 168/168 en UTC et en Europe/Berlin.

## LOT 17 · V6.verw.3a — Verwaltung : Dokumente et Nachweise (8 Abläufe)

- **Fichier** : `src/lib/vernetzung/wirkung/verwVerwaltungDok.js`, enregistré par `verw.js`, même morceau `wirkung`.
- **Abläufe** : dokumentAblauf, dokumentRegister, personalakteDokument, funktionenZuordnen, austrittDokumente, neueinstellung, dokumentTypen, nachweisAblauf. 45 pas, 45 gestes (46 depuis LOT 19 : un pas manquait à la dissection) ; ids `vw.<Ablauf>.<pas>`, uniques même quand un pas revient dans plusieurs Abläufe.
- **Un fait, un dossier** : un même geste de l'écran (dokumentPruefen, dokumentAnfordern, dokumentLoeschen, dokumentTypLoeschen…) figure dans plusieurs Abläufe. Le déclencheur n'est posé qu'une fois, dans l'Ablauf qui porte la règle (nachweisAblauf, dokumentTypen). Ailleurs, le pas reste à 1 avec « Wie im Ablauf … ».
- **5 déclencheurs, tous plafonnés à 3** (Ja obligatoire) :

  | Geste | Déclencheur | Retour |
  |---|---|---|
  | dokumentAnfordern | pièce la plus récente de (personne, type) dont l'échéance a franchi un palier (`warnStufe`), fiche active, aucune cloche `dokument-angefordert:<ma>:<typ>` ouverte ; cloches illisibles → rien | aucun (3, naturel) |
  | dokumentPruefen → geprüft | pièce vivante, avec fichier (`dateiId`), « ungeprueft » (`dokumentPruefung`), sans `dokumentFehler`, type non médical | aucun (3, naturel) |
  | dokumentLoeschen (archive) | un exemplaire plus récent du même type, déjà geprüft ; jamais le médical | `dokumentWiederherstellen` ; 3 posé : une pièce ne quitte jamais l'Akte seule |
  | dokumentTypLoeschen | type vivant, non Pflicht, sans aucune pièce vivante | `dokumentTypWiederherstellen` ; 3 posé : un type porte une Sperrregel |
  | dokumentTypEndgueltigLoeschen | type dans `dokumentTypenPapierkorb` depuis plus de 90 jours (jour de Berlin), sans aucune pièce, même supprimée | aucun : irréversible (3) |

- **À 1, raison dite** : motif humain (Wiederherstellen, Zurücknehmen) ; saisie de dates (dokumentSpeichern, nachweisUebernehmen) ; règles de planification (Pflicht, Plansperre, Sperrregel) ; purge des pièces (irréversible) ; `medizinischOeffnen` (Art. 9 DSGVO) ; automatismes déjà en place (Standardtypen, Dubletten, Personalakte trennen, Ablauf-Warnungen, Urlaubsanspruch) ; embauche non saisie ; Funktionen (proposées par la seule vue).
- **Choix** : les pas 4 de la dissection qui disaient « seul » (anfordern, prüfen, Typ endgültig löschen) restent à 3. Ils n'ont pas de retour, et une pièce de l'Akte relève d'un humain.
- **Données de personnes** : un brouillon porte les ids (fiche, type, pièce) et le palier ; jamais un nom, un nom de type, une note ni un fichier.
- **Bancs** : `wirkung-verw-3a.test.js` 5 ; `wirkung-verw-1a` passe à 137 gestes et 35 déclencheurs ; `src/lib/vernetzung`, `src/lib/autopilot` et `src/modules/verwaltung` : 1 952/1 952 en UTC et en Europe/Berlin. Build : 139 assets (`wirkung` : 49,9 kB), `dist/` rebâti avec les adresses factices.

## LOT 18 · V6.verw.3b — Urlaub, Schulung, Kosten, Medizinisch, PSA (9 Abläufe) ; correction de 3a

- **Correction de 3a** : un type supprimé n'est pas gardé dans `dokumentTypen` avec `deletedAt` ; il passe dans `dokumentTypenPapierkorb` (repository.js, dokumentTypLoeschen). Le déclencheur de purge lisait la mauvaise liste et ne trouvait donc jamais rien. Il lit maintenant le Papierkorb, avec le jour de Berlin. Le banc 3a teste la frontière à minuit (6 cas).
- **Fichier** : `src/lib/vernetzung/wirkung/verwVerwaltungKonten.js`, enregistré par `verw.js`, même morceau `wirkung` (55,7 kB ; build : **139**, `dist/` factice).
- **Abläufe** : schulung, urlaubKonto, uebertragVerfall, urlaubAntragWirkung, kosten, medizinisch, psaBestand, psaAusgabe, psaAusgabeUnterschrift. 35 pas, 35 gestes.
- **2 déclencheurs** :

  | Geste | Déclencheur | Plafond, retour |
  |---|---|---|
  | psaBestellungSpeichern | article sous son Mindestbestand (`psaUnterMindest`), aucune commande « offen » ni « bestellt » de l'article → commande « offen » de la quantité manquante, sans montant ni fournisseur | **4** : Rückgängig `psaBestellungLoeschen`, seulement si la commande est encore « offen » (bestellt ou geliefert : un humain l'a reprise, on n'y touche pas). Clé `vw.psaBestellung:<article>:<nombre de commandes>` : un refus n'est pas reproposé tant que rien ne change ; `clientRequestId` rend la porte idempotente |
  | psaBestandZurueckbuchen | remise stornée avec article dont la sortie de stock n'est pas revenue (`zurueckOffen`) | 3 (aucun retour). Rien n'est lu sans la clé `psa:ausgabe_storno_bestand_1201` (la porte refuse sinon) |

- **À 1, raison dite** :
  - argent : Kosten, Verpflegung, Schulung angelegt ou bezahlt (aucun lien entre une Schulung et une facture n'est enregistré : « facture saisie » ne se lit pas) ;
  - Urlaubskonto : correction sur procès-verbal, Vorlage, changement d'unité, levée du Verfall sur accord écrit ;
  - Art. 9 : les trois pas médicaux ;
  - fait physique : remise, livraison, inventaire ;
  - signature : ne se délègue jamais ;
  - motif humain : Löschen, Wiederherstellen, Storno ;
  - automatismes déjà en place : passage d'année, Verfall du 01.04, abbuchen et stornieren d'un congé accordé, Einsatz-Freigabe.
- **Choix** : le pas 4 de la dissection « rendre seul après un storno » reste à 3, faute de retour.
- **Données de personnes** : un brouillon porte des ids d'article et de remise, et des quantités ; jamais un nom.
- **Bancs** : `wirkung-verw-3b.test.js` 4 ; `wirkung-verw-3a.test.js` 6 ; `wirkung-verw-1a` passe à 172 gestes et 37 déclencheurs ; `src/lib/vernetzung`, `src/lib/autopilot` et `src/modules/verwaltung` : 1 956/1 956 en UTC et en Europe/Berlin.

## LOT 19 · V6.verw.3c — les sept derniers Abläufe ; banc de couverture ; V6.verw complet

- **Fichier** : `src/lib/vernetzung/wirkung/verwVerwaltungRest.js`, enregistré par `verw.js`. 7 Abläufe, 7 pas, 7 gestes ; aucun déclencheur, aucun exécuteur.
- **Les 7 pas, tous à 1, raison dite** :
  - sicherheitsrisikoMelden : l'alarme §12 part toujours, hors niveaux ;
  - kundenStammSetzen : « un client non réglé n'est jamais supposé » ;
  - mitarbeiterEntfernt : même fait que st.entfernen (Vorschlag de 2c), un fait = un dossier ;
  - verlauf.richtigstellen : une Richtigstellung ne se corrige pas ;
  - sperrregelWechseln : passer en « auch_fehlend » bloque des personnes dans le plan (l'écran la marque `gefahr`) ;
  - schreibrechteSetzen : un droit ne change que par un humain (comme 2b) ;
  - vorschauHorizontSetzen : réglage de la maison ; le débordement de la file Vorschau n'est pas mesuré.
- **Banc de couverture** (`wirkung-verw-3c.test.js`) : chaque pas de chaque Ablauf confié à V6.verw.1–3 par `VERNETZUNG-ZUORDNUNG.json` a son geste, même Ablauf et même pas qu'au `KATALOG.json`. Aucun geste n'est hors catalogue, et les ids sont uniques dans tout le domaine.
  - Ce banc a trouvé un pas oublié en 3a : le catalogue donne **5** pas à `D4.verwaltung.dokumentAblauf` (`verwaltung.dokumentAblaufMelden` **et** `app.dokumentAblaufMelden`), la dissection n'en comptait que 4. Le 5e geste a été ajouté (à 1, automatisme déjà en place) ; 3a compte donc **46** gestes.
  - Les 32 autres pas « verw » sans geste appartiennent à des Abläufe qui n'ont aucun Regler à brancher : automatismes serveur de D5 (sauvegardes, purges, diagnose, Fristen-Takt…), plus `D4.dateien.baustelleArchiv` et `D4.rueckgaengig.schichtAvis`. Ils sont prévus pour les lots V8 (Lücken), pas pour V6.
- **Bilan V6.verw** : V6.verw.1, 2 et 3 (25, 25 et 24 Abläufe selon `VERNETZUNG-ZUORDNUNG.json`, 74 en tout), soit 180 gestes et 37 déclencheurs, tous sous `vernetzung:wirkung_verw_1217` (AUS).
- **Bancs** : `wirkung-verw-3c.test.js` 2 ; 3a 6 ; 1a passe à 180 gestes et 37 déclencheurs ; `src/lib/vernetzung`, `src/lib/autopilot` et `src/modules/verwaltung` : 1 958/1 958 en UTC et en Europe/Berlin. Build : 139 (`wirkung` : 57,2 kB), `dist/` factice.

## LOT 20 · V6.plan.1 — domaine plan (1/6) : Abwesenheiten et plan de la semaine (25 Abläufe D1)

- **Nouveau domaine** : `src/lib/vernetzung/wirkung/plan.js`, chargé sous `vernetzung:wirkung_plan_1217` (avec la maîtresse et `vernetzung:ausfuehrer_1217`). Il est déclaré dans `wirkung/index.js` (`DOMAENE.plan`) et `lauf.js` (`LADER.plan`), dans le même morceau `wirkung` : aucun fichier de plus au build. Clé AUS : rien n'est chargé, même avec verw AN (banc).
- **41 pas, 41 gestes, tous à 1 avec leur raison ; aucun déclencheur, aucun exécuteur.** Pourquoi rien au-dessus de 1 :
  - le plan de la semaine vit dans l'état de la fenêtre (`src/legacy/App.jsx` : PlanEdit, renderKasten, FinanzenView). La règle de V6.verw.1d tient : ce que l'écran garde dans sa fenêtre n'est jamais écrit depuis le Zwilling (et App.jsx ne reçoit aucune ligne) ;
  - décisions humaines : absence, Antrag, Urlaubsänderung, Gesprächstermin, ArbZG-Ausnahme, Erlös et Rechnung (Chefin) ;
  - gestes du Mitarbeiter lui-même : nachreichen, zurückziehen, bestätigen, beantragen ;
  - Ist-Zeiten bestätigen touche les heures et la paie : rien n'est écrit (V11 : déclencheurs seulement, jamais un calcul) ;
  - automatismes déjà en place : Wächter des AU, suites d'une décision (Urlaub verbuchen, benachrichtigen), Plan-Folgen ;
  - Josan-Assistent : un humain demande et confirme (AssistentFrage.jsx non touché).
- **Choix** : les dissections D1 n'ont pas de champs d'autonomie (« aucun niveau lu ») ; aucune règle sûre ne s'en déduit. Les ids sont `pl.<Ablauf sans D1>.<pas>`, uniques même quand un pas revient (`planFolgenAbleiten` dans ersterStart et excelImport).
- **Bancs** : `wirkung-plan-1.test.js` 2 (la clé ; couverture exacte des 25 Abläufe de V6.plan.1 contre `VERNETZUNG-ZUORDNUNG.json` et `KATALOG.json`) ; `src/lib/vernetzung`, `src/lib/autopilot`, `src/modules/verwaltung` et `src/modules/abwesenheit` : 2 429/2 429 en UTC ; en Europe/Berlin, 2 428 plus un rouge de charge (`kontoview-team-rollen-laedt-1207`, cache de 60 s, OOM pendant le passage), vert seul (7/7). Build : 139 (`wirkung` : 62,2 kB), `dist/` factice.

## LOT 21 · V6.plan.2 — domaine plan (2/6) : Kasten, Kontingent, Kostenmodell, Kraftstoff, LN, Portail du Mitarbeiter (25 Abläufe D1)

- **Fichier** : `src/lib/vernetzung/wirkung/plan.js` (même clé, même morceau). 60 pas, **59 gestes** : `app.schichtZelleSetzen` figure deux fois dans `D1.app.kontingentFreigabe` au catalogue, un seul geste le couvre.
- **Tout à 1, raison dite ; aucun déclencheur, aucun exécuteur.** 59 des 60 pas sont dans `src/legacy/App.jsx`, le dernier dans la Koordination :
  - écran du plan, du Kraftstoff et des Finanzen : état de la fenêtre, jamais écrit d'ici ;
  - Portail du Mitarbeiter (Anträge, Krank, Chat Dispo, Fahrgemeinschaft, Fahrzeug, Material, Nachweise, Profil, Schicht aus der Glocke, Urlaub, Verfügbarkeit) : ce sont ses propres gestes (30 pas) ;
  - Leistungsnachweis (Dossier, Lesemodus) : un humain le prüft et le führt ;
  - Kostenmodell et Marge-Ziel : la Chefin ; paramètres du Kraftstoff, Vertrags-Kontingent : un humain ;
  - Krankmeldung bestätigen : un humain ; Josan im Plan : un humain demande et confirme ;
  - laufende Woche et Plan-Folgen : déjà automatiques.
- **Bancs** : `wirkung-plan-1.test.js` couvre maintenant V6.plan.1 et .2 : 100 gestes, 50 Abläufe, couverture exacte ; `src/lib/vernetzung` 182/182 en UTC et en Europe/Berlin. Build : 139 (`wirkung` : 67,2 kB), `dist/` factice.

## LOT 22 · V6.plan.3 — domaine plan (3/6) : Material, Rechnungen, Zugang, Versand, Schichten, Schreibrechte, Abrechnung (25 Abläufe D1)

- **Fichier** : `src/lib/vernetzung/wirkung/plan.js` (même clé, même morceau). 51 pas, 51 gestes.
- **Tout à 1, raison dite ; aucun déclencheur, aucun exécuteur.** 48 pas sont dans `App.jsx`, 3 sont `einsatzsteuerung.planAnAlleSenden` :
  - Material (Lager, Verbrauch, Positionen), Schichten (löschen, Status, Tausch, Tag duplizieren), Unterkunftsbedarf, Woche anlegen : état de la fenêtre ;
  - Rechnungen (manuelle, Rechnungsausgang), argent : la Chefin ; Woche abrechnen : heures et paie, rien n'est écrit ;
  - envoi du plan à tous (App et Einsatzsteuerung) et Sendezeit : un humain l'envoie ;
  - Schreibrechte, umbenennen, Nachweis löschen (motif), Zugang et mot de passe personnels : humains ;
  - Plan-Konflikt, Optimierung, Unterkunft-Fall : décisions ; Planungsassistent : un humain demande et confirme.
- **Bancs** : `wirkung-plan-1.test.js` couvre V6.plan.1–3 : 151 gestes, 75 Abläufe, couverture exacte ; `src/lib/vernetzung` 182/182 en UTC et en Europe/Berlin. Build : 139 (`wirkung` : 72,1 kB), `dist/` factice.

## LOT 23 · V6.plan.4 — domaine plan (4/6) : Wochenplan, Zugänge, Befehle, Bestätigung, Durchführung (25 Abläufe D1)

- **Fichier** : `src/lib/vernetzung/wirkung/plan.js` (même clé, même morceau). 50 pas, 50 gestes.
- **Tout à 1, raison dite ; aucun déclencheur, aucun exécuteur.** 32 pas sur 50 passent par un module (bestaetigung, durchfuehrung, befehle.metier, einsatzsteuerung), mais aucun ne permet une règle sûre :
  - **Unbestätigte erinnern** : la relance part par des onglets WhatsApp (`window.open`) et par les Mitteilungen gardées dans l'état de la vue (`setMsgs`). La porte `rueckRepository.erinnern` ne fait que monter l'échelon. Si le Zwilling l'appelait seul, l'échelon monterait sans qu'aucun message ne parte. Elle reste donc à 1 ;
  - Durchführung festhalten ou zurücknehmen, `befehle.durchfuehrungAbschliessen` : ce que la Durchführung établit sert aux heures et à la paie, rien n'est écrit d'ici ;
  - Präsenz-Kontrolle : un humain constate sur place ;
  - Rückmeldung per WhatsApp ou Telefon, ablehnungKorrigieren, wocheZuruecknehmen : un humain prend ou corrige la réponse ;
  - Nachtrag : c'est de l'argent ; Zugänge et Rollen : un humain ;
  - befehle sans appelant dans l'app (materialAusgeben, schichtAendern, tankAnfrageEinreichen) : le Zwilling ne les appelle pas le premier ;
  - suites déjà automatiques : abwesenheitAbgleichen, bloeckeVerschieben, namenUmhaengen, Fahrer-Kaskaden, Plan-Folgen ;
  - écran du plan (App.jsx) ; gestes du Mitarbeiter (beantworten, Woche bestätigen, Sakra-Meldung).
- **Bancs** : `wirkung-plan-1.test.js` couvre V6.plan.1–4 : 201 gestes, 100 Abläufe, couverture exacte. `src/lib/vernetzung` : 182/182 en UTC ; en Europe/Berlin, deux rouges sous charge (le quart de la suite complète tournait en même temps). Les deux bancs qui font le premier import du morceau `wirkung` (`wirkung-plan-1` ①, `wirkung-verw-3c` ②) dépassaient les 20 s du `testTimeout`. Ils ont reçu 60 s, la raison est écrite dans le banc, et la relance en Berlin donne 182/182. Build : 139 (`wirkung` : 77,9 kB), `dist/` factice.

## LOT 24 · V6.plan.5 + 6 — domaine plan complet : Anforderungen, Einsatzsteuerung, Koordination, Anträge (31 Abläufe)

- **Fichier** : `src/lib/vernetzung/wirkung/plan.js` (même clé, même morceau). 70 pas, 70 gestes ; les Abläufe D4 (anforderungen, antraege) gardent leur préfixe (`pl.anforderungen…`, `pl.antraege…`).
- **Un déclencheur : le rappel d'une Anforderung en retard** (`D4.anforderungen.anforderungStellen`, pas `anforderungErinnern`).
  - Faits : `anforderungenRepository.lesen()` ; une Anforderung dont `anforderungZeile` dit « ueberfaellig » (ni erledigt, ni zurückgezogen). Lecture illisible : rien.
  - Clé : `pl.anforderungErinnern:<id>:<jour de Berlin>`, donc une proposition par jour au plus. Brouillon : l'id et le nombre de réponses ouvertes, jamais un nom ni le texte.
  - Plafond **3** (Ja obligatoire), comme la dissection, qui ne règle ce pas qu'aux niveaux 2 et 3. Le serveur relance déjà seul deux fois (`team_anforderung_auto_erinnern` : 2 h avant la Frist, puis une fois après) ; au-delà, un humain dit Ja. Exécution : `anforderungenRepository.erinnern([id])`, avec le garde serveur de 10 minutes entre deux rappels.
- **Tout le reste à 1, raison dite** :
  - Koordination (Aufgaben, Berichte, Ziele, Organisation) : un humain ; Entscheidungen et Leitlinien de la GF : à la main ;
  - Einsatzsteuerung : écran du Kasten, Planungsregeln, Steuerfall, Import, envoi du plan ; la Entfernungsmatrix passe par un service de cartes, avec un contingent, et un humain la lance ;
  - Anträge : gestes du Mitarbeiter (Tausch beantragen, Zusage, Check-in, Status) ; Check-in korrigieren touche les heures ;
  - **Tausch entscheiden ou umsetzen** : la propriétaire n'a pas libéré le Tausch automatique (`TAUSCH_AUTO_FREIGEGEBEN = false`, tauschAuto.js, décision DOK 14.12). Rien ne le contourne. La ligne D5 `R.autopilot.plan_tausch_4`, qui proposait d'en faire un Regler, est laissée à sa décision ;
  - suites automatiques : Anträge entfallen, Eskalation, glockes retirées, Entfernungen veraltet.
- **Bilan V6.plan** : 131 Abläufe, 271 gestes, 1 déclencheur, sous `vernetzung:wirkung_plan_1217` (AUS).
- **Bancs** :
  - `wirkung-plan-1.test.js` : couverture exacte de V6.plan.1–6, et le seul geste au-dessus de 1 est le rappel ;
  - `wirkung-plan-5.test.js` : 2 cas : le déclencheur, avec minuit à Berlin, et les niveaux (clé AUS, plafond 3, Ja, erinnern) ;
  - `src/lib/vernetzung`, `src/lib/autopilot` et `src/modules/anforderungen` : 312/312 en UTC et en Europe/Berlin ;
  - build : 139 (`wirkung` : 87,9 kB), `dist/` factice.

## LOT 25 · V6.terrain.1 + 2 — domaine terrain complet (45 Abläufe)

- **Nouveau domaine** : `src/lib/vernetzung/wirkung/terrain.js`, sous `vernetzung:wirkung_terrain_1217`, déclaré dans `wirkung/index.js` et `lauf.js` (même morceau `wirkung`). Nouveau module commun `wirkung/zeilen.js` (`zeilenGesten`) : un pas = une ligne [Ablauf, pas, texte, raison]. Il servira aux domaines suivants ; `plan.js` garde son propre constructeur, qui est identique.
- **78 pas, 78 gestes, tous à 1 avec leur raison ; aucun déclencheur, aucun exécuteur.**
  - Le portail du Mitarbeiter (Antrag, Profil, Plan, Heute, Tank, Team-Chat, Gruppe, Aushänge) : 53 pas, qui sont ses propres gestes. La signature de la PSA ne se délègue jamais.
  - Zeitbefund et Zeitmeldung (Präsenz, Ist-Zeit, Durchführung, Abwesenheit, Korrektur, Folge) : les heures et la paie, rien n'est écrit d'ici.
  - Phase C : Akte et Checkliste, QM (Freigabe, Kontrolle, Abzeichnen), Leistungsnachweis au bureau, Versand, Unterschrift et Archiv (Chefin) : humains.
  - Pilotage : stopper un pas automatique (Einspruch), régler l'escalade vers la GF : humains.
  - `zeitbefund.namenUmhaengen` : cascade technique, déjà automatique.
- **Choix noté** : la dissection propose de remplacer l'interrupteur `dokument:nachfuehren_auf_kommando` de `checklisteNachfuehren` par le niveau terrain, côté serveur. C'est une décision et une migration ; je laisse l'interrupteur tel quel (geste à 1 avec cette raison).
- **Bilan terrain** : 45 Abläufe, 78 gestes, clé AUS.
- **Bancs** : `wirkung-terrain.test.js` 2 : avec la clé AUS, terrain n'est pas chargé même avec verw et plan AN ; une fois chargé, il ajoute exactement 78 gestes (aucun id commun avec un autre domaine) ; couverture exacte contre VERNETZUNG-ZUORDNUNG et KATALOG. `src/lib/vernetzung` : 186/186 en UTC et en Europe/Berlin. Build : 139 (`wirkung` : 95,7 kB), `dist/` factice.

## LOT 26 · V6.res.1–3 — domaine res complet : Fahrgemeinschaft, Fuhrpark, Kraftstoff, Material, Unterkunft (65 Abläufe)

- **Nouveau domaine** : `src/lib/vernetzung/wirkung/res.js`, sous `vernetzung:wirkung_res_1217`, déclaré dans `wirkung/index.js` et `lauf.js` (même morceau `wirkung`).
- **164 pas, 162 gestes** (deux pas reviennent dans leur Ablauf), **tous à 1 avec leur raison ; aucun déclencheur, aucun exécuteur.**
  - argent (Lexoffice, Rückzahlung, Aufrechnung, Kaution, Miete, Kfz-Kosten, Versicherung, Zahlungen de l'Unterkunft) ;
  - Lohnabzug (Fuhrpark et Kraftstoff), ainsi que la relance du Tankbeleg manquant, qui mène par étapes à la coupure sur salaire : paie, rien n'est écrit ;
  - règles et paramètres, décisions (prüfen, freigeben, annehmen, entscheiden, zuordnen), motifs (löschen, stornieren, beenden), faits physiques (Schaden, Panne, Verlust, Defekt) : humains ;
  - gestes du Mitarbeiter ; automatismes déjà en place (Wächter, Analyse, Mahnungen, cascades de l'Austritt, lectures, Demo) : rien de plus.
- **`wirkung/zeilen.js` complété** :
  - les Abläufe de module (`fuhrpark.ablauf.flotte`) n'ont pas de préfixe « Dn. » ; le paramètre `standard` (« D1. » par défaut, « » pour res) le règle ;
  - deux pas de modules différents mais de même nom dans un Ablauf (`unterkunft.unterkunftZuordnen` et `befehle.unterkunftZuordnen`) : le second garde son module dans l'id. Les ids de terrain sont inchangés (banc).
- **Choix** : les libellés allemands viennent du nom du pas, avec les umlauts rétablis ; une centaine ont été reformulés à la main pour dire leur objet (« Fahrt anlegen », « Zahlung klären »…).
- **Bancs** : `wirkung-res.test.js` 2 : avec la clé AUS, res n'est pas chargé même avec les trois autres domaines AN ; une fois chargé, +162 gestes exactement ; couverture exacte. `wirkung-terrain` reste vert. `src/lib/vernetzung` : 188/188 en UTC et en Europe/Berlin. Build : 139 (`wirkung` : 111,9 kB), `dist/` factice.

## LOT 27 · V6.komm.1–3 — domaine komm complet : Glocken, Chat, Mitteilungen, Todo, Dispo-Team (52 Abläufe)

- **Nouveau domaine** : `src/lib/vernetzung/wirkung/komm.js`, sous `vernetzung:wirkung_komm_1217`, déclaré dans `wirkung/index.js` et `lauf.js` (même morceau).
- **139 pas, 139 gestes, tous à 1 avec leur raison ; aucun déclencheur, aucun exécuteur.**
  - Nouvelles, réponses, réactions et Umfragen sont écrites par un humain : le Zwilling n'écrit à la place de personne. « Gelesen » ne se dit que par qui a lu ; ranger, retirer, archiver : un humain.
  - Aufgaben, Berichte, Schulungen : humains. Réglages personnels (Push, Status, Anzeigename) : à chacun.
  - Correction du Check-in : ce sont des heures, rien n'est écrit.
  - `dispoteam.anforderungenErinnern` renvoie au rappel déjà branché dans le domaine plan, après Ja (LOT 24) : un fait, un dossier.
  - Gestes du Mitarbeiter (33) ; automatismes déjà en place (zustellen, Push-Abgleich, Glocken nachholen, cascades de l'Austritt) : rien de plus.
- **Choix** : la dissection propose, pour le Chat, « 2 brouillon proposé, 4 envoi seul ». Le Zwilling n'écrit pas à la place d'une personne ; le geste reste à 1 avec sa raison.
- **Bancs** : `wirkung-komm.test.js` 2 : avec la clé AUS, komm n'est pas chargé même avec les quatre autres domaines AN ; une fois chargé, +139 gestes exactement ; couverture exacte. `src/lib/vernetzung` : 190/190 en UTC et en Europe/Berlin. Build : 139 (`wirkung` : 125,2 kB), `dist/` factice.

## LOT 28 · V6.netz.1 et V6.geld — Josan-Assistent (8 Abläufe) ; Statistik et Smart (18 Abläufe)

- **Deux nouveaux domaines**, déclarés dans `wirkung/index.js` et `lauf.js` (même morceau) :
  - `wirkung/netz.js`, sous `vernetzung:wirkung_netz_1217`, 15 gestes ;
  - `wirkung/geld.js`, sous `vernetzung:wirkung_geld_1217`, 40 gestes.
- **Tout à 1, raison dite ; aucun déclencheur, aucun exécuteur.**
  - netz.1 : un Auftrag de Josan part d'une phrase humaine et attend le Ja (`vollHandeln.js`) ; le Zwilling n'en prépare aucun de lui-même. Le serveur prépare déjà un Dauerauftrag à l'échéance : rien de plus. AssistentFrage.jsx n'est pas touché.
  - geld : Kostenzuordnung, eigene Kosten, Leistungszeitraum, DATEV, Wirtschafts-Regeln (l'argent) ; Entscheidungen, Befunde, Dossiers, Wörterbuch (des décisions) ; modèle KI (la Chefin) ; relais (des questions de personnes) : humains. L'abgleich des Dossiers et le Wochenbild sont déjà automatiques. Le geld-Autopilot existant (Freigabe au niveau 4) n'est pas modifié.
- **Restent pour V6** (Regler sans Ablauf au catalogue) : V6.ln, V6.projekte, V6.notation, V6.netz.2 et V6.netz.3, ainsi que les lignes sans Ablauf de netz.1. Leur branchement touche des modules et des migrations existants ; un sous-lot à part.
- **Bancs** : `wirkung-netz-geld.test.js` 3 : avec chaque clé AUS, le domaine n'est pas chargé même avec les cinq autres AN ; +15 puis +40 gestes exactement ; couverture exacte des deux domaines. `src/lib/vernetzung` : 193/193 en UTC et en Europe/Berlin. Build : 139 (`wirkung` : 131,1 kB), `dist/` factice.

## LOT 29 · V6.ln, V6.projekte, V6.notation — les trois domaines aux Regler sans Ablauf propre

- **Lecture** : les lignes de ces lots n'ont pas d'Ablauf ; elles nomment, dans leur champ `gestes`, les Abläufe D2 (et un Ablauf de module) que leur Regler devrait régler. Ces Abläufe reçoivent leurs gestes, comme pour les autres domaines.
- **Trois nouveaux domaines**, déclarés dans `wirkung/index.js` et `lauf.js` (même morceau) ; les dix domaines de `WIRKUNG_DOMAENEN` sont maintenant chargeables :
  - `wirkung/ln.js` (`vernetzung:wirkung_ln_1217`) : 17 Abläufe D2.ln, 47 gestes ;
  - `wirkung/projekte.js` (`vernetzung:wirkung_projekte_1217`) : 17 Abläufe D2 (Aushänge, Bautagebuch, Dokumentation, Projektierung) et `projekte.ablauf.nachtragKreislauf`, soit 18 Abläufe et 29 gestes ;
  - `wirkung/notation.js` (`vernetzung:wirkung_notation_1217`) : 3 Abläufe, 7 gestes.
- **Tout à 1, raison dite ; aucun déclencheur, aucun exécuteur.**
  - LN : il mène à la facture (Erlös, RE, Zahlungseingang, Nachtrag) ; prüfung, Klärung et Postfach sont au LNB ; écrire au Sakra ou demander une signature : un humain ; les Tankbelege suivent déjà le geld-Autopilot (inchangé).
  - Le Wächter LN que la dissection propose (autopilot « ln » aux niveaux 3–4) n'est pas posé : les faits ne donnent pas de règle sûre.
  - Projektierung et Vier-Augen-Prüfung, livrables au Auftraggeber, Nachtrag (argent), Monatsarchiv (Monatsabschluss) : humains.
  - Notation : évaluation de personnes ; la dissection l'exclut elle-même (« bewusst ohne Stufe 4 »).
  - Piste notée : la relance d'un Aushang non confirmé pourrait suivre le modèle du rappel d'Anforderung, après Ja. Elle n'est pas posée ici.
- **`zeilen.js`** : un Ablauf de module (`<module>.ablauf.<nom>`) ne reçoit jamais le préfixe par défaut. Les ids de terrain et de res sont inchangés (bancs).
- **Bancs** : `wirkung-ln-projekte-notation.test.js` 4 : chaque clé AUS, le domaine n'est pas chargé même avec les sept autres AN ; +47, +29, +7 gestes exactement ; couverture exacte contre le champ `gestes` des Regler et le KATALOG. `src/lib/vernetzung` : 197/197 en UTC et en Europe/Berlin. Build : 139 (`wirkung` : 139,7 kB), `dist/` factice.

## LOT 30 · V6.netz.2 et V6.netz.3 — 71 Regler du Netz sans Ablauf : deux Abläufe branchés, le reste classé

- **Branché** (`wirkung/netz.js`, même clé `vernetzung:wirkung_netz_1217`) : les deux Abläufe du catalogue nommés dans le champ `gestes` des lignes netz.
  - `D2.tagesbericht.netzEskalationEinstellen` (6 pas, ligne netz.3 `zwillingFunktionRegler.js:54`) ;
  - `D2.tagesbericht.ablaufFuehren` (4 pas, ligne netz.1 `wasWaereKomplett.js:18`, trouvée par le banc de couverture) ;
  - 10 gestes à 1, raison dite : la Chefin règle et conduit le Netz ; le Zwilling ne règle pas ses propres freins et n'arrête ni ne relance le moteur. Le domaine netz compte 25 gestes et 10 Abläufe.
- **Classement des 71 lignes** (31 netz.2, 40 netz.3) :
  - **S**, 30 lignes : branchable sans migration, côté navigateur, sous une clé AUS ; un lot par module ensuite ;
  - **M**, 19 lignes : il faut une migration (fonction serveur, cron, Edge-Funktion) ; elle sera écrite, jamais appliquée, dans son lot ;
  - **E**, 13 lignes : décision de la propriétaire, parce que la ligne touche l'argent, l'envoi au client, l'évaluation de personnes, ou lève un plafond posé exprès (§16, STUFE_FREIGEGEBEN, standard_frei) ;
  - **K**, 9 lignes : rien à faire ; un Schutz voulu, un affichage voulu, un dépôt mort, ou une règle qui l'interdit (santé, paie V11).
- **Choix** :
  - Une ligne qui mêle S et E (comme « Stufe durchreichen, ab 4 selbst ausführen ») est classée S ; sa part au niveau 4 reste E, notée dans la colonne.
  - Les migrations M ne sont pas écrites dans ce lot : chacune touche une fonction serveur existante, qu'il faut lire avant ; elles viendront une par lot.
- **Bancs** : `wirkung-netz-geld.test.js` 3, avec la couverture qui lit aussi les Abläufe du catalogue nommés dans le champ `gestes` ; +25 puis +40 gestes exactement. `src/lib/vernetzung` : 197/197 en UTC et en Europe/Berlin. Build : 139 (`wirkung` : 141,0 kB), `dist/` factice.

| # | Lot | Ref | Fall | Classe | Note |
|---|---|---|---|---|---|
| 1 | netz.3 | `supabase/migrations/20261214120200_autopilot_autonomie.sql:62` | gelesen ohne Wirkung | S | gedeckt : V6.projekte lit la Stufe (gestes à 1) |
| 2 | netz.3 | `supabase/migrations/20261214120200_autopilot_autonomie.sql:177` | gelesen ohne Wirkung | E | envoi de LN au client au Termin |
| 3 | netz.2 | `supabase/migrations/20261214120200_autopilot_autonomie.sql:117-124` | gelesen ohne Wirkung | K | Geld nur von Hand (V6.geld, à 1) |
| 4 | netz.3 | `src/modules/tagesbericht/components/SignalReglerTeil.jsx:91 (netz_sign` | gelesen ohne Wirkung | S | le navigateur lit netz_signal_regler (RPC existante) |
| 5 | netz.3 | `« Die Höchstlast bremst das Netz heute nicht » : seul le jumeau la com` | gelesen ohne Wirkung | M | netz_motor lit netz_funktion_last_wert |
| 6 | netz.3 | `src/modules/tagesbericht/signalRegler.js:48` | gelesen ohne Wirkung | S | comme la ligne SignalReglerTeil |
| 7 | netz.2 | `src/modules/tagesbericht/signalRegler.js:40` | nicht gelesen | E | lever gesperrt_grund kraftstoff_geld touche l'argent |
| 8 | netz.3 | `supabase/migrations/20261214190000_komm_autopilot_1214.sql:110-111 (ko` | gelesen ohne Wirkung | E | accusé et texte de Rückgabe restent humains (migration 1214) |
| 9 | netz.3 | `src/modules/tagesbericht/verteilungDienst.js:43` | nur Schirm | K | carte déjà retirée ; dépôt mort, aucun comportement |
| 10 | netz.3 | `src/modules/tagesbericht/zwillingFunktionRegler.js:54 (netz_funktion_l` | gelesen ohne Wirkung | M | netz_motor lit la Höchstlast avant d'ouvrir une étape |
| 11 | netz.2 | `RW1` | gelesen_ohne_wirkung | M | exécution serveur au niveau 4/5 |
| 12 | netz.2 | `RW2` | gelesen_ohne_wirkung | S | handDeckt : griser kern/zugewiesen |
| 13 | netz.2 | `RW4` | gelesen_ohne_wirkung | S | relire les Stufen après un Ja du Regler |
| 14 | netz.3 | `RW5` | gelesen_ohne_wirkung | S | NIVEAU_MAX aligné sur STUFEN 1–5 |
| 15 | netz.2 | `RW6` | nie_gelesen | E | §16 : SAMMEL_JA_ERLAUBT reste false |
| 16 | netz.3 | `R.draht.stufe_entscheidung` | gelesen_ohne_wirkung | E | plafond STUFE_FREIGEGEBEN=1 ; le lever est une décision |
| 17 | netz.3 | `R.netzmotor.stufen_standard` | gelesen_ohne_wirkung | E | schalter.standard_frei |
| 18 | netz.2 | `ROW.planspiel.maquetteOhneGeste` | nie_gelesen | S | Maquette → gestes existants |
| 19 | netz.2 | `ROW.planspiel.katalogZeileEinstellen` | nie_gelesen | S | adaptateur sur zwilling_katalog_verteilung |
| 20 | netz.2 | `ROW.planspiel.stellschraubeOhneKnopf` | nie_gelesen | S | gestes manquants sur RPC existantes |
| 21 | netz.2 | `ROW.planspiel.netzInStadt` | gelesen_ohne_wirkung | S | netz dans gestenBruecke.eingabeAus |
| 22 | netz.2 | `ROW.ketten.bereichsstufe` | gelesen_ohne_wirkung | S | Stufe passée à vorschau ; exécution seule au niveau 4 : E |
| 23 | netz.3 | `RoW.kette.sollGlied` | gelesen_ohne_wirkung | S | fait au Halter quand l'Ampel est rouge |
| 24 | netz.3 | `RoW.profilziel.soll` | gelesen_ohne_wirkung | S | écart → cloche |
| 25 | netz.3 | `RoW.bedingung.soll` | gelesen_ohne_wirkung | S | dépassement → alarme au Halter |
| 26 | netz.3 | `RoW.ablauf.fristgerecht` | gelesen_ohne_wirkung | S | resserrer les Fristen |
| 27 | netz.3 | `frist.einheit` | gelesen_ohne_wirkung | S | unité de la Frist alignée sur le catalogue |
| 28 | netz.3 | `frist.mitarbeiterwelt` | nie_gelesen | M | Fristen évaluées côté serveur |
| 29 | netz.3 | `autonomie.verlauf` | gelesen_ohne_wirkung | S | envoyer la Meldung hors hotfix Lesbar |
| 30 | netz.3 | `autonomie.stufe.leitstand` | nie_gelesen | S | lire la Stufe avant option() |
| 31 | netz.3 | `ROW.regelschleife.stufe` | nie_gelesen | S | schleifeSchritt lit la Stufe |
| 32 | netz.3 | `ROW.anforderungErfuellt.stufe` | nie_gelesen | S | Regler, standard = 4 d'aujourd'hui |
| 33 | netz.3 | `ROW.stundenAbgleich.stufe` | nie_gelesen | K | mesure des heures : V11, rien n'est écrit |
| 34 | netz.3 | `ROW.abwesenheitErsatz.stufe` | nie_gelesen | S | Stufe 3 : Einplanen proposé |
| 35 | netz.3 | `ROW.notationFakten.stufe` | nie_gelesen | K | Schutz bewusst, plafond 3 (notation à 1 dans V6.notation) |
| 36 | netz.3 | `ROW.notationImRang.plus` | gelesen_ohne_wirkung | E | poids PLUS de la Notation : évaluation de personnes |
| 37 | netz.3 | `ROW.leitstand.autonomieMelden` | gelesen_ohne_wirkung | S | compter après exécution réelle |
| 38 | netz.3 | `ROW.monatsLernen` | nie_gelesen | E | Soll mensuel fixé seul au niveau 4 |
| 39 | netz.3 | `ROW.planLvGlocke` | nie_gelesen | S | 1 Glocke, 2 Vorschlag ; plus haut non (Geld) |
| 40 | netz.3 | `ROW.nachziehen` | nie_gelesen | S | Regler « Planänderung zieht Module nach », standard automatique |
| 41 | netz.3 | `ROW.szenarioUebernahme` | nie_gelesen | K | documenter : reste à 3 |
| 42 | netz.3 | `ROW.prognoseFoto` | nie_gelesen | M | cron (n3:q2_reste_1213) |
| 43 | netz.3 | `ROW.einstellenStufe` | gelesen_ohne_wirkung | K | bewusst : affichage seul |
| 44 | netz.3 | `R.selbststaendigkeit.verhalten` | nie_gelesen | S | Befund-Aktion lit la Bereichsstufe |
| 45 | netz.3 | `R.band.stufe4und5` | gelesen_ohne_wirkung | S | niveau 3 attend le Ja ; 4 et 5 : E |
| 46 | netz.3 | `R.band.stufe1und2` | gelesen_ohne_wirkung | S | niveau 2 avec bouton Ja, 1 informe |
| 47 | netz.3 | `R.verhalten.befundAktion` | nie_gelesen | S | Befund-Aktion reçoit la Stufe |
| 48 | netz.3 | `row.lot09.ereignisStufe` | nie_gelesen | M | Stufe lue dans les Abläufe serveur d'événement |
| 49 | netz.3 | `row.lot09.bandStufe4` | gelesen_ohne_wirkung | E | limite (heures, montant) du niveau 4 |
| 50 | netz.3 | `row.lot09.modulVerhalten` | nie_gelesen | S | Modul-Vorschläge liés à une Stufe |
| 51 | netz.2 | `row.lot09.ksWaechter` | server_ignoriert | M | Kraftstoff-Glocke serveur lit autopilot_stufen_lesen |
| 52 | netz.3 | `waechter_uhr.uebernommen` | gelesen_ohne_wirkung | M | waechter_uhr_ticken appelle les familles uebernommen |
| 53 | netz.2 | `read_from.planung=tables (ks-schaetz-waechter)` | server_ignoriert | M | plan_wochen_lesen pour read_from.planung=tables |
| 54 | netz.2 | `row.ln.mail` | nie_gelesen | E | envoi de LN au client |
| 55 | netz.2 | `row.ln.offenbach` | nie_gelesen | E | Rücklauf vers einsatz_zur_rechnung : facture |
| 56 | netz.2 | `row.ln.kwFehlt` | nie_gelesen | S | niveau 3 : brouillon de LN ; niveau 4 : E |
| 57 | netz.2 | `row.fuhrpark.fristen` | nie_gelesen | M | ticks Fuhrpark liés à autopilot_darf |
| 58 | netz.2 | `row.material` | nie_gelesen | M | Mietende/Mindestbestand serveur (PSA : fait en V6.verw.3b) |
| 59 | netz.2 | `row.projekte.lv` | nie_gelesen | E | Nachtrag : argent |
| 60 | netz.2 | `row.verwaltung.bg` | nie_gelesen | K | BG-Anzeige : données de santé, jamais dans un brouillon |
| 61 | netz.2 | `row.zwilling.kette` | nie_gelesen | M | Edge-Funktion de la Kette |
| 62 | netz.2 | `row.plan.stufe1` | gelesen_ohne_wirkung | M | autopilot_darf('plan', 1) informe |
| 63 | netz.2 | `row.terrain.a1` | gelesen_ohne_wirkung | M | échelonner la cloche terrain |
| 64 | netz.2 | `row.terrain.a2Vollzug` | server_ignoriert | M | revérifier _darf(4) au Vollzug |
| 65 | netz.2 | `row.terrain.ohneLeser` | server_ignoriert | M | _darf rend false sans lecteur, comme geld |
| 66 | netz.2 | `row.terrain.stufe3` | gelesen_ohne_wirkung | M | chemin Ja pour anforderung_schliessen |
| 67 | netz.2 | `row.geld.lexoffice45` | nie_gelesen | K | Schutz : plafond visible par gesteGrenzeText |
| 68 | netz.2 | `row.geld.abgleich` | nie_gelesen | E | Abgleich Geld |
| 69 | netz.2 | `row.geld.erledigt` | server_ignoriert | M | geld_autopilot_darf(4) dans geld_autopilot_erledigt |
| 70 | netz.2 | `row.komm.stufe5` | gelesen_ohne_wirkung | K | aucune règle ne demande 1 ou 5 |
| 71 | netz.2 | `row.komm.abwesendStufe3` | gelesen_ohne_wirkung | M | rappel à l'Anbieter en cas d'absence |

## LOT 31 · V6.netz.3 « frist.einheit » branché ; classement S vérifié à la source

- **Branché**, sous la clé neuve `vernetzung:frist_einheit_1217` (AUS : rien ne change) :
  - `zwillingRegler/leitstand/fristenWirken.js#fristWirkt` : une Frist réglée dans une autre unité que celle attendue ne retombe plus sans bruit sur la valeur du code quand la conversion est exacte : Tage → Std. (× 24), et Std. → Tage seulement pour un multiple de 24. Werktage ↔ Tage : jamais, car un Werktag n'est pas un nombre fixe de jours ; la valeur d'hier reste.
  - onglet « Fristen » (`ReglerVoll.jsx`, 3 lignes changées sur place, aucune ajoutée) : pour un élément du catalogue, l'écran n'offre et n'enregistre que l'unité du catalogue. Un élément libre garde les trois unités.
  - Banc `zwillingRegler/__tests__/frist-einheit-1217.test.js` 3 : AUS identique (même objet rendu), conversions exactes seulement, unité du catalogue à l'écran et à l'enregistrement. Voisins Fristen, Regler et Leitstand : 17 fichiers, 139/139 en UTC et en Europe/Berlin. Build : 139, `dist/` factice.
- **Classement S du LOT 30, vérifié à la source** (la dissection date d'avant certains lots) :
  - lignes 5 et 10 (Signal-Regler, Fuhrpark du navigateur) : **déjà branchées** par `fuhrpark/reglerSeuils.js` (lot T6a-bis, clé `zwilling:signal_regler_1204`) ; K. La phrase « Der Fuhrpark im Browser warnt weiter mit den Standardwerten » de `signalRegler.js` est périmée. Elle n'est pas changée ici, parce qu'avec la clé AUS l'app doit rester identique ; noté pour la coordination.
  - ligne 18 (RW4, niveaux relus après réglage) : **déjà branchée** par la Vernetzung V2 (`autopilotKarteGekommen` relit à chaque carte, `autopilotNachReglung` après un Ja) ; K.
  - ligne 1 (projekte sans lecteur de niveau) : couverte par V6.projekte (LOT 29), gestes à 1 ; K.
  - ligne 50 (Bandaktion niveaux 3, 4 et 5 identiques) : le niveau 3 « exécute après accord » est une décision écrite (Z1, confirmée par C, en-tête de `bandHandeln.js`) ; E.
- **Bilan du classement** : S 24 restantes (une faite), M 19, E 14, K 13 ; total 71 avec la ligne faite.

## LOT 32 · V6.netz.3 « ROW.leitstand.autonomieMelden » et « autonomie.verlauf » — le clic qui navigue n'est plus une exécution

- **Constat** : dans `Leitstand.jsx` et `LeitstandPremium.jsx`, le clic sur une option d'exception ne fait que NAVIGUER (`onGehZu`), mais il était déclaré « ausgefuehrt » / « korrigiert » à `zwilling_autonomie_melden` (sauf sous `hotfix:lesbar_1215`). Ce verlauf débloque les niveaux au-dessus de 2 (`ReglerSeite.jsx`) sans qu'aucune exécution ait eu lieu.
- **Branché**, sous la clé neuve `vernetzung:autonomie_beleg_1217` (AUS : la règle d'avant, `!lesbarAn()`) :
  - nouveau `zwillingRegler/leitstand/autonomieBeleg.js#autonomieKlickMelden()` ;
  - dans les deux composants, la condition de la déclaration est changée sur place. L'import est posé sur une ligne d'import existante, sans aucune ligne ajoutée : la garde `kette-kopf-1215` ⑥ épingle `LeitstandPremium.jsx` à 236 lignes. Dans `Leitstand.jsx`, il prend la place de l'import de `lesbarAn`, devenu inutilisé (lint).
- **Choix** : les deux lignes de la dissection se contredisent : « autonomie.verlauf » demande de déclarer même sous lesbar, et « autonomieMelden » demande de ne compter qu'une exécution réelle. Je retiens la seconde. Une navigation n'est pas une exécution ; tant qu'aucune exécution réelle n'est déclarée là où elle a lieu, les niveaux au-dessus de 2 restent fermés, ce qui est le sens prudent. Déclarer l'exécution réelle (preuve au Verlauf, comme `hebelBelegLesen`) demande une lecture serveur : M.
- **Bancs** : `zwillingRegler/__tests__/autonomie-beleg-1217.test.js` 3 : AUS = `!lesbarAn()`, AN = jamais déclaré, garde de source sur les deux composants. Voisins (les bancs qui rendent les deux Leitstand, et les gardes qui citent `Leitstand.jsx` : design, entlasten, engpass, porte3, a11y sombre, vues du Planspiel) : 26 fichiers, 300/300 en UTC et en Europe/Berlin. Un premier passage a trouvé la garde des 236 lignes ; corrigé. Build : 139, `dist/` factice.

## LOT 33 · V7 — l'événement de fin devient un départ (clé `vernetzung:ereignis_1217`)

- **Registre** (généré, `scripts/vernetzung/ereignisse-bauen.mjs --check`) : 419 suites du catalogue unique, depuis 324 Abläufe vers 257.
  - `src/lib/vernetzung/ereignisse.gen.js` : dernier pas de chaque Ablauf (ENDE) ; pour chaque suite, son premier pas et sa marque paie (FOLGEN_ROH, en tableaux : 58 kB, 10,5 kB gzip). Les prédécesseurs (« EREIGNISSE » de la spécification) se relisent par `ereignisseFuer`. Les textes des signaux de fin restent au serveur.
- **Client** (`src/lib/vernetzung/ereignis.js`, réexporté par `wirkung/index.js` : il vit dans le morceau `wirkung`, sans aucun asset de plus) :
  - `ereignisMelden({ art, ref, ablauf, ausgeloestVon })` : chaque suite passe par l'exécuteur commun `stufeHandeln` (V5), avec `ausgeloestVon` = l'Ablauf qui finit, donc l'héritage de V4 s'applique. ≥ 4 démarré (ordre avec délai d'Einspruch, Rückgängig), 3 demandé, 2 proposé, 1 signal, 0 rien. Paie : jamais (V11). Domaine non branché : « ohne_geste ».
  - `ablaufEndeMelden(ordre)` : appelé par `ausfuehren.js#auftragAusfuehren` après un ordre exécuté, sans attendre et sans changer le résultat ; il ne signale que si le pas était le dernier de son Ablauf. Clé AUS : aucun import, aucun appel.
  - `leser.js` : `EREIGNIS_SCHALTER`, `ereignisAn()` (exécuteurs V5 et clé V7).
- **Serveur** : migration ÉCRITE et générée `20261217120600_vernetzung_ereignis.sql` et son inverse ; **pas appliquée**.
  - `vernetzung_folgen` (419 suites, avec le signal de fin) ;
  - journal `vernetzung_ereignis` (une ligne par Ablauf, référence et suite) ;
  - `vernetzung_ereignis_an()` ;
  - `vernetzung_ereignis_melden(art, ref, ablauf, ausgeloest_von)` : Geschäftsführung ; niveau hérité par `vernetzung_stufe` ; clé AUS → `{ aus: true }`, rien n'est écrit.
  - ETAT-CIBLE.json : l'entrée de la clé (null) ; manifeste : 34 écarts rangés sous « ausstehend » par `scripts/db-manifest-ausstehend.mjs --schreiben` ; `vertretung-pglite` : la migration ajoutée à la liste épinglée.
- **Choix** :
  - Nom de la RPC : la spécification disait `zwilling_ereignis_melden(text, text, text, text)`. Ce nom existe déjà (20261213661000, `(text, text, text, text, date default null)`), et un appel à quatre textes serait ambigu. D'où `vernetzung_ereignis_melden`.
  - « Le moteur du Netz lance le Vorgang suivant » : les Abläufe du catalogue n'ont pas d'id dans le moteur du Netz (`tagesbericht_ablaeufe`) ; le moteur des Abläufe du catalogue, ce sont les exécuteurs communs de V5. Le départ passe donc par `zwilling_auftrag_anlegen`, qui revérifie le niveau et la clé du domaine.
  - Le serveur journalise et calcule ce que chaque suite commande ; le départ réel reste celui de l'exécuteur, qui plafonne par le geste. La plupart des gestes du catalogue sont à 1 (V6) : leurs suites donnent un signal, rien de plus, tant qu'un lot ne leur donne pas un exécuteur et un Rückgängig.
  - Seule la fin d'un Ablauf exécutée par un ordre du Zwilling est observée. Une fin faite à la main sera branchée par les lots V8 (E1).
- **Bancs** :
  - `ereignis-v7.test.js` 6 : registre généré et conforme au catalogue (419) ; clé AUS : aucun appel ; niveaux 2, 3, 4 → proposé, demandé, démarré, et 1 → signal ; rejeu : un seul ordre ; paie jamais ; journal absent sans effet ; seul le dernier pas d'un ordre exécuté lance la suite.
  - `ereignis-v7-pglite.test.js` 4 : table = registre ; clé AUS ; niveaux 2, 3, 4 hérités (ligne propre de la suite) ; paie ; rejeu ; Mitarbeiter 42501 ; garde t12 ; aucun DELETE ; inverse.
  - Les deux en UTC et en Europe/Berlin.
- **Vérifications** : `src/lib/vernetzung` et `vertretung-pglite`, 31 fichiers, 231/231 en UTC et en Europe/Berlin ; importeurs de `ausfuehren.js` (Mein Zwilling) 47/47 dans les deux fuseaux ; `node scripts/db-manifest.mjs vergleich` : 0 écart non accepté. Build : 139 assets (`wirkung` : 200,8 kB, chargé à la demande sous clé), `dist/` factice.
- **Suite complète** : le passage par quarts (UTC) a été arrêté par la limite de 2 h de la tâche avant la fin du quart 1. Aucun verdict de suite complète ne peut donc être rendu d'ici ; les vérifications sont ciblées (bancs du lot, voisins, importeurs).

## LOT 34 · V8 · socle — les trous qui sont des données ; plafond « kreis » pour V7

- **Correctif de V7, trouvé en préparant V8** : le catalogue contient 20 composantes cycliques (24 boucles à deux, comme « Nachtrag einreichen ↔ entscheiden »). Au niveau 4, avec des exécuteurs, le Melder de V7 tournerait sans fin dans ces boucles.
  - `ereignisse.gen.js` : chaque suite qui revient vers son déclencheur est marquée « kreis » (54 suites). La migration V7 (20261217120600), déjà annoncée, reste identique octet pour octet ; le générateur le vérifie.
  - `ereignis.js` : une suite « kreis » est plafonnée à 3 (`KREIS_DECKEL`), jamais seule ; un Ja humain casse la boucle.
  - `ausfuehren.js#stufeHandeln` accepte un plafond de l'appelant (`deckel`, optionnel ; sans lui, rien ne change).
  - Côté serveur, le même plafond est posé par la migration V8 (colonne `kreis`).
- **Socle V8** (`scripts/vernetzung/luecken-bauen.mjs --check`, une clé par domaine `vernetzung:luecken_<domaine>_1217`, toutes AUS) :
  - 681 trous hors paie. Sont des données : **18 suites ajoutées** (E1 avec cible) et **134 fins de chaîne confirmées** (E4 sans suite au catalogue).
  - Écartés (18 trous, 10 couples), raison dite dans `docs/ablaeufe-1217/V8-LUECKEN.md` : déjà au catalogue (7), A = B, paie (V11), échange de service (`TAUSCH_AUTO_FREIGEGEBEN = false`, décision de la propriétaire), et les paires qui referment une boucle (`lehreFesthalten` ↔ `baustellenende`, `ersatzVorbereiten` → `ersatzAbgelehnt`).
  - **Restent 503 trous de code**, listés un par un et par lot dans `V8-LUECKEN.md` : E1 sans cible 255, E2 (tic serveur) 112, E3 (cloche) 136.
  - Client : `luecken.gen.js` (9 kB) ; `ereignis.js#folgenVon` y ajoute les suites V8 sous la clé du domaine du trou ; `kettenende(ablauf)` ; `istEnde` connaît le dernier pas d'un Ablauf qui n'a de suite que par V8. `leser.js` : `lueckenSchalter`, `lueckenAn`.
  - Serveur : migration ÉCRITE `20261217120700_vernetzung_luecken.sql` et son inverse, **pas appliquée**, à appliquer **après** 20261217120600. Elle pose `vernetzung_folgen.luecke` et `.kreis`, la table `vernetzung_kettenende` et `vernetzung_luecken_an` ; `vernetzung_ereignis_melden` est redéfinie (garde de la clé, plafond « kreis »).
  - ETAT-CIBLE.json : 10 entrées (null) ; manifeste : 12 écarts rangés par le script, `vergleich` à 0 ; `vertretung-pglite` : migration ajoutée à la liste.
- **Bancs** :
  - `luecken-v8.test.js` 3 : socle généré conforme (trou d'origine, hors catalogue, hors paie et échange, aucune boucle ; E4 sans suite) ; clés par domaine (AUS rien, AN ce domaine seulement, sans V7 rien) ; une suite ajoutée part comme une suite du catalogue.
  - `luecken-v8-pglite.test.js` 3 : données = générés ; clé du domaine ; plafond « kreis » au niveau 4 ; garde t12 des 10 clés ; aucun DELETE ; inverse.
  - `ereignis-v7.test.js` 7 (+1 : « kreis » plafonné à 3, et le marquage vérifié pour les 419 suites) ; `ereignis-v7-pglite.test.js` 4 : il compte les seules suites du catalogue.
- **Vérifications** : `src/lib/vernetzung`, `vertretung-pglite` et les importeurs de Mein Zwilling, 35 fichiers, 285/285 en UTC et en Europe/Berlin ; `db-manifest vergleich` : 0 écart non accepté. Build : 139 assets (`wirkung` : 209,7 kB), `dist/` factice.

## LOT 35 · Synchro avec la pose : aucun import dynamique de la Vernetzung

- Repris de la pose : `f1f95502a6` (cherry-pick ; `lauf.js` importe `wirkung/index.js` statiquement).
- `ausfuehren.js` : le Melder de V7 (`ablaufEndeMelden`) est importé statiquement. Il n'y a plus aucun import dynamique de la Vernetzung. Clé AUS : rien n'est appelé.
- Messages de la coordination lus en retard (de 23:56 à 07:05 UTC) : le recadrage (le plafond d'un pas = ce que le code permet) est accepté. V6.reprise passe avant les lots de code V8.
- **Bancs** : `src/lib/vernetzung`, `vertretung-pglite` et Mein Zwilling, 35 fichiers, 285/285 en UTC et en Europe/Berlin. Build : 138 assets (plus de morceau `wirkung` séparé), `dist/` factice.

## LOT 36 · V6.reprise · verw — le plafond d'un pas = ce que le code permet

- **Base** : avance rapide sur `reprise/pose-1217-f` @ 4ba4e0e177 (ma branche y était déjà contenue).
- **Règle** (recadrage de la Chefin, 06:05 UTC) : plafond 1 seulement pour une impossibilité technique (état de la fenêtre, App.jsx) ou légale (Art. 9, signature, fait physique). Tout pas qui a une porte d'écriture reçoit un exécuteur jusqu'à 4 avec Rückgängig, sinon 3 avec Ja. La prudence, c'est le niveau réglé du Regler.
- **verw : 180 gestes ; plafonds avant → après : 1 : 142 → 129 · 2 : 11 → 11 · 3 : 21 → 25 · 4 : 6 → 15.**
- **Exécuteurs ajoutés, jusqu'à 4, avec Rückgängig** :
  - `re.module` : `rechte_setzen`, une case ; Rückgängig = la case inverse.
  - `re.jeKonto` : `rechte_je_konto_geben` ; Rückgängig = `rechte_je_konto_beenden`.
  - `st.arbzg` : `arbzg_regelung_setzen`, relu juste avant ; Rückgängig = la valeur d'avant.
  - `st.regelung` : `vertrag_kontingent_regelung_setzen`, une clé ; Rückgängig = la valeur d'avant.
  - `dokumentTypPflichtUmschalten` (×2) ; Rückgängig = la cible inverse.
  - `funktionenSetzen` (×2) ; Rückgängig = la liste d'avant, lue avant l'écriture.
  - `schulungSpeichern` (l'argent n'est plus une raison de plafond) ; Rückgängig = `schulungLoeschen`.
- **Exécuteurs ajoutés, jusqu'à 3 (Ja), sans rückweg** :
  - `dokumentEndgueltigLoeschen` (×2) et `dokumentRegister.dokumentTypEndgueltigLoeschen` ;
  - `urlaubEinheitUmstellen` (tous les comptes d'un coup).
- **Raisons réécrites, techniques ou légales** :
  - Stammdaten (paramètres, Bundesland, Sperrregel, Schreibrechte, Vorschau-Horizont, Entfernen et ses suites, Lohn-Meldung) : « Wird in der Stammdaten-Fiche des offenen Fensters gespeichert (setStammdaten, App.jsx) ». J'ai vérifié chacun : `setStammdaten`, `mutiereStammdaten`.
  - Speicher « alle freigeben » : les listes sont calculées par la vue.
  - AU-Dateien : Art. 9.
  - Plansperre : la ligne de la matrice est calculée par `PlansperreJeFunktion`.
  - Richtigstellung : la valeur juste, seul un humain la connaît.
  - NK `ursache`, `sofortmassnahme`, `korrektur`, `wirksamkeit` : raison dite (le contenu est humain), niveau 2.
  - `dc.vorschlaegeAuto` : gouverné par l'écouteur, qui lit le niveau.
- **Décisions E pour la coordination, avec recommandation** :
  - `demo.reset` (Werks-Reset : efface tout). Recommandation : plafond 1, le garder comme raison légale ou contractuelle de mise en service.
  - `rg.annehmen` (accepter un Rückgängig proposé). Recommandation : 3 avec Ja, quand l'offre de toast aura une porte serveur ; aujourd'hui, elle vit dans la fenêtre.
  - `dc.wiederherstellen` (Datencenter). Recommandation : 3 avec Ja ; aucun fait ne dit qu'une suppression était une erreur.
- **Bancs** :
  - `wirkung-verw-reprise.test.js` 6 : chaque porte factice, l'exécution et le Rückgängig, les plafonds 4 et 3, et plus aucune raison de prudence à 1 ou 2.
  - Bancs verw 1a, 1d, 2bc, 3a, 3b et 3c mis à jour (comptes et raisons).
  - `src/lib/vernetzung` : 220/220 en UTC et en Europe/Berlin. Build : 139 assets, départ inchangé (aucun code de la Vernetzung dans index ni vendor-start), `dist/` factice.

## LOT 37 · V6.reprise · plan.r1 — les pas plan à porte de module

- **Découpage** (mon choix) : plan compte 271 gestes. Je le traite en deux lots :
  - r1 (ce lot) : les pas qui passent par une porte de module ;
  - r2 : les pas dont la trace mène à App.jsx (Erlös, Rechnungen, Zugänge, Versand WhatsApp, Kraftstoff, LN klassisch) et les 5 `befehle.*`.
- **Plafonds avant → après** : 1 : 270 → 232 · 2 : 0 → 8 · 3 : 1 → 18 · 4 : 0 → 13.
- **Fichier neuf** `wirkung/planReprise.js`. plan.js l'importe (1 import et 3 lignes de fusion) : un exécuteur sans plafond nommé monte à ce que le code permet (`gesteDeckel`).
- **Exécuteurs à 4, avec Rückgängig** :
  - Aufgabe zuweisen et Entscheidung übernehmen : `todoSpeichern`, défaits par `todoLoeschen` ;
  - Aufgabe prüfen et Prüfung aufheben : l'un défait l'autre ;
  - Unteraufgabe : la case cochée revient à son état ;
  - Organisation vorschlagen et akzeptieren : défaits par `todoOrganisationZurueckziehen` ;
  - Ziel anlegen : défait par `zielLoeschen` ;
  - Bericht archivieren et wiederherstellen : l'un défait l'autre ;
  - Entscheidung vertagen : défaite par `entscheidungAufschubZuruecknehmen`, avec le `lfd` rendu ;
  - Rückmeldung validieren : défaite par `rueckRepository.zuruecknehmen` ;
  - Anforderung stellen (RPC `team_anforderung_*`) : défaite par `zurueckziehen`.
- **Exécuteurs à 3 (Ja)** :
  - Aufgabe : Status (×2), löschen, kommentieren ;
  - Organisation zurücknehmen ;
  - Ziel : prüfen, löschen ;
  - Bericht : Status, löschen ;
  - Entscheidung : Aufschub zurücknehmen, zurücknehmen ;
  - Steuerfall : Antwort zurücknehmen ;
  - Rückmeldung zurücknehmen ;
  - Planungsfall erledigen ;
  - Wochenbestätigung zurücknehmen (porte de la Bestätigung ; la paie n'est pas touchée) ;
  - Anforderung zurückziehen ;
  - Genehmigung zurücknehmen.
- **À 2 (le contenu n'est connu que d'un humain, ou il remplit tout un formulaire)** :
  - Steuerfall beantworten ;
  - Adressen erfassen ; Distanz korrigieren ;
  - Gewichte (Barem) ; GF-Leitlinien ;
  - Gesprächstermin anlegen et verschieben (la porte demande l'heure) ;
  - LN-Klärung beantworten.
- **Restent à 1, raison technique ou légale** :
  - Krankmeldung (×3) : Art. 9.
  - Präsenz, Durchführung, Check-in korrigieren (×7) : fait constaté sur place.
  - Abwesenheit entscheiden, Urlaubsänderung : la porte exige le Schreiber de la fenêtre (« Diese Tür schreibt nie allein »).
  - Plan an alle senden (×8) : `planAnAlleSenden` exige `setMsgs` et `setWaState`.
  - Erinnerung der Unbestätigten : la porte ne monte que l'échelon.
  - Rückmeldung erfassen, Ablehnung korrigieren : réponse arrivée par téléphone ou WhatsApp, un canal que le Zwilling n'a pas.
  - Anhang : un fichier choisi sur un appareil.
  - Gelesen, gesehen : le fait de lire.
  - Bericht hochmelden et Ziel rückmelden : c'est le geste de l'Abteilung, au nom de qui le Zwilling n'écrit pas.
  - Geo-Matrix : calculée par le service de cartes, dans la fenêtre.
  - Import : le fichier est dans l'aperçu de la fenêtre.
  - « per WhatsApp gesendet » : le fait d'avoir envoyé.
  - Tausch : le code verrouille le Tausch automatique (`TAUSCH_AUTO_FREIGEGEBEN = false`).
  - Les actes du Mitarbeiter dans son portail ne changent pas.
- **Bancs** :
  - `wirkung-plan-reprise.test.js` : 5 tests ;
  - `wirkung-plan-1` : comptes ajustés ;
  - `src/lib/vernetzung` : 225/225 en UTC et en Europe/Berlin.
- **Build factice** : 139 assets, reel 0 ; aucune ligne de la reprise dans index ni vendor-start.
- Aucune migration.
- La fiche `vernetzung-wirkung-1217.md` reçoit aussi l'entrée V6.reprise, oubliée au LOT 36.

## LOT 38 · V6.reprise · plan.r2 — les pas d'App.jsx et les befehle.*

- **Base** : merge de `reprise/pose-1217-f` @ f911167e91 (commit 0f69f66580), puis `npm ci`.
- **Plafonds de plan après r1 et r2** : 1 : 221 · 2 : 10 · 3 : 23 · 4 : 17. verw : 16 à 4 (Schreibrecht en plus).
- **Méthode** : j'ai lu dans App.jsx chaque handler cité par le KATALOG (`beleg`). Presque tous écrivent par un setter de la fenêtre : `setFin` (Erlös, Kostenmodell, Rechnungen), `updateWeek`/`mut` (Rechnungs-Nr., Adresse, LN-Haken), `setStammdaten` (Kraftstoff-Parameter), `setLnState`, `setIst`, `setAbschluss`, `setRechnreg`, `setQualis`, `setAntraege` (le Schreiber de l'abwesenheitTor), `setP` (Zwilling übernehmen), FileReader (Import). Plafond technique 1, raison dite.
- **Exécuteurs neufs** :
  - à 4 avec Rückgängig :
    - Strategie, deux écrans pour le même geste (`baremRepository.wechseln`, relu avant ; la précédente revient). « benutzerdefiniert » et une stratégie inconnue sont refusées, comme dans App.jsx.
    - LN-Dossier : Phase setzen ↔ zurücknehmen.
    - Schreibrecht umschalten : `rechte_setzen` par `schreibListeSetzen`, partagé avec verw `st.schreibrechteSetzen`. Gardes de StammdatenSchirm : seulement si `rechteGeladen()`, sinon refus (les droits vivent alors dans les Stammdaten de la fenêtre) ; master toujours dedans ; `schreibRechteFehler` (la Geschäftsführung garde l'écriture).
  - à 3 (Ja) : WA-Bestätigung zurücknehmen ; LN-Phase zurücknehmen ; Plankonflikt entscheiden ; Nachtrag einreichen et entscheiden (la commande `nachtragEinreichen`, qui relit le Nachtrag du magasin et juge les droits avec le `drole` du contexte).
- **Raisons nouvelles (techniques ou légales)** :
  - Zugänge (aktiv, löschen, einladen, Rollen) : `callAdmin` vit dans la fenêtre et y gère le Vorführmodus (`demoAdmin`). Un exécuteur appelant admin-accounts en direct passerait outre le mode démo.
  - Passwort (zurücksetzen, ändern) : le Zwilling ne connaît ni ne donne un mot de passe.
  - Inventar zählen, Material ausgeben, Durchführung (befehl) : fait constaté sur place.
  - Assistent, Josan, Relais : leurs portes sont construites dans la fenêtre (semaines, `updateWeek`).
  - Optimierung ablehnen : le Zwilling ne refuse pas sa propre proposition.
  - Fahrgemeinschaft (befehl) : la proposition vient de la vue ; plafond 2.
  - Tank-Anfrage : c'est l'acte du Mitarbeiter.
- **Décision E pour la coordination, avec recommandation** : sortir `callAdmin` dans un module, avec le Vorführmodus, sans ajouter une ligne à App.jsx (la fenêtre garde son appel). Cela permettrait : Zugang aktiv/inaktiv et Rollen (vorher_droles) à 4 ; einladen et löschen à 3 ; Passwort reste à 1. Recommandation : le faire dans un lot à part, sous une clé AUS, avec le banc du Vorführmodus.
- **Bancs** :
  - `wirkung-plan-reprise` : 9 tests, dont 4 pour r2 ; plus aucune raison sous 4 hors de la liste nommée ;
  - `wirkung-plan-1` et `wirkung-verw-3c` : ajustés ;
  - `src/lib/vernetzung` : 229/229 en UTC et en Europe/Berlin.
- **Build factice** : 139 assets, reel 0 ; le code de la reprise est dans `geteilt-spaet`, pas au départ.
- Aucune migration.

## LOT 39 · V6.reprise · terrain

- **Plafonds** : 1 : 78 → 72 · 2 : 0 → 1 · 3 : 0 → 3 · 4 : 0 → 2.
- **Commun** : `zeilenGesten` (zeilen.js) fait comme plan. Un exécuteur sans plafond nommé monte à ce que le code permet. Aucun domaine n'utilisait encore `sonder`, donc l'existant n'est pas touché.
- **Fichier neuf** `wirkung/terrainReprise.js`. terrain.js passe la table à `zeilenGesten` (1 import, 1 ligne).
- **À 4 avec Rückgängig** :
  - QM-Freigabe : `freigabeErteilen`, défaite par `freigabeZurueckziehen` ;
  - interrupteur « Meldungen an die GF » (RPC `autopilot_terrain_1214_meldung_gf_*`) : relu avant, la valeur d'avant revient.
- **À 3 (Ja)** : LN freigeben, Zustand, Archiv (`dokumentAblage`). La porte rend `{ refus }` au lieu de lever : l'exécuteur lève, pour qu'un refus ne compte jamais comme fait.
- **À 2** : Korrektur d'un Dokument (le contenu).
- **Restent à 1, avec leur raison** :
  - Zeitbefund (Präsenz qualifizieren, Ist-Zeit, Durchführung, Korrektur) : fait constaté sur place ;
  - Abwesenheit über einen Zeitraum : fait, et Art. 9 pour la maladie ;
  - Folge-Aufgabe : tourne déjà seule (`zeitMeldung/folge.js`) ;
  - Akte, Checkliste, Kontrolle vorbereiten, Akte wählen : calculés sur le plan et les Kästen de la fenêtre (`PhaseCSchirme`) ;
  - Versand et Rückgabe d'un Dokument : la Vorlage (Gabarit) vient de la vue ;
  - Unterschrift, Abzeichnen, PSA-Unterschrift : jamais faits à la place de quelqu'un ;
  - Einspruch : l'acte du Mitarbeiter ;
  - les 48 actes du Mitarbeiter : inchangés.
- **Bancs** :
  - `wirkung-terrain-reprise` : 3 tests ;
  - `wirkung-terrain` : ajusté ;
  - `src/lib/vernetzung` : 232/232 en UTC et en Europe/Berlin.
- **Build factice** : 139 assets, reel 0 ; le code est dans `geteilt-spaet`.
- Aucune migration.

## LOT 40 · V6.reprise · res (Fahrgemeinschaft, Fuhrpark, Kraftstoff, Material, Unterkunft)

- **Plafonds** : 1 : 162 → 68 · 2 : 0 → 26 · 3 : 0 → 54 · 4 : 0 → 14.
- **Fichier neuf** `wirkung/resReprise.js`, avec 128 surcharges. res.js passe la table à `zeilenGesten` (1 import, 1 ligne).
- **À 4 (paires inverses)** :
  - FG : einsteigen ↔ aussteigen, löschen ↔ wiederherstellen, Problem geklärt ↔ wieder öffnen ;
  - Kraftstoff : Beleg prüfen ↔ Prüfung wieder öffnen, Aufrechnung an ↔ aus, Tankbeleg löschen ↔ wiederherstellen ;
  - Fuhrpark : Abzug vorschlagen ↔ zurückziehen (la porte de la paie, `fuhrparkAbzugTuer` ; aucun calcul touché) ;
  - Material : Miete archivieren ↔ wiederherstellen ;
  - Unterkunft : Zuordnung beenden → wieder öffnen.
- **À 3 (Ja)** :
  - un champ d'un patch (`aendern(id, { feld: wert })`, jamais vide) : FG, Unterkunft, Vertrag, Zuordnung, Zahlung korrigieren, Regeln ;
  - les montants sont lus comme des nombres (« 41,90 » → 41.9) ;
  - Lexoffice : abgleichen, freigeben, erneut freigeben ;
  - Kraftstoff : annehmen, Freigabe korrigieren, Rückzahlung anfordern et wieder öffnen, Lohnabzug vorschlagen, Erinnern, Chat ;
  - Fuhrpark : Reparatur freigeben, löschen (Fahrzeug, Versicherung, Kfz-Kosten, Dokument), Protokoll widerrufen, Anfrage erledigen ;
  - Material : Baustellen-QR, Verbrauchsart, Inventar löschen, Rücknahmen, Verlust MA entscheiden, Bewegungen leeren ;
  - Unterkunft : belegen, freigeben, nachfassen, Schritt, Problem übernehmen et erledigen, Zahlungsplan, Klärung, löschen, Vertrag beenden.
- **À 2, raison technique** : la porte prend un objet entier de la vue (Fahrzeug, Vertrag, Formular, Vorschlag, liste d'Einträge), et un brouillon (`flach`) ne porte que des valeurs simples. Le Zwilling propose. Cela fait 23 pas, plus 3 dont le contenu n'est connu que d'un humain.
- **Restent à 1, avec leur raison** :
  - fait constaté sur place : Schaden, Panne, Ausgabe, Verbrauch, Rückgabe, Schlüssel, Führerschein, TÜV, Fahrer ausgefallen ;
  - fait du compte : Zahlung erfasst, Kaution, Rückzahlung eingegangen ;
  - Datei : Beleg, Fahrzeugdokument ;
  - clé Lexoffice : un secret ;
  - Dialog de la vue (`nachfassen`, `elMarkeSchalten`) ;
  - Demodaten : aucun Vorführtermin n'est enregistré ;
  - les actes du Mitarbeiter et ce qui tourne déjà seul : inchangés.
- **Décision E pour la coordination, avec recommandation** : permettre un brouillon structuré (objet JSON validé par la porte) à côté de `flach`. Les 23 pas « objet » pourraient alors monter à 3 ou à 4. Recommandation : un lot V9 à part, avec un schéma par porte, sous une clé AUS.
- **Bancs** :
  - `wirkung-res-reprise` : 3 tests, dont 9 paires inverses ;
  - `wirkung-res` : ajusté ;
  - `src/lib/vernetzung` : 235/235 en UTC et en Europe/Berlin.
- **Build factice** : 139 assets, reel 0 ; le code est dans `geteilt-spaet`.
- Aucune migration.

## LOT 41 · V6.reprise · komm (Chat, Team, Mitteilungen, Aufgaben, Glocke)

- **Plafonds** : 1 : 139 → 75 · 2 : 0 → 26 · 3 : 0 → 23 · 4 : 0 → 15.
- **Fichier neuf** `wirkung/kommReprise.js`, avec 100 surcharges. komm.js passe la table à `zeilenGesten` (1 import, 1 ligne).
- **Messages : brouillon au 2, envoi au 4** (recadrage).
  - « An alle » et Gratulation : `kommServer.alleSenden`, retirés par `teamServer.alleZurueckziehen` ;
  - Gruppe et Unterweisung : `gruppenServer.senden`, retirés par `zurueckziehen`.
  - L'id de la Nachricht est tirée une fois dans le brouillon (`neueAlleId`, `neueGruppenNachrichtId`) : un rejeu ne double rien. Texte vide : refus.
- **Ordnen à 4 (an ↔ aus)** : Chat archivieren, merken, stumm, anheften, Mitglieder d'une Gruppe (ajoutés ↔ retirés), Reaktion (emoji ↔ aucun).
- **Aufgaben** (portes de la Koordination) :
  - à 4 : selbst ou zugewiesen anlegen (défaite par `todoLoeschen`), prüfen ↔ aufheben, Organisation ↔ zurückziehen ;
  - à 3 : starten et erledigt melden.
- **À 3 (Ja)** : löschen, entfernen, archivieren (Postfach), erledigt (Erinnerung), Umfrage anlegen (au moins deux réponses) et beenden, Gruppe anlegen et verlassen, Schulung archivieren, Anforderungen erinnern.
- **À 2, raison technique** :
  - la porte exige l'identité du compte qui écrit (`ich`, `meinIch`, un `msg` objet) : DM, Postfach-Antwort, Fakt-Faden, weiterleiten, Team-Gruppe (dispoGruppe), Showroom-Übernahme ;
  - ou elle prend un objet de la vue : Profil, Vorschlag, Markierung, Schulung zuweisen, Aufräumen.
- **Restent à 1, avec leur raison** :
  - « gelesen » (le fait de lire) ;
  - Sprachnachricht (micro) ;
  - Push (l'autorisation de l'appareil) ;
  - indications personnelles : Status, Name, Stimme, Zusage, Bestätigung d'une Unterweisung ;
  - Mitteilungen : `setMsgs` de la fenêtre ;
  - Glocke : `NotificationBell` avec les données de la fenêtre ;
  - Fäden verschieben : PlanEdit ;
  - Check-in : fait constaté sur place ;
  - Bericht an die Leitung : l'acte de l'Abteilung ;
  - Demo.
- **Décision E pour la coordination, avec recommandation** : donner au Zwilling l'identité du compte de session (`ich`) par une porte de lecture. Les 13 pas « identité » pourraient alors envoyer et monter à 3 ou à 4. Recommandation : avec le lot V9 du brouillon structuré.
- **Bancs** :
  - `wirkung-komm-reprise` : 3 tests ;
  - `wirkung-komm` : ajusté ;
  - `src/lib/vernetzung` : 238/238 en UTC et en Europe/Berlin.
- **Build factice** : 139 assets, reel 0 ; le code est dans `geteilt-spaet`.
- Aucune migration.

## LOT 42 · V6.reprise · netz

- **25 gestes, tous à 1, sans exécuteur** : c'est voulu, et la raison est structurelle.
- Le domaine netz rassemble les commandes du Zwilling lui-même : le Josan-Assistent (la porte par laquelle un humain demande et dit Ja), les Daueraufträge et l'apprentissage (ce que le Zwilling a le droit de faire seul), le Netz-Motor (pause, reprise, décision de la direction) et les Regler du Netz (Eskalation, Verantwortung, Funktionslast).
- Le recadrage pose que la prudence est le niveau réglé du Regler. Si le Zwilling actionnait ses propres commandes, ce niveau ne freinerait plus rien. Ces commandes restent donc réglables, par un humain.
- **Fichier neuf** `wirkung/netzReprise.js`, avec deux raisons nommées : Assistent (8 gestes) et Regler (16 gestes). Une étape tourne déjà seule.
- **Bancs** :
  - `wirkung-netz-reprise` : 1 test ;
  - `wirkung-netz-geld` : raison ajustée ;
  - `src/lib/vernetzung` : 239/239 en UTC et en Europe/Berlin.
- **Build factice** : 139 assets, reel 0.
- Aucune migration.

## LOT 43 · V6.reprise · geld (Statistik, Smart)

- **Plafonds** : 1 : 40 → 9 · 2 : 0 → 7 · 3 : 0 → 10 · 4 : 0 → 14.
- **Fichier neuf** `wirkung/geldReprise.js`. geld.js passe la table à `zeilenGesten` (1 import, 1 ligne). L'argent n'est plus une raison de plafond.
- **À 4 (paires inverses)** :
  - Kostenmodell setzen ↔ zurücksetzen (×2) ;
  - Kosten zuordnen ↔ Zuordnung zurücksetzen (écran et befehl) ;
  - eigene Kosten löschen ↔ wiederherstellen ;
  - Leistungszeitraum setzen et übernehmen ↔ zurücksetzen ;
  - Wirtschafts-Regel : un champ, relu avant ; la valeur d'avant revient ;
  - Befund : Aufgabe verknüpfen ↔ trennen, abschließen ↔ wieder öffnen ;
  - Dossier : aufschieben, entscheiden (texte obligatoire, ×2) et Lösung bestätigen ↔ wieder öffnen.
- **À 3 (Ja)** : Zuordnungen zurücksetzen (au moins une id), Leistungszeitraum zurücksetzen, Entscheidung Status et umsetzen, Wirkung erfassen, Befund zurücknehmen, Dossier wieder öffnen, Wörterbuch annehmen (×2).
- **À 2** : la porte prend un objet de la vue (eigene Kosten, Datev, Entscheidung vorschlagen et korrigieren, Befund anlegen, Dossier anlegen ×2).
- **Restent à 1, avec leur raison** :
  - KI-Schalter et Relais stellen : commandes du Zwilling (comme netz) ;
  - Relais beantworten : la question est posée à un humain ;
  - Audit-Probe : fait constaté sur place ;
  - Momentaufnahme et alarmes : calculées par le Cockpit ouvert ;
  - ce qui tourne déjà seul.
- **Bancs** :
  - `wirkung-geld-reprise` : 3 tests, dont 9 paires et la Regel relue ;
  - `wirkung-netz-geld` : comptes de geld ;
  - `src/lib/vernetzung` : 242/242 en UTC et en Europe/Berlin.
- **Build factice** : 139 assets, reel 0.
- Aucune migration.

## LOT 44 · V6.reprise · ln (Postfach, Rechnung, Erlös)

- **Plafonds** : 1 : 47 → 11 · 2 : 0 → 14 · 3 : 0 → 14 · 4 : 0 → 8.
- **Fichier neuf** `wirkung/lnReprise.js` (41 surcharges). ln.js passe la table à `zeilenGesten` (1 import, 1 ligne). Les exécuteurs passent par les portes existantes ; aucun calcul de paie ni de facture n'est modifié.
- **À 4 (paires inverses)** :
  - Postfach : Erwartung bestätigen ↔ zurücknehmen, Ausnahme setzen ↔ zurücknehmen, KW schließen ↔ öffnen ;
  - Box akzeptieren ↔ Zuordnung aufheben ;
  - Rechnung bestätigen (mit Plan) ↔ aufheben ;
  - Kanal anheften (bascule) ;
  - Dossier-Phase setzen ↔ zurücknehmen.
- **À 3 (Ja)** : Klärung fragen (question obligatoire) et abschließen, Erwartung zurücknehmen, Priorität, KW öffnen, LN anfordern (destinataires en liste), Anfrage erledigen, Phase zurücknehmen, Erlös entfernen (au moins une Schicht), Nachtrag abrechnen (numéro obligatoire), Box-Zuordnung aufheben, Rechnung einem Zeitraum zuordnen, Rechnung aufheben (×2).
- **À 2** : la porte prend un objet de la vue (OBJEKT) ; Kanal senden et zurücknehmen (IDENTITAET : l'auteur est la personne connectée, cf. V9c) ; LN drehen (SEHEN : il faut voir le document).
- **Restent à 1, avec leur raison** : Zahlungseingang (fait du compte), fichiers (DATEI), Vorlage, gestes propres du collaborateur, Tankbelege (suivent l'autopilote Geld, inchangé).
- **Bancs** :
  - `wirkung-ln-reprise` : 3 tests (7 paires, champs obligatoires, raisons nommées) ;
  - `wirkung-ln-projekte-notation` : `fall` accepte des comptes par plafond (ln) ;
  - `src/lib/vernetzung` : 245/245 en UTC et en Europe/Berlin.
- **Build factice** : 139 assets, reel 0.
- Aucune migration.

## LOT 45 · V6.reprise · projekte (Aushänge, Bautagebuch, Dokumentation, Projektierung, Nachtrag)

- **Plafonds** : 1 : 29 → 8 · 2 : 0 → 14 · 3 : 0 → 3 · 4 : 0 → 4.
- **Fichier neuf** `wirkung/projekteReprise.js`. projekte.js passe la table à `zeilenGesten` (1 import, 1 ligne).
- **À 4 (paires inverses)** :
  - Bautagebuch freigeben et für den Auftraggeber bereitstellen : RPC `bautagebuch_freigeben`, frei ↔ zurück ;
  - Mehrleistung als Nachtrag ↔ storniert (un Nachtrag qui existait déjà n'est pas storniert par le Rückgängig) ;
  - Nachtrag ändern ↔ valeurs d'avant, lues dans le Verlauf du Nachtrag.
- **À 3 (Ja)** : Monat archivieren (Dokumentation), NT-Antragsdatum festschreiben (définitif), Status des Nachtrags. Le Zwilling ne se dit jamais GF : genehmigt et abgelehnt restent refusés par la porte.
- **À 2** :
  - OBJEKT : Dossier speichern (×4), Schicht aus dem Plan, Positionen, Wochenplan, Serie, Lager melden, Nachweis des Nachtrags (pièces = objets) ;
  - IDENTITAET : Aushang veröffentlichen (auteur et Rolle), Dokumentation erstellen (Rolle), Dossier löschen et Hausregeln (la porte exige une personne `{id}`). **Choix noté** : pas de personne inventée pour le Zwilling. Ces pas montent avec V9c (identité de session).
- **Restent à 1, avec leur raison** : PDF et Datei de la vue (senden, pdfAblegen ×2, Lageplan-Seite), relance d'un Aushang (Hook de la vue), gestes propres du collaborateur (×2), Glocken déjà automatiques.
- **Bancs** :
  - `wirkung-projekte-reprise` : 5 tests ;
  - `wirkung-ln-projekte-notation` : comptes de projekte ;
  - `src/lib/vernetzung` : 250/250 en UTC et en Europe/Berlin.
- **Build factice** : 139 assets, reel 0.
- Aucune migration.

## LOT 46 · V6.reprise · notation (Bewertung) — fin des domaines

- **Plafonds** : 1 : 7 → 4 · 3 : 0 → 1 · 4 : 0 → 2.
- **Fichier neuf** `wirkung/notationReprise.js`. notation.js passe la table à `zeilenGesten` (1 import, 1 ligne).
- **À 4 (paires inverses)** :
  - Stellungnahme anfordern ↔ löschen : l'Anhörung, qui protège la personne ;
  - Stellungnahme abschließen ↔ wieder offen.
- **À 3** : Fakt vorschlagen. C'est une proposition : un humain la tranche ensuite.
- **Restent à 1, raison LÉGALE** : Notenvorschlag entscheiden, Schuldfrage entscheiden et Bewertung löschen sont des décisions sur une personne. L'Art. 22 DSGVO interdit qu'elles soient prises par la seule machine. **Choix noté** : c'est l'impossibilité légale que la Chefin admet. La réponse du collaborateur reste aussi à 1 : ce sont ses mots.
- **Bancs** :
  - `wirkung-notation-reprise` : 3 tests ;
  - `wirkung-ln-projekte-notation` : comptes de notation ;
  - `src/lib/vernetzung` : 253/253 en UTC et en Europe/Berlin.
- **Build factice** : 139 assets, reel 0.
- Aucune migration.
- **V6.reprise est terminée pour les dix domaines.** Suivent V9a, V9b et V9c.

## LOT 47 · V9a · la porte admin-accounts hors de la fenêtre

- **Clé neuve** `vernetzung:admin_tuer_1217` (AUS, client seulement ; fiche `docs/schalter/vernetzung-admin-tuer-1217.md` ; fichenIndex régénéré par script).
- **Module neuf** `src/lib/adminTuer.js` : copie fidèle de `callAdmin` (même Frist, même lecture d'erreur) et de `demoAdmin` (Vorführmodus, mêmes refus). `supabase.js` s'importe à l'appel. **legacy/App.jsx est intouché.**
- **Gestes** `wirkung/zugangTuer.js`. plan.js les enregistre par-dessus les siens (même id), seulement si la clé est AN. Lecture par `lauf.wirkungKarteLesen`, une ligne neuve dans lauf.js.
  - Zugang aktiv ↔ l'inverse : 4 ;
  - Rollen ↔ rôles d'avant : 4 (le serveur refuse une liste périmée) ;
  - einladen : 3 ;
  - löschen : 3 ;
  - Passwort : 1, inchangé.
- **Gardes de KontoView** : pas soi-même ; garder Administrator ou Geschäftsführung pour soi ; si le compte connecté est inconnu, rien ne part ; cloches de retrait après l'écriture.
- **Choix notés** :
  - le monde du Vorführmodus est propre au module ;
  - pas d'entrée dans ETAT-CIBLE, car aucune migration ne lit la clé.
- **Bancs** :
  - `wirkung-v9a-admin-tuer` : 8 tests (AUS identique ; AN 4/4/3/3 ; paires ; gardes ; erreur serveur ; Vorführmodus) ;
  - `src/lib/vernetzung` : 261/261 en UTC et en Europe/Berlin.
- **Constat hors lot** : `t12-etat-cible-pglite` est déjà rouge sans ce lot. Il manque à ETAT-CIBLE 13 gardes lues par des migrations : fix:*_1216/1217, hotfix:automatik_alle_1216, frist_eine_1216, kette_historie_1216, sicherheit:*_1217. Elles viennent d'autres lots. Le fichier n'est pas touché ici.
- **Build factice** : 139 assets, reel 0 ; le code est dans `geteilt-spaet-*`.
- Aucune migration.

## LOT 48 · V9c · la porte ich (identité de session)

- **Clé neuve** `vernetzung:ich_1217` (AUS, client seulement ; fiche `docs/schalter/vernetzung-ich-1217.md` ; fichenIndex régénéré ; pas d'entrée ETAT-CIBLE).
- **Porte** `src/lib/vernetzung/ich.js` : `ich()` et `ichPflicht()` lisent l'acteur que l'app a posé (`akteurKarte`). Sans session ni profil, le geste refuse. Rien n'est inventé.
- **Gestes** `wirkung/ichTuer.js`. ln.js et projekte.js les enregistrent par-dessus les leurs (même id), seulement si la clé est AN.
  - Kanal senden ↔ zurücknehmen : 4, ou 3 si `komm:zuruecknehmen` est AUS (deckelFuer) ; un doublon n'est pas retiré.
  - Kanal zurücknehmen : 3.
  - Dossier löschen : 3.
  - Hausregel ↔ valeurs d'avant : 4.
  - Doku erstellen : 3.
  - Aushang : reste à 2 (raison EMPFAENGER).
- **Choix notés** :
  - vonId du Kanal = « drole:<drole> », le repli que pose useSakraKanal quand le compte n'a pas d'id ;
  - le Kanal envoie au canal entier (destinataire et Schicht sont des objets : V9b).
- **Bancs** :
  - `wirkung-v9c-ich` : 7 tests ;
  - `src/lib/vernetzung` : 268/268 en UTC et en Europe/Berlin.
- **Build factice** : 139 assets, reel 0.
- Aucune migration.

## LOT 49 · V9b · le brouillon structuré (res)

- **Clé neuve** `vernetzung:entwurf_objekt_1217` (AUS, client seulement ; fiche `docs/schalter/vernetzung-entwurf-objekt-1217.md` ; fichenIndex régénéré).
- **Mécanisme** `wirkung/objektTuer.js` :
  - `objektEntwurf` met l'objet de la vue en texte dans un champ `json` (≤ 64 KiB, objet ordinaire seulement) ; le texte survit à `flach` ;
  - `objektAus` le relit et refuse toute autre forme ;
  - la porte EXISTANTE valide l'objet.
- **res**, 23 pas OBJEKT (res.js les enregistre par-dessus, même id, clé AN seulement) :
  - à 4 : Fahrt anlegen ↔ löschen ; Miete neu ↔ archivieren (une modification reste à 3, par deckelFuer) ; Verbrauch ↔ valeurs d'avant ;
  - 16 pas à 3 ;
  - 4 restent à 2, raison ZUSTAND (état ou poignée de la vue).
- **Choix noté** : `rolle` de la session n'entre que dans les portes qui le lisent sans le recopier (Fahrgemeinschaft, Fuhrpark, Material, Kraftstoff). Jamais dans un Vertrag ni une Zuordnung d'Unterkunft.
- **Bancs** :
  - `wirkung-v9b-objekt` : 6 tests ;
  - `src/lib/vernetzung` : 274/274 en UTC et en Europe/Berlin.
- **Build factice** : 139 assets, reel 0.
- Aucune migration.
- **Reste à faire pour V9b** : komm (7 pas, portes partant des composants), ln (14) et projekte (9).

## LOT 50 · V9b · komm

- Même clé (`vernetzung:entwurf_objekt_1217`) et même mécanisme. komm.js enregistre par-dessus, clé AN seulement.
- **Plafonds des 7 pas OBJEKT** : 5 à 4, 2 à 3.
  - À 4 : Nachricht markieren ↔ entmarkieren (la ligne en objet) ; Alle-Profil ×2 ↔ valeurs d'avant (nom et description ; la photo reste au geste de la vue) ; Schulung zuweisen ↔ archivieren ; Vorschlag als Aufgabe ↔ Aufgabe löschen (un Vorschlag déjà repris n'est pas défait).
  - À 3 : erledigte Glocken aufräumen (la liste en objet, garde « meldungen » de la porte) ; Gruppenprofil (au nom de la session V9c ; sans e-mail : refus).
- **Bancs** :
  - `wirkung-v9b-objekt` : 9 tests (+3) ;
  - `src/lib/vernetzung` : 277/277 en UTC et en Europe/Berlin.
- **Build factice** : 139 assets, reel 0.
- Aucune migration.
- **Reste à faire pour V9b** : les pas OBJEKT de ln (14) et de projekte (9).

## LOT 51 · AUTO-MAX (ordre de la Chefin : « tout selon l'autonomie la plus élevée, sauf la paie »)

- **Branche** : `reprise/b51-auto-max-1217`, partie de `origin/reprise/pose-1217-i` @ f0f94a710b (contient les lots jusqu'au 49 ; le LOT 50, V9b komm, n'y est pas).
- **Plafonds calculés depuis le code** : banc `src/lib/vernetzung/__tests__/auto-max-deckel.test.js`. Toutes les clés sont AN, chaque domaine est enregistré, et le plafond d'un Ablauf est le plus haut gesteDeckel de ses gestes. Résultat dans `src/lib/vernetzung/autoMax.gen.json` (433 Abläufe). Le banc est aussi l'alarme de dérive ; `--deckel` régénère.
- **Migration de DONNÉES** `20261217202000_auto_max.sql` (générée par `scripts/vernetzung/auto-max-bauen.mjs`, `--check`) et son inverse.
  - Clé neuve `vernetzung:auto_max_1217` (AUS). Fiche et entrée ETAT-CIBLE : la clé est lue par la migration.
  - `zwilling_ablauf_deckel` : 422 Abläufe hors paie.
  - Trigger de rabattement sur `zwilling_ablauf_stufe`, actif seulement clé AN.
  - Clé AN au passage : ligne « eigen » = plafond pour les 168 Abläufe dont le plafond est ≥ 2 ; une ligne déjà au-dessus de son plafond est rabattue.
  - Sauvegarde `zwilling_auto_max_vorher` au premier passage AN : migration rejouable, inverse exact.
- **Chiffres** (Abläufe hors paie par plafond 1/2/3/4 → nombre posé) :

  | domaine | 1 | 2 | 3 | 4 | posés |
  |---|---|---|---|---|---|
  | plan | 97 | 6 | 10 | 16 | 32 |
  | verw | 39 | 4 | 13 | 16 | 33 |
  | res | 31 | 1 | 22 | 7 | 30 |
  | komm | 24 | 9 | 9 | 10 | 28 |
  | ln | 2 | 4 | 5 | 5 | 14 |
  | projekte | 5 | 8 | 1 | 3 | 12 |
  | geld | 6 | 2 | 3 | 7 | 12 |
  | terrain | 40 | 0 | 2 | 2 | 4 |
  | notation | 0 | 0 | 1 | 2 | 3 |
  | netz | 10 | 0 | 0 | 0 | 0 |

  Avant : « Standard » (aucune ligne « eigen »), sauf les lignes déjà posées par la Leitung, qui sont sauvegardées. Après : 168 lignes ; 2 → 34, 3 → 66, 4 → 68.
- **Paie intouchée**, 11 Abläufe :
  - D1.app.kraftstoffAuswertung : tankbelegZuordnen, tankbelegZuordnungAufheben ;
  - D1.app.maAntragSonstige : vorschussBeantragen ;
  - D1.maB3.tankBeleg : tankBelegNachreichen, tankBelegSenden ;
  - D2.dokumentation.monatArchiv : drapeau paie du catalogue ;
  - D2.ln.tankbeleg : tankbelegAufheben, tankbelegDateiLoeschen, tankbelegDateiWiederherstellen, tankbelegZuordnungFreigeben ;
  - D4.dateien.tankbelegPostfach : tankbelegEntfernen, tankbelegHochladen ;
  - D4.stammdaten.austritt : lohnMelden ;
  - fuhrpark.ablauf.schaden : abzugVorschlagen, abzugZurueckziehen ;
  - kraftstoff.ablauf.papierkorb : tankbelegWiederherstellen ;
  - kraftstoff.ablauf.postfachTankbeleg : tankbelegDirektAnlegen, tankbelegDirektLoeschen ;
  - kraftstoff.ablauf.rueckforderung : lohnabzugVorschlagen.
- **Choix notés** :
  1. La migration est placée sous une clé AUS. Sans clé, elle s'appliquait dans chaque monde de banc et changeait 19 tests voisins. La coordination pose la clé, puis applique ou rejoue la migration.
  2. Le catalogue du Zwilling (`zwilling_autonomie`) n'est PAS écrit. L'autopilote (AUTO-1214) le monte déjà à ≥ 4 hors paie, en gardant les décisions de la propriétaire (lignes Projekte, lignes posées par elle) que ses bancs rappellent.
  3. Un plafond 1 reste « Standard » : rien n'est coupé.
  4. Les plafonds suivent le code de pose-i. Une fois le LOT 50 posé, `node scripts/vernetzung/auto-max-bauen.mjs --deckel`, puis rejouer : la sauvegarde garde l'état du premier passage.
- **Le serveur applique le plafond** :
  - zwilling_ablauf_stufe : le trigger rabat, clé AN ;
  - ordres : zwilling_auftrag_anlegen revérifie par vernetzung_stufe, qui lit ces lignes ;
  - chaque pas : le client rabat à son gesteDeckel (stufeHandeln) ;
  - catalogue : la lecture prend least(…, grenze) et le setter refuse au-dessus (23514).
- **Bancs** :
  - `src/__tests__/b51-auto-max/auto-max-pglite.test.js` : 5/5 en UTC et en Europe/Berlin (clé AUS = monde inchangé ; AN → plafonds, paie intouchée, rabattement serveur ; rejouable ; inverse = état prod exact) ;
  - 9 suites voisines (kette-v4, stufe-v1, leitstand, einheitlich, regler-schnell, autopilot, l349, gesten-autonomie, feld-merge-klassen) : 84/84 ;
  - `src/lib/vernetzung` : 275/275 dans les deux fuseaux.
- **Build factice** : 139 assets, reel 0.
- **Constat hors lot** : `wache1-jede-tabelle-sagt-ihre-klasse` est déjà rouge dans pose-i, à cause de la forme de 20261217200600, pas de ce lot.

## LOT 51b · AUTO-MAX, décisions de la coordination

- **① Clé** `vernetzung:auto_max_1217` validée : poser la clé, puis 202000, puis 202100.
- **② Décision du 17.12** (la Chefin, relayée par la coordination) : elle REMPLACE les décisions d'avant (Projekte gardait son niveau, les lignes de la Leitung étaient gardées).
  - Nouvelle migration `20261217202100_auto_max_katalog.sql` et son inverse, générées par le même script, sous la même clé, rejouables. La sauvegarde est dans `zwilling_auto_max_katalog_vorher`.
  - Chaque ligne du catalogue du Zwilling hors paie prend sa grenze dans `zwilling_autonomie`, Projekte et lignes de la Leitung comprises.
  - Paie exclue : module ou domaine lohn, ancres de paie.
  - NB : cette écriture directe passe outre l'exigence « historique mesuré » du setter (23P01).
- **Bancs AUTO-1214** (`autopilot-1214-pglite`) : deux notes nomment la décision du 17.12 qui remplace « Projekte reste 2 » et « lignes de la propriétaire intouchées ». Ce banc garde l'autopilote SEUL, clé auto_max AUS. Aucun test retiré, aucune assertion changée.
- **③** Un plafond 1 reste « Standard ».
- **④** Le LOT 50 (ef72c8b123) est fusionné dans la branche, `--deckel` est rejoué, 202000 régénérée. komm passe à 24/7/8/13 (plafonds 1/2/3/4) ; 168 Abläufe sont toujours posés : 32 à 2, 65 à 3, 71 à 4.
- **Chiffres du catalogue** (banc, carte des clés de la prod) : 1483 lignes posées sur 1535 (1480 à 4, 3 à 5) ; les lignes de paie sont intouchées. Par domaine : ablaeufe 215, kommunikation 231, konformitaet 178, planung 178, leistung 162, ressourcen 162, terrain 160, zentral 113, geld 84.
- **Bancs** :
  - `auto-max-pglite` : 5/5 en UTC et en Europe/Berlin. Clé AUS : les deux migrations n'écrivent rien. Clé AN : plafonds, catalogue à la grenze (Projekte et Leitung comprises), paie intouchée, rien au-dessus de la grenze. Rejouable. Inverses 202100 puis 202000 = état prod exact.
  - 10 suites voisines : 89/90. Seul T12 est rouge, et il l'était avant ce lot : il manque 13 gardes d'autres lots ; `auto_max` n'est pas en cause.
  - `src/lib/vernetzung` : 278/278 dans les deux fuseaux. Le chemin du JSON est découpé dans le banc pglite, pour la liste fermée de stufe-v1.
- **Build factice** : 139 assets, reel 0.
## LOT 52 · V9b · ln et projekte (clé `vernetzung:entwurf_objekt_1217`, AUS)
- `wirkung/objektTuer.js` : 17 entrées ln et pj ; ln.js et projekte.js enregistrent par-dessus sous la clé. Avec la clé AUS, rien ne change.
- Plafonds avec la clé AN : 9 à 4, 3 à 3, 5 à 2.
  - ln à 4 (5) : akzeptieren ↔ zurücknehmen, et l'inverse ; Datei löschen ↔ wiederherstellen, et l'inverse ; Erlös zuordnen ↔ entfernen.
  - ln à 3 (2) : entkoppeln, Box neu zuordnen.
  - projekte à 4 (4) : Dossier speichern ×4. Un Dossier neuf a son Rückgängig par loeschen ; un Dossier existant reste à 3 (deckelFuer).
  - projekte à 3 (1) : Nachtrag-Nachweis.
  - projekte à 2 (5) : pas qui passent par updateWeek, raison ZUSTAND.
- Choix 1 : le Rückgängig ln passe le `rec` RENDU par la porte (JSON dans l'ergebnis), car la porte refuse un `rec` d'écran périmé. Une acceptation déjà en place, reconnue à l'absence de lohnMonatZu dans la réponse, n'est pas défaite.
- Choix 2 : un Datei löschen sur une pièce déjà à la corbeille ne se distingue pas dans la réponse. Le Rückgängig la restaurerait ; la porte wiederherstellen reste juge.
- Restent à 2, porte non trouvée hors de la vue : Sakra anschreiben, Unterschrift anfordern, LN-Art wählen, RE setzen.
- Paie : aucun pas.
- Banc v9b : 13 tests. Vernetzung : 281/281 en UTC et en Berlin.
- Build : 139 assets, reel 0.
- Aucune migration.

## LOT 53 · AUTO-MAX Nachzug (18.12.2026, fenêtre B relancée)

- **Branche** : `reprise/b53-auto-max-nachzug-1217`, partie de `reprise/b51-auto-max-1217` @ 17d1cc9495 ; merge du LOT 52 (3293bf48d9) puis de `origin/reprise/pose-1217-j` (de7348af1b, base de la pose k).
- **202000 figée** : elle est posée en prod (clé `vernetzung:auto_max_1217` AN). Le script l'écrit désormais depuis le gel `src/lib/vernetzung/autoMax.202000.json` (copie à l'octet de autoMax.gen.json @ 17d1cc9495) : 202000 et 202100 restent identiques à l'octet (`--check` vert). Elle ne se régénère ni ne se rejoue plus.
- **`--deckel`** après le LOT 52 : 6 Abläufe hors paie montent — D2.ln.erloes 3→4, D2.ln.pruefung 2→4, D2.projektierung.planErneuern, planLesen, pruefung, tafelAufgaben 2→4. Aucun Ablauf ne descend, aucun ne passe en paie (le script s'arrête si c'était le cas).
- **Migration delta** `20261217202200_auto_max_nachzug.sql` + `supabase/rollback/20261217202200_auto_max_nachzug_inverse.sql` (générées, `--check`) :
  - clé AUS ou 202000 absente : AUCUNE donnée écrite ;
  - clé AN : sauvegarde au premier passage (`zwilling_auto_max_nachzug_vorher`, classe system) des lignes deckel et stufe des 6 Abläufe ; `zwilling_ablauf_deckel` = nouveau plafond (le trigger de 202000 rabat désormais à celui-ci) ; ligne « eigen » = plafond ;
  - paie : aucune ligne (drapeau paie du code ET de zwilling_ablauf_kette) ;
  - retour : inverse 202200, puis 202100, puis 202000 ; 202000 ne se rejoue pas après 202200.
- **Constat réparé (pose k)** : avec la garde C24b de pose-j, `wache1` levait sur 202000/202100 (forme tabellen_klassen sans « where to_regclass », déjà posée). Le lecteur `_katalogAuswahlWerte.mjs` accepte cette forme (clause facultative), témoin étendu (4/4) ; wache1 9/9.
- vertretung-pglite : 202000, 202100, 202200 ajoutées à NACH (après 201900).
