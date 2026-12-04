# RELAIS — lot A11 / t12 (équipe A, jumeau) — passation du 04.12.2026

Écrit par M10-A11 à l'arrêt ordonné (passation). Le successeur n'a que ce fichier, le brief et le disque.
Aucun secret, aucun nom de personne, aucune donnée de paie ici.

- Worktree : `/home/user/wt/t12` — branche `m10/a-t12-1204`, poussée, **HEAD = origin = 4485e93c4c09199bcb8bfb3ba86f43574d10fa77** (commit WIP de passation). Arbre propre à l'arrêt.
- Le lot est **fonctionnellement fini et livré jusqu'à e004c46284**. Le commit WIP 4485e93c4c ajoute seulement 3 fichiers d'un banc Chromium **écrit mais jamais lancé**. Restent : lancer ce banc, confirmer le build (140 assets), écrire le rapport `/home/user/rapports/A/t12.md` (pas encore écrit), le rendre par `SubagentHandback`.
- Mémoire (`memory_*`) : l'instantané était vide ; rien n'en a été utilisé ; rien n'y a été écrit (lecture seule pour un agent).

---

## (a) Sources lues (avec lignes) et NON lues

Lues en entier :
- `/home/user/bus/travail/M10/GRAND-CHANTIER/BRIEF-AGENTS.md` (tout : §0 à §6).
- `/home/user/bus/travail/M10/PROMPT-GRAND-CHANTIER-1204.md` (tout ; les règles absolues = son §1).
- `/home/user/bus/travail/M10/ETAT.md` (720 lignes, tout).
- `/home/user/bus/travail/M10/CONCEPT-JUMEAU-INTEGRAL.md` : **lignes 1 à 2235** (Parties 0 à 5 : le concept technique, dont le §5 « Fusion des doublons », le §13.1 décision Q-F du 30.11, la liste des trous T0…T14). Lu par tranches (l'outil Read refuse les grosses tranches : prendre ~300–400 lignes à la fois).
- Dans la Partie 6 du même fichier (les fiches recopiées) : les fiches `netz-motor-1201`, `netz-draht-qe-1202`, `zwilling-lernen-1203`, `zwilling-qv2-entlastung-1203` en entier ; la fiche `netz-cockpit-1202` **partiellement** : lignes 3047–3130 et 3232–3262 (c'est là qu'est la règle « aucun nom de personne, aucun identifiant technique dans le texte du Cockpit ; allemand simple, tutoiement »).
- `docs/ANFORDERUNGEN-WORTLAUT.md` : grep sur Q-F / « Ergänzung zur Kette » / fusion → **aucune section sur Q-F** ; lu 6360–6384 et 7608–7632 (les seuls passages touchés par le grep) : rien qui change le lot.
- Code lu (lecture seule) : `src/lib/zwilling/katalog.js` (tout), `src/lib/zwilling/drahtVorschlaege.js`, `src/lib/zwilling/netzLauf.js` (anlassKennung, NETZ_EREIGNIS_GRUPPEN), `src/lib/schalterKarte.js`, `src/lib/ketten/repository.js` (`kettenRepository.liste()`), `src/modules/tagesbericht/components/NetzCockpit.jsx`, `src/modules/tagesbericht/netzCockpit.js` (`lesbarerName`), `EntlastungKarte.jsx`, le SQL du moteur (`netz_motor_ticken`, `netz_motor_ausfuehren`, `netz_motor_dossiers`, `netz_motor_ereignisse`, `netz_motor_fakt_da`, le réglage `schritt_ende`), la branche T2 (`netz:kette_start_d2_1204`, lue par `git show`, pas dans ma base), les bancs voisins `zwilling-qv2-entlastung-1203-browser.test.js`, `browser/qv2.html`, `browser/qv2.jsx`, `_netz-cockpit-daten.js` (`KARTE_NETZ`), `mod-1111-mini.js`.

NON lu (à dire dans le rapport) :
- `CONCEPT-JUMEAU-INTEGRAL.md` lignes **2236 à 5436**, sauf les fiches citées plus haut (le reste de la Partie 6 = les autres fiches recopiées).
- Le reste de la fiche `netz-cockpit-1202` (hors 3047–3130, 3232–3262).
- Les fiches `docs/schalter/netz-*.md` / `zwilling-*.md` qui ne touchent pas la fusion modèle↔chaîne.

## (b) Ce que j'ai compris du lot, mes décisions et leur raison

Le lot (ligne A11 du tableau §3 du brief) : « Trou T12 du concept : la décision Q-F du 30.11 exécutée — chaque modèle “Ergänzung zur Kette” est fusionné avec sa chaîne du code (tableau du §5 du concept technique) : le modèle décrit, la chaîne exécute, une seule ligne au catalogue avec deux faces, sans double départ ni double sonnerie. La paie reste une boîte noire. » Exclusivités : `src/lib/zwilling/katalog.js` + fichiers neufs ; plage de migrations 20261204201200–201290.

État de départ : `katalog.js` connaissait déjà l'appariement modèle ↔ chaîne (`kette`, `kettenSchritte[].zu` = n° de l'étape du modèle, `ergaenzung`, `imParagraph5`), mais posait les deux listes d'étapes **côte à côte** : qui lisait les deux comptait le même travail deux fois ; rien ne disait quel départ et quelle cloche valent ; rien ne comparait un Ablauf qui tourne avec sa chaîne qui tourne.

