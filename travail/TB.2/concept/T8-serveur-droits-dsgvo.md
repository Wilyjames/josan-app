# T8 · Serveur, droits et DSGVO des étapes B à G (Tagesbericht)

Agent T8 · base lue : worktree `/home/user/tb-wt`, sha 20d67e1975 · lecture seule, aucune pose, aucune donnée réelle.
Abréviations : **MIG** = `supabase/migrations/20261124210000_tagesbericht_basis.sql` ; **INV** = `supabase/rollback/20261124210000_tagesbericht_basis_inverse.sql` ; **BANC** = `src/modules/tagesbericht/__tests__/tagesbericht-basis-pglite.test.js`.

---

## 1. Ce qui existe dans le code (preuves)

### 1.1 Le modèle de la Stufe A (à recopier pour B–G)
| Trait | Preuve |
|---|---|
| 8 tables, RLS activée, **aucune policy**, `revoke all … from public, anon, authenticated`, `grant all … to service_role` | MIG:188-200 ; vérifié BANC:357-366 (⑪) et lecture/écriture directe refusée même à la GF BANC:243-254 (④g) |
| Classe posée **dans la même migration** que la table (`tabellen_klassen`, toutes `betrieb`) | MIG:202-212 ; règle de la maison rappelée `20261112431110_m2_t38_r10_audit_kette.sql:46-47` |
| Clé `read_from["tagesbericht:modul"] = "an"`, absente = AUS → 42501 partout | MIG:215-228, MIG:255-257 ; BANC:122 (①) |
| Qui : profil existant **et actif**, puis `sonder.vollzugriff` (testé AVANT `profiles.role`) → `leitung`, puis `role='disposition'` → `buero`, sinon 42501 | MIG:244-269 ; BANC:208-235 (④a–f) |
| `sonder.vollzugriff` = Administrator + Geschäftsführung (drole `master`, `chefin`) | `20261028030000_w4_rechte_einheit.sql:202`, `:387-388` |
| Mitarbeiter jamais (`rollen_von` → `['mitarbeiter']`), inactif jamais (`'{}'`) | `20261031123730_c14_nur_aktives_profil.sql:106-107` |
| RPC `security definer`, `set search_path = ''`, helpers fermés à `authenticated` | MIG:270-271, :290-291, :329-330 ; BANC:375-379 |
| `version` + 40001 « Ein anderes Gerät war schneller », rejeu identique sans effet | MIG:514-527 ; BANC:282 (⑥) |
| Jamais de DELETE : `archiviert_am` ; `korrekturen` garde l'ancienne valeur | MIG:13, :142, :542-575 ; BANC:323 (⑧) |
| Inverse : les fonctions tombent, **les tables restent**, re-aller relit tout | INV:1-17 ; BANC:383-401 (⑫) |
| Aucune ligne `role_permissions` touchée (garde textuelle) | BANC:367, :380-381 |
| Garde textuelle « pas de Lohn/Urlaub/Abwesenheit/Zeitbefund/Stundenzettel » | BANC:379-380 |

### 1.2 Journal, conservation, sauvegardes : l'existant de la maison
- **event_log** : partitionné par mois, `akteur`, `rolle`, `payload` (`20260717000003_event_log.sql:22-34`) ; lisible par **`verlauf.select`** = administrator, geschaeftsfuehrung **et teamleiter** (`20260718990000_seed_config.sql:166-168` ; policy `event_log.sql:243-244`). Chaîné en hash, append-only, derrière `db:pflichten` (`20261112431110_m2_t38_r10_audit_kette.sql:11-24`).
- **Purge à 6 mois** (décision du propriétaire 03.11) d'`event_log` et `notifications` : `20261103180320_s2_aufbewahrung_sechs_monate.sql:4-5` (cron mensuel, mode à blanc `p_anwenden=false`, journal « noms et nombres seulement »).
- **Règle « jamais de DELETE sans décision à part »** : `20261106150300_hygiene_h6_aufbewahrung_register.sql:15-16` (registre `archiv.aufbewahrung_register`, `entscheidung` posée à la main).
- **Sauvegardes** : la photo quotidienne copie toutes les tables `betrieb`/`gemischt` (`20261113432690_t18_sicherung_taeglich_und_aussen.sql:105-107`) — donc **tous les textes du Tagesbericht** ; rétention base 7 jours + 1re photo de 12 mois, R2 30 + 12 (`20261113433830_sicherung_aufbewahrung_7_12.sql:8-16`).
- **Aucune** fonction d'Auskunft (Art. 15) ni de purge par personne dans la maison (grep « auskunft », « loeschfrist » : rien d'applicable).
- Betriebsrat : existence **inconnue** dans la maison (`docs/KONZEPT-EINSATZSTEUERUNG-360-2026-08-14.md:705`) ; règle de conception D4 (aucune décision automatique, pas de donnée de surveillance dans un score, **classements jamais conservés**) `:707-730` ; Betriebsvereinbarung listée comme ouverte `docs/AUTOPILOT/REPRISE-2026-10-01/memoire/pages-legales-et-propriete.md:58`.

