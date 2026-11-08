# Interactions MA ↔ Disposition dans le code (prod actuelle)

Base : worktree `wt-hf`, branche `coord/hotfix-accueil`, commit `d74040e7a0`. J'ai seulement lu le code, sans rien exécuter.
Les chemins sont relatifs à `wt-hf/`. `App` désigne `src/legacy/App.jsx`.

Conventions :
- **MA** désigne l'app Mitarbeiter (`function MA`, App L19530). Sa barre d'onglets (App L19920) contient : `heute`, `plan`, `stunden`, `chat` (libellé « Team »), `tank`, `material`. Les écrans `antr` et `profil` sont hors de la barre : on y arrive par l'avatar, la cloche, « Einreichen » ou la recherche (`notifications/maZiel.js`).
- **Dispo** désigne la vue `view===…` (App L5724–L6140), menu `NAVG` App L3440–L3480.
- **Droits de vue** : liste codée `DISPO_ALLOW` (`src/lib/roles.js` L198). En prod, la matrice live `role_permissions` peut l'écraser (`ansichtenVon`). Les rôles cités ci-dessous viennent de la liste codée.
  - `msgs`, `showroom`, `todos`, `postfach` : les 15 profils.
  - `antr` : master, chefin, teamleiter, einsatzleiter, verwaltung, lohn, qm.
  - `abwesenheiten` : les mêmes, plus unterkunft et fahrgemeinschaft.
  - `unbest`, `durchfuehrung` : master, chefin, teamleiter, einsatzleiter, lohn, qm.
  - `wa` : master, chefin, teamleiter, einsatzleiter, qm.
  - `fuel` : master, chefin, teamleiter, kraftstoff, lohn, qm.
  - `material`, `matverfolgung` : master, chefin, teamleiter, einsatzleiter, material, qm.
  - `ln` : master, chefin, teamleiter, lnb, qm.
  - `fahrgemeinschaft` : master, chefin, teamleiter, einsatzleiter, unterkunft, fahrgemeinschaft, fuhrpark, qm.
  - `todosall` : master, chefin, teamleiter, einsatzleiter, qm.
  - `koord` : master, chefin, teamleiter, qm.
- **viewAs** : la Dispo regarde l'app d'un MA.
  - `maAnsichtSchreibrecht(viewAs)` met `nurLesen=true` : aucun geste n'écrit.
  - `maAnsichtLesequittung(viewAs).quittiert=false` : aucun accusé de lecture n'est posé.
  - Une **lecture par RPC** se fait avec `auth.uid()`, donc avec le compte Dispo connecté et non avec le MA regardé. Cela concerne Für dich, Alle Mitarbeiter, Statut, Umfragen, Nicht stören et Gesendet par RPC. Le hotfix `d74040e7a0` masque Statut et Umfragen en viewAs. Für dich ne s'affiche pas en viewAs (`MaFuerDich` L76).
- **Cloche** : table `notifications` via `notificationsRepository.sende/sendeAlle` (`modules/notifications/repository.js`). Adresses possibles : `ma:<maId>`, `dispo:<drole>` ou `konto:<id>`. Le push part par l'edge function `supabase/functions/push-dispatch`, qui prend les avis via `push_faellige_beanspruchen`.

---

## 1. Chats et messagerie

### CH-1 · Fil Disposition du MA ↔ Mitteilungen (`state:msgs`)
- **MA écrit** : `MaChat` segment « Disposition », `sendDispo` (App L21405).
  - Il pousse `{maId, from:"ma", topic, text, rd:false, rm:true}` dans `state:msgs` par `setMsgs` (App L1965, `spiegelSchreiben`).
  - Le topic est choisi parmi `TOPICS` (roles.js L1007) : allgemein, problem, lohn, kraftstoff, material, ln.
  - Le MA peut modifier ou supprimer son message pendant 30 min (App L21436–L21440).
- **Dispo lit et répond** : vue `msgs` (« Mitteilungen »), `MsgsView` (App L13650, montée en L5824).
  - Il y a une liste par MA. Le non-lu se calcule par `from==="ma" && !rd`, filtré par les topics du rôle.
  - Ouvrir un fil pose `rd:true` (App L13684). Sur téléphone, seulement si le fil est réellement affiché.
  - La réponse `send` (L13698) pousse `from:"dispo"` dans `state:msgs` et sonne `ma:<id>` via `mitteilungNotif` (ereignisse.js L1829).
  - Le bouton « 📢 An ALLE » (`broadcast` L13706) écrit un message par MA, plus une cloche chacun. Il n'apparaît que si le rôle a tous les topics.
- **Retour chez le MA** : son segment Disposition. La lecture pose `rm:true` seulement si `quittiert` (App L21396), donc jamais en viewAs.
  - Pastille `dispoUnread` (App L19603) : `from==="dispo" && !rm`, plus le message d'anniversaire. Elle s'affiche sur l'onglet Team (`MaCab.TeamPastille`) et dans « Neu in Team » (`NeuInTeamQuellen`).
