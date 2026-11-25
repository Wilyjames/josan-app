# VERDICT k97p · G1 Auftrag r2 temps 2 @b60512939e — relecture TB.2 (M3 en limite, répartition k258)

Relecteur : agent de relecture de TB.2, lecture seule. L'auteur, M8.ersatz-m3, ne vote pas.
RENDU relu : k5kd (08:55Z). VERDICT précédent : t7dc (M3, G1 r1 @9decd87738).

- Branche `ersatz/tb-g1-auftrag-r2` @ **b60512939e**, fetchée. Base **e7448b1dd1**, 4 commits (r1 rebasé : 47ca05cfc4, faf46fd3fa ; r2 t1 711357a970 ; r2 t2 b60512939e).
- Worktree jetable `/home/user/tb2-rev-g1` (détaché, lien node_modules), retiré à la fin avec son `.pgmodell`. Bancs temporaires jamais suivis. Aucun commit, aucune pose, aucune donnée réelle, aucune variable d'accès lue.
- D1 : la copie locale (`git -C /home/user/tb2-int show HEAD:…20261125200000_tagesbericht_vertretung.sql`) a md5 **9cb200f70358**, égal à la fixture du lot. Posée seulement le temps des bancs, jamais commitée, effacée.

## Grille (15 points, modèle t7dc)

| # | Point | Verdict | Preuve |
|---|---|---|---|
| 1 | Identité, 0 trailer, aucun nom de modèle | **OK** | 4 commits `M8.ersatz-m3\|ersatz-m3@bus` (auteur et committer). `git interpret-trailers --parse` vide sur les 4 ; aucun « Claude / Co-Authored / Session ». |
| 2 | Migration au numéro réservé, avec inverse | **OK** | `20261125260000_tagesbericht_auftrag.sql` md5 **55ef6fb44fc5** (était a4f121f720f9 en r1), inverse **9ee522feed9d** (inchangé). `20261125340000_tagesbericht_auftrag_auskunft.sql` md5 **11ddf0b05c85**, inverse **03822567be69** (numéro confirmé par M8.tb2, kvxt). Égaux au RENDU. Aucune migration existante touchée (`--name-status` : 2 × A). |
| 3 | SECURITY DEFINER, search_path '' | **OK** | 260000 : 11 fonctions, inchangé depuis r1 sauf le corps de `tagesbericht_auftrag_traeger` (DEFINER, `search_path = ''`). 340000 : `tagesbericht_auskunft(int)` DEFINER, `search_path = ''`. |
| 4 | RLS sans policy, revoke | **OK** | 3 tables, RLS on, revoke public/anon/authenticated, 0 policy. **NIT1 levé** : `revoke all … from service_role` puis `grant select, insert, update` (l.146-149). |
| 5 | EXECUTE, 42501, aucun droit neuf | **OK** | 5 RPC à `authenticated, service_role`, 6 internes à service_role. 340000 : mêmes droits que D4 (revoke public, anon ; grant authenticated, service_role), même porte `tagesbericht_datenschutz_konto()`. Aucun droit neuf. |
| 6 | **0 × 40001** | **OK** | 0 occurrence dans 260000, 340000 et les deux inverses. kein-40001-pglite vert ; ⑦bis (texte + prosrc) vert. |
| 7 | Aucun DELETE | **OK** | Les seules occurrences de « DELETE / TRUNCATE » sont des commentaires. ⑩bis prouve que service_role reçoit 42501 sur DELETE et TRUNCATE. |
| 8 | Porteur : D1 appelée, jamais définie | **OK (R2 de t7dc levée)** | Garde ⓪ en tête : `to_regprocedure('public.tagesbericht_traeger_am(text,date)') is null` → `P0001`, rien posé. `tagesbericht_auftrag_traeger(uuid, date)` garde sa signature et appelle `public.tagesbericht_traeger_am(z.funktion_id, p_datum)` par fonction ; `in_kraft` faux écarté ; `zu_vertreten` = D1 rend `art = vertretung` ET `traeger = ce profil`. Aucun `create … tagesbericht_traeger_am`. Le bouchon serveur ne vit plus que dans le banc (mutant ⑥bis). La forme de D1 a été vérifiée contre la copie locale : jsonb `{traeger, art, rang, in_kraft, konflikt, …}`, `traeger` = un uuid unique, ce qui colle à la comparaison texte. Côté client, `traegerAm.js` reste le bouchon jusqu'à D2 : voir R1. |
| 9 | Porte e18_01 non armée | **OK** | Inchangé depuis r1 (aucune écriture `app_state_c15_schalter`). |
| 10 | Abteilung d'une fonction | **OK** | Inchangé (table propre `tagesbericht_funktion_abteilungen`). |
| 11 | Coque, styles | **OK** | App.jsx, enteteModell.js, AuthGate.jsx, roles.js, styles.js : 0 ligne. Styles §26. `styles.test.js` vert. Aucun `<select>`. |
| 12 | Paie P2/P6 | **OK** | Aucun accès Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel. Via D1, l'absence est lue dans `tagesbericht_tage.status` et `tagesbericht_fenster` (tables du module, règle de D1). La section `auftrag_quittungen` ne rend jamais `grund`, `erstellt_von` ni un autre profil. |
| 13 | S38 et audits | **OK (R1 de t7dc levée)** | `tagesbericht/AuftraegeBlock` déclaré dans `VIDE_PAR_DESSEIN`, avec sa raison et le banc qui le peint nourri. `audit-schirm-rendu` + `audit-knopf-ohne-grund` : **2 fichiers, 499/499**. |
| 14 | Clé AUS au bit près | **OK (rejoué)** | Voir ci-dessous : 114 rendus, md5 global identique à la base. |
| 15 | Rebase / merge-tree | **OK sur e7448b1dd1 ; conflits attendus sur la tête d'intégration** | `git merge-tree --write-tree e7448b1dd1 b60512939e` : 0 conflit (arbre cd0583ca31). Sur la tête `/home/user/tb2-int` **71f163d3ee** : 20 fichiers en conflit, voir « Intégration ». |

