# Intégration ÉQUIPE B — m10/b-integration-1204 (M40-BI) — RAPPORT FINAL

**Tête : `eaf89b5d72`** (poussée, origin/m10/b-integration-1204).
**Base prod : `24e94a47d2`** (journal CMP-PAIE-1122 ; verrou LIBRE 20:33:28Z, revu 05.12 ~00:15Z).
Historique de base : brief b0470d0c47 périmé → 9011ce845a → 6e93260ea5 (train17) → 24e94a47d2 (D6).
Décisions appliquées : D1, D2, D3, D6, **D27/D28** (régénération des registres LAUF 4), **D37** (garde boardStil).

## Lots et commits (merge, jamais rebase)
| commit | contenu | tête du lot |
|---|---|---|
| 679e160e6e | B1 plan-dispo | — |
| 35a9e359ea | B2 ln-rechnung | — |
| 28c4106dd4 | merge prod 24e94a47d2 | — |
| 3b0c64f049 | B1 final (porte BV1) | @e10ca498d1 |
| e33143b759 | B2 final (porte BV1) | @ac390b15b9 |
| a0b6405561 | B3 projekte-nachtrag | @084e306211 |
| 98734f3f34 | B4 personal-rechte (porte BV2) | @d9ca3c15cc |
| bf3083085c | B5 echtzeit-nav | @de51775d0f |
| ba52c2e80d | eslint du banc B3 (import et aides inutilisés ; 4 `expect(` inchangés) | — |
| 4ec389de31 | registre LIENS-LAUF-4.json régénéré (`liens.mjs`, sans retouche) — D28 | — |
| da389dbbae | table de jeu LIENS-PLAN.json régénérée (`liens.mjs --plan`, sans retouche) — D28 | — |
| afb4bbd768 | kontrollen.mjs : 54 numéros `quelle` suivent le décalage B3 — exception bornée D28 | — |
| d9ef07a917 | fichiers de jour kontrollen régénérés (`kontrollen.mjs`, sans retouche) — D28 | — |
| eaf89b5d72 | boardStil.js:39 garde `typeof doc.getElementById !== "function"` — D37, suite de B1 0a7c6d1a3f | — |

## Conflits
- Un seul : `docs/schalter/ETAT-CIBLE.md` (merge B4), union sans doublon (l. 62–65).
- `git merge-tree` contre m11/projekt-format-1204, m12/projekt-format-1204, m13/ln-format2-1204 : **0 conflit** à chaque lot, sur la chaîne et sur la tête.

## Migrations
Aucune (pas de diff sous supabase/). Pas de db-manifest vergleich.

## Clés (toutes AUS) — ordre d'allumage (à M3)
1. `glocke:panel_v2` = an (si pas déjà an), PUIS `einsatzsteuerung:avis_eine_pro_woche_1204` (D1).
2. `planung:fond_lesen_ohne_cas_1204` (contrôle à deux navigateurs).
3. `verwaltung:nicht_planbar_rueckzug_1204`.
4. `rechte:rt_wieder_lesen_1204`.

## Régénération LAUF 4 (D27/D28) — justification ligne à ligne
Contrôle de dérive : `liens.mjs` relancé sur la **prod nue 24e94a47d2** → registre identique au commité (6784 liens), seul `erzeugtAm` change. **Aucune dérive héritée** : tout l'écart vient de B3/B4.