### 1.3 Les modules sur lesquels B–G se brancheraient
- **Team Dispo — messages directs** : la liste `state:dispomsgs` est **une seule ligne KV** lisible par tout porteur de `schreiben.nachrichten` (les 15 profils Dispo) : `20261106150400_dispoteam_dispomsgs_garde.sql:29-31`, `:452`, lecture de la liste entière `:177-193`. Le filtrage par destinataire est côté client.
- Team Dispo — Status 24 h, tables propres, RLS sans policy, garde Art. 9 (emoji maladie → 22023) : `20261108240200_team_dispo_status.sql:14-33`. Termine/Umfragen : `20261108240400_team_dispo_umfragen_termine.sql:266`. Gardes communes `dispo_gruppe_mitglied` (actif, disposition, **jamais un Testkonto**) `20261106150100_dispoteam_gruppe.sql:61`, `ist_testkonto` `20261106140000_dispoteam_erinnerung_sichtbar_ab.sql:39`.
- **Todos** (`20260718400000_p5_dokumente_kosten_notation_todos.sql:483-506`) : `todos.uebersicht` = GF, **Teamleiter**, Admin (`seed_config.sql:344-346`).
- **Ziele** : objectifs **d'Abteilung** (rolle), pas de personne (`20260912220000_projekte_statistik_doku_tabellen.sql:761-785`), écriture `ziele.write` (`:1405-1410`).
- **Notifications** : `notification_upsert` (`20261106140000_…:109`), purgées à 6 mois (S2).
- **Josan** : clés `josan.*` (`src/modules/assistent/josanSchalter.js:16-24`) ; apprentissage par compte/profil `20261112420500_*` (RLS sans droit direct) ; appel de modèle **Cloudflare Workers AI** via `supabase/functions/assistent-ki/index.ts:113-115`, texte pseudonymisé ; **décision propriétaire pendante** `docs/smart/CH13-FRONTIERE-DES-DONNEES.md:24-27` (`smart.kein_modell`).
- **Ketten** : `src/modules/ketten/` (chaînes « Kette vorbereiten », prévisualisation avant le « oui »).
- Droit par compte (`rechte_je_konto`) : liste **fermée** à `baustellen.adresse_bearbeiten` (`20261113432720_m2_rechte_je_konto.sql`, en-tête ①) — à ne pas étendre.

### 1.4 Constats sur la Stufe A qui pèsent sur B–G (pour T10)
1. **`korrekturen` n'est rendu par aucune RPC** (`tagesbericht_tag_json` MIG:312-328 ne le contient pas) : la personne ne peut pas lire l'historique de ses propres corrections → trou Art. 15 ; et un texte effacé par la personne **reste** dans `korrekturen` (MIG:534-537, :557, :575) → elle ne peut pas retirer elle-même une donnée de santé tapée par erreur.
2. **`stamm_schreiben` réécrit une affectation en place** (`on conflict (id) do update set profil_id = …` MIG:735) sans version ni historique, et **rien n'est journalisé** (0 `event_log` dans MIG) : qui tenait une fonction à une date passée peut être réécrit sans trace. Bloquant pour D (passation).
3. **`vertretung_aktiv`** (MIG:381-391) sur une fenêtre jusqu'à 400 jours (MIG:349) : un remplaçant peut dresser la carte annuelle des absences du titulaire (sans le motif). À borner.
4. `tagesbericht_team` rend le **statut `krank`** à la leitung (MIG:612) : donnée de santé (Art. 9). Base possible (Art. 9 Abs. 2 lit. b, § 26 Abs. 3 BDSG), mais à dire dans l'information.
5. Pas d'exclusion des **Testkonten** dans `tagesbericht_konto` (MIG:244-269), contrairement à Team Dispo.
6. La fiche `docs/schalter/tagesbericht-modul.md` citée MIG:63 **n'existe pas** à ce sha ; aucun texte DSGVO dans le module (grep « datenschutz » : 0).

---

## 2. Le concept de l'axe

