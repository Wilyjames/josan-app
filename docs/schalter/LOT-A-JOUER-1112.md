# LOT A — 9 interrupteurs prêts à jouer (code en prod, sans risque paie)

12.11.2026 · M2.josan-f5 avec M2.chef-serveur-2 · source : les sections « Pour A » des fiches (M2.t-urgent, m2/schalter-fiches-1112 @409b624819).
Prod : coord/train-ecrans-5 @ed7fbec01e. Les migrations sont toutes en prod : 422300 (kraftstoff:server_eingang), 424000 et 424010 (e42_40),
428800 (stammdaten.adresse_nur_recht).
**Preuve que les requêtes marchent sur la prod actuelle** : banc `fiches-zaehlung-pglite` (t-urgent) rejoué sur la prod ed7fbec01e,
restreint à ces 9 fiches (`FICHEN=…`) : **46/46**. Chaque bloc de lecture tourne en transaction READ ONLY, et les lignes EIN et RETOUR sont vérifiées.
PGlite, sans navigateur, données inventées.

Règles : **staging d'abord, puis prod**, par A seul (personne d'autre n'ouvre le staging ni la prod). Une étape à la fois : comptage → EIN → contrôle → (RETOUR si écart).
Aucun DELETE. Chaque RETOUR tient en une ligne et prend effet à la requête suivante.