### Registre liens (4ec389de31) : 6784 → 6791
**7 liens neufs**
| lien | écrivain | écriture | cause |
|---|---|---|---|
| projekteRepository.loeschen>kv:state:notifv2 (cloche) | projekte/repository.js:430 | notifications/repository.js:1043 | B3 1417641ae8 |
| projekteRepository.loeschen>lokal:josan.glocke.warteschlange | projekte/repository.js:430 | notifications/warteschlange.js:25 | B3 1417641ae8 |
| projekteRepository.loeschen>lokal:josan.glocke.rueckzug | projekte/repository.js:430 | notifications/warteschlange.js:163 | B3 1417641ae8 |
| projekteRepository.loeschen>lokal:v2:schalter_gemerkt | projekte/repository.js:430 | data/backendFlag.js:393 | B3 1417641ae8 |
| projekteRepository.loeschen>lokal:v2:boot_auto_neu_laden | projekte/repository.js:430 | data/backendFlag.js:403 | B3 1417641ae8 |
| verwaltungRepository.dokumentPruefen>lokal:v2:schalter_gemerkt | verwaltung/repository.js:3508 | data/backendFlag.js:393 | B4 e1c62be8d3 |
| verwaltungRepository.dokumentPruefen>lokal:v2:boot_auto_neu_laden | verwaltung/repository.js:3508 | data/backendFlag.js:403 | B4 e1c62be8d3 |

- Les 5 liens de `loeschen` : c'est le comportement voulu par B3. Supprimer un projet retire les cloches de ses Nachträge non décidés, ce qui écrit notifv2, la file et le retrait de la cloche. La clé est lue par backendFlag, qui la mémorise.
- Les 2 liens de `dokumentPruefen` : c'est le comportement voulu par B4. Le Nachweis contrôlé retire la cloche « nicht planbar » sous la clé AUS `verwaltung:nicht_planbar_rueckzug_1204`, que `nichtPlanbarRueckzugAn()` lit.

**Écart A, 1 chemin changé (voulu par B3 1417641ae8) :** `projekteRepository.loeschen>tabelle:notifications`.
- Avant : lib/verlaufTabelle.js:141, rpc verlauf_anhaengen (par trigger).
- Après : notifications/repository.js:1619, rpc glocke_zurueckziehen.
- La suppression retire désormais la cloche directement.

**Décalages de ligne purs :**
- 133 liens, tous dans `src/modules/projekte/repository.js` (B3). Les écrivains sont identiques hors numéros de ligne.
- Portes : 12 ancres dans `projekte/repository.js` (B3) et 2 dans `abwesenheit/components/UrlaubAenderungen.jsx` (B4).
- portesLecture : 5 ; ecrituresHorsPortes : 4. Tous dans projekte/repository.js.
- Les index de matrice et de fonctions sont renumérotés par l'insertion des 7 liens.

### Table de jeu (da389dbbae)
Les 7 liens neufs sont ouverts par des gestes existants. 6791 liens ouverts, 969 fermés, **0 lien sans geste**, 0 geste disparu ou manquant.

### kontrollen.mjs (afb4bbd768) — exception bornée D28 (précédent train-r355)
- 54 renvois `"quelle":"src/modules/projekte/repository.js:N"`, soit 41 distincts.
- Chaque ligne est **identique à l'octet** entre la prod 24e94a47d2 (avant) et la tête (après).
- Diff vérifié : identique une fois les numéros `quelle` masqués. Aucune attente, aucun texte FAKTEN, aucune borne n'a changé.
- Commits cause, tous B3 : 60e83299c2, 1417641ae8, e77fe39f0c, 9f0d5fac44, 02dd68c1cd, e458bb9638. B4 ne touche pas ce fichier.
- Avant→après : 103→106, 106→109, 118→121, 142→145 (×2), 165→168, 216→219, 222→225 (×2), 236→239, 243→246, 286→289 (×2), 306→309, 330→333, 333→336, 334→337, 338→341, 375→378 (×2), 399→402, 418→421, 420→423, 428→431 (×3), 430→433, 437→440 (×2), 440→443, 451→454, 501→511, 535→545, 538→548 (×2), 551→561, 562→572 (×3), 573→583, 574→584, 578→588, 589→599 (×2), 591→601 (×2), 592→602, 594→604, 600→610, 632→642, 635→645, 673→683, 684→694 (×2).
- Non touchés :
  - 2 mentions de `projekte/repository.js:58` et 1 de `:207`. Elles sont dans de la prose et pas dans un `quelle` ; D28 interdit de toucher le texte.
  - 2 renvois `ln/managementRepository.js:1078` et `:1109`. B2 (702a905295) en a modifié le contenu au même numéro de ligne, et B2 a lui-même remis ses citations en place (4ada363874). Le banc est vert.
