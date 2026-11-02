# PHASE A — AUDIT DU CODE AVANT L'UI (§14, §15, §16, §145 à §150)

Avant de cliquer. Le but n'est pas de lire du code pour le plaisir : c'est de
sortir la **liste des choses à aller vérifier à l'écran** — et surtout celles que
personne n'irait vérifier, parce qu'aucun bouton n'y mène.

Périmètre mesuré : **511 fichiers**, **91 643 lignes** hors tests, **240 fichiers
de test**. Chaque scénario donne la commande d'extraction, pour que la mesure
soit rejouable à l'identique après correction (§4, étape 5).

Chaque élément inventorié reçoit **un** état du §14 :
`DOCUMENTED_AND_ACTIVE` · `DOCUMENTED_BUT_NOT_IMPLEMENTED` · `IMPLEMENTED_BUT_UNREACHABLE` ·
`UI_ONLY` · `BACKEND_ONLY` · `DEAD_CODE` · `DORMANT_FEATURE` · `NO_CONSUMER` ·
`NO_PRODUCER` · `NO_PERMISSION_GUARD` · `NOT_CONNECTED` · `LEGACY` · `UNKNOWN`.

`UNKNOWN` est interdit à la fin de la phase (§16).

---

## A.0 — Le garde-fou de la mesure

### TF-063 — Sonde d'identité du module `storage`
**§** 5 · **Profil** — (outil) · **Objet** console du navigateur sur l'app réelle

**Pré-condition** app ouverte, aucun scénario exécuté.

**Action** — avant toute écriture par la console : importer `/src/lib/storage.js`,
écrire une sentinelle `state:tf_sonde` par le module importé, puis lire
`window.storage`/l'état de l'app.

**SOLL**
1. *UI* — rien ne change à l'écran.
2. *Persistance* — la sentinelle apparaît dans **le même** `MEM` que celui de l'app.
3. *Métier* — si la sentinelle est visible d'un côté seulement : **les deux instances
   sont distinctes** → toute écriture console part dans le vrai KV.
4. *Propagation* — aucune.
5. *Notification/Verlauf* — aucune.
6. *Recalcul* — aucun.

**Verdict attendu** : si `FAIL` (deux instances), alors **toute la campagne passe
par l'UI**, jamais par la console — et ce scénario devient bloquant pour l'usage
de la console, pas pour le test.

---

## A.1 — Inventaire (§14)

### TF-064 — Les 60 Bereiche et leur porte d'entrée
**§** 14 · **Objet** `NAVG` (`src/legacy/App.jsx:1005`) × `DISPO_ALLOW` (`src/lib/roles.js:60`)

**Action** — croiser les trois listes : (a) les entrées `NAVG`, (b) l'union des
`DISPO_ALLOW`, (c) les `view === "…"` réellement rendus dans `Dispo`.

**SOLL** — les trois ensembles sont **égaux**.
- un Bereich dans `NAVG` sans rendu → `UI_ONLY`
- un rendu sans entrée `NAVG` → `IMPLEMENTED_BUT_UNREACHABLE`
- un Bereich dans `DISPO_ALLOW` absent de `NAVG` → droit accordé sur un écran qui n'existe pas

### TF-065 — Les 6 onglets Mitarbeiter
**§** 14 · **Objet** `src/legacy/App.jsx:5800`
**SOLL** — `plan stunden chat material antr profil` : six onglets, six rendus, aucun orphelin.

### TF-066 — Les commandes métier enregistrées
**§** 14 · **Objet** `src/lib/befehle.metier.js`

Dix commandes trouvées : `schichtAendern · durchfuehrungAbschliessen ·
fahrgemeinschaftBestaetigen · fahrgemeinschaftAblehnen · tankAnfrageEinreichen ·
materialAusgeben · unterkunftZuordnen · nachtragEinreichen · kostenZuordnen ·
entscheidungUmsetzen`.

**SOLL** — chacune : (a) est **appelée** depuis un écran, (b) porte ses 7 étapes
(`rechte pruefen schreiben auswirkungen verlauf meldungen invalidieren`), (c) tout
`OHNE(...)` est justifié par un porteur réel ailleurs. Une commande jamais appelée
= `DORMANT_FEATURE`.

### TF-067 — Les actes d'écriture **hors** commande
**§** 14 · **Objet** tous les `sSet(` / `dualSchreiben(` du code

**SOLL** — tout acte métier qui écrit sans passer par `befehle` est **nommé**, et
justifié : soit c'est un réglage, soit c'est un défaut d'architecture à porter au
rapport. C'est ici que se cachent les écritures sans contrôle de droits (§18).

### TF-068 — Les 14 domaines d'écriture et leurs points d'application
**§** 14, §18 · **Objet** `SCHREIB_BEREICHE` × `darfSchreiben(`

