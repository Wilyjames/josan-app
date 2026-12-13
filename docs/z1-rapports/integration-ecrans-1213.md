# Revue d'intégration des écrans du 13.12 — avant la pose

Voie HOTFIX de Z1, branche `z1/hotfix-kette-1213` (fusion de `origin/z1/zwilling-fusion-1213` @14800ca04b, qui contient 11aa36ead8).

## En bref

- Les **12 clés du jour** ont été allumées **ensemble**, dans l'app **construite** (`vite build`), sur une base **PGlite** avec toutes les migrations et la welt de la boot-bank. Les données sont inventées.
- Profils : **chefin**, **master**, **einsatzleiter** et **mitarbeiter**.
- Largeurs : **2560×1080, 1920×1080, 1440×1080 et 390×844**, en clair et en sombre.
- **10 défauts** trouvés, regroupés en **7 numéros** (le n° 5 en a quatre : 5, 5b, 5c, 5d). Tous sont **corrigés à la source, sous la clé fautive**, avec **un banc par défaut**. Chaque banc a un témoin qui reproduit le défaut sans la correction.
- **Aucun** défaut de cette liste : débordement horizontal, texte technique brut, `<select>`, date native, chevauchement entre deux kits, texte non allemand.
- **Console** : une seule ligne rouge sur 16 passages. C'est un 400 « duplicate key » sur `app_state`, intercepté par la protection anti-collision de `src/supabase.js` (voir « Observations »).
- **Après correction**, le passage de contrôle avec le nouveau build ne montre plus aucun des défauts (section « Contrôle après correction »).

## Comment la revue a été faite

- **Harnais** : `src/__tests__/integration-ecrans-1213/browser/rundgang.mjs`. Il reprend le Rundgang Q8 : l'app construite, Supabase remplacé par PgRest sur PGlite, les clés posées dans `read_from` de la base **du banc** seulement. Ajouts :
  - `--wege` : plusieurs écrans par passage, chacun repart de l'accueil.
  - Le texte visible de chaque écran est extrait dans un `.txt`.
  - Les réponses en erreur sont relevées : chemin, clé, message du serveur, jamais la valeur.
  - **Chevauchements**, de deux sortes :
    - les racines de deux kits différents (`zp-`, `zpl-`, `zvh-`, `zkp-`, `zlv-`, `zrg-`…) qui se recouvrent sans être emboîtées ;
    - deux textes posés l'un sur l'autre, mesurés ligne par ligne, sur le rectangle **réellement visible** (coupé par les débordements masqués). Une barre fixe ou collante n'est pas comptée.
  - `--selbsttest` : le témoin des mesures. Une page **doit** tout déclencher, une page propre ne doit **rien** déclencher. Il est vert.
- **Clés du jour** (`=an`) :
  - `fix:stundenkette_wahrheit_1213`
  - `zwilling:kette_premium_1213`
  - `zwilling:concept_reste_1213`
  - `zwilling:regler_premium_1213`
  - `zwilling:premium_ueberall_1213`
  - `zwilling:digzw_premium_1213`
  - `zwilling:leitstand_voll_1213`
  - `zwilling:fristen_wirken_1213`
  - `zwilling:raccord_7_1213`
  - `josan:antwort_premium_1213`
  - `josan:antwort_breit_1213`
  - `ma:zwilling_einfach_1213`
