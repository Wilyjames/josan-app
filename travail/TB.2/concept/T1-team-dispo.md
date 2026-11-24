# T1 · Étape B · Team Dispo — Rückmeldung, « braucht GF », Weitergabe, Zielgespräch, cloches

Agent T1 (TB.2). Lecture seule du worktree `/home/user/tb-wt` (sha 20d67e1975). Aucun fichier du dépôt touché, aucun appel réseau, aucune donnée réelle. Personnes = rôles ou « Person A / Person B ».

**Thèse en une phrase.** Le dialogue GF ↔ personne autour du Tagesbericht **ne passe pas par les messages directs de Team Dispo** (`state:dispomsgs` est une seule ligne KV lue par tout porteur de `schreiben.nachrichten`) : le *contenu* vit derrière les RPC du Tagesbericht (mêmes portes que la Stufe A), et Team Dispo sert de **surface** grâce à ce qui existe déjà : la cloche `konto:<id>` (rubrique Team « Mitteilungen »), le Termin du fil DM (`dispo_chat_termin_anlegen`, déjà au serveur), et les règles de calme existantes (`pushSammeln`, `p_vor_start`, retrait par `quelle_id`).

---

## 1. Ce qui existe dans le code (preuves)

### 1.1 Tagesbericht Stufe A (base de B)
- Portes : `tagesbericht_konto()` → `leitung` (`sonder.vollzugriff`, testé d'abord) / `buero` (`role='disposition'`) / refus — `supabase/migrations/20261124210000_tagesbericht_basis.sql:244-268`. Mitarbeiter, inactif, anon : jamais (`:31-33`).
- Écriture : soi seulement, tâches de SES fonctions du jour (`tagesbericht_themen_am`, `:274-290` ; contrôle dans `tagesbericht_tag_schreiben`, `:403-…`). **Conséquence pour la Weitergabe : un collègue ne peut aujourd'hui écrire aucune tâche qui n'est pas de ses fonctions** → il faut une porte serveur.
- Remplaçant : `vertretung_aktiv` = (fonction, date) où le titulaire a `status in ('urlaub','krank','frei')`, **jamais le statut** (`:381-396`, commentaire `:53-55`). Le remplaçant ne voit que « à couvrir ». Limite : rien tant que le titulaire n'a pas écrit son statut (un malade n'écrit pas à 8 h).
- `STATUS_PRIVAT = ["krank"]` est exporté (`src/modules/tagesbericht/konstanten.js:31`) mais **utilisé nulle part** (grep : 0 lecteur hors konstanten.js) — la garde est aujourd'hui seulement au serveur. À brancher dans B (voir §3).
- Table `tagesbericht_signale` vide, lue par aucune RPC, réservée à l'étape C (`:22-23`, `:162-169`).
- Données GF : `tagesbericht_team` rend par jour des **compteurs** (`n_erledigt/n_geplant/n_ziel`), pas les textes (`:584-627`) ; le texte se lit par `tagesbericht_lesen` (leitung).

