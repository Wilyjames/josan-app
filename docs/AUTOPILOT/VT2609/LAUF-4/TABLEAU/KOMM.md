# KOMM — Team remplace Showroom et Mitteilungen (côté Dispo) ; Anträge reste

Branche `claude/komm-cablage`, partie de `coord/hotfix-accueil` e8154a83a5. Coordinatrice : A.

## Périmètre (le propriétaire, 08.11, messages directs dans la fenêtre KOMM)
- « dans le module Kommunikation tu ne reprends que l'onglet Team » ;
- « tu remplaces Showroom, Mitteilungen et Anträge par Team ; le reste, c'est la version actuellement en ligne qui continue » ;
- « WhatsApp, Durchführung et Abwesenheiten restent comme en production » ; la maquette en porte une autre version : « n'y touche pas, je ne veux pas de cette nouvelle version, concentre-toi juste sur Team ».
- Bestätigungen : la version en ligne, intacte.
- 00:42Z : « bon, Anträge peut rester également » → Anträge garde SA carte et son écran de prod ; Team = « Chats · Mitteilungen » (t1b).

## Inventaire maquette ↔ prod (Team seulement)
| Maquette | Prod | Statut | Porte réelle |
|---|---|---|---|
| 10-Team : bande Ressort à 5 cartes (Team, WhatsApp, Bestätigungen, Durchführung, Abwesenheiten), Team = « Chats, Mitteilungen und Anträge. » | bande à 7 cartes (msgs, wa, unbest, durchfuehrung, antr, abwesenheiten, showroom) | FAIT (t1) | `go(view)`, même chemin que le menu |
| Team = le chat seul, pleine page | `TeamChat` (vue `showroom`) | EXISTE | DispoTeamPanel, TeamGruppen, AlleMitarbeiterKanal (lots team-chat, inchangés ici) |
| Mitteilungen dans Team | vue `msgs` (MitteilungenZentrale, DispoChatFaeden, DispoPosteingang, MsgsView) | FAIT (t1) : onglet « Mitteilungen » de Team | l'écran `msgs` tel quel (aucune ligne changée) |
| Anträge | vue `antr` (Antraege, SonstigeAntraegeBereich) | RESTE (t1b, le propriétaire 00:42Z) : sa propre carte, écran de prod | l'écran `antr` tel quel (aucune ligne changée) |
| Menu : une entrée Kommunikation | déjà ainsi (tête de Zentrale) | EXISTE | `menueZentrale` ; pastille = somme de tous les écrans, msgs et antr compris |
| team-app : rail Aufgaben, Anforderungen, Status 24 h, sondage/Termin en DM/groupe, modifier/épingler un message | — | HORS PÉRIMÈTRE de KOMM | lots team-chat phase 2 / ma-chat-* (serveur à numéroter par A) |
| team-app : vue « Mitarbeiter-Handy » | simulation de l'app MA | HORS PÉRIMÈTRE | l'app MA a sa propre mise à jour (ma-v22) |

## Ce qui ne change pas
Aucune ligne d'App.jsx ni de roles.js ; aucun SQL ; aucun droit : les onglets suivent le menu filtré du profil
(Anträge n'apparaît qu'aux profils qui ont `antr`). Les liens profonds (cloche `{view:"msgs",konvId}`, cockpit
`goto("antr")`) arrivent sur le même écran, désormais sous l'onglet Team correspondant.

## État
- t1 : bande + onglets Team, banc `komm-team-ersetzt` (15 cas, ROUGE sur e8154a83a5, VERT ici), banc responsive `scripts/v10/komm-team-groessen.mjs`.
- t1 RENDU : responsive 0 défaut sur 15 tailles × 4 écrans (Team, Mitteilungen, Anträge, WhatsApp) ; fusion prod fa52d75a50.
- t1b (KOMM-3) : Anträge redevient une carte (ordre de prod, entre Durchführung et Abwesenheiten), bande à 6 cartes, onglets Team « Chats · Mitteilungen » ; pastille : `menueZentrale` compte toujours `antr` et `zentraleZiel` y mène. Banc `komm-team-ersetzt` 18 cas (7 ROUGES sur 4235f3dd25, VERTS ici) ; responsive 0 défaut sur 15 tailles × 4 écrans (Team, Mitteilungen, Anträge hors Team, WhatsApp) ; prod coord/hotfix-accueil fa52d75a50 déjà fusionnée.
- t1c (KOMM-3, renvoi de C sur 4235f3dd25) : prod 06626b3822 fusionnée. K1 (C.rel-k4) : Team = le chat seul — « Team online » (DispoTeamLeiste) se tait sur Team, le bandeau des notifications et les Gruppen passent dans la colonne liste (DispoTeamPanel seiteKopf/seiteFuss) ; B1 (C.rel-css) : barre d'onglets SOUS les cartes (flex-wrap, 100 %), un libellé = une ligne. Banc komm-team-groessen : + lignes par onglet (Range.getClientRects), onglets sous les cartes, rien entre bande et chat, chat ≥ 240 px au premier écran (toute taille ≥ 700 px de haut, dont 390 et 1440) — 108 défauts avant, 0 après. Garde ⑥ de ma-chat-sprache-ui réduit à dispoteam/audio + DispoChatFaeden (commit séparé 3a54f2b741, accord de A).

