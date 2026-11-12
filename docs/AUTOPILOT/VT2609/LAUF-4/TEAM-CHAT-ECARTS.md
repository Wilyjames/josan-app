# TEAM-CHAT — écarts prototype ↔ dépôt, phase 1 livrée, phase 2 proposée

Lot `team-chat` · B.dispo · 07.11.2026 · branche `coord/team-chat` (depuis `coord/hotfix-accueil` d813a7632).
**Phase 1 = HOTFIX** (décision de le propriétaire, bus 07:02Z) : front seul, aucune migration, aucune règle d'accès changée ; le déploiement est décidé par A.
Prototype : v6, puis v7 (canal « Alle Mitarbeiter », §1 ligne 49 et §1bis).
Source : prototype B.design v6 validé par le propriétaire (artefact privé, données d'exemple MA-1 … MA-12, BS-0xx).
Base mesurée : la messagerie Dispo-Team en prod (lot dispoteam-modern ec72fab80 + migrations 20261106140000 … 150400).

Légende de la colonne **Où** :
- **EXISTE** : déjà dans `src/modules/dispoteam` (et son serveur) — l'onglet Team le montre tel quel.
- **FAIT (P1)** : ajouté dans ce lot, interface seule.
- **UI** : faisable sans serveur (affichage, ou réglage gardé sur CET appareil) — pas encore fait, lot P1b.
- **SERVEUR** : demande une table, une colonne, une RPC ou un stockage → phase 2, migrations à numéroter par A.
- **DÉCISION** : une règle déjà tranchée s'y oppose ; il faut A / C (et le propriétaire) avant tout code.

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
| 46 | Bandeau « activer les notifications » seulement s'il est désactivé | FAIT (P1) — à confirmer par C | `TeamPushHinweis.jsx` (pas PushEinladung) : visible si `getPushStatus()` = « inaktiv » (bouton Aktivieren, `subscribeToPush`) ou « verweigert » (où l'autoriser) ; caché dès « aktiv », et quand l'appareil ne peut pas (pas de support, pas de service worker, chaîne pas prête). Pas de « Später » enregistré : « × » cache pour la séance ; **aucune clé écrite** → la clé de l'accueil MA reste intouchée (le risque M1 que garde `push-einladung-team-m1`). Le banc M1 (`push-einladung-team-m1`, sur le train) refuse le MOT « PushEinladung » dans tout fichier de `modules/dispoteam` : les commentaires de TeamChat.jsx et TeamPushHinweis.jsx ne le contiennent plus (MJ-T1, verdict C.rel-dt 20261107T072329Z) ; il est vert sur la tête -t24. C a ADMIS le bandeau (verdict 072329Z) : l'esprit « aucun écran Dispo ne monte l'invite » cède à la demande plus récente de le propriétaire. |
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
