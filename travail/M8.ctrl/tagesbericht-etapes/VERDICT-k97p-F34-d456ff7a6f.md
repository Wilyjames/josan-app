# Verdict k97p — Tagesbericht F3 « Josan » + F4 « Diktat »

Branche `ersatz/tb-f3f4-josan-diktat` @ `d456ff7a6f` (1 commit, parent `af8d3264e4`). Revue en lecture seule : bancs locaux seulement (PGlite en mktemp), sans push, sans commit sur la branche, sans réseau Supabase. Les deux worktrees ont été supprimés.

## VERDICT : OUI avec réserves

Une seule réserve bloque la fusion : le banc maison S38 passe au rouge à cause d'un bouton neuf (B1). La correction tient en une ligne. Le cherry-pick sur `a4b30c6b25` donne 6 conflits, tous à résoudre à la main (voir « Conflits »).

L'essentiel du lot est sain :
- **Clés.** Les clés sont bien gardées, et le rendu reste au même octet quand elles sont AUS (j'ai vérifié les empreintes moi-même).
- **Josan.** Josan ne fait que proposer. Rien n'est écrit sans le clic « In den Tagesbericht ».
- **Écriture.** Aucune RPC ni voie d'écriture neuve.
- **Modèle.** Aucun appel à un modèle de langue.
- **Dictée.** Elle se fait strictement sur l'appareil, et le code ne prévoit aucun repli vers un service en ligne.
- **Paie.** Aucun lien avec la paie.

---

## 1. Identité : conforme
- Auteur et committer : `M8.ersatz-m3 <ersatz-m3@bus>`.
- Message en français. Il ne contient ni Co-Authored-By, ni Claude-Session, ni nom de modèle.
- Aucun nom de personne réel : le monde inventé utilise « Demo-Konto » et des uuid `00000000-…`.
- Aucun secret : grep sur eyJ, sk-, service_role, Bearer et supabase.co, sans résultat.

## 2. Clés et rendu : conforme
- **Garde des clés.** `tagesberichtJosanAn()` et `tagesberichtDiktatAn()` (`schalter.js`) vérifient `tagesberichtAn() && schalterAn(X) === true` dans un try/catch qui rend false. Les deux clés sont CLIENT. Elles ne se confondent pas avec la clé localStorage de l'accord : `schalterKarte` ne lit que `read_from`.
- **Empreintes contre-vérifiées.** J'ai calculé moi-même, sur un worktree propre `af8d3264e4`, le sha256 de `TagEditor` (24.11, 17:30 Berlin) et de `ThemaKarte`. J'obtiens `1d70afba…6782` et `1a319300…cef3`, les mêmes valeurs que celles codées en dur dans le banc ③. Le banc passe aussi après cherry-pick sur `a4b30c6b25`.
- **Fiches.** `docs/schalter/tagesbericht-josan.md` et `-diktat.md` sont présentes.
- **ETAT-CIBLE.** Pas d'entrée, et c'est voulu : la note dans chaque fiche s'appuie sur la décision M4 du 14.11 et sur le banc T12 (clé client). C'est acceptable.

## 3. Josan ne fait que proposer : conforme
- **Lecture.** `JosanAbendKarte` ne lit le livre des ordres (`lib/assistent/auftraege.js` → `auftraegeLesen`) qu'après le clic « Vorschlag ansehen », par import dynamique. Elle n'importe aucune fonction d'écriture.
- **Le geste.** « In den Tagesbericht » appelle `onNehmen`. `TagEditor.josanNehmen` vérifie alors que la tâche est du jour et que le champ est dans `JOSAN_FELDER` (erledigt/geplant). `vorschlagAnhaengen` ajoute la ligne sans rien écraser.
- **Enregistrement.** Il passe par la voie existante : pause, puis `tagesbericht_tag_schreiben`. Statut, Von et Bis ne sont jamais touchés.
- **Réseau.** Le texte du rapport ne part vers aucun modèle ni aucun réseau neuf. Une seule nuance : `geraeteSpeicher()` (`smart/speicher.js`) peut déclencher, quand le mémoire serveur de Josan est allumé, la LECTURE déjà existante du livre de Josan sur le compte (`KONTO.laden()` / `GED.laden()`). C'est un canal maison existant, en lecture, et aucun texte du rapport n'y part.

## 4. Diktat
- **API.** Web Speech, via `SpeechRecognition.available({langs, processLocally:true})`, qui doit répondre `"available"`. `processLocally = true` est posé puis relu avant `start()`.
- **Repli.** Il n'y en a pas : sans API, ou pour « downloadable », « unavailable » ou une erreur, aucun bouton n'apparaît.
- **Ce qui est conservé.** Pas de getUserMedia, de MediaRecorder ni de Blob. Seul l'accord est écrit (`localStorage["tagesbericht:diktat"]="ja"`).
- **Ce que le navigateur peut envoyer.**
  - Le `webkitSpeechRecognition` classique de Chrome (et d'Edge, vers Azure) ENVOIE l'audio au cloud du fournisseur.
  - Celui de Safari passe selon les cas par les serveurs d'Apple.
  - Ces chemins sont exclus, parce que `kannLokal` exige la méthode statique `available` et `processLocally` dans le prototype. Seul le mode sur l'appareil de Chrome récent (avec le pack de langue installé) fait apparaître le micro.
- **Ce que dit l'interface.** Le texte d'accord dit « Die Spracherkennung läuft nur auf diesem Gerät. Es wird kein Ton gespeichert oder gesendet. ». Le message d'écoute dit « (nur auf diesem Gerät) ». La limite « un navigateur qui mentirait sur processLocally » figure dans la fiche, pas dans l'interface. C'est acceptable.
- **Comportement.**
  - La permission micro est demandée par le navigateur au `start()`, et le refus `not-allowed` est traduit.
  - Rien ne démarre seul : il faut un clic, et un accord donné au préalable.
  - Le bouton « Diktat beenden » existe.
  - Au démontage, `verwerfen` empêche que du texte arrive ensuite.
  - Le premier rendu ne montre aucun micro : il n'apparaît qu'une fois `lokalBereit` résolu.

## 5. Paie et Abwesenheit : conforme
- Le code n'importe ni ne lit aucune donnée lohn, urlaub, abwesenheit, zeitbefund ou stundenzettel. Le banc ② le vérifie aussi.
- `STATUS_OHNE_BERICHT` ne regarde que le statut du rapport lui-même.
- La liste fermée `PAIE_WOERTER` écarte les ordres de Josan qui parlent de paie.

## 6. Fichiers interdits : conforme
App.jsx, enteteModell.js, AuthGate.jsx, roles.js, styles.js et les migrations ne sont pas touchés. Aucun patch de coque n'est nécessaire.

---

## Constats bloquants

**B1 — S38 : un bouton désactivé sans motif.** `src/modules/tagesbericht/components/JosanAbendKarte.jsx:70`, `disabled={!ziel[z.id]}`.
- **Scénario.** La personne voit « In den Tagesbericht » grisé et ne sait pas qu'il faut d'abord choisir la tâche dans le JosanWahl.
- **Banc.** `src/__tests__/audit-knopf-ohne-grund.test.js` passe au ROUGE. C'est un rouge NOUVEAU : il apparaît sur d456 et reste le seul fautif après cherry-pick sur a4b30, où FIX7 a corrigé les deux autres.
- **Correction.** `title={!ziel[z.id] ? tt("Zuerst die Aufgabe wählen") : ""}`, sur le modèle de FIX7 et de G3. On peut aussi relier un motif visible par `aria-describedby`.

## Réserves non bloquantes

À traiter de préférence dans le même passage.

**R1 — L'accord de dictée se désynchronise entre les micros d'un même écran.** `DiktatKnopf.jsx:28` (`useState(() => zustimmungLesen(...))`), `:18-25` (GRUND_TEXT) et `:48-52` (onEnde).
- **Cause.** Chaque champ a sa propre instance, avec son propre état d'accord.
- **Scénario.** La personne retire l'accord sous le champ A. Le champ B affiche toujours « Zustimmung zurückziehen ». Un clic sur « Diktieren » en B appelle `lokalDiktieren`, qui répond `nicht_erlaubt` sans lancer de dictée (la vie privée est donc respectée). Mais l'écran affiche « Die Spracherkennung wurde beendet. », car `nicht_erlaubt` n'a pas de texte. Le dialogue d'accord ne revient plus en B tant que l'écran n'est pas remonté.
- **Correction.**
  - Sur `nicht_erlaubt` : `setZustimmung(false)` puis `setStand("frage")`.
  - Ajouter un texte pour `nicht_erlaubt`.
  - Idéalement, un petit magasin commun ou l'événement `storage`.

**R2 — Le focus est perdu après un geste.**
- `JosanAbendKarte.jsx:63` : après « In den Tagesbericht », le bouton est remplacé par un `<span role=status>`.
- `DiktatKnopf.jsx` : le passage de « ruhe » à « frage », puis à « hoert », remplace le conteneur `div`.
- Dans les deux cas, le focus retombe sur `body`, ce qui gêne au clavier et au lecteur d'écran.
- **Correction.** Garder un élément focusable, ou rendre le focus par une ref : sur la ligne suivante, ou sur « Zustimmen und diktieren » puis sur « Diktat beenden ».

**R3 — Arrêt de la dictée au démontage.** `diktat.js:106` : `verwerfen` appelle `r.stop()`.
- `stop()` termine proprement et peut garder le micro ouvert jusqu'au résultat. Pour « jeter », `abort()` est l'appel prévu par l'API.
- Les gestionnaires ne sont libérés qu'au `onend` : si le navigateur ne l'émet jamais, l'instance reste en mémoire.
- **Correction.** `verwerfen` : `still = true; r.abort()`, puis `ende("verworfen")`, qui met les gestionnaires à null tout de suite.

## Nits
- **N1.** Après rebase, renuméroter la section CSS F3/F4 : « 19 » est déjà prise par F1. Voir « Conflits ». Aligner aussi le point de rupture : F3/F4 utilise `@media(max-width:640px)`, F1 et G3 `639.98px`. À exactement 640 px, les deux règles divergent.
- **N2.** `josan.js:11` renvoie au banc `__tests__/josan-abend.test.jsx`, qui n'existe pas. Le vrai banc est `josan-diktat.test.jsx`.
- **N3.** `josan.js:40` : le regex `PAIE_RE` n'a pas de limite de mot. « Krankenhausfahrt », « Tourabrechnung » ou « Nettogewicht » sont donc écartés en silence. C'est du côté sûr, mais à documenter dans la fiche.
- **N4.** Sémantique : les ordres `stufe:"zeigen"` naissent déjà `erledigt` (`auftraege.js` : `auftragNeu`). Une simple consultation (« zeig den Wochenplan ») est donc proposée comme « Heute erledigt ». La personne choisit, mais un filtre `stufe !== "zeigen"` collerait mieux au travail réel. Autre point : un titre d'ordre peut nommer un collègue (donnée de tiers), et seuls les mots de paie sont filtrés.
- **N5.** `TagEditor.jsx:507` : `istAbend(new Date())` n'est évalué qu'au rendu. Si l'écran est ouvert avant 16 h, la carte n'apparaît qu'au rendu suivant (frappe, relecture). C'est acceptable. On peut ajouter une minuterie jusqu'à 16 h.
- **N6.** `DiktatKnopf.jsx:92` : le `aria-live="polite"` est monté en même temps que son contenu, donc le premier message n'est souvent pas annoncé. Ensuite, chaque résultat provisoire est annoncé, ce qui est bavard. Mieux : une région live toujours montée, qui n'annonce que l'état et le texte final.
- **N7.** `DiktatKnopf.jsx:77` : « Diktat beenden » porte `aria-pressed="true"` alors que son libellé change. Un bouton bascule garde normalement le même libellé. Il manque aussi le nom du champ dans l'aria-label (« Diktat beenden: Erledigt »).
- **N8.** « Zustimmung zurückziehen » est répété sous chaque champ (3 × N tâches). Le placer une seule fois, en tête ou en pied d'éditeur, suffirait.
- **N9.** La clé localStorage de l'accord (`tagesbericht:diktat`) porte exactement le nom de la clé `read_from`. Il n'y a pas de collision technique, mais c'est source de confusion. On pourrait l'appeler `tagesbericht:diktat:zustimmung`. Changer de nom demande de reprendre l'entrée de `sammler.js`, et seulement par ajout (règle « la clé s'ajoute, jamais l'inverse »).
- **N10.** La langue du moteur suit la langue de l'écran (`diktatSprache`) alors que le rapport est en allemand par défaut. C'est un choix à confirmer dans le concept.
- **N11.** Les fiches disent « Durchsicht M8.ersatz-m3 », donc l'auteur se relit lui-même. La fiche diktat parle par ailleurs du « Sprachmodell des Hauses (für Josan) », hors sujet pour F4.
- **N12.** Duplication après rebase : `josan.vorschlagAnhaengen` et `schnell.anhaengen` (F1) font presque la même chose. On peut garder les deux, la variante Josan préfixant « - » et évitant les doublons, mais il faut le noter.

---

## Bancs

Commande : `TZ=Europe/Berlin BANK_TMP=$(mktemp -d) PGLITE_MODELL_ORT=$(mktemp -d) npx vitest run src/modules/tagesbericht src/modules/diagnose src/__tests__/audit-schirm-rendu.test.js src/__tests__/audit-knopf-ohne-grund.test.js src/__tests__/w2-datenschicht.test.js --maxWorkers=2`, lancée une seule fois par base, sans parallèle.

| Base | Fichiers | Tests | Rouges |
|---|---|---|---|
| `d456ff7a6f` (sur af8d3264e4) | 45 verts / 48 | **1377 verts / 1385, 8 rouges** | voir ci-dessous |
| cherry-pick sur `a4b30c6b25` (conflits résolus à la main) | 52 verts / 54 | **1540 verts / 1542, 2 rouges** | voir ci-dessous |

**Rouges sur d456.**
- Connus d'af8d :
  - audit-schirm-rendu, 6 cas : JahrAnsicht, MonatKalender, PersonLeser, PersonenKarten, ThemaKarte (« undefined ×23 » avec props absentes, déjà sur af8d), et « sans les droits » ;
  - audit-knopf : ErfassungsStand:106 et TagEditor:642 ;
  - w2-datenschicht P04 (`echtzeitKarte.js` périmée sur af8d : `app:berichtleser` sans `tagesbericht`, régénérée par f928e29d8b).
- **NOUVEAU :** audit-knopf `JosanAbendKarte.jsx:70` (B1).

**Rouges sur le cherry-pick.**
1. audit-knopf : `JosanAbendKarte.jsx:70` seul (B1, nouveau).
2. styles.test ⑨ F1 « rien ne déborde à 360 px ». Ce rouge vient de ma résolution : j'avais placé la section F3/F4 entre 19 et 17, et le banc F1 découpe de « 19 · » à « 17 · », où il trouve `@media(max-width:640px)`. En la plaçant AVANT la section 19 (renumérotée 22), `styles.test.js` et `josan-diktat.test.jsx` passent : **104/104** (dont josan-diktat 24/24). C'est donc une contrainte du rebase, pas un défaut de d456.

**`node scripts/echtzeit-karte.mjs --check`.**
- Sur d456 : « veraltet », code 1. C'est hérité d'af8d, corrigé par f928e29d8b sur a4b30. d456 ne touche à aucune clé de requête.
- Sur le cherry-pick : « aktuell », code 0.

## Conflits du cherry-pick `d456ff7a6f` → `a4b30c6b25`

Il ne passe pas proprement : **6 fichiers en conflit**.
1. `docs/tagesbericht/VERTRAG-STUFE-A.md` : liste des classes §4 (F1 + G3 contre F3/F4). L'union suffit.
2. `src/modules/tagesbericht/schalter.js` : fonctions schnell et lernen contre josan et diktat, au même endroit. Union, en gardant l'accolade fermante de `tagesberichtLernenAn`.
3. `src/modules/tagesbericht/components/ThemaKarte.jsx` : en-tête, et signature des props (`zu, onZu, onFokus, zweiSpalten` contre `feldZusatz`). Union.
4. `src/modules/tagesbericht/components/TagEditor.jsx` : 7 zones (en-tête, imports, état, effets, gestes, constantes de rendu, props de ThemaKarte).
   - Dans la zone des constantes, ne garder que `josanAn` et `diktatBereit` : `zeigeVorschlag`, `titelId` et `kw` ont été déplacés et modifiés par F1 (`!schnell && …`).
   - Dans les props de ThemaKarte, fusionner `feldZusatz` avec `zweiSpalten`/`onFokus`/`zu`, sans doubler `onSchwaerzen`.
5. `src/styles/tagesbericht.js` :
   - **collision de numéro de section** : F1 a déjà pris « 19 », G3 « 21 » ;
   - F3/F4 doit devenir « 22 » (par exemple), placée avant la section 19 de F1 et avant 17 ;
   - fermer le `@media` de F1 avant ;
   - aligner le point de rupture sur `639.98px` (N1).
6. `src/modules/tagesbericht/__tests__/styles.test.js` : collision de « ⑨ » (F1) et « ⑩ » (G3). On ne peut pas simplement unir les deux versions, car les blocs s'entrelacent. Reprendre le fichier d'a4b30 et y ajouter le bloc F3/F4 renommé (« ⑪ », `/* — 22 ·`).

Ainsi résolu, le seul rouge restant est B1.