- **À signaler à M10 :** cette édition à la main est une exception à « généré par le script ». M40 l'a accordée parce que le décalage n'existe que par la fusion.

### Fichiers de jour (d9ef07a917)
53 lignes dans 5 jours :
- les renvois projekte/repository.js qui suivent le commit précédent ;
- l'ancre `UrlaubAenderungen.jsx` 53→61 (B4 d9658d18d9 + BV2 d9ca3c15cc). La ligne `<section className="sec" data-anker="abw-urlaub-aenderungen">` est identique à l'octet.

## Garde boardStil (eaf89b5d72) — D37
- **Cause :** `m8-1124/lohn-konto-profile` était rouge, **même joué seul**, en UTC et en Berlin, sur d9ef07a917.
  - Le module neuf B1 BV1 `bestaetigung/boardStil.js` (0a7c6d1a3f) appelle `boardStilEinsetzen()` dès l'import.
  - Le faux `document` du banc (test l. 20) n'a pas de `getElementById`, d'où la TypeError.
- **Preuves :**
  - **Vert sur la prod nue** 24e94a47d2 en UTC et en Berlin (1/1). Le fichier n'existe pas sur la prod.
  - **Après la garde :** lohn-konto-profile + src/modules/bestaetigung = **54/54 fichiers, 477 tests verts en UTC et en Berlin**.
- Aucun banc, aucune assertion, aucun calcul de paie touché.
- **⚠ Écart à « AUS = hier à l'octet », à remonter à M10/M3, NON corrigé ici (D37, point 4) :**
  - `boardStilEinsetzen()` agit **au chargement, sans aucune clé**. Il insère `<style id="ub-board-format-1204">` dans `<head>`, et ce style ne vise que `.ub.rf-komm-best`.
  - De même, les icônes LinienIcon qui remplacent les emoji du board (D3) ne sont pas sous clé.
  - C'est la porte visuelle BV1, présentation seulement, ordonnée par la propriétaire. Mais elle change l'affichage hors clé.

## Build / lint
- `npx vite build` rc=0, **140 assets** (MAX_ASSETS 140 inchangé), sur eaf89b5d72.
- Aucun lookbehind ajouté dans src.
- eslint : erreurs du banc B3 corrigées (ba52c2e80d). Reste `UrlaubAenderungen.jsx:20` (react-refresh), héritée et déjà notée par B4.

## Bancs (--maxWorkers=1, flock)
**Passage final, 1 042 entrées, sur ba52c2e80d :**
- UTC : 8 rouges / 2521 fichiers.
- Europe/Berlin : **4 rouges / 2521 fichiers** (2505 verts, 12 skipped).

**Rejeux sur la tête corrigée :**
- kontrollen + liens (d9ef07a917) : **21/21 verts en UTC et en Berlin**.
- hotfix-1113, joué seul : **104/104 vert en UTC et en Berlin**.
- lohn-konto-profile + bestaetigung (eaf89b5d72) : **54/54 verts en UTC et en Berlin**.

### Rouges : hérités ou causés
| banc | classement | preuve / suite |
|---|---|---|
| lauf4/banc-befunde K6 ①②, banc-doublon ②, banc-last, banc-spielen (UTC seulement) | **exigent Berlin par conception** | « TZ=Europe/Berlin attendu (décalage mesuré 0 min) » ; verts au passage final Berlin |
| ln/hotfix-1113-register-v5-rendu-browser | **charge, hérité** | ENOENT /tmp/rech-v5-dist sous charge ; vert sur la prod nue ; seul : vert en UTC et en Berlin |
| tagesbericht/erfassungs-stand ⑤ | hérité (rouge sur la prod nue 9011ce845a) | **vert** au passage final en UTC et en Berlin |
| lauf4/kontrollen ① | rouge sur la prod nue 9011ce845a ; vert après la régénération | 21/21 en UTC et en Berlin |
| lauf4/kontrollen ⑦, liens ⑦ ⑧ | **causés par B3/B4** (décalages, 7 liens) | réglés par D28 → verts en UTC et en Berlin |
| m8-1124/lohn-konto-profile | **causé par B1 BV1** (0a7c6d1a3f) | réglé par D37 → vert en UTC et en Berlin |