## Les réserves de M3 (t7dc) et les demandes de temps 2

| Réserve | État | Preuve |
|---|---|---|
| R1 · `AuftraegeBlock` dans `VIDE_PAR_DESSEIN` | **LEVÉE** | 711357a970. Audits 499/499. |
| R2 · porteur côté serveur | **LEVÉE** | Appel de D1, garde P0001, bouchon seulement en banc. Rouge d'abord (b) et (a) ci-dessous. |
| R3 · règle des 4 h écrite dans la fiche | **LEVÉE** | `docs/schalter/tagesbericht-auftrag.md` l.38 : « Die 4-Stunden-Regel ist Uhrzeit, nicht Arbeitszeit », avec l'exemple 17:00 → 21:00, le vendredi soir, et « une autre règle = une nouvelle migration ». Contrat `VERTRAG-STUFE-A.md` aligné. |
| NIT1 · service_role sans DELETE ni TRUNCATE | **LEVÉ** | `grant select, insert, update` ; ⑩bis le prouve (rouge d'abord (c)). |
| Info · quittances dans l'Auskunft | **FAIT côté serveur (340000)** ; client : R2 ci-dessous | Le corps de `tagesbericht_auskunft` dans 340000 est celui de la fixture D4 (md5 54c673115e4d) **mot pour mot**, plus une seule insertion de 13 lignes (`diff` du bloc de fonction : `147a148,160`, rien d'autre). L'inverse rend le bloc de D4 **à l'identique** (`diff` vide). La section n'apparaît que s'il existe une quittance. Garde P0001 sans D4 ou sans G1. |

## Bancs (worktree jetable à b60512939e, `PGLITE_MODELL_ORT=<wt>/.pgmodell TZ=Europe/Berlin`, chaque vitest sous `flock banc.lock`, `--maxWorkers=1`)

| Banc | Résultat |
|---|---|
| auftrag-pglite, auftrag-auskunft-pglite, auftrag, auftrag-ansichten, auftrag-bloecke, schalter, styles, kein-40001-pglite (fixture D1) | **8 fichiers, 230/230** |
| auftrag-pglite, auftrag-auskunft-pglite, kein-40001-pglite, tagesbericht-basis-pglite, **avec la copie locale de D1 dans supabase/migrations** | **4 fichiers, 1 rouge + 3 fichiers arrêtés au montage (22 verts, 54 sautés / 77)** : la chaîne de bancs du lot n'est pas prête pour D1 dans `supabase/migrations`. Détail : ⓪ « SANS D1 → P0001 » ne peut plus être joué (D1 est déjà dans la liste), et auftrag-auskunft-pglite et tagesbericht-basis-pglite rejouent la copie de D1 avant les tables de basis (42P01 `tagesbericht_zuordnungen`), parce que leur `ohne` ne l'exclut pas. C'est attendu (k5kd : « M8 la remplace à l'intégration »). Voir R3. |
| audit-schirm-rendu + audit-knopf-ohne-grund | **2 fichiers, 499/499** |
| `db-manifest vergleich` (copie locale de D1 ; 340000 écartée le temps de la mesure, car D4 manque à cette base) | 64 écarts, **tous des objets de D1** (absagen, fenster, traeger_am, kann_nicht, zu_vertreten, rang…). Chacun des 64 est déjà accepté dans le manifeste de la tête d'intégration 71f163d3ee. **0 écart propre à G1.** Sans la copie de D1, la reconstruction s'arrête sur la garde P0001 de 260000 (attendu, annoncé dans k5kd). |

