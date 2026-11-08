# Team Dispo — contrat serveur (B.k5, lot A ubiu)

Branche `coord/team-dispo-server-k5`, base prod `fa52d75a50` + fusion `coord/sonder-aufgabe-geben` (513833dcf0).
Maquette : `coord/uebergabe` `maquettes/kommunikation/p/team-app.html`. Plage : 20261108240000–240999.
Pour la fenêtre KOMM (client, `claude/komm-cablage-2`) et pour B.k7.

Toutes les RPC sont `SECURITY DEFINER`, `search_path = ''`, exécutables par `authenticated` seulement (jamais `anon`).
Erreurs : `42501` = pas le droit ; `22023` = saisie refusée ; `23505` = id déjà pris (DM).
Porte commune : membre actif de la Disposition (`dispo_gruppe_mitglied` : actif, rôle disposition, jamais un Testkonto).

## État

| Migration | Point | État |
|---|---|---|
| 240100 `team_dispo_dm_stumm` | 6 · sourdine des DM (P2-9) | écrite, verte (banc 8/8 + mutant) |
| 240200 `team_dispo_status` | 4 · Status 24 h (P2-6) | écrite, verte (banc 8/8 + mutant) |
| 240300 `team_dispo_senden_inhalt` | 3, 7 · Weitergeleitet, Kontakt, Erwähnung (P2-7, P2-11) | écrite, verte (banc 6/6 + mutant) |
| 240400 `team_dispo_umfragen_termine` | 5 · Umfrage et Termin en DM et dans le groupe Dispo | à faire, après 220100 et 220300 (B.ma2) |
| 240000 `team_dispo_anheften` | 1 · épingler | à faire, attend la réponse de A (droit neuf `schreiben.chat_anheften`) |

Points 2 (Bearbeiten) et 8 (types Frage/Aufgabe/Erinnerung/Dringend) : NON faits, en attente de Wilfrid.

## 240100 · sourdine des DM

- `dispo_dm_stumm_setzen(p_partner uuid, p_stumm boolean) → {partner, stumm}`
  - partner = un membre actif de la Disposition, jamais soi-même.
  - Refus : soi-même, null, non membre → toujours 22023 (une seule réponse : pas d'oracle sur qui est membre, remarque B.k7).
- `dispo_dm_stumm_lesen() → [{partner, stumm}]` : SES sourdines actives seulement.
- **Effet** : la cloche du DM est fabriquée par le CLIENT (`dispoteam/logic.js#dmGlocke`, typ `dispo_nachricht`, `quelle_id` `dm:<id>…:konto:<destinataire>`) et écrite par `glocke_senden`.
  - Le trigger `trg_05_dispo_dm_stumm` (BEFORE INSERT OR UPDATE sur `notifications`) GARDE la ligne, mais la rend muette si le destinataire a coupé l'expéditeur : `gelesen_am` posé, `push_gesendet_am` posé, `push_ergebnis = 'stumm'`. Elle n'est donc pas comptée comme non lue et ne part pas en push. Une cloche réarmée (renvoi au texte changé) reste muette.
  - L'expéditeur reçoit de `glocke_senden` exactement la même réponse, coupé ou non : pas d'oracle (remarque B.k7).
  - Côté client destinataire : une ligne qui arrive déjà lue (`gelesen_am` non nul, ou `push_ergebnis = 'stumm'`) ne doit faire ni son ni bannière.
  - Seuls le typ `dispo_nachricht` et la quelle `dm:` se taisent. `dispo_erwaehnung` passe.
- Le groupe « Dispo » garde sa sourdine à lui : `dispo_gruppe_stumm_setzen(p_stumm boolean)`, inchangée.

## 240200 · Status 24 h

- `dispo_chat_status_setzen(p_id text, p_text text, p_farbe text) → {id, ablauf_am, neu}`
  - `p_id` : `^[A-Za-z0-9_-]{6,80}$`, donné par le client. L'id rejoué par le même auteur renvoie `neu:false` ; l'id d'un autre → 42501.
  - `p_text` : 1–200 signes (espaces resserrés), sans caractère de contrôle, sans emoji de santé (🤒 🤕 😷 🤧 🤮 🤢 🏥 💊 🩺 🩹 🩼 🦠 💉 → 22023 ; remarque B.k7).
  - `p_farbe` ∈ `#a8822f #4e5d94 #b7832f #9b2c2c #029d8f #6b4e8c #3e6680 #b5651d` (palette STC de la maquette) ; casse et blancs ignorés, stockée en minuscules (remarque B.k7).
  - 10 Status vivants au plus par personne ; 30 publications par 24 h, retirées comprises (→ 22023). Un verrou par auteur (`pg_advisory_xact_lock`) empêche deux appels simultanés de dépasser le quota.
- `dispo_chat_status_lesen() → [{profil, vorname, ich, gesehen, items: [{id, text, farbe, erstellt_am, ablauf_am, gesehen, gesehen_von}]}]`
  - Les miens d'abord, puis les non vus.
  - `gesehen_von` (liste de prénoms) n'est rendu qu'à l'auteur ; pour les autres, `null`.
  - Échus (> 24 h) et retirés absents. Jamais un e-mail.
- `dispo_chat_status_gesehen(p_id text) → void` : le Status vivant d'un autre ; le sien : sans effet ; absent → 22023.
- `dispo_chat_status_zurueckziehen(p_id text) → void` : l'auteur seulement (sinon 42501). La ligne reste.

## 240300 · Weitergeleitet, Kontakt, Erwähnung

Deux portes d'envoi existantes gagnent trois champs (même signature, même retour) :
- `dispo_nachricht_senden(p_msg jsonb)` (DM ; version 210000 `aufgabe_geben` gardée telle quelle) ;
- `dispo_gruppe_senden(p_id text, p_inhalt jsonb)` (groupe « Dispo »).

| Champ envoyé | Vérifié par le serveur | Ce qui est stocké / rendu |
|---|---|---|
| `weitergeleitet_von: {quelle: 'dm'\|'gruppe', id}` | la source existe ; l'appelant la LIT (DM : beteiligt ; groupe : membre, message non retiré). Sinon 42501 ; forme invalide → 22023 | `weitergeleitet: true` (la référence n'est pas recopiée). Un `weitergeleitet` envoyé tel quel est jeté |
| `kontakt: <uuid profil>` | membre actif de la Disposition (jamais un MA, un Testkonto, un compte désactivé) → sinon 42501 ; pas un uuid → 22023 | instantané `kontakt: {id, vorname, rolle}` (prénom, `drole`), jamais d'e-mail |
| `erwaehnt: [<uuid>, …]` (≤ 20) | DM : chaque mentionné est DESTINATAIRE du message ; groupe : MEMBRE. Jamais soi-même → sinon 42501 | `erwaehnt: [uuid…]` |