### 2.1 Le gabarit serveur commun (chaque étape le recopie)
1. **Clé de l'étape** `read_from["tagesbericht:<etape>"] = "an"` **ET** `tagesbericht:modul = "an"`. Helper `tagesbericht_stufe_an(p text)` (stable, definer, `search_path ''`). Absente = AUS : **toute RPC de l'étape → 42501**, les RPC de la Stufe A inchangées octet pour octet. Retour : `UPDATE … value || '{"tagesbericht:<etape>":"aus"}'`, jamais de retrait de ligne.
2. **Qui** : on appelle `tagesbericht_konto()` (MIG:244), **jamais une copie**. Aucun appel à `authorize()` ni à un droit neuf. Refus nommés : sans clé, anon, sans profil, inactif, Mitarbeiter, buero sur l'objet d'un autre.
3. **Tables** : RLS activée, aucune policy, `revoke all from public, anon, authenticated`, `grant all to service_role`, classe dans la même migration, FK vers `profiles` **sans** `on delete cascade` (Team Dispo en a : `20261108240200_team_dispo_status.sql:47` ; ici la suppression d'un profil ne doit pas effacer une trace en silence). Colonnes : `erstellt_am`, `geaendert_am`, `geaendert_von`, `archiviert_am`, `version int`, `verlauf jsonb default '[]'` (ancienne valeur + acteur-rôle + heure, **pas de texte d'un tiers**).
4. **RPC** : `security definer`, `set search_path = ''`, entrées `revoke … from public, anon` + `grant execute to authenticated, service_role` ; helpers `service_role` seul. 22023 message allemand ; 40001 sur version dépassée ; **rejeu identique sans effet** ; verrou `for update` sur la ligne.
5. **Pas de DELETE** dans les RPC : `archiviert_am`. La **seule** suppression est la purge de conservation (§2.3), fonction `service_role`, décision à part.
6. **Journal** : (a) dans la ligne (`verlauf`) pour tout ce qui touche une personne ; (b) `event_log` **seulement pour le référentiel** (fonction, tâche, affectation, passation, correspondance de signal), `payload` = ids et dates, **jamais un texte de rapport, jamais un statut de jour** — parce que `verlauf.select` inclut le Teamleiter (seed_config:168). (c) Aucun classement, aucun score écrit (règle D4).
7. **Inverse** : `drop function` des RPC de l'étape seulement ; tables, lignes et classes restent ; banc aller → retour → re-aller.
8. **Banc PGlite** de l'étape, sur le modèle de BANC : un cas par refus (clé étape absente avec modul AN ; modul AUS avec clé étape AN ; anon ; Mitarbeiter ; inactif ; Testkonto ; buero sur un autre), lecture directe des tables → 42501 même pour la GF, 40001, rejeu, `role_permissions` identique avant/après, garde textuelle « pas de Lohn/Urlaub » (sauf lien M3 accepté, lu seulement), inverse.

### 2.2 Les six étapes

#### B · Team Dispo (Rückmeldung GF en fil, « braucht GF », passer une tâche, Zielgespräch)
- **Règle dure** : la Rückmeldung **ne va pas** dans les messages directs Team Dispo : `state:dispomsgs` est une liste unique lisible par les 15 profils Dispo (dispomsgs_garde:29-31, :177-193) → un collègue pourrait lire la remarque de la GF sur un rapport. Elle vit dans une table du Tagesbericht ; Team Dispo ne reçoit qu'un **pointeur neutre** (cloche via `notification_upsert` : « Neue Rückmeldung zu deinem Tagesbericht vom 24.11. », sans contenu).
- Tables :
  - `tagesbericht_rueckmeldungen` (id uuid, `tag_id` → tage, `thema_id` null, `profil_id` = destinataire, `autor_id`, `art` ∈ `rueckmeldung|frage|antwort|stellungnahme`, `text` ≤ 2000, `eltern_id` (fil), `gelesen_am`, version, verlauf, archiviert_am).
  - `tagesbericht_gf_bedarf` (« braucht GF ») : `tag_id`, `thema_id`, `profil_id`, `grund` ≤ 300, `erledigt_am`, `erledigt_von`.
  - `tagesbericht_weitergaben` (passer une tâche) : `von_profil`, `an_profil`, `thema_id`, `datum`, `notiz` ≤ 500, `status` ∈ `offen|angenommen|abgelehnt`, version.