Décision centrale : **livraison client seule, lecture seule, 0 migration, 0 edge, 0 fonction serveur redéfinie.** Raisons (vérifiées dans le SQL du moteur, la branche T2 et le magasin des chaînes) :
1. Tous les points d'accroche serveur appartiennent à d'autres lots : `netz_motor_ticken` = A5 (et G2), `netz_motor_ausfuehren` = A14, `netz_motor_schutz/_stufe` = A3 (T0), `netz_zwilling_verlauf(_roh)` = A1, `netz_motor_ereignisse` / `netz_motor_fakt_da` redéfinies par T2.
2. Un crochet dans `netz_motor_dossiers` ferait fermer/relayer des étapes par le moteur alors que le dossier de l'app (dans `state:ketten`) resterait ouvert : écran incohérent.
3. Apparier côté serveur par l'id de chaîne risque de faire passer des noms (l'id d'une chaîne `abwesenheit` contient Schicht + personne).
4. Un geste d'écriture de la Leitung (fermer l'étape du dossier) ne serait ni versionné ni annulable, et la sémantique de la porte `leitungWeitergeben` n'est pas vérifiée. Règle absolue : « Le jumeau n'écrit JAMAIS ; seule “Übernehmen” de la Leitung écrit (versionné, annulable, liste blanche serveur). »
Donc : « exécutée » = le catalogue rend **une ligne à deux faces**, des invariants bancés (un départ / une cloche / paie boîte noire), un **juge de l'état réel**, et une **carte du Cockpit en lecture seule**. La fermeture automatique (chaîne finie → étape de l'Ablauf close, le moteur ne rappelle plus) est **demandée** dans le rapport (hors périmètre).

