# TEAM-CHAT — écarts prototype ↔ dépôt, phase 1 livrée, phase 2 proposée

Lot `team-chat` · B.dispo · 07.11.2026 · branche `coord/team-chat` (depuis `coord/hotfix-accueil` d813a7632).
**Phase 1 = HOTFIX** (décision de Wilfrid, bus 07:02Z) : front seul, aucune migration, aucune règle d'accès changée ; le déploiement est décidé par A.
Prototype : v6, puis v7 (canal « Alle Mitarbeiter », §1 ligne 49 et §1bis).
Source : prototype B.design v6 validé par Wilfrid (artefact privé, données d'exemple MA-1 … MA-12, BS-0xx).
Base mesurée : la messagerie Dispo-Team en prod (lot dispoteam-modern ec72fab80 + migrations 20261106140000 … 150400).

Légende de la colonne **Où** :
- **EXISTE** : déjà dans `src/modules/dispoteam` (et son serveur) — l'onglet Team le montre tel quel.
- **FAIT (P1)** : ajouté dans ce lot, interface seule.
- **UI** : faisable sans serveur (affichage, ou réglage gardé sur CET appareil) — pas encore fait, lot P1b.
- **SERVEUR** : demande une table, une colonne, une RPC ou un stockage → phase 2, migrations à numéroter par A.
- **DÉCISION** : une règle déjà tranchée s'y oppose ; il faut A / C (et Wilfrid) avant tout code.

## 1. Écarts fonction par fonction

| # | Fonction du prototype | Où | Ce qui existe / ce qu'il faut |
|---|---|---|---|
| 1 | « Team » remplace « Showroom », 1er onglet de Kommunikation | FAIT (P1) + jeton | `TeamChat.jsx` prêt ; le branchement est la DEMANDE App.jsx (§4). L'id de vue reste `showroom` → `roles.js` inchangé, droits inchangés. |
| 2 | Deux colonnes : chats à gauche, conversation à droite | FAIT (P1) | `DispoTeamPanel modus="tab"` : la même messagerie en pleine page (sans modale ni « Schließen »). Mobile : une colonne, la liste ou le fil (règles existantes). |
| 3 | Bulles vertes (moi) / blanches (l'autre) | FAIT (P1) | `.dt-tab .dt-mein .dt-blase` sur `--st-ok` (jetons seuls, sombre compris). |
| 4 | Couleur par personne dans les groupes | UI | Couleur tirée d'une empreinte stable de la kennung (même idée que `kennungsId`). |
| 5 | Canal « Ganzes Team », visible de tous | EXISTE (renommé) | C'est le fil `gruppe:dispo` (membres = comptes Dispo actifs, serveur 20261106150100). Dans l'onglet il s'appelle « Ganzes Team » ; dans la fenêtre Dispo-Team il reste « Dispo ». |
| 6 | Groupes au choix (« Neue Gruppe », Dispo, Einsatzleitung…) | SERVEUR | Un seul groupe fixe aujourd'hui. Il faut des canaux nommés + membres (P2-1). |
| 7 | Messages directs | EXISTE | `state:dispomsgs` + garde 20261106150400, haken, zugestellt/gelesen. |
| 8 | Recherche dans la liste | EXISTE | `dt-suche` (nom, profil). |
| 9 | Puces Alle / Ungelesen / Gruppen | FAIT (P1) | `teamFiltern` (modern.js) : filtre de la liste, rien d'enregistré. |
| 10 | Puce « Aufgaben » (fils avec tâche/question ouverte) | UI | Calculable sur les messages chargés (aufgabe non erledigt, frage sans réponse). |
| 11 | Archiver / épingler un chat / marquer non lu | UI | Réglage de CET appareil (clé sous `josan.dispoteam.`, préfixe admis par f49dc4e13). |
| 12 | Mettre en sourdine | EXISTE (groupe) · SERVEUR (DM) | Groupe : `dispo_gruppe_stumm`. DM : pas de sourdine serveur (P2-9). |
| 13 | Types Nachricht, Empfehlung, Verweis, audio | EXISTE | DM et groupe. |
| 14 | Types Frage, Aufgabe, Erinnerung | EXISTE (DM) · DÉCISION (groupe) | DM : oui. « Ganzes Team » : refusés par `dispo_gruppe_senden` — décision coordination 06.11 (« jamais Aufgabe, Frage, Erinnerung » en groupe). Le prototype les veut partout → à trancher (P2-2). |
| 15 | Dringend | EXISTE (DM) · SERVEUR (groupe) | Le contenu du groupe a une liste blanche (text, art, titel, verweis, zitat, audio) : pas de `dringend`. |
| 16 | Aufgabe : échéance, « zuweisen » dans un groupe | EXISTE (DM) · SERVEUR (groupe) | Lié à 14. |
| 17 | Réponses rapides sur Frage, case « erledigt », Erinnerung quittée | EXISTE | `antworten`, `aufgabeErledigt`, `erinnerungAbsagen`. |
| 18 | Citer (réponse citée) | EXISTE | `zitat` (DM et groupe). |
| 19 | Réactions | EXISTE | DM et groupe ; marque « vue » sans e-mail (m-k, e4391dc8c). |
| 20 | Coches de lecture, info de lecture | EXISTE | `Haken`, `gruppeInfo` (« Gelesen von … · Zugestellt an … »). |
| 21 | « schreibt … », en ligne / vu à | EXISTE | Présence et `schreibt` (canal). |
| 22 | Séparateurs de jour | EXISTE | `mitTagen`. |
| 23 | Mise en forme *gras* _italique_ ~barré~ `code` | FAIT (P1) | `textTeile` + `TextMitFormat` : nœuds React, jamais de HTML ; le texte enregistré ne change pas. |
| 24 | Mentions @ (affichage) | FAIT (P1) | `@Nom` en évidence. |
| 25 | Mentions @ (sélecteur, cloche « Erwähnungen ») | UI (sélecteur) · SERVEUR (cloche) | La cloche d'une mention dans un groupe doit partir du serveur (P2-7). |
| 26 | Modifier un message | DÉCISION + SERVEUR | « KEIN Bearbeiten » (modern.js, Wortlaut 06.11). Il faut une RPC avec fenêtre, trace Verlauf, et la mention « Bearbeitet » (P2-3). |
| 27 | Supprimer pour tous | EXISTE (sous condition) | `zuruecknehmen` (fenêtre et motif, DM et groupe). Le prototype n'a ni fenêtre ni motif → si on les enlève : DÉCISION. |
| 28 | Supprimer pour moi | UI | Masquer sur CET appareil. |
| 29 | Transférer | UI (copie) · SERVEUR (mention « Weitergeleitet ») | Une copie peut s'envoyer comme nouveau message ; le marqueur demande un champ (P2-8). |
| 30 | Épingler un message (barre en haut) | SERVEUR | Partagé par tous → colonne/table (P2-4). |
| 31 | Favoris (étoile) | UI | CET appareil. |
| 32 | Pièces jointes : document, photo | EXISTE | `ChatAnhang`, `prepFile` (≈ 2,5 Mo), `DATEI_ARTEN`. |
| 33 | Appareil photo | UI | `<input capture>` sur le même envoi. |
| 34 | Glisser-déposer | UI | Même envoi. |
| 35 | Messages vocaux | EXISTE | `AudioAufnahme`, `AudioBlase`, `audioSpeichern`. |
| 36 | Contact (carte) | SERVEUR | Nouveau type de contenu (P2-8). |
| 37 | Sondage | SERVEUR | P2-5. |
| 38 | Rendez-vous (Termin, Zusagen) | SERVEUR | P2-5. |
| 39 | Statut 24 h (« Status ») | SERVEUR | P2-6. |
| 40 | Info personnelle (Verfügbar, Auf der Baustelle…) | EXISTE | `MeinStatus` / `statusSetzen` (`STATUS_SCHNELL`, `STATUS_DAUER`). |
| 41 | Recherche dans un chat | UI | Sur les messages chargés. |
| 42 | Nouveau chat | EXISTE | La liste de l'équipe. |
| 43 | Fond du fil au choix | UI | CET appareil. |
| 44 | Cloche : tous les messages reçus | EXISTE (mesuré) · SERVEUR (sourdine) | DM : chaque message, toutes les sortes, part à la cloche de chaque destinataire (`nachrichtenRepository.js:49-55` → `dmGlocke`, `logic.js` ; seule exclusion : un compte de test). Groupe : chaque message, pour chaque membre sauf l'auteur (`20261106150100` l.187-193, `notification_upsert`) — **sauf un membre qui a mis le groupe en sourdine** : il n'a alors ni push NI ligne de cloche. Pour que la cloche reçoive tout même en sourdine, il faut changer `dispo_gruppe_senden` (SQL → hors hotfix, P2-11). |
| 45 | Cloche : filtres Alle / Ungelesen / Aufgaben | UI (module notifications) | Hors `dispoteam` : lot à part sur la cloche. « Erwähnungen » → P2-7. |
| 46 | Bandeau « activer les notifications » seulement s'il est désactivé | FAIT (P1) — à confirmer par C | `TeamPushHinweis.jsx` (pas PushEinladung) : visible si `getPushStatus()` = « inaktiv » (bouton Aktivieren, `subscribeToPush`) ou « verweigert » (où l'autoriser) ; caché dès « aktiv », et quand l'appareil ne peut pas (pas de support, pas de service worker, chaîne pas prête). Pas de « Später » enregistré : « × » cache pour la séance ; **aucune clé écrite** → la clé de l'accueil MA reste intouchée (le risque M1 que garde `push-einladung-team-m1`). Le banc M1 (`push-einladung-team-m1`, sur le train) refuse le MOT « PushEinladung » dans tout fichier de `modules/dispoteam` : les commentaires de TeamChat.jsx et TeamPushHinweis.jsx ne le contiennent plus (MJ-T1, verdict C.rel-dt 20261107T072329Z) ; il est vert sur la tête -t24. C a ADMIS le bandeau (verdict 072329Z) : l'esprit « aucun écran Dispo ne monte l'invite » cède à la demande plus récente de Wilfrid. |
| 47 | Appels audio / vidéo | — | Retirés du prototype : rien à faire. |
| 49 | Canal « Alle Mitarbeiter » (v7 : tous les MA, Dispo ET Baustelle, épinglé au-dessus de « Ganzes Team », « N Dispo · M Baustelle · alle sehen alles ») | ABSENT — DROITS (phase 2) | Mesuré (§1bis) : aujourd'hui un MA Baustelle n'a AUCUN accès à Dispo-Team. Le back-end existant ne le permet pas sans changer de droit → **pas montré dans le hotfix**. |
| 48 | Ancien fil Showroom (`state:showroom`) | DÉCISION | Une fois l'onglet remplacé, les anciens posts ne sont plus affichés (données gardées). Options : lecture seule en archive, ou import dans « Ganzes Team » (serveur). |

## 1bis. Mesure des droits — « Alle Mitarbeiter » (v7)

Question : les MA Baustelle ont-ils accès à Dispo-Team aujourd'hui ? **Non**, à aucune couche :

| Couche | Constat (d813a7632) |
|---|---|
| Fil de groupe (serveur) | `dispo_gruppe_mitglied` exige `p.role = 'disposition' and aktiv` (`supabase/migrations/20261106150100_dispoteam_gruppe.sql:61-73`) ; `dispo_gruppe_lesen` / `_senden` / `_vermerken` passent par lui. Un MA (role Mitarbeiter) n'est pas membre : il ne lit ni n'écrit. |
| Messages directs (serveur) | La garde `state:dispomsgs` ne laisse lire/écrire que `p.role = 'disposition' and aktiv` (`20261106150400_dispoteam_dispomsgs_garde.sql:77` et `:148`) ; la lecture MA est fermée (banc dispoteam-dispomsgs-garde-pglite ⑤). |
| Écran | `DispoTeamKopf` (présence, distribution, fil de groupe) n'est monté que dans `function Dispo(props)` (`src/legacy/App.jsx:3983`, montage `:5577`) ; l'app MA ne le monte pas. |
| Liste des vues | La vue `showroom` (future « Team ») n'est que dans les listes des profils Dispo (`src/lib/roles.js:222-339`). |

Conclusion : « Alle Mitarbeiter » demande d'ÉLARGIR les destinataires et les règles d'accès (un canal lisible et écrivable par les comptes MA, le montage côté app MA, la liste des vues MA) → **hors hotfix**, phase 2 avec SQL de droits (Opus, relecture C.aud-droits, règle droits-fuites étendue) : P2-12. Ce qui touche déjà tous les MA aujourd'hui, c'est le Schwarzes Brett (Aushänge) — un affichage, pas un fil de discussion ; il peut servir d'appui à la conception P2-12, pas de substitut.

## 2. Phase 1 livrée (interface seule)

- `src/modules/dispoteam/components/DispoTeamPanel.jsx` : `modus="tab"` (pleine page, deux colonnes, titre « Team », pas de modale, pas d'Échap) ; « Ganzes Team » ; puces ; `TextMitFormat` dans les bulles (DM et groupe). La fenêtre (`modus="fenster"`, défaut) garde son rendu.
- `src/modules/dispoteam/components/TeamChat.jsx` : l'onglet ; charge la messagerie en différé (lazy), lit présence/groupe/distribution tenus par `DispoTeamKopf`.
- `src/modules/dispoteam/modern.js` : `textTeile`, `TEAM_FILTER`, `teamFiltern`.
- `src/styles/dispoTeam.js` : `.dt-tab`, `.dt-chips`, `.dt-erwaehnung` (jetons seuls).
- `src/modules/dispoteam/components/TeamPushHinweis.jsx` : le bandeau des notifications (ligne 46) ; `DtIcon` gagne `glocke`.
- Banc `src/modules/dispoteam/__tests__/team-chat-tab.test.jsx` (12 cas) : ROUGE sur d813a7632, VERT sur la branche.
- Aucune migration, aucune ligne d'App.jsx / roles.js / styles.js, aucune règle d'accès, aucun nouvel appel serveur.
- Le retrait du montage PushEinladung de la fenêtre Team (patch de 1a788214b, déjà accepté) est repris en tête de branche, sinon l'onglet monterait l'invite.

## 3. Phase 2 proposée (rien posé — migrations à numéroter par A)

Même modèle que 20261106150100 : tables en RLS fermée, accès par RPC `security definer` qui vérifient l'appartenance (`auth.uid()`), révoquées pour `anon`/`PUBLIC`, chaque geste avec sa ligne de Verlauf (jamais le texte). Bancs droits-fuites à étendre à chaque objet.

| Id | Objet | Proposition | Dépend de |
|---|---|---|---|
| P2-1 | Canaux nommés | `dispo_kanal` (id, name, erstellt_von, archiviert) + `dispo_kanal_mitglied` ; les RPC du groupe prennent un `kanal_id` (`gruppe:dispo` devient le canal « Ganzes Team », membres = tous les comptes Dispo actifs, non modifiable). | — |
| P2-2 | Types en groupe | Ouvrir `frage`, `aufgabe` (+ `zugewiesen_an` membre), `erinnerung` (+ `sichtbar_ab`), `dringend` dans la liste blanche de `dispo_gruppe_senden`. | DÉCISION #14 |
| P2-3 | Modifier | `dispo_nachricht_bearbeiten` (DM via la garde dispomsgs, groupe via la table) : auteur seul, fenêtre bornée, ancien texte gardé, code Verlauf `dispo_nachricht_bearbeitet` (+ libellé `aktionen.js`). | DÉCISION #26 |
| P2-4 | Épingler | `angeheftet_am`, `angeheftet_von` (groupe) ; DM : champ dans la garde. | — |
| P2-5 | Sondage, Termin | `dispo_umfrage` / `dispo_umfrage_stimme` ; `dispo_termin` / `dispo_termin_zusage`. | P2-1 |
| P2-6 | Statut 24 h | `dispo_status_beitrag` (texte seul d'abord, `ablauf = +24 h`, purge planifiée), lu par les comptes Dispo actifs. | — |
| P2-7 | Mentions | Jeton `@[kontoId]` dans le texte ; le serveur crée la cloche « Erwähnung » pour le compte mentionné s'il est membre. | P2-1 |
| P2-8 | Contact, transfert | Champs `kontakt` (kontoId d'un membre) et `weitergeleitet` dans la liste blanche du contenu. | — |
| P2-9 | Sourdine DM | `dispo_dm_stumm` (par personne et interlocuteur) ; le push la respecte. | chaîne rappels-push |
| P2-11 | Cloche en sourdine | `dispo_gruppe_senden` : la ligne de cloche part aussi aux membres en sourdine, seul le push est retenu (la sourdine ne coupe que le son). | — |
| P2-12 | « Alle Mitarbeiter » | Un canal `alle` dont les membres sont TOUS les comptes actifs (Dispo + MA Baustelle) : RPC dédiées, lecture/écriture par appartenance, aucun accès aux fils Dispo ; montage côté app MA ; vue MA ; en-tête « N Dispo · M Baustelle ». **SQL de droits** : Opus, C.aud-droits, droits-fuites. Questions à trancher : qui écrit (tous ou Dispo seule), modération, données personnelles. | P2-1, DÉCISION |
| P2-10 | Showroom | Archive lecture seule de `state:showroom` dans l'onglet, ou import vers « Ganzes Team ». | DÉCISION #48 |

## 4. DEMANDE de jeton App.jsx (pour A — PAS appliquée)

But : l'onglet « Team » en tête de KOMMUNIKATION, à la place du Showroom. **L'id de vue reste `showroom`** : `roles.js` ne change pas (les profils qui avaient le Showroom ont Team ; mêmes droits que Dispo-Team, vérifiés par le serveur). `DispoTeamKopf` reste monté (présence, distribution, fil de groupe). 5 lignes changées, compte de lignes inchangé (22520).

1. `src/legacy/App.jsx:388` — ajouter en fin de ligne :
   - avant : `… import DispoTeamKopf from "../modules/dispoteam/components/DispoTeamKopf.jsx"; …` (ligne existante, inchangée)
   - après : la même ligne + ` import TeamChat from "../modules/dispoteam/components/TeamChat.jsx";`
2. `src/legacy/App.jsx:3459` — avant :
   `["KOMMUNIKATION",[["wa","WhatsApp",I.send],["unbest","Bestätigungen",I.clock],["durchfuehrung","Durchführung",I.check],["msgs","Mitteilungen",I.mail],["antr","Anträge",I.inbox],["abwesenheiten","Abwesenheiten",I.users]]],`
   après :
   `["KOMMUNIKATION",[["showroom","Team",I.chat],["wa","WhatsApp",I.send],["unbest","Bestätigungen",I.clock],["durchfuehrung","Durchführung",I.check],["msgs","Mitteilungen",I.mail],["antr","Anträge",I.inbox],["abwesenheiten","Abwesenheiten",I.users]]],`
3. `src/legacy/App.jsx:3500` — avant : ` ["TEAM",[["konto","Mein Konto",I.user],["showroom","Showroom",I.chat]]]];` · après : ` ["TEAM",[["konto","Mein Konto",I.user]]]];`
4. `src/legacy/App.jsx:6136-6139` — avant :
   ```
           {view==="showroom"&&<ShowroomView account={props.account} drole={drole} toast={props.toast} demoOn={props.demoOn}
             dispoProfiles={props.dispoProfiles} setDispoProfiles={props.setDispoProfiles}
             dispoMsgs={props.dispoMsgs} setDispoMsgs={props.setDispoMsgs}
             showroom={props.showroom} setShowroom={props.setShowroom}/>}
   ```
   après (4 lignes) :
   ```
           {view==="showroom"&&<TeamChat account={props.account} drole={drole} toast={props.toast}
             dispoProfiles={props.dispoProfiles} setDispoProfiles={props.setDispoProfiles}
             dispoMsgs={props.dispoMsgs} onListe={props.dispoMsgsAnzeigen}
             go={go} data={data}/>}
   ```

5. `src/legacy/App.jsx:18135` — sans cela ESLint casse (`'ShowroomView' is defined but never used`) : ajouter en fin de ligne, sans en créer une :
   - avant : `function ShowroomView({account,drole,toast,dispoProfiles,dispoMsgs,setDispoMsgs,showroom,setShowroom}){`
   - après : la même ligne + `   // eslint-disable-line no-unused-vars -- 07.11 team-chat : plus monté (onglet Team) ; retrait avec la DÉCISION #48`

Essai à blanc (arbre jetable, ces 5 changements sur ee2a8f33e, RIEN commité) : App.jsx 22520 lignes ; ESLint App.jsx EXIT=0 ; `npm run build` EXIT=0 ; bancs qui citent le menu / « Showroom » / KOMMUNIKATION (12 fichiers, dont lauf4/ecran-schirmnamen, ecran-schritte, leser-anker, agenten-responsive-kommunikation) : EXIT=0, 217/217. Plus large (dispoteam, lauf4/ecran-*, leser-anker, antraege, rechte : 109 fichiers) : 1174 passed, 1 rouge = `rechte/rollen-inventar-wache` ①, **identique sur d813a7632 sans le jeton** (7 entrées déjà rouges en prod, dont `dispoteam/logic.js:55-56 AUFGABE_GEBER` et `_dispo_dispomsgs_master_weg`) — pas causé par le branchement.

À vérifier par A avant le jeton : le menu ne contient pas un banc qui fige l'ordre de KOMMUNIKATION ou la présence de « Showroom » (libellé, ancre `showroom`) ; `ShowroomView` (App.jsx:18135) devient du code mort — à retirer dans un lot séparé, avec la DÉCISION #48. Un écran Dispo sans `DispoTeamKopf` n'aurait ni présence ni fil de groupe à jour.

## 5. Ce que ce lot ne touche pas

Droits d'accès (aucune politique, aucune RPC, aucune liste de vues) ; `droits-fuites` inchangé ; aucune donnée réelle (bancs en `example.test`) ; ni nom ni logo de messagerie tierce dans le code ou les textes.

---

## 6. PHASE 2 — côté Mitarbeiter (prototypes v8, v9, v10) — PROPOSITION, rien codé

Ajouté le 07.11.2026 (bus 07:13Z et 07:34Z). **Aucun code de phase 2 avant l'accord de A.** Base mesurée : tête -t24 (9954be8f7). Tout reste en allemand (Wilfrid : pas de traduction, pas de bouton « Übersetzen » ; `ttFor` existe mais n'est pas appelé dans ces écrans).

### 6.1 Ce qui existe déjà côté MA — mesuré

Le dépôt a DÉJÀ une messagerie MA ↔ bureau, distincte de Dispo-Team : le module `src/modules/chat`.

| Demande | Existe ? | Où |
|---|---|---|
| Un fil par Baustelle/Schicht où le MA est PLANIFIÉ, avec les planifiés | OUI | `chat/logic.js:256 maBaustellen(data, name, heute)` et `:351 wochenFaeden(week)` — même id de fil des deux côtés (`baustelleKonvId`) ; écran MA `chat/components/MaChatSchichten.jsx`, écran bureau `chat/components/DispoChatFaeden.jsx`. |
| Archivage automatique à la fin | OUI (par les dates du planning) | `chat/logic.js:255` : un fil est « archiviert » si TOUTES ses journées sont passées ; l'écran MA sépare `abtAktiv` / `abtArchiv` (`MaChatSchichten.jsx:193-194`). À vérifier en lot : l'écriture est-elle refusée dans un fil archivé (lecture seule stricte), côté MA ET côté bureau. |
| Écrire à une Abteilung | OUI (8 services) | `chat/logic.js:555 CHAT_ABTEILUNGEN` : Einsatzleitung, Lohnbuchhaltung, Kraftstoff, Materialwirtschaft, Fuhrpark, Verwaltung, LN-Management, Unterkunft — chaque service = une liste de `drole` (`rollen`). Garde de droits : banc `rechte/c15/c15-e19-chat-abteilungen-pglite`. |
| Abteilungen de v9/v10 absentes de la liste | NON | Disposition, Bauleitung, Personal, Büro (et « Lager » ≈ Materialwirtschaft). Il faut leur `drole` (Disposition = quels profils ? Bauleitung = `teamleiter` ?) → DÉCISION de rôles. |
| Le fil MA ↔ Disposition historique | OUI | `state:msgs` (Mitteilungen), gardé intact par `chat/repository.js:7`. |
| Statut 24 h | PARTIEL | Dispo-Team : `STATUS_DAUER` = 1 Stunde / heute / « bis ich es ändere » (`dispoteam/modern.js:128`), côté Dispo seulement ; pas d'expiration serveur, pas côté MA. |
| Cloche « tous les messages » côté MA | À MESURER | Les fils `chat:konv:*` ; Sakra-Kanal et décisions Urlaub/Krank : sans cloche aujourd'hui (constat B.design v10). |
| Bandeau notifications « seulement si désactivé » côté MA | NON | L'accueil MA a `PushEinladung` (rythme D5) — règle différente ; à aligner (DÉCISION, banc team-m1 et épingle D5 en jeu). |
| Ponts « Senden & beantragen » | OUI, chacun dans son module | LN : `ln/repository.js:71 / :295 einreichen({key, fileId, fname, wer, quelle, dateien, zeitraum, baustelle})` ; Tankbeleg : `belegEinreichen` (`kraftstoff/components/KraftstoffAnfrage.jsx`, `MeineAnfragen.jsx`) — exige une Kraftstoff-Anfrage et une transaction ; Abwesenheit : `abwesenheit/repository.js:119 abwesenheitTor.erfassen({ neu, schreibe, akteur })` ; Sonstige-Anträge : `antraege/repository.js sonstigeAntraegeRepository`, `antraege/aktionen.js:27 sonstigeAktionen`. |
| Onglet chat de l'app MA | OUI (à remplacer) | `src/legacy/App.jsx:19915` (onglets MA : heute, plan, stunden, **chat**, material, antr, …) → JETON App.jsx. |

### 6.2 Demandes v8 / v9 / v10 → manque et dépendance

| # | Demande (Wilfrid) | Ce qui manque | Dépendance |
|---|---|---|---|
| M1 | Écran Team MA (v8/v9) qui REMPLACE l'onglet chat MA | L'écran (UI) sur le module `chat` existant, gros boutons, tout en allemand | JETON App.jsx (L19915 + montage) |
| M2 | Une ligne par Abteilung : Disposition, Bauleitung, Einsatzleitung, Lager, Fuhrpark, Personal, Büro (+ LN-Management, Kraftstoff, Lohnbuchhaltung en v10) | 4 services sans rôle défini (Disposition, Bauleitung, Personal, Büro) | DÉCISION des rôles par Abteilung ; puis `CHAT_ABTEILUNGEN` + garde c15-e19 étendue (droits) |
| M3 | Chat par Baustelle planifiée = planifiés + Bauleitung, visible côté Dispo | La Bauleitung n'est pas dans le fil (seulement les planifiés) | Lien planning (existe) + rôle Bauleitung (M2) + droit de lecture/écriture du fil pour ce rôle |
| M4 | Archive automatique en lecture seule à la fin de la Baustelle, des deux côtés | Lecture seule STRICTE (refus d'écrire) à prouver/serrer ; « fin » = dernière journée planifiée (pas une date de fin de Baustelle) | Lien planning ; si refus serveur : garde côté stockage (droits) |
| M5 | Frage Ja/Nein/Ich übernehme, Aufgabe « Erledigt melden », Erinnerung « Gesehen », Rendez-vous « Zusagen », réponses rapides, carte « Dringend » | Types structurés dans les fils `chat:konv:*` (aujourd'hui texte/pièce) ; Rendez-vous = nouveau | Format du message (liste blanche) + bancs ; Rendez-vous → P2-5 |
| M6 | Vocal, photo | Pièce jointe : existe (`ChatAnhang`) ; vocal MA : à brancher sur `dispoteam/audio` | Stockage audio côté MA (bucket, droits) |
| M7 | Statut 24 h (« vor X Std. · noch Y Std. sichtbar ») | Expiration + purge serveur ; côté MA | P2-6 (table, `ablauf`, purge planifiée) |
| M8 | « Alle Mitarbeiter » (v7/v8) | Canal pour TOUS les comptes | P2-12 (SQL de droits, C.aud-droits, droits-fuites) |
| M9 | v10 : TOUT passe par Team, « Senden & beantragen » ; traitement sur l'écran HABITUEL | Formulaires dans Team qui APPELLENT les ponts existants (§6.1) ; la réponse de l'écran de traitement revient dans le fil + cloche + « Meine Anträge & Belege » | Ponts : `lnRepository.einreichen`, `belegEinreichen`, `abwesenheitTor.erfassen`, `sonstigeAntraegeRepository` ; le RETOUR (statut → fil) demande un événement par flux |
| M10 | v10 côté Dispo : fil « Eingänge von Mitarbeitern », lecture seule, « Empfang automatisch bestätigt », lien vers l'écran habituel | Le fil (nouveau) et l'accusé automatique | Droit du fil (QUESTION) ; source = les dépôts des ponts, pas une copie du contenu |
| M11 | v10 côté MA : « Zu erledigen » en tête de l'accueil (Schicht bestätigen, LN fehlt, Tankbeleg fehlt, Aushang, Wochenplan gesehen, Verfügbarkeit KW, Material-Rückgabe, Checkliste « 3 von 5 ») | Un agrégateur de tâches sur l'accueil MA | Chaque signal existe-t-il ? (Schicht = bestaetigung ; LN fehlt = ln ; Aushang = anschlaege ; Material-Rückgabe = material) — à mesurer ; accueil MA = `smart/components/LageMitarbeiter.jsx` |
| M12 | v10 : Sakra-Kanal (Funktion 150), message épinglé, messages ciblés Baustelle/Schicht | Épinglage, ciblage | P2-4 (épingler) ; QUESTION cloche Sakra |
| M13 | Cloche pour tout (Sakra, décisions Urlaub/Krank) | Les cloches manquantes | `notificationsRepository.sende` aux points de décision (abwesenheit, antraege) ; sans SQL si client, sinon migration |

### 6.3 Questions ouvertes (à trancher avant le code)

1. **Kraftstoff** : un Tankbeleg exige aujourd'hui une Kraftstoff-Anfrage et une transaction préalables (`belegEinreichen`). Garder cette contrainte (le formulaire Team choisit l'Anfrage) ou permettre un Beleg « libre » (alors : règle Kraftstoff à changer, relecteur Kraftstoff) ?
2. **Cloche** Sakra-Kanal et décisions Urlaub/Krank : qui reçoit quoi, avec quelle priorité ? (Wilfrid : « tout va à la cloche ».)
3. **Droit du fil « Eingänge »** côté Dispo : qui le voit (toute la Disposition, ou seulement l'Abteilung qui traite) ? Un droit dédié (`role_permissions`) ou les droits des écrans de traitement ?
4. **Rôles d'Abteilung** : Disposition, Bauleitung, Personal, Büro → quels `drole` ? (Bauleitung est-elle `teamleiter` ?)
5. **Fin de Baustelle** : la dernière journée planifiée (ce que fait le code) ou une date de fin portée par la Baustelle ?
6. **Bandeau notifications côté MA** : remplace-t-il le rythme D5 de l'accueil MA (PushEinladung, épinglé par les bancs rappels-push), ou s'ajoute-t-il à l'écran Team seulement ?
7. **« Alle Mitarbeiter »** : qui écrit (tous, ou la Disposition seule) ? modération ?

### 6.4 Découpage proposé en lots (ordre, fenêtres, migrations à demander à A, relecteurs)

| Lot | Contenu | Serveur / migrations (numéros par A) | Jeton | Relecteur |
|---|---|---|---|---|
| T2-a « Team MA, écran » | M1 + M5 (sans Rendez-vous) + M6 photo + carte Dringend + bandeau (selon Q6) — UI sur le module `chat` existant, en allemand | aucune (si M5 tient dans la liste blanche actuelle ; sinon une petite migration de format) | App.jsx L19915 + montage | C.rel-dt + B.design (Wilfrid) |
| T2-b « Abteilungen » | M2 + M3 (Bauleitung dans le fil) | extension de la garde c15-e19 si les droits sont serveur | — | **C.aud-droits** (droits), Opus |
| T2-c « Archive stricte » | M4 : écriture refusée dans un fil archivé, des deux côtés | garde serveur si le stockage le permet | — | C.aud-droits |
| T2-d « Statut 24 h » | M7 (Dispo et MA) | P2-6 : `dispo_status_beitrag` + purge planifiée | — | C.rel-dt |
| T2-e « Senden & beantragen » | M9 : formulaires LN, Tankbeleg (Q1), Urlaub/Krank, Vorschuss, Schicht-Tausch, Sonstiges → ponts existants ; retour de statut dans le fil | aucune pour l'aller (les ponts existent) ; le retour : événement par flux (peut-être migration) | — | relecteur de chaque module touché (ln, kraftstoff, abwesenheit, antraege) |
| T2-f « Eingänge » (Dispo) | M10 + accusé automatique | selon Q3 : droit dédié (SQL de droits) | — | C.aud-droits |
| T2-g « Zu erledigen » | M11 sur l'accueil MA | aucune si chaque signal existe (à mesurer en tête de lot) | peut-être (accueil MA) | C.rel-dt |
| T2-h « Cloches » | M13 (+ P2-11 sourdine) | client si possible ; sinon migration | — | C.rel-dt |
| T2-i « Alle Mitarbeiter » | M8 = P2-12 | **SQL de droits** (canal pour tous les comptes) | App MA (montage) | **C.aud-droits**, Opus, droits-fuites étendu |
| T2-j « Rendez-vous, sondage, épingler » | M5 Rendez-vous, M12, P2-4/P2-5 | P2-4, P2-5 | — | C.rel-dt |

Fenêtres : T2-a seul d'abord (visible, sans serveur) ; T2-b/T2-c ensemble (même garde) ; T2-e après réponse à Q1 ; T2-f et T2-i jamais sans C.aud-droits. Chaque lot : branche `coord/team-<lot>` depuis la tête de prod du jour, RENDU avec ROUGE→VERT, droits-fuites, patch-id.

### 6.5 v11 et v12 (bus 07:43Z, 07:55Z) — ce qui change dans la phase 2

v11 = écran MA épuré ; v12 = pièces jointes par chat, « Für dich », tri par échéance, finition. Tout reste en allemand. Rien codé.

| # | Décision (Wilfrid) | Effet sur la phase 2 | Existe / manque · dépendance |
|---|---|---|---|
| V11-1 | Accueil MA = carte « Heute » (Baustelle du jour) + chats ACTIFS seulement ; « Archiviert » en haut de la liste | Remplace M11 « Zu erledigen » sur l'accueil : les tâches vont dans « Für dich » (V12-3) | Baustelle du jour : `maBaustellen` (existe) ; archive : existe (§6.1) · UI seule (T2-a) |
| V11-2 | Barre du bas : Chats · Für dich · ＋ (Senden & beantragen) · Mitteilungen | Navigation de l'écran Team MA | UI seule (T2-a) ; remplace l'onglet chat MA → JETON App.jsx L19915 |
| V11-3 | Écrire à une Abteilung = « Neue Nachricht » ; l'Abteilung n'apparaît dans les chats qu'une fois la conversation commencée | Liste des chats = fils existants seulement | `CHAT_ABTEILUNGEN` (existe) ; manquent Disposition, Bauleitung, Personal, Büro (Q4) · T2-b |
| V11-4 | Plus de réponses rapides dans les chats ; les boutons DANS les messages restent (Ja/Nein, Bestätigen…) | M5 réduit : seulement les boutons de type | Types structurés dans `chat:konv:*` · T2-a (si liste blanche suffit) |
| V11-5 | ＋ de la barre : LN, Tankbeleg (CONFIRMÉ ici), Urlaub, Krank, Vorschuss, Schicht-Tausch, Gespräch, Problem melden, Sonstiges | M9 confirmé, liste fixée | Ponts existants (§6.1) · T2-e |
| V11-6 | « Material anfordern » = INFORMATION seule pour le Lager ; la vraie demande de matériel et la Kraftstoff-Anfrage ne passent PAS par Team | Pas de pont vers `material` ni vers `KraftstoffAnfrage` ; un message d'information au service Materialwirtschaft | Message ordinaire au fil d'Abteilung (existe) · T2-e |
| V11-7 | Côté MA : « Empfangsbestätigung » ; côté Dispo : fil « Eingänge von Mitarbeitern » lecture seule, inchangé | Libellé de l'accusé | T2-f (droit du fil, Q3) |
| V12-1 | ＋ DANS un chat = pièces jointes (Dokument, Kamera, Galerie), jamais d'Anträge | Deux ＋ distincts : celui du chat (fichiers) et celui de la barre (Anträge) | Pièces jointes : `ChatAnhang` (existe) ; Kamera : `<input capture>` · T2-a |
| V12-2a | Chat Kraftstoff → pièce « Tankbeleg », tout type de fichier | Le fichier part comme Tankbeleg | `belegEinreichen` exige une Anfrage + transaction (Q1, toujours ouverte, et V11-6 sort l'Anfrage de Team) → **conflit à trancher** : un Tankbeleg sans Anfrage = règle Kraftstoff changée (relecteur Kraftstoff) · T2-e |
| V12-2b | Chats LN-Management et Sakra-Kanal → pièce « Leistungsnachweis », **PDF seulement**, refus avec message pour tout autre fichier | Contrôle du type à l'envoi | Existe dans le module LN : `src/lib/dokument/nurPdf.js:54 PDF_ACCEPT` (utilisé par `LnPostfach.jsx:931`, `SakraLnBereich.jsx:253`) — le refus doit aussi être côté pont (`lnRepository.einreichen`), pas seulement `accept=` · T2-e |
| V12-3 | « Aufgaben » → « **Für dich** », vues **Offen** / **Gesendet** (suivi Gesendet → Empfangen → Antwort) | « Offen » = rappels à traiter ; « Gesendet » = mes envois et leur état | Offen : agrégateur des signaux (Schicht, LN fehlt, Tankbeleg fehlt, Checkliste, Aushang, Verfügbarkeit, Rückgabe) ; Gesendet : état renvoyé par chaque pont · T2-g + T2-e |
| V12-4 | Tri par ÉCHÉANCE, 3 groupes : Dringend (en retard ou < 6 h), Heute & morgen, Später ; étiquette Überfällig / in X Std. / heute HH:MM / morgen / date ; la carte « Heute » compte les retards | Calcul côté client à partir d'une échéance par point | **SERVEUR** : une échéance par rappel, recalculée dans le temps (lot Opus, migration à demander à A) — sans elle, le client ne peut que deviner · **T2-k (nouveau)** |
| V12-5 | Finition : police **Inter**, avatars d'Abteilung en couleurs douces, boutons en pastilles | Thème de l'écran Team (MA et Dispo) | **Inter doit être AUTO-HÉBERGÉE** : la CSP n'admet que `font-src 'self' data:` (`public/_headers:57`) et le banc `lauf4/ecran-netz.test.js:46` bloque `fonts.googleapis.com` (et le chargement depuis Google pose un problème de protection des données). Fichier de police dans `public/`, licence OFL · T2-a ; couleurs en jetons (`--…`), règle de `dispoTeam.js` |

Questions nouvelles :
8. **V12-2a contre V11-6** : un Tankbeleg envoyé depuis Team sans Kraftstoff-Anfrage — la règle Kraftstoff change-t-elle (Beleg « libre » rattaché après coup), ou le chat Kraftstoff choisit-il une Anfrage existante ?
9. **V12-4** : qui porte l'échéance de chaque rappel (chaque module source, ou une table commune `rappel_faellig_am`) ? et le recalcul : à la lecture (client) ou par une tâche planifiée (serveur) ?
10. **V12-5** : Inter pour tout l'écran Team (MA et Dispo), ou seulement l'app MA ? (La maison a sa propre échelle `--fs-*` ; une deuxième police change le rendu de tout le module.)

Découpage mis à jour (remplace §6.4 là où il diffère) :

| Lot | Contenu (v8 → v12) | Serveur / migrations (numéros par A) | Jeton | Relecteur |
|---|---|---|---|---|
| T2-a « Team MA, écran » | V11-1, V11-2, V11-4, V12-1, V12-5 (Inter auto-hébergée), carte Dringend, bandeau (Q6) — sur le module `chat` | aucune | App.jsx L19915 + montage | C.rel-dt + B.design (Wilfrid) |
| T2-b « Abteilungen » | V11-3, M2, M3 (Bauleitung dans le fil Baustelle) | garde c15-e19 étendue si serveur | — | C.aud-droits, Opus |
| T2-c « Archive stricte » | M4 | garde du stockage | — | C.aud-droits |
| T2-d « Statut 24 h » | M7 | P2-6 | — | C.rel-dt |
| T2-e « Senden & beantragen » | V11-5, V11-6 (Material = info), V12-2a (après Q1/Q8), V12-2b (PDF seul, refus au pont), « Gesendet » | aucune pour l'aller ; retour d'état par flux | — | relecteurs ln, kraftstoff, abwesenheit, antraege |
| T2-f « Eingänge » (Dispo) | V11-7, M10 | selon Q3 : droit dédié | — | C.aud-droits |
| T2-g « Für dich » (client) | V12-3 « Offen » et « Gesendet », V12-4 affichage (groupes, étiquettes) À PARTIR des échéances de T2-k | aucune | peut-être (accueil MA) | C.rel-dt |
| **T2-k « Échéances »** (nouveau, Opus) | V12-4 : une échéance par rappel, recalcul dans le temps | **migration à demander à A** (échéances + recalcul) | — | C.rel-dt + relecteur de chaque module source |
| T2-h « Cloches » | M13, P2-11 | client si possible | — | C.rel-dt |
| T2-i « Alle Mitarbeiter » | M8 = P2-12 | **SQL de droits** | App MA | C.aud-droits, Opus, droits-fuites |
| T2-j « Rendez-vous, sondage, épingler » | P2-4, P2-5, M12 | P2-4, P2-5 | — | C.rel-dt |

Ordre conseillé : T2-a (visible, sans serveur) → T2-b + T2-c → T2-k puis T2-g → T2-e (après Q1/Q8) → T2-f → T2-h → T2-d → T2-j → T2-i (droits, en dernier, avec C.aud-droits).

### 6.6 v13, v14, v15 (bus 08:06Z, 08:09Z) — Anforderungen, Einreichen par Abteilung, Status 24 h supprimé

Rien codé. Tout en allemand.

| # | Décision (Wilfrid) | Effet sur la phase 2 | Existe / manque · dépendance |
|---|---|---|---|
| V13-1 | Dispo : le ＋ du chat propose « **Anforderung an Mitarbeiter** », 7 types : Schicht bestätigen lassen, Leistungsnachweis anfordern, Tankbeleg anfordern, Verfügbarkeit abfragen, Aushang mit Lesebestätigung, Baustellen-Checkliste (un point par ligne), Wochenplan senden ; champs Details + **Frist obligatoire** ; destinataires = MA de Baustelle du chat (ou la personne en 1:1) | Un objet nouveau, côté Dispo ET côté MA (« Für dich », trié par Frist) | **SERVEUR** : objet `Anforderung` (type, Frist, destinataires, réponse par destinataire, nombre de relances) relié aux flux existants — Bestätigungen (`bestaetigung`), LN (`ln`), Kraftstoff (`kraftstoff`), Aushänge (`anschlaege` : aujourd'hui en KV `ANSCHLAEGE_KEY`, `anschlaege/repository.js:69`), Verfügbarkeit (à localiser : `abwesenheit/logic.js`, `bestaetigung/absenz.js`) · **T2-k** |
| V13-2 | Carte de suivi dans le chat Dispo : Frist en couleur, « X von Y erledigt », pastille par MA (erledigt / offen / überfällig), bouton « **Erinnern** » → push aux MA sans réponse + « Die Disposition hat erinnert » | Lecture de l'état par destinataire ; relance = cloche + push | État par destinataire = T2-k ; relance : `notificationsRepository.sende` (cloche, existe) + chaîne push (rappels-push) ; compteur de relances côté serveur · T2-k + T2-h |
| V13-3 | Panneau Dispo « **Anforderungen** » : toutes les demandes triées par Frist, badge rouge en retard | Vue de l'objet Anforderung | Lecture serveur T2-k ; droit : qui voit les demandes de qui (toute la Disposition ?) → **Q11** |
| V13-4 | MA : le ＋ du bas s'appelle « **Einreichen** » ; dans un chat, l'icône devient un trombone « **Anhängen** » | Libellés (remplace « Senden & beantragen ») | UI seule · T2-a |
| V13-5 | Sur un vrai téléphone : plein écran, sans cadre (le cadre n'est que la maquette) | Aucun cadre dans l'app | UI seule · T2-a |
| V13-6 | Inter partout (Dispo comprise), « via Google Fonts » | Même police MA et Dispo | **Pas via Google Fonts** : CSP `font-src 'self' data:` (`public/_headers:57`), banc `lauf4/ecran-netz.test.js:46` ; police AUTO-HÉBERGÉE (OFL) — et elle change le rendu de tout le module Dispo-Team, jusqu'ici sur la police de la maison (Q10 tranchée par Wilfrid : partout) · T2-a |
| V14-1 | « Einreichen » classé PAR ABTEILUNG (même avatar et nom que les chats) : Disposition (Problem melden, Schicht tauschen) · LN-Management (Leistungsnachweis) · Kraftstoff (Tankbeleg) · Lohnbuchhaltung (Vorschuss) · Personal (Urlaub & Freistellung, Krank melden, Gespräch) · Lager (Material, info seule) · Büro (Sonstiges) | Table fixe « envoi → Abteilung » | Abteilungen : `CHAT_ABTEILUNGEN` (LN-Management `lnb`, Kraftstoff `kraftstoff`, Lohnbuchhaltung `lohn`, Lager ≈ Materialwirtschaft `material`) ; manquent Disposition, Personal, Büro (Q4) ; ponts §6.1 · T2-b + T2-e |
| V14-2 | « Gesendet » de « Für dich » classé par Abteilung de la même façon | Groupement de la vue | UI sur l'état renvoyé par les ponts · T2-g |
| V15-1 | **Status 24 h SUPPRIMÉS** (plus d'onglet Status) ; le statut TEXTE reste (« Info » du profil, ex. « Auf BS-014 », « Verfügbar ») | **T2-d ANNULÉ (v15)** ; P2-6 sans objet ; M7 retiré | Statut texte : EXISTE côté Dispo (`MeinStatus`, `statusSetzen`, `STATUS_SCHNELL`) ; côté MA : à porter dans l'écran Team MA (UI) · T2-a |

Question nouvelle :
11. **V13-3** : le panneau « Anforderungen » montre-t-il TOUTES les demandes de la Disposition, ou seulement celles que j'ai envoyées / de mes Baustellen ? (droit de lecture de l'objet Anforderung ; et un MA ne voit que les siennes).

Questions 1-10 : inchangées, sauf Q10 (Inter) : Wilfrid dit « partout » (v13) — reste la manière (auto-hébergée, pas Google).

**Découpage mis à jour** (remplace §6.4 et le tableau de §6.5) :

| Lot | Contenu (v8 → v15) | Serveur / migrations (numéros par A) | Jeton | Relecteur |
|---|---|---|---|---|
| T2-a « Team MA, écran » | V11-1/2/4, V12-1, V12-5, V13-4/5/6 (Inter auto-hébergée partout), carte Dringend, statut texte MA (V15-1), bandeau (Q6) — sur le module `chat` | aucune | App.jsx L19915 + montage | C.rel-dt + B.design |
| T2-b « Abteilungen » | V11-3, V14-1 (table envoi → Abteilung), M2, M3 | garde c15-e19 étendue si serveur | — | C.aud-droits, Opus |
| T2-c « Archive stricte » | M4 | garde du stockage | — | C.aud-droits |
| ~~T2-d « Statut 24 h »~~ | **ANNULÉ v15** | ~~P2-6~~ | — | — |
| T2-e « Einreichen » | V11-5/6, V12-2a (Q1/Q8), V12-2b (PDF seul, refus au pont), V14-1 | aucune pour l'aller ; retour d'état par flux | — | relecteurs ln, kraftstoff, abwesenheit, antraege |
| T2-f « Eingänge » (Dispo) | V11-7, M10 | droit dédié selon Q3 | — | C.aud-droits |
| T2-g « Für dich » (client) | V12-3, V12-4 (groupes, étiquettes), V14-2, et les Anforderungen reçues (V13-1 côté MA) | aucune (lit T2-k) | peut-être (accueil MA) | C.rel-dt |
| **T2-k « Anforderungen & échéances »** (Opus) | V13-1/2/3 + V12-4 : objet `Anforderung` (type, Frist, destinataires, réponse par destinataire, relances) relié à Bestätigungen, LN, Kraftstoff, Aushänge, Verfügbarkeit ; échéance par rappel et recalcul dans le temps ; « Erinnern » | **migration à demander à A** (table(s) + RPC + droits de lecture Q11) | — | C.rel-dt + **C.aud-droits** (lecture/écriture par rôle) + relecteur de chaque flux relié |
| T2-h « Cloches » | M13, P2-11, la relance « Erinnern » (push) | client si possible | — | C.rel-dt |
| T2-i « Alle Mitarbeiter » | M8 = P2-12 | **SQL de droits** | App MA | C.aud-droits, Opus, droits-fuites |
| T2-j « Rendez-vous, sondage, épingler » | P2-4, P2-5, M12 | P2-4, P2-5 | — | C.rel-dt |

Ordre conseillé : T2-a → T2-b + T2-c → **T2-k** → T2-g → T2-e (après Q1/Q8) → T2-f → T2-h → T2-j → T2-i (droits, en dernier).

### 6.7 Réponses de Wilfrid (y8nb), v16, 64mu, v17, v18 (bus 08:24Z → 08:31Z)

**Réponses tranchées (y8nb)** — ces questions sont fermées :

| Q | Réponse | Effet sur les lots |
|---|---|---|
| Q1 / Q8 | La contrainte reste : un Tankbeleg se rattache à une Kraftstoff-Anfrage existante (`belegEinreichen`) | T2-e : aucune règle Kraftstoff changée ; le formulaire choisit l'Anfrage |
| Q2 | Cloches : oui | T2-h |
| Q4 | Abteilungen existantes seulement (`DROLE_LABEL`, `CHAT_ABTEILUNGEN`) — aucun rôle nouveau | T2-b sans migration de rôles |
| Q5 | Fin de Baustelle = dernière journée planifiée (ce que fait `maBaustellen`) | T2-c sans colonne nouvelle |
| Q6 | Même règle de bandeau MA que Dispo (v17 ci-dessous) | T2-a |
| Q7 | « Alle Mitarbeiter » : tout le monde écrit | T2-i (droits, C.aud-droits) |
| Q10 | Inter partout, auto-hébergée (CSP `font-src 'self' data:`) | T2-a |

**v16 — routage d'Einreichen** (« Häufig » / « Nach Abteilung ») :

| Demande | Abteilung (drole) | Pont existant |
|---|---|---|
| Urlaub, Krank, Gespräch, Sonstiges | Verwaltung (`verwaltung`) — **voir Q12** | `abwesenheitTor.erfassen`, `sonstigeAntraegeRepository` |
| Vorschuss | Lohnbuchhaltung (`lohn`) | antraege |
| Material anfordern (info seule) | Materialwirtschaft (`material`) | aucun (message) |
| Problem, Schicht-Tausch | Disposition (fil « Disposition ») | aucun (message) |
| LN | LN-Management (`lnb`) | `ln/repository.js einreichen` |
| Tankbeleg | Kraftstoff (`kraftstoff`) | `belegEinreichen` (Anfrage exigée, Q1) |
| « Ich bin da » / « Vor Ort 3/3 » | — | Check-in existant, aucun nouveau chemin |

Auto-relance, filtres et « Alle Überfälligen erinnern » : T2-k / T2-h.

**64mu** — Kraftstoff-Anfrage et Material-QR (sortie, retour, scan) restent **hors Team**, dans leurs écrans MA. Dans Team : Tankbeleg rattaché à une Anfrage, et « Material anfordern » pour information.

**v17 — bandeau notifications.** Caché dès que `Notification.permission === "granted"` (relu au retour sur l'onglet) ou qu'un abonnement push est actif sur l'appareil. Le bouton demande la vraie autorisation.
- Phase 1 aujourd'hui : `teamPushHinweisSichtbar` affiche seulement si le statut vaut `inaktiv` ou `verweigert`, avec `getPushStatus`. Il ne relit pas le statut au retour sur l'onglet.
- Wilfrid a vu le bandeau revenir → à vérifier sur un appareil réel (rechargement, 2e onglet). Je n'ai pas d'appareil réel dans le conteneur : **à faire par Wilfrid ou C.rel-dt**.
- Correctif proposé dans T2-a : relire au `visibilitychange`, et masquer quand `permission === "granted"` même si l'abonnement n'est pas encore relu.

**v18 — Team remplace aussi « Mitteilungen » (MsgsView).** Ce n'est **pas T2-a** : c'est un lot à part, **T2-l « Mitteilungen → Team + Schwarzes Brett »**.
- Côté Dispo, il touche la vue `msgs` de App.jsx. T2-a ne touche que l'app MA, sur le module `chat`.
- Il touche aussi le module `anschlaege` (Brett, Lesebestätigung, « Wer hat nicht gelesen », Erinnern).
- Jeton App.jsx demandé pour T2-l (à accorder par A) :
  - L3459 : retirer `["msgs","Mitteilungen",I.mail]` de KOMMUNIKATION ;
  - L5824 : la vue `view==="msgs"` reste montée. Elle n'est plus dans la barre, mais reste atteignable : `pultFaden` du Posteingang (L4466) et les liens `goto("msgs")` de l'accueil Dispo (L6357, L6385) y mènent encore. Il faut la rediriger vers Team, ou garder la route jusqu'à la DÉCISION.
  - Lignes exactes à remesurer sur la tête de base au moment du lot.
- Droits : publier au Brett reste la liste de `roles.js:1340`. Lire et publier restent séparés. L'expiration des Aushänge reste côté serveur (banc `konf2-s62-abgelaufener-aushang`). **Aucune règle d'accès changée** ; si T2-l en exige une, arrêt et signalement.
- Le serveur Lesebestätigung existe-t-il déjà ? À mesurer avant le lot. Sinon, il passe par T2-k (migration à demander à A).

**Questions encore ouvertes** (les seules) :
- **Q3** : fil « Eingänge » côté Dispo — qui le voit ? Un droit dédié, ou les droits des écrans de traitement ?
- **Q9** : échéance des rappels — portée par chaque module ou par une table commune ? Recalcul côté client ou par une tâche planifiée ?
- **Q11** : panneau « Anforderungen » — toutes les demandes de la Disposition, ou seulement les miennes / celles de mes Baustellen ?
- **Q12** : qui reçoit Urlaub/Krank ?
  - Le code fait décider `chefin`, `teamleiter` et `lohn`.
  - Le prototype v16 envoie à Verwaltung.
  - Faut-il changer le destinataire (règle d'accès, donc C.aud-droits), ou Verwaltung reçoit-elle seulement une copie ?

**Découpage** : celui de §6.6, plus T2-l après T2-a (et après T2-k si la Lesebestätigung n'existe pas côté serveur).

### 6.8 v19 (bus 08:38Z) et décision s6g1 — découpage de v18 / v19

**s6g1 (A)** : l'échéance des rappels « Für dich » est portée par le SERVEUR, dans T2-k (Opus). La sous-plage de migrations sera donnée au démarrage de T2-k. Q9 est donc fermée.

**Q12 resserrée (mesure)** : `ENTSCHEID_RECHT` (antraege/logic.js:323) fait déjà décider l'Urlaub par `verwaltung` (avec chefin, teamleiter, master, lohn). Le Krank est décidé par einsatzleiter, chefin, teamleiter et master, **sans** verwaltung. Le routage v16 « Krank → Verwaltung » n'est donc juste que pour la Krankmeldung *reçue* (message). La *décision* d'un Krank par la Verwaltung serait une règle d'accès changée : C.aud-droits, et arrêt avant toute pose.

| Lot | Contenu | Serveur | Jeton App.jsx (à remesurer sur la base du lot) | Relecteurs |
|---|---|---|---|---|
| **T2-l « Mitteilungen → Team + Schwarzes Brett »** (v18) | Fils MA (TOPICS) repris par « Disposition » et les chats d'Abteilung ; fil épinglé « Schwarzes Brett » : Aushang, Zielgruppe, Lesebestätigung, « Wer hat nicht gelesen », X von Y, Erinnern ; côté MA « Gelesen & verstanden » | Lesebestätigung : à mesurer dans `anschlaege` ; Auto-Erinnerung par T2-k ; droit de publier inchangé (`roles.js:1340`) | L3459 : retirer `["msgs","Mitteilungen",I.mail]` ; L5824 : la vue `msgs` reste montée pour `pultFaden` (L4466) et `goto("msgs")` (L6357, L6385), ou est redirigée vers Team | C.rel-dt, B.design ; C.aud-droits si un droit bouge |
| **T2-m « Anträge dans Team »** (v19, **Opus**) | Panneau Anträge : filtres, statut `statusInfo`, détail avec indication du plan, timeline ; Genehmigen / Ablehnen (motif) / In Prüfung / Rückfrage (texte jusqu'au MA) / « Im Plan tauschen » ; Vorschuss en lecture seule sans montant pour qui ne décide pas ; retour au MA (chat d'Abteilung, cloche, « Gesendet ») | Aucune migration si tous les gestes passent par l'existant (`antraegeRepository`, `tauschUmsetzen`, `vorschussAbziehen`, `SonstigeAntraegeBereich`) ; droits = `kannBearbeiten` / `ENTSCHEID_RECHT`, **inchangés** | L3459 : retirer `["antr","Anträge",I.inbox]` ; L5825 sq. : la vue `antr` (Antraege + SonstigeAntraegeBereich) devient le panneau Team, ou reste montée hors barre tant que la DÉCISION n'est pas prise | **C.aud-droits** (droits de décision), droits-fuites, Opus, relecteur antraege |

**Ordre** : T2-a → T2-b + T2-c → T2-k → T2-g → T2-e → **T2-l** → **T2-m** → T2-f → T2-h → T2-j → T2-i.
- T2-m vient après T2-e : un Antrag envoyé par « Einreichen » doit d'abord exister par le pont.
- T2-l vient après T2-k : Auto-Erinnerung.

**Un seul jeton L3459 pour T2-l et T2-m** : les deux retraits sont sur la même ligne. Je propose un jeton commun, posé par le dernier des deux lots, pour ne pas faire deux remplacements de la même ligne.

**Finition v19** (MA : heure, pastille, double cadre ; Dispo : avatars de groupe, Anforderung à une personne) → T2-a pour la part MA déjà construite, le reste avec T2-k / T2-g.

### 6.9 Les 10 décisions de la phase 2 (A uu0k, 07.11 ~09:15Z) — v22, v23, partage du travail

| # | Décision | Source | Lot |
|---|---|---|---|
| D1 | Tankbeleg seulement rattaché à une Kraftstoff-Anfrage existante (`belegEinreichen` inchangé) | y8nb Q1/Q8 | T2-e |
| D2 | Cloches : oui | y8nb Q2 | T2-h |
| D3 | Abteilungen existantes seulement, aucun rôle nouveau | y8nb Q4 | T2-b |
| D4 | Fin de Baustelle = dernière journée planifiée | y8nb Q5 | T2-c |
| D5 | Même règle de bandeau notifications côté MA et Dispo (v17 : jamais quand c'est déjà activé) | y8nb Q6 | T2-a |
| D6 | « Alle Mitarbeiter » : tout le monde écrit | y8nb Q7 | T2-i |
| D7 | Fil « Eingänge von Mitarbeitern » : visible par TOUTE la Disposition, comme aujourd'hui | uu0k a (Q3) | T2-f |
| D8 | Échéance d'une demande à un MA : fixée par la Dispo qui envoie, OBLIGATOIRE ; portée par le serveur (s6g1) | uu0k b + s6g1 (Q9) | T2-k |
| D9 | Panneau « Anforderungen » : TOUTES les demandes de la Disposition, filtre « Meine Baustellen » | uu0k c (Q11) | T2-k / T2-g |
| D10 | Urlaub et Krank par le chat : REÇUS par Verwaltung (fil d'Abteilung) ; la DÉCISION reste celle d'aujourd'hui | uu0k d (Q12) | T2-e |

**D10 mesuré, rien ne change.** « Comme aujourd'hui », c'est `ENTSCHEID_RECHT` (antraege/logic.js:323) tel quel :
- Urlaub : chefin, teamleiter, master, lohn, verwaltung ;
- Krank : einsatzleiter, chefin, teamleiter, master.

Aucune règle d'accès n'est touchée. T2-a l'applique déjà : « Einreichen » ouvre les formulaires actuels, et le fil Verwaltung ne reçoit qu'un message.

Toutes les questions de §6.3, §6.5 et §6.6 sont fermées. Q10 (Inter) : partout, auto-hébergée.

**v22 / v23 — Aufgaben depuis Team** :
- Une Aufgabe attribuée dans Team devient une Aufgabe du module (`todoFehler` / `zielSendung`). Une seule source de statut.
- Elle peut être attribuée à une Abteilung de la Dispo (`besitzerRolle`), avec « Für meine Abteilung übernehmen ».
- Panneau Aufgaben côté Dispo : Für mich · Von mir vergeben · An Abteilungen · Alle.
- Seuls les rôles `todosall` créent une Aufgabe du module.
- Côté Mitarbeiter, le mot « Aufgabe » ne paraît JAMAIS : « Bitte erledigen », « Von <Absender> · <Chat> ».
- Nouveau lot **T2-n** : serveur et `REF_TABELLEN` (todo/aufgabe.js:104) gagne une source `team_nachrichten`. L'UI MA (« Bitte erledigen » dans « Für dich ») vient avec T2-g.
- **v21 Gruppenbild** : côté Dispo, avec le droit Dispo seule et un message système → serveur + droit, chez B.t2droits / B.t2k. Je n'y touche pas.

**Partage du travail** (B, 07.11 ~09:18Z), tous depuis a9295e063 :

| Fenêtre | Lots | Branche |
|---|---|---|
| B.dispo (UI) | T2-a, T2-e, T2-g, T2-h, T2-j (+ T2-l, T2-m côté écran) | coord/team-chat-t2a, puis une branche par lot |
| B.t2droits (Opus) | T2-b, T2-f, T2-i | coord/team-chat-t2-droits |
| B.t2k (Opus) | T2-k, T2-n | coord/team-chat-t2-serveur |

L'UI ne touche ni au SQL ni au serveur des deux autres fenêtres. Leurs RENDU nomment les appels dont l'écran a besoin.

**Ligne proposée pour le Wortlaut** (docs/ANFORDERUNGEN-WORTLAUT.md, n° suivant 560, à poser par A) :
« ok tes propositions pour les 4 questions » (07.11.2026, ~09:15 UTC, Inhaber, via A).
[→ (560) TEAM-CHAT PHASE 2 — DIX DÉCISIONS. ① Eingänge visibles par toute la Disposition. ② L'échéance d'une demande à un Mitarbeiter est fixée par la Dispo, obligatoire, portée par le serveur. ③ Anforderungen : toutes les demandes de la Disposition, filtre « Meine Baustellen ». ④ Urlaub et Krank envoyés par le chat arrivent à la Verwaltung ; la décision reste celle d'`ENTSCHEID_RECHT` (aucun droit changé). ⑤ Tankbeleg seulement à une Kraftstoff-Anfrage existante. ⑥ Cloches : oui. ⑦ Abteilungen existantes seulement. ⑧ Fin de Baustelle = dernière journée planifiée. ⑨ Même bandeau de notifications MA et Dispo, jamais quand elles sont déjà activées. ⑩ « Alle Mitarbeiter » : tout le monde écrit. Le mot « Aufgabe » n'est jamais montré au Mitarbeiter (« Bitte erledigen », v23). Détail : `docs/AUTOPILOT/VT2609/LAUF-4/TEAM-CHAT-ECARTS.md` §6.9.]