- RPC : `tagesbericht_rueckmeldung_schreiben(tag_id, thema_id, text, eltern_id, id)` (leitung → toute personne ; buero → **seulement en réponse** sur son propre jour : `antwort`/`stellungnahme`) ; `…_lesen(profil, von, bis)` (soi, ou leitung) ; `…_gelesen(ids)` (destinataire seul) ; `…_zurueckziehen(id)` (auteur, archive) ; `tagesbericht_gf_bedarf_setzen/_erledigen` (soi / leitung) ; `tagesbericht_weitergabe_anbieten/_antworten`.
- **Passer une tâche à un collègue** : le collègue ne voit **que** `thema` (titre), date, et la `notiz` écrite exprès — **jamais** les champs du rapport. Accepté = l'entrée apparaît dans **son** jour (une ligne `tagesbericht_eintraege` sur son `tag`), pas un droit sur la fonction. `tagesbericht_themen_am` (MIG:274) n'est pas modifié : la tâche reçue est permise par la ligne `weitergaben` acceptée (règle ajoutée dans `tag_schreiben`, derrière la clé B). Aucun lien vers `todos` (sinon Teamleiter la verrait par `todos.uebersicht`, seed_config:345).
- **Zielgespräch en Termin** : Termin Team Dispo dans le fil direct GF ↔ personne, **titre neutre** (« Gespräch »), sans contenu ; à vérifier au lot B où `dispo_chat_termin_anlegen` range un Termin et qui le lit (umfragen_termine:266).
- 42501 : buero qui écrit une `rueckmeldung` de premier niveau, buero sur le jour d'un autre, Mitarbeiter, clé absente. 40001 sur réponse concurrente.
- Données personnelles : texte d'évaluation de la GF sur le travail d'une personne (= appréciation de performance), lecture/non-lecture (`gelesen_am`).

#### C · Réserve de la KW (points ouverts → tâches proposées)
- La table `tagesbericht_signale` (MIG:162-169) existe, vide, lue par aucune RPC : C l'allume.
- Table `tagesbericht_vorschlaege` : `kw` (date du lundi), `funktion_id`, `thema_id`, `quelle_typ`, `quelle_tabelle`, `quelle_id` (text), `zugewiesen_profil` (le titulaire **du jour du calcul**), `status` ∈ `offen|uebernommen|abgelehnt|verfallen`, `entschieden_am`, version.
- **Règle DSGVO clé : la proposition copie une RÉFÉRENCE, jamais le texte du signal.** Un signal porte souvent un Mitarbeiter (permis qui expire, absence, Nachweis…) ; copier son texte dans un rapport de bureau = changement de finalité (Art. 5 Abs. 1 lit. b, Art. 6 Abs. 4) et sortie du cercle de lecture d'origine. Le titre se résout **à la lecture**, avec les droits existants du lecteur sur le module source ; sans droit → « Vorgang aus <Modul> » sans détail.
- RPC : `tagesbericht_vorrat_berechnen(kw)` (service_role/cron ou leitung ; idempotent par `(kw, quelle_tabelle, quelle_id)`) ; `tagesbericht_vorrat_lesen(kw)` (soi : ses propositions ; leitung : tout) ; `tagesbericht_vorschlag_entscheiden(id, status, version)` (le propriétaire de la proposition seul).
- « Moins de cloches » : une cloche **par KW et par personne** au plus, sans contenu.
- **Pas de taux d'acceptation calculé et conservé par personne** (D4 : un « 30 % refusés » écrit = dossier de performance parallèle). Le Team-Cockpit peut compter à l'affichage, rien n'est écrit.
- Lien (a) M3 : préremplir Urlaub/Krank depuis les absences validées (`urlaub_freigaben`, etc.) = **lecture seule, soumis au OUI M3** ; jamais dans C sans lui.

