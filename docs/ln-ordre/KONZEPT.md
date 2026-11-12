# KONZEPT — remettre de l'ordre dans le module LN

Ordre du propriétaire (12.11, 16:40Z) : « réorganiser efficacement le module LN, c'est trop touffu ».
Base lue : coord/train-ecrans-5 @c502a3e5b3. Preuves (file:line) : [INVENTAIRE.md](INVENTAIRE.md). Phase 1 = concept seul : aucun fichier de src/ n'est modifié.

Principe en une phrase : **chaque profil entre sur une seule liste « Zu tun », une carte = un travail = un bouton principal, et tout le reste s'ouvre à la demande.**

---

## 1. Diagnostic : pourquoi c'est touffu

Classement par effet sur l'utilisateur, du plus fort au plus faible. Les chiffres sont comptés dans le code (INVENTAIRE.md) ; les hauteurs à l'écran sont **estimées**, pas mesurées (aucun navigateur dans cette phase).

| # | Cause | Effet sur l'utilisateur | Chiffre |
|---|---|---|---|
| 1 | **Trop de choses avant le travail.** 12 blocs fixes au-dessus de chaque onglet (LMV:1154-1251) | Il ne sait pas par où commencer. Sur téléphone, le premier travail arrive après environ 4 à 6 écrans de défilement (estimé) | 12 blocs, 4 KPI, 5 cartes, 14 onglets, ≥ 9 compteurs, 3 boutons d'action |
| 2 | **Le même chiffre sous plusieurs noms, et le même nom pour plusieurs chiffres.** « ohne LN » vient de 3 ensembles différents (bilanz, boxBilanz, Deckung) ; « zu prüfen » compte 3 ensembles différents (INV E.1-E.3) | Les chiffres ne concordent pas d'un bloc à l'autre, il perd confiance | « ohne LN » ×8, « zu prüfen » ×6, « Tage komplett » ×4 |
| 3 | **La même action à plusieurs endroits, avec des mots différents** | Il ne sait pas quel bouton est le bon, ni s'il a déjà fait le geste | Annehmen ×4 (3 mots), Zuordnen ×6, RE setzen ×5, Sakra/Relance ×5, Libérer ×2 (2 mots), Déposer ×3 (3 règles de format) |
| 4 | **Les gestes sont coupés en morceaux** | Clics perdus, allers-retours | Traiter l'Eingang : 6-7 clics avec une rupture (la liste Eingang n'a aucun bouton, ET:68). Déposer puis ranger : 8-9 clics. LNW complet : 6-7 + 3 pour libérer ailleurs |
| 5 | **Cinq façons d'atteindre les mêmes 14 onglets**, plus 4 champs de recherche | Il se perd, ne sait pas où il est | 5 navigations (INV B.3), 4 recherches (INV E.10) |
| 6 | **Aucun écran par profil.** Le Teamleiter voit les 14 onglets et presque tous les boutons, mais se fait refuser au clic. Trois règles de droit différentes pour agir sur un LN (`ln`, `dateien`, `sonder.postfach_ln`) | Boutons « pièges », messages de refus ; profils qui voient trop | 14 onglets offerts à un profil qui n'a qu'**un** droit d'écriture (`ln_anforderung`, roles.js:1213) |
| 7 | **Côté Mitarbeiter : doubles** | Deux cloches pour un même document, deux boutons « Öffnen und unterschreiben » | 2 cloches du même type (INV E.21), 2 boutons (E.22) |

Total compté : **24 doublons** (INV E), **14 onglets** dont 2 à pastille toujours à 0 (lnBereiche.js:85-87), **4 listes de statuts** différentes (E.23).

---

## 2. La règle de la réorganisation