**Rouge d'abord** (mutation dans la migration, banc relancé, puis `git checkout --` ; `git diff` vide après chaque restauration) :

| Mutation | Rouge |
|---|---|
| (a) garde ⓪ neutralisée (`if false then`) | auftrag-pglite **10/20 rouges**, dont ⓪ « SANS D1 → P0001, rien posé » |
| (b) `zu_vertreten` sans `traeger = p_profil` (tout remplaçant compte dès que D1 dit « vertretung ») | **6/20 rouges** : ⑥ « le remplaçant désigné par D1 », ⑥bis (rang, « Kann nicht »), ⑦ ×2, ⑧, ⑦bis |
| (c) NIT1 : `grant all … to service_role` | **1/20 rouge** : ⑩bis « Nie löschen » |
| (d) 340000 : section toujours ajoutée (`if true then`) | auftrag-auskunft-pglite **1/7 rouge** : ① « sans quittance : le JSON de D4 au bit près » |

## Clé AUS : rendus React réels (banc temporaire non suivi, react-dom/server)

Banc `zz-k97p-aus.test.jsx` copié dans le worktree le temps d'un passage, puis effacé. Vrais composants `MeinTagesbericht` et `TagesberichteTeam`, mode démo de la maison (`setDemo(true)`), client Supabase remplacé par un double qui refuse tout réseau, lectures jouées par le `queryClient` de la maison (4 passes). Horloge figée au 2026-11-25 10:00 (Berlin).

- Scènes (14) : Mein tag J, J−1, J−5, KW, Monat, lecture d'une autre personne (nurLesen) ; Team, 8 onglets demandés (cockpit, kalender, lesen, stamm, stand, vorschlaege, auftraege, ablauf).
- Cartes AUS (8) : sans lecteur ; `{}` ; modul ; modul + erinnerung + lernen ; modul + auftrag « aus » ; auftrag « an » sans modul ; modul + ablauf « aus » ; ablauf « an » sans modul.

| Rendus | Base e7448b1dd1 | b60512939e |
|---|---|---|
| 112 AUS | `f8baf0da2c742f4fddcf7bb3ebb1c7b9` | `f8baf0da2c742f4fddcf7bb3ebb1c7b9` |

Le md5 global porte sur les 112 lignes `carte|scène md5`. Chaque rendu est donc identique, un à un. La même empreinte sort aussi de G2 d34f1ba1d2 (troisième passage indépendant, témoin de déterminisme). Les données sont bien chargées : 0 « wird geladen » sur les 112 rendus. Les onglets inconnus à la clé AUS (stand, vorschlaege, auftraege, ablauf) retombent sur le Cockpit, comme à la base.

**Témoin positif** (modul + auftrag « an », même banc) : **11 rendus sur 14 changent**. Il s'agit de Mein tag J, J−1 et J−5 (le bloc monté) et des 8 rendus de Team (onglet « Aufträge »). KW, Monat et la lecture restent identiques. Le banc voit donc bien la clé. La carte « modul » du témoin est identique à celle de la base.

## Intégration (merge-tree sur la tête de /home/user/tb2-int, 71f163d3ee)

