# KONZEPT — remettre de l'ordre dans le module LN

Ordre du propriétaire (12.11, 16:40Z) : « réorganiser efficacement le module LN, c'est trop touffu ».
Base lue : coord/train-ecrans-5 @c502a3e5b3. Preuves (file:line) : [INVENTAIRE.md](INVENTAIRE.md). Phase 1 = concept seul : aucun fichier de src/ n'est modifié.

Principe en une phrase : **chaque profil entre sur une seule liste « Zu tun », une carte = un travail = un bouton principal, et tout le reste s'ouvre à la demande.**

## 0. Décisions du propriétaire (12.11, réponse aux questions du §9)

- **D1 (Q1)** : la décision sur un LN (Annehmen / Korrektur anfordern / Ablehnen) suit le droit « Leistungsnachweise » (`ln` : 3 profils, roles.js:1159), **surtout le LN-Manager**, partout, Postfach compris. Ce n'est plus le droit « Dateien » (9 profils). → wagon **W6**.
- **D2 (Q2)** : la GF reçoit une **version allégée** (chiffres + blocages, en lecture ; lien vers l'écran complet). Ses droits ne changent pas.
- **D3 (Q3)** : « Zur Unterschrift senden » en un seul geste : **oui**. MAIS **le LN préparé (LNW, digital) se fait uniquement sur commande ; par défaut, tout passe par le LN papier.**
  - Le code le dit déjà : un LN non préparé est un LN papier (src/modules/ln/arZentrale.js:37, `papier: !vorbereitet`).
  - **La marque « commandé » existe, c'est le HOTFIX LN-PAPIER qui la crée** (branche `a/hotfix-ln-papier-1112` @92499c14d7, voir §0bis). Ce concept ne crée **aucune** marque de plus : il lit `lnArtWirksam()` (src/lib/lnPapier.js) pour savoir si un Schicht est « vorbereitet » ou « papier ».
  - Conséquences dans ce concept : « Vorbereiten » quitte les onglets principaux pour le menu « Mehr » (§5) ; aucune carte « LNW » dans « Zu tun » tant qu'aucune préparation n'a été lancée à la main (§4) ; le chemin par défaut d'une carte « Fehlt » est le papier (LN anfordern → le Mitarbeiter téléverse le papier) ; côté Mitarbeiter, la carte par défaut est « LN hochladen (Papier) », et la carte « Zur Unterschrift » n'apparaît que pour un LN digital commandé (§3, §7.6).

---

- **D3 confirmé (12.11, 2ᵉ message)** : « Par défaut tous les LN sont papier, sauf ceux qu'on veut explicitement vorbereitet par l'app. » → défaut = PAPIER ; « vorbereitet » seulement sur un choix explicite (case du Kasten ou choix du LN-Manager, hotfix). Attention : ce défaut ne vaut que **hotfix allumé** (`ln:vorbereitet_nur_auf_wunsch = "an"`, allumage par M2, staging d'abord). Tant qu'il est éteint, le plan fait encore naître un LN préparé par grappe de chantier (runbook du hotfix, « AUS »).
- **D4 (12.11)** : « À la fin de la construction des écrans, tu places un CSS pour tout corriger le module. » → **wagon W7, le dernier** (§8).

## 0bis. Synchronisation avec le HOTFIX LN-PAPIER (demande du propriétaire, 12.11)

Lu sur `a/hotfix-ln-papier-1112` @92499c14d7 (5 commits sur la base c502a3e5b3, **pas encore dans le train** au moment de la lecture). Runbook : docs/schalter/ln-vorbereitet-nur-auf-wunsch.md. Interrupteur : `read_from["ln:vorbereitet_nur_auf_wunsch"] = "an"`.

**Ce que le hotfix apporte, et que la réorganisation reprend tel quel (sans le refaire)** :

| Apport du hotfix | Où (sur la branche hotfix) | Ce que la réorganisation en fait |
|---|---|---|
| Case « LN vorbereitet (App) » par Kasten, défaut NON = **la commande** | src/modules/einsatzsteuerung/components/KastenAuftrag.jsx:217 ; `block.nachweis.vorbereitet` (src/lib/nachweis.js:334) | Reste où elle est (Schicht-Detail, côté plan). Source de vérité de D3 |
| Choix du LN-Manager par Schicht « LN : Vorbereitet \| Papier » sur l'écran 07 | LMV:694 (`data-anker="ln.schicht.ln-art"`), rangé dans state:ln `<tag>\|<bi>\|lnart` (`lnArtSetzen`, managementRepository.js:1571+) | Devient une **puce sur la carte** (« Papier ▾ » / « Vorbereitet ▾ ») ; le changement passe par « ⋯ ». L'ancre `ln.schicht.ln-art` est gardée |
| Ordre : choix du LN-Manager › case du Kasten › PAPIER | `lnArtWirksam()` src/lib/lnPapier.js | **Seule** source lue par « Zu tun », « Mehr › Vorbereiten » et la carte MA « Zur Unterschrift » |
| Pas de LN préparé sans commande (planFolger) | src/lib/dokument/planFolger.js:149 (`lnPapierGilt`) | Rien à faire : la carte « LNW prêt » n'apparaît plus d'elle-même |
| « 📎 LN hochladen » sur chaque ligne de Schicht (écran 07) ; photo WhatsApp → PDF ; dépôt par lnb/master/chefin = « erhalten » + haken | LMV:694, 1158 ; src/modules/ln/hooks.js:803-820 ; BaustellenPostfach.jsx:361, 376 ; `lnPapierDatei`, `lnPapierDarf`, `lnPapierErhaltenDarf` | **Bouton principal** de la carte « Fehlt » pour le LN-Manager (le papier reçu par WhatsApp est le cas normal, D3) ; « LN anfordern » passe dans « ⋯ » pour lui (reste le bouton unique du Teamleiter) |
| Droit : seuls lnb, master, chefin choisissent et déposent « erhalten » (garde `ln`) | `lnPapierDarf` = `darfSchreiben("ln", …)` | Va dans le même sens que D1 / W6 |

**Ce que la synchronisation change dans ce concept** :
1. D3 s'appuie sur la marque du hotfix, plus sur « une préparation lancée à la main ».
2. Carte « Fehlt » du LN-Manager : bouton principal **« 📎 LN hochladen »** (photo ou PDF), « LN anfordern » dans « ⋯ ».
3. Doublon E.8 (déposer un LN) passe de 3 à **4 entrées** : la ligne de Schicht de l'écran 07 s'ajoute. Et les règles de format restent **inégales sous AN** : photo admise dans la box LMV, la ligne 07 et le Baustellen-Postfach, mais **PDF seul** dans « ＋ Papier-LN erfassen » du LN-Postfach (LP:909, runbook « les trois autres entrées restent en PDF seul »). W3 réunit ces 4 dépôts en **un seul geste** qui passe par `lnPapierDatei()`.
4. L'EintragCard de l'écran 07 gagne 2 contrôles (sélecteur + bouton) : jusqu'à **12 contrôles** par carte. Raison de plus pour « une carte, un bouton ».
5. Défaut H.4 de l'INVENTAIRE (« BP accepte une image ») : sous AN, l'image est **convertie en PDF** par le hotfix ; sous AUS, BP accepte toujours `image/*` hors règle. Reste à signaler à M2 pour le cas AUS.

**Règles de travail tirées du hotfix pour la phase 2** :
- Chaque wagon part de la **tête du train qui contient le hotfix**, jamais de c502a3e5b3.
- Chaque wagon garde verts : src/__tests__/hotfix-ln-papier-1112/ln-papier.test.js (16/16) et src/modules/ln/__tests__/wortlaut-tout-ce-qui-est-ln-uniquement-en-pdf.test.js.
- Chaque wagon est essayé dans les **4 combinaisons** : son interrupteur AUS/EIN × `ln:vorbereitet_nur_auf_wunsch` AUS/AN. Sous les deux AUS, l'écran d'aujourd'hui, à l'identique.
- Le hotfix remplace des lignes sans en insérer (diff LMV +5/−5) : les file:line de ce concept restent valables sur sa tête, sauf managementRepository.js (+27 lignes en fin de fichier, après la l. 1571).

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

> **CORRECTION (12.11, phase 2)** : le bandeau n'affiche que les 2-3 onglets du Bereich choisi (src/styles/lnModul.js:24-28) et le second « anmahnen » est déjà caché ; « 14 onglets d'un coup » (causes 1, 5, 6 et maquettes 7.1/7.3) était lu dans le JSX seul. Réel : ~10 blocs, 5 cartes + 2-3 onglets, 2 niveaux pour 14 destinations. Le diagnostic garde son sens (trop de blocs avant le travail, chiffres en double, gestes coupés, aucun écran par profil), mais l'écart est moins grand que chiffré.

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
| **LN-Manager** (`lnb`) | vue `ln`, écrit `ln` | Toutes les cartes : Rückgaben à vérifier, Baustellen sans LN, LN à ranger, factures proposées, Tankbelege sans Kasten, corrections en retour. Bouton principal selon la carte (§4). **C'est lui l'acteur principal (D1)** | Onglets « Baustellen », « Abrechnung », menu « Mehr » (dont « Vorbereiten », sur commande, D3) |
| **GF** (`chefin`) — **version allégée (D2)** | les mêmes droits (inchangés) | « LN-Lage » : les 3 chiffres de tête + les 5 blocages les plus lourds (argent d'abord), **en lecture**, et le lien « Alles öffnen » vers l'écran complet | L'écran complet du LN-Manager, à un clic |
| **Admin** (`master`) | les mêmes droits | Même écran que le LN-Manager | Idem |
| **Teamleiter** | vue `ln`, écrit seulement `ln_anforderung` | « Meine Baustellen ohne LN » : une carte par Baustelle qui attend, bouton unique « LN anfordern » ou « Erneut erinnern » | « Baustellen » en lecture. Les onglets Abrechnung et Vorbereiten sont cachés s'il n'a pas le droit |
| **Büro / Verwaltung**, **Dispo / Einsatzleitung** | pas de vue `ln` ; voient le LN-Postfach **dans** le Baustellen-Postfach (BP:1365), écrivent `dateien` | Pas d'écran LN. Dans le Baustellen-Postfach, un encart réduit « LN dieser Baustelle » : état + « LN ablegen » (le dépôt du papier reste ouvert) | Ouvrir le dossier en lecture. **Plus de décision Annehmen/Korrektur (D1, wagon W6)** |
| **QM** | vue `ln` en lecture | « Qualität & Archiv » en lecture | Dossier, Verlauf |
| **Mitarbeiter** (app MA) | destinataire des versions (src/lib/sakra-mappe.js:596-625) | Sur « Heute », par défaut **une seule** carte « LN hochladen (Papier) » s'il est LN-pflichtig ; **seulement si un LN digital a été commandé**, une seule carte « Zur Unterschrift (n) » (D3) | Le bereich « Leistungsnachweise » actuel (SakraLnBereich) reste derrière la carte |

**D1 (tranché le 12.11)** : aujourd'hui « Annehmen » dans le LN-Postfach suit le droit `dateien` (9 profils), alors que « RE setzen » suit `ln` (3 profils). Le propriétaire a tranché : la décision suit `ln` partout. C'est le wagon **W6**, séparé, derrière son interrupteur ; W4 continue de seulement cacher les boutons refusés.

---

## 4. Les cartes de « Zu tun » (LN-Manager / GF / Admin)

Chaque carte vient d'une source qui existe déjà (aucun nouveau calcul métier : on regroupe).

| Carte | Source actuelle | Bouton principal | Dans « ⋯ Mehr » |
|---|---|---|---|
| Rückgabe à vérifier | EintragCard (LMV:557-846), LP zuTun (LP:953), ET section 1 | **Prüfen** → ouvre le dossier avec le PDF ; Annehmen / Korrektur dans le dossier | Neu zuordnen, Datei löschen, WhatsApp erhalten, Einsatzleitung fragen |
| Baustelle sans LN (puce « Papier » ou « Vorbereitet » = `lnArtWirksam`) | BoxCard « attend » (LMV:934-958), LP `fehltAufgaben` (LP:960), ligne de Schicht de l'écran 07 (hotfix, LMV:694) | **📎 LN hochladen** (photo ou PDF, hotfix) | LN anfordern / Erneut erinnern, Team/Sakra anschreiben, Aus Datencenter zuordnen, **LN-Art ändern (Papier ↔ Vorbereitet)** |
| LN reçu à ranger | BoxCard « upload » (LMV:959-982), LP « nicht zugeordnet » | **Vorschlag übernehmen** (s'il y a une proposition) sinon **Zuordnen** | Manuell, Zeitraum auf alle, Nach A-Nummer |
| Facture proposée | RA « Vorschläge 1:1 » (RA:352-373) | **Bestätigen & RE setzen** | Andere Rechnung wählen, Vorschlag ablehnen |
| Tankbeleg sans Kasten | TankbelegZuordnung (LMV:1609-1830) | **Kasten zuordnen** | öffnen, löschen |
| Korrektur revenue | LP « In Korrektur » | **Prüfen** | — |
| LNW prêt à envoyer — **seulement si `lnArtWirksam` = « vorbereitet » (commande au Kasten ou choix du LN-Manager, hotfix ; D3)** | LnwVorbereitung « bereit » (LnwVorbereitung.jsx:396) | **Zur Unterschrift senden** (libère + envoie en un geste, §6) | Öffnen, Bearbeiten |

Par défaut (D3), une Baustelle sans LN suit le chemin papier : carte « Fehlt » → le LN-Manager dépose le papier reçu (« 📎 LN hochladen », photo WhatsApp convertie en PDF, « erhalten » d'office) **ou** le réclame (« ⋯ › LN anfordern », le Mitarbeiter téléverse) → carte « Rückgabe à vérifier » → « Prüfen ». Aucune carte ne propose de « préparer » un LN.

Tri : d'abord ce qui bloque l'argent (facture, LN manquant d'une semaine close), puis l'ancienneté. Un filtre simple en tête : « Alle · Prüfen · Fehlt · Zuordnen · Abrechnung ». **Une seule** recherche.

---

## 5. Les 14 onglets deviennent 3 + « Mehr »

(Version du 12.11 après D3 : « Vorbereiten » n'est plus un onglet principal, puisque la préparation ne se fait que sur commande.)

| Nouvel onglet | Reprend (ancienne clé → où elle va) |
|---|---|
| **Zu tun** (accueil) | `ar` (filtres Ausgabe/Eingang/Bearbeitung/Zuordnung → filtres de la liste), `offen` (Nach Tag → filtre « Prüfen »), LP « Zu tun », LP « Eingang » (lecture + bouton « Prüfen » ajouté), `MaAnfragen`, bloc « Zurückgemeldete » |
| **Baustellen** | `zeitraum` (Ohne LN · Zeitraum), LP « Nach Zeitraum », LP « Deckung », `LnPlanLuecken`, bannière « autres semaines ». Bascule Tag / Woche / Monat / Jahr (axes LP:111) |
| **Abrechnung** | `rechnung` (Nachträge, RA, Erlös), `tankbelege`, `praesenz` |
| **Mehr ▾** | **`lnw` « Vorbereiten (auf Bestellung) »** (D3), `kanal` (Sakra-Kanal), `dossier`, `klassisch`, `dateien`, `verlauf`, `qualitaet`, `postfach` « tout voir » (liste complète avec ses 11 filtres) |

**Adresses conservées** : `lnZielReiter` (lnBereiche.js:73) reçoit une table d'alias `ancienne clé → (onglet, filtre)`. Les ~25 liens `ziel:{view:"ln", unteransicht, lnKey, anker}` (INV A) ouvrent donc toujours le bon endroit. Exemple : `unteransicht:"vorbereitung"` → Mehr › Vorbereiten ; `unteransicht:"dossier"` → Mehr › Dossier ; `anker:"ln.warteschlange"` → Zu tun.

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
| « Bereit zur Unterschrift » / « Zur Unterschrift freigeben » / « An den Sakra senden » | **Zur Unterschrift senden** (un geste : libère et prévient une seule fois ; D3). Ne concerne que les LN digitaux commandés. « Freigeben » sans envoi reste dans « ⋯ » |
| « LNW-Vorbereitung » (onglet) | **Vorbereiten (auf Bestellung)**, dans Mehr |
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
│ Zu tun │ Baustellen │ Abr. │ ▾│ 3 onglets + Mehr
│ 🔍 Suchen                    │
│ (Alle)(Prüfen)(Fehlt)(Zuord.)│ filtres
├──────────────────────────────┤
│ ● Rückgabe · Baustelle-A     │
│   KW 46 · MA-1 · 2 Seiten    │
│   [ Prüfen ]            ⋯    │ 1 bouton
├──────────────────────────────┤
│ ● Fehlt · Baustelle-B (Papier)│
│   Di–Do ohne LN · Sakra MA-2 │
│   [ 📎 LN hochladen ]    ⋯    │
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
│ Zu tun │ Baustellen │ Abrechnung │ Mehr ▾ (… Vorbereiten auf Bestellung) 🔍 │
├───────────────────────────────────────┬────────────────────────────────────┤
│ (Alle)(Prüfen 3)(Fehlt 7)(Zuordnen 2) │ Baustelle-A · KW 46 · Rückgabe     │
│ (Abrechnung 6)                        │ ┌──────────── PDF ────────────┐    │
│ ▸ Rückgabe · Baustelle-A  [Prüfen] ⋯  │ │                             │    │
│   Fehlt · Bst-B (Papier) [📎 hochl.]⋯ │ │                             │    │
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
AVANT (Heute)                     APRÈS (Heute) — par défaut, papier (D3)
┌──────────────────────────────┐  ┌──────────────────────────────┐
│ 🔔 Unterschrift fehlt        │  │ LN hochladen (Papier)        │
│ 🔔 LN zur Unterschrift       │  │ KW 45 fehlt · [ Hochladen ]  │
│ Zur Unterschrift             │  └──────────────────────────────┘
│  LN Baustelle-A              │
│  [Öffnen und unterschreiben] │  APRÈS — seulement si un LN digital
│ …                            │  a été commandé pour sa Baustelle
│ Dokumente der Schicht        │  ┌──────────────────────────────┐
│  LN Baustelle-A              │  │ 🔔 Zur Unterschrift (1)      │ 1 cloche
│  [Öffnen und unterschreiben] │  │ LN Baustelle-A · KW 46       │
│ Anträge › ⭐ Leistungsnachweise│  │ [ Öffnen und unterschreiben ]│
└──────────────────────────────┘  └──────────────────────────────┘
```

---

## 8. Découpage en wagons (7 wagons)

Règle commune : **chaque wagon est derrière un interrupteur `read_from`, AUS par défaut**, lu comme src/modules/ln/anforderungSchliessen.js:15-20 (`readFromKarte()` de src/data/backendFlag.js, valeur `"ein"`). À AUS, l'écran d'aujourd'hui s'affiche à l'identique (un banc le vérifie). Chaque wagon a son runbook docs/schalter/<nom>.md.

**Collision avec le HOTFIX LN-PAPIER** (`a/hotfix-ln-papier-1112` @92499c14d7 : LnManagementView.jsx, hooks.js, managementRepository.js, BaustellenPostfach.jsx, KastenAuftrag.jsx, planFolger.js, nachweis.js, lnPapier.js, écran 07) : **tous les wagons touchent src/modules/ln/**. Donc **aucun wagon ne démarre avant que le hotfix soit dans le train** et que M2 donne le feu vert ; chaque wagon repart de cette tête et suit les règles du §0bis (bancs du hotfix verts, 4 combinaisons d'interrupteurs). **Aucun wagon ne touche** src/lib/lnPapier.js, KastenAuftrag.jsx, planFolger.js, nachweis.js : on lit le hotfix, on ne le réécrit pas.

| Wagon | Interrupteur | Ce qu'il fait | Fichiers touchés | Banc rouge possible | Collision hotfix |
|---|---|---|---|---|---|
| **W1 — Une seule tête** | `ln:ordre_kopf` | Ligne de tête à 3 chiffres (1 nom, 1 source chacun) ; retire les 2 bannières, les 4 KPI, le 2ᵉ « anmahnen », les 5 cartes Bereiche ; met LnPruefPanel / MaAnfragen / Zurückgemeldete dans les cartes ou le dossier | LnKopf.jsx, LnManagementView.jsx (1154-1251), lnBereiche.js (bereichZahlen) | tests qui cherchent les KPI ou les bannières : management.test.js, k3-ln-navi-eingang*.test.js, rev-ln-1111/d4-lnkopf-singular.test.jsx, audit-e1 aud-d08-418-410 | **Forte** : LMV + écran 07 « Baustellen ohne LN/RE » (Sec 07, LMV:1316) |
| **W2 — 3 onglets + Mehr** | `ln:ordre_reiter` | 14 → 3 + Mehr (Vorbereiten dans Mehr, D3) ; version allégée GF (D2) ; table d'alias dans `lnZielReiter` pour toutes les anciennes clés et `unteransicht` | lnBereiche.js (32-73), LnBereiche.jsx, LnManagementView.jsx (1206-1247) | tests de navigation : k3-ln-navi-eingang-schirm.test.jsx, u5-die-zwei-schirme…test.js, tests des liens `ziel` (verbunden, startTag, dossier) | **Moyenne** : LMV seulement, zone des onglets |
| **W3 — « Zu tun » unique** | `ln:ordre_zutun` | Nouveau calcul pur `zuTunLn.js` qui **regroupe** les listes existantes (management.js, postfach.js zuTun, RA Vorschläge, Tankbelege) et lit `lnArtWirksam` (hotfix) pour la puce Papier/Vorbereitet ; cartes à 1 bouton + « ⋯ » ; bouton « Prüfen » ajouté sur la lecture Eingang (fin de la rupture) ; une seule recherche ; **un seul geste « LN hochladen »** pour les 4 dépôts, par `lnPapierDatei()` (photo → PDF partout sous AN, y compris LP:909) | **nouveau** src/modules/ln/zuTunLn.js (+ test), LnManagementView.jsx, LnPostfach.jsx (Zu tun), LnEingangTafel.jsx | wortlaut-266-postfach-*.test.js (lecture/rendu), l3b-postfach-folgepaliers, e3-lndossier ; le nouveau calcul a son propre banc node | **Forte** : LP et LMV, et BP encastre LP |
| **W4 — Chaque profil son écran** | `ln:ordre_profil` | Cache les boutons que la matrice refuse (Teamleiter → seulement « LN anfordern ») ; encart réduit dans le Baustellen-Postfach pour Verwaltung / Dispo ; **ne change aucun droit** (Q1 à part) ; corrige LMV:1283 (surcharges oubliées) | LnManagementView.jsx, LnPostfach.jsx, BaustellenPostfach.jsx, postfachFile.js (lecture seule de `postfachRechte`) | be-2409-der-teamleiter-fordert-den-ln-an.test.js, rev-ln-1111/p012-1-re-knoepfe-ohne-ln-recht, p072-*, schalter/d2-* | **Très forte** : BaustellenPostfach.jsx est dans le hotfix |
| **W5 — Signature : un mot, une cloche** | `ln:ordre_unterschrift` | « Zur Unterschrift senden » = libérer + prévenir en un geste ; une seule cloche (`zurUnterschrift.js` OU `unterschriftAnfordern.js`, pas les deux) ; une seule carte « Zur Unterschrift » sur Heute côté MA | zurUnterschrift.js, unterschriftAnfordern.js, LnwTab.jsx, LnwVorbereitung.jsx, LnPostfach.jsx (libellé), src/components/SakraMappe.jsx, src/modules/dateien/components/DokumentAnsicht.jsx | mod-ln-1111/lnwv-senden-ohne-tuer.test.jsx, tests cloches (notifications), agenten-szenario-s67 | **Faible à moyenne** : hors BP et écran 07, mais dans src/modules/ln |

| **W6 — La décision au LN-Manager (D1)** | `ln:ordre_entscheid_ln` | Sous EIN, les gestes de décision du LN-Postfach (`annehmen`, `korrektur`, et `archivieren` qui leur est lié, PF:359-368) demandent `darfSchreiben("ln", …)` au lieu de `dateien`. Le dépôt (`ablegen`) et le rangement (`zuordnen`) restent sous `dateien` : Büro et Dispo déposent toujours le papier. Les boutons refusés sont cachés (même règle que W4) | src/modules/ln/postfachFile.js (`postfachRechte`, l. 357-403), LnPostfach.jsx (boutons 679-705). **roles.js n'est pas touché** : le domaine `ln` existe déjà (roles.js:1159) | wortlaut-266-postfach-*.test.js, rev-ln-1111/p072-*, tests de `postfachRechte` ; **plus la porte serveur** : si la base vérifie `dateien` pour ces gestes, il faut une migration (à lire avant de coder, M2) | **Forte** : LP + postfachFile.js, dans src/modules/ln |

| **W7 — La feuille CSS du module (D4, en DERNIER)** | `ln:ordre_css` (la feuille est chargée, mais ses règles ne s'appliquent que sous la classe racine `.ln-ordre`, posée seulement sous EIN) | Une feuille **src/modules/ln/ln-ordre.css**, importée par LnManagementView.jsx (même modèle que src/modules/kraftstoff/ma-eingang.css, HOTFIX-KRAFT-CSS 11.11). **Portée** : tout est borné à `.ln-ordre` ; les classes de la maison `.lnp-*`, `.wchip`, `.inp`… sont aussi portées par Dateien, Projekte, Kraftstoff et AusgabeRueckgabe, donc **aucune règle ne sort de `.ln-ordre`**. **Contenu** : téléphone 390 px (une colonne, saisies ≥ 16 px, boutons ≥ 44 px, aucun défilement horizontal, onglets sur une ligne qui défile) ; bureau 1280 px (liste + volet) ; une seule échelle d'espacement et de tailles de texte ; les **83 `style={{…}}`** en ligne des composants LN (38 dans LMV, 23 dans RA, 8 dans LnZentrale…, et le style en ligne de l'écran 07 posé par le hotfix) remplacés par des classes `.ln-ordre-*` ; couleurs de la maison seulement (tokens existants, clair et sombre) | src/modules/ln/ln-ordre.css (**nouveau**), les composants de src/modules/ln/components/ (remplacer `style={{}}` par `className`, **on remplace, on n'insère pas**). styles.js n'est **pas** touché (si une règle de la maison doit changer, ce sera un remplacement de ligne, signalé à M2) | design.klassen-existieren.test.js (toute classe posée doit exister dans la feuille : **le hotfix y a déjà buté**, commit 92499c14d7), design.schrift-einheitlich, design.kontrast-*, design.kein-backtick-in-styles, design-0311/* ; tests qui lisent un `style` en ligne. Les bancs **navigateur** (390/1280, captures avant/après) sont lancés par **M2.chef-preuves seulement** | **Faible** une fois les autres wagons fusionnés (il passe en dernier, sur les écrans finis) ; **forte** s'il était lancé avant |

Pourquoi en dernier : la feuille habille les écrans **finis**. Posée avant, elle serait réécrite à chaque wagon.

Ordre conseillé : **W2 → W1 → W3 → W6 → W5 → W4 → W7**. W2 et W1 donnent le plus d'air pour le moins de risque ; W6 est court mais change un droit (banc des refus d'abord) ; W4 attend que BaustellenPostfach.jsx soit libre.

Ce que les wagons **ne touchent pas** : App.jsx, styles.js, roles.js (W6 lit le domaine `ln` existant sans changer sa liste). Aucune migration de base prévue ; W6 doit d'abord vérifier si la porte serveur contrôle `dateien` (si oui, migration à part, décidée par M2).

---

## 9. Questions au propriétaire — RÉPONDUES le 12.11 (voir §0)

- **Q1** → droit « Leistungsnachweise » (3 profils), surtout le LN-Manager (D1, wagon W6).
- **Q2** → GF : version allégée (D2).
- **Q3** → oui, un seul geste ; mais le LN préparé uniquement sur commande, papier par défaut (D3).

## 10. Défauts vus en lisant (à transmettre à M2, hors réorganisation)

Voir INVENTAIRE.md §H et §D : surcharges ignorées en LMV:1283 ; décisions offertes sans garde d'écran ; BP accepte une image comme LN (BP:587-591) contre la règle « PDF seul » (LP:74-78) ; `monatGeschlossen` jamais passé à LnDossier (App:14813-14838) ; `fristTage={null}` figé (App:14824) ; droit `dokument-senden` sans effet à l'écran (LnwVorbereitung.jsx:509) ; deux cloches du même type ; code mort dans eingangNavigation.js (309, 487, 597).