- **Droits** : topics par rôle, `ROLE_TOPICS` / `themenVon` (roles.js L1028, L1061).
  - master, chefin, teamleiter : tous les topics.
  - einsatzleiter, unterkunft, fahrgemeinschaft, fuhrpark, verwaltung, projektmanager, qm : allgemein et problem.
  - lohn : lohn. kraftstoff : kraftstoff. material : material. lnb : ln. statistiker : aucun (texte d'excuse en L13784).
- **Pastilles Dispo** :
  - menu `msgs` = `unread` (App L4335, `altZaehler` L4624) ;
  - le Cockpit (L6270–L6320) liste les `problem` non lus et les « ✋ ABSAGE » non lues.
- **Point faible** : un message MA → Dispo envoyé par `sendDispo` **ne sonne personne**. Il n'y a ni `sende` ni trigger serveur. La Dispo ne le voit que par la pastille ou le Cockpit.
- **Autres écrivains MA dans `state:msgs`** : MaPlan, avec toujours `from:"ma"`. Voir BS-3 et MA-PL-2..4.
- **Autres écrivains Dispo dans `state:msgs`** :
  - Plan senden (`planAnAlleSenden`, voir BS-1) ;
  - relance Unbestätigt (BS-2) ;
  - décisions d'Antrag (`abwesenheitWirkung`, voir AB-2) ;
  - Material (App L15376) ;
  - Zeiterfassung (prop `setMsgs`).

### CH-2 · Fil de chantier (Baustelle / Schicht) MA ↔ MA ↔ Dispo (`chat:konv:b_<woche>_b<block>`)
- **MA écrit** : `MaChatSchichten` (`modules/chat/components/MaChatSchichten.jsx`), segment « Schichten ».
  - Un fil par chantier, clé `baustelleKonvId` (chat/logic.js L125), ouvert par `chatRepository.schichtKonvId`.
  - Envoi par `chatRepository.senden` (chat/repository.js ~L1066). Backend KV `chat:konv:<id>` plus index `state:chatindex`, ou backend tables `konversationen/nachrichten` selon `backendFuer`.
- **Cloche** : `chatNachrichtNotifs` (ereignisse.js L1763) va aux rôles `dispoChatRollen` (logic.js L507) :
  - les profils qui ont l'écriture `chat`, ou `plan`/`material` ;
  - plus `teamleiter` ;
  - moins l'émetteur.
  - Les **collègues MA ne reçoivent pas de cloche**. La cible est `{view:"msgs", konvId}`.
- **Dispo lit et répond** : `DispoChatFaeden` (chat/components/DispoChatFaeden.jsx), monté **dans la vue `msgs`** (App L5810).
  - Il liste les fils de la semaine (`wochenFaeden`).
  - Le droit d'écrire est `darfDispoChatSchreiben` (logic.js L421) : domaine `chat`, ou bien `plan`/`material`, pris dans Stammdaten → Schreibrechte.
  - Envoi par `chatRepository.dispoSenden`, qui sonne les autres rôles Dispo et les `empfaengerMaIds` (l'équipe du chantier). Signature `dispoIch` (nom du profil, jamais l'e-mail).
  - Ouvrir le fil appelle `alsGelesen(..., {kanal})` et retire les cloches de ce canal (`raeumeFadenGlocken`).
- **Chez le MA** : pastille non-lus `useSchichtUnread` (hooks.js L78), dans l'onglet Team et dans « Neu in Team ».
- **viewAs** : `nurLesen` bloque l'envoi, l'appel `alsGelesen` et `direktOeffnen`.
- **Bauleitung visible** : `teamServer.fadenRunde` (RPC `team_faden_runde`, migration 20261108202000). **Aucun écran ne l'appelle** (grep).

### CH-3 · Fil privé MA ↔ MA (`d_…`, `direktKonvId`)
- **MA écrit** : `MaChatSchichten`, `chatRepository.direktOeffnen`. En mode tables, passe par la RPC `direkt_konversation_oeffnen`.
- **Cloche** : à l'autre MA (`privatEmpfaenger.js`).
- **Lecture** : seulement les deux MA. **Aucun lecteur Dispo**, volontairement (`istBaustellenFaden` exclut `d_`).

### CH-4 · Fil d'Abteilung MA → Abteilung (`a_<abteilung>_<slug(nom)>`)
- **MA écrit** : `MaChatSchichten` montre les fils d'Abteilung (`useMeineAbteilungsFaeden`, `CHAT_ABTEILUNGEN` logic.js L556).
  - Abteilungen : einsatzleitung, lohn, kraftstoff, material, fuhrpark, verwaltung, ln, unterkunft, fahrgemeinschaft, chefin.
  - « Einreichen » ouvre aussi ce fil quand l'entrée n'a pas de formulaire (tankbeleg, material, voir AN-3).
- **Cloche** : au rôle de l'Abteilung (`abteilungEmpfaenger`).
- **Dispo lit** : `DispoPosteingang` (App L5819, vue `msgs`). Il reprend le composant `DispoFaden` de DispoChatFaeden, avec un axe par Abteilung et un axe par MA.
  - Visibilité : `chatAbteilungenFuer(drole)` (logic.js L663) donne l'Abteilung du rôle ; `sonder.chat_alle_abteilungen` (par défaut master et chefin) donne les dix.
  - **teamleiter, statistiker, projektmanager et qm n'ont pas de Posteingang.**
- **Dispo répond** : par `DispoFaden`, ou par `MsgsView` quand un fil d'Abteilung est ouvert (`pultFaden`).
  - Dans ce cas la réponse va dans `chat:konv:a_…`, pas dans `state:msgs` (`pultAntwortSenden`, chat/pultAntwort.js L84 ; App L13698).
- **Anomalie connue** : deux MA dont le nom donne le même slug partagent un fil (logic.js L577–L610).

### CH-5 · Fil « Alle Mitarbeiter » (tables `team_alle_nachrichten` / `team_alle_gelesen`)
- **RPC** : `team_alle_lesen`, `team_alle_senden`, `team_alle_gelesen_setzen`, `team_alle_zurueckziehen` (migration 20261108202200).
- **Écrans** : le composant `AlleMitarbeiterKanal` est **le même des deux côtés**.
  - MA : `MaChat`, segment « Schichten » (App L21430).
  - Dispo : `TeamChat` (vue `showroom`, entrée « Team », App L6136 ; dispoteam/components/TeamChat.jsx L49).
- **Droits** : tout compte actif Dispo ou MA, hors compte de test (`team_alle_mitglied`). Tout le monde lit et écrit.
- **Cloche et push** : aucun, par décision de la migration.
- **Compteurs** : « N Dispo · M Baustelle ». Les non-lus de chacun sont posés par `alleGelesen`, sauf en `nurLesen`.
- **viewAs** : la lecture se fait avec le compte Dispo connecté. L'écran montre « mein / gelesen » du Dispo, pas du MA.

### CH-6 · Groupes (tables `team_gruppen*`, RPC `team_gruppe_*`, migration 20261108203200)
- **Dispo écrit** : `TeamGruppen` (chat/components/TeamGruppen.jsx), monté **seulement** dans `TeamChat` (vue `showroom`).
  - Créer un groupe demande `schreiben.chat_gruppen` (master, chefin, teamleiter, einsatzleiter).
  - Les membres peuvent être des comptes Dispo **ou MA**.
  - Un groupe de type `unterweisung` permet un message « mit Lesebestätigung » (`team_gruppe_bestaetigen`). Le serveur fournit le justificatif par `team_gruppen_meine_nachweise`.
- **MA lit** : **aucun écran MA ne monte `TeamGruppen` ni `GruppenNachweise`**. `GruppenNachweise` est exporté mais monté nulle part.
  - Conséquence : un MA ajouté à un groupe ne peut ni le lire ni confirmer une Unterweisung. Voir la section finale.

### CH-7 · Réactions (RPC `team_reaktion_setzen`, `team_reaktionen_lesen`)
- **Des deux côtés** :
  - MA : `MaChatSchichten` L36 / L724 ;
  - Dispo : `DispoChatFaeden` L74 / L436.
- Même clé (`reaktionSchluessel(konvId)`), donc une réaction est visible de l'autre côté sur les fils de chantier et d'Abteilung.
- Les réactions de Dispo-Team (`dispo_nachricht_reagieren`) sont un autre circuit, interne à la Dispo (voir CH-11).

### CH-8 · Statut de chat du MA (RPC `ma_chat_status_setzen/_meiner/_lesen`)
- **MA écrit et lit** : `MeinStatus` / `useFadenStatus` (ChatStatus.jsx, MaChatSchichten L244 / L381).
- **Aucun lecteur Dispo** : `DispoChatFaeden.FadenStatus` affiche l'état du fil, pas le statut de la personne.
- Masqué en viewAs (hotfix `d74040e7a0`).

### CH-9 · Sondages (RPC `ma_chat_umfrage_*`)
- **MA crée et vote** : `UmfrageErstellen` / `UmfrageKarte` (MaChatSchichten L754 / L781).
- **Dispo** : `DispoChatFaeden` ne monte pas `UmfrageKarte`. La Dispo ne voit que la bulle texte « 📊 Umfrage: … » (`umfrageText`) et ne peut pas voter.

### CH-10 · Messages vocaux (RPC `ma_chat_sprache_ablegen/_lesen/_archivieren`)
- **MA enregistre et écoute** : `SpracheAufnahme` / `SpracheBlase` (MaChatSchichten L773).
- **Dispo** : `DispoChatFaeden` ne monte pas `SpracheBlase`. La Dispo voit seulement le texte de remplacement.
- Les vocaux Dispo-Team (`dispoteam/audio/*`) restent dans `state:dispomsgs` : la Dispo seule.

### CH-11 · Messagerie interne Dispo (pas d'interaction avec le MA, citée pour les doublons)
- **Team / Showroom** : vue `showroom` = `TeamChat`, qui regroupe :
  - `DispoTeamPanel` (Direktnachrichten `state:dispomsgs` ; depuis 20261106150400, seulement les RPC `dispo_nachricht_*`, voir `dispoteam/dispomsgsGarde.js`) ;
  - le fil `gruppe:dispo` (`dispo_gruppe_*`) ;
  - la présence en Realtime ;
  - plus CH-5 et CH-6.
- **Ancien Showroom** : `state:showroom`, écrit par `ShowroomView` (App L18135), qui **n'est plus monté**. La clé est encore chargée et sauvegardée (App L1780, L2209).
- **Sakra-Kanal** : `state:sakrakanal` (ln/kanalRepository.js), entre le LN-Management et tous les Sakras.
  - MA côté Sakra : `SakraLnBereich` L275 ;
  - Dispo : `LnManagementView` L1410, vue `ln`.
  - C'est un vrai circuit MA (Sakra) ↔ Dispo, voir LN-4.
- **Fil de transaction Kraftstoff** : `TransaktionsChat`, voir TK-3.

---

## 2. Einreichen, Gesendet, Eingänge

### AN-3 · « Einreichen » (bouton ＋ de l'onglet Team MA)
- **Code** : `chat/einreichen.js` (`EINREICHEN`) et `chat/einreichenZiel.js` ; table serveur `team_einreichen_ziel` (migration 20261108202000).
- **Avec formulaire**, App passe `einreichen` (App L20012) et le geste ouvre le formulaire existant :
  - `modal` urlaub, krank, gespraech, sonstige vers AB-1 (`state:antraege`) ;
  - `bereich` tausch, vorschuss vers TS-1 (`state:sonstige_antraege`) ;
  - `bereich` ln vers LN-1 ;
  - « Problem » vers le segment Disposition avec topic `problem` (CH-1).
- **Sans formulaire** (tankbeleg, material) : il ouvre le fil d'Abteilung kraftstoff ou material, avec un début de message (CH-4).
- Einreichen n'a donc **aucun transport propre**.

### AN-4 · `team_eingaenge` (Eingang plus accusé automatique)
- **Écriture** : RPC `team_eingang_melden`. **Lecture** : `team_eingaenge_lesen` (migration 20261108202100).
  - Côté Dispo, tous les Eingänge (un « krank » est masqué en « abwesend » sans droit santé).
  - Côté MA, les siens.
- **Client** : `teamServer.eingangMelden / eingaengeLesen` (chat/teamRechte.js L54–L56). **Aucun appelant** (grep).
- Ce circuit est **mort** : ni écrivain ni lecteur à l'écran.

### AN-5 · « Gesendet » (MA)
- **Écran** : `MaChatSchichten gesendet` → `MaGesendet` (chat/components/MaGesendet.jsx). Il lit **seulement `state:antraege`** via `sGet` et l'affiche en trois étapes (`gesendetAnsicht.js`).
- **Absents de Gesendet** :
  - Tausch et Vorschuss (`state:sonstige_antraege`) ;
  - Kraftstoff (`state:fuelreq`) ;
  - LN ;
  - Material ;
  - messages d'Abteilung.
- Ce n'est pas `team_eingaenge` (AN-4).

---

## 3. Anforderungen, Für dich, Tausch par collègue

### AF-1 · Anforderung Dispo → MA (tables `team_anforderung*`, migration 20261108203000)
- **Écrivain prévu (Dispo)** : RPC `team_anforderung_stellen`, `team_anforderungen_lesen`, `_erinnern`, `_zurueckziehen`, ainsi que `team_anforderung_auto_erinnern` (service_role, cron non planifié par la migration).
  - Client : `anforderungenRepository.stellen/lesen/erinnern/zurueckziehen` (modules/anforderungen/index.js L53).
  - **Aucun écran Dispo ne les appelle** (grep : seuls `MaFuerDich`, `MaTeamHeld`, `HeuteFreiQuellen` et `aufgabenQuellen` importent le dépôt, tous côté MA).
- **MA lit et répond** :
  - lecture `team_fuer_dich_lesen` via `MaFuerDich` (anforderungen/components/MaFuerDich.jsx), dans le segment « Für dich » de MaChat, dans `FuerDichPlatz` sur Heute (`LageMitarbeiter` L214) et dans `MaTeamHeld` ;
  - réponse `team_anforderung_antworten` avec un `beleg` qui pointe vers le flux (ln, kraftstoff, anschlaege, bestaetigung, verfuegbarkeit, checkliste).
- **Statuts et cycle** : groupes « Dringend / Heute & morgen / Später » calculés par le serveur ; « X von Y erledigt » côté Dispo ; relance limitée à une toutes les 10 min ; auto-relance à J-2h et après la Frist.
- **viewAs** : rien n'est affiché.
- **Bilan** : le lecteur MA est prêt, il **n'y a pas d'écrivain Dispo**.

### AF-2 · Tausch « an Kollegen » (tables `team_tausch*`, migration 20261108200000, posée en prod)
- **RPC** : `team_tausch_vorschlagen`, `_antworten`, `_zurueckziehen`, `_entscheiden`, `_lesen`.
- **Client** : `anforderungen/tauschRepository.js`.
  - Seuls `lesen` et `antworten` sont appelés, par `MaFuerDich` L69 / L82 : le collègue accepte ou refuse dans Für dich.
  - **`vorschlagen` (MA) et `entscheiden` (Dispo) n'ont aucun appelant.**
- **Cycle serveur** : `vorgeschlagen` → `angenommen|abgelehnt|zurueckgezogen` → `genehmigt|verworfen|hinfaellig`. Le plan n'est jamais écrit par le serveur.
- **Bilan** : circuit sans entrée ni sortie à l'écran. Il double TS-1.

---

## 4. Anträge, Abwesenheiten (Urlaub, Krank, Gespräch, Sonstige)

### AB-1 · Antrag d'absence ou « libre » (`state:antraege`)
- **MA écrit** : `MaAntraege` (App L21467), boutons Urlaub, Krank, Gespräch, Sonstiger Antrag → `AntragModal` (App L21911) → `submit` (App L19658).
  - Gardes : date, chevauchement, pièce jointe AU par `anhangOderOhneNetz`.
  - Écriture : `abwesenheitTor.erfassen` (abwesenheit/repository.js L305, `ABWESENHEIT_KEY="state:antraege"`), statut `eingereicht`.
  - Trace dans le Verlauf (`antrag_eingereicht`).
  - Cloches `antrag_neu` codées en dur dans `ANTRAG_ZIELE` (App L19742) :
    - krank : einsatzleiter (priorité kritisch) ;
    - urlaub, vorschuss : verwaltung, lohn, teamleiter, chefin ;
    - tausch : einsatzleiter ;
    - sonstige : teamleiter ;
    - gespraech : aucune entrée, donc repli sur verwaltung.
- **Dispo lit et décide** : vue `antr` (« Anträge », App L5825) → `Antraege` (App L13162). Décision par `abwesenheitTor.entscheiden` (App L13409).
  - Droit de décision (`darfEntscheiden`, App L13166 ; `ENTSCHEID_RECHT` dans antraege/logic.js L324) :
    - krank : `sonder.antrag_krank` (einsatzleiter, chefin, teamleiter, master) ;
    - urlaub : `sonder.antrag_urlaub` (chefin, teamleiter, master, lohn, verwaltung) ;
    - sonstige, gespraech : `sonder.antrag_sonstige` (chefin, teamleiter, master).
  - `nurUrlaubKrank(drole)` limite la liste de certains rôles.
- **Suites (`abwesenheitWirkung`, abwesenheit/wirkung.js)** :
  - compte d'Urlaub ;
  - cloche `urlaub_freigabe` à l'einsatzleiter ;
  - `krank_im_urlaub` ;
  - message dans `state:msgs` (`maNachricht`) ;
  - cloche `antrag_entschieden` à `ma:<id>` avec la cible `{tab:"antr"}` (L247).
- **Retour MA** : statut (`st-chip`) dans `MaAntraege`, Gesendet (AN-5), message Disposition (CH-1), cloche. Retrait possible par `AbwesenheitWaechter.Zurueckziehen`.
- **Autres lecteurs Dispo** :
  - vue `abwesenheiten` (`AbwesenheitenView`, App L5856, plus le volet Zeiterfassung) ;
  - Plan (absences) ;
  - Cockpit (`openA`) ;
  - Lohn ;
  - pastille `antr` (`openA`, App L4334) ;
  - file `MitteilungenZentrale` (ARTEN abwesenheit et antrag), qui renvoie vers `antr`.
- **Statuts** : `eingereicht → (rueckfrage|pruefung) → genehmigt|abgelehnt|storniert`. Les deux libellés hérités sont gérés par `gesendetAnsicht`.
- **viewAs** : boutons inertes (`gesperrt`).

### AB-2 · Urlaub et Krank posés par la Dispo (Zeiterfassung, « Abwesenheit über einen Zeitraum »)
- **Dispo écrit** : `state:antraege` avec le statut `genehmigt`, par la vue `durchfuehrung` ou `abwesenheiten`, volet Zeiterfassung.
- **Suites** : les mêmes (`abwesenheitWirkung`), donc message et cloche au MA.
- **MA lit** : `MaAntraege`, MaPlan (absence du jour), `MaStunden`.

### AB-3 · Krank constatée en Durchführung
- **Code** : `abwesenheit/ausDurchfuehrung.js` (typ `krank_aus_durchfuehrung`). La Dispo la crée depuis le board Durchführung. Le MA la voit comme une absence.

---

## 5. Tausch, Vorschuss, Check-in (`state:sonstige_antraege`)

### TS-1 · Schicht-Tausch « classique »
- **MA écrit** : `MaAntraege`, bouton « Schicht-Tausch » → `MaSonstigeAntraege ansicht="tausch"` → `sonstigeAntraegeRepository.antragStellen` (antraege/repository.js L300).
  - Statut `kollege` si un collègue est nommé, sinon `beantragt`.
  - Cloches : `antrag_neu` aux décideurs, et `tausch_anfrage` au collègue `ma:<id>` (L439–L444).
- **Le collègue (MA) répond** : `tauschKollegeAntwort` (L461), qui donne `beantragt` ou `abgelehnt`.
- **Dispo décide** : vue `antr`, `SonstigeAntraegeBereich` (App L5832). Fonctions `antragBearbeiten` (L501), `tauschUmsetzen` (L675, avec `tauschAnwenden` qui écrit le plan).
  - Droit : `sonder.antrag_tausch` (einsatzleiter, teamleiter, chefin, master).
- **Retour MA** : cloches `genehmigt/abgelehnt` et `tausch_umgesetzt`, statut affiché dans `MaSonstigeAntraege`.
- **Statuts** : `kollege → beantragt → genehmigt|abgelehnt → umgesetzt`, avec en plus `entfallen`, `storniert`, `zurueckgezogen`.

### TS-2 · Vorschuss
- **Circuit** : même circuit que TS-1, avec `MaSonstigeAntraege ansicht="vorschuss"`.
- **Décision** : `antraege.vorschuss_entscheiden` (master, chefin, lohn).
- **Suite** : cloche `vorschuss_genehmigt` au Lohn ; retenue par `vorschussAbziehen` (statut `abgezogen`).

### CI-1 · Check-in « Ich bin vor Ort » (`state:sonstige_antraege.checkins`)
- **MA écrit** : `sonstigeAntraegeRepository.checkinBuchen` (antraege/repository.js L1559), avec horodatage serveur et seulement le jour de la Schicht. Deux portes :
  - `MaSonstigeAntraege` (Anträge → « Check-in », L61) ;
  - `HeuteHeld` sur Heute (`maHeute/checkin.js` `checkinAusfuehren`), aussi appelé depuis `MaTeamHeld`.
- **Suite** : une proposition de note de ponctualité `notation#puenktlichkeitBuchen` (`state:notation.notenVorschlaege`).
- **Dispo lit** : `SonstigeAntraegeBereich` (vue `antr`), avec correction par `checkinKorrigieren` (L1655), plus la Notation (vue `notation`).

### CI-2 · Statut du jour (table `ma_checkin_status`, migration 20261108208100)
- **États** : 🚗 unterwegs, 🟢 vor Ort, 🏁 feierabend.
- **MA écrit** : `statusMelden` → RPC `ma_status_melden` (antraege/checkinStatus.js). Il est appelé après `checkinBuchen` pour « vor Ort » (MaSonstigeAntraege L55, HeuteHeld).
- **Dispo lit** : `StatusHeute` dans `SonstigeAntraegeBereich` (L447–L472), via la RPC `ma_status_lesen`. Le serveur ne répond qu'avec `schreiben.plan` (master, chefin, einsatzleiter).
- **Ponctualité** : pünktlich ≤ 0, knapp ≤ 5 min, sinon verspätet.

### CI-3 · Présence par Schicht (`state:anwesen`)
- **MA écrit** : MaPlan, boutons `unterwegs / vorort / feierabend` → `mutiereAnwesen(e.id, {st})` (App L20958).
- **Le Sakra écrit pour son équipe** : boutons anwesend / abwesend (App L21003), plus `durchfuehrungRepository.sakraMeldung` (App L21015).
- **Dispo lit** : `PraesenzKontrolle` et `DurchfuehrungBoard` (vue `durchfuehrung`), puis Zeitbefund et Lohn.
- Voir la section Doublons : trois chemins « vor Ort ».

---

## 6. Bestätigungen, Plan senden, WhatsApp

### BS-1 · Plan senden Dispo → MA (`state:wa`, plus `state:msgs`)
- **Dispo écrit** : vue `wa` (« WhatsApp », App L5739) → `WhatsAppExport` (App L12799).
  - « Plan an alle senden » → `planAnAlleSenden` (einsatzsteuerung/planSenden.js L385) écrit `state:msgs` (une Mitteilung « plan » par MA), `state:wa[wKey]`, plus des cloches (`sendeAlle`).
  - Envoi unitaire WhatsApp (wa.me, image, partage) → `gesendet()` met à jour `state:wa` (App L13024).
- **Droits** : `darfConf` / `darfBest` (domaine `bestaetigung`).
- **MA lit** :
  - `weltFuerMa(weltRoh, name, waState)` (App L19536) : une semaine future non envoyée n'existe pas pour le MA (pas de plan, pas de Bestätigung, pas de fil de Schicht) ;
  - `schichtFreigegeben` bloque le geste de confirmation (MaPlan, `wocheFreigegeben`).

### BS-2 · Schicht-Bestätigung MA → Dispo (`state:conf2`, `state:conf`, tables P2)
- **MA écrit** (`bestaetigung/repository.js`, `CONF2_KEY="state:conf2"`) :
  - MaPlan : `SchichtBestaetigung` / `GanzeWocheLeiste` (App L20881, L20920) → `useBestaetigung(...).antworten` → `bestaetigungRepository.antwort` / `wocheBestaetigen` ;
  - en mode tables, en plus, les RPC `schicht_bestaetigen` / `woche_bestaetigen` ;
  - par la cloche MA (`onEntscheidung`, App L19833–L19890) : boutons Bestätigen / Ablehnen, motif obligatoire pour un refus ;
  - la projection historique `state:conf` est écrite par `setConf` (`onLegacy`, App L20672) ;
  - un refus pousse aussi « ✕ ABGELEHNT » dans `state:msgs` (App L20713).
- **Dispo lit** :
  - vue `unbest` (« Bestätigungen », App L5744) : `BestaetigungsStand` plus `UnbestaetigtBoard` (bestaetigung/components/UnbestaetigtBoard.jsx) ;
  - plan (couleurs, `useBestaetigung(week)`) ;
  - pastille `unbest` (`ubBadge`) ;
  - Cockpit (`wochenBilanz`).
- **Relances** : bouton « Alle erinnern » ou par MA.
  - Ouverture des onglets wa.me ;
  - `rueckRepository.erinnern` (`state:erinner`, stufe = 1 + nombre de relances) ;
  - Mitteilungen dans `state:msgs` (`planErinnerung`).
  - Pastille de stufe ; « Eskalation Teamleitung » à partir de la stufe 3 (L629–L631).
  - Puce `relanceStufe` (versionierung.js L144) : einfach, prioritaer, el_alarm, ersatz, keine.
  - Côté serveur : `bestaetigung_erinnern`, `bestaetigung_einsatzplanung_erinnern`.
- **Retour WhatsApp** saisi par la Dispo (`state:warueck`) → validation par l'Einsatzleiter → statut `quelle:"whatsapp"`. Une réponse dans l'app reste prioritaire, et un conflit crée un `planungs_fall` (`state:planungsfaelle`).
- **Dispo pour le MA** : Rücknahme ou correction après coup (WhatsAppExport L12920 / L12925, avec cloche `bestaetigung_zurueckgenommen` à `ma:`).
- **Statuts** : `offen`, `pendeln` (unsicher), `bestaetigt`, `abgelehnt`, `geändert` (version). Après la Schicht, seule l'Einsatzleitung confirme (`selbstAntwortErlaubt`).
- **Droits** : board en lecture du domaine `bestaetigung` (Schreibrechte, S38).
- **viewAs** : bouton inerte ; la cloche renvoie `sperrHinweis`.

### BS-3 · Absage, Problem, Notfall depuis MaPlan (`state:msgs` plus cloche)
- **MA écrit** : MaPlan, trois boutons qui écrivent tous dans `state:msgs` (`from:"ma"`, `topic:"allgemein"`) et appellent `maMeldungSenden` :
  - « ✋ Kann nicht » → texte « ✋ ABSAGE · … » (App L21120) ;
  - « ⚠ Problem » → « ⚠ PROBLEM · … » (L20741) ;
  - « 📍 Standort senden » → « 🚨 NOTFALL-STANDORT » (L21186).
- **Cloche** : `maMeldungSenden` (notifications/maMeldung.js) sonne les profils `schreiben.plan` ; pour le Notfall, aussi le Sakra de la Schicht (`notfallSakra.js`).
- **Dispo lit** :
  - vue `msgs` (CH-1) ;
  - Cockpit (problem et ABSAGE non lus) ;
  - cloche (`NotificationCenter`, `istMaMeldung`).

### WA-1 · WhatsApp (vue `wa`)
- **Transport** : hors app (wa.me, presse-papiers, partage). La seule trace est `state:wa`, qui sert de verrou de visibilité pour le MA (BS-1).
- **Retour** : il revient par BS-2 (`state:warueck`). Les RPC `whatsapp_rueckmeldung_erfassen/validieren` et `whatsapp_eingang_benachrichtigen` existent côté serveur.

---

## 7. Durchführung, Stunden, Ist-Zeit, LN

### DF-1 · Constat Durchführung Dispo → MA (`state:durchfuehrung`)
- **Dispo écrit** : vue `durchfuehrung` (App L5758), `DurchfuehrungBoard` → `durchfuehrungRepository.setzen` (durchfuehrung/repository.js L242) ou `alleDurchgefuehrt`.
  - Droit : domaine `durchfuehrung` (Schreibrechte).
- **Cloches au MA** :
  - `schicht_nicht_durchgefuehrt` (kritisch, L385) ;
  - `schicht_erfasst` (info, L467).
- **Effets** : note de fiabilité, Lohn (`wirkungVon`), Fahrgemeinschaft du lendemain.
- **MA lit** : MaPlan (prop `durchfuehrung`), `MaStunden`, cloche.

### ST-1 · Ist-Zeit MA → Dispo (`state:ist`)
- **MA écrit** : MaPlan `saveIst` (App L20580). Il pose `{von, bis, st:"offen", plan}` par `setIst` via `rueckmeldung(…, "state:ist")`.
  - Trace `ist_gemeldet`.
  - Si l'écart sort de la tolérance, cloche `ist_abweichung` à `dispo:einsatzleiter` avec la cible `durchfuehrung`.
  - Si le mois est clos : `lohnKlaerungRepository.anlegen` (`state:lohnklaerung`) plus cloche `lohn_klaerung` à `dispo:lohn` (L20600).
- **Dispo lit et décide** : `PraesenzKontrolle` (vue `durchfuehrung`), `Zeiterfassung` (volets durchfuehrung et lohn), Lohn-Monat (Klärungen).

### ST-2 · Stunden (MA lit le décompte Dispo)
- **Dispo écrit** : `Zeiterfassung` → `state:zeitbefunde` (zeitbefund/logic.js L51).
- **MA lit** : `MaStunden` (App L21221), en lecture seule : prop `befund`, plus `sGet("state:antraege")` (L21232).

### LN-1 · Leistungsnachweis MA (Sakra) → LN-Management (`state:ln`, RPC `ln_einreichen`)
- **MA écrit** :
  - MaPlan, formulaire LN (`lnForm`, App L20528 / L21190) : `setLnState` direct ;
  - `SakraLnBereich` (Anträge → « Leistungsnachweise », visible seulement si `istLnPflichtig`) → `lnRepository.einreichen` (ln/repository.js, `LN_KEY="state:ln"` ; en tables, en plus `ln_einreichen`) ;
  - suppression et Rücknahme (App L21078 / L21081).
- **Dispo lit et contrôle** :
  - vue `ln` (`LnManagementView` / `LnDossierMontage`, App L5923) ;
  - `postfach` ;
  - pastille `ln` (`lnOffen`) ;
  - `MaGrosseWarnung` côté MA (LN manquant).
- **Retour** : cloches `ln_abgelehnt` / `ln_akzeptiert` (ln/hooks.js) à `ma:`.

### LN-2 · LN angefordert Dispo → MA (`state:lnanfragen`)
- **Dispo écrit** : `lnAnfrageRepository` (ln/anfrageRepository.js), boutons « 📨 LN anfordern / Erneut erinnern » dans la vue `ln`. Cloche `ln_angefordert`.
- **MA lit** : `MaAntraege`, liste « Leistungsnachweis angefordert » (App L21482 / L21531, avec `mahnungen`).

### LN-3 · LN zur Unterschrift Dispo → MA (documents)
- **Dispo** : la demande de signature (`ln/zurUnterschrift.js`) envoie une cloche `ln_unterschrift_angefordert`, avec relance à J+2 et J+4.
- **MA** : signe dans la `SakraMappe` / `MaDokument` (Heute) et dans `MeineUnterschriften` (Profil).

### LN-4 · Sakra-Kanal (`state:sakrakanal`)
- **MA (Sakra)** : `SakraLnBereich` L275. **Dispo** : `LnManagementView` L1410.
- Fil de groupe unique, écriture et lecture des deux côtés.

---

## 8. Tank (Kraftstoff)

### TK-1 · Kraftstoff-Anfrage MA → Kraftstoff (`state:fuelreq`, RPC `kraftstoff_anfrage_einreichen`)
- **MA écrit** : onglet `tank` → `MaAntraege nur="kraftstoff"` → `KraftstoffBereich` → `kraftstoffRepository.einreichen` (kraftstoff/repository.js L550 ; tables L2453).
- **Dispo lit et décide** : vue `fuel` (`KraftstoffFuelView` / Leitstand).
- **Retour MA** : cloches `kraftstoff_anfrage_angenommen/abgelehnt/revision` et `kraftstoff_freigabe`.

### TK-2 · Tankbeleg MA → Kraftstoff (`state:fuelreq`, RPC `tankbeleg_einreichen`)
- **MA écrit** : `belegEinreichen` (L702), `belegErgaenzen`.
- **Pastille MA** : `MaCab.TankPastille` (Belege manquants) et `MaGrosseWarnung`.
- **Dispo** : `belegPruefen`, `belegverlustErfassen`, `tankbeleg_mahnung` (rappel au MA).

### TK-3 · Fil de transaction (`TransaktionsChat`, typ `kraftstoff_nachricht`)
- **Composant** : le même des deux côtés (`von:"kraftstoff" | "ma"`), stocké dans la transaction de `state:fuelreq`. C'est un fil parallèle au chat.

---

## 9. Material

### MT-1 · Ausgabe Dispo → MA, puis Übergabe confirmée par le MA (`state:material`)
- **Dispo écrit** : vue `material`, `bewegungBuchen({empfaengerId})`.
- **MA lit et confirme** : onglet `material` (`MaterialMaBereich`), pastille `maMatOffen`, puis `uebergabeBestaetigen` (MaterialMaBereich L315 / L345 / L381), avec annahme `voll | teil`, Mängel et photo.

### MT-2 · Rückgabe MA → Material
- **MA écrit** : `rueckgabeEinreichen` (MaterialMaBereich L555 ; RPC serveur `material_rueckgabe_einreichen`).
- **Dispo** : `rueckgabeEntscheiden`, vue `material`.

### MT-3 · « Nicht erhalten » MA → Material
- **MA écrit** : `SakraMappe onNichtErhalten` (App L19970) → `materialRepository.nichtErhaltenMelden` (material/repository.js L543), dans `state:material.nichtErhalten`. Cloche kritisch `material_nicht_erhalten` à `dispo:material`.
- **Dispo lit** : vue `material`, file `MitteilungenZentrale`, Koordination (`materialNichtErhaltenQuelle`).

---

## 10. Aushänge, Brett, Unterweisung, Dokumente

### AH-1 · Aushang (Schwarzes Brett) Dispo → MA, avec Lesebestätigung
- **Dispo écrit** : `SchwarzesBrett` (anschlaege/components/SchwarzesBrett.jsx), monté **dans `MsgsView`** (App L13765, vue `msgs`) → `anschlaegeRepository.erstellen/aendern/loeschen` (`state:anschlaege`). Droit : domaine `anschlaege`.
  - Relance `anschlag_erinnerung` (anschlaege/hooks.js) ; cloche `anschlag`.
- **MA lit et signe** : `MaAnschlaege` sur Heute (App L19991) **et** dans MaChat (App L21430).
  - « gelesen & verstanden ✓ » → `state:anschlag_lesungen`, seulement si `quittiert` (donc jamais en viewAs).
  - Côté serveur, le MA ne lit que sa part filtrée par Zielgruppe (migration 20261107132600).
- **Dispo lit les signatures** : compteur « x / N » dans `SchwarzesBrett`.
- **Héritage** : `state:brett` / `state:brettack`, migrés une seule fois et toujours chargés (App L1777).

### UW-1 · Unterweisung
- **Trois chemins** :
  - (a) `public.schulungen` : la Dispo écrit dans la vue `schulungen` (verwaltung) ; le MA lit dans le Profil « MEINE UNTERWEISUNGEN » (`lib/eigene-unterweisungen.js`, App L21609 / L21771) ;
  - (b) Aushang « Unterweisung » plus `AushangWarnung` ;
  - (c) groupe `unterweisung` (CH-6), **sans écran MA**.

### DK-1 · Dokumente à signer Dispo → MA
- **Dispo** : verwaltung / Dokument-Schirm.
- **MA** : `MaDokument`, `MeineUnterschriften` (Profil), `SakraMappe`.
- **Transport** : tables `dokumente_*` (`maDokumenteLesen`).

### PSA-1 · PSA quittiert (`state:psaq`)
- **MA écrit** : case à cocher dans MaPlan (App L21127, `setPsaq`).
- **Lecteurs** : seulement MA (Heute, `MeineUnterschriften`). **Aucun lecteur Dispo trouvé** (grep `psaq` hors MA : backup et migration seulement).

### HW-1 · Hinweise Dispo → MA (`state:hinweise`)
- **Dispo écrit** : plan (`setHinweise`, App L1952). **MA lit** : MaPlan (prop `hinweise`).

---

## 11. Verfügbarkeit, Fahrgemeinschaft, Unterkunft, Fahrzeug, Profil

### VF-1 · Verfügbarkeit MA → Dispo (`state:verf`)
- **MA écrit** : Profil « MEINE VERFÜGBARKEIT » (`cycVerf`, App L21578). Valeurs `plus | nein`, sur trois semaines.
- **Dispo lit** :
  - Plan (PlanEdit L7638 / L7856 / L10368, ErsatzKette) ;
  - Cockpit (« Verfügbarkeits-Konflikt », L6322) ;
  - `AbwesenheitenView` ;
  - assistant.
- **Pas de cloche.**
- **Doublon** : l'Anforderung `verfuegbarkeit_abfragen` (AF-1) n'a pas d'écrivain.

### FG-1 · Fahrgemeinschaft
- **Dispo écrit** : vue `fahrgemeinschaft` (`FahrgemeinschaftBereich`) → `state:fahrgemeinschaft(en)`.
- **MA lit et répond** :
  - Profil `MaFahrgemeinschaftPanel` (App L20184) ;
  - `SchichtFahrgemeinschaft` (Plan) ;
  - gestes `empfangBestaetigen`, `mitfahrtAbsagen` (motif obligatoire), `fgProblemRepository.melden` (`state:fahrgemeinschaft_probleme`).
- **Cloches** : à `dispo:<drole>` et `dispo:fahrgemeinschaft` (fahrgemeinschaft/repository.js L647, L1089). La Dispo lit dans `FgProbleme`.

### UK-1 · Unterkunft
- **Dispo écrit** : vue `unterkunft`. **MA lit** : `MaUnterkunftPanel` (App L20087).
- **MA signale** : « Problem melden » → `unterkunftProblemMelden` (App L20125), cloche `unterkunft_problem` aux rôles `UNTERKUNFT_PROBLEM_EMPFAENGER`.

### FZ-1 · Fahrzeug
- **MA écrit** : `MaFahrzeugPanel` (App L20339), Übernahme / Rückgabe par QR, `fp.panneMelden`.
- **Dispo lit** : vues `fzprotokoll`, `fzpostfach`, `fzereignis`.

### PR-1 · Profil MA → Stammdaten Dispo
- **MA écrit** : `MaProfil` (App L21562).
  - `updMe` réécrit `app:stammdaten` (adresse et point de départ, téléphone, anniversaire, contact d'urgence). Ces données sont lues par la Dispo : Stammdaten, Kraftstoff (distances), plan, contacts.
  - `setQualis` (`state:qualis`, « Meine Nachweise ») est lu par la Dispo : Cockpit (Nachweis abgelaufen), vue `dokumente`, `planbar`.
  - `FirstLogin` écrit les Stammdaten (setupOk).
- **Uniquement local** : `setUi` (thème, police).
- **Profil wechseln** : double casquette.

### QM / Notation (MA ↔ Dispo)
- **NT-1 · Stellungnahme** :
  - la Dispo demande (`bitteUmStellungnahme`, cloche, cible `{tab:"antr", modal:"gespraech"}`) ;
  - le MA répond dans `MaStellungnahme` (App L20039, `state:notation`) ;
  - la Dispo lit dans la vue `notation` et dans la file MitteilungenZentrale (`stellungnahme`).
- **QM-1 · Abweichung melden** : le MA écrit par `MaAbweichungMelden` (Heute, App L19991) dans `state:nichtkonformitaeten` ; la Dispo lit dans la vue `abweichungen`.
- **QM-2 · NK-Erklärung** : la Dispo (QM) pose la question ; le MA répond dans `MaNkErklaerungen` (`erklaerungAbgeben`, App L20042).

---

## 12. Notifications, push, Nicht stören, Aufgaben

### NO-1 · Cloche
- **Dispo** : `NotificationBell who=glockeWer` (App L5580), adresse `dispo:<drole>` et `konto:`.
- **MA** : `NotificationBell who={art:"ma", id, kontoId}` (App L19833).
  - Ouvrir un avis appelle `maZielTab(ziel)` (onglet, sinon plan, antr ou heute).
  - Accusé de lecture seulement si `quittiert`.
  - Gestes Bestätigen / Ablehnen : voir BS-2.

### NO-2 · Push
- **MA** : s'abonne par `PushOptIn` (Profil, App L21854 ; RPC `push_geraet_eintragen`) et `PushEinladung` (Heute).
- **Envoi** : `push-dispatch`.
- **Dispo voit qui le push n'atteint pas** : `PushErreichbarkeit` dans la cloche Dispo (NotificationBell L315, RPC `push_erreichbarkeit`). C'est la seule lecture Dispo d'un état push MA.
- **Côté Dispo-Team** : `TeamPushHinweis`.

### NO-3 · Nicht stören (table `ma_nicht_stoeren`)
- **MA écrit** : `PushOptIn` → `NichtStoerenZeile` → RPC `nicht_stoeren_setzen` (notifications/nichtStoeren.js). Il est affiché dans l'en-tête MA (`MaCab.KopfZeile`, `nicht_stoeren_lesen`).
- **Lecteur** : uniquement `push-dispatch` (`push_nicht_stoeren_lage`).
- **Aucun lecteur Dispo** : la Dispo ne sait pas qu'un avis a été retenu.

### TD-1 · Aufgaben / « Bitte erledigen »
- **Stockage** : les Aufgaben Dispo vivent dans `state:koordination.todos` (vues `todos`, `todosall`, `koord`).
- **Carte MA** : `todo/teamAufgabe.js` prépare la carte MA « Bitte erledigen » (`maKarte`) et la carte Dispo (`teamAufgabeKarte`), mais **aucun écran ne les appelle**. `teamAufgabeAusNachricht` n'a pas non plus d'appelant.
- **Dispo-Team** : l'« aufgabe » attachée à un message de `state:dispomsgs` reste interne à la Dispo.
- **Bilan** : aucun circuit d'Aufgabe Dispo → MA n'existe. Le MA ne reçoit des « demandes » que par AF-1 (sans écrivain), LN-2, Aushang et Stellungnahme.

---

## Doublons / chemins parallèles

1. **MA → bureau, cinq canaux de message** :
   - (a) `state:msgs`, segment « Disposition » avec topic, lu par `MsgsView`, sans cloche ;
   - (b) fil d'Abteilung `chat:konv:a_*`, lu par `DispoPosteingang`, avec cloche ;
   - (c) fil de chantier `chat:konv:b_*`, lu par `DispoChatFaeden`, avec cloche aux profils plan ;
   - (d) « Alle Mitarbeiter » (`team_alle_*`), sans cloche ;
   - (e) Sakra-Kanal (`state:sakrakanal`), pour les Sakras.

   Les trois premiers sont tous **montés dans la même vue `msgs`**. Le choix du topic dans (a) (« Lohn → Lohnbüro… », App L21456) fait la même chose que le choix de l'Abteilung dans (b). `MsgsView` répond dans (b) quand un fil d'Abteilung est ouvert, sinon dans (a).
2. **Dispo ↔ Dispo, trois circuits** : `state:dispomsgs` (Dispo-Team, vue `showroom` « Team »), `state:showroom` (ancien `ShowroomView` non monté, clé encore chargée) et `dispo_gruppe_*`. Les groupes `team_gruppen` (Dispo plus MA) sont un quatrième circuit, sans écran MA.
3. **« Vor Ort », trois écritures pour le même fait** :
   - `state:anwesen` (MaPlan, lu par Durchführung et la paie) ;
   - `state:sonstige_antraege.checkins` (`checkinBuchen`, lu par la vue `antr` et la Notation) ;
   - `ma_checkin_status` (RPC, lu par `StatusHeute` dans `antr`).

   HeuteHeld et Anträge écrivent les deux derniers ; MaPlan écrit le premier. La Dispo lit chacun dans un écran différent (`durchfuehrung` contre `antr`).
4. **Tausch, trois chemins** :
   - `state:antraege` typ `tausch` (`ANTRAG_ZIELE`, hérité, aucun bouton) ;
   - `state:sonstige_antraege` (TS-1, actif) ;
   - `team_tausch` (AF-2 : seule la réponse du collègue est branchée).
5. **Routage des Anträge, trois tables qui divergent** :
   - `ANTRAG_ZIELE` codée en dur (App L19742 : krank → einsatzleiter ; sonstige → teamleiter ; gespraech absent) ;
   - `antragGlockenEmpfaenger` / `ENTSCHEID_RECHT` dans antraege/logic.js ;
   - `team_einreichen_ziel` / `EINREICHEN_ZIEL` (urlaub, krank, gespraech, sonstiges → verwaltung).
6. **« Gesendet » contre `team_eingaenge`** : deux notions d'« envoyé / reçu ». Seul `state:antraege` est lu ; `team_eingaenge` n'a pas d'appelant.
7. **Demandes Dispo → MA** :
   - Anforderung (`team_anforderung`, sans écrivain) ;
   - `state:lnanfragen` (LN-2) ;
   - Aushang avec Lesebestätigung (AH-1) ;
   - groupe Unterweisung avec Bestätigung (CH-6) ;
   - Stellungnahme (NT-1) ;
   - relance Bestätigung (BS-2 : `state:msgs` plus `state:erinner`).

   Les types d'Anforderung `ln_anfordern`, `aushang_lesebestaetigung`, `schicht_bestaetigen` et `wochenplan_senden` doublent LN-2, AH-1, BS-2 et BS-1.
8. **Unterweisung, trois supports** : `public.schulungen`, Aushang et groupe `unterweisung`.
9. **Plan envoyé, deux traces** : une Mitteilung dans `state:msgs` et `state:wa`, plus des cloches. L'envoi WhatsApp unitaire n'écrit que `state:wa`.
10. **Absage, Problem, Notfall** : un message dans `state:msgs` plus une cloche `ma-meldung:*`. Le Cockpit les relit dans `state:msgs` en parsant le préfixe du texte (« ✋ ABSAGE », topic `problem`).
11. **Aushänge, deux montages MA** : Heute et MaChat. **Deux magasins** : `state:anschlaege` et l'ancien `state:brett` (chargé, migré).
12. **Réponses des Anträge chez le MA, trois retours** : `st-chip` (MaAntraege), message dans `state:msgs` (`maNachricht`) et cloche `antrag_entschieden`. Gesendet ne lit que le premier magasin.

---

## Écritures MA sans lecteur Dispo, et l'inverse

**Le MA écrit, la Dispo ne lit pas :**
- statut de chat (`ma_chat_status`, CH-8) ;
- sondages et vocaux : la Dispo n'en voit que le texte de remplacement (CH-9, CH-10) ;
- fils privés `d_` : voulu (CH-3) ;
- Nicht stören : seul push-dispatch le lit (NO-3) ;
- PSA quittiert (`state:psaq`, PSA-1) ;
- message `state:msgs` vers la Disposition : il est lu, mais **sans cloche ni push** (CH-1) ;
- réponse Für dich (`team_anforderung_antworten`) : aucun écran Dispo ne lit `team_anforderungen_lesen` (AF-1) ;
- réponse du collègue au Tausch (`team_tausch_antworten`) : `team_tausch_entscheiden` n'a pas d'écran Dispo (AF-2) ;
- Bestätigung d'un message de groupe Unterweisung : impossible pour le MA, faute d'écran (CH-6).

**La Dispo écrit (ou devrait écrire), le MA ne lit pas :**
- groupes `team_gruppen` contenant des MA : aucun écran MA (CH-6, `GruppenNachweise` non monté) ;
- carte « Bitte erledigen » / Aufgabe vers `ma:<id>` : modèle prêt, rien de branché (TD-1) ;
- `team_faden_runde` (Bauleitung du fil) : aucun appelant (CH-2) ;
- `team_eingaenge` : ni écrivain ni lecteur à l'écran (AN-4).

**Circuits à moitié branchés :**
- Anforderung : lecteur MA prêt, écrivain Dispo absent (AF-1) ;
- Tausch par collègue : entrée MA absente, sortie Dispo absente (AF-2).

**Lectures faites avec le compte Dispo en viewAs** (des données du compte connecté, pas du MA regardé) :
- Alle Mitarbeiter (CH-5) ;
- Für dich : masqué (AF-1) ;
- statut et sondages : masqués (hotfix) ;
- `HeuteFreiQuellen` dit « on ne sait pas ».