**Il ne reste aucun rouge causé par l'intégration.**

## Questions / transmissions
- **À M10 :** l'exception D28 (renvois `quelle` de kontrollen.mjs édités à la main, bornée et vérifiée à l'octet).
- **À M10/M3 :** l'écart « AUS = hier » de la porte visuelle BV1. Le style du board et les icônes sont actifs sans clé.
- **Transmissions des lots à M3/M9 :**
  - App.jsx (intouchable, patch A12) ;
  - main.jsx bfcache ;
  - Lexoffice ;
  - le 📤 de `UnbestaetigtBoard.jsx:684`, figé par deux bancs ;
  - `UrlaubAenderungen.jsx:20` (lint hérité).

## Prod b00df8f9fd (M40-PB)
Mission 15 de M10, puis train 18, décision 118 (D45) et D49. Branche `m10/b-integration-1204`, de **eaf89b5d72** à **4a2d53c4ff**. Auteur M40-PB. Merges seulement, aucun rebase. Rien n'est posé.

### Commits
| commit | objet | conflits et choix |
|---|---|---|
| 3d124abdef | merge de la prod **b00df8f9fd** (lnb → projekte, 20261204400000) | 2 conflits : `LIENS-LAUF-4.json` et `LIENS-PLAN.json` (registres générés). Choix : régénérés par `liens.mjs` puis `liens.mjs --plan` sur l'arbre fusionné (D28), sans retouche. Écart avec la tête B, vérifié : le registre gagne seulement « lnb » dans des listes de profils (masqué : 0 ligne) ; la table gagne 1 geste (deckung lnb › projekte du 15.12) |
| 85f84c2837 | merge du train 18, prod **36f731e830** (contient b00df8f9fd) | 2 conflits, les mêmes registres. Même choix (régénération). Écart avec 3d124abdef = le delta propre de la prod b00df→36f73, ligne pour ligne (le compteur `sites` reste décalé de +1 par B). LIENS-PLAN identique hors horodatage |
| c35e2de8e7 | **décision 118** : (a) le banc design lit `BOARD_CSS` ; (b) la feuille du board est posée au premier montage | — |
| 4a2d53c4ff | **D49** : `WORTLAUT-ABDECKUNG.md` régénéré par `scripts/v10/loi/wortlaut-abdeckung.mjs` | — |

**Intouchables.** `roles.js` : c'est la version de la prod, entrée par le merge sans conflit (`lnb` gagne `"projekte"`). `styles.js` (train 18, `.dka-akt`) : c'est aussi la version de la prod, entrée sans conflit. Je n'ai rien écrit dans ces deux fichiers. Les autres fichiers du delta (`LinienIcon.jsx`, `projektDetailStil.js`) ne contiennent que des ajouts.

**B4 personal-rechte face à lnb → projekte.** Les deux côtés ne touchent aucune ligne commune. B4 a modifié `rechte.js` (statut du canal `rechte_rt`, relecture au retour) et `rollenlisten-auf-rechte` (nachtrag_entscheiden). La prod donne à lnb le droit de VOIR seulement : `rechteDienst` est inchangé et l'écriture reste sur la matrice. Bancs droits, rôles, Verwaltung, Plansperre, sim5, qm1, rollen-16 et vertretung : verts (passages ci-dessous).

**Fichiers déjà relus par M40-RC que j'ai touchés, sur ordre (118 et D49) :**
- `src/modules/bestaetigung/boardStil.js` ;
- `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` (ligne 15 : import ; fin de ligne 74 : `useLayoutEffect`. Aucun numéro de ligne ne bouge) ;
- `src/__tests__/design.klassen-existieren.test.js` (une source de plus) ;
- `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` (généré).

Fichier neuf : `src/modules/bestaetigung/__tests__/b1-board-stil-erst-beim-montage-118.test.js`.