20 fichiers en conflit, dont 19 en contenu (listes partagées : ETAT-CIBLE.json, VERTRAG-STUFE-A.md, audit-schirm-rendu, styles, schalter.js, MeinTagesbericht.jsx, TagesberichteTeam.jsx, repository.js, manifeste, l'option `ohne` de 10 bancs pglite). Ce sont les conflits habituels de lots parallèles sur les mêmes listes, à résoudre par l'intégrateur en gardant les deux côtés.

Un seul conflit demande un choix : **add/add sur `src/modules/tagesbericht/traegerAm.js`** (bouchon G1 contre le vrai fichier de D2). Voir R1.

Rejoué à la fin de la relecture sur la nouvelle tête de `/home/user/tb2-int`, **e2e8bdf76f** : 20 conflits, dont le même add/add `traegerAm.js`, mêmes fichiers.

## Réserves et constats

- **R1 · À FAIRE À L'INTÉGRATION (non bloquant pour la clé AUS).** Au conflit add/add de `traegerAm.js`, garder le fichier de **D2** (tête d'intégration) et jeter le bouchon G1. Mais le `traegerAm` de D2 **peut rendre `null`** (fonction absente de `welt.funktionen` quand la liste est donnée, ou argument manquant), et `AuftraegeLeitung.jsx:36-39` (`heuteBei`) lit `t.art` sans garde, d'où un TypeError possible. Il faut une ligne : `if (!t) return tt("Heute nicht besetzt");` (ou `t?.art`). Par ailleurs, `heuteBei` ne passe ni `tage`, ni `fenster`, ni `kannNicht` à `traegerAm` : l'indication « Heute: der Titular » ignore les absences. C'est le même défaut qu'en r1, et le serveur (D1) décide de toute façon qui voit l'Auftrag. À aligner dans le lot Design ou au r suivant.
- **R2 · Art. 15 / 20 côté client (non bloquant pour la clé AUS, à faire avant la clé « an »).** 340000 met `auftrag_quittungen` dans le **sommaire** de l'Auskunft, mais aucun écran ne l'affiche : `MeineDaten.jsx` ne connaît pas la section, et son « Als Datei herunterladen » charge l'Auskunft **par année** (`p_jahr`), sans le sommaire. La personne ne voit donc ses quittances ni à l'écran ni dans le fichier. À ajouter dans `MeineDatenStufen` (tête d'intégration A+3), ou à citer comme limite dans l'Art. 13.
- **R3 · À FAIRE À L'INTÉGRATION (bancs).** Quand D1 sera dans `supabase/migrations`, il faudra : ajouter `20261125200000` à l'`ohne` des bancs G1 qui jouent la chaîne (auftrag-auskunft, et l'`ohne` modifié de basis, datenschutz, erinnerung, import, kein-40001, lernen, aufbewahrung, classeur-ops) ; faire jouer à auftrag-pglite la D1 de `supabase/migrations` au lieu de la fixture ; et garder le cas « SANS D1 → P0001 » en retirant 200000 de la liste pour ce seul cas. Avec la copie locale de D1, le rouge est prouvé ci-dessus. La tête d'intégration porte déjà ces `ohne` pour D1 : c'est le même conflit que dans le merge-tree. Il faut relancer les bancs G1 sur la tête intégrée.
- **NIT 1.** La section `auftrag_quittungen` n'est sous aucune clé, contrairement aux sections A+3 (chacune sous la sienne). C'est défendable, puisque des données qui existent se montrent (Art. 15), et le JSON reste celui de D4 au bit près tant qu'il n'y a pas de quittance. À dire dans la fiche.
- **NIT 2 (repris de t7dc, inchangé).** Déduction « tous les titulaires absents » par un remplaçant, jusqu'à J+7. À citer dans la DSFA et l'Art. 13.
- **Ordre de pose (rappel).** D1 200000 → … → 260000 (garde P0001) → … → D4 320000 → 340000 (garde P0001). L'inverse de 340000 se joue avant celui de 260000.
- **Constat hors lot (k5kd).** `TagesberichteTeam.jsx:218` passe `namen=` à `StammEditor`, qui lit `konten`. Il est traité par FIX10 (k258), pas ici.

## Vote

**OUI SOUS RÉSERVE** pour b60512939e.

Tout ce que M3 demandait est levé : R1, R2, R3, NIT1 et l'Auskunft côté serveur. La grille est à 15/15 OK. 0 × 40001, aucun DELETE, aucune paie. La clé AUS donne un rendu au bit près, la garde D1 est prouvée par le rouge d'abord, et le merge-tree sur e7448b1dd1 est propre.

Conditions :
- **R1** à l'intégration : D2 garde `traegerAm.js`, plus la garde `null` dans `heuteBei` ;
- **R2** avant la clé « an » : quittances visibles dans « Meine Daten » ;
- **R3** à l'intégration : bancs G1 adaptés à D1 posée, et relancés verts sur la tête intégrée.

Aucune ne bloque une pose avec la clé AUS.

droits : relecture et vote k97p (répartition k258), aucune pose (M8 seul pose)