**Cloche « Erwähnung »** (typ `dispo_erwaehnung`, priorité `wichtig`). Le SERVEUR l'envoie, pas le client :
- DM : `quelle_id` `dm:<id>:erw:konto:<uuid>`, titre « Erwähnung von <Vorname> » ;
- groupe : `dg:<id>:erw:konto:<uuid>`, titre « Erwähnung von <Vorname> · Dispo ».

Elle sonne MÊME en sourdine (DM et groupe, P2-11) et ne porte jamais le texte. Dans le groupe, le mentionné reçoit l'Erwähnung à la place de la cloche ordinaire.
Côté client DM : ne pas faire `dmGlocke` pour un mentionné, sinon il aura deux cloches.
Onglet « Erwähnungen » de la cloche : filtrer `typ = 'dispo_erwaehnung'`.

Hors 240300 : les groupes `team_gruppen_*` ne portent qu'un texte, sans contenu jsonb. Les étendre demande de nouvelles colonnes et une réécriture de `team_gruppe_lesen` : point ouvert, à décider.

## 240400 · Umfrage et Termin (prévu)

On élargit les CHECK de `schluessel` de `ma_chat_umfragen` et `ma_chat_termine` (B.ma2) aux clés suivantes :
- `dispo:dm:<uuid>:<uuid>` (ids triés) ;
- `dispo:gruppe`.

Nouvelles RPC, avec leur porte de conversation (`_dispo_chat_faden_mitglied`), qui écrivent dans LES MÊMES tables. Les fonctions `ma_chat_*` ne sont pas réécrites.
- `dispo_chat_umfrage_anlegen(p_faden, p_id, p_frage, p_optionen text[], p_mehrfach bool)`, `…_abstimmen(p_id, int[])`, `…_schliessen(p_id)`, `dispo_chat_umfragen_lesen(p_faden)` : mêmes formes que `ma_chat_umfrage_*`.
- `dispo_chat_termin_anlegen(p_faden, p_id, p_titel, p_beginn, p_ort)`, `…_zusagen(p_id, bool)`, `…_absagen(p_id)`, `dispo_chat_termine_lesen(p_faden)` : mêmes formes que `ma_chat_termin_*`.

## 240000 · Anheften (prévu, attend A)

- `dispo_nachricht_anheften(p_id text, p_an bool)`, `dispo_gruppe_anheften(p_id text, p_an bool) → {id, angeheftet: {am, von} | null}`.
- Droit neuf `schreiben.chat_anheften` (master, chefin, teamleiter selon la maquette), à confirmer.
- 3 messages épinglés au plus par conversation ; un message retiré ne s'épingle pas.