## 0. État avant (lecture seule, un seul appel)
```sql
begin read only;
select k, coalesce((select value ->> k from public.app_config where key = 'read_from'), '(absent = AUS)') as wert
  from unnest(array['chat:tabellen_schutz', 'dispo:nachricht_grenze', 'sakra:schreiben_fest', 'material:uebergabe_tuer', 'kraftstoff:server_eingang', 'kraftstoff:geld_einsatzleitung_maske', 'stammdaten.adresse_nur_recht', 'app_state:stempel']) as k;
select tuer, scharf from public.app_state_c15_schalter where tuer = 'e42_40';
rollback;
```
Attendu : les 8 sont « (absent = AUS) », et e42_40 vaut scharf = false (ou n'a aucune ligne).

## Sondes et surveillance

Les sondes du lot A et la surveillance des 15 min sont prêtes chez t-serveur (m2/hotfix-sipo-425-1112 @6aab147327) ; leurs seuils sont validés par M2.

## Ordre conseillé

Pour `material:uebergabe_tuer`, la migration 428700 et le wagon client m2/zero-p004-02-1111 sont déjà en prod (vérifié). Seul le basculement reste.

1 à 5 : cinq gardes étroites (chat, dispo, sakra, material, kraftstoff:server_eingang). La 6 (masque kraftstoff) est BLOQUÉE, voir §6. Un profil y perd un geste que l'app n'emprunte pas.
7 : `stammdaten.adresse_nur_recht`, qui retire une écriture à des profils (nommés dans la fiche).
8 : `app_state:stempel` touche la table centrale : on observe le staging plus longtemps avant de passer en prod.
9 : `e42_40` (porte c15) : les comptes désactivés ou sans profil perdent le serveur. Il faut d'abord **compter et nommer** ces comptes, et l'on joue cette porte seule.

## 1. `chat:tabellen_schutz` = "an" (fiche chat-tabellen-schutz.md)

Clé `app_config.read_from["chat:tabellen_schutz"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'chat:tabellen_schutz' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select (select count(*) from public.nachrichten) as nachrichten,
       (select count(*) from public.nachrichten where zurueckgezogen) as zurueckgezogen,
       (select count(*) from public.konversation_teilnehmer) as teilnehmer_zeilen;
```
EIN :
```sql
update public.app_config set value = value || '{"chat:tabellen_schutz": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'chat:tabellen_schutz' where key = 'read_from';
```
Contrôle staging : avant EIN, un participant change par REST le texte du message d'un AUTRE → passe ; après EIN → refusé ; corriger son propre message, épingler, lire (`letzte_lesung_am`) → passent.

Droit retiré : le participant perd : modifier le message d'un autre (sauf `gepinnt`), changer l'identité d'un message, changer `konversation_id` de sa ligne de participant. Aucun droit nommé ne change ; l'app n'emprunte pas ces gestes.

<details><summary>Texte complet de la fiche chat-tabellen-schutz.md (pour « voir plus haut »)</summary>

#### Schalter `chat:tabellen_schutz` (M2.s-komm, S-KOMM-13/14/15, 11.11.2026)

##### Worum es geht
Drei Tabellen des Chats lassen dem Teilnehmer per Policy ein UPDATE auf ALLE Spalten:
- `nachrichten`: ein Teilnehmer kann den Text der Nachricht eines ANDEREN umschreiben, ihren Autor ändern, sie zurückziehen — auch in einem archivierten Faden (die Sperre „nur Lesezugriff“ galt nur fürs Einfügen).
- `konversation_teilnehmer`: wer seine Zeile auf eine andere `konversation_id` setzt, lädt sich selbst in einen fremden Faden ein und liest ihn.
- `interne_post_empfaenger`: dasselbe mit `post_id` → fremde interne Post lesbar.

Mit dem Schalter AN (drei Trigger `trg_05_*`, nur für Sitzungen mit Rollen-Claim; Dienstwege bleiben frei):
- `nachrichten`: Identität (Faden, Autor, Zeit, Name, Sendeschlüssel) unveränderlich; wer nicht Autor ist, ändert nur `gepinnt`; archivierter Faden: keine Änderung.
- `konversation_teilnehmer`: nur `letzte_lesung_am`.
- `interne_post_empfaenger`: nur `gelesen`, `gelesen_am`.

##### Schalter
- `app_config.read_from["chat:tabellen_schutz"] = "an"` → AN. Fehlt → AUS (Standard): wie bisher.
- Migration: `20261111423210_s_komm_chat_tabellen_schutz.sql`.

##### Einschalten / Zurück
Ein: Wert setzen, sofort wirksam. Aus: Wert entfernen. Keine Daten werden geändert.

##### Was sich für wen ändert
Die App korrigiert / zieht nur EIGENE Nachrichten zurück (`chat/repository.js`, `darfBearbeiten`) und schreibt an der Teilnehmerzeile nur `letzte_lesung_am`. Erwartet: keine sichtbare Änderung. Vor dem Einschalten bei M1.t-chat nachfragen, ob ein Büro-Profil fremde Nachrichten zurückziehen können soll (Moderation) — dann bräuchte es eine eigene Server-Tür.

##### Offen (nicht in diesem Schalter)
Beim EINFÜGEN in `nachrichten` bleiben `von_name`, `von_rolle`, `von_ma_id`, `created_at`, `gepinnt` frei wählbar (RAPPORT, S-KOMM-13 Rest) ; deaktivierte Konten bleiben Teilnehmer (`ist_teilnehmer` prüft `aktiv` nicht).

Bank: `src/__tests__/m2-s-komm/lot3-chat-tabellen-pglite.test.js`.

</details>

## 2. `dispo:nachricht_grenze` = "an" (fiche dispo-nachricht-grenze.md)

Clé `app_config.read_from["dispo:nachricht_grenze"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'dispo:nachricht_grenze' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
```
EIN :
```sql
update public.app_config set value = value || '{"dispo:nachricht_grenze": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'dispo:nachricht_grenze' where key = 'read_from';
```
Contrôle staging : après EIN, un message Dispo normal s'envoie ; un envoi de plus de 65 536 octets ou daté de plus de 10 min dans le futur → 22023.

Droit retiré : aucun droit retiré ; seuls les envois hors bornes (taille, date) sont refusés. Rien d'autre à compter : la règle porte sur les envois futurs.

<details><summary>Texte complet de la fiche dispo-nachricht-grenze.md (pour « voir plus haut »)</summary>

#### Schalter `read_from["dispo:nachricht_grenze"]` — Dispo-Direktnachricht : Grenzen beim Senden

M2.s-chantier, 11.11.2026. Fehler S-KOMM-32 (gefunden von M2.s-komm).
Migration `20261111423420_s_chantier_dispo_senden_grenze_reagieren_an.sql`.
Bank : `src/__tests__/m2-s-chantier/dispo-senden-reagieren-pglite.test.js`.

##### Was der Schalter tut

Ort : `public.app_config`, `key = 'read_from'`, Eintrag `"dispo:nachricht_grenze"`. Server : `public.dispo_nachricht_grenze_an()`,
geprüft in `public.dispo_nachricht_grenze_pruefen(p_msg)` am Anfang von `dispo_nachricht_senden`.

| | AUS (**Standard**) = heute | `"an"` |
|---|---|---|
| Größe der ganzen Nachricht | ohne Grenze (2 Mo angenommen) | ≤ 65 536 Bytes, sonst 22023 « Nachricht zu groß » |
| `ts` des Clients | beliebig | lesbares Datum, höchstens 10 min in der Zukunft (Vergangenheit erlaubt : ohne Netz) |
| `to` | beliebig | ≤ 200 Texte zu je ≤ 254 Zeichen |
| `toIds` | beliebig | ≤ 200 uuid |

Text ≤ 4 000 und Titel ≤ 140 gelten schon heute, mit und ohne Schalter. Audio und Anhänge gehen über `dateiId`,
nicht im Körper. Nicht geprüft : ob ein Empfänger existiert (Entscheidung offen).

Die neue Überladung `dispo_gruppe_reagieren(p_id, p_emoji, p_an)` (S-KOMM-33) hängt NICHT an diesem Schalter :
sie ist neu, die alte bleibt gleich.

##### Vor dem Umlegen (A, in Zahlen)

Auf Staging, dann Produktion : wie viele Einträge in `state:dispomsgs` wären heute abgelehnt worden
(Größe > 65 536, `ts` > jetzt + 10 min, `to` / `toIds` > 200) ? Erwartet : 0.

##### Umlegen

```sql
update public.app_config set value = value || '{"dispo:nachricht_grenze": "an"}'::jsonb where key = 'read_from';
```

##### Zurück (sofort)

```sql
update public.app_config set value = value - 'dispo:nachricht_grenze' where key = 'read_from';
```

##### Rollback ganz

Den Körper von `dispo_nachricht_senden` aus der Migration davor wieder einspielen (ohne die Zeile
`perform public.dispo_nachricht_grenze_pruefen(p_msg);`), dann
`drop function public.dispo_nachricht_grenze_pruefen(jsonb); drop function public.dispo_nachricht_grenze_an();`
und `drop function public.dispo_gruppe_reagieren(text, text, boolean);`.

</details>

## 3. `sakra:schreiben_fest` = "an" (fiche sakra-schreiben-fest.md)

Clé `app_config.read_from["sakra:schreiben_fest"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'sakra:schreiben_fest' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) as nachrichten, count(*) filter (where gepinnt) as gepinnt from public.sakra_kanal_nachrichten;
select count(*) as lesungen from public.sakra_kanal_lesungen;
```
EIN :
```sql
update public.app_config set value = value || '{"sakra:schreiben_fest": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'sakra:schreiben_fest' where key = 'read_from';
```
Contrôle staging : après EIN, un compte avec `ln.bearbeiten` épingle → passe ; un Mitarbeiter crée un message épinglé → refusé ; « lu » sur un message qu'on ne lit pas → refusé.

Droit retiré : sans `ln.bearbeiten` : créer un message déjà épinglé ; marquer lu un message qu'on ne peut pas lire.

<details><summary>Texte complet de la fiche sakra-schreiben-fest.md (pour « voir plus haut »)</summary>

#### Schalter `read_from["sakra:schreiben_fest"]` — Sakra-Kanal : Anheften und « gelesen »

M2.s-chantier, 11.11.2026. Fehler S-CHANTIER-18 (ln-09, ln-09bis).
Migration `20261111421800_s_chantier_sakra_schreiben_fest_schalter.sql`.
Bank : `src/__tests__/m2-s-chantier/sakra-schreiben-fest-pglite.test.js`.

##### Was der Schalter tut

Ort : `public.app_config`, `key = 'read_from'`, Eintrag `"sakra:schreiben_fest"`. Server : `public.sakra_schreiben_fest_an()`.

| | AUS (**Standard**) = heute | `"an"` |
|---|---|---|
| Nachricht anlegen mit `gepinnt = true` | jeder, der anlegen darf (auch ein Mitarbeiter) | nur `ln.bearbeiten` |
| « gelesen » setzen (`sakra_kanal_lesungen`) | auf jede Nachricht | nur auf eine Nachricht, die man lesen darf |

Kein Bildschirm schreibt diese Tafeln direkt. Unabhängig vom Schalter `sakra:empfaenger_nur` (wer welche Nachricht liest).

##### Umlegen

```sql
update public.app_config set value = value || '{"sakra:schreiben_fest": "an"}'::jsonb where key = 'read_from';
```

##### Zurück (sofort)

```sql
update public.app_config set value = value - 'sakra:schreiben_fest' where key = 'read_from';
```

##### Rollback ganz (heutige Form)

```sql
drop policy sakra_kanal_nachrichten_insert on public.sakra_kanal_nachrichten;
create policy sakra_kanal_nachrichten_insert on public.sakra_kanal_nachrichten for insert to authenticated with check (autor_id = (select auth.uid()) and ((select public.authorize('ln.kanal.select')) or (select public.eigene_mitarbeiter_id()) is not null));
drop policy sakra_kanal_lesungen_eigene on public.sakra_kanal_lesungen;
create policy sakra_kanal_lesungen_eigene on public.sakra_kanal_lesungen for insert to authenticated with check (leser_id = (select auth.uid()));
drop function if exists public.sakra_schreiben_fest_an();
```

</details>

## 4. `material:uebergabe_tuer` = "an" (fiche material-uebergabe-tuer.md)

Clé `app_config.read_from["material:uebergabe_tuer"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'material:uebergabe_tuer' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) as material_schluessel from public.app_state where public.app_state_grundschluessel(key) = 'state:material';
```
EIN :
```sql
update public.app_config set value = value || '{"material:uebergabe_tuer": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'material:uebergabe_tuer' where key = 'read_from';
```
Contrôle staging : voir § 3 plus haut.

Droit retiré : aucun droit retiré (voir plus haut).

<details><summary>Texte complet de la fiche material-uebergabe-tuer.md (pour « voir plus haut »)</summary>

#### Runbook · Material: Antwort auf eine Übergabe über die enge Tür · Schalter `material:uebergabe_tuer`

> M2.ouv-p001-025, 11.11.2026, Zweig `m2/zero-p004-02-1111`. Migration `20261111428700_m2_material_uebergabe_beantworten.sql`.
> Faute **P004-02 (MAJEUR)**, Parcours 004.
> **Dieses Dokument schaltet nichts.** Umlegen darf nur der Deploy-Agent (A), und nur mit OK des Inhabers.
> Refs stehen hier nur als `<Staging-Ref>` / `<Prod-Ref>`. Token und Konten kommen aus der Umgebung und werden nie ausgegeben.

##### 1. Worum es geht

Zwei offene Fenster auf dieselbe Übergabe (Material, MA-App): im ersten « ✓ Alles annehmen », im zweiten (veraltet)
« ✗ Ablehnen » mit Grund. Heute sagt das zweite Fenster « Ablehnung dokumentiert — Material geht zurück », die
Schreibung des ganzen Werts `state:material` wird aber am Server abgelehnt (409) und erst danach von der
Warteschlange geregelt: **die Ablehnung steht nirgends**, keine Warnung. Ursache: die Vorbedingung « Übergabe noch
offen » wird im Client auf dem alten Lesestand geprüft (`repository.js`, `uebergabeBestaetigen`).

Mit dem Schalter geht die Antwort über die Tür `public.material_uebergabe_beantworten(p_id, p_neu, p_dazu, p_audit)`:
unter `for update` von `state:material` muss die Übergabe noch offen sein, sonst **22023 « Übergabe bereits beantwortet »**
und nichts wird geschrieben; das Fenster sagt dann « Diese Übergabe wurde inzwischen beantwortet — bitte die Ansicht
neu laden. » Sonst setzt die Tür nur die Felder der Antwort, höchstens zwei Bewegungen der Antwort (`annahmeVon` = p_id)
und die Journal-Zeile, in EINER Schreibung. Der MA beantwortet nur eigene Übergaben (42501 sonst).

##### 2. Der Schalterwert: genau `"an"`, alles andere ist AUS

| Wert in `app_config.read_from["material:uebergabe_tuer"]` | Wirkung |
|---|---|
| fehlt (Standard) | **AUS**: Client wie vor dieser Lieferung, byte-gleich; die Tür wird von niemandem aufgerufen |
| `"an"` | **AN** |
| jeder andere Wert (`"ein"`, `true`, `"AN"` …) | **AUS** |

- Client: `uebergabeTuerAn()` (`src/modules/material/uebergabeTuer.js`, über `schalterAn` aus `src/data/backendFlag.js`).
  Der Browser liest `read_from` höchstens alle 5 Minuten neu.
- Server: die Tür ist immer da (Migration), wird aber nur bei AN gerufen. Kein Recht, keine Tabelle, kein Trigger,
  keine Daten ändern sich.
- AN ohne Tür am Server (Migration nicht gesetzt: 42883 / PGRST202 / 404): der heutige Weg. AN ohne Netz: die Tür wird
  wiederholt (bis 3 Versuche), danach « Keine Verbindung — die Antwort ist NICHT gesendet » — nie der ganze Wert
  (er würde die Bewegungen doppelt anlegen, falls die Tür schon geschrieben hatte).
- Bekannt, unverändert: unter einer MA-Sitzung lehnt der MA-Trigger von state:material die Gegen-Ausgabe eines
  strittigen Transfers ab (42501) — heute genauso; gemeldet an M2.chef-serveur-2.

##### 3. Reihenfolge der Inbetriebnahme

1. Migration `20261111428700` in Staging setzen, relesen (`select has_function_privilege('authenticated', 'public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb)', 'execute')` → true; für `anon` → false).
2. Client-Wagen `m2/zero-p004-02-1111` im Train.
3. Staging: `read_from["material:uebergabe_tuer"] = "an"`; Banc `p004-ma-material-browser` (Parcours 004) und die beiden Bänke unten.
4. Prod: Migration, dann Schalter — nur mit OK des Inhabers.

##### 4. Zurück

- Schalter AUS (Schlüssel entfernen): sofort der heutige Weg (höchstens 5 Minuten Cache im Browser).
- Tür entfernen: `drop function public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb);` — der Client fällt auf den heutigen Weg zurück (PGRST202).

##### 5. Bänke

- `src/__tests__/preuves-1111/p004-02-uebergabe-tuer-pglite.test.js` — die Tür unter RLS (EIN): ① Antwort ; ② veraltetes Fenster → 22023, nichts geschrieben ; ③ zwei gleichzeitige → genau eine ; ④ fremde Übergabe → 42501 ; ⑤ Lager mit Rest + Journal ; ⑥ nur Antwortfelder ; ⑦ fremde Bewegung → 22023 ; ⑧ anon ohne Recht ; ⑨ Rest über der Übergabe → 22023 ; ⑩ mengeErhalten außerhalb / gegen die Annahme → 22023 ; ⑪ Bewegung: nur erlaubte Felder, Artikel/Baustelle/einheitNr vom Server ; ⑫ Gegen-Ausgabe ohne Transfer → 22023 ; ⑬ Gegen-Ausgabe auf die Quell-Baustelle des Servers ; ⑭ MA: Zugehörigkeit vor dem Typ (42501).
- `src/__tests__/preuves-1111/p004-02-uebergabe-tuer-client.test.js` — Client: ① AUS byte-gleich, Tür nie gerufen ; ② EIN über die Tür ; ③ EIN bereits beantwortet → wirft, nichts geschrieben ; ④ Tür fehlt → heutiger Weg ; ⑤ nur `"an"` ist AN ; ⑥ Antwort verloren, beim Wiederholen « bereits » mit UNSERER Annahme → Erfolg ; ⑦ gar kein Netz → wirft, nie der ganze Wert ; ⑧ verloren, dann « bereits » mit ANDERER Annahme → wirft.
- `src/__tests__/parcours-004-1111/p004-ma-material-browser.rouge.test.js` (a/parcours-004-1111) bleibt bei AUS rot (gewollt: AUS ändert nichts); grün erst mit AN.

</details>

## 5. `kraftstoff:server_eingang` = "an" (fiche kraftstoff-server-eingang.md)

Clé `app_config.read_from["kraftstoff:server_eingang"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'kraftstoff:server_eingang' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) as fuelreq_schluessel from public.app_state where public.app_state_grundschluessel(key) = 'state:fuelreq';
```
EIN :
```sql
update public.app_config set value = value || '{"kraftstoff:server_eingang": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'kraftstoff:server_eingang' where key = 'read_from';
```
Contrôle staging : voir plus haut.

Droit retiré : aucun droit retiré ; la date d'arrivée d'une Anfrage neuve est posée par le serveur.

<details><summary>Texte complet de la fiche kraftstoff-server-eingang.md (pour « voir plus haut »)</summary>

#### Interrupteur · La Kraftstoff-Anfrage porte l'heure du serveur · `read_from["kraftstoff:server_eingang"]`

> M2.s-flotte, 11.11.2026, branche `m2/s-flotte-1111`. Migration `20261111422300_s_flotte_kraftstoff_anfrage_server_zeit.sql`.
> Faute S-FLOTTE-10 = PR-off-c-02 (M2.p-off-c). **Ce document ne bascule rien.** Seul A bascule, staging d'abord.

##### 1. La faute
Une Anfrage écrite depuis un téléphone dont l'horloge est fausse garde `createdAt` = l'heure du téléphone. Le module
range par ce champ (kraftstoff/logic.js:1301 semaine, :1203 mois) : mauvaise semaine, mauvais mois, « Neueste zuerst » faux.

##### 2. Valeur
| `app_config.read_from ->> 'kraftstoff:server_eingang'` | Effet |
|---|---|
| absente / toute valeur ≠ `"an"` | **AUS** : la valeur écrite est identique (banc ②, essayé avec `AN`, `ein`) |
| `"an"` | **AN** : Anfrage neuve → `eingegangenAm` = heure du serveur ; si `createdAt` manque, est > now()+5 min ou < now()−7 j → `createdAt` = heure du serveur, celle du téléphone dans `createdAtGeraet`. Une Anfrage déjà là garde ce que le serveur a posé, même si le téléphone renvoie sa copie périmée (banc ④). Une saisie hors ligne honnête (≤ 7 j) garde son heure. |

Rien n'est refusé ; aucune Anfrage d'avant la bascule n'est réécrite. Écritures Mitarbeiter (part) et Dispo (REST) : même règle.

##### 3. Où
Pas de déclencheur neuf : `tankbeleg_doppel_pruefen` (trg_11, BEFORE INSERT/UPDATE de state:fuelreq) appelle en tête
`kraftstoff_anfrage_server_zeit(key, value)` ; trg_11 passe avant le garde Mitarbeiter trg_15. Corps de trg_11 inchangé sinon.

##### 4. Basculer et revenir (A seul)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"kraftstoff:server_eingang":"an"}' where key = 'read_from';   -- AN
update public.app_config set value = value - 'kraftstoff:server_eingang' where key = 'read_from';                                  -- retour AUS
```
Le retour AUS laisse les champs posés (`eingegangenAm`, `createdAtGeraet`) : ils sont inertes pour le client actuel.
Preuve : `npx vitest run src/__tests__/m2-s-flotte/s-flotte-10-anfrage-server-zeit-pglite.test.js` (5 tests).
Côté écran (montrer l'heure du téléphone si elle diffère) : FAUTE à M1.c-kraft.

</details>

## 6. ⚠ BLOQUÉE — `kraftstoff:geld_einsatzleitung_maske` = "an" (fiche kraftstoff-geld-einsatzleitung-maske.md)

Mise à jour M2, 14:05Z :
  - `kasten_kraftstoff_betrag` vaut déjà « ein » en staging et en prod (M2 l'a lu). Pour faire la paire, il ne reste donc que le masque.
  - Ordre du tour de chef-profils-2 : Sipo, puis le lot A (sans ⑤ le masque), puis la paire.
  - La rafale est EIN, et son push est vérifié en prod.

Mise à jour M2, 13:41Z :
  - `kraftstoff:geld_einsatzleitung_maske` reste BLOQUÉE. Le PATCH FuelSec est fait (@b89ea0ef74), mais il manque encore ② KraftstoffView « Verlauf & Bericht », ③ l'audit du Leitstand et ④ la fiche. Elle s'allume seulement EN MÊME TEMPS que `kasten_kraftstoff_betrag` = "ein".
  - Les sondes du lot A et la surveillance des 15 min sont prêtes (t-serveur, m2/hotfix-sipo-425-1112 @6aab147327) ; leurs seuils sont validés.
  - La rafale est EIN depuis 13:07Z : err24 propre, première ligne groupée vue à 13:25Z.

**À NE PAS ALLUMER pour l'instant** (relevé par M2.chef-serveur-2, …gwcy, et vérifié à 13:13Z). Sur la prod ed7fbec01e,
`src/legacy/App.jsx` ne lit pas le masque : 0 occurrence de kfGeldMaske, BETRAG_VERDECKT ou de la clé. Le Wochenplan affiche
`betragFreigegeben` / `betragVorschlag`. Sous AN, l'Einsatzleitung y verrait des montants vides. Fuhrpark, lui, lit déjà le masque.
La fiche le dit elle-même : « Basculer AN après que ces écrans lisent le masque ». Il faut d'abord un patch App.jsx (A.u-app2 / A.chef-uniques).

Clé `app_config.read_from["kraftstoff:geld_einsatzleitung_maske"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'kraftstoff:geld_einsatzleitung_maske' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) as einsatzleitung_aktiv from public.profiles
 where aktiv is not false and (drole = 'einsatzleiter' or 'einsatzleiter' = any (coalesce(droles, '{}')));
```
EIN :
```sql
update public.app_config set value = value || '{"kraftstoff:geld_einsatzleitung_maske": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'kraftstoff:geld_einsatzleitung_maske' where key = 'read_from';
```
Contrôle staging : voir plus haut (Preuve) ; en staging, un compte Einsatzleitung ouvre Kraftstoff → plus de montants ; un compte Lohn → inchangé.

Droit retiré : l'Einsatzleitung perd la vue des montants de `state:fuelreq` (33 champs, `konten`) ; le nombre de comptes touchés = la requête ci-dessus.

<details><summary>Texte complet de la fiche kraftstoff-geld-einsatzleitung-maske.md (pour « voir plus haut »)</summary>

#### Interrupteur · Montants Kraftstoff masqués à l'Einsatzleitung · `read_from["kraftstoff:geld_einsatzleitung_maske"]`

> M2.s-flotte, 11.11.2026, branche `m2/s-flotte-1111`. Migration `20261111422100_s_flotte_kraftstoff_geld_einsatzleitung_maske.sql`.
> Faute S-FLOTTE-03 = décision P023-D1 (M1, adoptée). **Ce document ne bascule rien.** Seul A bascule, staging d'abord.

##### 1. La faute (côté serveur)
L'Einsatzleitung porte `kraftstoff.daten_lesen`, le « ganz_mit » de `state:fuelreq`. Sa part (`app_state_eigen_lesen`)
est la valeur entière moins les seuls `bewegungen/lohnabzuege/rueckzahlungen/konten` des autres : elle reçoit
`betragVorschlag`, `betragFreigegeben`, les `betrag` des transactions, `belegBetrag`, `ocrBetrag`… de tout le monde.
Le Postfach masque déjà ces euros (postfachGeld.js) ; le Wochenplan (App.jsx:11094) et Fuhrpark › Fahrten je Fahrzeug
(FuhrparkBereich.jsx:1970) les affichent. Masquer l'écran ne suffit pas : le serveur doit cesser de les envoyer.

##### 2. Valeur
| `app_config.read_from ->> 'kraftstoff:geld_einsatzleitung_maske'` | Effet |
|---|---|
| absente (posé par la migration : rien) / toute valeur ≠ `"an"` | **AUS** : `app_state_eigen_spec_von` rend exactement ce qu'elle rendait, pour toutes les clés et les 16 rôles (banc ②, essayé avec `AN`, `ein`, `true`) |
| `"an"` | **AN** : pour le seul profil actif `einsatzleiter` (hors session Mitarbeiter), 33 champs de montant de `state:fuelreq` sont retirés de sa part, les `konten` vidés, `verbrauchRegeln.preisEurL` retiré. Tout le reste reste (km, statut, ids, noms, Belege, fichiers, OCR sans montant). |

##### 3. Ce qui change quand AN (et seulement pour l'Einsatzleitung)
- Le Wochenplan et le Fuhrpark n'ont plus de montant à afficher : `euro(undefined)` → le client doit afficher « — » ou « ••• »
  (fenêtres : App.jsx → A.u-app2 ; Fuhrpark → M1.c-flotte). **Basculer AN après** que ces écrans lisent le masque de la même façon que le Postfach.
- Elle réécrit sa part sans rien perdre : les montants cachés reviennent de la valeur du serveur (banc ④).
- Elle ne peut plus poser de montant (une Anfrage neuve écrite par elle arrive sans `betragVorschlag`) : c'est la réduction voulue, AUS par défaut.
- Coût mesuré (pglite) de sa lecture de part : 38 → 130 ms à 370 Ko ; 166 → 468 ms à 1,5 Mo. Les autres rôles : inchangés.
- Aucun droit ajouté ni retiré ; aucune donnée touchée.

##### 4. Basculer et revenir (A seul)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"kraftstoff:geld_einsatzleitung_maske":"an"}' where key = 'read_from';    -- AN
update public.app_config set value = value - 'kraftstoff:geld_einsatzleitung_maske' where key = 'read_from';                                     -- retour AUS
```
Preuve : `npx vitest run src/__tests__/m2-s-flotte/s-flotte-03-einsatzleitung-kraftstoff-geld-pglite.test.js` (5 tests).

##### 5. Hors de cette fiche
`state:fuelwk` (chiffres Kraftstoff par semaine) est lu entier par l'Einsatzleitung (lesematrix `kraftstoff.select|kosten.select|schreiben.kraftstoff`).
Il n'est pas cité par P023-D1 ; noté au RAPPORT (S-FLOTTE-07), non touché.

</details>

## 7. `stammdaten.adresse_nur_recht` = "ein" (fiche stammdaten-adresse-nur-recht.md)

Clé `app_config.read_from["stammdaten.adresse_nur_recht"]`, valeur lue par le code : **`"ein"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'stammdaten.adresse_nur_recht' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select rolle::text, count(*) from public.role_permissions where permission = 'baustellen.adresse_bearbeiten' group by 1 order by 1;
```
EIN :
```sql
update public.app_config set value = value || '{"stammdaten.adresse_nur_recht": "ein"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'stammdaten.adresse_nur_recht' where key = 'read_from';
```
Contrôle staging : voir plus haut.

Droit retiré : voir plus haut (un rôle sans `baustellen.adresse_bearbeiten` perd l'adresse).

<details><summary>Texte complet de la fiche stammdaten-adresse-nur-recht.md (pour « voir plus haut »)</summary>

#### Schalter `stammdaten.adresse_nur_recht` (M2.chef-serveur-2, 11.11.2026 — PR-gf-c-12)

##### Worum es geht
Der Administrator nimmt einer Rolle « Baustellen-Adressen bearbeiten » (`baustellen.adresse_bearbeiten`, Zeile in
`role_permissions` gelöscht). Die Rolle schreibt `baustellenAdr` / `baustellenAdrFelder` von `app:stammdaten` weiter
(PATCH 200). Zwei Türen am Server :
1. die Feldgruppe `app:stammdaten / baustellen_adresse` (20261031146100:61-65) öffnet durch ihre `bereiche`
   (plan, verwaltung, stammdaten_import) ODER ihr Recht ;
2. die Gruppe `ganz` (`config.write`, Prod : administrator, geschaeftsfuehrung) lässt trg_17 die ganze Zeile ohne
   Projektion durch — die Geschäftsführung der Sonde ging durch diese Tür.

##### Schalter
- `app_config.read_from["stammdaten.adresse_nur_recht"] = "ein"` → EIN.
- fehlt / jeder andere Wert → AUS (Standard) : `app_state_feld_halt` urteilt Wort für Wort wie vorher (Fassung 20261111400200).

##### Was EIN ändert (Migration `20261111428800_m2_baustellen_adresse_nur_recht.sql`)
- `baustellen_adresse` öffnet nur durch ihr Recht ; die Bereiche zählen nicht mehr.
- `ganz` öffnet für `app:stammdaten` nur, wenn das Adressrecht auch offen ist.
- Keine Tabellenzeile geändert (feldgruppe, role_permissions), keine Policy.
- Der Richter (trg_17) sieht nur GEÄNDERTE Felder. Für eine Rolle ohne das Recht :
  ganzer Wert zurück mit unveränderter Adresse → durch (Plan-Bildschirm, Import verlieren nichts) ;
  nur die Adresse geändert → **42501** « gehört nicht zum eigenen Schreibbereich » (trg_17) ;
  Adresse + anderes Feld → das andere Feld geschrieben, die Adressänderung still verworfen (Projektion).

##### Wer verliert was (Rechte der Produktion, `supabase/baseline/rollenrechte-produktion.json`)
- Solange die Zeilen stehen : **niemand** (15 Rollen × alle Schlüssel gleich, Bank ⑤). Rechte-Inhaber :
  administrator, einsatzleiter, geschaeftsfuehrung, teamleiter, unterkunft, verwaltung — jede Rolle, die heute
  `baustellen_adresse` über einen Bereich oder `ganz` hält, hat auch das Recht.
- Nimmt der Administrator das Recht : die Rolle verliert `baustellen_adresse` ; eine `ganz`-Rolle (Geschäftsführung, Bank) verliert dazu `ganz` von `app:stammdaten` (Wiederherstellen / Werkseinstellung / Demo in einem Zug) ;
  alle übrigen Gruppen (stamm, mitarbeiter, config, lohn, …) schreibt sie weiter.

##### Bänke
- `src/__tests__/zero-gf-c-12-1111/adresse-recht-entzogen-pglite.test.js` : AUS = das Rot der Sonde (dokumentierter
  AUS-Zustand) ; EIN + Recht entzogen → 42501 (chefin, einsatzleiter) ; Recht da → durch ; anderes Feld → durch ;
  Abweichungen 15 Rollen × alle Schlüssel ; Wiederlauf ; Rollback.
- Manifest : `supabase/baseline/manifest-abweichungen.json` → `ausstehend["20261111428800"]`.

**NICHT EINSCHALTEN, BEVOR 20261111428800 LIEGT** (Staging, dann Prod).
Client : das Wagen `m2/zero-pr-gf-c-12-1111` richtet den Bildschirm aus ; er liest diesen Schalter nicht.

##### Einschalten / Zurück
- Ein : `update public.app_config set value = jsonb_set(value, '{stammdaten.adresse_nur_recht}', '"ein"', true) where key = 'read_from';`
- Zurück sofort : `update public.app_config set value = value - 'stammdaten.adresse_nur_recht' where key = 'read_from';`
- Zurück ganz : `app_state_feld_halt` aus 20261111400200 neu einspielen, dann
  `drop function if exists public.app_state_stammdaten_adresse_nur_recht_an(), public.app_state_stammdaten_adresse_recht_offen();`

</details>

## 8. `app_state:stempel` = "server" (fiche app-state-stempel.md)

Clé `app_config.read_from["app_state:stempel"]`, valeur lue par le code : **`"server"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'app_state:stempel' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) as kv_zeilen,
       count(*) filter (where updated_at > now() + interval '5 minutes') as zeit_in_der_zukunft
  from public.app_state;
```
EIN :
```sql
update public.app_config set value = value || '{"app_state:stempel": "server"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'app_state:stempel' where key = 'read_from';
```
Contrôle staging : avant EIN, écrire une clé avec une version qui ne monte pas → la version reste ; après EIN → elle monte de 1 et `updated_at` = heure du serveur ; une écriture normale de l'app passe.

Droit retiré : aucun droit retiré ; le serveur corrige `version` / `updated_at` (une écriture périmée devient visible : `kv_kollision_zaehler` peut monter brièvement).

<details><summary>Texte complet de la fiche app-state-stempel.md (pour « voir plus haut »)</summary>

#### Interrupteur `read_from["app_state:stempel"] = "server"` (M2.s-realtime, S-RT-01/02/03)

11.11.2026. Migration `20261111426000_s_rt_app_state_stempel_server.sql`.
Banc : `src/__tests__/m2-s-realtime/app-state-stempel-pglite.test.js` (16 tests).
État : **AUS partout** (aucune entrée). La migration posée seule ne change rien (banc « PARITÉ »).

##### Ce que l'interrupteur change
Un déclencheur `trg_99z_app_state_stempel` (BEFORE INSERT/UPDATE, le dernier) sur `app_state` :
- la valeur change et la version n'a pas monté → `version = ancienne + 1` ;
- la version ne recule jamais ;
- `updated_at` = heure du serveur pour toute session avec JWT (navigateur, fonction edge) ;
  sans JWT (migration, tâche) : seulement quand la valeur ou la version change.

Il ne refuse aucune écriture. Aucun droit ne change. Aucun calcul de paie ne change.
Effet voulu : un poste qui écrit sur une version périmée voit `0 ligne` (la collision que le client sait
déjà traiter : relecture, rejeu) au lieu d'écraser l'autre sans bruit ; `app_state_signal` porte la version
qui a monté ; `aenderungenSeit` (`updated_at > seit`) ne dépend plus de l'horloge des téléphones.

##### Pourquoi AUS d'abord
Le client fait encore des écritures sans version (`src/supabase.js` : `upsert` des clés « à part »).
Avec l'interrupteur, ces écritures font monter la version : les autres postes relisent. C'est le but,
mais c'est un changement de comportement de la table centrale : A le bascule après preuve en staging.

##### Allumer
```sql
update public.app_config set value = value || '{"app_state:stempel": "server"}'::jsonb where key = 'read_from';
select public.app_state_stempel_modus();   -- attendu : server
```
Ordre : migration staging → migration prod → interrupteur staging → observation → interrupteur prod.

##### Observer (lecture seule, en comptages)
- `kv_kollision_zaehler` par jour : une hausse brève est attendue (les écritures périmées deviennent visibles).
- event_log `ausstand_nachsenden_abgebrochen` avec `grund = kollision` : ne doit pas monter durablement.
- `select count(*) from app_state a join app_state_signal s using (key) where s.version is distinct from a.version` : 0.

##### Retour
```sql
update public.app_config set value = value - 'app_state:stempel' where key = 'read_from';
select public.app_state_stempel_modus();   -- attendu : client
```
Immédiat, sans deploy. Les versions déjà montées restent (elles ne gênent rien).

##### Limites connues
- Une clé supprimée puis recréée repart à la version donnée par l'insertion (pas de mémoire de l'ancienne version).
- Un saut de version vers le haut reste accepté (seul le recul est corrigé).
- Banc `hygiene-base/c-eventlog` ⑤ : `app_state` passe de 72 à 73 déclencheurs (à mettre à jour par le lot L avec sa migration).

</details>

## 9. `e42_40` — porte c15 scharf = true (fiche konto-gueltig.md)

### Avant de basculer (lecture seule, à faire par A sur la base)
```sql
select count(*) filter (where p.aktiv is false) as desactives,
       (select count(*) from auth.users u where not exists (select 1 from public.profiles p2 where p2.id = u.id)) as sans_profil
  from public.profiles p;
```
Les deux nombres vont dans le message à Wilfrid : ce sont les comptes qui perdent l'accès au serveur. Un compte sans profil peut être un compte technique ; à vérifier avant EIN.

### Basculer
Depuis `20261111424010` (train 32), la policy restrictive n'existe pas tant que la porte est AUS : on la pose d'abord, puis on ouvre la porte.
```sql
select public.konto_gueltig_sperre_setzen(true);   -- rend le nombre de tables couvertes
update public.app_state_c15_schalter set scharf = true where tuer = 'e42_40';
```
Avant la pose de 424000 en prod : vérifier qu'aucune ligne `e42_40` n'existe déjà avec `scharf = true` (l'insertion est `on conflict do nothing`).
Contrôle juste après, avec un compte actif de chaque sorte (Dispo, Mitarbeiter) : l'app s'ouvre, le plan se lit, une écriture passe.

### Retour
```sql
update public.app_state_c15_schalter set scharf = false where tuer = 'e42_40';
```
Effet immédiat (la fonction relit l'interrupteur à chaque requête). Retrait complet, si besoin :
```sql
select public.konto_gueltig_sperre_setzen(false);
alter role authenticator reset pgrst.db_pre_request; notify pgrst, 'reload config';
```

### À savoir
- Une table créée **après** 424000 n'a pas la policy : rejouer `select public.konto_gueltig_sperre_setzen(true);` (service_role). Le banc nomme les tables qui manquent.
- Porte AUS : le coût par requête est la lecture d'une ligne de `app_state_c15_schalter`.

## Groupé (seulement si M2 veut les 7 clés read_from d'un coup, après le staging de chacune)

`kraftstoff:geld_einsatzleitung_maske` n'est PAS dans le groupé : voir §6 (bloquée tant qu'App.jsx ne lit pas le masque).
```sql
update public.app_config set value = value || '{"chat:tabellen_schutz": "an", "dispo:nachricht_grenze": "an", "sakra:schreiben_fest": "an", "material:uebergabe_tuer": "an", "kraftstoff:server_eingang": "an", "stammdaten.adresse_nur_recht": "ein", "app_state:stempel": "server"}'::jsonb where key = 'read_from';
```
RETOUR groupé (une ligne) :
```sql
update public.app_config set value = value - 'chat:tabellen_schutz' - 'dispo:nachricht_grenze' - 'sakra:schreiben_fest' - 'material:uebergabe_tuer' - 'kraftstoff:server_eingang' - 'stammdaten.adresse_nur_recht' - 'app_state:stempel' where key = 'read_from';
```
La porte e42_40 ne fait jamais partie du groupé, ni la clé kraftstoff du §6 : elle se joue seule (§9).

Vérifié dans PGlite (12.11, 13:15Z) : l'état (§0), l'EIN groupé et le RETOUR groupé passent. Après l'EIN, les 8 clés ont la bonne valeur ; après le RETOUR, read_from est identique à l'état d'avant ; une clé déjà présente (`chantier:spiegel_fest`) n'est pas touchée.