### 1.2 Team Dispo (`src/modules/dispoteam`)
- Messages directs = **une ligne KV `state:dispomsgs`** (`logic.js:41`, lecture entière `nachrichtenRepository.js:58`) ; lecture serveur par `app_state_lesematrix('state:dispomsgs','schreiben.nachrichten')` « les 15 profils Dispo portent le droit » (`20261106150400_dispoteam_dispomsgs_garde.sql:29-31`). Le filtrage par participant est **côté client** (`logic.js:453` `faden`). ⇒ **Tout texte mis en DM est lisible, au niveau des données, par tout compte Dispo.** Impropre à un retour de la GF sur le travail d'une personne.
- `dispo_nachricht_senden` accepte des champs libres non vérifiés (`bezug`, etc. : `20261108240300_team_dispo_senden_inhalt.sql:128-136` retire seulement les champs serveur) — un « lien vers le Tagesbericht » en DM serait falsifiable (sans danger tant que l'ouverture repasse par `tagesbericht_lesen`, mais sans valeur de preuve).
- Arts de message : `nachricht, frage, aufgabe, empfehlung, verweis, erinnerung, audio` (`logic.js:48`) ; « Aufgabe » réservée au droit serveur `sonder.aufgabe_geben` (`20261108210000_sonder_aufgabe_geben.sql:12-23`, contrôle `…240300…:91-93`) ; Empfehlung → « als Aufgabe übernehmen » vers la Koordination (`logic.js:628-662`). `verweis` : liste fermée `baustelle, schicht, mitarbeiter, fahrzeug, dokument` (`logic.js:58`).
- Cloche DM : `dmGlocke` → `konto:<id>`, typ `dispo_nachricht`, **jamais le texte** (« Neue Nachricht von <Vorname> »), id stable `dm:<msg>:konto:<id>` (`logic.js:671-708`).
- Cloche faite **par le serveur** dans une RPC : l'Erwähnung, `notification_upsert(v_u,'dispo_erwaehnung',…,'dm:'||id||':erw:konto:'||v_u, ich)` (`…240300…:155-162`). C'est le modèle à suivre pour B (le client ne fabrique pas la cloche).
- Sourdine d'un DM : trigger `trg_05_dispo_dm_stumm` sur `notifications`, ne tait que `dispo_nachricht` (`20261108240100_team_dispo_dm_stumm.sql:14-34`).
- **Termin dans un fil Dispo, déjà au serveur** : `dispo_chat_termin_anlegen(p_faden, p_id, p_titel ≤80, p_beginn, p_ort ≤60)`, fil `dispo:dm:<a>:<b>` (ids triés), porte = les deux participants membres Dispo actifs (`20261108240400_team_dispo_umfragen_termine.sql:85-113`, `:266-306`) ; zusagen/absagen/lesen (`:309-380`) ; quota 20/24 h ; **« Pas de cloche, pas de déclencheur »** (`:32`). Table partagée avec le chat MA (`ma_chat_termine`, `20261108220300_ma_chat_termine.sql:40-60`), RPC MA bornées à `chat:konv:%` (`20261108250300_ma_chat_termin_form.sql:6-17`).
- Client : `kommServer.termineLesen(faden)` / `terminZusagen` existent (`kommServer.js:205`, `:242`) mais l'écran ne lit que le fil du groupe (`komm/KommTeam.jsx:585`) ; **aucun appel client à `dispo_chat_termin_anlegen`** (grep 0).
- Statut Team « 24 h » : refuse les emojis de maladie (Art. 9) (`20261108240200_team_dispo_status.sql:30-32`) — même doctrine que « krank privé ».
- Rubrique Team « Mitteilungen » = la cloche Dispo, filtres `Alle / Ungelesen / Erwähnungen / Aufgaben` (`komm/kommRubriken.js:6`, `:25-45`). Une cloche `konto:` d'un type neuf y apparaît **sans code Team neuf**.
- Noms : `dispoKontenLesen()` (`kontenLeser.js:11-19`) ; prénom serveur `dispo_anzeige_vorname`.

### 1.3 Chat (`src/modules/chat`) et Mitteilungen (`src/modules/mitteilungen`)
- `faktFaden.js:1-130` : « un fil qui NAÎT AVEC UN FAIT et meurt avec lui », rouvert depuis l'écran du fait, « AUCUN DROIT » ajouté. **Doctrine reprise**, mais l'objet est refusé : adressé à un **profil** (drole), pas à une personne, stocké en `chat:konv`.
- `chat/termine.js:1-25` : bornes du Termin (80/60, −1 j / +365 j) — mêmes bornes que le serveur Dispo.
- `mitteilungen/MsgsView.jsx` = Dispo ↔ Mitarbeiter : **ne doit jamais porter le Tagesbericht** (Mitarbeiter = rien).

### 1.4 Cloches (`src/modules/notifications`, `supabase/functions/push-dispatch`)
- Adresse personnelle `konto:<id>`, l'Admin ne la reçoit pas (`notifications/logic.js:95-128`). Lecture de l'Admin dans le Postfach d'autrui : n'écrit rien (`postfach.js:20-25`).
- `notification_upsert(…, p_quelle_id, p_absender, p_vor_start)` : une ligne par `(empfaenger_id, quelle_id)` ; contenu changé ⇒ la ligne repart non lue **et le push se réarme** (`20261113432830_a2m_notification_upsert.sql:96-122`) ; **`p_vor_start = true` écrit la cloche sans push** (`:39-40`). Garde anti-résurrection (même contenu ne rallume pas une cloche retirée) : `20261124030000_notification_upsert_garde_auferstehung.sql:1-32`.
- `notification_upsert_gruppe` (N destinataires, un appel) : `20261113432310_t24_notification_upsert_gruppe.sql:1-60` ; `notification_upsert_geplant` (`sichtbar_ab`) existe (`:48-50`).
- Push : **regroupement** à partir de 3 avis d'un même destinataire dans un tour, sauf `kritisch` (`push-dispatch/index.ts:140-186`, `SAMMEL_AB = 3`) ; « Nicht stören » réservé au Mitarbeiter (`:196-230`, `notifications/nichtStoeren.js`).
- Retrait quand l'élément est erledigt : clé `glocke:erledigt_raeumt_1123` (`erledigtRaeumt.js:1-40`) ; balayage groupé (`aufraeumen.js:1-30`).
- Actions dans la cloche par typ (`bestaetigen/ablehnen/snooze/nav/antworten`) : `notifications/logic.js:277-313`.

---

## 2. Le concept de l'axe

### 2.0 Principes
1. **Un fil = un fait** (doctrine `faktFaden`) : le fil est attaché à **(personne, jour)** ou **(personne, jour, tâche)** de SON rapport. Il se rouvre depuis le jour, part avec le jour, ne vit nulle part ailleurs.
2. **Le contenu reste derrière les portes du Tagesbericht** (personne + leitung). Team Dispo ne reçoit que la **cloche** (titre sans texte) et, pour le Zielgespräch, le **Termin** du fil DM (titre neutre).
3. **Aucun droit neuf.** Écrire une Rückmeldung = `sonder.vollzugriff` (leitung, déjà). Répondre / signaler / passer = compte `buero` sur SON rapport. Les cloches sont posées **par le serveur** dans les RPC (modèle Erwähnung), jamais par le client.
4. **Moins de cloches** : une cloche par fait et par destinataire (`quelle_id` stable), mise à jour en silence tant qu'elle n'est pas lue ; retrait dès que le fait est réglé.

### 2.1 Rückmeldung de la GF (fil sur un jour ou sur une tâche)
- **Où** : dans le lecteur GF (`PersonLeser` → `MeinTagesbericht nurLesen`), chaque jour et chaque `ThemaKarte` porte « Rückmeldung » ; chez la personne, le même fil s'affiche sous le jour / la tâche, avec « Antworten ».
- **Forme** d'un message : texte 1–2000, auteur (prénom serveur), horodatage, `bezug = tag | thema`, `zitat_feld` facultatif (`erledigt | geplant | zielbezug` : la GF répond à un champ précis, sans recopier le texte).
- **Qui écrit** : leitung sur tout rapport ; la personne **seulement dans les fils de son rapport**. Aucun tiers. Un remplaçant écrit dans les fils de **son** rapport (les tâches qu'il a couvertes y sont), jamais dans celui du titulaire.
- **Correction** : l'auteur corrige dans les 15 min (ancienne valeur dans `korrekturen`), retire ensuite (`zurueckgezogen_am`, la bulle reste « zurückgenommen ») ; jamais de DELETE.
- **Lu** : « Gelesen » posé quand le destinataire ouvre le jour (une ligne de lecture par personne et par fil). La lecture de l'Admin n'écrit rien (doctrine Postfach).
- **Refus** : jour futur (> aujourd'hui) → 22023 « Rückmeldung nur zu einem vergangenen oder heutigen Tag » ; tâche hors du rapport ce jour-là → 22023 ; profil hors Tagesbericht → 42501 ; Weiterleiten / zitieren vers Team, Alle ou un DM : **aucun bouton** (le fil n'est pas un message Dispo, il ne peut pas être transféré).

### 2.2 Signal « braucht GF » posé par la personne
- Bouton **« Braucht GF »** sur le jour ou sur une tâche (bascule), option **« Dringend »** (rare). Texte facultatif ≤ 280 (« Worum geht's? ») qui devient le premier message du fil.
- **Bornes** : sur son rapport seulement ; jour de −30 j à +14 j (on peut demander la GF pour une tâche *geplant* demain) ; au plus 1 signal ouvert par (jour, tâche) ; 10 signaux ouverts par personne (au-delà 22023 « Zu viele offene Punkte — bitte bündeln »).
- **Clôture** : la GF répond avec la case « Erledigt » (cochée par défaut), ou « Erledigt ohne Antwort » ; la personne peut retirer son signal (« Zurückziehen ») tant qu'il n'est pas clos. Clôture ⇒ retrait de la cloche GF (et de la ligne du tableau GF).
- **Côté GF** : tuile **« Braucht GF (n) »** du Team-Cockpit + liste « Offene Punkte » (personne, jour, tâche, depuis, Dringend), triée Dringend puis ancienneté ; clic = le jour ouvert dans le lecteur, fil déplié.
- Le signal **n'est pas** un `tagesbericht_signale` (table de l'étape C, types de signaux des modules) : nom distinct pour éviter la confusion ; l'étape C pourra le lire comme source « un propriétaire par signal ».

### 2.3 Passer une tâche à un collègue (« Weitergeben »)
- **Objet** : une **tâche fixe (Thema) pour UN jour** (aujourd'hui ou à venir ≤ 14 j). Ce n'est **pas** la passation durable d'une fonction (étape D / `funktionUebergeben` de `stammOps.js`) ni une Aufgabe de la Koordination.
- **Geste** : sur la `ThemaKarte`, « Weitergeben … » → choix du collègue (comptes bureau actifs, liste `dispoKontenLesen`, jamais un Testkonto ni un Mitarbeiter), date, note ≤ 280. État `angeboten`.
- **Le collègue** reçoit une cloche « Person A gibt dir eine Aufgabe ab: <Titel> · Di 25.11. » (titre de la tâche fixe = référentiel, pas un texte du rapport) ; il **annimmt** ou **ablehnt** (dans le Tagesbericht, la cloche y mène : action `nav`). Pas de réponse avant la fin du jour → `verfallen` (calculé à la lecture, rien n'est écrit).
- **Effet** de « angenommen » : la tâche entre dans les tâches du jour du collègue (troisième source à côté de haupt / vertretung : `art = 'weitergabe'`), il l'écrit dans **son** rapport. Chez Person A, la carte montre « an Person B weitergegeben (angenommen) » ; A peut encore écrire (travail partagé), rien n'est retiré.
- **Ce que le collègue ne voit jamais** : les textes de A, son statut, la raison de la remise. Ce que A ne voit jamais : pourquoi B refuse (ni son statut).
- **Refus** : collègue déjà titulaire ou remplaçant actif de la fonction ce jour → 22023 « Person hat die Aufgabe schon » ; tâche que A ne tient pas ce jour → 42501 ; chaîne (B repasse la tâche reçue) → 22023 ; date passée → 22023 ; soi-même → 22023.
- **GF** : voit toutes les remises (cockpit, ligne « Weitergaben ») ; **peut remettre directement** une tâche d'un jour (`zugewiesen`, sans acceptation) — question Q3.

### 2.4 Zielgespräch posé en Termin
- La GF, depuis le lecteur (ou la carte personne du cockpit), « Zielgespräch planen » : date/heure, lieu facultatif, lien facultatif vers un objectif (étape E/T4).
- **Réutilise** `dispo_chat_termin_anlegen` sur le fil **`dispo:dm:<gf>:<personne>`** (ids triés) : la porte serveur des deux participants existe déjà ; titre **neutre et fixe** « Zielgespräch » (jamais un contenu, jamais un motif) ; la personne « Zusagen » comme pour tout Termin Team.
- Visible : dans la conversation Team avec la GF (carte Termin), dans le jour du Tagesbericht des deux (ligne « 📅 14:00 Zielgespräch »), dans le Team-Kalender GF.
- Absage par l'auteur (`dispo_chat_termin_absagen`) ; Termin passé sans compte rendu → rappel doux à la GF le lendemain (une cloche, info, sans push).
- Refus : personne inactive ou hors Dispo → 42501 (porte du fil) ; plus de 20 Termine / 24 h → 54000 (quota existant).

### 2.5 Les cloches : moins, pas plus
| Fait | Destinataire | `quelle_id` (stable) | Prio | Push |
|---|---|---|---|---|
| Rückmeldung (jour D) | personne | `tb:rm:<profil>:<D>:konto:<id>` | wichtig | 1er non lu seulement ; tant que non lu, mises à jour **silencieuses** (`p_vor_start`) |
| Antwort de la personne | la GF auteur du fil | `tb:aw:<profil>:<D>:konto:<gf>` | info | idem |
| Braucht GF | GF (Q1) | **une par jour** `tb:gf:<jour_berlin>:konto:<gf>`, titre « Tagesbericht: n Punkte für die GF » | wichtig | au 1er signal du jour ; la suite met à jour sans push |
| Braucht GF · Dringend | GF | `tb:gfd:<signal>:konto:<gf>` | kritisch | oui (seul, hors regroupement, accusé requis) |
| Weitergabe angeboten | collègue | `tb:wg:<id>:konto:<id>` | wichtig | oui |
| Weitergabe entschieden | donneur | `tb:wgd:<id>:konto:<id>` | info | non (silencieuse) |
| Zielgespräch | personne | `tb:zg:<termin>:konto:<id>` | wichtig | oui ; rappel J-1 par `sichtbar_ab` |

Règles :
1. **Retrait** (`zurueckgezogen_am`) dès que le fait est réglé : signal clos/retiré, Weitergabe décidée/verfallen, Termin abgesagt, message zurückgenommen ; ouverture du jour = cloches du fil marquées lues (comme `mitteilungenDesFadens`, `kommRubriken.js:38-41`).
2. **Absent = silence** : si le destinataire a ce jour le statut `urlaub|krank|frei` dans son Tagesbericht, la cloche s'écrit **sans push** ; personne n'apprend pourquoi.
3. **Jamais** de cloche pour : sa propre action, une correction, une lecture, un signal retiré avant d'être vu (la cloche disparaît simplement).
4. Pas de cloche à l'Admin (adresse `konto:` personnelle, `logic.js:95-128`) ; il lit dans le cockpit.
5. Le titre ne porte **jamais** un texte du rapport ni un statut ; seulement prénom, date, titre de la tâche fixe.
6. Les mises à jour silencieuses n'empêchent pas le regroupement du push-dispatch (≥ 3 avis par tour ⇒ un seul message, `index.ts:149-186`).
7. Option (Q2) : cloche GF « braucht GF » en **résumé quotidien** à heure fixe (`notification_upsert_geplant`, `sichtbar_ab`) au lieu du 1er signal.

---

## 3. Ce que voit chaque rôle

| | Personne (buero, profil principal) | Remplaçant | GF (`sonder.vollzugriff`, drole chefin) | Admin (`sonder.vollzugriff`, master) | Collègue | Mitarbeiter |
|---|---|---|---|---|---|---|
| Son rapport + fils | oui, lit/répond | son propre rapport seulement | tous, écrit Rückmeldung | tous, lecture (écriture : Q5) | non | rien |
| Statut « krank » d'autrui | — | **jamais** (seulement « Funktion X zu vertreten ») | oui (décidé) | oui | jamais | rien |
| Braucht GF | pose / retire sur son rapport | — | tuile + liste + cloche | liste, pas de cloche | non | rien |
| Weitergabe | donne ; reçoit (titre tâche, date, prénom, note) | idem | toutes ; peut assigner (Q3) | toutes (lecture) | celles qui lui sont adressées | rien |
| Zielgespräch | son Termin (Team + jour) | — | les siens + Team-Kalender | Team-Kalender (lecture) | non (fil DM à deux) | rien |
| Cloches | les siennes | les siennes | les siennes | aucune neuve | Weitergabe reçue | rien |

Gardes à brancher côté client : `STATUS_PRIVAT` utilisé partout où un remplaçant voit un jour d'autrui (aujourd'hui seulement « zu vertreten ») et dans les libellés de cloche ; en `nurLesen` (viewAs), aucun geste (modèle `kommServer.js:45`).

---

## 4. Données et serveur

Migration neuve **`2026112x_tagesbericht_dialog`** (+ inverse + banc PGlite), mêmes règles que le lot 1 : RLS activée sans policy, tout révoqué, `tabellen_klassen`, jamais de DELETE, RPC SECURITY DEFINER `search_path ''`, refus 42501 si `tagesbericht:modul` **ou** `tagesbericht:dialog` absent. **Les RPC de la Stufe A ne sont pas réécrites** (une RPC neuve de lecture, pas un champ ajouté à `tagesbericht_lesen`), sauf une ligne : la troisième source de `tagesbericht_themen_am` (Weitergabe acceptée) — à poser par `create or replace` à l'octet + une branche, sous la clé.

Tables :
- `tagesbericht_rueckmeldungen` (id, profil_id = propriétaire du rapport, datum, thema_id null = jour, von, text ≤ 2000, zitat_feld null, client_id unique par auteur, erstellt_am, korrekturen, zurueckgezogen_am).
- `tagesbericht_faden_gelesen` (profil_id lecteur, rapport_profil, datum, thema_id null, gelesen_bis).
- `tagesbericht_gf_punkte` (id, profil_id, datum, thema_id null, dringend, gesetzt_am, erledigt_am, erledigt_von, zurueckgezogen_am) ; unique ouvert par (profil, datum, thema).
- `tagesbericht_weitergaben` (id, thema_id, datum, von, an, notiz ≤ 280, art `angebot|zuweisung`, status `angeboten|angenommen|abgelehnt|zurueckgezogen`, entschieden_am).
- `tagesbericht_zielgespraeche` (termin_id → `ma_chat_termine.id`, profil_id, gf_id, ziel_ref null) : le lien jour ↔ Termin ; le Termin lui-même reste dans la table existante.

RPC (toutes `authenticated`, jamais anon) :
- `tagesbericht_dialog_lesen(p_profil, p_von, p_bis)` → `{ faeden:[{datum, thema_id, nachrichten:[…], gelesen_bis}], punkte:[…], weitergaben:{gegeben:[…], erhalten:[…]}, zielgespraeche:[{termin_id, beginn, ort, abgesagt}] }` — soi, ou leitung. Une Weitergabe *erhalten* ne rend que : titre de la tâche, nom de la fonction, date, prénom du donneur, note.
- `tagesbericht_rueckmeldung_schreiben(p_profil, p_datum, p_thema, p_text, p_zitat_feld, p_client_id, p_erledigt bool)` — leitung sur tout ; buero sur soi ; rejeu identique = même ligne.
- `tagesbericht_rueckmeldung_korrigieren / _zuruecknehmen(p_id, …)` — l'auteur.
- `tagesbericht_faden_gelesen(p_profil, p_datum, p_thema)` — le lecteur ; no-op pour l'Admin qui lit le rapport d'un autre.
- `tagesbericht_gf_punkt_setzen(p_datum, p_thema, p_an, p_dringend, p_text)` — soi ; `tagesbericht_gf_punkt_erledigen(p_id)` — leitung.
- `tagesbericht_gf_punkte_offen()` — leitung (tuile cockpit).
- `tagesbericht_weitergabe_anbieten(p_thema, p_datum, p_an, p_notiz, p_client_id)` ; `_entscheiden(p_id, p_ja)` (le destinataire) ; `_zurueckziehen(p_id)` (le donneur, tant que `angeboten`) ; `_zuweisen(...)` (leitung, si Q3 = oui).
- `tagesbericht_zielgespraech_planen(p_profil, p_beginn, p_ort, p_ziel_ref)` — leitung : `perform public.dispo_chat_termin_anlegen('dispo:dm:'||least||':'||greatest, …, 'Zielgespräch', …)` (même `auth.uid()`, même porte, même quota), puis la ligne de lien et la cloche.
- Cloches : `notification_upsert(..., p_quelle_id, p_absender := auth.uid(), p_vor_start := <silence>)` **dans** ces RPC ; `ziel` = `{view:"tagesbericht", datum, thema}` (personne) / `{view:"tagesberichte_team", profil, datum}` (GF). Le calcul « silence » lit la cloche existante (`gelesen_am is null`) et le statut du destinataire dans `tagesbericht_tage` (même schéma, jamais l'Abwesenheit).

Erreurs : 42501 (droit / clé), 22023 (message allemand à montrer), 40001 (ligne changée par un autre appareil), 54000 (quota).

DSGVO : un retour de la GF sur le travail est une donnée de **contrôle de comportement / performance** → même durée que le rapport (proposé 3 ans), purge par archivage, information à la première ouverture complétée d'une phrase (« Rückmeldungen der Geschäftsführung werden mit deinem Tagesbericht gespeichert »). Betriebsrat : §87 (1) 6 BetrVG concerné s'il existe (cf. garde-fous v6 §2).

---

## 5. La clé et le découpage en lots

- Clé **`read_from["tagesbericht:dialog"] = "an"`**, exige `tagesbericht:modul`. Absente = AUS : aucun bouton, aucune RPC, aucune cloche neuve ; Stufe A identique octet pour octet. Retour : valeur `"aus"` (UPDATE `||`, jamais retrait). Les cloches déjà posées restent ; leur `ziel` ouvre une vue que la clé AUS ne monte pas → repli normal du tieflink (à vérifier au banc). Fiche `docs/schalter/tagesbericht-dialog.md`.
- **B1 · serveur** : migration + inverse + banc PGlite (un cas nommé par refus ; remplaçant ne lit jamais `krank` ni un fil du titulaire ; collègue ne lit rien ; Mitarbeiter 42501 ; Admin lit sans marquer lu ; cloche une par `quelle_id` ; silence si non lu ou absent ; aller/retour/re-aller ; mutant : sans contrôle de propriétaire, le banc tombe).
- **B2 · personne** : `logic.js` (pur : fil d'un jour, état d'une Weitergabe, verfallen, tri), repository/hooks, fil sous jour et `ThemaKarte`, « Braucht GF », « Weitergeben », ligne Termin dans le jour. Fichiers d'A4/A5 : ajout, pas de réécriture.
- **B3 · GF** : tuile « Braucht GF » et « Offene Punkte » (Team-Cockpit), fil dans le lecteur, « Zielgespräch planen », Weitergaben au cockpit, Termine au Team-Kalender.
- **B4 · Team Dispo (petit, coordonné)** : lire les Termine du fil DM ouvert (`kommServer.termineLesen('dispo:dm:…')` déjà prêt ; `KommTeam.jsx:585` ne lit que le groupe) ; entrées `tagesbericht_*` dans `AKTIONEN_REGISTRY` (`notifications/logic.js:279`) en `nav` ; libellés dans `kommAnsicht`/`mitteilungZeile` (filtre « Aufgaben » pour Weitergabe et braucht GF). Hors du module tagesbericht → jeton du coordinateur.
- Relecture M3 par lot ; pose M8 (staging → sonde → prod), comme la Stufe A.

---

## 6. Risques et ce qui est soumis au OUI de M3

Risques :
1. **Fuite par la mauvaise surface** : la tentation de « juste envoyer un DM » mettrait le retour de la GF dans `state:dispomsgs`, lisible par tous les comptes Dispo au niveau des données (§1.2). Refus écrit dans le concept ; banc : aucune RPC du dialogue n'écrit `app_state`.
2. **Remplaçant et « krank »** : `vertretung_aktiv` ne révèle pas le statut, mais un libellé client maladroit (« Person A ist krank ») le ferait. `STATUS_PRIVAT` à brancher + banc de rendu (le mot « Krank » absent de toute vue non-leitung d'un jour d'autrui).
3. **Le malade du matin** : sans statut écrit, aucune Vertretung. Remède sans paie : la GF pose « Heute vertreten » sur une fonction/jour (marque sans motif, lue par `vertretung_aktiv`) — c'est un geste de T3 ; ou le lien Abwesenheit (ci-dessous).
4. **Bruit** : le réarmement du push à chaque changement de contenu (`a2m:114`) ferait sonner à chaque message ; d'où `p_vor_start` tant que non lu et la cloche GF par jour. Banc de comptage : 5 messages non lus = 1 push.
5. **Table Termin partagée MA/Dispo** : on n'écrit que par `dispo_chat_termin_anlegen` (forme `dispo:dm:`), jamais en direct ; les RPC MA sont déjà bornées (`250300`).
6. **Surveillance perçue** : « braucht GF » doit rester une aide demandée, pas une note ; aucune statistique par personne du nombre de signaux dans le cockpit (seulement les ouverts).
7. Texte libre du statut Team 24 h : seuls les emojis de maladie sont refusés, pas le mot (`240200:30-32`) — hors axe, à signaler à T8.

**Soumis au OUI M3** (rien de cela dans B sans accord écrit) :
- Lire les **absences validées** (module Abwesenheit) pour poser automatiquement « à couvrir » / le silence des cloches — lien (a) du v6 §2, **lecture seule**, jamais un motif.
- Toute idée de relier les Weitergaben ou les heures à la Zeiterfassung / au Lohn : **refusé** ici.
- Les nouveaux types de cloches et le comportement silencieux (relecture M3 du lot B1 comme toute migration).

---

## 7. Liens avec les autres axes
- **T2 réserve KW** : un « braucht GF » ouvert et les champs *Geplant* sont des candidats de la réserve ; un signal = un propriétaire (la personne), la GF le clôt ; mêmes règles de cloche « une par jour ».
- **T3 fonctions vivantes** : Weitergabe (un jour) ≠ passation (durable, `funktionUebergeben`) ≠ Vertretung (absence) ; la marque GF « Heute vertreten » est chez T3 ; `themen_am` gagne une source.
- **T4 objectifs** : Zielgespräch porte `ziel_ref` ; le champ *Zielbezug & Hindernisse* est le premier lieu de Rückmeldung (`zitat_feld = zielbezug`).
- **T5 saisie éclair / Josan** : Josan peut **proposer** un brouillon de Rückmeldung ou résumer les points ouverts, jamais l'envoyer seul ; pas de texte du rapport dans un prompt hors des droits leitung.
- **T6 chaînes** : la Weitergabe est un maillon (donneur → preneur → GF) ; pas de chaîne de remises (refusé en B).
- **T7 carte d'intégration** : types de cloches `tagesbericht_*`, rubrique Team « Mitteilungen », Termin DM, `AKTIONEN_REGISTRY`.
- **T8 serveur/DSGVO** : 5 tables, durée, information, Betriebsrat, surface `state:dispomsgs` à ne pas utiliser.
- **T9 expérience par rôle** : tableau §3 ; « Braucht GF » doit coûter un tap.
- **T10 relecture Stufe A** : `STATUS_PRIVAT` non utilisé (`konstanten.js:31`) ; `vertretung_aktiv` dépend du statut écrit ; banc visuel du mot « Krank » chez un non-leitung.

---

## 8. Questions pour le propriétaire (5)
1. **« Braucht GF » sonne chez qui ?** Seulement la Geschäftsführung (drole chefin), ou aussi le Teamleiter ? (L'Admin lit sans cloche.)
2. **Quand sonner pour la GF ?** Au premier point du jour (puis silence), ou un résumé fixe (ex. 16:30) ? « Dringend » sonne toujours tout de suite.
3. **Weitergabe** : le collègue doit-il **accepter** (proposé) ? La GF peut-elle **assigner** directement une tâche pour un jour ?
4. **Malade le matin** : la GF peut-elle poser « Heute vertreten » sur une fonction, sans motif (proposé, sans paie), en attendant le lien Abwesenheit soumis au OUI M3 ?
5. **L'Administrator** écrit-il aussi des Rückmeldungen (même droit `sonder.vollzugriff`), ou lit-il seulement ?