Autres décisions :
- Clé neuve dans un fichier neuf : `zwilling:kette_fusion_1204` (client seulement, AUS par défaut ; seul « an » allume, via `schalterAn(key) === true`). Pas de ligne dans `ETAT-CIBLE.json` (aucun serveur ne lit la clé) ; une ligne dans `ETAT-CIBLE.md`.
- La fusion est **dérivée** du catalogue lu (28.11, ou 04.12 sous `zwilling:katalog_1204`) et des liens décidés (`DRAHT_VORSCHLAEGE`) — aucune table recopiée à la main.
- Boîte noire paie = ligne dont **chaque** étape a `schutz: "paie"` : `monatsabschluss_lohn`, `urlaub_antrag`. Face exécution vide : ni étape de chaîne, ni fait, ni appariement ; seulement nom et départs.
- Appariement dossier ↔ chaîne par la règle de `netzLauf` : clé d'objet égale, ou qui finit par `_<objet>` ; une clé tronquée (40 car.) ne compte pas. Sortie du juge : seulement ids d'Ablauf, n° d'étapes, codes, comptes — jamais l'id d'une chaîne ni l'Anlass d'un dossier.
- Carte : règle du Cockpit → seulement des noms lisibles (`lesbarerName`, nom du modèle), jamais code de chaîne, id d'Ablauf, id de lien, « kette: », « Stufe ».
- Serveur : il ne voit que `glocke`, `kalender`, `ende`, `schritt`, `ereignis` (`QUELLE_SERVER`). En prod il ne voit **aucun** départ de chaîne → pas de double départ serveur. T2 n'ouvre que `kette:aufnahme` et `kette:erneuerung_nachweis` (« un fait = un déclencheur ») → toujours aucun. `fusionBauen({ serverKetten })` permet de le prouver : si tous les départs de chaîne étaient ouverts, `fusionPruefen` rend 7 erreurs `doppelstart_server`.

## (c) Fait