### Rouges causés par B (et non par la fusion)
| banc | cause | preuve | remède |
|---|---|---|---|
| `design.klassen-existieren` | **causé par B1 e10ca498d1** (porte visuelle BV1) : `.ub-ic` et `.ub-nw` ne sont définies que dans la feuille injectée de `boardStil.js` | rouge sur eaf89b5d72 (avant la fusion), vert sur la prod nue b00df8f9fd, en UTC et en Berlin. Deux voies : (a) étendre la liste des feuilles lues par le banc (précédent PW_STIL) ; (b) poser les classes de B1 sous clé | **décision 118** : (a) appliquée, avec en plus la feuille posée au premier montage (c35e2de8e7). Vert en UTC et en Berlin |
| `v10.loi` ③c | **causé par B** (trouvé par M40-RC ; ma sélection de bancs ne contenait pas v10.loi) : les bancs neufs citent des Wortlaut. 61 passe de 3 à 5 (b2-ln-haken-akzeptieren/-erhalten), 531 de 14 à 15 (b5-broadcast-geteilter-kanal) | rouge sur 85f84c2837 et sur c35e2de8e7, vert sur la prod nue | **D49** : régénération (4a2d53c4ff). Le diff ne contient que ces 2 décomptes et l'horodatage. 8/8 en UTC et en Berlin |