- **Dépendances supposées déjà en prod** (aucune liste de prod n'existe dans le dépôt, je les ai déduites des fiches et du code) :
  - `tagesbericht:modul`, `tagesbericht:design` ;
  - `tagesbericht:erinnerung`, `tagesbericht:vertretung`, `tagesbericht:ziele`, `tagesbericht:auftrag`, `tagesbericht:lernen`, `tagesbericht:ablauf` (ce sont les 10 onglets du Digitaler Zwilling) ;
  - `tagesbericht:signale`, `tagesbericht:netz`, `tagesbericht:fristen` ;
  - `ui:ressort_zwilling_1205`, `ui:mein_zwilling_premium_1205` ;
  - `zwilling:mein_zwilling_1205`, `zwilling:mein_zwilling_ma_1205`, `zwilling:stundenkette_1213`, `zwilling:regler_1213`, `zwilling:ein_zustand_1213`, `zwilling:modul_band_1213`, `zwilling:profil_regelkreis_1213`.

  **Aucune clé interdite.** À vérifier par toi : si une de ces clés n'est pas allumée en prod, l'écran correspondant n'y apparaîtra pas comme ici.
- **Parcours** :
  - **chefin et master** :
    - Lage (Diese Woche, et Vorwoche) ;
    - Josan-Assistent ;
    - Mein digitaler Zwilling ;
    - Regler, 8 onglets : Ziele, Glieder, Fristen, Szenarien, Vergleich, Selbstständigkeit, Übersicht, Dossier ;
    - Digitaler Zwilling, 10 onglets : Übersicht, Kalender, Berichte, Offene Berichte, Abläufe, Aufträge, Vertretung, Ziele, Lernen, Einstellungen.
  - **einsatzleiter** :
    - Lage, avec « Mein Regelkreis » ;
    - Josan ;
    - Mein digitaler Zwilling ;
    - Regler et Digitaler Zwilling : absents de son menu. C'est attendu, le harnais l'a vérifié.
  - **mitarbeiter** : Heute et Plan.
- **Kette der Stunde** : avec `zwilling:leitstand_voll_1213`, la Lage montre le **Leitstand** à la place de la Kette der Stunde. La chaîne a donc été relue dans le Leitstand (Lage) et dans le Regler (Ziele et Glieder).
- **Volume** :
  - premier passage (ancien build) : 16 passages, **408 captures mesurées** (204 écrans, en clair et en sombre), chaque écran avec son texte extrait ;
  - contrôle avec le nouveau build : voir plus bas.
- **Relecture** :
  - **chaque écran** du parcours chefin a été regardé en clair et en sombre à 1440, en clair à 390 et à 2560. La relecture s'est faite en planches de 4 écrans, sur la hauteur de la fenêtre. Les cas douteux ont été regardés à pleine résolution.
  - Pour les autres profils et largeurs : mesures automatiques et texte extrait de chaque écran, puis relecture des cas signalés.
  - **Limite** : je n'ai pas regardé à l'œil les 408 images une par une. Les écrans des autres profils sont les mêmes composants, et les mesures ne signalaient rien.

## Défauts trouvés et corrigés

| N° | Écran | Ce qu'on voyait | Cause | Clé fautive | Banc |
|---|---|---|---|---|---|
| 1 | Lage › Leitstand (chefin, master) | « Durchgeführt 0 h − 23 h », « Nachgewiesen 0 h ohne Verlust », « Freigegeben 0 h ohne Verlust », Engpass faux ; file non lue = « in Ordnung » | `leitstand/kette.js` mesurait Durchgeführt depuis le marqueur global du plan, posé à `{}` au démarrage (la même cause que le hotfix de la Kette der Stunde) | `fix:stundenkette_wahrheit_1213` (la vérité de la chaîne, aussi pour le Leitstand) | `integration-leitstand-wahr-1213.test.jsx` (13) |
| 2 | Regler › Glieder | « Durchgeführt 0 % … Bilanz 0 % », « Jetzt zuerst : Durchgeführt −97 Pkt. », Gesamtziel « Ist 0 % » | `num(null)` valait 0 (`Number("")`) : un maillon non mesuré de l'historique devenait 0 % | `zwilling:leitstand_voll_1213` | `integration-leitstand-null-1213.test.js` (8) |
| 3 | Lage › Leitstand, tuiles | « Bedingungen 0 h · 1 offen » | un cas ouvert sans Schicht reliée (heures `null`) comptait pour 0 h | `zwilling:leitstand_voll_1213` | même banc |
| 4 | Regler › Übersicht (1440) | « Ohne Nar… » coupé, la pastille posée sur la colonne Vertretung | la colonne « Getragen von » reçoit des **noms** dans une grille faite pour un **nombre** (70 px) | `zwilling:concept_reste_1213` | `integration-ue-spalte-1213-browser.test.jsx` (4, navigateur) |
| 5 | Digitaler Zwilling › Kalender, Übersicht | « 0 Tage erfasst · **Lückenlos** · 0 · 0 · 0 h », « **Alles erfasst** · offene Tage 0 » sans aucun Soll-Tag | un total à 0 Soll-Tag et 0 jour saisi était lu comme un total mesuré | `zwilling:digzw_premium_1213` | `integration-digzw-leer-1213.test.js` (12) |
| 5b | Digitaler Zwilling › Offene Berichte | « Alle sind auf dem Laufenden · Keine Lücke · 0 · 0 · 0 · 0 » avec « Im Zeitraum ist niemand zugeordnet » | personne zugeordnet = jugé « à jour » | `zwilling:digzw_premium_1213` | même banc |
| 5c | Digitaler Zwilling › Berichte | « **Personen 15** » à côté de « Keine Personen mit Tagesbericht in diesem Zeitraum » | le nombre de **tous les comptes connus**, au lieu des personnes avec Tagesbericht dans la période (le Kalender, lui, disait 0) | `zwilling:digzw_premium_1213` | même banc |
| 5d | Digitaler Zwilling › Vertretung | « **Jede Funktion ist gedeckt** · Gedeckt · 0 · 0 · 0 » avec « 0 Funktionen im Plan » | aucune Funktion = jugé « gedeckt » | `zwilling:digzw_premium_1213` | même banc |
| 6 | Mein digitaler Zwilling (bureau) | la carte « Regler & Simulation » sans fond ni bord, « Regler öffnen » qui n'est plus un bouton | les cartes ajoutées (kits `zrg-` et `tb-`) vivent des jetons `--tbd-*`, posés seulement par `.tb-modul[data-design]`, absent du kit `.zp` | `zwilling:premium_ueberall_1213` | `integration-mz-zusatz-1213-browser.test.jsx` (4, navigateur, vraie feuille du module) |
| 7 | Regler › Fristen (1440, 1920) | colonne de droite : « Alle / Fristen / folgen / dem / Standa / rd. », un mot par ligne | le Held suivait la largeur de **toute la page** (`@container zpl ≥ 760 px`) alors qu'il est dans une colonne de 380–400 px | `zwilling:regler_premium_1213` | `integration-fristen-held-1213-browser.test.jsx` (4, navigateur) |

Ce que fait chaque correction :

1. **Leitstand.** Sous la clé, `leitstand/laden.js` lit **explicitement** :
   - `state:durchfuehrung` et `state:anwesen` ;
   - de `state:ist`, un simple témoin « erfasst » par case. **Aucune heure n'est gardée.**

   Une lecture tombée vaut `null`. Les maillons 4, 5 et 6 suivent le chemin de **chaque Schicht** (`schichtWeg`, le même que la Kette der Stunde) :
   - une Schicht pas encore jugée est « offen » : ni perdue, ni livrée ;
   - seule une perte constatée est un Verlust ;
   - un maillon sans heure jugée est « nicht gemessen » ;
   - le pied du maillon dit « kein Verlust · 15,5 h offen », et le chiffre affiché est la part **prouvée** ;
   - l'historique hebdomadaire n'écrit jamais une part encore offen ;
   - la file non lue donne « nicht gemessen », jamais « in Ordnung » ni « 0 h ».

   Clé éteinte : le calcul d'hier, au chiffre près. Un témoin le vérifie.
2. **`num`.** `null` et `""` restent `null`. Un vrai 0 mesuré reste 0 (témoin).
3. **Tuiles.** Des cas ouverts sans heure reliée s'affichent en « 1 Fall · ohne Stundenbezug ». Avec des heures reliées : en heures, comme avant (témoin).
4. **Colonne « Getragen von ».** Au-delà de 760 px de conteneur, elle est élargie. La cellule peut rétrécir, et un nom trop long finit en « … ». Seulement dans le CSS de `Titulare`, donc seulement clé allumée.
5. **Digitaler Zwilling.** `gesamtGemessen()` : sans Soll-Tag ni jour saisi, rien n'est mesuré, l'écran dit « Noch nichts gemessen ». Offene Berichte et Vertretung ont la même règle. Berichte compte les personnes de la période. Un vrai 0 reste 0 (témoins).
6. **Cartes de Mein Zwilling.** Un cadre neutre `.tb-modul[data-design]` entoure les cartes ajoutées : ni largeur bornée, ni marge, et seulement s'il y a quelque chose à montrer.
7. **Held de Fristen.** Dans la colonne de droite, le Held s'empile toujours.

Fichiers touchés (aucun fichier de paie, ni `App.jsx`, ni fichier sensible) :

- `src/modules/zwillingRegler/leitstand/kette.js`, `laden.js`, `Leitstand.jsx`, `ProfilZieleVoll.jsx`, `ausnahmen.js`
- `src/modules/zwillingRegler/premium/LeitstandPremium.jsx`, `MeinZwillingD1.jsx`
- `src/modules/zwillingRegler/conceptReste/ReglerReste.jsx`, `reglerPremium/stil.js`
- `src/modules/tagesbericht/digzwLage.js`, `components/TagesberichteTeam.jsx` (une ligne : l'appel de `berichteLage`)
- `src/modules/smart/components/Lage.jsx` (une ligne **modifiée**, aucune ajoutée : le Leitstand reçoit `null` quand la file n'est pas lue, au lieu de `[]`)

## Vérifié sans défaut

Sur tous les écrans mesurés :

- **0** débordement horizontal ;
- **0** texte technique brut (`undefined`, `NaN`, `PGRST…`, `TypeError`…) ;
- **0** `<select>` ;
- **0** date native ;
- **0** chevauchement entre deux kits.

**Texte non allemand** : aucun mot anglais ni français visible dans les textes extraits.

**Doublons de chiffres** : un seul relevé, « Personen 15 » contre « 0 Personen » (n° 5c, corrigé). Les répétitions « 7,5 h · kein Verlust · 15,5 h offen » sur Durchgeführt, Nachgewiesen et Freigegeben sont exactes : les mêmes Schichten passent les trois maillons.

## Observations, non corrigées (à arbitrer)

- **Lage › Leitstand, tuile « Ausnahmen 245 h »** alors que la semaine compte **68 h beauftragt**. Les heures des exceptions viennent de toute la file des cas (≈ 166 h pour « Pflicht nicht gedeckt » sur 21 cas), pas seulement de la semaine affichée. Ce n'est pas faux, puisque la file couvre aussi l'avenir. Mais la tuile est posée dans « Diese Woche ». Proposition : limiter les heures aux Schichten de la période, ou dire « alle offenen Fälle ». Je n'ai pas touché au sens sans ton accord.
- **Katalogzeilen** : « 3.116 verteilt auf die Profile » (Übersicht) contre « 1535 Zeilen im Katalog » (Selbstständigkeit). Ce sont deux comptes différents, et chacun est libellé : une ligne peut aller à plusieurs profils.
- **MA Heute** :
  - « Schichten bestätigen · 2 offen » apparaît dans « Als Nächstes » **et** dans « Für dich ». C'est le doublon laissé par décision de Z1, noté dans la fiche `ma:zwilling_einfach_1213`.
  - « Deine Lage : Heute nichts offen » apparaît pendant que « Für dich » montre « Schichten bestätigen · ab heute ». C'est la carte d'hier, hors clés du jour.
- **Console** : 1 seule ligne en 16 passages (einsatzleiter, 1920, Lage). C'est un `POST app_state` → 400 `23505 duplicate key`. C'est la collision voulue de `src/supabase.js` : deux écritures ont créé la même clé neuve en même temps, la seconde est traitée comme une collision et rejouée par `storage.js`. L'app l'intercepte, rien n'est perdu et rien n'apparaît à l'écran. Le cas n'a pas pu être reproduit en 7 essais, dont 4 en parallèle. Le harnais relève maintenant la clé en cause pour la prochaine fois.
- **Données du banc** : les profils de la welt n'ont pas de nom, d'où « Ohne Namen » dans Regler › Übersicht. C'est le serveur qui renvoie ce texte. En prod, les noms existent.
- **Artefacts des captures pleine page**, pas des défauts. Une barre fixe ou collante est dessinée à sa place dans la fenêtre : la navigation du bas (390 px), l'en-tête, le champ de Josan, le bandeau « STAGING · TEST » (staging seulement). Les toasts passagers sont dans le même cas. Les rangées d'onglets à 390 px défilent à l'horizontale (`overflow-x:auto`).

## Contrôle après correction

Nouveau build (branche fusionnée avec `z1/zwilling-fusion-1213` @095a96c556), mêmes 12 clés, 6 passages : chefin 390 / 1440 / 1920, einsatzleiter 1440, master 1440, MA 390, clair et sombre.

- Débordement de page : 0 (largeur de défilement = largeur d'écran partout).
- Texte technique, `<select>`, `<input type="date">` : 0.
- Chevauchement entre kits : 0. Console : 0 erreur, 0 réponse en erreur.
- Restent seulement deux sortes de signalements, relus sur capture :
  - la barre du bas fixe, le bouton Josan et la plaquette « STAGING · TEST » passent sur le contenu dans la capture pleine page. C'est un artefact de capture : à l'écran, ces éléments restent en bas de la fenêtre ;
  - MA 390, « Ab morgen » : le nom du lieu est coupé proprement (« Karls… ») ; le détecteur voit la boîte du texte avant la coupe.
- Les zones larges (`zentrale-glieder` +3 px, matrice des Berichte, onglets Josan) défilent dans leur propre conteneur ; la page ne déborde pas. Ces zones étaient déjà ainsi avant la revue.
- Textes vérifiés sur le nouveau build :
  - Leitstand : « 7,5 h · kein Verlust · 15,5 h offen » ;
  - Vorwoche : « nicht gemessen » ;
  - Bedingungen : « 21 Fälle · 1 offen · ohne Stundenbezug » ;
  - Glieder : « Bestätigt bremst », 4 maillons « nicht gemessen » ;
  - DigZw : « Noch nichts gemessen » ;
  - Fristen : Held empilé ;
  - Mein Zwilling : carte Regler stylée.
- L'analyseur de zéros suspects ne trouve plus rien.

### Zéro rouge (demande du 13.12, avant la revue)

| Banc | Cause | Correction |
|---|---|---|
| t18-worker-tabellen-pglite | déjà vert sur la base 095a96c556 (corrigé en amont dans la fusion) | aucune |
| concept-reste-1213-aus | déjà vert sur la base (références refaites en amont, 2fb5873249 / ca68260bbb) | aucune |
| a16c-ordre-de-pose-1204-pglite | le monde B rejouait des migrations datées après la pose (20261208034200, 20261213120000) avant de reposer int6/int7, qui les écrasaient | ces migrations sont rejouées après (01ef7f1a27) |
| g6-inverse-gardes-1204-pglite | 20261213200000 a besoin des fonctions d'int5 (garde 42883 : le monde SANS plantait, les 5 tests sautaient) et 20261213120000 redéfinit une fonction de la pose | les deux mondes sont construits jusqu'à la fin de la pose testée (`bis`) (01ef7f1a27) |
| design.schrift-einheitlich (rouge en plus, venu de la fusion) | `ClientFehlerTafel.jsx` : `fontSize: 12` | `var(--fs-sm)` (01ef7f1a27) |

Aucune migration réécrite, rien sous lohn, App.jsx inchangé.

## Bancs

Les commandes : `TZ=UTC` puis `TZ=Europe/Berlin npx vitest run … --exclude '**/*-browser.test.*' --exclude '**/browser/**'`. Les bancs navigateur se lancent explicitement.

| Banc | UTC | Berlin |
|---|---|---|
| `integration-leitstand-wahr-1213` | 13/13 | 13/13 |
| `integration-leitstand-null-1213` | 8/8 | 8/8 |
| `integration-digzw-leer-1213` | 12/12 | 12/12 |
| `integration-ue-spalte-1213-browser` | 4/4 | 4/4 |
| `integration-mz-zusatz-1213-browser` | 4/4 | 4/4 |
| `integration-fristen-held-1213-browser` | 4/4 | 4/4 |
| bancs voisins (Leitstand, Kette, premium, Regler premium, concept_reste, Digitaler Zwilling, Mein Zwilling, Lage, design, Q9) | tous verts | tous verts |

Détail des bancs voisins :

- 52 fichiers Leitstand / Kette / Lage : 548/548 ;
- 43 fichiers Digitaler Zwilling : 1340 (+1 sauté, déjà là) ;
- 23 fichiers premium / Mein Zwilling : 554/554 ;
- 12 fichiers concept_reste / Regler : 134/134 ;
- 4 fichiers Regler premium : 44/44 ;
- 13 fichiers design + garde Q9 : 126/126.

Une passe Berlin a montré une fois `design.klassen-existieren` en rouge, sous la charge de deux passes en parallèle. Relancée seule, puis avec son groupe : verte, dans les deux fuseaux.

## Relancer la revue

```
npx vite build --outDir <dist>   # avec VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank VITE_MA_SCHLANK=aus
node src/__tests__/integration-ecrans-1213/browser/rundgang.mjs --dist <dist> --aus <dossier> --json <f> \
  --konto chefin --breite 1440 --hoehe 1080 --schalter "<clés=an,…>" --wege <wege.json>
node src/__tests__/integration-ecrans-1213/browser/rundgang.mjs --dist <dist> --aus <dossier> --selbsttest
```

`wege.json` : `{ "regler-3": [["menue","zwilling_regler"],["klick","Fristen","letzt"]], … }`. Les étapes possibles : `menue`, `klick`, `anker`, `tab`, `tippe`, `zeige`, `warte`, `start`.

## Arbitrages de Z1 (13.12, après la revue) — corrigés

| N° | Clé | Arbitrage | Correction | Banc |
|---|---|---|---|---|
| A1 | zwilling:leitstand_voll_1213 | Ausnahmen 253 h contre 68 h beauftragt : bornées à la semaine | Les heures d'une exception ne comptent que les faits datés dans la fenêtre du curseur (la même que beauftragt) ; un fait hors fenêtre ou sans date reste un Fall. Puis plafond : jamais plus que le plus grand de beauftragt/geplant mesurés (« ≤ 68 h », « höchstens die Stunden der Woche ») | `integration-ausnahmen-fenster-1213.test.js` (14, témoins) |
| A2 | ma:zwilling_einfach_1213 | Doublon « Für dich » : une seule entrée, la plus complète | « Als Nächstes » ne répète plus la ligne de la liste ; la ligne de « Für dich » (bouton, Frist, compteurs) reste ; « Als Nächstes » montre le maillon de SA chaîne | `dein-stand.test.jsx` « un seul exemplaire » (témoin : rouge sur l'ancien MaHeute) |
| A3 | josan:antwort_breit_1213 | Onglets de Josan à 390 : à la ligne, sans défilement, ≥ 44 px | Feuille posée/retirée avec la clé : la rangée passe à la ligne au téléphone (≤ 640 px ou doigt) ; souris inchangée. AssistentFrage.jsx : 0 ligne ajoutée (2 lignes modifiées) | `integration-josan-reiter-1213-browser.test.jsx` (6, témoin) |

Captures (nouveau build, chefin et MA, 2560/1920/1440/390, clair et sombre) :
- Lage › Leitstand : Diese Woche « 45 h », Vorwoche « 15 h », Nächste Woche « 68 h · höchstens die Stunden der Woche », Pflicht « ≤ 68 h ».
- Josan 390 : « Heute · Unterhaltung · Aufträge · Favoriten » puis « Verlauf » à la ligne, rien ne défile.
- MA Heute : « Schichten bestätigen » une seule fois (Für dich) ; « Als Nächstes : Führerschein vorzeigen ».
- 0 erreur console, 0 chevauchement de kits, 0 débordement de page.
- Reste, hors des trois arbitrages : la bande de la Zentrale (`zentrale-glieder`, +3 px à 390) défile dans son propre conteneur, comme hier (refonte/szene.js) ; à arbitrer si voulu.

### Zéro rouge — suite (rouges vus en relançant)

- netz-echt-alles/anwenden-1202-pglite : la base « sans 000520 » rejouait 20261213120000 (netz_motor_stufe appelle netz_echt_alles_tx) → 38 tests sautés ; 120000, 500610, 610000 ajoutés aux listes de la base. R3 alors rouge : `zwilling_alle_sinne_an()` lisait app_config par élément (746 lectures au lieu de 14) → migration additive 20261213620000 (lecture une fois par instruction, inverse fourni).
- m02-manifest-rekonstruktion : 123 écarts des migrations du 13.12 non posées → inscrits sous « ausstehend », par migration (vergleich : 0 écart).
- **Retiré ensuite (demande de Z1)** : la migration 20261213620000 faisait double emploi avec 20261213122000 (t4, déjà sur la candidate). Elle est retirée avec son inverse (1457cea525), et le commit des bancs netz/120000 (7ad62d2550, avec 620100) est annulé (5906ddff84). Ces rouges sont corrigés sur la candidate et arrivent par la fusion. Jusqu'à cette fusion, le banc netz-echt-alles ⑦ (R3) reste rouge sur cette branche seule.