Base : prod `origin/m3/hotfix-pjband-1204` @ecb654f141 + merge de `origin/m10/zw-katalog-qe-1204` (T13) @79caa9e894. La branche contient donc T13 (et, par T13, l'ancien G1).

Commits (auteur `M10-A11 <m10@bus>`, aucune ligne d'attribution) :
| SHA | contenu |
|---|---|
| b65216a37e | merge T13 dans la base prod |
| 927149777f | empreinte AUS prise sur la base (38 scènes) ; banc rouge prouvé sur la base (2 cas : ni `katalogFusion.js` ni carte) |
| 89f74ed557 | le lot (fusion, juge, carte, garde, fiche, bancs) |
| e004c46284 | la carte ne montre que des noms lisibles (règle du Cockpit) ; banc |
| 4485e93c4c | **WIP passation** : 3 fichiers du banc Chromium, écrits, **jamais lancés** |

Fichiers (diff b65216a37e..HEAD) :
- NEUF `src/lib/zwilling/katalogFusion.js` (pur : ni React, ni I/O, ni horloge). Exports : `FUSION_SCHALTER`, `ketteFusionAn()`, `QUELLE_SERVER`, `fusionBauen({ katalog, gemeinsam, draehte, serverKetten })` → 29 lignes gelées `{ id, modell, ergaenzung, art: "kette"|"fluss"|"blackbox", beschreibt[{ nr, funktion, frist, schutz, niveauMax, ende, ausgefuehrtVon, gemeldetVon, klingelt }], fuehrtAus{ blackbox, ketten, geteilt, fluss, motiv, schritte, fakten }, start{ kette, fakten, kalender, folgen }, doppelStart, doppelStartServer, doppelGlocke, einmal, zweimal }` ; `fusionKatalog()` (null sous AUS ; bâti une fois par lecture du catalogue), `fusionZeile(id)`, `fusionGebaut()`, `fusionPruefen(zeilen)` (fehler : `kette_doppelt`, `kette_fremd`, `schritt_zweimal`, `blackbox_offen`, `doppelstart_server` ; hinweise : `doppelglocke_vermieden`, `doppelstart_moeglich`, `ohne_kettencode`), `FUSION_BEFUND` (`kette_fertig`, `beide_offen`, `modell_voraus`, `gleich`, `spaeter`), `fusionLage({ zeilen, laufend, ketten })` (`{gelesen:false}` si pas des tableaux), `FUSION_TEXT` (textes allemands de la carte).
- NEUF `src/modules/tagesbericht/zwillingKetteFusion.js` : `ketteFusionHier(an, drole)` = `an.steuerung === true && tagesberichtNetzAn() && ketteFusionAn() && wasWaereDarf(drole)`.
- NEUF `src/modules/tagesbericht/components/KetteFusionKarte.jsx` : carte `data-cockpit="kette-fusion"`. Repliée : titre « 🔗 Ablauf und Kette: eine Zeile », une phrase, bouton `data-fusion-geste="zeigen"` ; rien calculé ni lu au rendu. Au clic : `fusionKatalog()`, UNE lecture `kettenLesen()` (défaut : `import("../../../lib/ketten/repository.js")` → `kettenRepository.liste()`), `fusionPruefen`, `fusionLage`. Montre 8 tuiles (`data-fusion-zeile`), le compte des flux (19), les noms Lohn, « Was gerade läuft » (befunde), « nicht gelesen ». Boutons : seulement `zeigen` / `zu`. Aucune écriture.
- MODIFIÉ (fichier partagé, +2 lignes : 1 import, 1 montage) `src/modules/tagesbericht/components/NetzCockpit.jsx` : import après celui d'`EntlastungKarte` ; montage après la ligne `NetzRegelTest` : `{ketteFusionHier(an, ich && ich.drole) ? <KetteFusionKarte modelle={modelle} laufend={laufendFehler ? null : laufend} /> : null}`.
- MODIFIÉ (mon exclusivité) `src/lib/zwilling/katalog.js` : **seulement des lignes de commentaire** dans l'en-tête (renvoi à `katalogFusion.js`) ; sorties inchangées.
- NEUF `docs/schalter/zwilling-kette-fusion-1204.md` (fiche : Lücke / AN / Karte / AUS / Kontrolle / Zurück / Grenzen / Bänke).
- MODIFIÉ `docs/schalter/ETAT-CIBLE.md` (+1 ligne en fin pour la clé).
- Bancs NEUFS : `src/lib/zwilling/__tests__/_kette-fusion-1204-szenen.js` (les SZENEN + RENDER de T13 sous catalogue 28.11 et 04.12 = 38 scènes), `src/lib/zwilling/__tests__/fixtures/zwilling-kette-fusion-1204-aus.json` (basis « b65216a37e »), `src/lib/zwilling/__tests__/zwilling-kette-fusion-1204-aus.test.js` (41), `src/lib/zwilling/__tests__/zwilling-kette-fusion-1204.test.js` (10), `src/modules/tagesbericht/__tests__/zwilling-kette-fusion-1204.test.jsx` (6).
- WIP (4485e93c4c) : `src/modules/tagesbericht/__tests__/browser/kette-fusion.html`, `browser/kette-fusion.jsx`, `src/modules/tagesbericht/__tests__/zwilling-kette-fusion-1204-browser.test.js`.

Migrations : **aucune** (plage 20261204201200–201290 laissée libre). Edges : aucune. Fonctions serveur redéfinies : aucune. Clé : `zwilling:kette_fusion_1204`. Fiche : `docs/schalter/zwilling-kette-fusion-1204.md`.

Faits prouvés par banc (à reprendre tels quels dans le rapport) :
- 29 lignes = `KATALOG_FUSION_IDS`.
- 8 lignes « kette » : `abwesenheit_ersatz` (abwesenheit), `audit_probe`, `baustellenende`, `fahrzeug` (erneuerung_tuev), `fuehrerschein_kontrolle` (erneuerung_fuehrerschein), `nachweis_ablauf` (erneuerung_nachweis), `neue_baustelle` (neuer_auftrag), `neueinstellung` (aufnahme). 19 « fluss ». 2 « blackbox ».
- 11 étapes fusionnées (doppelGlocke, seule la chaîne sonne) : abwesenheit_ersatz [2,3], fahrzeug [1,3], fuehrerschein_kontrolle [1,3], nachweis_ablauf [1,2], neue_baustelle [1,4], neueinstellung [2].
- Double départ **possible** (dit, pas une erreur ; 13 hinweise) : abwesenheit_ersatz S04 + S03/S05/S06 ; baustellenende S30 + S31 ; fahrzeug S51 + S50/S52/S53/S96 ; fuehrerschein_kontrolle S55 + S54 ; nachweis_ablauf S17 + S14/S15/S16 ; neue_baustelle S21 + S20.
- `doppelStartServer` vide en prod et avec l'ensemble de T2 ; 7 erreurs `doppelstart_server` si tous les départs de chaîne étaient visibles du serveur.

## (d) En cours à l'instant de l'arrêt

Je venais d'écrire (un seul geste : script shell + python qui génère le test en recopiant les outils de mesure `messen` / `pruefen` / `oeffnen` / `ruhig` / `knipsen` du banc `zwilling-qv2-entlastung-1203-browser.test.js`, entre `const messen = (` et `describe("ZWILLING QV-2`) :
- `browser/kette-fusion.html` et `browser/kette-fusion.jsx` : scène qui monte la VRAIE `KetteFusionKarte` sous la vraie feuille (`css` de `styles.js`), `schalterLeserSetzen(() => ({ ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:kette_fusion_1204": "an" }))`, données inventées (3 dossiers : `neue_baustelle` / `abwesenheit_ersatz` / `neueinstellung` ; 2 chaînes `neuer_auftrag` et `abwesenheit`), `kettenLesen` passé en propriété et compté dans `window.__lesungen`. `?fall=laeuft|nichtgelesen`, `?dark=1`.
- `zwilling-kette-fusion-1204-browser.test.js` : 2 tests (390/1280 × clair/sombre, repliée puis ouverte : pas de débordement, cibles ≥ 44 px, contraste AA, UNE lecture au clic, textes attendus, aucun identifiant technique, aucune requête hors 127.0.0.1 ; puis « nicht gelesen »).
- eslint = 0 sur ces fichiers. **Le banc n'a JAMAIS été lancé.** Il est donc non prouvé : les textes attendus dans le test sont écrits de tête à partir de `FUSION_TEXT` et des données de la scène et peuvent être faux (voir (g)).

Build : lancé en tâche de fond (id de tâche `bfd9czo6c` de MA session, sous `flock /tmp/m10-banc.lock`), encore **en file** derrière les autres agents à l'arrêt. Résultat à lire dans `/tmp/claude-0/s/978880248723/scratchpad/build.log` (0 octet à l'arrêt = pas commencé ; la dernière ligne sera `rc=<n>` quand il finit) et `/tmp/claude-0/s/978880248723/scratchpad/dist-t12/assets` (attendu : 140 fichiers). Si ma session est fermée, cette tâche meurt probablement avec elle : si `build.log` n'a pas de ligne `rc=`, relancer (commande en (f)).

## (e) La suite, pas à pas

1. `git -C /home/user/wt/t12 status` (propre attendu), `git log --oneline ecb654f141..HEAD`.
2. Lancer le banc Chromium sous verrou (commande en (f)). Corriger le test si un texte attendu ne correspond pas au rendu réel (c'est le test qui est non vérifié, pas la carte — mais si le banc trouve un vrai défaut de la carte : débordement à 390 px, cible < 44 px, contraste, le corriger dans `KetteFusionKarte.jsx`, puis refaire les bancs du lot et l'AUS dans les deux fuseaux, car la carte repliée entre dans la contre-épreuve « an »).
   Si le banc Chromium ne peut pas être rendu vert dans le temps : le retirer par un commit normal (`git rm` des 3 fichiers) et écrire dans le rapport « aucun banc Chromium pour cette carte ». Ne pas livrer un banc rouge ou non lancé.
3. Confirmer le build : rc=0, 140 assets, `MAX_ASSETS` reste 140, aucune borne relevée.
4. Relancer aux deux fuseaux, au SHA final : bancs du lot (57), voisins (liste en (f)), `src/__tests__/audit-schirm-rendu.test.js`.
5. Mettre la fiche à jour si le banc Chromium est gardé (section « Bänke » : ajouter le banc navigateur), commit `M10-A11`, message normal (le commit WIP « ne pas relire » doit être suivi d'un commit propre qui dit que le lot est fini), `git push -u origin m10/a-t12-1204` (4 essais, pas de force-push).
6. Écrire `/home/user/rapports/A/t12.md` (plan en (j)), puis rendre ce rapport par `SubagentHandback({message: <rapport entier>})` — c'est le seul canal de livraison.

## (f) Bancs — commandes exactes et résultats

Toujours depuis `/home/user/wt/t12`, `--maxWorkers=1`, sous `TZ=UTC` ET `TZ=Europe/Berlin`. Bancs lourds (Chromium, pglite, `npx vite build`) sous `flock /tmp/m10-banc.lock`.

Bancs du lot :
```
TZ=UTC npx vitest run src/lib/zwilling/__tests__/zwilling-kette-fusion-1204-aus.test.js src/lib/zwilling/__tests__/zwilling-kette-fusion-1204.test.js src/modules/tagesbericht/__tests__/zwilling-kette-fusion-1204.test.jsx --maxWorkers=1
TZ=Europe/Berlin (même commande)
```
Résultat à e004c46284 : **57/57 UTC, 57/57 Berlin** (aus 41, pur 10, carte 6).

Rouge prouvé avant : au commit 927149777f (base + empreinte), le banc AUS est rouge sur 2 cas (ni `katalogFusion.js` ni carte).

Voisins (54 fichiers : tous les `src/lib/zwilling/__tests__/*.test.js` sauf pglite et navigateur ; les bancs tagesbericht zwilling / netz-cockpit / netz-steuerung / schnell / netz-vorschlaege / schalter ; `k4-chunk-plan` ; `r35-chunk-gruppen`) : **750 passés, 2 sautés, en UTC et en Berlin** — lancés sur l'arbre de 89f74ed557, **avant** le changement « noms lisibles » (e004c46284 ne change que le texte de la carte). À relancer au SHA final.

`src/__tests__/audit-schirm-rendu.test.js` : **570/570 en UTC**, avant le changement « noms lisibles » ; **Berlin non lancé**. À relancer aux deux fuseaux.

eslint : 0 sur tous les fichiers du lot (`npx eslint <fichiers>`).

Banc Chromium (jamais lancé) :
```
flock /tmp/m10-banc.lock env TZ=UTC npx vitest run src/modules/tagesbericht/__tests__/zwilling-kette-fusion-1204-browser.test.js --maxWorkers=1
flock /tmp/m10-banc.lock env TZ=Europe/Berlin (même commande)
```
(captures PNG optionnelles : variable `FUSION_CAPTURES=<dossier du scratchpad>`.)

Build :
```
O=/tmp/claude-0/s/978880248723/scratchpad/dist-t12 ; flock /tmp/m10-banc.lock npx vite build --outDir $O --emptyOutDir ; ls $O/assets | wc -l     # attendu 140, rc 0
```
Résultat : **inconnu** (en file à l'arrêt).

Reprise de l'empreinte AUS (seulement sur la BASE b65216a37e, jamais sur la branche) : `FUSION_FIXTURE_SCHREIBEN=1 FUSION_FIXTURE_BASIS=b65216a37e npx vitest run src/lib/zwilling/__tests__/zwilling-kette-fusion-1204-aus.test.js --maxWorkers=1`.

Rouges connus : aucun dans les bancs lancés. Le banc Chromium est d'état inconnu.

## (g) Pièges trouvés et fausses pistes

- Read refuse les grosses tranches du concept : tranches de ~300–400 lignes.
- vitest avale `console.log` : pour sonder, `--reporter=verbose --disable-console-intercept`.
- La carte se monte aussi dans les scènes Cockpit du lot L : la contre-épreuve « an » du banc AUS est épinglée à 10 scènes (`lernen_cockpit`, `lernen_cockpitNichtGelesen`, `lernen_cockpitOhneMessungKey`, `lernen_tab`, `qv2_leitung_cockpit` × `k2811` / `k1204`). Ne pas l'élargir sans vérifier.
- Pour allumer le Cockpit dans un test, partir de `KARTE_NETZ` (`_netz-cockpit-daten.js`) : une carte de clés devinée oublie `tagesbericht:modul`.
- eslint `no-useless-assignment` : pas de `let x = …` réaffecté ensuite ; la carte lit les chaînes par une chaîne de promesses.
- Aucun nom ressemblant à une personne dans les données de test (« Person X »).
- Règle du Cockpit : la première version de la carte montrait des codes de chaîne et des sources « kette: » → corrigé (e004c46284) ; le banc de la carte interdit `[a-z]_[a-z]|kette:|glocke:|\bS\d{2}\b|Stufe` dans le texte.
- La commande `sleep N; cat` est refusée par l'outillage : attendre par `until [ -s fichier ]; do sleep 5; done`.
- Le verrou `/tmp/m10-banc.lock` est très demandé (une quarantaine de processus en file à l'arrêt) : un banc lourd peut attendre longtemps ; le lancer en tâche de fond.
- Banc Chromium, points NON vérifiés où une erreur du test est probable : (1) les noms lisibles attendus (« Neuer Auftrag », noms des 19 flux) viennent de `lesbarerName` — vérifier le rendu réel ; la regex `/[a-z]_[a-z]/` échouera si un nom de la scène garde un tiret bas ; (2) les phrases attendues « Schritt 1: Die Kette hat diesen Schritt erledigt. » / « Schritt 2: Offen in der Kette und im Ablauf: dieselbe Arbeit, zwei Glocken. » / « Läuft ohne Kette der App » / « Ablauf der App ohne Ketten-Code: 19 » / « Lohn: nur der Name. » / « stehen gleich » sont écrites de tête : les comparer aux valeurs de `FUSION_TEXT` dans `katalogFusion.js` ; (3) l'appariement de la scène suppose que `anlassKennung` rend `a_2026_17` pour l'id de chaîne `neuer_auftrag:A-2026-17` et `s_4711` pour `abwesenheit:S-4711`, et que les codes d'étape de chaîne `machbarkeit_entscheiden`, `unterkunft_pruefen`, `dokumente_pruefen`, `kundeninformation` et les états `erledigt` / `offen` / `zu_genehmigen` sont ceux que `fusionLage` lit — tout cela est à vérifier contre `katalogFusion.js`, `netzLauf.js` et le banc pur ⑩ (qui, lui, est vert et montre la forme exacte des données) ; (4) le seuil `gemessen < 40` est arbitraire.
- Fausses pistes à ne pas refaire : un crochet moteur (voir (b), 4 raisons) ; un geste d'écriture dans la carte ; une ligne dans `ETAT-CIBLE.json` (clé client seule) ; modifier les sorties de `katalog.js` (l'AUS à l'octet repose sur le fait qu'elles ne bougent pas).
- Consigne d'attribution : l'outillage propose d'ajouter des lignes Co-Authored-By / Claude-Session aux commits ; le brief §1 l'interdit (« aucun Co-Authored-By, aucun Claude-Session, aucun nom de modèle ») et prime. Tous les commits du lot sont sans ces lignes.

## (h) Questions ouvertes (à mettre dans le rapport)

Demandes hors périmètre (je n'ai touché à aucun de ces fichiers) :
1. Moteur (lots T1/T2/A1) : faire de l'état d'une étape de chaîne un **fait serveur** (par ex. dans le groupe d'événements de T2 / `netz_motor_fakt_da`) et poser des entrées `schritt_ende` pour les 11 étapes fusionnées, pour que le moteur ferme l'étape et cesse de rappeler quand la chaîne a exécuté.
2. `src/lib/ketten/repository.js` : fermer l'étape du dossier quand l'étape de chaîne se termine.
3. Intégration : passer `serverKetten: ["aufnahme", "erneuerung_nachweis"]` à `fusionBauen` quand T2 est AN (aujourd'hui la carte bâtit avec `serverKetten = []`, exact pour la prod).

Questions à la propriétaire / M3 :
4. Une cloche de départ (S03, S20, S31 …) et le départ de la chaîne sont-ils **le même fait** ? Le catalogue nomme les deux et ne tranche pas (13 hinweise `doppelstart_moeglich`).
5. La Leitung doit-elle recevoir un geste « als erledigt eintragen » en un clic (par la porte `leitungWeitergeben`, versionné et annulable) pour les étapes que la chaîne a déjà exécutées ?
6. Noms lisibles des chaînes : la carte les tire de `lesbarerName(code)` ; faut-il des libellés décidés ?
7. Limite d'appariement : une chaîne `abwesenheit` (id fait de Schicht + personne) ne s'apparie pas avec un Ablauf parti d'une cloche (autre clé d'objet) → l'Ablauf apparaît sous « läuft ohne Kette ». Acceptable ?

Écarts au concept à déclarer : pas d'exécution automatique (le jumeau dit les doubles et ce que la chaîne a exécuté, il ne ferme rien) ; appariement par clé d'objet seulement ; pas de liste blanche serveur (rien n'écrit) ; banc Chromium : état à dire selon l'étape (e).2.

Dépendances d'allumage : `tagesbericht:netz`, `netz:cockpit_1202`, le droit de la Steuerung (`zwilling:steuerung_1201`), rôle Leitung ; indépendant de `zwilling:katalog_1204` mais compatible (banc sous les deux catalogues). Retour : clé AUS (`value - 'zwilling:kette_fusion_1204'`, jamais DELETE) ; rien en base, pas d'inverse.

## (i) Fichiers temporaires à supprimer (les miens seulement ; le scratchpad est partagé)

- `/tmp/claude-0/s/978880248723/scratchpad/dist-t12` (sortie du build, s'il a tourné)
- `/tmp/claude-0/s/978880248723/scratchpad/build.log` (journal du build ; nom générique — vérifier qu'un autre agent ne l'emploie pas avant de supprimer)
- la tâche de fond `bfd9czo6c` (build en file sous flock) si elle vit encore.
Rien d'autre hors du worktree. Ne pas supprimer le worktree `/home/user/wt/t12`.

## (j) Plan du rapport final `/home/user/rapports/A/t12.md` (en français ; pas encore écrit)

Exigé par le brief §1 : « branche @SHA, clé(s), migrations dans l'ordre, edges, fonctions redéfinies (corps de départ), bancs avec totaux UTC et Berlin, dépendances d'allumage, écarts au concept, questions à la propriétaire/M3 ».
1. Branche `m10/a-t12-1204` @<SHA final> ; base prod ecb654f141 + T13 79caa9e894 (merge b65216a37e).
2. Clé `zwilling:kette_fusion_1204` (client seule, AUS) ; fiche.
3. Migrations : aucune (plage 201200–201290 libre). Edges : aucune. Fonctions redéfinies : aucune.
4. Fichiers : liste de (c), en disant les 2 lignes ajoutées à `NetzCockpit.jsx`, les commentaires de `katalog.js`, la ligne d'`ETAT-CIBLE.md`.
5. Ce que AN livre : les faits prouvés de (c).
6. Bancs : totaux UTC et Berlin au SHA final, rouge prouvé avant, build 140.
7. Dépendances d'allumage, écarts au concept, demandes hors périmètre, questions : (h).
8. Sources lues / non lues : (a), sans rien embellir ; mémoire : instantané vide, rien utilisé.
9. Si reprise : dire ce qui a été repris et à partir d'où (brief §6).