1. **Un écran d'entrée par profil, toujours le même : « Zu tun ».** Pour le LN-Manager, c'est la lecture « Zu tun » déjà décrite par le concept du 30.09 (§3 : « La vue À traiter ouvre en premier pour le manager »), étendue à tout le module.
2. **Une ligne de tête, trois chiffres maximum**, chacun avec un seul nom et une seule source.
3. **Une carte = un travail = un bouton principal.** Les autres gestes vont dans « ⋯ Mehr ». Le détail (dossier, pièces, historique) s'ouvre à la demande, en volet à droite sur bureau ou en plein écran sur téléphone.
4. **4 onglets au lieu de 14**, plus un menu « Mehr » pour les écrans rares.
5. **On ne montre pas un bouton refusé.** Un profil ne voit que les gestes que la matrice (role_permissions via `darfSchreiben` / `ansichtenVon`) lui accorde.
6. **Un mot par action** dans tout le module (liste au §6).
7. **Aucune fonction perdue, aucun lien cassé** : chaque ancienne clé d'onglet reste une adresse valide (§5).

---

## 3. Un écran d'entrée par profil

Le profil se lit à la matrice, jamais par un nom en dur : « peut décider » = `darfSchreiben("ln", …)` ; « peut réclamer » = `darfSchreiben("ln_anforderung", …)` ; « voit le module » = `ansichtenVon(drole).includes("ln")` ; « gestes du Postfach » = `postfachRechte` (PF:382).

| Profil (code) | Ce que la matrice lui donne aujourd'hui | Écran d'entrée « Zu tun » | Ce qu'il voit en plus, à la demande |
|---|---|---|---|
| **LN-Manager** (`lnb`) | vue `ln`, écrit `ln` | Toutes les cartes : Rückgaben à vérifier, Baustellen sans LN, LN à ranger, factures proposées, Tankbelege sans Kasten, corrections en retour. Bouton principal selon la carte (§4) | Onglets « Baustellen », « Vorbereiten », « Abrechnung », menu « Mehr » |
| **GF** (`chefin`), **Admin** (`master`) | les mêmes droits | Même écran que le LN-Manager. Depuis la Lage, le lien mène directement à « Zu tun » | Idem |
| **Teamleiter** | vue `ln`, écrit seulement `ln_anforderung` | « Meine Baustellen ohne LN » : une carte par Baustelle qui attend, bouton unique « LN anfordern » ou « Erneut erinnern » | « Baustellen » en lecture. Les onglets Abrechnung et Vorbereiten sont cachés s'il n'a pas le droit |
| **Büro / Verwaltung**, **Dispo / Einsatzleitung** | pas de vue `ln` ; voient le LN-Postfach **dans** le Baustellen-Postfach (BP:1365), écrivent `dateien` | Pas d'écran LN. Dans le Baustellen-Postfach, un encart réduit « LN dieser Baustelle » : état + « LN ablegen » | Ouvrir le dossier en lecture. La décision Annehmen/Korrektur : voir **question Q1** |
| **QM** | vue `ln` en lecture | « Qualität & Archiv » en lecture | Dossier, Verlauf |
| **Mitarbeiter** (app MA) | destinataire des versions (src/lib/sakra-mappe.js:596-625) | Sur « Heute », **une seule** carte « Zur Unterschrift (n) » et, s'il est LN-pflichtig, **une seule** carte « LN hochladen » | Le bereich « Leistungsnachweise » actuel (SakraLnBereich) reste derrière la carte |

**Q1 (décision du propriétaire, pas de M3)** : aujourd'hui « Annehmen » dans le LN-Postfach suit le droit `dateien` (9 profils), alors que « RE setzen » suit `ln` (3 profils). Proposition : la décision suit `ln` partout. Tant que le propriétaire n'a pas dit oui, le wagon W4 **garde les droits actuels** et ne fait que cacher les boutons refusés.

---

## 4. Les cartes de « Zu tun » (LN-Manager / GF / Admin)

Chaque carte vient d'une source qui existe déjà (aucun nouveau calcul métier : on regroupe).