**SOLL** — chaque domaine est **appelé au moins une fois** ; aucun écran ne porte
une liste de rôles écrite en dur qui doublerait la matrice (le §14.2 du code dit
que c'était le cas avant — vérifier qu'il n'en reste aucune).

### TF-069 — Les magasins `state:*`
**§** 14, §149 · **Objet** les 90 clés `state:*` relevées

**SOLL** — chaque clé a **un écrivain et au moins un lecteur**. Sont déjà suspectes
et à trancher une par une :
`state:unterkunft_zahlungen` · `state:fahrgemeinschaft_probleme` ·
`state:fahrgemeinschaft_vorschlaege` · `state:fahrgemeinschaften` (pluriel — vs
`state:fahrgemeinschaft`) · `state:planungsfaelle` · `state:elkontrolle` ·
`state:beobachtet` · `state:danach` · `state:echo` · `state:ordre` ·
`state:dateien_status` · `state:eventlog_archiv` · `state:statistik_entscheidungen` ·
`state:monatsabschluss` · `state:bueroabschluss` · `state:buero` · `state:lnanfragen` ·
`state:baustelle_delete_audit`.
Verdicts possibles : `NO_CONSUMER` (écrit jamais lu) · `NO_PRODUCER` (lu jamais
écrit) · `LEGACY` (doublon d'un magasin actuel).

### TF-070 — Les types de notification
**§** 14, §147 · **Objet** 140 valeurs `typ:` hors tests

**SOLL** — pour chaque type : **un producteur runtime**, **un destinataire**,
**un `ziel` qui ouvre l'objet exact**. Trois anomalies déjà visibles à porter au
test : `typ:"fahrgemeinschaft_"` et `typ:"statistik_"` (suffixe tronqué —
concaténation ratée ?) et les `typ:` qui ne sont pas des notifications
(`auto/bus/lkw` = type de véhicule, `tag/nacht` = type de Schicht) qu'il faut
**sortir du décompte** pour ne pas se mentir.

### TF-071 — Les cibles de notification
**§** 111, §122 · **Objet** `ziel:{view:…}` (27 valeurs) et `ziel:{tab:…}` (6 valeurs)

**SOLL** — chaque `view` citée existe dans `NAVG` ; chaque `tab` existe dans les 6
onglets MA ; **et** le destinataire a le droit de voir cette vue. Une notification
qui pointe une vue absente de la `DISPO_ALLOW` du destinataire = `BROKEN FLOW`.

### TF-072 — Les enums de statut
**§** 148 · **Objet** tous les statuts métier (Schicht, LN, Antrag, Nachtrag, Material, Kraftstoff, Unterkunft, Rechnung)

**SOLL** — pour **chaque valeur** : où elle est créée · où elle est lue · où elle
est affichée · **quels calculs elle change**. Une valeur ignorée par `lohnauto`,
`rentab` ou `projekte` est un défaut, pas une curiosité.

### TF-073 — Feature flags et Master-Schalter
**§** 14, §15 · **Objet** `backendFuer(`, `v2:read_from`, `DEMO`, les leviers de `diagnose`

**SOLL** — aucun flag n'est constant : un flag toujours `false` cache du code mort,
un flag toujours `true` cache une branche jamais prise.

### TF-074 — Traitements de fond et calculs planifiés
**§** 14 · **Objet** relances J+3/J+7/J+14, J-60/J-30 TÜV, J-30/J-7 documents, Übertrag 31.03

**SOLL** — chacun a un déclencheur identifiable (au chargement ? à l'ouverture d'un
écran ? sur horloge ?) — et ce déclencheur est **testable**. Sans cela, §54, §21,
§33 et §135 ne peuvent pas être exécutés : ils deviendraient `BLOCKED`.

### TF-075 — Handlers de fichiers, OCR, import, export
**§** 14 · **Objet** `tesseract`, `pdfjs`, `xlsx`, `exceljs`, `jspdf`

**SOLL** — chaque handler est atteignable depuis un écran, et chaque échec possible
a un message. Base des §51, §52, §74, §153.

---

## A.2 — Recherche des fonctions dormantes (§15)

Un scénario par symptôme. Chacun produit une **liste nommée**, pas un nombre.

| ID | Symptôme cherché | Méthode | SOLL |
|---|---|---|---|
| **TF-076** | bouton `onClick` vide ou no-op | `onClick={()=>{}}`, `onClick={undefined}`, `href="#"` sans handler | liste vide, ou chaque cas justifié |
| **TF-077** | handler défini, jamais référencé | fonctions locales `const xxx = …` sans usage | liste vide |
| **TF-078** | fonction exportée jamais importée | export × import croisés sur les 511 fichiers | chaque cas : `DEAD_CODE` ou point d'entrée légitime |
| **TF-079** | event émis sans écouteur | `dispatchEvent` / `emit` × `addEventListener` / `on(` | zéro `NO_CONSUMER` |
| **TF-080** | écouteur sans producteur | l'inverse | zéro `NO_PRODUCER` |
| **TF-081** | type de notification jamais émis | croisement TF-070 × producteurs réels | zéro dormant |
| **TF-082** | notification émise sans écran cible | croisement TF-071 | zéro deep link cassé |
| **TF-083** | champ persisté jamais relu | croisement TF-069 au niveau **champ**, pas seulement clé | liste nommée |
| **TF-084** | champ calculé jamais affiché | calculs de `logic.js` × rendus | liste nommée |
| **TF-085** | champ affiché jamais persisté | saisies sans `sSet` correspondant | liste vide — sinon c'est une saisie perdue |
| **TF-086** | deux magasins pour la même vérité | TF-069, suspects `fahrgemeinschaft*` | chacun tranché |
| **TF-087** | deux fonctions pour le même montant | comparaison des calculateurs de coûts et d'heures | une seule source par montant |
| **TF-088** | `TODO` / `FIXME` / `HACK` | grep | chacun : corrigé, ou porté au rapport avec responsable |
| **TF-089** | `catch` vide | `catch{}` / `catch(e){}` | chacun : soit un repli documenté, soit une erreur avalée = défaut |
| **TF-090** | promesse non attendue | appels `async` sans `await` ni `.catch` | zéro |
| **TF-091** | repli masquant une erreur | `|| {}`, `?? []` sur un chemin de données | chacun jugé : repli d'affichage ≠ repli qui invente une donnée |
| **TF-092** | condition jamais atteignable | branches mortes | zéro |
| **TF-093** | ancienne logique encore écrivante | anciens stores encore alimentés en parallèle | zéro `LEGACY` actif |

**Règle du §15 :** toute fonction décrite dans une notice mais impossible à
atteindre =  `FAIL — DORMANT OR NOT IMPLEMENTED`. Aucune indulgence.

---

## A.3 — Concept ↔ code (§16)

### TF-094 — La matrice de couverture
**§** 16 · **Objet** `docs/ANFORDERUNGEN-WORTLAUT.md` (109 clauses, autorité) +
`docs/CAHIER-2026-07-25.md` (35 sections) + les 14 notices `docs/handbuch/`

Une ligne par exigence :

| Requirement | UI | Logic | Persistence | Propagation | Permissions | Tested |
|---|---|---|---|---|---|---|

**SOLL** — aucune ligne `UNKNOWN`, aucune ligne `NOT TESTED` à la fin de la
campagne. Une ligne sans preuve runtime = `NOT IMPLEMENTED` (§145), catégorisée :
fonction absente · UI absente · handler absent · stockage absent · propagation
absente · permission absente · notification absente · calcul absent · historique absent.

### TF-095 — Les notices contre le code
**§** 115 · **Objet** les 14 manuels de `docs/handbuch/`

**SOLL** — chaque écran décrit dans une notice existe, chaque fonction décrite est
atteignable. **Contradiction connue à trancher** : la notice générale annonce
« Mes tâches » pour tous, les notices Mitarbeiter/Sakra disent le contraire.
Le scénario doit : identifier · vérifier le comportement réel · appliquer la
spécification la plus spécifique validée · **corriger la notice ou l'app**.
Aucun `PASS` tant que la documentation se contredit.

### TF-096 — Le point de référence de non-régression
**§** 4 · **Action** — `npm run lint` · `npm test` · `npm run build`

**SOLL** — les trois passent **avant** la campagne, et le nombre de tests est noté.
C'est la mesure à laquelle chaque correction du protocole STOP/FIX/REPLAY sera
comparée. Une correction qui casse un test existant n'est pas une correction.

### TF-097 — Console propre à l'ouverture des 60 Bereiche
**§** 5 · **Profil** ADMIN-01 (voit les 60)

**Action** — ouvrir les 60 Bereiche l'un après l'autre, console ouverte.

**SOLL** — **zéro** erreur, zéro `unhandled promise rejection`, zéro 404/409/422/500
inattendu, zéro requête dupliquée. Une erreur silencieuse est un défaut même si
l'écran s'affiche (§5).

### TF-098 — Synthèse de la phase A
**SOLL** — un tableau : chaque élément inventorié, son état parmi les 13, et pour
chaque état ≠ `DOCUMENTED_AND_ACTIVE`, le scénario `TF-xxx` qui le traitera à
l'écran, ou la décision de retrait. C'est l'entrée de la phase B.