**Décision 118 (b).** `boardStil.js` ne s'appelle plus à l'import. `UnbestaetigtBoard` appelle `boardStilEinsetzen()` dans un `useLayoutEffect(…, [])`, donc avant la peinture. Un autre écran qui importe le module, ou le board sans l'afficher, ne pose rien dans `<head>`. Le banc neuf le vérifie en 5 points, avec un faux `document` posé avant l'import (le dépôt n'a ni jsdom ni happy-dom). Il est **rouge 5/5 sur eaf89b5d72** et **vert 5/5 après**, en UTC et en Berlin. Les registres LAUF 4, relancés après la 118, sont identiques hors horodatage : rien n'est commité.

### Bancs (`--maxWorkers=1`, flock)
| passage | tête | UTC | Berlin |
|---|---|---|---|
| B + voisins (droits, rôles, Verwaltung, Plansperre, board, lohn-konto-profile, audit-*, design.*, lauf4, bancs de la prod), 1 271 fichiers | 3d124abdef | 5 fichiers rouges : 4 lauf4 « Berlin exigé » (banc-befunde, -doublon, -last, -spielen) et design.klassen (B1) | 1 rouge : design.klassen (B1) |
| idem + delta du train 18 (DokumentAnsicht, lnversand, ln-format, projekt-format, k4, w5, of2…), 1 531 fichiers | 85f84c2837 | idem, 4 lauf4 et design.klassen | design.klassen, plus `lot-f-lesen-1111/dokumente-seit-pglite` (mesure de temps sous charge, 12,9 ms contre 2 × 6,6 ms). Rejoué seul : **7/7 en Berlin et 7/7 en UTC**. Fichier hors B et hors delta |
| 118 : bestaetigung, b1, lauf4, board, lohn-konto-profile, design.* (341 fichiers) | c35e2de8e7 | 337/341 : seuls les 4 lauf4 « Berlin exigé » sont rouges | **341/341** |
| v10.loi | 4a2d53c4ff | 8/8 | 8/8 |
| documents générés : v10.*, wortlaut, registre, abdeckung, manifest (247 fichiers) | 4a2d53c4ff | 245/247 : `hotfix-1113-register-v5-browser` (charge) et `v10.oeil-sol-propre-port-libre` (environnement, voir plus bas) | 246/247 : `hotfix-1113-register-v5-browser` (charge, build partagé `/tmp/rech-v5-dist`, la même famille que dans BI). Les deux bancs, rejoués seuls avec un dist propre : **9/9 en UTC et 9/9 en Berlin** |

**`v10.oeil` : rouge d'environnement, causé par moi.** Mes `npm run build` ont été lancés avec les `VITE_SUPABASE_*` réels de la session. Le `dist/` produit porte donc une adresse réelle, et le garde-fou banc-ohne-prod refuse de le servir (`distPruefen` : 1 fichier). Sur eaf89b5d72, le banc était vert parce qu'il avait construit lui-même son `dist/` avec les adresses factices. J'ai reconstruit `dist/` avec ces adresses factices : 140 assets, 0 adresse réelle, et le banc est vert. Aucun code n'est en cause. Aucun banc du passage précédent n'en dépendait. **Ce point vaut pour tout banc qui sert `dist/` : il faut construire avec les adresses factices.**

lohn-konto-profile est vert à chaque passage, en UTC et en Berlin. Je n'y ai pas touché.

**Autres contrôles**
- **Manifeste** `db-manifest.mjs vergleich` : 0 écart (2547 acceptés), en UTC et en Berlin, sur 3d124abdef et sur 85f84c2837.
- **Build** : rc=0, **140 assets**, `MAX_ASSETS = 140`, sur 3d124abdef, 85f84c2837 et c35e2de8e7.
- **eslint** sur les fichiers apportés par la prod : 1 erreur héritée, `sim5-teamleiter-nur-lesen.test.js:51` (`readFileSync` inutilisé, déjà présente sur 24e94a47d2). Fichiers de la 118 : 0.

**Pour M3 (pose de B) :** prod de base 36f731e830. Aucune migration ajoutée par B.

## B — fusions de prod jusqu'au train22 (M40-P8, 05.12 ~07:00–16:30Z) — tête **f26d8c94d6**

- Branche `m10/b-integration-1204` : 4a2d53c4ff → **f26d8c94d6**, en avance rapide (merges seulement, aucun rebase, aucun force-push). Auteur M40-P8.
- Prod contenue : front **e3873c04c0** (train22) ; base + 100700 + 100800 + 100000 + 100100…100500 + 100900…100920 + 101100. Le train23 (8de73ed3ef) et le lot Admin (9544f12474) ne sont **pas** dans B : M3 les fusionne à la pose (message de 14:33Z). Le croisement ci-dessous en tient compte.

### 1. Fusions (la prod dans un commit à part, D67) et conflits
| commit | fusion | conflits et résolution |
|---|---|---|
| 0ae4301c37 | prod afd5b1e51c (contient l'int5 08fbe1140e et M9 primaire 92fc1205c6) | ETAT-CIBLE.md : union D59, les 5 entrées de l'int5 d'abord, puis les 4 de B ; LIENS-* côté prod |
| a3261f1a45 | lot 29 @4291a90c71 | ETAT-CIBLE.md : la ligne du lot d'abord, puis les 4 de B |
| 2c3a8eb068 | lot 32 @0c3bbd76e0 | ETAT-CIBLE.md : la ligne du lot 32 après celle du lot 29. B n'a pas T8 : la ligne zwilling:schritt_steuerung_1204 du lot 32 est la seule |
| 458fce97d3 | prod 9e6fed5808 (train19) | vertretung NACH + 100000 ; LIENS-* côté prod |
| db8d8c6cce | prod c64e02ad4e (train20) | ETAT-CIBLE + fuhrpark:glocke_lot2_1205, texte de la prod tel quel ; vertretung + les 8 migrations du train20 ; LIENS-* côté prod |
| 842d85d60a | 29-bis @cbff73f919 (posé 6edf9df64a) | vertretung + 101100 |
| 5c27250c03 | prod 2a6dfe85c4 (train21) | vertretung : un commentaire ; LIENS-* côté prod |
| 1ae707f5d1 | prod e3873c04c0 (train22) | vertretung : un commentaire, aucun nom neuf ; LIENS-* côté prod |

Registres lauf4 réglés par leurs générateurs (D61, voie D28), toujours dans un commit séparé, sans retouche : 7107a26d93, 91d3bea8ce, e7e21b793e, 33b8a2ee52, aca0564b2e, f26d8c94d6. Commandes : `TZ=Europe/Berlin node scripts/v10/lauf4/liens.mjs ; liens.mjs --plan ; leser-anker-poser.mjs ; kontrollen.mjs`.

### 2. Preuve 137
- **(A)** e3873c04c0 et 6edf9df64a sont ancêtres de la tête. Les bancs ci-dessous ont été refaits APRÈS la dernière fusion et la régénération.
- **(B)** Delta de prod depuis la dernière base relue de B (36f731e830 → e3873c04c0, 297 fichiers), croisé avec le lot B (113 fichiers hors lauf4). Communs : `docs/schalter/ETAT-CIBLE.md` et `vertretung-pglite.test.js`, deux unions détaillées au §1. Aucun fichier de code commun. Train23 et lot Admin (100930, 100940, 102200, front du lot 3) : B n'a aucune migration et ne touche ni fuhrpark ni material. **Recouvrement vide** : décision 136.
- **(C)** B n'a **aucune migration hors prod**, donc aucune fonction redéfinie et rien à hacher.

### 3. Bancs sur f26d8c94d6 (`--maxWorkers=1`, un groupe à la fois sous `flock /tmp/banc.lock`, UTC PUIS Europe/Berlin)
| groupe | UTC | Berlin |
|---|---|---|
| x : delta depuis c64e02ad4e (dont les 9 tests du train22) + b1 + lohn-konto-profile + v10.loi + t12 + vertretung + bestaetigung | 854/854 | 854/854 |
| mod : projekte, ln, verwaltung | 4596 verts, 6 sautés, 1 fichier rouge (voir ci-dessous) | idem |
| fuhrpark (tous les bancs fuhrpark, tuev, fuehrerschein, adac, fahrzeug) | 1561/1561 | 1561/1561 |
| audit-* + design.* | 1275/1275 | 1275/1275 |
| lauf4 | 2223 verts, 0 test rouge ; 4 fichiers refusent l'UTC par construction (banc-befunde, -doublon, -last, -spielen) | 2402 verts, 5 sautés, 0 rouge |
- **Rouge de mod, préexistant à B et reproduit sur la prod** : `src/modules/ln/__tests__/hotfix-1113-register-v5-browser.test.js` (et sa variante -rendu). Les deux fichiers relancent une build vite dans le même dossier partagé `/tmp/rech-v5-dist` ; la seconde tombe sur le garde-fou ma-vorrat (« marqueur absent de sw.js »).
  - Rejoués ensemble, ils tombent de la même façon sur la **prod pure 2a6dfe85c4** et sur B.
  - Chacun est vert seul (6/6 sur B en UTC).
  - B n'a aucun écart avec la prod sur ces fichiers, ni sur vite.config.js, scripts/lib/ma-vorrat.mjs ou public/sw.js.
  - Déjà noté dans la section M40-PB (« build partagé »). C'est un défaut du banc, que je n'ai pas corrigé : hors du lot, à confier à son auteur.
- Manifeste `db-manifest.mjs vergleich` : **0 écart** (2713 acceptés), en UTC et en Berlin.
- Build avec les 4 `VITE_SUPABASE_*` factices (D70) : rc=0, **140 assets** ; grep des 4 valeurs réelles dans dist/ : 0, 0, 0, 0. dist/ supprimé, rien de commité.

### 4. Pour la pose (M3)
Aucune migration, aucun cron, aucune edge : le front seul. M3 fusionne 8de73ed3ef et 9544f12474 à la pose (conflits attendus : LIENS-*, ETAT-CIBLE.md, vertretung).

### Clés à allumer après la pose
Toutes AUS à la pose. Je n'allume rien. Ordre inchangé :
1. `glocke:panel_v2` = an (s'il ne l'est pas déjà), PUIS `einsatzsteuerung:avis_eine_pro_woche_1204` (D1).
2. `planung:fond_lesen_ohne_cas_1204` (contrôle à deux navigateurs).
3. `verwaltung:nicht_planbar_rueckzug_1204`.
4. `rechte:rt_wieder_lesen_1204`.
Rappel de la section M40-BI : la porte visuelle BV1 (style du board, icônes) agit sans clé.