| Carte | Source actuelle | Bouton principal | Dans « ⋯ Mehr » |
|---|---|---|---|
| Rückgabe à vérifier | EintragCard (LMV:557-846), LP zuTun (LP:953), ET section 1 | **Prüfen** → ouvre le dossier avec le PDF ; Annehmen / Korrektur dans le dossier | Neu zuordnen, Datei löschen, WhatsApp erhalten, Einsatzleitung fragen |
| Baustelle sans LN | BoxCard « attend » (LMV:934-958), LP `fehltAufgaben` (LP:960) | **LN anfordern** (ou « Erneut erinnern ») | Team/Sakra anschreiben, LN selbst hochladen, Aus Datencenter zuordnen |
| LN reçu à ranger | BoxCard « upload » (LMV:959-982), LP « nicht zugeordnet » | **Vorschlag übernehmen** (s'il y a une proposition) sinon **Zuordnen** | Manuell, Zeitraum auf alle, Nach A-Nummer |
| Facture proposée | RA « Vorschläge 1:1 » (RA:352-373) | **Bestätigen & RE setzen** | Andere Rechnung wählen, Vorschlag ablehnen |
| Tankbeleg sans Kasten | TankbelegZuordnung (LMV:1609-1830) | **Kasten zuordnen** | öffnen, löschen |
| Korrektur revenue | LP « In Korrektur » | **Prüfen** | — |
| LNW prêt à envoyer | LnwVorbereitung « bereit » (LnwVorbereitung.jsx:396) | **Zur Unterschrift senden** (libère + envoie en un geste, §6) | Öffnen, Bearbeiten |

Tri : d'abord ce qui bloque l'argent (facture, LN manquant d'une semaine close), puis l'ancienneté. Un filtre simple en tête : « Alle · Prüfen · Fehlt · Zuordnen · Abrechnung ». **Une seule** recherche.

---

## 5. Les 14 onglets deviennent 4 + « Mehr »

| Nouvel onglet | Reprend (ancienne clé → où elle va) |
|---|---|
| **Zu tun** (accueil) | `ar` (filtres Ausgabe/Eingang/Bearbeitung/Zuordnung → filtres de la liste), `offen` (Nach Tag → filtre « Prüfen »), LP « Zu tun », LP « Eingang » (lecture + bouton « Prüfen » ajouté), `MaAnfragen`, bloc « Zurückgemeldete » |
| **Baustellen** | `zeitraum` (Ohne LN · Zeitraum), LP « Nach Zeitraum », LP « Deckung », `LnPlanLuecken`, bannière « autres semaines ». Bascule Tag / Woche / Monat / Jahr (axes LP:111) |
| **Vorbereiten** | `lnw`, `kanal` (Sakra-Kanal) |
| **Abrechnung** | `rechnung` (Nachträge, RA, Erlös), `tankbelege`, `praesenz` |
| **Mehr ▾** | `dossier`, `klassisch`, `dateien`, `verlauf`, `qualitaet`, `postfach` « tout voir » (liste complète avec ses 11 filtres) |

**Adresses conservées** : `lnZielReiter` (lnBereiche.js:73) reçoit une table d'alias `ancienne clé → (onglet, filtre)`. Les ~25 liens `ziel:{view:"ln", unteransicht, lnKey, anker}` (INV A) ouvrent donc toujours le bon endroit. Exemple : `unteransicht:"vorbereitung"` → Vorbereiten ; `unteransicht:"dossier"` → Mehr › Dossier ; `anker:"ln.warteschlange"` → Zu tun.

**Ce qui disparaît de l'écran et où on le retrouve** (aucune fonction perdue) :

| Disparaît | Retrouvé |
|---|---|
| Bannière rouge « Schichten OHNE LN » (LMV:1163) | Chiffre « Fehlt » de la ligne de tête + filtre « Fehlt » |
| Bannière « autres semaines » (LMV:1170) | Onglet Baustellen, bascule « Alle Wochen » |
| 4 KPI (LMV:1200-1203) | Ligne de tête à 3 chiffres (Prüfen / Fehlt / Abrechnung) ; « Tage komplett » reste l'anneau de la tête |
| 5 cartes LnBereiche (LMV:1206) | Les 4 onglets (les cartes étaient une 2ᵉ navigation) |
| 2ᵉ bouton « Fehlende anmahnen » (LMV:1249) | Celui de la tête (LnKopf.jsx:44) |
| `LnPruefPanel` fixe (LMV:1183) | Dans le dossier ouvert (il parle d'un LN précis) |
| `MaAnfragen` fixe (LMV:1197) | Cartes « Rückgabe à vérifier », filtre Quelle = Mitarbeiter |
| Bloc « Zurückgemeldete » fixe (LMV:1190) | Cartes « Rückgabe à vérifier » |
| SucheKopf + 3 autres recherches | Une seule recherche par onglet |
| Boutons secondaires des cartes (jusqu'à 10 par EintragCard) | « ⋯ Mehr » de la carte |
| Onglet « Klassisch » ET bouton « Klassisch » du Dossier | Seulement Mehr › Klassisch (le bouton du Dossier y mène) |
| Tankbeleg öffnen/löschen dans « Dateien » | Restent aussi dans Dateien (archive) ; dans Abrechnung via « ⋯ » |

---

## 6. Les mots d'écran qui changent

| Aujourd'hui (plusieurs mots) | Demain (un mot) |
|---|---|
| « Akzeptieren », « Annehmen », « Vorschlag akzeptieren » | **Annehmen** (et « Vorschlag übernehmen » pour une proposition de rangement) |
| « Ablehnen » / « Korrektur anfordern » | les deux restent, ils ne disent pas la même chose : **Ablehnen** (fin), **Korrektur anfordern** (retour) ; tous deux dans le dossier |
| « Bereit zur Unterschrift » / « Zur Unterschrift freigeben » / « An den Sakra senden » | **Zur Unterschrift senden** (un geste : libère et prévient une seule fois). « Freigeben » sans envoi reste dans « ⋯ » |
| KPI « Zu prüfen » (bilanz) / « Rückgaben zu prüfen » (LnKopf) | **Prüfen (n)** = un seul ensemble, celui de la file ; l'autre ensemble reçoit son propre nom ou disparaît (à trancher au wagon W1 par lecture de `bilanz.zuPruefen`) |
| « Ohne LN (Zeitraum) », « Nach Tag », « Baustellen ohne LN/RE », « Lücken ohne LN » | **Fehlt (n)** dans la tête, onglet **Baustellen** pour la vue par période |
| « ⇄ Ausgabe · Rückgabe » | disparaît comme onglet ; ses chips deviennent les filtres de « Zu tun » |
| « Postfach » (onglet) | **Mehr › Alle Leistungsnachweise** |

Les cinq langues (i18n) suivent : chaque mot nouveau reçoit ses traductions dans le même wagon.

---

## 7. Maquettes (ASCII)

### 7.1 LN-Manager, téléphone 390 px — AVANT (ordre réel du DOM, LMV:1154-1251)

```
┌──────────────────────────────┐
│ Leistungsnachweise · KW 46   │ LnKopf
│ 7 Schichten ohne LN · 3 Rück-│
│ gaben zu prüfen · 18/25 Tage │
│ (◔ 72 %) [3 Rückgaben prüfen→]│
│ [Fehlende anmahnen]          │
├──────────────────────────────┤
│ ⚠ 7 Schicht(en) OHNE Leis-   │ bannière 1
│ tungsnachweis … [→ Ohne LN]  │
│ ⚠ 4 Schicht(en) ohne LN in   │ bannière 2
│ ANDEREN Wochen: KW44 KW45 …  │
│ Plan-Lücken …                │ LnPlanLuecken
│ Prüfpanel: Priorität …       │ LnPruefPanel
│ Zurückgemeldete LN (2) …     │
│ Neue LN von Mitarbeitern …   │ MaAnfragen
├──────┬──────┬──────┬────────┤
│Ohne LN│Ohne RE│Zu prüf│Tage kpl│ 4 KPI
│   7  │   5  │   9  │ 18/25  │
├──────┴──────┴──────┴────────┤
│ 🔍 LN durchsuchen …          │
│ [Eingang&Prüfung 3][Zuord. 7]│ 5 cartes
│ [Vorber. 0][Abrechn. 6]      │
│ [Qualität&Archiv 0]          │
│ ⇄Ausg·Rückg 3│Ohne LN 7│Nach │ 14 onglets
│ Tag│Präsenz│Rechnungen 4│Tank│ sur ~4 lignes
│ belege 2│LNW-Vorb.│Postfach│ │
│ Sakra-Kanal│Sakra-Qual.│Datei│
│ en│Verlauf│LN-Dossier│Klass.│
│ [⏰ Fehlende anmahnen] 3/8 Box│ 2ᵉ « anmahnen »
├──────────────────────────────┤
│ 06 Baustellenboxen ohne LN   │ ← premier travail,
│ ┌ Baustelle-A  ohne LN ohne RE│   environ 4-6 écrans
│ │ Mo✓ Di LN? Mi LN? …        │   plus bas (estimé)
│ │ [Team anschreiben][LN anfor-│
│ │ dern][LN selbst hochladen] │
```

### 7.2 LN-Manager, téléphone 390 px — APRÈS

```
┌──────────────────────────────┐
│ Leistungsnachweise · KW 46 ◔ │
│ Prüfen 3 · Fehlt 7 · Abr. 6  │ 3 chiffres, 1 nom chacun
│ [Fehlende anmahnen]          │
│ Zu tun│Baustellen│Vorb.│Abr.│▾│ 4 onglets + Mehr
│ 🔍 Suchen                    │
│ (Alle)(Prüfen)(Fehlt)(Zuord.)│ filtres
├──────────────────────────────┤
│ ● Rückgabe · Baustelle-A     │
│   KW 46 · MA-1 · 2 Seiten    │
│   [ Prüfen ]            ⋯    │ 1 bouton
├──────────────────────────────┤
│ ● Fehlt · Baustelle-B        │
│   Di–Do ohne LN · Sakra MA-2 │
│   [ LN anfordern ]      ⋯    │
├──────────────────────────────┤
│ ● Zuordnen · Scan ohne Bau-  │
│   stelle · Vorschlag: Bst-C  │
│   [ Vorschlag übernehmen ] ⋯ │
├──────────────────────────────┤
│ ● Rechnung · RE-Vorschlag 1:1│
│   Baustelle-D · KW 45        │
│   [ Bestätigen & RE setzen ]⋯│
└──────────────────────────────┘
```

### 7.3 LN-Manager, bureau 1280 px — AVANT

```
┌────────────────────────────────────────────────────────────────────────────┐
│ Leistungsnachweise · KW 46  7 ohne LN · 3 Rückgaben · 18/25 Tage  ◔72%      │
│                                  [3 Rückgaben prüfen →] [Fehlende anmahnen] │
│ ⚠ 7 Schicht(en) OHNE Leistungsnachweis …                    [→ Ohne LN]     │
│ ⚠ 4 Schicht(en) ohne LN in ANDEREN Wochen : KW44 KW45 …                     │
│ Plan-Lücken … │ Prüfpanel … │ Zurückgemeldete (2) … │ Neue LN von MA …     │
│ [Ohne LN 7] [Ohne RE 5] [Zu prüfen 9] [Tage komplett 18/25]                 │
│ 🔍 LN durchsuchen                                                           │
│ [Eingang&Prüfung 3] [Zuordnung 7] [Vorbereitung 0] [Abrechnung 6] [Archiv 0]│
│ ⇄Ausg·Rückg 3 │Ohne LN 7│Nach Tag│Präsenz│Rechnungen 4│Tankbelege 2│LNW-Vorb.│
│ Postfach│Sakra-Kanal│Sakra-Qualität│Dateien│Verlauf│LN-Dossier│Klassisch    │
│ [⏰ Fehlende anmahnen]  3/8 Boxen komplett                                  │
│ 06 Baustellenboxen ohne LN · KW 46                                          │
│ ┌ Baustelle-A … [Team anschreiben] [LN anfordern] [LN selbst hochladen] ┐   │
```

### 7.4 LN-Manager, bureau 1280 px — APRÈS (liste + volet)

```
┌────────────────────────────────────────────────────────────────────────────┐
│ Leistungsnachweise · KW 46 ◔72%   Prüfen 3 · Fehlt 7 · Abrechnung 6   [Fehlende anmahnen] │
│ Zu tun │ Baustellen │ Vorbereiten │ Abrechnung │ Mehr ▾          🔍 Suchen  │
├───────────────────────────────────────┬────────────────────────────────────┤
│ (Alle)(Prüfen 3)(Fehlt 7)(Zuordnen 2) │ Baustelle-A · KW 46 · Rückgabe     │
│ (Abrechnung 6)                        │ ┌──────────── PDF ────────────┐    │
│ ▸ Rückgabe · Baustelle-A  [Prüfen] ⋯  │ │                             │    │
│   Fehlt · Baustelle-B [LN anfordern]⋯ │ │                             │    │
│   Zuordnen · Scan [Vorschlag übern.]⋯ │ └─────────────────────────────┘    │
│   Rechnung · Bst-D [Bestätigen & RE]⋯ │ Checkliste: 2/3 · Pflicht: ok      │
│   Tankbeleg · ohne Kasten [Zuordnen]⋯ │ [ Annehmen ]  Korrektur anfordern  │
│                                       │ ⋯ Neu zuordnen · Verlauf · Datei  │
└───────────────────────────────────────┴────────────────────────────────────┘
```

### 7.5 Teamleiter, téléphone 390 px — AVANT / APRÈS

```
AVANT : même écran que 7.1 (14 onglets, ~20 boutons dont presque tous refusés au clic)

APRÈS :
┌──────────────────────────────┐
│ LN meiner Baustellen · KW 46 │
│ Fehlt 4                      │
├──────────────────────────────┤
│ Baustelle-B · Di–Do ohne LN  │
│ [ LN anfordern ]             │
├──────────────────────────────┤
│ Baustelle-E · angefordert vor│
│ 2 Tagen  [ Erneut erinnern ] │
└──────────────────────────────┘
```

### 7.6 Mitarbeiter, téléphone 390 px — AVANT / APRÈS

```
AVANT (Heute)                     APRÈS (Heute)
┌──────────────────────────────┐  ┌──────────────────────────────┐
│ 🔔 Unterschrift fehlt        │  │ 🔔 Zur Unterschrift (1)      │ 1 cloche
│ 🔔 LN zur Unterschrift       │  ├──────────────────────────────┤
│ Zur Unterschrift             │  │ LN Baustelle-A · KW 46       │
│  LN Baustelle-A              │  │ [ Öffnen und unterschreiben ]│
│  [Öffnen und unterschreiben] │  ├──────────────────────────────┤
│ …                            │  │ LN hochladen (Papier)        │
│ Dokumente der Schicht        │  │ KW 45 fehlt · [ Hochladen ]  │
│  LN Baustelle-A              │  └──────────────────────────────┘
│  [Öffnen und unterschreiben] │
│ Anträge › ⭐ Leistungsnachweise│
└──────────────────────────────┘
```

---

## 8. Découpage en wagons

Règle commune : **chaque wagon est derrière un interrupteur `read_from`, AUS par défaut**, lu comme src/modules/ln/anforderungSchliessen.js:15-20 (`readFromKarte()` de src/data/backendFlag.js, valeur `"ein"`). À AUS, l'écran d'aujourd'hui s'affiche à l'identique (un banc le vérifie). Chaque wagon a son runbook docs/schalter/<nom>.md.

**Collision avec le HOTFIX LN** (M2.chef-lib-a, en cours dans src/modules/ln/*, BaustellenPostfach.jsx, planFolger.js, écran 07) : **tous les wagons touchent src/modules/ln/**. Donc **aucun wagon ne démarre avant que le hotfix soit fusionné** et que M2 donne le feu vert ; chaque wagon repart de la tête fusionnée.

| Wagon | Interrupteur | Ce qu'il fait | Fichiers touchés | Banc rouge possible | Collision hotfix |
|---|---|---|---|---|---|
| **W1 — Une seule tête** | `ln:ordre_kopf` | Ligne de tête à 3 chiffres (1 nom, 1 source chacun) ; retire les 2 bannières, les 4 KPI, le 2ᵉ « anmahnen », les 5 cartes Bereiche ; met LnPruefPanel / MaAnfragen / Zurückgemeldete dans les cartes ou le dossier | LnKopf.jsx, LnManagementView.jsx (1154-1251), lnBereiche.js (bereichZahlen) | tests qui cherchent les KPI ou les bannières : management.test.js, k3-ln-navi-eingang*.test.js, rev-ln-1111/d4-lnkopf-singular.test.jsx, audit-e1 aud-d08-418-410 | **Forte** : LMV + écran 07 « Baustellen ohne LN/RE » (Sec 07, LMV:1316) |
| **W2 — 4 onglets + Mehr** | `ln:ordre_reiter` | 14 → 4 + Mehr ; table d'alias dans `lnZielReiter` pour toutes les anciennes clés et `unteransicht` | lnBereiche.js (32-73), LnBereiche.jsx, LnManagementView.jsx (1206-1247) | tests de navigation : k3-ln-navi-eingang-schirm.test.jsx, u5-die-zwei-schirme…test.js, tests des liens `ziel` (verbunden, startTag, dossier) | **Moyenne** : LMV seulement, zone des onglets |
| **W3 — « Zu tun » unique** | `ln:ordre_zutun` | Nouveau calcul pur `zuTunLn.js` qui **regroupe** les listes existantes (management.js, postfach.js zuTun, RA Vorschläge, Tankbelege) ; cartes à 1 bouton + « ⋯ » ; bouton « Prüfen » ajouté sur la lecture Eingang (fin de la rupture) ; une seule recherche | **nouveau** src/modules/ln/zuTunLn.js (+ test), LnManagementView.jsx, LnPostfach.jsx (Zu tun), LnEingangTafel.jsx | wortlaut-266-postfach-*.test.js (lecture/rendu), l3b-postfach-folgepaliers, e3-lndossier ; le nouveau calcul a son propre banc node | **Forte** : LP et LMV, et BP encastre LP |
| **W4 — Chaque profil son écran** | `ln:ordre_profil` | Cache les boutons que la matrice refuse (Teamleiter → seulement « LN anfordern ») ; encart réduit dans le Baustellen-Postfach pour Verwaltung / Dispo ; **ne change aucun droit** (Q1 à part) ; corrige LMV:1283 (surcharges oubliées) | LnManagementView.jsx, LnPostfach.jsx, BaustellenPostfach.jsx, postfachFile.js (lecture seule de `postfachRechte`) | be-2409-der-teamleiter-fordert-den-ln-an.test.js, rev-ln-1111/p012-1-re-knoepfe-ohne-ln-recht, p072-*, schalter/d2-* | **Très forte** : BaustellenPostfach.jsx est dans le hotfix |
| **W5 — Signature : un mot, une cloche** | `ln:ordre_unterschrift` | « Zur Unterschrift senden » = libérer + prévenir en un geste ; une seule cloche (`zurUnterschrift.js` OU `unterschriftAnfordern.js`, pas les deux) ; une seule carte « Zur Unterschrift » sur Heute côté MA | zurUnterschrift.js, unterschriftAnfordern.js, LnwTab.jsx, LnwVorbereitung.jsx, LnPostfach.jsx (libellé), src/components/SakraMappe.jsx, src/modules/dateien/components/DokumentAnsicht.jsx | mod-ln-1111/lnwv-senden-ohne-tuer.test.jsx, tests cloches (notifications), agenten-szenario-s67 | **Faible à moyenne** : hors BP et écran 07, mais dans src/modules/ln |

Ordre conseillé : **W2 → W1 → W3 → W5 → W4**. W2 et W1 donnent le plus d'air pour le moins de risque ; W4 attend que BaustellenPostfach.jsx soit libre.

Ce que les wagons **ne touchent pas** : App.jsx, styles.js, roles.js (aucun droit ne change ; si Q1 reçoit un oui, ce sera un wagon à part, qui **remplace** des lignes de roles.js sans en insérer). Aucune migration de base.

---

## 9. Questions au propriétaire

- **Q1** : la décision Annehmen / Korrektur doit-elle suivre le droit « Leistungsnachweise » (3 profils) partout, au lieu du droit « Dateien » (9 profils) dans le Postfach ?
- **Q2** : la GF garde-t-elle exactement l'écran du LN-Manager, ou une version « lecture + chiffres » ?
- **Q3** : « Zur Unterschrift senden » en un seul geste (libérer + prévenir) : d'accord ?

## 10. Défauts vus en lisant (à transmettre à M2, hors réorganisation)

Voir INVENTAIRE.md §H et §D : surcharges ignorées en LMV:1283 ; décisions offertes sans garde d'écran ; BP accepte une image comme LN (BP:587-591) contre la règle « PDF seul » (LP:74-78) ; `monatGeschlossen` jamais passé à LnDossier (App:14813-14838) ; `fristTage={null}` figé (App:14824) ; droit `dokument-senden` sans effet à l'écran (LnwVorbereitung.jsx:509) ; deux cloches du même type ; code mort dans eingangNavigation.js (309, 487, 597).