## Showroom (question de A)
La vue `showroom` EST Team : le menu la nomme « Team » (App.jsx:3459) et elle monte `TeamChat` (App.jsx:6136) depuis
le lot team-chat du 07.11. L'id ne change pas : tout lien profond `showroom`, toute pastille et les droits (`showroom`
dans DISPO_ALLOW de chaque profil Dispo) mènent au chat Team, onglet « Chats ». Aucun accès retiré. Les anciens posts
`state:showroom` sont gardés et ne sont plus affichés (DÉCISION #48 de TEAM-CHAT-ECARTS.md, toujours ouverte).

## team-app ↔ chat Team Dispo en prod (mesuré sur fa52d75a50) — pour B, phase 2
| Fonction team-app | Prod (dispoteam, TeamGruppen, AlleMitarbeiterKanal) |
|---|---|
| DM, « Ganzes Team », groupes (créer, renommer, membres, image, types Allgemein/Unterweisung/Projekt) | EXISTE |
| Lesebestätigung → Nachweis (groupe Unterweisung) | EXISTE (team_gruppen) |
| « Alle Mitarbeiter » | EXISTE (team_alle) |
| Types Nachricht / Frage / Aufgabe / Empfehlung / Verweis / Erinnerung, Dringend | EXISTE en DM ; en groupe : DÉCISION #14 (refusés par dispo_gruppe_senden) |
| Réactions, citer, coches de lecture, « schreibt … », audio, pièces jointes, mise en forme, recherche de liste, puces | EXISTE |
| Info personnelle (Verfügbar, Auf der Baustelle…) | EXISTE (MeinStatus) |
| Sourdine | EXISTE (groupe) ; DM : MANQUE |
| Rail **Aufgaben** (liste « Für mich / Von mir vergeben / An Abteilungen ») | MANQUE dans Team (l'écran Meine Aufgaben existe ; `todo/teamAufgabe.js` est pur, pas câblé) |
| Rail **Anforderungen** (« Anforderung an Mitarbeiter », relances, frist) | MANQUE |
| Rail **Mitteilungen** (cloche filtrée Alle/Ungelesen/Erwähnungen/Aufgaben) | MANQUE dans Team (la cloche de l'en-tête existe) ; cloche « Erwähnung » : MANQUE (serveur) |
| Rail **Postfach** (Abteilungs-Post + Posteingang MA) | dans l'onglet Mitteilungen (DispoPosteingang) — pas dans la liste des chats |
| Rail **Anträge** dans le chat (cartes à décider) | dans l'onglet Anträge (écran de prod) — pas dans la liste des chats |
| **Status 24 h** (stories) | MANQUE (serveur, P2-6) |
| **Sondage** et **Termin** (RSVP) en DM / groupe Dispo | MANQUE (existent seulement dans les fils MA : ma_chat_umfragen) |
| **Épingler** un message, **Modifier** (fenêtre), **Transférer**, **Contact** | MANQUE (P2-4, P2-3 DÉCISION, P2-8) |
| **Markieren** (étoile), **Archiver** un chat, **fond** du fil, supprimer pour moi | MANQUE (UI, cet appareil) |
| Sélecteur @-mention, appareil photo (`capture`), recherche dans un fil | MANQUE (UI) |
| Baustellen-Chats dans la liste, « Vor Ort n/m » (check-in) | MANQUE dans Team (les fils de chantier sont dans l'onglet Mitteilungen, DispoChatFaeden) |
| Fiche MA « Aktionen » : corriger un check-in, Abwesenheit, Dokument/Schulung anfordern | MANQUE dans Team (les gestes existent dans leurs écrans) |
| Schwarzes Brett comme chat | dans l'onglet Mitteilungen (MitteilungenZentrale) |

## KOMM-2 — fonctions team-app côté client (ordre de A, 08.11) — REPRISE
Branche `claude/komm-cablage-2`, partie de 4235f3dd25. Classement (a)/(b) envoyé à A ; (b) part chez B.
Règles : un écran/une fonction par tête ; mêmes portes (vitest dossiers + large, eslint 0, liens --plan --controle 0,
refus-motif-leer 0, artefacts régénérés, banc 320 px) ; App.jsx/roles.js sur jeton seulement ; pas de SQL.
Aucune branche en cours ne touche `src/modules/dispoteam` (vérifié : team-chat-phase2 0 fichier src, ma-chat-termin
= chat MA seul, ma-v22-dispo = MaStunden).

Têtes prévues (a), dans l'ordre :
1. **Anforderungen** dans Team : liste (X von Y, offen/überfällig, relances), « Erinnern », « Alle Überfälligen
   erinnern », « Zurückziehen » (expéditeur), nouvelle Anforderung (7 types, frist obligatoire, destinataires MA).
   Porte : `anforderungenRepository` (src/modules/anforderungen/index.js) → RPC team_anforderung_* (20261108203000, posée).
   Accès sans App.jsx : onglets « Aufgaben » / « Anforderungen » de la bande = `go("showroom")` + petit magasin de module
   (useSyncExternalStore) lu par TeamChat pour choisir le panneau.
2. **Aufgaben** dans Team : Für mich / Von mir vergeben / An Abteilungen / Alle — porte todo (koordination
   `todoFehler`, `koordinationRepository.todoSpeichern`, `todo/teamAufgabe.js`, `useMeineTodos`).
3. Composer : **recherche dans un fil**, **sélecteur @** (insère @Nom, l'affichage existe), **caméra** (`capture` sur
   l'envoi de pièce jointe existant), **transférer en copie** (nouveau message, sans marqueur).
4. Réglages de l'appareil (préfixe `josan.dispoteam.`) : **étoile**, **archiver**, **fond**, **supprimer pour moi**.
5. **Chantiers dans la liste** (DispoChatFaeden / chat:konv) + **« Vor Ort n/m »** (`ma_status_lesen`, profils
   schreiben.plan) + **sondage dans les chats de chantier** (`umfragenRepository`, clé chat:konv).
6. **Fiche MA « Aktionen »** : corriger un check-in (`sonstigeAntraegeRepository.checkinKorrigieren`, motif obligatoire),
   Anforderung Dokument (tête 1).

## KOMM-2 — état (KOMM-3)
- t1 Anforderungen (0b2d129a23), refusionnée sur fdec110807 : le rail de Team (Chats · Anforderungen) est en tête de la
  COLONNE LISTE (K1 : rien au-dessus du chat) ; le panneau Anforderungen remplace la liste (DispoTeamPanel `seiteInhalt`),
  la conversation ouverte reste montée. Porte : anforderungenRepository → team_anforderung_* (20261108203000, posée).
  Hors session (dev), le panneau dit « gerade nicht lesbar » — rien n'est inventé. Banc dispo-anforderungen ; responsive 0 défaut.
- t2 Aufgaben : rail « Chats · Aufgaben · Anforderungen » ; panneau = la liste du module (useMeineTodos, même cache que
  koordination), filtres Für mich · Von mir vergeben · An Abteilungen · Alle ; statut/retard/tri lus dans le module ;
  « Für meine Abteilung übernehmen » = fuerAbteilungUebernehmen → todoSpeichern (porte todoFehler) ; lien « Im Modul
  Aufgaben öffnen » seulement si le profil a `todos`. Porteur = adresse en minuscules (comme la vue `todos` d'App.jsx).

## PASSATION KOMM-3 → KOMM-DESIGN (08.11, ~01:35Z)
Méthode changée par le propriétaire : la maquette (coord/uebergabe, maquettes/kommunikation/) transposée TELLE QUELLE, puis branchée.
Têtes en relecture (logique seule, non déployées) : claude/komm-cablage fdec110807 (Anträge reste, K1, B1),
claude/komm-cablage-2 (t1 Anforderungen, t2 Aufgaben ; cette passation par-dessus). Tête 3 non commencée.

### Branchements réutilisables (côté client, serveur déjà posé)
- Bande / onglets : `gemeinsam/zentralen.js` (`zentraleSicht`, `TEAM_KOPF="showroom"`, `TEAM_WORT`, `menueZentrale`, `zentraleZiel` = pastille) ; `ZentraleBand.jsx` (`go(view)`).
- Chat Team : `dispoteam/components/TeamChat.jsx` (monté par App.jsx:6136, props account/drole/dispoProfiles/dispoMsgs/go/data) ;
  `DispoTeamPanel.jsx` modus="tab" (`TeamListe`, `Gespraech`, `Blase`, `TextMitFormat`, `MeinStatus` ; slots `seiteKopf`/`seiteInhalt`/`seiteFuss`) ;
  `dispoteam/hooks.js` `useDispoPraesenz`, `useDispoGruppe` ; `dispoteam/logic.js` (`teamListe`, `faden`, `anzeigeName`, `em`, `ungelesenJeAbsender`, `dispoTeamOeffnen`) ;
  `nachrichtenRepository.js` ; groupes `chat/components/TeamGruppen.jsx` ; « Alle Mitarbeiter » `chat/components/AlleMitarbeiterKanal.jsx` ; `TeamPushHinweis.jsx`.
- « Team online » : `DispoTeamLeiste.jsx` (App.jsx:5719, se tait sur Team depuis K1).
- Anforderungen : `anforderungen/index.js` `anforderungenRepository` (stellen/lesen/erinnern/zurueckziehen → team_anforderung_*, 20261108203000) ;
  `anforderungen/dispoAnsicht.js` (vue pure) ; `components/DispoAnforderungen.jsx`.
- Aufgaben : `todo/hooks.js` `useMeineTodos` (cache ["koordination"], `todoSpeichern`) ; `todo/teamAufgabe.js` (`fuerAbteilungUebernehmen`, `teamAufgabeAusNachricht`, `TEAM_ABTEILUNGEN`) ;
  `todo/teamAufgabenAnsicht.js` ; `koordination/logic.js` (`statusInfo`, `istUeberfaellig`, `todosSortiert`, `massgeblicheFrist`).
- Données MA : `data.stammdaten.mitarbeiter` ({id,name,aktiv}) ; droits : `DISPO_ALLOW[drole]` (lecture seule).

### Pièges
- Porteur d'une Aufgabe = ADRESSE en minuscules (App.jsx `todos` : kontoId = emLow(email)), pas account.id.
- `istOffen` de koordination n'est pas exporté (copie gardée par un banc dans team-aufgaben).
- `.dt-tab-rahmen>.alle-kanal` (dispoTeam.js) : sélecteurs enfant direct — ne pas envelopper le contenu de TeamChat.
- `.zentrale` est une rangée flex (zentraleV2/modulPremium) : une barre ajoutée se pose À CÔTÉ sans `flex-wrap` + `flex:1 0 100%`.
- Garde ⑥ de chat/__tests__/ma-chat-sprache-ui : réduit à dispoteam/audio + DispoChatFaeden (3a54f2b741) ; tout autre garde « dispoteam inchangé » est à vérifier.
- `react-refresh/only-export-components` : une constante exportée hors d'un fichier de composant (cf. teamRail.js).
- Mode dev `?dev=dispo` : pas de session Supabase → les RPC échouent ; le panneau doit le DIRE (« gerade nicht lesbar »).
- Bancs : komm-team-ersetzt (règles de la bande), komm-team-groessen (15 tailles, lignes par onglet, chat au premier écran) — à refaire selon la maquette si elle diffère (la maquette gagne).
- vitest sur tout `src` : > 30 min (4875 fichiers) ; 12 rouges préexistants sur la prod (audit-schirm-rendu, charte4b.sweep-29-09, lauf4/kontrollen).

## KOMM-DESIGN — écran Team = maquette 10-Team/team-app (08.11, ~03:05Z)
État : écran Team transposé tel quel (src/modules/dispoteam/komm/ : KommTeam.jsx, kommMaquette.css généré par
scripts/maquette/team-app-css.mjs depuis team-app.html, kommRahmen.css = coque de 10-Team), monté par TeamChat (aucune ligne d'App.jsx).
Branché : Ganzes Team (gruppe:dispo), Dispo-Team dispomsgs (senden/gelesen/reagieren/antworten/aufgabeErledigt), Alle Mitarbeiter (team_alle_*),
Gruppen (team_gruppen, bestätigen ; « Neue Gruppe » dans « Neuer Chat »), Aufgaben, Anforderung ; Anträge / Mitteilungen / Postfach → leurs écrans (go).
Archiv Showroom lecture seule (attend le jeton App.jsx L6136 `showroom={props.showroom}`).
Captures : docs/AUTOPILOT/VT2609/LAUF-4/KOMM-DESIGN/team-cote-{1440,390}.png (maquette | app), team-fil-390.png, team-senden-1440.png.
Bancs : vitest ciblé 93 fichiers verts ; komm-aller-retour (6 cas) ; 4 bancs d'ancienne mise en page réécrits sur la nouvelle structure (signalés à A).
Reste : pastilles du rail (Mitteilungen, Postfach, Aufgaben, Anträge, Anforderung) ; Mitteilungen/Postfach dans le rail (aujourd'hui → écran) ;
panneau droit (info/recherche), menus ⋮, épinglé, vocal, pièce jointe en groupe ; scripts/v10/komm-team-groessen.mjs (attend 2 onglets sous la bande) à refaire.
Conversion brute (ordre de le propriétaire via A, 08.11) : scripts/maquette/team-app-jsx.mjs (DOM rendu → JSX) → komm/roh/TeamAppRoh.jsx ;
scripts/maquette/team-app-css.mjs (CSS embarqué → kommMaquette.css). Visible en dev : ?dev=dispo&komm=roh. Captures roh-cote-{1440,390}.png.
Archiv Showroom : jeton A L6136 posé (282deac1b2), banc komm-archiv-showroom.

## PASSATION KOMM-DESIGN → KOMM-DESIGN-2 (08.11, ~02:20Z) — reprendre ICI
Tête claude/komm-design (voir git log). Montage prod = KommTeam câblé (A : « TeamChat garde le montage câblé »).
Brute = komm/roh/TeamAppRoh.jsx (dev seulement : ?dev=dispo&komm=roh).
PORTE (A/le propriétaire) : `node scripts/maquette/team-porte.mjs /tmp/maq/maquettes/kommunikation <sortie>` → zone Team (iframe .k-team ↔ #komm-maquette),
écart < 1 % à 1440×900 ET à 390×844, image porte-<w>.png (maquette | app | différences en rouge). Base mesurée : 14,00 % / 16,11 % (seed absent).
Maquette : git archive origin/coord/uebergabe maquettes/kommunikation | tar -x -C /tmp/maq. Données de démo = le <script> de p/team-app.html
(PL personnes l.94, CONV fils l.152, M messages l.180+, N cloche l.258, ANTR l.484, AUFG l.693) ; gabarits renderRail/chatRow/msgHtml/renderComposer.
À FAIRE, dans l'ordre :
1. Seed dev SÉPARÉ `?dev=dispo&welt=komm` (la démo des autres écrans ne change pas), dans la couche de démo, JAMAIS chargé en prod (+ banc) :
   module src/lib/demo/teamApp.demodata.js, importé seulement sous `import.meta.env.DEV` (main.jsx/dev-harnisch) ; demoData() (src/lib/demoData.js,
   App.jsx ~1440-1456 le pose dans l'état React) doit l'appliquer → dispoprofiles (PL, dans l'ordre : la couleur = AVC/NAMEC[index de l'annuaire],
   initiales « M1 », « 10 », « DU »), dispomsgs (DM MA-3, MA-2…), demo:dispogruppe (M.team = Ganzes Team : épinglé MA-1 + PDF + réactions,
   MA-9, ma réponse 🙏, Termin MA-11 « Sicherheitsunterweisung 14 », Erinnerung MA-11 « Als erledigt markieren », MA-7 + BS-040).
   Fichiers PARTAGÉS (prévenir A avant) : chat/teamRechte.js (pas de démo pour team_alle_* ni team_eingaenge_*), chat/gruppen.js (démo team_gruppen :
   les groupes de la maquette Dispo, Einsatzleitung, Unterweisung Gleisbereich, Lager & Material archivé).
2. KommTeam : couleurs par index de l'annuaire, initiales, ligne « Archiviert », épinglé (pinbar), carte Termin (event), Erinnerung + « Als erledigt
   markieren », doc PDF, réactions, ref BS-040 (subl), chiffres du rail (Mitteilungen 10, Postfach 3, Aufgaben 1, Anträge 6, Anforderung 4 rouge).
   Jeton App.jsx demandé à A (L6139 : antraege, msgs, topics, glockeWer, lecture seule) — réponse en attente.
3. Retirer la bannière « Nur Mitglieder… » et la notification d'app : demande de A. Mais la maquette A ce .sys en tête du fil (DOM rendu) : elle est
   seulement hors de vue, défilée. Faire défiler le fil en bas comme la maquette ; garder .sys. Le toast « Neue Benachrichtigung » vient de la
   démo d'app (seedeDemoNotifications) : à couper sous welt=komm.
4. « Alle Schirme » (bande) = le lien .k-home de la maquette vers son index (artefact de navigation de la maquette) : à confirmer avec A.
BLOQUÉ chez A (question posée) : lignes Schwarzes Brett (anschlaege), Eingänge (team_eingaenge, NO-06), BS-014/BS-021 (Bau-Faden) avant D10 ?
« Dispo » et « Einsatzleitung » de la maquette = groupes team_gruppen (CH-06), PAS des Abteilungen : non bloqués.
Carte : coord/uebergabe cmp/INTERACTIONS.md, lignes KOMM-DESIGN (18). D1, D5, D9, D10, D11 : attendre le propriétaire.

## KOMM-DESIGN-2 — REPRISE sur la PALETTE TEAM (08.11, ~03:45Z)
Juge = coord/uebergabe maquettes/palette-team/img (dk-* 1400×875, ph-* 390×844), plus team-app.html.
Étape 1 posée : src/styles/team-tokens.js + src/styles/team.js (TEAM_CSS = team-komponenten.css tel quel, sans dégradés),
dans QUALITAET_CSS après MA_START_CSS ; racine Team = `.teamapp` (KommTeam + roh) ; kommMaquette.css retiré ;
kommRahmen.css réduit à la place de Team (Kopfleiste et barre latérale de l'app intactes).
Porte : scripts/maquette/team-palette-porte.mjs <palette-team> <sortie> (seuils 6 % bureau / 11 % téléphone).
SIGNALÉ à A : les 401 !important de la palette font rougir p0/p1/p2/p3/charte4b (plafond 105) — gardés, décision B.
Rouges hérités (déjà sur la tête avant la palette) : charte4b jeton, schrift-einheitlich, r3638, team-3css ①②③, gruppen-ui ⑦, v10 anywhere, wortlaut-444.
Suite : seed welt=komm, rubriques dans Team (Mitteilungen, Postfach, Anträge, Einstellungen, Profil), câblage INTERACTIONS.

## KOMM-DESIGN-2 — état (08.11, ~04:00Z) — RECYCLE, reprendre ICI
Posé : palette (TEAM_CSS + jetons) · racine .teamapp · monde dev `?dev=dispo&welt=komm` (src/lib/demo/kommWelt.js, DEV seulement,
banc kommWelt.test.js ; branché dans demoData(), dispoteam/gruppe.js, chat/gruppen.js, chat/teamRechte.js — fichiers PARTAGÉS, 1 ligne chacun) ·
couleurs Team = jetons (AVC/NAMEC/GRP dans kommAnsicht.js, index d'annuaire via verzeichnisSetzen) · initiales MA-n (« M3 », « 10 ») ·
collisions : src/styles/team-kollision.js (remise à zéro .teamapp :where(.field,.card,.row…), en dernier dans QUALITAET_CSS ; .badge/.c exclus après mesure)
+ kommRahmen.css (.av : piste de grille pleine).
Porte (horloge fixée jeu. 12.11.2026 10:00 Berlin) : node scripts/maquette/team-palette-porte.mjs <palette-team> <sortie> [--nur …]
Mesures : dk-chats 21,5 % · ph-chats 20,1 % · ph-chat-offen 25,1 % ; rubriques 14–56 % (panneaux pas encore dans Team) — KOMM-DESIGN/palette-porte-*.png, -resultats.json.
CE QUI FAIT L'ÉCART, dans l'ordre du gain :
1. Rubriques dans Team (aujourd'hui Mitteilungen/Postfach/Anträge → `go`, Einstellungen/Profil → konto) : panneaux settingsPanel / profilePanel /
   bellPanel / postPanel de team-app.html (l. ~2270–2300) ; Mitteilungen = notifications Dispo ; Postfach = DispoPosteingang ; Anträge = state:antraege.
2. Lignes D10 dans la liste : Schwarzes Brett (anschlaege, pin), Eingänge von Mitarbeitern (team_eingaenge, NO-06), fils de chantier BS-014 (DispoChatFaeden) ;
   ligne « Archiviert » (.arch) en tête + panneau archived (Archiv Showroom D9 A, groupes archivés) ; « Unterweisung Gleisbereich » et MA-2 sont plus bas dans l'image.
3. Pastilles du rail (10 · 3 · 1 · 6 · 4 rouge) ; préfixe « MA-1: » des lignes de groupe (team_gruppen_meine sans `wer`) ; non-lus des groupes (serveur : `offen` = confirmations).
4. Fil Ganzes Team : Termin, épinglé, PDF absents (pas de serveur) — question posée à A (a : seed + affichage ; b : écart accepté) ; sans réponse = (b).
5. Toast « Neue Benachrichtigung » de la démo d'app (seedeDemoNotifications, App.jsx L1481) à couper sous welt=komm (jeton A ou notifications/repository.js).
Rouges : seulement les hérités + les 5 bancs !important signalés à A (B tranche). ESLint vert sur les fichiers touchés.
ORDRES DE A REÇUS APRÈS LE RECYCLE (03:30–03:39Z), à exécuter par la suite, AVANT le reste :
0. !important — voie 1b (règle permanente : jamais relever un plafond ni déroger). Script scripts/maquette/team-sans-important.mjs :
   chaque déclaration `!important` sort de sa règle et est réémise SANS !important dans une règle jumelle, placée juste APRÈS, à spécificité
   renforcée mécaniquement (ex. `.teamapp.teamapp.teamapp <sél>` ou :is() doublé), ordre relatif des surcharges conservé ; src/styles/team.js
   régénéré par ce script. Vérifier : 0 !important ; p0/p1/p2/p3/charte4b verts SANS les toucher ; porte toujours sous la palette.
   Si l'écart monte : envoyer à A les vues fautives + images des différences, et attendre son avis sur CE point seulement.
   (Attention : team-kollision.js (0,1,0) et kommRahmen.css doivent rester sous les jumelles renforcées.)
4'. Termin + épinglé = option (a) : serveur existant, pas encore posé — CH-13 migration 20261108240000 (branche team-dispo-server-k5, d64fee68f4,
   droit schreiben.chat_anheften) ; AU-07 migration 20261108240400 umfragen_termine (0f68c278f4). Lire leurs RPC sur ces branches, brancher affichage
   ET actions sur leurs vrais noms ; seed welt=komm porte les champs ; migration absente = échec propre affiché, aucune écriture de remplacement.
   PDF dans un groupe Dispo = MANQUE SERVEUR (liste blanche dispo_gruppe_senden) : zone d'affichage prête, noté « manque serveur ». Porte mesurée avec ces zones.
Ordre de le propriétaire : plus d'arrêt sur décision — option recommandée ou la plus réversible, une ligne « DÉCIDÉ : … parce que … » dans le RENDU.
Interdits : relever une borne, DELETE, SQL, App.jsx sans jeton, fichiers d'une autre fenêtre, données d'exemple en prod.

## KOMM-DESIGN-3 — état (08.11, ~05:40Z)
Fait, dans l'ordre des ordres de A :
0. !important → voie 1b : scripts/maquette/team-sans-important.mjs régénère src/styles/team.js depuis team-komponenten.css ;
   401 déclarations → 164 règles jumelles (.teamapp ×11, K uniforme = ordre relatif conservé). 0 restante. p0/p1/p2/p3 verts sans y toucher.
   charte4b « jeton de texte » : la part Team (--muted:var(--tx-muted)) résolue en place par le script (le relais n'alimente que color) ;
   reste .spr-pegel (baustellenChat.js, lot ma-chat-plus — hérité). Porte inchangée après la passe (dk-chats 21,45 %).
1. Fusion origin/coord/hotfix-accueil 3b406fa50c : conflits = 2 artefacts docs/ → --ours puis liens.mjs + leser-anker-poser.mjs. Aucun conflit de source.
2. Rubriques DANS Team (komm/KommRubriken.jsx + kommRubriken.js) : Mitteilungen (useNotifications(glockeWer)), Postfach (useAbteilungPosteingang,
   groupé par Mitarbeiter), Anträge (state:antraege), Anforderungen (team_anforderungen_lesen, reqPanel ; détail/Neue → DispoAnforderungen),
   Einstellungen, Profil, « Archiviert ». Pastilles du rail réelles (cloche non lue, Posteingang non lu, teamAufgabenPastille, Anträge à décider,
   anforderungenPastille rouge). Lignes D10 : Schwarzes Brett (useAnschlaege), Eingänge von Mitarbeitern (team_eingaenge_lesen).
   App.jsx L6139 (jeton A, sur place, 22520 lignes) : glockeWer + antraege → TeamChat.
3. Épinglé + Termin : kommServer.js sur les RPC staging (dispo_chat_angeheftet_lesen, dispo_gruppe/nachricht_anheften,
   dispo_chat_termine_lesen, dispo_chat_termin_zusagen) ; pinbar, carte .event + « Zusagen », « Anheften/Lösen » au menu d'un message.
4. Pièce jointe en groupe : bouton visible, toast « Anhänge in Gruppen kommen bald. » (GRUPPE_ANHANG_SERVER=false), aucun envoi.
5. Build de prod : aucune donnée komm ni brute de maquette (TeamAppRoh sous import.meta.env.DEV à la compilation). Banc komm-rubriken.test.js.
DÉCIDÉ :
- Archiviert = « Archiv Showroom » seul : le serveur team_gruppen n'a pas d'archivage → « Lager & Material (archivé) » retiré du monde dev, parce que l'afficher archivé serait une fonction inventée.
- Préfixe « MA-1: » des lignes de groupe : manque serveur (team_gruppen_meine.letzte sans `wer`) ; la ligne le montre dès que `letzte.wer` existe.
- Erinnerung « Als erledigt markieren » dans Ganzes Team : dispo_gruppe_senden n'accepte pas `erinnerung` (240300, liste blanche) → message simple, parce que poser un faux type serait une écriture de remplacement.
- Message de groupe avec texte + Verweis = bulle simple + ligne « 🏠 BS-040 » (comme la maquette), Verweis sans texte = refcard.
- Un Antrag, un fil du Postfach, une Mitteilung, le Brett s'ouvrent sur leurs écrans de prod (go) : mêmes droits et gestes, parce que les recopier dans Team doublerait les portes.
- BS-014 (fil de chantier) pas encore dans la liste Team : wochenFaeden(week) n'est pas dans les props de Team — à faire (jeton L6139 suffit : passer `week`).
Porte (horloge 12.11.2026 10:00) : voir RENDU ; rouges restants surtout ph-chat-offen, dk-cockpit, BS-014, tailles de la conversation.
Outil 768/1024 clair/sombre : scripts/maquette/team-breiten.mjs <sortie>.

## KOMM-DESIGN-3 → KOMM-DESIGN-4 — RECYCLE (08.11, ~05:55Z), reprendre ICI
Porte (strict team-palette-porte.mjs | tolérant ecart.cjs --tolerance 3 de b937a3e4f9, ordre de A ; seuils sur le tolérant) :
dk-chats 15,72 | 12,76 · dk-mitteilungen 14,51 | 11,57 · dk-postfach 13,01 | 9,13 · dk-aufgaben 10,77 | 8,50 · dk-antraege 15,04 | 12,30 ·
dk-anforderungen 14,28 | 11,27 · dk-einstellungen 10,67 | 8,33 · dk-profil 13,11 | 11,06 · dk-cockpit 30,16 | 26,82 ·
ph-chats 19,88 | 18,21 · ph-chat-offen 31,12 | 28,13 · ph-mitteilungen 12,94 | 7,27 ok · ph-postfach 16,11 | 13,21 · ph-aufgaben 7,02 | 5,95 ok ·
ph-antraege 22,72 | 20,36 · ph-anforderungen 18,82 | 16,15. Images : KOMM-DESIGN/palette-porte-3-*.png, breiten-768-1024.png.
Mesure tolérante : découper l'image porte (maquette | app | diff, tiers) puis ecart.cjs <ref> <app> <diff> <seuil> 24 --tolerance 3.
À FAIRE, dans l'ordre du gain :
1. La cloche du monde dev compte 72 (rail + Kopfleiste) : state:notifv2 du harnais n'est pas kw.mitteilungen (seedeDemoNotifications passe
   par demoSeed patché, mais une autre source remplit la clé) — trouver qui sSet KV_NOTIF_V2_KEY sous ?dev=dispo. Toast « Neue Benachrichtigung » :
   App.jsx ~L1481 (seedeDemoNotifications) → jeton A, ou couper l'arrivée sous welt=komm dans notifications/.
2. ph-chat-offen / ph-chats : la vue téléphone (mobnav de la maquette absent : Chats · Postfach · Mitteilungen · Profil en bas ; data-view thread).
3. Ligne BS-014 Nordring (fil de chantier) : passer `week` par L6139 (jeton déjà à moi) → wochenFaeden(week) dans chatZeilen.
4. Tailles de la conversation (bulles, en-tête) ; dk-cockpit = Team monté dans la coque (hauteur, Kopfleiste).
5. Sombre : le thème de l'app est un interrupteur, pas prefers-color-scheme → team-breiten.mjs doit l'activer (chercher la clé du thème).

## KOMM-DESIGN-4 — état (08.11)
Mesure : bandes 120 px recalées + --tolerance 3 (ecart-bandes.cjs de claude/ma-design, la règle 2b d'ecart.cjs b937a3e4f9) sur
les captures de la porte (team-palette-porte.mjs) ; strict = la porte elle-même. Chiffres : voir RENDU (tableau plus bas).
Fait :
1. Porte : les dk-*.jpg sont des écrans 1440 px CSS réduits à 1400 → l'app est rendue à 1440 et réduite de même (DPR 1400/1440),
   comme les ph-* (390 CSS, DPR 600/390). ph-chat-offen ouvre « Alle Mitarbeiter » (le fil de l'image), plus « Ganzes Team ».
2. box-sizing : la remise à zéro team-kollision.js (`all:revert`) remettait .bub/.card/.chip/.row… en content-box ; la palette
   est en border-box (`.teamapp *`) → redit dans la même règle. Bulles à 88 % justes au téléphone.
3. Cloche du monde komm : 72 → 10 (= dk-mitteilungen). Les 61 en trop = avis posés au démarrage par les sentinelles du plan de
   démo (Fahrgemeinschaft, dok-ablauf, Unterkunft prüfen…) ; sous welt=komm (DEV) la cloche ne garde que les avis `komm-*`
   (notifications/repository.js, kv.list et demo.list). Le toast « Neue Benachrichtigung » part avec (plus d'arrivée).
4. BS-014 / fils de chantier : `week` et `ziel` (oeffneZiel) passés par L6139 (sur place, 22520 lignes) → TeamChat → KommTeam ;
   wochenFaeden(week) non archivés, dernier message (cache chatQK), non-lus useSchichtUnread ; clic = le fil sur l'écran de prod
   (Nachrichten, konvId). Monde komm : le fil de l'image (kommWelt.baustellen, DEV seulement).
5. « 1 ungelesene Nachricht » (.unreadbar de la palette) avant la première bulle d'autrui non lue (Alle : `gelesen` serveur).
6. Anträge : en-tête de la palette tiré des droits réels (antragRegeln ← kannBearbeiten / antragEntscheider) : « Du entscheidest: … »
   + qui décide chaque type. dk 15,2 → 7,7 ; ph 14,6 → 8,2.
7. Profil : avatar rond 200 px (la règle globale `.pf-foto>span:first-child` (0,2,1) l'aplatissait → div) ; sélecteur de profil
   avec chevron (ouvre Konto, où se change le profil) ; « Aushänge … » lu dans la matrice (schreiben.anschlaege).
8. Sombre : interrupteur « Hell / Dunkel » cliqué par team-breiten.mjs (390 et 1440 sombre, 768/1024 clair et sombre).
   Les 4 variables de texte de la palette sur --tm-* fixes (--ink, --icon, --faint, --line) basculent sous [data-theme=dark]
   (kommRahmen.css) ; src/styles/team-sombre.js dérive de TEAM_CSS une jumelle [data-theme=dark] {color:var(--tinte)} pour
   chaque texte --tm-nacht/--grund (18 règles), et garde navy le texte des fonds clairs fixes (pastille active, filtres pressés, bandeau).
Bancs : komm-design-4.test.js (4), komm-rubriken, komm-archiv-showroom, komm-team-ersetzt verts ; notifications 616 verts ; ESLint vert.
DÉCIDÉ :
- Porte rendue à 1440 CSS pour les dk (et ph-chat-offen sur Alle), seuils inchangés, parce que les images de la palette sont des
  écrans 1440 réduits — rendre l'app à 1400 CSS comparait deux mises en page différentes ; c'est la capture qui suit l'image, pas une borne.
- Pas de mobnav : les ph-* de la palette gardent la barre de rubriques en haut (déjà là) ; rien en bas dans ph-chats.
- Cloche du monde komm limitée aux avis komm-* (DEV seulement), parce que les sentinelles du plan de démo ne sont pas dans les images.
- Fils de chantier ouverts sur l'écran de prod (comme Antrag/Postfach/Brett), parce que le fil a ses droits et ses gestes là-bas.
- Profil : seule la phrase « Aushänge » est tirée de la matrice ; « An ALLE / Anheften / Aufgaben zuweisen » laissées, parce que je
  ne trouve pas leur clé de droit côté client (ne rien écrire à la main).
- dk-cockpit non touché : l'écart est la coque (barre latérale, Kopfleiste avec titre), hors palette (INTEGRATION.md).
MANQUE SERVEUR (écart restant, pas d'écriture de remplacement) :
- ph-chat-offen (Alle Mitarbeiter) : team_alle_lesen ne porte ni rôle (« Geschäftsführung », « Sakra »), ni réactions
  (team_reaktionen ne couvre que chat:konv), ni Erinnerung/Dringend → la palette est plus haute et défilée autrement.
- Profil « Info » : pas de statut Dispo côté serveur (chat/status.js = statut MA d'un fil de chantier).
- Groupes : préfixe « MA-4: » et pastille rouge (team_gruppen_meine sans `wer`, `offen` = confirmations).
RENDU KOMM-DESIGN-4 — bandes+tol3 | strict (seuils sur bandes : dk < 6, ph < 11), avant (KOMM-DESIGN-3) → maintenant :
dk-chats 7,83 → 5,56 ok | 10,53 · dk-postfach 8,20 → 5,83 ok | 10,86 · dk-einstellungen 7,10 → 5,39 ok | 7,35 · dk-aufgaben 5,68 → 5,45 ok | 8,39 ·
dk-mitteilungen 7,75 → 6,26 | 10,10 · dk-anforderungen 8,59 → 7,51 | 9,82 · dk-antraege 18,59 → 7,72 | 13,13 · dk-profil 9,54 → 8,69 | 10,35 ·
dk-cockpit 18,87 → 15,98 | 28,04 (coque) · ph-chats 5,98 → 5,92 ok | 19,84 · ph-chat-offen 21,86 → 23,53 (fil Alle, manque serveur) | 30,34 ·
ph-mitteilungen 6,60 → 6,55 ok · ph-postfach 8,10 → 8,02 ok · ph-aufgaben 4,11 → 4,07 ok · ph-antraege 14,68 → 8,15 ok · ph-anforderungen 7,67 → 7,58 ok.
Images app | palette : KOMM-DESIGN/palette-porte-4-*.png ; sombre : sombre-4-390-chats.png, sombre-4-1440-chats.png ; breite-4-*.png ; -resultats.json.
Reste pour la suite : dk-mitteilungen / anforderungen / profil (tailles, couleurs d'avatar = jetons de la maison), contraste des puces non pressées en sombre.

## KOMM-DESIGN-4 — suite (ordre de A 05:36Z : dk-mitteilungen / anforderungen / antraege / profil sous 6 %, manques serveur)
Fait :
- Anforderungen : couleur d'icône par TYPE (plus rouge si en retard), pastille d'échéance crit / hot / warm / grise d'après
  faelligkeit.gruppe (palette .dp.*), 2e ligne = l'unique destinataire sinon le libellé du type, pas de « + » en tête (palette) ;
  seed dev aligné sur les 12 demandes de l'image (destinataires). dk 7,51 → 5,75 ok ; ph 7,58 → 4,94.
- Couleurs d'avatar : l'annuaire (verzeichnisSetzen) = profils Dispo PUIS Mitarbeiter (prop `mitarbeiter`), comme la palette
  (MA-13… après MA-25) ; avant, un Mitarbeiter prenait une couleur de hachage. Monde komm : MA-20, MA-13…MA-19.
- Anträge : jour ET heure (« Gestern 18:40 », « Di. 17:20 ») ; noms courts dans la ligne des règles (« Urlaub », « Krankmeldung »,
  « Sonstiges »).
- Banc dispoteam-modern-browser ① rouge après l'annuaire (dépendance `mitarbeiter` = [] neuf à chaque rendu) → clé de noms → vert.
DÉCIDÉ :
- Mitteilungen : « Verweis: Verweis: » gardé — la palette l'affiche ainsi (seule référence) ; ma correction de doublon retirée.
- Pied « Vorschau: Neue Nachricht empfangen » non ajouté : le service worker (public/sw.js) montre le vrai titre et le vrai texte,
  la phrase serait fausse.
- [ANNULÉ 08.11 « tout corriger » → couleurs de la palette, jetons C.teamAv* en question chez A] Jetons d'avatar de la palette gardés (AVC, « couleurs vives → statuts sourds, voulu » INTEGRATION.md) : le grand avatar de
  dk-profil pèse 2,21 points à lui seul ((85,146,203) image / (104,135,171) jeton, 32 sur le bleu).
- Règles des Anträge : les vrais droits du dev nomment plus de profils que l'image → 2 lignes de plus ; pas réécrites.
RESTE (expliqué) : chaque vue dk porte ≈ 2,8–3,3 points dans le fil « Ganzes Team » de droite : la carte Erinnerung
(« Freitag », « Als erledigt markieren ») que dispo_gruppe_senden refuse (décision 06.11) — d'où dk-mitteilungen / antraege / profil
au-dessus de 6 % alors que dk-chats passe.
MANQUES SERVEUR (pour B.k7), l'UI reste inerte, rien de faux :
1. Alle Mitarbeiter · rôle de l'auteur (« Geschäftsführung », « Sakra ») : team_alle_lesen (20261108202200) ne rend que wer/seite ;
   manque `rolle` = libellé du drole pour un profil Dispo, `funktion` du Mitarbeiter pour la Baustelle.
2. Alle Mitarbeiter · réactions : team_reaktion_setzen / team_reaktionen_lesen / team_reaktion_nachricht_da (20261108203100) n'acceptent
   que les clés chat:konv:% ; manque l'accès aux messages de team_alle_nachrichten (clé dédiée ou table team_alle_reaktionen + 2 RPC).
3. Alle Mitarbeiter · Erinnerung (Frist, « Als erledigt markieren ») et Dringend : team_alle_nachrichten n'a que `text` ; manque
   colonnes art / dringend / frist, team_alle_senden(p_id, p_text) → contenu jsonb, et un geste « erledigt » (RPC + lecture de l'état).
4. Alle Mitarbeiter · coches de lecture des miens : team_alle_lesen.gelesen est vrai pour mes messages ; manque le nombre de lecteurs
   (team_alle_gelesen compté par message).
5. Ganzes Team · Erinnerung / Frage / Aufgabe : dispo_gruppe_senden (20261108240300) n'accepte que nachricht / audio / empfehlung /
   verweis (décision 06.11) — c'est l'écart des fils dk-*.
6. Groupes · ligne de liste : team_gruppen_meine.letzte sans `wer` (préfixe « MA-4: ») ; `offen` = confirmations, pas non-lus.
7. Profil · « Info » (Verfügbar, Auf der Baustelle…) : pas de statut choisi pour un profil Dispo (dispopraesenz = en ligne / vu à ;
   chat/status.js = statut d'un MA dans un fil de chantier).
Chiffres (bandes+tol3 | strict) après cette suite : dk-anforderungen 5,75 ok | 9,16 · dk-mitteilungen 6,26 | 10,10 · dk-antraege 7,64 | 13,12 ·
dk-profil 8,69 | 10,35 · ph-anforderungen 4,94 | 19,73 · ph-antraege 7,33 | 24,62 ; autres vues inchangées (palette-porte-4-resultats.json).
Contrôle sans seuil (ordre de A 05:59Z), dans la coque Dispo (barre latérale) — KOMM-DESIGN/coque-4-*.png :
- Onglets Kommunikation : Team · WhatsApp · Bestätigungen · Durchführung · Anträge · Abwesenheiten — plus d'onglet Showroom ni
  Mitteilungen (Team les remplace ; Anträge garde sa carte, ordre de le propriétaire). Le sous-sélecteur « Chats | Mitteilungen »
  (ZentraleBand) est masqué sur Team et réapparaît sur l'écran Mitteilungen ouvert par Brett/Postfach/fil de chantier (retour).
- 1024 / 1100 / 1150 : liste + fil côte à côte, rail des rubriques coupé à droite (défile), pas de défilement horizontal.
- 320 × 640 : tout tient sans défilement horizontal (Team déborde de 4 px de chaque côté, masqué) ; fil ouvert serré
  (≈ 120 px utiles entre coque, rubriques, en-tête, épinglé, saisie et barre du bas) — à l'œil de le propriétaire.
- Toast « Aus dem Wochenplan abgeleitet… » : démo de l'app, pas Team.
Étroit (DÉCIDÉ de A 06:03Z) — sous 400 px, fil ouvert (kommRahmen.css, @media (max-width:399px), .app[data-view="thread"]) :
rail masqué ; épinglé sur une ligne coupée ; en-tête sur une ligne (nom seul, avatar 36 px) ; + la bande d'onglets Kommunikation
(coque, 86 px) retirée tant que le fil est ouvert — sans elle on plafonnait à ≈ 246 px. useResthoehe remesure à chaque changement
de vue (la hauteur est posée en ligne). Retour par la flèche : bande, rail et hauteur reviennent (vérifié 320/360/390).
Messages utiles : 320×640 et 360×640 : 172 → 326 px ; 390×844 : 376 → 530 px. Captures etroit-4-*.png.
Effet sur la porte : ph-chat-offen (390, la palette garde le rail) bandes 23,53 → 22,04, strict 30,34 → 36,41 ; ph-chats inchangé.
Seuil étroit passé à 389 px (demande de l'utilisateur, après le RENDU e44c5d1104) : 320/360 inchangés (326 px de messages) ; 390 garde
le rail comme l'image ph-chat-offen (376 px de messages) ; ph-chat-offen revient à 23,53 | 30,33.

## KOMM-DESIGN-4 → KOMM-DESIGN-5 — RECYCLE (08.11, ~05:52Z), reprendre ICI
Tête b696dcdf02 + cette passation. RENDU b696dcdf02 (seuil 389) chez C (bus yos8) : attendre le verdict relayé par A.
Ordre de A en cours (05:51Z) : continuer les écarts KOMM qui ne touchent pas le serveur, sans toucher la règle 389 ; rendre chaque tête.
Restent au-dessus du seuil (bandes+tol3) : dk-mitteilungen 6,26 · dk-antraege 7,64 · dk-profil 8,69 — écarts autrefois acceptés — ANNULÉS (consigne « tout corriger », 08.11) : à corriger, voir la liste RESTE ci-dessous
(Erinnerung du fil Ganzes Team refusée par le serveur ≈ 3 pts par vue dk, jeton AVC[0] 2,21 pts sur dk-profil, vrais droits du dev
dans les Anträge). ph-* : tous sous 11 % sauf ph-chat-offen (manques serveur a–g confiés à B.k7). dk-cockpit : coque, hors porte.
Pistes non serveur encore ouvertes :
- dk-mitteilungen : côté liste ≈ 3,4 pts — couleurs d'avatar (jetons), pied plus court que la palette (pas de ligne « Vorschau »,
  DÉCIDÉ validé) ; regarder les bandes 240 et 720 (outil zonen.cjs ci-dessous).
- Sombre : contraste des puces non pressées et des icônes de rail non actives (lisibles mais pâles) — à l'œil de le propriétaire.
Outils (scratch, à recréer) : porte = scripts/maquette/team-palette-porte.mjs <palette-team> <sortie> [--nur …] (palette :
`git archive origin/coord/uebergabe maquettes/palette-team`) ; mesure = ecart-bandes.cjs de origin/claude/ma-design (copie hors dépôt,
ne jamais fusionner ma-design*) sur les tiers ref|app découpés de l'image porte, args `<ref> <app> <diff> <seuil> 120 60 24 --tolerance 3` ;
sombre/largeurs = scripts/maquette/team-breiten.mjs <sortie>.
Jetons App.jsx : L6139 utilisée (week, ziel), sur place, 22520 lignes ; L6136 non utilisée.

## KOMM-DESIGN-5 — 08.11 (reprise de la passation ci-dessus)
Fait (aucun serveur touché, règle 389 intacte, App.jsx 22520) :
- Mitteilungen : l'emoji de tête 🎤 / 📊 d'un aperçu devient l'icône de la palette (pvIcon : mic / poll), texte réel gardé ;
  une Umfrage compte dans « Aufgaben ». Banc komm-rubriken rouge → vert. ph-mitteilungen 6,55 → 6,46 ; dk 6,26 inchangé.
- Bandes 240 et 720 de dk-mitteilungen : le recalage (dy −60…−128) suit le fil « Ganzes Team » de droite, collé en bas et plus
  court de ≈ 95 px sans la carte Erinnerung (ex-écart accepté, ANNULÉ : Erinnerung des groupes → B.k7-s, MANQUE 5) ; la liste de gauche, juste à dy 0, paie ce décalage
  (≈ 1,9 pt). Couleurs d'avatar : jetons DÉCIDÉS. Rien d'autre de non serveur à prendre côté liste.
- Sombre (kommRahmen.css, bloc KOMM-DESIGN-4 complété ; le clair ne bouge pas) : puces non pressées, icônes du rail non
  actives, boutons des en-têtes (✓✓, recherche, ⋮) en --tx-muted / --icon (avant (38,50,69) sur (20,25,34)) ; piste de
  l'interrupteur --linie-stark ; épinglé sur --flaeche teintée d'or (avant crème fixe, texte pâle) et nom en --ink ;
  compteur gris du rail en --tinte.
Mesures en clair (bandes+tol3), toutes inchangées sauf ph-mitteilungen : dk chats 5,56 · mitteilungen 6,26 · postfach 5,83 ·
aufgaben 5,45 · antraege 7,64 · anforderungen 5,75 · einstellungen 5,39 · profil 8,69 ; ph chats 5,92 · chat-offen 23,53 ·
mitteilungen 6,46 · postfach 8,01 · aufgaben 4,07 · antraege 7,33 · anforderungen 4,94.
KOMM-DESIGN-5 · verdict C.rel-dt qnxr sur b696dcdf02 (règle 389 ACCEPTÉE, fil REJETÉ) — défauts de fonctionnement corrigés :
- MJ-K1 : la marge de #komm-maquette suit le padding MESURÉ de .content (useResthoehe), plus rien de rogné (avant −4 / −12 px).
- MJ-K2 : le josan-knopf recouvrait ➤ (768 → 1440, paysage) ; la rangée d'envoi lui laisse sa largeur (josanPlatzSetzen, comme MJ-T3),
  recalculée au défilement, au redimensionnement et à chaque fil.
- MJ-K3 : paysage bas — le plancher de 420 px tient sous la barre collante, la page se cale sur le fil ouvert, le rail se retire
  quand un fil est ouvert (hauteur ≤ 520, largeur ≤ 1000). La règle 389 n'est pas touchée.
Banc de vrais taps scripts/maquette/team-taps.mjs (13 tailles, josan-knopf présent) : avant 19 défauts → 0 ; mutants k1 / k2 / k3 → rouge.
KOMM-DESIGN-5 · ph-chat-offen (ordre de A, verdict a4nd) :
- Défilement de la palette (renderMsgs) : à l'ouverture, la barre « ungelesen » en haut (bornée par la fin), sinon la fin.
- Ouvrir un fil lit ses Mitteilungen (daten.chat ; mitteilungenDesFadens, banc komm-rubriken) : cloche 10 → 9 comme l'image.
- Seed komm : 19 Dispo ; Mitteilungen 08:40 / 08:30 lues (dk-mitteilungen) ; + MA-4 · Einsatzleitung (erwähnt) et MA-13 · Alle
  Mitarbeiter (lié au fil) sous le pli — la cloche reste à 10.
Mesures brutes (bandes+tol3) : ph-chat-offen 23,53 → 23,39 · ph-mitteilungen 6,46 → 6,31 · ph-chats 5,92 · dk-mitteilungen 6,26 · dk-chats 5,58.
RESTE ph-chat-offen, pas à moi :
- Aufgaben « 1 » (rail) et la liste ph-aufgaben : le store koordination/todo (uebersicht) n'a pas de branche monde komm → propriétaire
  du store (seed : « Einsatzplan KW 46 prüfen und freigeben », für mich, von MA-1, Frist Freitag, zugewiesen ; + 1 vergeben).
- Serveur (B.k7-s) : MANQUES 1–4 ci-dessus (rôle, réactions, Erinnerung/Dringend, coches) + 6 (non-lus et auteur des groupes :
  Dispo « 4 », Einsatzleitung « 1 », préfixe « MA-1: », Chats 5 → 4).

KOMM-DESIGN-5 · « tout corriger » (CONSIGNE-TOUT-CORRIGER.md) — plus aucun écart accepté dans cette page. RESTE, avec propriétaire :
- Avatars / couleurs de nom = 12 couleurs de la palette : KOMM-5, en attente de A (hex dans C, tokens.js — fichier de la maison).
- Aufgaben « 1 » + liste ph-aufgaben : propriétaire du store todo/koordination (seed monde komm).
- Droits du dev dans le monde démo (Anträge comme l'image) : KOMM-5 après la coque (seed des droits du monde komm).
- Serveur : MANQUES 1–7 → B.k7-s (numéros de migration par A) ; câblage client par KOMM-5 dès que les RPC existent.
- dk-cockpit 16,00 % : coque Dispo (Kopfleiste une rangée, ordre du menu) — question posée à A (qui la prend).

## KOMM-DESIGN-5 → KOMM-DESIGN-6 — RECYCLE (08.11, ~06:55Z), reprendre ICI
Tête : celle de ce commit (après 7a2bc4beb4). Têtes rendues à A : 29db38c7c0 (icônes mic/poll, contraste sombre), 46df8bf8a8 (MJ-K1/K2/K3
+ banc team-taps), 8ea5c833ec (ph-chat-offen : défilement, Mitteilungen du fil lues, seed 19 Dispo / cloche).
EN ATTENTE DE A (deux questions posées, réponses à lire dans les notifications) :
 1. Avatars : poser les 12 couleurs AVC / NAMEC de la palette (#5B8FC7 #ff8f6b #A8822F #a791f6 #D9AE54 #02a698 #fd6c96 #5f9ea0 #B7832F
    #7b8cde #00a5f4 #9A7BB0 ; noms #2C5F9E #d35400 #A8822F #8e44ad #c8901c #029d8f #e91e63 #3E6680 #b5651d #4E5D94 #0288d1 #a854b5)
    en C.teamAv* (tokens.js, maison) + --tm-av-* (team-tokens.js), puis AVC/NAMEC de kommAnsicht.js → var(--tm-av-i). Qui pose C ?
 2. dk-cockpit 16,00 % brut = la COQUE : Kopfleiste en UNE rangée (onglets Kommunikation à gauche, « ☰ Alle Schirme », cloche, sortie)
    et l'ordre du menu Dispo (Disposition, LN, Unterkunft, Fahrgemeinschaften, Kommunikation, Kraftstoff, Personal, Projekte, Assistenz,
    Koordination, Controlling, Material, Fuhrpark ; pied « Abmelden » seul). Proposé : Kopfleiste sur Kommunikation seule (L6136 +
    kommRahmen.css), ordre du menu à son propriétaire.
ENSUITE (à moi) : Anträge comme l'image dk/ph-antraege — « Angemeldet als Geschäftsführung » (l'app : Administrator, drole du
harnais ?dev=dispo = master) et la ligne des règles de la palette (« Urlaub, Mitarbeitergespräch und Sonstiges: Geschäftsführung oder
Administrator · Krankmeldung: Einsatzleitung oder Geschäftsführung · Schicht-Tausch: Einsatzleitung, nachdem der Kollege zugesagt hat ·
Vorschuss: Lohnbuchhaltung, Geschäftsführung oder Administrator. Der Teamleiter entscheidet keine Anträge. ») : droits du monde komm
= seed de la matrice (lib/rechteSpeicher.js, antraege/logic.js : fichiers d'autres lots → demander le jeton/propriétaire à A) + la
génération de la phrase (kommRubriken.js antragRegeln, à moi : « nachdem der Kollege zugesagt hat », « Der … entscheidet keine Anträge »).
Puis dk-mitteilungen / dk-profil sous 6 % (avatars + serveur), ph-chats (bandeau push plus haut que l'image ≈ 45 px : texte sur 3 lignes
serrées dans la palette).
Outils (scratch, à recréer) : palette = `git archive origin/coord/uebergabe maquettes/palette-team | tar -x` ; ecart-bandes.cjs de
origin/claude/ma-design (copie hors dépôt, require pngjs absolu) sur ref|app découpés du triptyque porte, `6|11 120 60 24 --tolerance 3` ;
banc de taps : node scripts/maquette/team-taps.mjs (MUTANT=k1|k2|k3 doit rougir) ; sombre : scripts/maquette/team-breiten.mjs.
Mesures brutes à cette tête : dk chats 5,58 · mitteilungen 6,26 · postfach 5,83 · aufgaben 5,45 · antraege 7,66 · anforderungen 5,75 ·
einstellungen 5,39 · profil 8,69 · cockpit 16,00 ; ph chats 5,92 · chat-offen 23,39 · mitteilungen 6,31 · postfach 8,01 · aufgaben 4,07 ·
antraege 7,33 · anforderungen 4,94. App.jsx 22520 lignes ; L6139 utilisé, L6136 libre.
DÉCISIONS DE A reçues après le RECYCLE (06:34Z, verdicts sur 29db38c7c0 : C.aud-droits vs2v ACCEPTÉ ; C.rel-k4 tadm 11/16 vues passent) —
elles REMPLACENT les questions 1 et 2 ci-dessus :
- À KOMM, commun aux 9 vues dk : défilement du fil « Ganzes Team » calé comme la palette ; avatars aux couleurs de la palette
  (M1 orange, M5 teal, 17 violet ; plus de brun ni de prune ; grand avatar bleu dans dk-profil) ; compteurs du rail : Chats 5,
  cloche 11, « 19 Dispo ».
- dk-antraege / dk-profil : en DEV (monde démo) seulement, le rôle du dev = « Geschäftsführung » (pas Administrator), texte des droits
  de l'image.
- Carte Erinnerung : serveur (manque e, B.k7-s) — câbler dès que la RPC existe.
- TOLÉRÉ par A : date du Termin « Do., 14. Nov. » (le 14.11.2026 est un samedi, l'image se trompe) — ne rien changer.
- TOLÉRÉ par A : dk-cockpit, coque Dispo (ordre du menu, Lohn & Gehalt, onglet Anträge, compteurs réels = vraie navigation par droits).
  Corriger seulement le panneau Team, et la barre de titre « Team » si elle a des icônes en trop par rapport à l'image.
- Mineur C.rel-cets : `.dta-block,.dta-start{display:block}` (dispoteam/audio), définition neutre pour le banc klassen → choisir :
  un vrai style, ou retirer les classes de AudioAufnahme.jsx.

## KOMM-DESIGN-6 (08.11, depuis 1f07745bac)
- Avatars : C.teamAv0–11 / C.teamName0–11 (tokens.js, hex de la palette) → --tm-av-* / --tm-name-* (team-tokens.js) ; AVC / NAMEC de
  kommAnsicht.js = var(--tm-av-i) / var(--tm-name-i). Avant (KOMM-5) → après : dk-profil 8,69 → 6,84 ; ph-antraege 7,33 → 5,78 ;
  ph-mitteilungen 6,31 → 4,34 ; ph-chat-offen 23,39 → 9,87.
- Kopfleiste UNE rangée sur Kommunikation seul (kommRahmen.css, :has(#komm-maquette.teamapp), ≥ 761 px de large ET ≥ 600 px de haut ;
  couché < 600 px : le bouton Josan couvrait l'envoi, team-taps rouge → exclu) : mainbar hors flux, sans fond, à droite de la bande
  bleu nuit ; restent recherche (pastille, à gauche de la cloche), cloche, sortie ; titre, Tutorial, Dispo-Team, Hell/Dunkel, Passwort
  masqués SUR CET ÉCRAN seulement. dk-cockpit 16,00 → 5,77. Écart à proposer à A : la pastille « ☰ Alle Schirme » de l'image (texte)
  = bouton de recherche de la coque (App.jsx / mainbar, hors de mes jetons) : icône seule.
- Bancs : team-taps VERT (MUTANT k1/k2/k3 rouges) ; vitest dispoteam 266 verts.
- (2e tête) Monde komm, fragments DANS MON MODULE (kommWelt.js), rien écrit dans les magasins des autres lots :
  · rôle du dev = « Geschäftsführung » (ICH_ROLLE chefin) — TeamChat le passe à KommTeam en monde komm seul ;
  · Aufgaben : `kommTodos` remplace EN MÉMOIRE la liste lue par Team (useMeineTodos) par celle des images (4 tâches, porte todoFehler
    verte), un geste reste en mémoire. PAS de seed dans state:koordination : le magasin du dev est partagé avec le monde normal ;
  · Anträge : la matrice des règles du monde komm (antragRechte) injectée dans AntraegePanel ; ailleurs, les droits réels.
  Contre-test (kommWelt.test ⑥) : prod et dev normal → kommWelt() null, kommTodos rend la liste du module telle quelle.
- aufgPanel de la palette (AufgabenPanel, KommRubriken.jsx) remplace TeamAufgaben dans Team : teamAufgabenAnsicht + fuerAbteilungUebernehmen
  + todoSpeichern (lot todo, lus, pas modifiés) ; banc team-aufgaben.test (ligne posée par KOMM, 4c1e987be5) mis à jour.
- antragRegeln : ordre des profils (métier → direction), « Schicht-Tausch: …, nachdem der Kollege zugesagt hat », « Der Teamleiter
  entscheidet keine Anträge. » quand il ne décide rien. Profil : « · „📢 An ALLE“, Anheften … nur … » tiré des droits réels
  (ROLE_TOPICS, schreiben.chat_anheften, todosall). Groupes : couleurs de cav (--tm-name-9, --tm-name-0) par rang stable.
- Mesures (bandes 120, tol 3) : dk anforderungen 5,63 · antraege 7,46 · aufgaben 4,34 · chats 5,12 · cockpit 5,51 · einstellungen 5,33 ·
  mitteilungen 6,23 · postfach 5,74 · profil 6,88 ; ph anforderungen 4,22 · antraege 5,39 · aufgaben 2,40 · chat-offen 9,78 · chats 4,59 ·
  mitteilungen 4,33 · postfach 8,06.
- Bancs : vitest demo+dispoteam+todo+antraege+chat 1598 verts, 1 rouge PRÉEXISTANT (chat/ma-chat-termin-ui ⑤ : git diff contre
  d853e899c1, rouge pour des fichiers KOMM antérieurs) ; team-taps VERT.
- Colonnes (bandes, tol 3, coupe x=470) : la colonne de gauche est à 2,3–3,3 % ; le FIL « Ganzes Team » de droite pèse 5,86 % de sa zone
  dans les 9 vues dk et fait seul basculer antraege 7,46 / profil 6,88 / mitteilungen 6,23. Cause : le PDF du 1er message (MANQUE PDF
  groupe) et la carte Erinnerung (MANQUE 5) manquent ; la maquette cale le fil EN BAS (renderMsgs : box.scrollTop=box.scrollHeight),
  l'image coupe MA-7 de ≈ 70 px (artefact de capture). Défilement NON truqué. Images : KOMM-DESIGN/komm6-*.png.
- Propositions à A (tolérer ?) : Alle Schirme (texte, coque) ; Frist « Morgen » (porte figée jeudi 12.11 : vendredi = demain) ;
  Anträge « Du entscheidest » sans Schicht-Tausch (l'image se contredit : sa ligne des règles ne donne le Tausch qu'à l'Einsatzleitung) ;
  Profil « Aufgaben zuweisen » = todosall réel (+ Einsatzleitung, QM). MANQUE serveur NOUVEAU : statut « Info » du Profil (Verfügbar,
  Auf der Baustelle, In Besprechung, Pause, Nicht stören, texte libre ; « Dein Team sieht diese Info neben deinem Namen ») → B.k7-s.

## Écarts tolérés (A)
- Date du Termin « Do., 14. Nov. » (l'image se trompe : le 14.11.2026 est un samedi) — A, 08.11.
- dk-cockpit, coque Dispo : ordre du menu latéral, « Profil wechseln », rubriques par rôle, onglet Anträge, compteurs réels — A, 08.11.
- « ☰ Alle Schirme » : la pastille dorée de la Kopfleiste est le bouton de recherche de la coque, icône seule, sans ce texte
  (il le décrirait mal) ; mainbar d'App.jsx non touchée — A, 08.11 (sur c4c8920ee0).
  Image : KOMM-DESIGN/komm6-kopf-alle-schirme.png.
- Frist « Morgen » au lieu de « Freitag » (Aufgaben, Erinnerung) : la porte fige l'horloge au jeudi 12.11, vendredi = demain ;
  fristTag dit vrai — A, 08.11 (sur 8d154cefcc). Image : KOMM-DESIGN/komm6-aufgaben-frist.png.
- Anträge « Du entscheidest » sans Schicht-Tausch : l'image se contredit (sa ligne des règles ne donne le Tausch qu'à l'Einsatzleitung) ;
  la phrase suit la matrice — A, 08.11. Image : KOMM-DESIGN/komm6-antraege-regeln.png.
- Profil « Aufgaben zuweisen nur … » = le droit todosall réel (+ Einsatzleitung, Qualitätsmanagement) — A, 08.11.
  Image : KOMM-DESIGN/komm6-profil-rechte-info.png.

## KOMM-DESIGN-6 · câblage client de l'API B.k7-s (team-dispo-server-k7.md, tête c4f434bd08 ; rien n'est encore posé)
- e : liste blanche de gruppe.js + antworten, faellig, sichtbarAb, dringend (la bulle les rend déjà ; absents = Nachricht). Seed komm :
  l'Erinnerung de l'image (art erinnerung, sichtbarAb vendredi). Échéance des bulles par fristTag (« Morgen », « Freitag »…).
  « Als erledigt markieren » d'une Erinnerung de GROUPE : pas de RPC dans l'API (seulement Alle, c) → pas de bouton.
- f : chatZeilen lit `ungelesen` (sinon `offen`) et `letzte.wer/mein` ; kommServer.gruppeGelesen → team_gruppe_gelesen_setzen à
  l'ouverture, repli SILENCIEUX si la RPC manque (PGRST202/42883). Monde komm : kommGruppen (en mémoire) pose Dispo 4 / Einsatzleitung 1.
- g : Profil « Info » = MON statut Dispo existant (annuaire statusVon ; écriture meinStatusSpeichern → dispo_status_setzen 150050,
  démo : setDispoProfiles) ; « Verfügbar » = pas de statut ; texte libre ≤ 80. dispo_status_lesen pas nécessaire (l'annuaire le porte).
- À FAIRE (session suivante) : c / b / a / d — fil Alle typé (Erinnerung + erledigt, dringend, drole/funktion, leser), réactions team:alle.
- Mesures (bandes 120, tol 3) : dk anforderungen 1,99 · antraege 3,54 · aufgaben 1,37 · chats 2,09 · cockpit 3,82 · einstellungen 1,28 ·
  mitteilungen 2,29 · postfach 4,00 · profil 1,98 ; ph anforderungen 4,22 · antraege 5,39 · aufgaben 2,40 · chat-offen 9,78 · chats 4,51 ·
  mitteilungen 4,33 · postfach 8,06. LES 16 SOUS LE SEUIL.
- g complété : kommServer.statusLesen → dispo_status_lesen (260960), repli silencieux ; ProfilPanel lit mon entrée (statusAusServer,
  par compte), sinon l'annuaire ; relit après dispo_status_setzen. Bancs komm-design-6 : API e (liste blanche), f (groupes), g (statut).

## KOMM-DESIGN-6 → KOMM-DESIGN-7 — RECYCLE (08.11, ~07:35Z), reprendre ICI
Tête : celle de ce commit (après 4aeaa243b8). Rendues à A : c4c8920ee0, ab934473be, 8d154cefcc (en revue C), 69aa34c8c4, 4aeaa243b8.
État : les 16 vues sous le seuil (mesures plus haut). Écarts tolérés : section « Écarts tolérés (A) ». Rouge ma-chat-termin-ui ⑤ : A le
traite au train, NE PAS TOUCHER.
FAIT de l'API B.k7-s (team-dispo-server-k7.md, origin/coord/team-dispo-server-k7, tête c4f434bd08) : e, f, g (voir plus haut).
À FAIRE (ordre de A : câblage client KOMM 1–7, repli propre tant que la RPC n'existe pas, tête séparée de 8d154cefcc) :
- c · fil « Alle Mitarbeiter » typé : envoi team_alle_senden(p_id, p_inhalt jsonb {text, art?, frist?, dringend?}) — l'ancienne
  (p_id, p_text) reste : essayer la nouvelle, repli sur l'ancienne si PGRST202/42883 (kommServer.js a `fehlt`/`leise`) ;
  team_alle_erledigt_setzen(p_id) → « Als erledigt markieren » sur MES Erinnerungen vivantes (art erinnerung, erledigt false).
  Client : src/modules/chat/teamRechte.js (teamServer.alleLesen L59 — fichier du lot chat, mais KOMM l'a déjà touché : DEMANDER à A
  avant d'y écrire ; sinon envelopper dans kommServer.js) ; rendu dans KommTeam.jsx (alleInfo / alleAntwort, L368).
- a · team_alle_lesen rend `drole` (DROLE_LABEL) ou `funktion` (brute) → la petite étiquette à côté du nom (bulle .sender small).
- d · `leser` sur mes messages ; « lu par tous » si leser >= zaehler.dispo + zaehler.baustelle - 1 → coches bleues (Tick stand).
- b · réactions sur Alle : team_reaktion_setzen('team:alle', id, emoji|null), team_reaktionen_lesen('team:alle') → lignes
  {nachricht_id, emoji, anzahl, meine, namen} ; six emojis fixes (QUICK de kommAnsicht ?) — vérifier la liste du serveur.
- Seed monde komm (kommWelt.js `alle`) : ajouter drole/funktion, dringend, une Erinnerung, leser, réactions comme ph-chat-offen
  (image ph-chat-offen.jpg) ; la mesure ph-chat-offen (9,78) devrait baisser.
- Erinnerung d'un GROUPE : « Als erledigt markieren » n'a pas de RPC (question posée à A : pour B.k7-s ?).
Outils (scratch, à recréer) : palette = `git archive origin/coord/uebergabe maquettes/palette-team | tar -x` ; ecart-bandes.cjs de
origin/claude/ma-design (require pngjs absolu) ; mesure = team-palette-porte.mjs puis découpe ref|app du triptyque et
`ecart-bandes.cjs ref app diff 6|11 120 60 24 --tolerance 3` ; coupe en colonnes x=470 pour séparer liste et fil.
Bancs : node scripts/maquette/team-taps.mjs (MUTANT=k1|k2|k3 rouges) ; vitest src/modules/dispoteam src/lib/demo src/modules/todo.
App.jsx 22520 lignes ; jetons L6136/L6139 (non utilisés par KOMM-6).

## KOMM-DESIGN-7 (08.11) — API B.k7-s c, b, a, d câblée côté client ; garde nurLesen (condition C.aud-droits)
- Tout dans src/modules/dispoteam/kommServer.js (décision de A : pas d'écriture dans chat/teamRechte.js). team_alle_lesen reste lu par teamServer.
- Garde `nurAnsicht({ nurLesen })` : statusLesen (g), gruppeGelesen (f), alleSenden / alleErledigt (c), alleReaktionenLesen / alleReagieren (b),
  gruppeErledigt (260970) → aucun appel, null. alleAnzeige sous nurLesen : rien des champs a/c/d/b (repli d'avant : « Dispo »). Banc
  komm-design-7 (12) ; MUTANT garde retirée (nurAnsicht → false) : 1 rouge (le bloc « aucune lecture ni écriture »).
- c : team_alle_senden(p_id, p_inhalt) d'abord ; absente (PGRST202/42883) → texte simple par (p_id, p_text) ; un contenu typé ne part jamais
  amputé (lève → « nicht gesendet »). Erinnerung + Dringend offerts SEULEMENT si le serveur typé est reconnu (envoi typé réussi, ou un champ
  art/dringend/frist/erledigt/drole/funktion/leser lu). « Als erledigt markieren » → team_alle_erledigt_setzen sur une Erinnerung vivante pas faite.
- a : drole → DROLE_LABEL (code inconnu → « Dispo »), sinon funktion brute. d : coches bleues si leser ≥ dispo + baustelle − 1, sinon doubles grises ;
  sans leser/zaehler, pas de coche. b : team_reaktionen_lesen/setzen('team:alle'), même emoji = retrait (null) ; RPC absente → pas de bouton Reagieren.
- 260970 dispo_gruppe_erledigt_setzen(p_id) câblée (repli silencieux) ; bouton derrière GRUPPE_ERLEDIGT_SERVER = false [REMPLACÉ, tête 2 : détection par `erledigt`] (consigne : pas de bouton
  avant la pose). À LA POSE : passer le drapeau à true et vérifier que dispo_gruppe_lesen/gruppeNormalisieren rend `erledigt` (signature supposée (p_id text)).
- Seed komm : drole/funktion, Erinnerung (frist = mercredi suivant), Dringend, leser 26, réactions. ÉCART à décider (A) : la palette montre ✅,
  que 260700 refuse (six emojis) → ❤️ semé à sa place.
- Mesures (bandes 120, tol 3) : dk anforderungen 1,99 · antraege 3,54 · aufgaben 1,37 · chats 2,09 · cockpit 3,82 · einstellungen 1,28 ·
  mitteilungen 2,29 · postfach 4,00 · profil 1,98 ; ph anforderungen 4,22 · antraege 5,39 · aufgaben 2,40 · chat-offen 9,78 → 8,39 · chats 4,51 ·
  mitteilungen 4,33 · postfach 8,06. LES 16 SOUS LE SEUIL.
- Bancs : team-taps VERT 0 ; vitest dispoteam+demo+todo 525/525 (+1 skip ; modern-browser ① ② rouges seulement sous charge parallèle, verts seuls
  et sur la base) ; eslint dispoteam+demo 0. App.jsx 22520, jetons non utilisés.

## KOMM-DESIGN-7 · tête 2 — fusion coord/hotfix-accueil 362843df9b ; BANC DE CONTRAT (condition C.rel-k4) ; 260970 sans drapeau
- Fusion simple de 362843df9b : conflits seulement sur les artefacts docs/ (ANKER-APP-A-POSER.md, LIENS-LAUF-4.json), pris côté
  hotfix puis régénérés (liens.mjs, leser-anker-poser.mjs). ma-chat-termin-ui ⑤ : VERT (5/5).
- Banc de contrat src/modules/dispoteam/__tests__/komm-vertrag.test.js : KOMM_LIEST (kommServer.js) = les champs EXACTS lus par le client
  (e dispo_gruppe_lesen/senden, f team_gruppen_meine + gelesen_setzen, g dispo_status_lesen, c/a/d team_alle_lesen, b team_reaktionen_*,
  260970). ① chaque champ est construit par la DERNIÈRE définition SQL, type quand le client en dépend (count → number, exists/= → boolean,
  left/to_char → string) ; ② arguments nommés et colonnes ; ③ ⊆ _vertrag.js de B (prouvé sous PGlite) ; ④ une réponse à la forme du contrat
  donne l'affichage attendu ; ⑤ mutants internes tués (champ renommé, type changé, argument renommé, côté serveur et côté client).
  Source : supabase/migrations si 260970 y est posée, sinon git show origin/coord/team-dispo-server-k7 (ni l'un ni l'autre : rouge).
  MUTANT externe (KOMM_LIEST « ungelesen » → « neu ») : 3 rouges (① ③ ⑤).
- 260970 : la migration fait rendre à dispo_gruppe_lesen `erledigt` (booléen, à côté d'inhalt) ; gruppeNormalisieren le passe ;
  gruppeErledigbar = sa PRÉSENCE (RPC posée) + pas fait + vivant + hors nurLesen. Le drapeau GRUPPE_ERLEDIGT_SERVER est SUPPRIMÉ :
  rien à basculer à la pose. Signature vérifiée par le contrat : dispo_gruppe_erledigt_setzen(p_id text).
- Mesures inchangées (16 sous le seuil, ph-chat-offen 8,39). Bancs : team-taps VERT 0 ; vitest dispoteam+demo+todo 530/530 (+1 skip) ;
  eslint dispoteam+demo 0 ; ma-chat-termin-ui 5/5. App.jsx 22520.

## KOMM-DESIGN-7 · tête 3 — MJ-K4 (verdict C.rel-dt 6zrh, décision A) ; fusion coord/hotfix-accueil fe359b50aa (charte ma-v22-k5 = prod)
- Fusion fe359b50aa (579fccad33) : conflit LIENS-LAUF-4.json pris --ours puis régénéré (liens.mjs, leser-anker-poser.mjs).
- MJ-K4, sous 430 px de haut (kommRahmen.css + Gespraech) : bande des types repliée derrière « + » (.typtog, aria-pressed si un type ou
  Dringend est choisi ; le trombone passe dans la bande, .typanh) ; épinglé sur une ligne avec × (repliée d'office sous 360 px, rouverte
  par l'épingle de l'en-tête .pintog) ; en-tête sur une ligne (sans padding vertical, sous-titre masqué) ; rangée d'envoi sans marges
  basses. Cibles tactiles gardées à 44 px. Josan-knopf : la bande des types ouverte prend une marge droite (josanPlatzSetzen), plus de
  chevauchement. #msgs : 568×320 33 → 158 · 667×375 94 → 188 · 844×390 125 → 211 · 896×414 149 → 235.
- team-taps : critère MJ-K4 (paysage, hauteur < 430 : #msgs ≥ 150 ; bande ouverte par « + » : aucun bouton visible sous le josan-knopf).
  Banc ROUGE d'abord (8 défauts), puis VERT. MUTANT k4 → ROUGE (568×320 msgs 64) ; MUTANT k4b → ROUGE (josan-deckt Verweis/Anhang).
- C.rel-cets : styles en ligne en px → classes km-* et jetons (--sp-* de la charte, --km-* sous #komm-maquette, mêmes valeurs) ;
  0 style en ligne en px dans KommTeam/KommRubriken (restent les couleurs par personne, --ab/--c/--h). Repli silencieux de g gardé.
- À LA POSE (A) : 260970 n'a plus de drapeau — le bouton suit `erledigt` de dispo_gruppe_lesen (tête 2). ✅ : quand B.k7-s l'ajoute à
  260700, remettre ✅ à la place de ❤️ dans kommWelt.js (alleReaktionen, komm-a1).
- Mesures inchangées (16 sous le seuil). Bancs : team-taps VERT 0 (13 tailles) ; vitest dispoteam+demo+todo 530/530 (+1 skip) ;
  eslint dispoteam+demo+team-taps 0 ; ma-chat-termin-ui 5/5. App.jsx 22520.

## KOMM-DESIGN-7 · tête 3 (suite) — verdicts C.rel-k4 (M1) et C.rel-css (K1–K5, preuve b345863c5b)
- C.rel-k4 M1 : komm-vertrag ②b appelle CHAQUE méthode de kommServer (mock supabase.rpc, réponse ok puis PGRST202 pour suivre les
  replis), relève [nom, clés des arguments] et exige : RPC dans KOMM_LIEST, arguments dans une signature SQL (k7 + migrations de l'arbre,
  d'où team_alle_senden(p_id, p_text)), toute méthode de kommServer exercée (sauf les 4 de KOMM-3, hors contrat B.k7-s).
  Contre-preuve M1 (gruppeGelesen { p_id }) : ROUGE.
- K1/K2 : useResthoehe pose data-fluid quand une LISTE en une colonne a moins de 520 px de reste : boîte à hauteur minimale, la page
  défile, padding-bas = place de la barre du téléphone et du josan-knopf (--km-unten). Le fil garde sa boîte fixe. Les règles d'Anträge
  se replient derrière « Wer entscheidet was? » (en boîte fluide seulement). 320×568 : Chats 96 → 750 px de liste.
- K3 : #down au-dessus de la saisie (--km-comp-h mesurée par ResizeObserver). K4 : carte Benachrichtigungen en sombre sur les jetons
  sombres (lien 6,75:1, texte 10,33:1 ; clair inchangé 6,56). K5 : ☀ / DU du rail 44 × 44 au téléphone.
- team-taps : critères rel-css K1/K2 (dernière ligne de Chats, Anträge, Profil au-dessus de J et de la barre, page défilée — saut
  instantané, la page a scroll-behavior smooth), K3, K4, K5. Mutants css1 css3 css4 css5 k4 k4b : tous ROUGES. Complet : VERT 0 (13 tailles).
- Mesures inchangées (16 sous le seuil). vitest dispoteam+demo+todo+ma-chat-termin 536/537 (+1 skip) — le rouge, modern-browser ①
  (commit < 16 ms), vient de la charge : seul, 2 × vert ; ce banc ne touche pas KOMM. eslint 0. App.jsx 22520.

## KOMM-DESIGN-7 · tête 4 — conditions de C.aud-droits 861l (ProfilPanel) ; M1 et K1–K5 déjà dans 92e7ba8dc8
- ProfilPanel : l'effet qui appelle kommServer.statusLesen commence par `if (nurLesen) return undefined;` (juge ⑤ de B.k7-s) ; la garde
  de l'enveloppe (nurAnsicht) reste : deux gardes. ⑤ rejoué dans l'arbre k7-s 0167b28ad0 avec src/modules/dispoteam, chat et kommWelt
  de cette tête : dispo-info-status-garde-pglite 13/13 VERT.
- Banc komm-profil-info (ProfilPanel appelé comme une fonction, crochets réduits — pas de DOM dans le dépôt) : ① hors DEMO, « Pause » →
  dispo_status_setzen par dispoRpc, jamais setDispoProfiles ; ② sous nurLesen, statusLesen jamais appelé, boutons fermés.
  MUTANT M-info-rpc (`rpc: DEMO ? null : dispoRpc` → `rpc: null`) : ROUGE ① ; MUTANT garde de l'effet retirée : ROUGE ②.
- Bancs : vitest dispoteam+demo+todo+ma-chat-termin 538/538 (+1 skip) et modern-browser seul 8/8 ; eslint 0. Pas de changement visuel
  depuis 92e7ba8dc8 (team-taps VERT 0 et porte 16/16 sous le seuil, mesurés là). App.jsx 22520.

## KOMM-DESIGN-7 · tête 5 — synchro A (le propriétaire) : MJ-K2b (C.rel-dt sbjt), ✅ côté client ; 861l déjà dans b74046c7f4
- MJ-K2b : en paysage bas (≤ 520 de haut, ≤ 1000 de large), fil ouvert → la bande d'onglets Kommunikation se retire (comme sous 390 px) :
  teamapp = 100dvh − mainbar, plus de défilement de page (568×320 : scrollHeight 400 → 320). Sous 430 px de haut, le josan-knopf se range
  tant qu'un fil est ouvert (revient avec la liste). team-taps : page défilée jusqu'en bas AVANT d'ouvrir le fil, puis « la page ne défile
  plus » et vrai tap sur ➤. ROUGE d'abord (4 tailles, 50–86 px), puis VERT ; MUTANT k2b → ROUGE.
- ✅ : REAKTIONEN (chat/reaktionen.js, sur ordre de A) et REAKTIONEN_SCHNELL (dispoteam/modern.js) à 7, ✅ en dernier (ordre du serveur) ;
  seed komm : ✅ remis à la place de ❤️ (komm-a1, comme l'image). team-reaktionen-ui (lot chat) : son attendu à 6 → 7 (conséquence directe).
  komm-vertrag ⑥ : les deux listes = la CHECK team_reaktionen_emoji_check ET la garde de team_reaktion_setzen de 260700
  (origin/coord/team-dispo-server-k7, ⊇ 05354761be) ; contre-preuves (liste à 6, ✅ retiré du SQL) ; MUTANT REAKTIONEN à 6 → ROUGE.
  Ordre de pose : 260700 avant le client (A).
- Bancs : team-taps VERT 0 (13 tailles) ; vitest dispoteam+demo+todo+chat 937/937 (+1 skip ; modern-browser ① confié à B.dispo, non
  touché) ; eslint 0. Mesures inchangées (16 sous le seuil, ph-chat-offen 8,39). App.jsx 22520.
- Tête 6 : fusion coord/hotfix-accueil fcb152fd5a (serveur KOMM posé en staging, 260500 → 260970, ✅ dans 260700) — 0889fa3a57 ;
  LIENS-LAUF-4.json --ours puis régénéré. komm-vertrag lit désormais les migrations DE L'ARBRE (260970 présente) et _vertrag.js posé.
  vitest dispoteam+demo+todo+chat+team-dispo-server-k7 (PGlite, ⑤ compris) 1018/1018 (+1 skip) ; team-taps VERT 0 ; eslint 0 ;
  mesures inchangées (16 sous le seuil). MJ-K2b et ✅ : déjà dans a9d52981cd.

## KOMM-DESIGN-7 → KOMM-DESIGN-8 — RECYCLE (08.11, ~09:30Z, 382 k de contexte), reprendre ICI
Tête : celle de ce commit (après a5844b2180, la tête du staging, en relecture chez C : dt, css, k4, cets, aud-droits).
Rendus à A : d135318a7b, 7912c3b818, dfea08a45e, 92e7ba8dc8, b74046c7f4, a9d52981cd, a5844b2180 (détail dans les sections KOMM-7 plus haut).
FAIT : API B.k7-s c/b/a/d + e/f/g câblées (kommServer.js, gardes nurLesen ×7), contrat komm-vertrag (SQL de l'arbre + _vertrag.js +
appels réels), 260970 (erledigt détecté), ✅ (7 emojis), MJ-K4, MJ-K2b, rel-css K1–K5, 861l (ProfilPanel), fusions hotfix-accueil
jusqu'à fcb152fd5a. ✅ / « à la pose » : rien à basculer.
FILE DE A (09:27Z), DANS L'ORDRE — inventaire : origin/coord/inventaire-komm @ b8cddd0ba5,
docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/INVENTAIRE-MANQUES-KOMM.md (LE LIRE ; tout se corrige, consigne le propriétaire) :
 0) verdicts de C sur a5844b2180 ; C.rel-cets rro8 (B15) : kommRahmen.css lu par le banc klassen ; .qreact défini ; team.js:282 64px → jeton.
 1) bloquants client : B6–B9 boutons morts (headMenu, leftMenu, chatMenu selon la palette) ; B10 pastilles rouges Alle depuis `dringend`
    (260600) — groupes Team : serveur chez B, afficher dès que le champ existe (comme erledigt) ; B11 seed erledigt:false ; B12 Umfrage
    dans les fils Dispo (240400) ; B13 Frage 2 à 4 réponses libres ; B14 Chat-Hintergrund gardé, le 1er coché par défaut.
 2) beauté E2–E18, E20 (E1, E19 tolérés : ne pas toucher).
 3) dette : D1/D2 styles en ligne → classes+jetons ; D4 px bruts et #fff ; D5 hex en commentaire ; D3 retirer les 5 !important ;
    D6 avec B15 ; D7 retirer TeamAppRoh à la fin ; D8 garder leise jusqu'à la prod.
 4) bancs T1–T7 (T5 à 1920 et sombre : à l'œil) ; T6 « tout bouton visible a un écouteur » OBLIGATOIRE + mutant.
 B4 (Postfach > Aktionen), B5 (Markierte Nachrichten) : attendre le serveur de B (A le dira).
 Livrer par têtes successives (une tête = un groupe cohérent), RENDU à chacune ; RECYCLE à ~70 % de contexte.
NE PAS TOUCHER : dispoteam-modern-browser ① (confié à B.dispo ; rougit sous charge — jouer vitest avec --exclude puis seul).
Outils (scratch, à recréer) : palette = `git archive origin/coord/uebergabe maquettes/palette-team | tar -x` ; ecart-bandes.cjs de
origin/claude/ma-design (require pngjs absolu) ; cut.cjs (triptyque image|app|diff → 3 tiers) ; mesure = team-palette-porte.mjs puis
`ecart-bandes.cjs ref app diff 6|11 120 60 24 --tolerance 3`. Sonde = copie de la mise en route de team-taps (vite :5198, ?dev=dispo&welt=komm,
LISTE=1 pour rester en liste, ACT/Q/SHOT). La page de l'app a scroll-behavior:smooth → scrollTo({behavior:"instant"}).
Bancs : node scripts/maquette/team-taps.mjs (MUTANT=k1|k2|k2b|k3|k4|k4b|css1|css3|css4|css5) ; vitest src/modules/dispoteam src/lib/demo
src/modules/todo src/modules/chat src/__tests__/team-dispo-server-k7 --exclude '**/dispoteam-modern-browser.test.js' (1018/1018) ;
eslint src/modules/dispoteam src/lib/demo. Mesures (16 sous le seuil) : dk 1,99 3,54 1,37 2,09 3,82 1,28 2,29 4,00 1,98 ;
ph anf 4,22 antr 5,39 aufg 2,40 chat-offen 8,39 chats 4,51 mitt 4,33 post 8,06. App.jsx 22520 ; jetons L6136/L6139 non utilisés.

## KOMM-DESIGN-8 · tête 1 (08.11) — B15, B6–B9, B10, B11, B13, B14 ; bancs T6, T7 (file de A, inventaire 0dc156c785)
- B15 (C.rel-cets rro8) : banc klassen lit kommRahmen.css (importée par KommTeam.jsx, absente de `css`) ; `.qreact` → `.rx` (la classe
  de la palette, définie dans team.js) ; team.js `.av.xl` font-size 64px → calc(var(--s)*.32) (= 64 px). Reste au rouge dans ce banc :
  `.mc-frist` (maHeute/HeuteKarten.jsx, déjà sur hotfix-accueil) — pas KOMM.
- B6–B9 : KommMenue.jsx (+ kommMenue.js) = showMenu/mbtn et renderRight de la palette. 🔍 → panneau « Nachrichten durchsuchen »
  (searchRes, saut à la bulle) ; ⋮ du fil (headMenu) → Gruppeninfo/Kontaktinfo, Suchen, Chat schließen ; `.who` → Info ;
  ⋮ de Chats (leftMenu) → Neue Gruppe, Archiviert, Alle als gelesen markieren (les RPC de lecture de chaque fil), Einstellungen ;
  chevron de ligne (chatMenu) → Chat öffnen, Als gelesen markieren (RPC du fil) / Als ungelesen markieren (marque de CET appareil,
  comme c.markUnread). Absents faute de serveur (pas de contrôle mort) : Stumm, Archivieren, Markierte (B5), Anheften de chat.
- B10 : Alle rouge = un Dringend non lu d'autrui (team_alle_lesen.dringend, 260600) ; groupes Team rouges dès que team_gruppen_meine
  rend `dringend_ungelesen` > 0 (champ à construire chez B ; nom à confirmer). Pastille par classe `.badge.urg` (plus de style en ligne).
  Seed komm : Einsatzleitung dringend_ungelesen 1. Alle reste sans rouge en dev : le non-lu de l'image (MA-13 « Verstanden… ») n'est
  pas Dringend dans l'image (le marquer ajoute « Dringend » à sa bulle : ph-chat-offen 8,39 → 28,31). Question à A.
- B11 : geste câblé (demo : gruppe.js erledigt ; serveur : 260970). Seed `erledigt:false` (B11_SEED, kommWelt.js) EN ATTENTE de A :
  la ligne « Als erledigt markieren » (+42 px) cale le fil plus haut que la capture (qui coupe déjà MA-7, artefact noté KOMM-6) →
  9 vues dk montent (dk-profil 1,98 → 6,47 > 6, anforderungen 5,22, cockpit 5,50). Défilement non truqué.
- B13 : Frage → 2 à 4 réponses saisies dans la barre de mode (Ja/Nein par défaut, + Antwort, ×) ; DM : antworten → nachrichtBauen.
  (Le groupe Ganzes Team n'ouvre pas encore Frage côté client : GRUPPE_ARTEN inchangé.)
- B14 : Chat-Hintergrund gardé (localStorage komm.team.wand), le 1er coché par défaut = fond de la charte ; les autres teintent
  le fil (--wallc ; en sombre, 10 % sur la surface). Jetons --tm-wall-0..5 = hex de la palette (E17 : les jetons approchés étaient pâles).
- T6 (team-taps) : à 1440×900 et 390×844, chaque rubrique + le fil ouvert : tout button/[role=button] non désactivé a un onClick
  (props React) ou est un submit. Sur l'ancien KommTeam.jsx : ROUGE (63 : ⋮, chevrons, .who, 🔍) ; MUTANT t6 → ROUGE.
- T7 : komm-dringend.test.js (vitest ; mutant urg:false → ROUGE) + team-taps 1440 (pastille --crit ; MUTANT t7 → ROUGE).
- Bancs tête 1 : team-taps VERT 0 (13 tailles) ; MUTANT t6 / t7 → ROUGE ; vitest dispoteam+demo+todo+chat+team-dispo-server-k7 1025
  (+1 skip) ; eslint 0 ; mesures 16 sous le seuil : dk 1,99 3,54 1,37 2,08 3,73 1,24 2,29 4,00 1,98 ; ph anf 4,22 antr 5,39 aufg 2,40
  chat-offen 8,39 chats 4,49 mitt 4,33 post 8,06. App.jsx 22520, roles.js 1901, dist : 0 marque komm.

## KOMM-DESIGN-8 · tête 2 (08.11) — B12 Umfrage (240400) ; bancs T1–T4 ; interrupteur Push « Ein » câblé
- B12 : kommServer umfragenLesen / umfrageAnlegen / umfrageAbstimmen / umfrageSchliessen (dispo_chat_umfrage*_*, 240400) ; clé du fil
  umfrageFaden : groupe Dispo (dispo:gruppe), groupe team (team:gruppe:<id>), DM (dispo:dm:<a>:<b>, ids triés). La carte `.poll` de la
  palette (options, nombre, barre = part des votants, la mienne cochée ; un tap vote ou retire, plusieurs si mehrfach) ; « Umfrage
  beenden » pour l'auteur ; « Umfrage erstellen » dans le ⋮ du fil (panneau de droite, comme newPoll : question, 2–10 options, mehrfach).
  Seed komm : l'Umfrage de la Mitteilung (groupe Dispo, MA-2, 08:30). Contrat komm-vertrag : les 4 RPC au contrat (colonnes et arguments
  confrontés au SQL de l'arbre, 240400 lu hors 260xxx) et exercées.
- T4 : komm-umfrage.test.js (clé du fil, carte, vote, validité). T1–T3 dans team-taps à 1440 : T1 Mitteilungen (ouvrir une ligne la lit ;
  « Alle als gelesen » → 0 non lue ; MUTANT t1 → ROUGE), T2 bandeau Push (le tap répond : bandeau ou message), T3 Chat-Hintergrund
  (fond posé et gardé ; MUTANT t3 → ROUGE).
- T6 a trouvé deux contrôles morts de plus (après T2, push « aktiv ») : l'interrupteur de Mitteilungen et celui d'Einstellungen n'avaient
  aucune action en position Ein → désactivation (unsubscribeFromPush) ; sous Nur-Ansicht, désactivés.
- Bancs tête 2 : team-taps VERT 0 (13 tailles ; T1–T3, T6, T7 compris) ; MUTANT t1 / t3 → ROUGE ; vitest dispoteam+demo+todo+chat+k7
  1030 (+1 skip) ; eslint 0 ; mesures 16 sous le seuil (dk max 4,00 ; ph chat-offen 8,39, post 8,06) ; App.jsx 22520, roles.js 1901 ;
  dist : 0 marque komm.

## KOMM-DESIGN-8 · tête 3 (08.11) — E2 (texte du Postfach), E12 (bandeau Push au téléphone)
- E2 : lead du Postfach pour un lecteur de tous les postes : « … Die Glocke läutet nur bei der zuständigen Abteilung (bei dir:
  Geschäftsführung). » (postPanel de la palette). dk-postfach 4,00 → 2,11 ; ph-postfach 8,06 → 5,26.
- E12 : < 760 px, texte du bandeau en --fs-md, interligne 1,2, lien collé : ph-chats 4,49 → 4,02.
- Bancs : team-taps VERT 0 (13 tailles) ; eslint 0 ; vitest inchangé depuis la tête 2 (aucune logique touchée) ; mesures 16 sous le seuil :
  dk 1,99 3,54 1,37 2,08 3,81 1,24 2,29 2,11 1,98 ; ph anf 4,22 antr 5,39 aufg 2,40 chat-offen 8,39 chats 4,02 mitt 4,33 post 5,26.

## KOMM-DESIGN-8 → KOMM-DESIGN-9 — RECYCLE (08.11), reprendre ICI
Têtes rendues à A : 493def34f3 (tête 1), 4c6d83ca18 (tête 2), tête 3 = ce commit.
QUESTIONS OUVERTES À A (dans le RENDU de la tête 1) : (1) B11 — seed erledigt:false éteint (B11_SEED, kommWelt.js) : +42 px dans le fil,
dk-profil 6,47 > 6 ; tolérer ou garder éteint ? (2) B10 — Alle rouge dans l'image alors que son non-lu n'est pas Dringend ; nom du champ
serveur des groupes : le client lit `dringend_ungelesen` (team_gruppen_meine), à valider avec B. Verdicts de C sur a5844b2180 : pas reçus.
RESTE DE LA FILE : E3 (en-tête MA-13 : fonction « Sakra » au lieu de « 3 ungelesen » — la fonction n'est pas dans les fils du Postfach :
chercher la source réelle), E4 (icône boîte du Posteingang, couleurs d'avatars d'Abteilung, pastilles/heures dorées du seed — attention :
la pastille du rail Postfach (3) en dépend), E5–E7 (Anträge : couleurs d'icône, « in Prüfung » bleu, règles en petit au téléphone),
E8 (Anforderungen : libellé de la cible des demandes à plusieurs — aucun champ dans les données : demander à B/A), E9 (rail qui défile
jusqu'à l'onglet actif), E10 (taille des onglets du rail au téléphone), E11 (ligne « Vorschau » de la carte Benachrichtigungen ; 08:12 lue),
E13–E18, E20 ; dette D1–D5, D7 (TeamAppRoh à la fin) ; D8 garder leise. B4/B5 : attendre A.
OUTILS (scratch, à recréer) : palette = `git archive origin/coord/uebergabe maquettes/palette-team maquettes/kommunikation/p/team-app.html
| tar -x` ; ecart-bandes.cjs de origin/claude/ma-design (require pngjs en chemin absolu) ; cut.cjs (tiers 0 et 1 du triptyque) ;
mesure.sh [--nur vues] = team-palette-porte.mjs puis ecart-bandes 6|11 120 60 24 --tolerance 3 ; sonde.cjs (vite :5198 lancé à part ;
ACT = « CLICK sel | HOVER sel | FILL sel=>texte | JS », séparés par |||, Q = JS rendu, SHOT). Le chevron de ligne n'existe qu'au survol (HOVER).
Ne pas éditer src pendant un banc : le vite du banc recharge à chaud (faux rouges).
BANCS : team-taps (MUTANT=k1…css5|t1|t3|t6|t7) ; vitest dispoteam+demo+todo+chat+team-dispo-server-k7 --exclude modern-browser (1030) ;
eslint dispoteam+demo ; banc klassen : rouge seulement sur .mc-frist (maHeute, pas KOMM).

## KOMM-DESIGN-9 · têtes 1–2 (08.11) — E3–E7, E11, E17 (vérifié), E18, E20, D1, D5, T5 ; E8 en question à A
Brut (porte stricte, seuil 24) avant → après : dk-postfach 6,68 → 6,58 · dk-antraege 9,20 → 6,92 · dk-mitteilungen 6,72 → 6,63 ·
dk-profil 5,71 → 5,65 · dk-einstellungen 4,42 = · ph-postfach 17,16 → 16,56 · ph-mitteilungen 10,89 → 10,73 · ph-aufgaben 6,26 → 4,64 ·
ph-anforderungen 19,84 → 15,98 · ph-antraege 17,55 → 21,28 (la ligne « Schicht-Tausch » tolérée par A manque à l'en-tête : tout le bas
glisse d'une ligne ; règles et en-tête désormais à la taille de l'image). Sombre : banc T5, pas d'image.
- E3 (jeton A, KommTeam.jsx:752 prop mitarbeiter) : « Funktion · N ungelesen » (postPanel) ; MA-13 funktion Sakra dans le seed.
- E4 : couleurs d'Abteilung (ABT_FARBE, jetons), icône boîte du Posteingang, 4 Abteilungen vides sous Fuhrpark. Pastilles 1/1/1 gardées :
  le rail Postfach (3) en dépend (palette contradictoire, comme E19).
- E5 Tausch --tm-name-7, Vorschuss --lila, Gespräch --tm-av-11 · E6 « in Prüfung » bleu · E7 rq-lead 13 au téléphone, règles plus petites.
- E11 : 08:12 lue (N14 sous le bord garde la cloche à 10) ; « Vorschau: Neue Nachricht empfangen » = aperçu local, sans serveur.
- E18 : h4 14, nom 16, bouton 14, aide 12,5 (milieux de jetons). E17 : rien à faire (pastilles et coche conformes).
- E20 : Alle/Eingänge/Brett sur jetons fixes ; badges Krank/Vorschuss foncés ; avatars sombres assombris ; Postfach soft lisible.
- D1 : KommRubriken.jsx sans style en ligne hors --ab/--h/--c → kommRubriken.css (lue par le banc klassen). D5 : hex du commentaire retirés.
- T5 : scripts/maquette/team-palette-1920-sombre.mjs — 1920 : colonne gauche = 1440 (0,00 %), sans défilement ; contraste WCAG sombre
  390/1440/1920 + clair 1920. Mes rubriques : 0 texte sous le seuil en sombre. Restent (pas à moi) : compteurs du rail 3,44, fil ouvert
  (sender 4,23, NOV 2,25), pastilles non-lues de la liste 2,05. En CLAIR la palette elle-même est sous 4,5 (initiales blanches, heures
  dorées 3,56, « offen ») → question à A.
- E8 : aucun champ (la création ne pose pas details.bezug.konv) → question à A/B.
Bancs : vitest dispoteam+demo+todo+chat+klassen 949/950 (rouge hérité .mc-frist) ; eslint 0 ; build vert ; App.jsx 22520, roles.js 1901.
ORDRES DE A REÇUS APRÈS LE RECYCLE (messages 09:46–10:29Z, croisés avec la tête 3) — ILS PASSENT AVANT la file ci-dessus :
 1) MASQUAGE DU BLOC DU HAUT (le propriétaire, message A 10:25:53Z, remplace la barre repliable) : un bouton chevron haut/bas toujours visible
    (ligne de titre « Chats » à côté de nouveau chat et ⋮, ET en-tête d'une conversation ouverte) masque/démasque tout le bloc du haut de
    Team : rail (Chats, cloche, Postfach, Aufgaben, Dokumente, Gesendet, soleil, avatar), bandeau Push, recherche, filtres, ligne Archiviert.
    Masqué par défaut ; localStorage try/catch ; pastille de somme des compteurs cachés (rouge si dringend) ; aria-expanded + aria-controls,
    44 px, Entrée/Espace, Échap masque ; animation courte (prefers-reduced-motion) ; jetons. 390 et bureau ; 320/375 sans débordement (N1).
    Banc team-taps : masqué par défaut, clic visible, clic masqué, la zone chat gagne la hauteur du bloc, somme exacte, mutant « toujours
    visible » → rouge. Mesures : brut + masqué sur la bande. RENDU avec captures masqué/démasqué 390 et 1440, liste ET fil ouvert.
 2) N2 (C.rel-css irar) : .row dépasse de 8 px à 320 (8..328) — critère team-taps « .row ≤ largeur » + mutant.
    N1 (rail non défilable à 320/360/375) : réglé par 1) ou critère « dernier onglet du rail atteignable par glisser » + mutant.
 3) QUICK de kommAnsicht.js:34 à 7 avec ✅ (comme REAKTIONEN).
 4) B11 TRANCHÉ : remettre B11_SEED = true (kommWelt.js) ; dk-profil 6,47 TOLÉRÉ par A (capture qui coupe MA-7) — l'inscrire au TABLEAU.
    B10 TRANCHÉ : Alle sans rouge en dev, TOLÉRÉ ; nom contrat `dringend_ungelesen` (nombre) donné à B. .mc-frist : confié à 1b, pas KOMM.
 Une seule tête pour 1)+2)+3) (+4), RENDU à A. Ensuite : E9, E10, E12 (mesurer), E13–E16, D2, D3, D4, D6, D7.
 KOMM-9 (claude/komm-design-9, depuis 4c6d83ca18) prend E2–E8, E11, E17, E18, E20, D1, D5 et KommRubriken.jsx — NE PAS toucher
 KommRubriken.jsx sans prévenir A. ATTENTION : la tête 3 (8186283488) a déjà modifié KommRubriken.jsx pour E2 (lead du Postfach) :
 conflit possible à la fusion de komm-design-9 → A décide (garder E2 de la tête 3 ou celui de KOMM-9).

## KOMM-DESIGN-10 · tête 1 (08.11) — masquage du bloc du haut (le propriétaire), U2, N1, N2, QUICK 7, B11, ti4p
- MASQUAGE : bouton chevron (KommTeam.jsx KopfKnopf ; ligne « Chats » et en-tête du fil) ; masque rail + bandeau Push + recherche + puces
  + « Archiviert » (data-kopf sur .app, kommRahmen.css) ; masqué par défaut, localStorage `komm.team.kopf` (try/catch) ; pastille = somme
  exacte des compteurs cachés (kommAnsicht.js kopfZahlen : rail + Archiviert, Chats une fois), rouge si Dringend non lu ou Anforderung en
  retard ; aria-expanded + aria-controls="rail km-kopf", 44 px, Entrée/Espace, Échap masque ; animation .18s (rien si reduced-motion).
  Masquer depuis une autre rubrique ramène à Chats (jamais de rubrique sans rail). Sous 390 px, 🔍 de l'en-tête passe au ⋮ (nom lisible).
- N1 : la boîte fluide (.app>* overflow:visible) écrasait le défilement du rail à 320–375 → #rail overflow-x:auto. N2 : .row = 100 % − 2×--sp-2.
- U2 : garde nurAnsicht(o) dans umfrageAnlegen/Abstimmen/Schliessen, { nurLesen } passé par KommTeam. komm-vertrag ⑦ (tous les arguments
  SQL envoyés : mutant sans p_mehrfach tué) ⑧ (lecture seule : aucun rpc ; mutants garde serveur / garde KommTeam tués).
- Mineurs C : .km-antw .ib → --sp-5 ; banc km-* (komm-design-10.test.js : classes multiples, mutant .km-umfrage tué) ; ti4p avatar de groupe
  de l'en-tête = couleur de la liste (+ team-taps, mutant av) ; nom/sous-titre de l'en-tête en … . --mx-fs-* : aucun jeton de cette famille
  ni --fs-* à 64 px ; rro8 levé → .av.xl reste calc(var(--s)*.32).
- QUICK = 7 avec ✅. B11_SEED = true (dk-profil 6,50 TOLÉRÉ par A, 2,00 sans B11).
- BANCS : team-taps 13 géométries VERT ; mutants kopf n1 n2 av css5 t7 t6 css1 → ROUGE ; vitest KOMM 1168 + 1 skip (seul rouge : klassen
  .mc-frist, hérité) ; eslint 0. Porte (ecart-bandes 120/60/24 tol. 3), KOPF=auf : dk anf 5,46 antr 4,71 aufg 2,48 chats 4,52 cockpit 5,79
  einst 3,68 mitt 4,97 post 4,44 profil 6,50 ; ph anf 5,51 antr 6,73 aufg 2,64 chat-offen 8,37 chats 4,94 mitt 4,95 post 5,44.
  KOPF=zu (dessin de le propriétaire, hors palette) : dk-chats 10,00 cockpit 11,04 ph-chats 21,55 chat-offen 6,14 (les autres = auf).
  Bande du haut (y 0–120) auf/zu : ph-chats 6,9/8,4 % ; dk-chats 2,0/8,9 % ; ph-chat-offen 7,5/29,7 %.

## KOMM-DESIGN-10 · tête 2 (08.11) — E9, E10, E13–E16 ; QUICK 7 rendu (fusion locale 8af76ac805, non poussée)
- E9 : le rail défile (lui seul) jusqu'à l'onglet actif à chaque rubrique / bloc montré. E10 : au téléphone, pastille de 34 px (image) dans une
  cible de 44 (bord transparent haut/bas, fond au rembourrage) ; libellé actif --fs-sm.
- E13 : aperçu « Eingänge » + « · <Abteilung> » (team_eingaenge_lesen rend `abteilung` ; libellés CHAT_ABTEILUNGEN passés par KommTeam,
  kommAnsicht reste pure). E14 : texte riche de la palette (fmt : *gras* _ital_ ~barré~ `code` lien @mention) en éléments React
  (kommAnsicht textTeile, KommTeam Reich), aperçus/épinglé sans marques (ohneZeichen) ; seed « *8 Uhr* », « *14 Uhr* » comme la palette.
- E15 : Alle ouvert → lecture posée PUIS fil relu (compteur Chats 5 → 4) ; barre « ungelesen » figée à l'ouverture (S.unreadFrom) ;
  monde komm : teamRechte alleGelesen marque, alleLesen rend une copie. Défilement initial : même règle que la palette (barre en haut,
  bornée par la fin) ; l'image montre la dernière bulle SOUS la saisie (artefact de la palette) — non recopié.
- E16 : au bureau .bub --fs-md / 1.45 (palette bureau team.js l.119 ; la règle téléphone l.197 sans requête l'écrasait) → « Danke! » sur une ligne.
- BANCS : team-taps 13 géométries VERT (E9 E10 E14 E15 E16 ajoutés) ; mutants e9 e10 e16 ROUGE ; E15 sans relecture → ROUGE [5,5] ;
  komm-design-10 10/10 ; vitest KOMM : 2 rouges hors KOMM (klassen .mc-frist hérité ; modern-browser sous charge, 8/8 seul) ; eslint 0.

## KOMM-DESIGN-10 · tête 3 (08.11) — dette D2, D3, D4, D6 ; D7 gardé
- D2 : KommTeam.jsx sans couleur en ligne — expéditeur par jeton --nc, « erledigt »/« Bestätigt » .km-ok, coche de ligne .km-tick(.km-gelesen).
  Restent en ligne des jetons seuls (--ab, --w, --nc), comme D1/B14.
- D3 : kommRahmen.css 5 → 1 !important (.content padding-bottom : les .content du téléphone sont en !important dans styles.js) ;
  44 → --tap, 32 → --sp-6, 4/5 → --sp-1, 999 → --sp-7, 14 → --sp-3. Restent : géométrie de la coque (113/57/22/26) et requêtes @media.
- D4 : dispoTeam.js .dt-rail*/.dt-anf* : 4/8/12/16/44 px → jetons (valeurs identiques), repli #fff retiré (--akzent-tinte défini).
- D6 : team.js 2353 → 1699 px : 654 valeurs à jeton EXACT (4 8 12 16 24 32 48 → --sp-*, 44 → --tap), hors conditions @media et
  commentaires ; porte identique au centième sur les 16 vues (rendu inchangé). Les autres px (6, 10, 14, 18…) n'ont pas de jeton.
- D7 : TeamAppRoh.jsx GARDÉ — à retirer « à la fin » (passation), Team pas fini (KOMM-9 sur les rubriques).
- BANCS : team-taps 13 géométries VERT ; porte (bandes tol. 3) = tête 2 ; vitest KOMM + team-3css : rouges hors de cette tête — klassen
  .mc-frist (hérité), modern-browser (charge, 8/8 seul), team-3css ①②③ (attend l'ancien montage Alle de TeamChat, remplacé par KommTeam
  depuis KOMM-2 ; même rouge avec le dispoTeam.js d'avant) ; eslint 0.

## KOMM-DESIGN-10 · tête 4 (08.11) — liste prioritaire de A (1–8) + team-3css
1) MJ-U1 : team.js .poll min-width:min(290px,100%) ; team-taps 320×568 (fil Dispo : scrollWidth ≤ clientWidth, compteurs dans la bulle), mutant u1.
2) Titre du fil (390, masqué) : 🔍 au ⋮ sur toute la largeur téléphone (≤ 760) ; team-taps (Alle, bloc masqué, titre entier), mutant titel.
3) Fil +32 px / carte Termin / chevron (C.rel-k4) : c'est B11 (carte « Als erledigt markieren ») — dk-profil 2,00 sans B11, 5,48 avec : toléré A.
4) schirm-rendu : ChatTermin, MaTeamHeld, TabBadges = fichiers de composants NOMMÉS → SANS_DEFAUT (exports peints, FEHLER 83) ; ⑨ : six écrans
   MA neufs nommés avec raison et banc qui les peint (MaFuerDich, ChatStatus, MaGesendet, FuerDichPlatz, HeuteHeld, SchichtFahrgemeinschaft).
5) ladewache ⑦ : KommMenue sans écouteur global — un fond React (.km-pop-schirm) sous le menu le ferme ; team-taps : vrai clic dehors ferme.
6) Contraste ≥ 4,5 (les chiffres de A sont ceux du SOMBRE) : liste, rail, fil, clair et sombre, par jetons de même teinte (--km-av-* = valeurs
   de KOMM-9 ; AVC identique à KOMM-9) ; grands avatars (xl, lg) gardent la palette. Sonde scripts/maquette/team-kontrast.mjs dans team-taps
   (390, 1440 × clair/sombre), mutant kontrast.
7) css U1 (liseré de MA bulle en sombre), U2 (panneau Info : largeur en cqw — en % dans une colonne auto, le fil tombait à 2 px à 1024–1440 ;
   ≤ 900 px de Team, panneau par-dessus le fil, container query), U3 (rangée d'envoi 44), U4 (type désactivé atténué) ; mutants u2 u3.
8) E8 création : fusion coord/komm-e8-bezug e6a6778f52 ; ＋ de la saisie = menu (Dokument · Anforderung an Mitarbeiter) → formulaire Neu
   ouvert, details.bezug.konv du fil (alle | brett | dispo_gruppe | gruppe:<uuid> ; DM : sans source) ; kommAnsicht anforderungBezug,
   dispoAnsicht anforderungEntwurf({ bezug }). Bancs : komm-design-10 E8, team-taps 1440.
team-3css ①②③ RÉÉCRITS sur le montage KommTeam (un montage, nurLesen explicite qui atteint l'écran, ligne Alle une fois) ; mutant nurLesen={false} → 2 rouges.
BANCS : team-taps 13 géométries VERT ; vitest KOMM + anforderungen + e8 + schirm-rendu + ladewache + team-3css : 1 rouge, klassen .mc-frist (hérité) ;
eslint 0. Porte (bandes tol. 3, KOPF=auf) : dk-profil 5,48 ; hausses dues au contraste (sous seuils) : dk-mitteilungen 5,77, ph-antraege 8,09, ph-mitteilungen 6,98.
## KOMM-DESIGN-9 · tête 3 (08.11) — réponses de A 11:18Z : contraste corrigé, porte officielle, ph-antraege, fusion KOMM-10
- Contraste ≥ 4,5:1 en clair (A : on corrige) : même teinte assombrie vers --tm-nacht juste assez, par jetons, dans les rubriques
  (.km-rubrik) : --km-av-0…11 (AVC = var(--km-av-i, --tm-av-i) ; la liste des chats garde la palette, KOMM-10), heures et compteurs
  dorés, « offen », « in 4 Std. », bouton or du Profil, ABT_FARBE du Postfach. Le portrait 64 px garde sa couleur (grand texte, 3,4 ≥ 3).
  Banc T5 : 0 texte des rubriques sous le seuil, clair 1920 et sombre 390/1440/1920 (restent : chats, rail, fil = KOMM-10).
- ph-antraege : le seed mentait (tausch : einsatzleiter seul) ; standard réel sonder.antrag_tausch inclut chefin → « Schicht-Tausch »
  revient dans « Du entscheidest », la règle dit « Einsatzleitung oder Geschäftsführung ». En-tête aligné sur l'image.
- .km-name → .km-profilname (une règle globale .km-name à 800 mettait le nom en gras). Banc km-* de KOMM-10 : lit toutes les .css de komm/.
- Porte OFFICIELLE (KOPF=auf, bandes 120 + tol 3), base → ma tête 512b → après fusion KOMM-10 et contraste :
  dk anf 1,99/1,99/5,46 · antr 3,54/1,96/5,28 · aufg 1,37/1,37/2,49 · chats 2,08/2,04/4,49 · cockpit 3,81/3,78/5,76 · einst 1,24/1,24/3,68
  · mitt 2,29/1,96/5,72 · post 2,11/1,98/4,37 · profil 1,98/1,92/6,52 ROUGE ; ph anf 4,22/4,11/5,39 · antr 5,39/3,63/6,71 · aufg 2,40/2,62/3,17
  · chat-offen 8,39/8,33/8,32 · chats 4,02/3,83/4,75 · mitt 4,33/4,45/7,78 · post 5,26/5,52/5,95.
  dk-profil : fil de droite (KOMM-10) 32 px plus haut que l'image, carte Termin plus étroite, chevron (bandes y=240–840, dy +32 → −132).

## KOMM-DESIGN-9 · tête 4 (08.11) — E8 branché sur B.ks3 adf873092b (270500)
- AnforderungenPanel : `quelle` de team_anforderungen_lesen → « Schwarzes Brett · 4 von 8 », « Unterweisung Gleisbereich · 2 von 5 »
  (anforderungUnterzeile, kommRubriken.js) ; sans quelle ou n/m null : l'ancienne ligne. Seed komm-r7/r8 : quelle au format du serveur.
- RESTE (pas à moi) : la création dans le chat (KommTeam.jsx, ＋ → « Anforderung an Mitarbeiter ») ne pose pas encore
  details.bezug.konv → KOMM-10, sinon les nouvelles demandes n'auront pas de source. Le serveur 270500 n'est pas dans ma branche.
- kommRubriken.css : plus aucun px (trait = thin, media 40em). Banc komm-design-9.test.js (E3/E4/E8/D1/contraste/seed), 6/6.
- Porte officielle : dk-anf 5,45 · ph-anf 5,33 · ph-antr 6,71 · dk-mitt 5,72 (inchangés). vitest 964/965 (.mc-frist) ; eslint 0.
- Tête 5 : fusion coord/komm-e8-bezug e6a6778f52 (B.ks3, 270500 définitif ; amène aussi komm-serveur-2 de B). Conflit LIENS-LAUF-4.json --ours puis liens.mjs + leser-anker-poser.mjs. Banc E8 + mutants (M1 code muté → rouge, vérifié).
- Tête 6 : fusion base 0b072c4552 ; verdict k4 — pied Benachrichtigungen : la ligne Vorschau prenait 44 px (cible tactile en hauteur de ligne) → 18 px, cible 44 gardée par ::after (team-taps vert) ; officiel ph-mitt 7,78 → 6,95, dk-mitt 5,72.
- Tête 7 (B5, étape 1) : markiert.js (team_markierte_lesen / markieren / entmarkieren, garde nurAnsicht, monde komm en mémoire sans serveur), Einstellungen › Markierte Nachrichten vivant (sous-vue, Entfernen), seed 2 marquées. Banc komm-markiert 7/7, mutants (garde nurLesen retirée, démo → serveur) rouges. RESTE : prop nurLesen/toast de KommTeam.jsx:754 (jeton) — défaut nurLesen=true, donc rien n'est lu tant qu'elle manque ; « Markieren » dans le menu d'un message (KommTeam.jsx Blase) ; B4 bloqué (p_profil uuid ↔ maId).
- Tête 8 (B5 complet, jetons A L754→780, L170, L216, L257 sur place, KommTeam.jsx 851 lignes inchangé) : Einstellungen reçoit nurLesen/toast ; menu de la bulle « Markieren / Markierung entfernen » (MarkierenEintrag.jsx, source déduite de la forme : alle / gruppe / Ganzes Team gruppe.js / dm), défaut fermé. Banc komm-markiert 10/10 ; mutants rouges : Blase défaut false, MarkierenEintrag défaut false, appel L170 sans nurLesen, garde nurAnsicht, démo→serveur. Démo vérifiée : marquer → liste (3).
- Tête 9 (B4 préparé contre p_ma « ma:<id> », 270700) : postfachAktionen.js (Check-in-Protokoll, correction à quatre yeux = Vorschlag, un AUTRE Prüfer übernimmt/verwirft ; Schulungen zuweisen/archivieren ; garde nurAnsicht ; monde komm en mémoire, aucun appel), sous-vue PostfachAktionen.jsx (bouton « ⋮ Aktionen » du Postfach, absent en Nur-Ansicht), seed postfachAktionen. Banc komm-postfach-aktionen 8/8 ; mutants rouges : garde korrigieren retirée, démo qui applique sans Prüfung, auteur qui décide, défaut nurLesen=false. RESTE : jeton KommTeam.jsx:752 (PostfachPanel nurLesen/toast ; sans lui, bouton caché) ; sha de B 270700 à fusionner.

## KOMM-DESIGN-10 · tête 2 (08.11) — E9, E10, E13–E16 ; QUICK 7 rendu (fusion locale 8af76ac805, non poussée)
- E9 : le rail défile (lui seul) jusqu'à l'onglet actif à chaque rubrique / bloc montré. E10 : au téléphone, pastille de 34 px (image) dans une
  cible de 44 (bord transparent haut/bas, fond au rembourrage) ; libellé actif --fs-sm.
- E13 : aperçu « Eingänge » + « · <Abteilung> » (team_eingaenge_lesen rend `abteilung` ; libellés CHAT_ABTEILUNGEN passés par KommTeam,
  kommAnsicht reste pure). E14 : texte riche de la palette (fmt : *gras* _ital_ ~barré~ `code` lien @mention) en éléments React
  (kommAnsicht textTeile, KommTeam Reich), aperçus/épinglé sans marques (ohneZeichen) ; seed « *8 Uhr* », « *14 Uhr* » comme la palette.
- E15 : Alle ouvert → lecture posée PUIS fil relu (compteur Chats 5 → 4) ; barre « ungelesen » figée à l'ouverture (S.unreadFrom) ;
  monde komm : teamRechte alleGelesen marque, alleLesen rend une copie. Défilement initial : même règle que la palette (barre en haut,
  bornée par la fin) ; l'image montre la dernière bulle SOUS la saisie (artefact de la palette) — non recopié.
- E16 : au bureau .bub --fs-md / 1.45 (palette bureau team.js l.119 ; la règle téléphone l.197 sans requête l'écrasait) → « Danke! » sur une ligne.
- BANCS : team-taps 13 géométries VERT (E9 E10 E14 E15 E16 ajoutés) ; mutants e9 e10 e16 ROUGE ; E15 sans relecture → ROUGE [5,5] ;
  komm-design-10 10/10 ; vitest KOMM : 2 rouges hors KOMM (klassen .mc-frist hérité ; modern-browser sous charge, 8/8 seul) ; eslint 0.

## KOMM-DESIGN-10 · tête 3 (08.11) — dette D2, D3, D4, D6 ; D7 gardé
- D2 : KommTeam.jsx sans couleur en ligne — expéditeur par jeton --nc, « erledigt »/« Bestätigt » .km-ok, coche de ligne .km-tick(.km-gelesen).
  Restent en ligne des jetons seuls (--ab, --w, --nc), comme D1/B14.
- D3 : kommRahmen.css 5 → 1 !important (.content padding-bottom : les .content du téléphone sont en !important dans styles.js) ;
  44 → --tap, 32 → --sp-6, 4/5 → --sp-1, 999 → --sp-7, 14 → --sp-3. Restent : géométrie de la coque (113/57/22/26) et requêtes @media.
- D4 : dispoTeam.js .dt-rail*/.dt-anf* : 4/8/12/16/44 px → jetons (valeurs identiques), repli #fff retiré (--akzent-tinte défini).
- D6 : team.js 2353 → 1699 px : 654 valeurs à jeton EXACT (4 8 12 16 24 32 48 → --sp-*, 44 → --tap), hors conditions @media et
  commentaires ; porte identique au centième sur les 16 vues (rendu inchangé). Les autres px (6, 10, 14, 18…) n'ont pas de jeton.
- D7 : TeamAppRoh.jsx GARDÉ — à retirer « à la fin » (passation), Team pas fini (KOMM-9 sur les rubriques).
- BANCS : team-taps 13 géométries VERT ; porte (bandes tol. 3) = tête 2 ; vitest KOMM + team-3css : rouges hors de cette tête — klassen
  .mc-frist (hérité), modern-browser (charge, 8/8 seul), team-3css ①②③ (attend l'ancien montage Alle de TeamChat, remplacé par KommTeam
  depuis KOMM-2 ; même rouge avec le dispoTeam.js d'avant) ; eslint 0.
- Tête 10 (verdict 76dedf795d, une tête ; fusion claude/komm-design @ 37bddecc18 d'abord ; jetons A 12:28Z sur KommTeam.jsx, 875 lignes inchangé) :
  1) MJ-B5a : appui long ≈ 450 ms sur la bulle (langDruck.js) + ⌄ visible sous (hover:none), cible 44 par ::after (blasenMenue.css, #id devant team.js:743) ;
  2) MJ-B5b : BlasenMenue.jsx — à sa place s'il tient, sinon au-dessus de la bulle près du bas, toujours borné à .msgs (défilement intérieur ; replacé au redimensionnement du fil) ;
  3) Einstellungen : « Markierte Nachrichten » absente sous nurLesen ; 4) MarkiertListe nurLesen = true par défaut ; 5) Entfernen → markiertEntfernen (même chemin que le menu, l'état connu suit) ;
  6) Échap ferme le menu (sans masquer le bloc du haut) ; l'état connu est oublié à la déconnexion / au changement de compte (onAuthStateChange).
  Contraste : A 13:00Z — la liste, le rail et le fil sont à KOMM-10 (fusion claude/komm-design @ b6117e0e70) ; mes doublons retirés, les rubriques gardent kommRubriken.css. Cibles 44 (kommZiele.css) : puces de filtre (::after + air de la rangée), Einstellungen/Profil du rail 44 × 44, réactions 44 de large + ::after.
  B4 BRANCHÉ sur 270700 (fusion coord/hotfix-accueil @ 1e6414f522, contrat POSTFACH_MA) : B4.PERSON = p_ma vérifié, arguments par nom, autant que la surcharge text ; Schulungen lues par team_schulungen_lesen(p_ma) (la Verwaltung exigeait schulungen.select, 366 j). Mutants rouges : p_profil, verwaltung_lesen, argument de trop. Démo : « ⋮ Aktionen » du Postfach s'ouvre (2 check-ins, 1 à prüfen, 1 Schulung).
  Bancs : komm-markiert 10/10, komm-markiert-gerendert 5/5, komm-blasen-menue 5/5 ; T5 (8 modes, clair/sombre 390/768/1440/1920) 0 texte sous le seuil ; team-k9-ziele.mjs (cibles 390/768/1440, menu toucher 390×844 et 568×320 + souris 1440) VERT ; mutants rouges : ziele, hoch, sans appui long, sans Échap, sans ⌄ (hover:none), entrée Einstellungen, défaut MarkiertListe, Entfernen par markiertServer, oubli à la déconnexion.
## KOMM-DESIGN-10 · tête 5 (08.11) — Hintergrund 6 à 320 ; fusion claude/komm-design-9 8434f19639 (base 0b072c4552)
- dt 9bqz : pastilles de fond en grille auto-fill (cible 44, à la ligne) ; team-taps 320, mutant wand.
- Fusion KOMM-9 : conflits LIENS (--ours, régénéré) et KOMM.md (union) seulement ; contraste : mes jetons (liste/rail/fil) et ceux de KOMM-9
  (.km-rubrik) cohabitent, mêmes valeurs ; A m'avait retiré le point contraste après que je l'aie livré (32e3) — à KOMM-9 de ne pas le doubler.
- BANCS : team-taps 13 géométries VERT ; vitest KOMM (+ komm-design-9, anforderungen, e8, schirm-rendu, ladewache, team-3css) : klassen .mc-frist
  (hérité) seul, modern-browser 8/8 seul ; eslint 0 ; portes liens 0 / refus-motif-leer 0 ; gate-sweep + lauf4 : 3 rouges au train —
  kontrollen ①⑦ (drehbuch, A recale) et leser-anker-poser ⑬ (ANKER-APP-A-POSER.md à régénérer : vert une fois régénéré, non posé par le lot).
- Porte (bandes tol. 3, KOPF=auf) : dk anf 4,29 antr 5,33 aufg 2,62 chats 4,37 cockpit 4,02 einst 3,00 mitt 5,45 post 3,82 profil 5,64 ;
  ph anf 5,90 antr 6,32 aufg 2,66 chat-offen 8,40 chats 4,71 mitt 6,16 post 5,42.
  Suite (A 13:12Z) : banc menu au toucher réel à 390×844, 320×568, 667×375 et 568×320 VERT (le menu se replace aussi quand il grandit — « Markieren » arrive après la lecture — et quand le fil défile) ; MJ4 : banc rouge si Einstellungen ne passe plus nurLesen à MarkiertListe (L188). Ligne « DU » d'Einstellungen : 3,39 → assombrie dans les rubriques (la règle .av.lg de KOMM-10 l'avait remise). T5 8 modes : 0 texte sous le seuil hors « 29 » (km-kopfzahl.urg, sombre, 2,25 — périmètre KOMM-10, signalé). Postfach, Anträge, Profil : 0 sous 4,5 en clair et en sombre après la fusion b6117e0e70.
  Porte officielle (bandes 120/60, tol. 3) : dk 2,72–5,78 (dk-profil 6,52 → 5,78), ph 2,89–8,62, tout sous les seuils. team-taps VERT, gate-sweep 40/40, vitest dispoteam + liens + team-3css + k7 455/455, ESLint 0, build vert. KommTeam.jsx : 884 lignes (875 + 9 de KOMM-10 à b6117e0e70), mes jetons sur place.

## Tête 6 — 08.11.2026 · preuve ⑨, E8 quelle, fusion hotfix 1e6414f522
- ⑨ / SANS_DEFAUT (ordre A 12:41Z) : mutant `return null` par entrée — ChatStatus 1, ChatTermin 1, MaTeamHeld 1, TabBadges 1 (bancs
  existants) ; MaFuerDich, FuerDichPlatz, MaGesendet, HeuteHeld, SchichtFahrgemeinschaft étaient à 0 → nouveau banc NOURRI
  modules/dispoteam/__tests__/komm-schirm-nourri (état de lecture posé, React réel) : les cinq à 1. Citation ⑨ mise à jour (même ligne).
  Composants des autres lots non touchés.
- E8 : la ligne Dispo lit `quelle` (contrat KOMM_E8) — « name · n von m », nom seul si n/m null, rien si null ; la création ne
  dépend d'aucune colonne neuve (details.bezug jsonb), repo.stellen sous try/catch → message, jamais d'écran blanc.
- Fusion coord/hotfix-accueil 1e6414f522 (LIENS : le nôtre). D7 laissé en place.
- BANCS : portes 0 / 0 ; lauf4 + gate-sweep + KOMM : mêmes 3 rouges hérités (kontrollen ①⑦, leser-anker-poser ⑬) ; klassen .mc-frist (1b).
- Tête 11 : fusion claude/komm-design @ 63c9c7c8a2 (KOMM-10 + hotfix 1e6414f522, demandée par A 13:15Z) ; liens relancés. vitest 463/463, team-k9-ziele VERT, gate-sweep vert, ESLint 0. 270700 en production (A 13:30Z) : B4 déjà branché par nom, rien à changer.

## Tête 7 — 08.11.2026 · liste A 13:12Z / 13:25Z
- K10-1 : la bulle d'un sondage prend 290 + rembourrage (bornée par son max-width) → .poll 290 à 390/1440, place dispo à 320/768.
- U1 : sondage dans MA bulle — couleur héritée de la bulle, méta et lien de ma bulle ; 0 texte sous seuil, clair et sombre.
- E8L (jeton L194, sur place) : « Anhang » de la bande des types ouvre le menu Dokument | Anforderung ; en tête de la bande (568 défilait).
- U3 : « Senden » de l'Umfrage 44. Contrastes : DU (.av.lg reprend la teinte assombrie), pastille d'en-tête sombre, bouton or.
- D7 : TeamAppRoh supprimé + entrée DEV ; komm-rubriken réécrit (fichier remis → rouge, import roh/ → rouge). TeamChat garde L34/L44.
- MJ3 : gruppen-ui ⑦ suit la bande dans KommTeam « Neuer Chat » (bande retirée → rouge). 270800 : 22023 affiché (banc).
- Taps mutants : k10, k10u1, k10u3, k10av, e8l, source-L194 → ROUGE. Portes 0/0 ; rouges hérités ①⑦ ⑬ .mc-frist.
- Tête 12 : réserve dt (844×390) — au toucher, les boutons du menu de la bulle font 44 (réactions rapides 44 × 44 en rangée qui passe à la ligne, Anheften/Markieren 44 de haut) ; team-k9-ziele mesure l'étendue réelle pixel par pixel (au lieu de 9 points, trop indulgents de 2 px), 844×390 au toucher dans ① et ②, boutons du menu et réactions contrôlés au toucher ; mutant (tailles du menu ôtées) ROUGE (40 défauts). Fusion claude/komm-design @ 88b7690e47 (KOMM-10 aligné), liens relancés.
- Tête 13 (en cours, 817f0bfa31) — listes A 14:22Z → 15:08Z :
  FAIT : k4 ti4p (réactions compactes à la souris, 44 au toucher) ; B4 Schulungen durci (filtre archivées, p_ma, garde ; 3 mutants rouges) ; rollen-inventar (plus de nom de profil dans KommRubriken/kommRubriken : ordre ALLE_PROFILE, « bei dir » par abteilungEmpfaenger ; mutant rouge) ; W4 (repli Aushänge = catalogue ; schreiben.chat_anheften au registre SERVER du banc, Saat 240000 ; mutant rouge) ; wortlaut-459 vert (PostfachAktionen → JosanWahl ; KommTeam par KOMM-10, 38f6e29885 fusionnée) ; datumfeld ③ (DatumFeld dans ChatTermin et PostfachAktionen) ; flex-zeilen (plancher .ter-form-zeit .cst-label) ; audit-knopf : motifs sur ChatTermin ×2 et KommRubriken ×4 ; banc de temps ① à la règle C (5 passes, médiane des p90, zeitbaenke, mutant ?bremse=30 — PAS ENCORE JOUÉ).
  ÉCRIT, PAS ENCORE JOUÉ : dt svvg — en-tête du fil et onglets du rail à 44 (::after), texte indicatif sur une ligne (kommZiele.css) ; banc team-k9-ziele ③.
  RESTE : h5cg cibles (Neuer Chat, links.menue, bell.alle, Ich Foto/OK, 844×390 : set.push, Archivierte, set.markiert, anf.erinnern, post.aktionen, saisie ; push.vorschau à 390) ; ⌄ sur l'heure dans MA bulle de sondage ; carte Termin +15 px à 320 ; charte premium (A 15:05Z) ; liste du vitest complet.
  PAS À MOI (signalé) : audit-knopf KommMenue:55, KommTeam:266/269 (KOMM-10), HeuteHeld:57/58 (1b) ; rollen-inventar todo/teamAufgabenAnsicht.js:31/43 (komm-2, entrée coordinatrice) ; familie17 « 57 domaines » (chat_gruppen, ma-gruppen-nachweis).
- Tête 14 (RECYCLE, 675bf5a1bf + ce commit) — passation pour la fenêtre suivante :
  FAIT et VERT : banc de temps ① (règle C : 5 passes, médiane des p90 2,3–2,6 ms sur 7 runs, max isolé 16,0 ; mutant ?bremse=30 → 30,0 ROUGE comme voulu ; une passe qui chevauche la minute — le fil se repeint à la minute, ⑥ — est refaite) ; zeitbaenke dans vite.config.js. team-k9-ziele ① (réactions compactes à la souris 19 de large, ≥ 44 au toucher) et ② (menu au toucher à 5 tailles) VERTS ; ③ placeholder sur une ligne VERT (320 : 44/44, 844×390 : 36/36, 1440 : 42/42) ; rail ≥ 44 aux 3 tailles VERT.
  ROUGE ③ (cause trouvée, pas encore corrigée) : l'en-tête du fil est RECOUVERT par la barre de l'app — header.mainbar sticky 0–61 px, z 40 ; .chead 49–102 à 320×568 (12 px dessous), 55–100 à 844×390 (6 px dessous ; la barre « angeheftet » team.pin 100–129 juste dessous). Étendue des boutons 44×36 (320) et 44×38 (844×390). Le bon correctif est la position du cadre Team sous la barre (kommRahmen.css / cadre, voir avec KOMM-10), pas la taille des boutons. Sonde : scratchpad geo.mjs (rects de mainbar / chead / pin / back).
  RESTE : h5cg (Neuer Chat, team.links.menue, team.bell.alle, Ich « Foto hochladen » et « OK », à 844×390 set.push, Archivierte, set.markiert, anf.erinnern, post.aktionen, saisie ; push.vorschau 18 à 390) — étendre ③ de team-k9-ziele ; ⌄ sur l'heure dans MA bulle de sondage (.m.me .bub .poll) ; carte Termin +15 px à 320 ; charte premium (A 15:05Z) ; portes KOMM sur coord/train-ecrans-1 @ b407e4ae23 ; rouges du vitest complet (A les envoie depuis l'arbre d'intégration).
  AJOUTS A 15:37Z (reçus après le RECYCLE, pour la fenêtre suivante) :
  1) créer src/components/ZeitFeld.jsx sur le modèle EXACT de src/components/DatumFeld.jsx : il RECOUVRE l'input natif type="time" (value/onChange inchangés), affichage palette « 14:30 Uhr », 44 de haut, jetons, focus/erreur/désactivé, clair et sombre ; l'utiliser dans PostfachAktionen (type="time" de la correction) et ChatTermin (Uhrzeit, L76) ; banc + mutant (un input time nu → rouge), comme agenten-datumfeld ③.
  2) en-tête du fil sous la mainbar (kommRahmen.css:6) : corrigé par KOMM-10 → fusionner sa tête (dccd… puis la suivante), puis rejouer team-k9-ziele ③.
  3) bandes d'onglets à 320 sans « … » ni fondu : débordement avec fondu ou défilement visible, comme la palette (à KOMM-9).

## KOMM-11 · tête 1 (08.11) — reprise de KOMM-9 (ef0dfec714) ; tête KOMM unique du train
- Fusion claude/komm-design dccd293274 puis ca054d44b0 (cadre Team sous la mainbar, .qr 44, backticks team-sombre).
- ZeitFeld (src/components/ZeitFeld.jsx + zeitFeld.css) : calque de DatumFeld sur l'input time natif (value/onChange inchangés), « 14:30 Uhr »,
  « Uhrzeit wählen » à vide, 44, focus, erreur (fehler/aria-invalid), éteint, horloge palette visible en sombre. Branché : PostfachAktionen
  (Richtige Uhrzeit), ChatTermin (Uhrzeit), DispoTeamPanel ×2. Import sur la ligne de DatumFeld (ancres inchangées). Banc komm-zeitfeld ①–④ ;
  mutants (input time nu, horloge sombre ôtée) ROUGES. Inventaire premium 1–3 fermés (JosanWahl, DatumFeld, ZeitFeld).
- qualitaet.js : TEAM_KOLLISION_CSS avant BREITE_FEIN_CSS ; KommRubriken : repli schreiben.anschlaege = SCHREIB_BEREICHE.anschlaege.standard.
  Banc komm-11 ; mutant (ordre ancien) ROUGE.
- Porte officielle (bandes 120/60, tol 3) sur ZeitFeld : dk 2,69–5,72 · ph 2,89–8,28, tout sous 6/11.
- dispoteam-modern-browser ① : VERT seul sur ma tête ET sur b407+ma tête (worktree) — à rejouer chez A.
- vitest dispoteam+chat 1072/1073 : komm-aller-retour ⑥ attend MA-DESIGN-B1 (vert sur l'arbre d'intégration, KOMM-10).
- RESTE : onglets 320, h5cg, ⌄ sondage MA, Termin 320, inventaire 29–40.
- KOMM-11 · têtes 2–8 (GEL levé, accès complet) — dernière 160f4e5528 :
  FAIT : W4 (littéral = catalogue, komm-11 ② + mutant) ; fusions fix-suite-w faa82f275e et train-ecrans-1 (jusqu'à c32ee43143+) ; Plan.jsx → DatumFeld ;
  onglets 320 (fondu de la bande, gemeinsam/ueberlauf.js) ; inv. 29 (couloir du J), 30 (bande avant les outils à 768) ; R3/h5cg au toucher
  (team-k9-ziele ④) ; rond ⌃ entier ; 33 (voile sombre) ; 37 (Aktionen à 44) ; 38 (schulDatum) ; Q32 = B10 tenu par banc ; 39 (usePlatzhalter) ;
  40 (Push sur une ligne) ; 36 (fondu des types ; les types grisés = arten, pas un droit) ; ⌄ de mon sondage (heure sous le sondage) ; Termin à 320 ;
  31 (avatars oklch : teinte gardée, 4,6:1). Chaque point : section team-taps + mutant ROUGE. audit-knopf déjà vert.
  PORTE (ma tête = train-ecrans-1 + KOMM) : dk 2,80–5,93 · ph 2,81–8,48. team-taps complet VERT, team-k9-ziele VERT, modern-browser ① VERT.
  SIGNALÉ : le mutant k10av de team-taps était VERT déjà avant moi (banc sans dents) ; le banc avatar de KOMM-11 le remplace pour les avatars.
- KOMM-11 · tête A+B (08.11, le propriétaire 19:26Z + recette finale) — fusion train-ecrans-1 (75132ff4d8 et suite) :
  (B) team.zeile.menue : .rowmenu 44 × 44 au téléphone (encombrement 24 gardé) ; team-taps rowmenu + mutant ROUGE.
  (A) Team plein écran automatique au bureau (≥ 761 × 600, KommVollbild.jsx, <html data-komm-voll>) : barre latérale, Kopfleiste (tablette
  comprise) et bande masquées ; « Zurück » + pastilles cloche / autres modules en tête de la colonne de gauche ; Échap sort sauf menu, fenêtre ou
  bloc du haut ouverts (bloc du haut : preventDefault) ; « Vollbild » revient ; sessionStorage ; téléphone inchangé. team-taps vollbild (1440,
  1280, 768, 390) + mutant ROUGE. Porte : dk-cockpit mesuré dans l'état « Zurück » (l'image dessine la coque) 4,39 ; dk-profil 6,09 (5,93
  avant : la sortie et ses pastilles ne sont pas sur la palette) — SIGNALÉ, borne non touchée.
  le propriétaire (fil) : renommer un groupe — ⋮ du fil → « Gruppe umbenennen » (Verwalter, absent en lecture seule), fenêtre existante de TeamGruppen
  (team_gruppe_umbenennen) ; team-taps umbenennen + mutant ROUGE.
  SIGNALÉ : team-k9-ziele ② « Markieren » au toucher instable (rouge aussi sur eeac3fd701 rejoué, vert 2/2 ensuite).
  Responsive (balayage 761×600 → 3440×1440, renommage 320×568 → 844×390) : sous 1280 la sortie prend sa rangée au-dessus du titre (761 :
  titre écrasé à 11 px avant) ; ≤ 1020 la marge forcée de .content annulée (Team décalé de 16 avant). team-taps vollbild + 1024, contrôle
  « responsive » (Team bord à bord, titre entier, pas de recouvrement) + mutant vollbildtitel ROUGE. team-taps 13 tailles VERT ; recette
  master/qm/material 360/390/414/1440 : 168 cas, 0 rouge.
- KOMM-11 · tête 88d20b05a6 (train 32ad29fb78 fusionné) : k9 CIBLE stabilisé (2 images ; réactions menu fermé ; cibles du menu ≥44, libres, dans
  la fenêtre ; mutants ohnewarten / menuraus ROUGES ; 5/5 VERT). K-1 Dispo-Team au clavier : en-tête replié au focus, marge 8 (liste 126 px, 24
  avant) ; banc css-mobil/komm-dt-panel-tastatur.mjs + mutant dtkopf ROUGE. dk-profil 5,98 (6,09) : Profil actif sans pastille, légende 2 lignes,
  bouton photo 83 % (4,52:1), pastilles teintées ; team-taps profil + mutant ROUGE. Porte dk 2,92–5,98 · ph 2,79–8,48 ; team-taps 13 tailles VERT.
  SIGNALÉ : css-mobil/team-v39-responsive.mjs ROUGE partout (« kein-team », .dt-tab-rahmen absent) — banc périmé, hors de ces commits.
- KOMM-11 · Mitteilungen → Team (ORDRE DE LE PROPRIÉTAIRE 08.11 23:52Z, « Mitteilungen löschen partout… Team le remplace ») :
  menu (NAVG msgs retirée), Zentrale (carte/onglet msgs retirés, textes « Mitteilungen » ôtés), accueil (KPI + lien « Neue Mitteilungen »
  retirés) ; toute cible {view:"msgs"} (go, cloche, avis, recherche, liens, URL, écran mémorisé) → Team › Postfach (App : setView pendant
  le rendu, ligne `const view=sitzung.ansicht;` intacte) ; l'ancien contenu (semaine, MitteilungenZentrale « Team · Postfach », DispoChatFaeden,
  DispoPosteingang, MsgsView) rendu par portail dans la colonne du milieu de Team ; non-lu porté par l'entrée Team (altZaehler.showroom).
  Aucun droit retiré (allow intact ; tout profil msgs a showroom, vérifié au banc), aucune donnée touchée ; App.jsx 22520.
  Banc scripts/maquette/komm-mitteilungen-team.mjs (1440/1024/390) VERT ; mutants eintrag / ohneteam ROUGES. Bancs mis à jour (raison citée) :
  komm-team-ersetzt, warteschlange (montage), bauD (KPI), zentralen-g1, c5 (socle : msgs retirée + doit rester absente), dispoteam-schirme.
  Défaut trouvé en route : DispoChatFaeden restait sous view==="msgs" (aurait disparu) — corrigé, le banc de montage l'exige.
- KOMM-11 · tête 945c2df102 (+ train 389210703d) — Mitteilungen NULLE PART (précision d'A : « Team = juste le Chat ») : le portail est retiré ;
  MitteilungenZentrale / DispoPosteingang / MsgsView ne sont plus montés (le bloc view==="msgs" d'App reste à l'identique, jamais rendu :
  toute cible msgs → Team). Team › Postfach : une ligne MA → Abteilung ouvre son fil (DispoFaden) dans la colonne du milieu, lisible et
  répondable (champ « Antwort an den Mitarbeiter »). Rail : « Benachrichtigungen ». warteschlange revient à l'original ; komm-team-ersetzt
  suit. Banc komm-mitteilungen-team réécrit (①–⑦) VERT 1440/1024/390 ; mutants eintrag / ohneteam / mz ROUGES. vitest ciblé 195 fichiers verts.
- KOMM-11 · tête ddc36b085a (+ train 06444d2cad) — AUDIT DE PARITÉ d'A (prime sur le « Mitteilungen nulle part » précédent) :
  rien ne se perd. Rubrique « Anfragen » du rail de Team : App y rend par portail l'ancienne vue msgs entière (file des Anfragen avec
  réponse sur place — Abwesenheiten, Anträge, Kraftstoff, Material, LN, Unterkunft, Stellungnahmen —, onglet Nachrichten : Baustellen-
  Chat, Posteingang, MsgsView + Schwarzes Brett), sans le tableau « N warten » ; toute cible msgs → Team › Anfragen. MsgsView restait
  sous view==="msgs" : corrigé (banc warteschlange). Anträge : clic → l'Antrag cliqué (ligne marquée, focalisée) ; rangés par service
  décideur ; compteur = ce que je décide. Émoticônes par Abteilung (abteilungIkonen.js de fix-team d420ad643b). KommTeam : Sprachnachricht
  (enregistrer/écouter), pièce jointe ouvrable, Lesebestätigung, citer, retirer avec motif, Als Aufgabe übernehmen. Vollbild : un seul
  compteur, prénoms ou « N Mitglieder », sortes non permises absentes. Bancs + mutants : komm-mitteilungen-team (eintrag/ohneteam/
  verloren), komm-antraege-team (liste), komm-abteilung-ikonen (initialen), komm-team-paritaet (mic/anhang/zitat), tous ROUGES ; team-taps
  390/1440 VERT ; vitest ciblé 306 fichiers (2 corrigés : n301 portails justifiés, title sur bouton désactivé). App.jsx 22520, KommTeam 884.
- KOMM-11 · tête 0fdae14b9d (+ coord/apres-komm ae343c7ed2 fusionnée) — (a) rail visible au bureau (team-taps kopf réécrit, mutant railweg) ;
  GÊNES : Uhrzeit Aufgabe/Erinnerung, Erinnerung « Für mich », Verweis ouvrable (komm-team-paritaet ⑥⑦, mutant verweis) ; relevé
  PROFILE-LAUF-4 sans l'entrée msgs (profile.test ② VERT) ; Sprachnachricht/Anhang : composants d'APRÈS-A montés, doublons retirés ;
  Vollbild ⑤ : Ganzes Team relu à l'ouverture et à l'arrivée de l'annuaire. Captures côte à côte maquette | app (412, 1440, monde réel
  et komm) : RAPPORTS/KOMM-11. team-taps 1440/1024/412/390 VERT.
- 09.11 ~02:45Z · KOMM-11 · PREMIUM (ordre de le propriétaire ~00:20Z, relayé par A 02:12Z) : non-lus avec liseré et fond teinté, heure accentuée ;
  lignes Postfach et intertitres Anträge colorés par service (--c) ; titres encre, sous-titres légers ; cartes de rubrique et bulles
  ombrées ; bureau et téléphone, clair et sombre. team-taps 4 tailles VERT, team-v39 14 tailles VERT, bancs komm VERT. Porte palette :
  dk-mitteilungen 6,13 % ROUGE « écart voulu, ordre de le propriétaire 09.11 ~00:20Z » (aucune borne montée), dk-profil 5,99 %, téléphone ≤ 9,74 %.
  Captures avant | après : RAPPORTS/KOMM-11/premium.
- 09.11 ~02:50Z · KOMM-11 · A 02:31Z : au bureau (≥ 1024), sans choix gardé, le bloc du haut est MONTRÉ (recherche + puces comme la maquette),
  téléphone masqué, choix gardé par appareil prioritaire ; le bilan planFolger « Aus dem Wochenplan abgeleitet … » (data-typ="plan") n'est
  pas rendu dans Team. team-taps 1440/1024/390 VERT, mutant kopfbureau ROUGE ; komm-kopf-bureau.test VERT (①②③).
- 09.11 ~04:25Z · KOMM-11 · PREMIUM 2 (A 04:05Z) : en-tête du fil en dégradé de sa couleur, ligne active teintée avec liseré, rail en
  pastilles colorées par rubrique, bulles des autres auteurs liserées de leur couleur, intertitres de jour et puces du compositeur soignés.
  Bureau et téléphone, clair et sombre. team-taps 4 tailles VERT, team-v39 14 VERT, komm-mitteilungen-team VERT. Porte palette : écart voulu
  consigné. design.klassen-existieren ROUGE à cause de maB3/TankBelegAkte (venu du train, hors KOMM).
  Captures : RAPPORTS/KOMM-11/premium2.