#### D · Fonctions vivantes (remplaçants, Übergabe, échéances)
- Prérequis serveur : **historiser le référentiel** (constat 1.4-2). D ne réécrit plus une affectation en place : changer le titulaire = clore l'ancienne (`gueltig_bis`) + ouvrir la nouvelle ; RPC dédiée `tagesbericht_passation(funktion_id, von_profil, an_profil, ab_datum, version)` (leitung), tout-ou-rien, 40001, `event_log` `tagesbericht.passation` (ids + date seulement).
- Table `tagesbericht_uebergaben` : `funktion_id`, `von_profil`, `an_profil`, `datum`, `anlass` ∈ `passation|vertretung` (**pas** urlaub/krank), `notiz` ≤ 4000 écrite **exprès** par le partant (ou la leitung), `quittiert_am`, version, verlauf.
- Table `tagesbericht_fristen` : `funktion_id`, `thema_id`, `titel`, `faellig_am`, `wiederkehr` ∈ `keine|woechentlich|monatlich|jaehrlich`, `erledigt_am`, `erledigt_von` — échéance **de la fonction**, pas de la personne.
- Règles : le remplaçant lit la `notiz` d'Übergabe et les échéances de la fonction, **jamais** le rapport du titulaire, jamais son statut ; `vertretung_aktiv` **borné** (proposition : de J-14 à J+30, pas 400 jours) ; une échéance manquée n'est pas imputée à une personne en base (calcul à l'affichage).

#### E · Objectifs et jauges
- Se brancher sur **`public.ziele`** existant (objectif d'Abteilung, `rolle`, :761-785) : E ajoute une table de liaison `tagesbericht_ziel_bezug` (`ziel_id` → ziele, `funktion_id`, `thema_id`) — objectif **de fonction**, jamais « l'objectif de Person A ».
- Jauge = calcul à l'affichage (nombre de jours où `zielbezug` est rempli sur la tâche liée), **non écrit**, non classé entre personnes.
- RPC : `tagesbericht_ziele_lesen(von, bis)` (soi : les objectifs de ses fonctions ; leitung : tout), `tagesbericht_ziel_bezug_setzen(ops)` (leitung). Écriture d'un objectif = **chemin existant** de `ziele` (`ziele.write`), aucun droit neuf.
- **Objectif personnel / Zielvereinbarung** : hors E par défaut. S'il est voulu → donnée d'évaluation individuelle, probable lien variable de paie → **soumis au OUI M3** et au Betriebsrat (§ 87 Abs. 1 Nr. 10/11 s'il y a prime).

#### F · Brouillon / saisie éclair / Josan
- Table `tagesbericht_entwuerfe` : `profil_id`, `datum`, `thema_id`, `vorschlag` ≤ 2000, `quellen jsonb` (références : `quelle_tabelle`, `quelle_id`, jamais de copie), `erzeugt_am`, `status` ∈ `offen|uebernommen|verworfen`, `ablauf_am` = +14 jours.
- **Le brouillon n'est lu que par la personne.** La leitung **ne voit pas** les brouillons ni s'ils ont été repris (sinon on mesure « a-t-il écrit lui-même »). Seul le jour enregistré par la personne existe pour la GF.
- Sources : seulement les **actes de la personne elle-même** dans les modules où elle a déjà le droit de lire (sa trace métier). Lien (b) : le **nombre** d'actions du profil Lohn = lecture seule, jamais un montant ni une heure, **soumis au OUI M3**.
- **Modèle de langue** : aucun texte de rapport ni brouillon vers `assistent-ki` tant que la question CH13 n'est pas tranchée ; proposition : brouillon **règle-par-règle, sans modèle**. La pseudonymisation (`src/lib/ki/pseudonym.js`) remplace noms/montants mais pas le contenu libre d'un rapport (un texte de travail reste identifiant par contexte).
- RPC : `tagesbericht_entwurf_erzeugen(datum)` (soi), `…_lesen(datum)` (soi), `…_entscheiden(id, status)` (soi). Leitung : **42501** sur ces trois.
- Art. 22 DSGVO non touché (aucune décision : la personne reprend ou jette). § 87 Abs. 1 Nr. 6 : **oui** (évaluation automatique des actes dans d'autres modules).

#### G · Chaînes, apprentissage, commandement
- **Chaînes** : réutiliser `src/modules/ketten` (prévisualisation avant le « oui ») ; la chaîne produit des **propositions C** (même table `tagesbericht_vorschlaege`, `quelle_typ = 'kette'`), aucune table neuve si possible.
- **Apprentissage** : modèle Josan `josan_rueckmeldung` (par compte/profil, `20261112420500`) : apprendre **par fonction**, jamais un profil de personne exposé à la leitung ; pas de « Person A met 2 jours de plus » (profilage Art. 4 Nr. 4 + D4).
- **Commandement** (une consigne de la GF à une fonction) : table `tagesbericht_anweisungen` (`funktion_id`, `text` ≤ 1000, `gueltig_ab/bis`, `quittiert` par le titulaire/remplaçant en vigueur, version). Adressée **à la fonction**, lue par qui la tient ce jour-là (règle `tagesbericht_themen_am`).
- **Question de droit** : si « commandement » veut dire qu'un **Teamleiter** (sans `sonder.vollzugriff`) donne des consignes ou lit des rapports, il faut un **droit neuf** → question au propriétaire (§8 Q5), rien n'est esquissé ainsi.

### 2.3 Conservation (proposition commune, à décider)
| Donnée | Proposition | Raison |
|---|---|---|
| Jours, entrées, `korrekturen` (A), Rückmeldungen, gf_bedarf, Übergabe-Notizen (B, D) | **fin de l'année civile + 3 ans** (concept v6 « 3 ans ») | aligné sur la prescription ordinaire § 195/§ 199 BGB ; au-delà, aucun besoin de preuve |
| Weitergaben (B), Vorschläge C **non repris** | 90 jours après la KW | donnée de pilotage éphémère |
| Vorschläge repris | suivent le jour qui les porte | |
| Entwürfe F non repris | 14 jours (`ablauf_am`) | brouillon = donnée de travail, minimisation |
| Objectif-liaison E, Fristen D, Anweisungen G | fin de validité + 3 ans | organisation, pas une personne |
| Référentiel (fonctions, tâches, affectations) | tant que des jours les citent ; affectation d'un compte parti : avec ses jours | |
| `event_log` / notifications | 6 mois (S2, déjà décidé) | |
| Sauvegardes | horizon existant : base 7 j + 12 mois ; R2 30 j + 12 mois | une purge en prod n'atteint pas les copies : à dire dans l'information ; une restauration rejoue la purge |

Mécanisme proposé : `tagesbericht_aufbewahrung_purgen(p_anwenden boolean default false, p_stichtag date default current_date)` — **service_role seul**, cron mensuel, à blanc par défaut, rend des nombres, une ligne `event_log` « noms et nombres seulement » comme S2 ; efface aussi les textes dans `korrekturen`/`verlauf`. C'est un DELETE : **décision à part du propriétaire** (règle H6:15-16, précédent S2). Avant décision, rien n'est supprimé, l'échéance est seulement calculée et montrée à la leitung (« Löschung fällig ab … »).

### 2.4 Droits des personnes
- **Art. 13 (information)** : à la **première ouverture** de « Mein Tagesbericht » et à chaque étape allumée qui change ce qui est traité, une carte « Datenschutzhinweis » (finalité : coordination du bureau et vue de la GF ; destinataires : GF et Administrator — **nommés par fonction** ; pas de lien paie ; durées §2.3 ; sauvegardes ; droits Art. 15-21 ; interlocuteur). Serveur : `tagesbericht_personen.hinweis_fassung int`, `hinweis_am` + RPC `tagesbericht_hinweis_bestaetigen(fassung)` (soi). Ce n'est **pas un consentement** (inadapté au travail, absence de liberté) ; on trace que l'information a été donnée. Base : Art. 6 Abs. 1 lit. b (exécution du contrat de travail) ; `krank` : Art. 9 Abs. 2 lit. b. Ne pas s'appuyer sur § 26 Abs. 1 BDSG seul (fragilisé depuis CJUE C-34/21).
- **Art. 15 (accès)** : RPC `tagesbericht_auskunft()` — **soi seulement**, aucun paramètre de profil : jours, entrées, **korrekturen**, Rückmeldungen reçues/écrites, gf_bedarf, Weitergaben, Vorschläge, Entwürfe, Übergaben, affectations, date d'information, durées. Format JSON téléchargeable. Une personne partie (profil inactif → 42501) : par la leitung, `tagesbericht_auskunft_fuer(profil)` (leitung, **journalisé** `event_log` ids seulement).
- **Art. 16 (rectification)** : la personne corrige son jour (existe) ; sur une Rückmeldung de la GF, elle ajoute une `stellungnahme` (B), on ne réécrit pas le texte d'autrui.
- **Art. 17 (effacement)** : à la fin de la durée (purge). Avant : refus motivé possible (Art. 17 Abs. 3 lit. e) **sauf** pour une donnée qui n'avait rien à faire là (santé, tiers) : RPC `tagesbericht_text_schwaerzen(tag_id, thema_id, feld)` — la personne pour son jour, la leitung pour tout — remplace le texte **et** ses anciennes valeurs dans `korrekturen` par « [geschwärzt] », garde la trace de l'acte (qui-rôle, quand), jamais le contenu.
- **Art. 18 (limitation)** = `archiviert_am` (déjà le modèle).
- **Art. 21** : sans objet pour A–E (exécution du contrat) ; pour F, la personne peut éteindre son brouillon (réglage `tagesbericht_personen.entwurf_aus boolean`) — opt-out simple.

### 2.5 Betriebsrat (§ 87 Abs. 1 Nr. 6 BetrVG)
La simple **aptitude objective** d'un dispositif technique à contrôler comportement ou performance suffit ; l'intention ne compte pas. **La Stufe A y entre déjà** (textes lus par la GF, heures, `nachgetragen`, compteurs `n_erledigt`/`n_geplant` MIG:614-616). Incréments :
| Étape | Effet Nr. 6 | Autres |
|---|---|---|
| B | appréciation écrite de la GF, trace de lecture | § 94 Abs. 2 si des grilles d'appréciation générales apparaissent |
| C | traçabilité acceptation/refus de propositions (atténué : rien de calculé écrit) | |
| D | faible (organisation de fonction) | |
| E | fort si objectif individuel | Nr. 10/11 si lien prime → M3 |
| F | **fort** : évaluation automatique des actes dans d'autres modules | DSFA recommandée (Art. 35) |
| G | fort si apprentissage par personne (interdit ici) | DSFA |
S'il n'y a pas de Betriebsrat : pas de codétermination, mais VVT (Art. 30) par étape et DSFA pour F/G restent. S'il y en a un : présentation **avant** l'écran (même ligne que `KONZEPT-EINSATZSTEUERUNG-360:732`).

---

## 3. Ce que voit chaque rôle (serveur = vérité)
| | Personne de bureau | Remplaçant (ce jour) | GF / Admin (`sonder.vollzugriff`) | Mitarbeiter |
|---|---|---|---|---|
| B | ses Rückmeldungen, y répond ; ses « braucht GF » ; Weitergaben reçues (titre + notiz) | — | tout, écrit les Rückmeldungen, clôt « braucht GF » | 42501 |
| C | ses propositions de KW (titre résolu selon SES droits sur la source) | propositions de la fonction remplacée **pour les jours de remplacement** | toutes les propositions ; aucun taux par personne | 42501 |
| D | ses Übergaben écrites/reçues, les échéances de ses fonctions | Übergabe-Notiz + échéances ; jours « à couvrir » bornés J-14…J+30 ; jamais le statut | passations, toutes Übergaben et Fristen | 42501 |
| E | objectifs liés à ses fonctions, sa jauge | objectifs de la fonction remplacée | tous ; jauge à l'affichage | 42501 |
| F | ses brouillons seulement | ses propres brouillons | **rien** (42501 sur les brouillons) | 42501 |
| G | consignes de ses fonctions, quittance | consignes de la fonction ce jour | écrit les consignes ; chaînes | 42501 |
Teamleiter / QM sans `sonder.vollzugriff` : **rien** dans le Tagesbericht ; ils ne voient dans `event_log` que des événements de référentiel sans texte.

## 4. Données et serveur — tableau de synthèse
| Étape | Tables neuves (classe) | RPC publiques (authenticated) | Données personnelles | Journal |
|---|---|---|---|---|
| B | `tagesbericht_rueckmeldungen`, `_gf_bedarf`, `_weitergaben` (betrieb) | rueckmeldung_schreiben/_lesen/_gelesen/_zurueckziehen, gf_bedarf_setzen/_erledigen, weitergabe_anbieten/_antworten | appréciation écrite, réponse, lu/non lu, délégation | verlauf dans la ligne ; cloche neutre ; pas d'event_log |
| C | `tagesbericht_vorschlaege` (betrieb) ; `_signale` existe | vorrat_lesen, vorschlag_entscheiden (+ berechnen leitung/cron) | attribution de propositions, décision | verlauf ; 1 cloche/KW |
| D | `tagesbericht_uebergaben`, `_fristen` (betrieb) | passation (leitung), uebergabe_schreiben/_lesen/_quittieren, fristen_lesen/_erledigen | qui tient quoi et depuis quand, note de passation | **event_log** passation (ids+dates) |
| E | `tagesbericht_ziel_bezug` (betrieb) | ziele_lesen, ziel_bezug_setzen | aucune si objectif de fonction | event_log référentiel |
| F | `tagesbericht_entwuerfe` (betrieb ; à discuter `system` = hors sauvegarde) | entwurf_erzeugen/_lesen/_entscheiden (soi seul) | dérivé des actes de la personne | aucun (éphémère) |
| G | `tagesbericht_anweisungen` (betrieb) | anweisung_schreiben (leitung), _lesen/_quittieren | quittance | verlauf |
| Transverse | colonnes `hinweis_*` / `entwurf_aus` sur `tagesbericht_personen` | hinweis_bestaetigen, auskunft (soi), auskunft_fuer (leitung), text_schwaerzen ; purge (service_role) | — | event_log pour auskunft_fuer et schwärzen (sans contenu) |

## 5. Clés et lots
| Étape | Clé (`read_from`, valeur `an`) | Lots proposés |
|---|---|---|
| transverse | `tagesbericht:datenschutz` (Hinweis + Auskunft + Schwärzen) | **avant B** : 1 migration + inverse + banc ; 1 lot client (carte Hinweis, bouton « Meine Daten ») |
| B | `tagesbericht:dialog` | B1 serveur · B2 client Tagesbericht · B3 pointeur Team Dispo (cloche, Termin neutre) |
| C | `tagesbericht:vorrat` | C1 serveur + correspondance signaux · C2 client · (C3 préremplissage absences : **OUI M3**) |
| D | `tagesbericht:funktionen_lebendig` | D0 historisation du référentiel (passation, event_log) · D1 Übergaben/Fristen · D2 client |
| E | `tagesbericht:ziele` | E1 liaison ziele ↔ fonction · E2 jauges |
| F | `tagesbericht:entwurf` | F1 brouillon sans modèle · F2 compte Lohn (**OUI M3**) · F3 modèle (**après CH13**) |
| G | `tagesbericht:ketten` | G1 consignes · G2 chaînes → propositions · G3 apprentissage par fonction |
Toutes exigent `tagesbericht:modul = an`. Ordre conseillé : datenschutz → D0 → B → C → D → E → F → G. Chaque lot : relecture M3, banc avec un cas nommé par refus et aller/retour/re-aller.

## 6. Risques et ce qui est soumis au OUI de M3
- **Fuite par Team Dispo** si la Rückmeldung passe par les DM (liste lisible des 15 profils) → interdit par conception (§2.2 B).
- **Fuite par `event_log`** vers Teamleiter/QM si un RPC journalise un texte ou un statut → règle 2.1-6, garde textuelle au banc (aucun `insert into public.event_log` contenant `erledigt|geplant|zielbezug|status`).
- **Dossier de performance parallèle** (taux, rangs écrits) → interdit (D4).
- **Changement de finalité** en C/F (textes de signaux sur des Mitarbeiter copiés dans un rapport) → référence seulement.
- **Modèle de langue** sur des textes d'évaluation → bloqué jusqu'à CH13.
- **Purge** = DELETE contre la règle maison → décision à part.
- Trous Stufe A (§1.4) : korrekturen illisibles et ineffaçables, référentiel non historisé, `vertretung_aktiv` 400 jours, Testkonten, fiche absente.
- **Soumis au OUI M3** : (a) absences validées → Urlaub/Krank (C3), lecture seule ; (b) nombre d'actions du profil Lohn → brouillon (F2), lecture seule, jamais montant/heure ; (c) tout objectif individuel (E) s'il touche une prime ; (d) la purge réelle si M3 la relit.

## 7. Liens avec les autres axes
T1 (Team Dispo) : pointeur neutre seulement, jamais le contenu dans `dispomsgs` · T2 (réserve KW) : référence, pas copie ; pas de taux écrit · T3 (fonctions vivantes) : D0 historisation avant tout ; `vertretung_aktiv` borné · T4 (objectifs) : brancher sur `public.ziele`, objectif de fonction · T5 (Josan) : brouillon soi-seul, sans modèle tant que CH13 ouvert · T6 (chaînes) : sortie = propositions C · T7 (carte) : chaque branchement passe par une RPC du Tagesbericht, jamais par une policy · T9 (rôles) : tableau §3 = vérité serveur · T10 (relecture A) : constats §1.4 1-6 à trancher avant B.

## 8. Questions pour le propriétaire (5)
1. **Y a-t-il un Betriebsrat et un ou une Datenschutzbeauftragte ?** (La Stufe A relève déjà du § 87 Abs. 1 Nr. 6 s'il y a un BR ; qui signe le texte d'information Art. 13 ?)
2. **Durées et purge** : acceptez-vous « fin d'année + 3 ans » pour les textes, 90 jours pour les propositions non reprises, 14 jours pour les brouillons — et une **purge réelle** (DELETE, décision à part comme S2) à l'échéance ?
3. **Modèle de langue** : les textes du rapport et les brouillons F peuvent-ils partir vers le modèle (Workers AI), ou le brouillon reste-t-il sans modèle (recommandé) ?
4. **Objectifs** : objectifs de fonction/d'Abteilung seulement (recommandé), ou aussi des objectifs individuels (alors Zielvereinbarung, OUI M3, Betriebsrat) ?
5. **Droit neuf ?** « Commandement » (G) ou une lecture par un Teamleiter sans `sonder.vollzugriff` exigerait un droit neuf : le voulez-vous, ou la GF/Admin reste-t-elle seule (recommandé) ? Et souhaitez-vous une **trace des lectures** de la GF visible par la personne dans « Meine Daten » ?
