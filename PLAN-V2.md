# Plan directeur — Josan Cockpit v2

**Document de référence unique pour l'implémentation.** Il consolide le cahier des charges (dictées des 16–17.07.2026), les décisions validées par le propriétaire, les trois spécifications d'architecture (backend, frontend, migration) et corrige tous les manques et contradictions relevés par la revue de couverture. En cas de divergence avec une spec antérieure, **ce document fait foi**.

**Arbitrages de vocabulaire et de mécanisme (définitifs)** : les tables se nomment `zuweisungen` (et non « einsaetze ») et `event_log` (et non « events ») ; le temps réel utilise exclusivement **Realtime Broadcast privé** (jamais `postgres_changes`) ; le démontage d'App.jsx suit le **strangler fig** (App.jsx reste intact dans `legacy/` et se vide module par module — la promesse « découpage en 1 semaine » de la spec migration est abandonnée) ; pendant la migration, `app_state` est en **double-écriture par domaine** (la mention « lecture seule pendant la migration » est annulée : lecture seule seulement *après* la coupure du domaine, rétention 3 mois puis export JSON archivé).

---

## 1. Vue d'ensemble & principes

1. **L'app est la source unique de vérité.** Plus aucun tableau statique : `app_state` (KV JSON) est remplacé par des tables PostgreSQL métier ; chaque écriture passe par une **RPC Postgres** (`security definer`, `search_path` fixé, `client_request_id` idempotent) qui journalise dans `event_log` dans la même transaction (pattern outbox).
2. **Event log = colonne vertébrale.** Toute action métier produit un événement ; les dérivations invariantes (agrégats, version de Schicht, saldo, `planbar`, cycle de vie des conversations, notifications, relances) sont appliquées par triggers synchrones O(1) ; l'orchestration externe (push, digests, imports, exports) part en asynchrone via pg_net → Edge Functions, avec rattrapage pg_cron (at-least-once, idempotent).
3. **Temps réel ciblé.** Broadcast privé par topic (`plan:{jahr}-{kw}`, `chat:{konversation_id}`, `user:{profile_id}`, `queue:kraftstoff`, `queue:ln`, `fuhrpark`, `material`, `agg:{domaine}`), payload minimal `{tabelle, id, op}`, re-fetch côté client sous RLS. **Coalescing obligatoire côté client** : invalidations debouncées à 500 ms par topic, batch d'un seul re-fetch par rafale — condition de tenue à 200 Mitarbeiter.
4. **Sécurité par le serveur.** RLS ON partout, deny by default ; le rôle vit dans le JWT (claim `user_role`), la matrice `role_permissions` et `plan_spalten_rechte` sont des données modifiables par Admin/GF/Teamleiter, chaque modification journalisée. Les masques d'affichage (`DISPO_ALLOW`) disparaissent comme mécanisme de droits.
5. **Design premium continu.** Identité or/navy conservée en tokens CSS, chiffres tabulaires, tri-état vert/orange/rouge omniprésent, exports au gabarit premium unique, mobile-first pour le Mitarbeiter, PWA installable avec push et hors-ligne.
6. **Chaque info importante est consultable pro Tag / Woche / Monat / Jahr** via un composant `PeriodSwitch` unique alimentant des agrégats précalculés par delta.
7. **Conformité DSGVO dès la conception** (voir §3.4 et §8) : c'est un prérequis de la phase P5, pas une option.

**Hors périmètre v2 (décisions explicites de le propriétaire)** : appels intégrés WebRTC (v1 = liens tel:/WhatsApp), signature électronique du LN sur place, consommation par véhicule réel (on garde Auto/Bus avec consommation Bus programmable). ~~OCR des Tankbelege~~ → **réintégré au périmètre le 17.07.2026** en mode Vorschlag validé par le gestionnaire Kraftstoff (§2.3, phase P3).

---

## 2. Schéma de données cible

Conventions : `id uuid pk default gen_random_uuid()`, `created_at`, `updated_at` (trigger), `created_by → profiles` ; soft-delete `deleted_at` où l'historique compte ; enums Postgres pour tous les statuts ; `app_config(key pk, value jsonb, geaendert_von, geaendert_am)` pour la config runtime (deadline Bestätigung 24 h, délai rappel Tankbeleg, consommation Bus, seuil escalade LN = 2, Pausenregeln, Zuschläge, seuils ArbZG).

### 2.1 Personnes & accès
- **profiles** : id = auth.users.id, email, `rolle` (enum, voir §3.1), mitarbeiter_id fk, name, avatar_path, aktiv, **`einstellungen` jsonb** (thème, langue, densité — corrige le bug `app:ui` global : préférence per-user).
- **mitarbeiter** : name, tel, email, start_adresse, geo, `funktionen text[]` (SiPO, SA, SAS, **SAKRA**…), eintritt/austritt, aktiv, `planbar` bool (dérivé par trigger documents), `zuverlaessigkeit` numeric (note auto). La **variante Sakra n'est pas un rôle** : elle se dérive de `funktionen @> '{SAKRA}'` (voir §3.1).
- **role_permissions** (rolle, permission) et **plan_spalten_rechte** (rolle, spalte, darf_schreiben) : matrices de droits en données.

### 2.2 Baustellen & planification
- **baustellen** : name, adresse, geo, kunde, auftrag_nr, status (aktiv/abgeschlossen/storniert), `stellungnahme_aktiv` bool. **ansprechpartner** : baustelle_id, name, tel, email, funktion.
- **schichten** : baustelle_id, datum, von/bis, typ, status (geplant/bestaetigt/storniert/**ausfall_bezahlt**/**ausfall_unbezahlt**/abgeschlossen), kritisch, `version int` — toute modification matérielle incrémente `version` (trigger) et fait sauter les Bestätigungen.
- **zuweisungen** : schicht_id, mitarbeiter_id, funktion, status (offen/bestaetigt/pendeln/abgelehnt), `bestaetigte_version`, antwort_am, deadline_am, quelle (app/whatsapp), whatsapp_validiert_von, fahrzeug_id, mit_auto. **Règle verte** : verte ssi `status='bestaetigt' AND bestaetigte_version = schichten.version` ; sinon rouge, heures non comptées. Unique(schicht_id, mitarbeiter_id).
- **RPC `woche_bestaetigen(kw, client_request_id)`** *(corrige le manque §3 « accepter tout le programme de la semaine »)* : confirme atomiquement toutes les Zuweisungen offen/pendeln du Mitarbeiter pour la semaine, chacune à sa version courante ; retourne le détail par Schicht. Le refus reste unitaire (`schicht_ablehnen` avec motif optionnel).
- **presence** : mitarbeiter_id, typ (urlaub/krank/schulung/weg/sonstiges), von/bis, status (beantragt/genehmigt/abgelehnt), genehmigt_von, kommentar, **`datei_id` fk** *(corrige le manque §5 : upload universel — l'AU/Krankmeldung est légalement indispensable)*, **`bearbeitung_notiz`** (documentation du Bearbeiter à l'acceptation, §11). **urlaub_konto** (mitarbeiter_id, jahr, anspruch, uebertrag, verbraucht) géré par Verwaltung, affiché au MA.
- **sonstige_antraege** *(nouvelle table — corrige la perte des types Tausch et Vorschuss de `state:antraege`)* : mitarbeiter_id, typ enum(**tausch**, **vorschuss**, sonstiges), payload jsonb (Tausch : zuweisung_id source + mitarbeiter cible ; Vorschuss : betrag), datei_id, status (beantragt/genehmigt/abgelehnt), bearbeiter_id, bearbeitung_notiz. Vorschuss visible Lohn/GF/Admin uniquement ; Tausch traité par l'Einsatzplaner (acceptation = échange des deux Zuweisungen, statut → offen, re-Bestätigung exigée).
- **planungs_faelle** : zuweisung_id, presence_id, beschreibung, status, entschieden_von — visible Einsatzleiter + Admin/GF/Teamleiter.
- **checkins** *(nouvelle table — corrige la contradiction « je suis sur place » sans stockage, et donne sa source au critère `puenktlichkeit`)* : zuweisung_id unique, am timestamptz, quelle enum(app) — check-in sans GPS depuis le dashboard MA ; l'écart `am` vs `schichten.von` alimente la notation.

### 2.3 Kraftstoff & Fuhrpark
- **fahrzeuge** : kennzeichen unique, typ (auto/bus), verbrauch_l_100km, tuev_bis, status, aktueller_mitarbeiter_id. **Amendement 17.07 (Wortlaut)** : le Verbrauch de **la voiture ET du bus** est einstellbar (app_config `verbrauch_auto` + `verbrauch_bus`, surchargables par véhicule). **fahrzeug_zuordnungen** (historique), **fahrzeug_ereignisse** (panne/unfall/wartung/tuev, datei_id, kosten), **fahrzeug_kosten** (kfz_steuer/versicherung/leasing/reparatur, saisis par Verwaltung, remontent chez Statistiker).
- **kraftstoff_anfragen** : mitarbeiter_id, schicht_id null (`besonderheit` + grund obligatoire si hors Schicht), fahrzeug_id, fahrzeug_typ, start_adresse, endpunkte jsonb[], hin_rueck, km_berechnet, **betrag_vorschlag** (calcul auto **côté serveur** — Edge Function géocodage/routing avec `geo_cache`, voir §8.10), **betrag_freigegeben** (fixé par le gestionnaire ; les deux toujours stockés et visibles), status (eingereicht/angenommen/abgelehnt/ausgezahlt/beleg_erhalten/abgeschlossen), bearbeiter_id, ablehnungsgrund, **bearbeitung_notiz** (documentation à l'acceptation), datei_id (pièce jointe). **kraftstoff_umwege** (adresse + grund obligatoire, km).
- **kraftstoff_transaktionen** (anfrage_id unique, betrag, gesendet_am/von, konversation_id) ; **tankbelege** (transaktion_id, datei_id, beleg_betrag, differenz générée, status fehlt/eingereicht/geprueft/abgeschlossen, erinnerungs_stufe, **ocr_betrag numeric null, ocr_status enum(vorschlag/uebernommen/korrigiert) null**). **OCR des Tankbelege (amendement 17.07.2026)** : à l'upload de la photo, une lecture OCR (tesseract.js côté client) extrait le montant → stocké dans `ocr_betrag` comme **Vorschlag, jamais appliqué automatiquement** ; le gestionnaire Kraftstoff voit côte à côte montant saisi par le MA / montant lu par l'OCR, et **valide ou corrige** lors de la Prüfung (statut geprueft). Un écart MA↔OCR est simplement surligné — c'est une aide, pas un arbitre.
- **ma_konten** (saldo, aufrechnung_freigeschaltet) + **ma_konto_bewegungen** (betrag signé, grund enum, ref) — le saldo n'est modifié **que** par trigger sur les bewegungen (invariant).
- **kraftstoff_prognosen** *(nouvelle table — donne corps à la prévision hebdo retenue)* : kw, betrag_prognose, methode ('moyenne glissante 4 semaines × Schichten planifiés avec mit_auto'), berechnet_am — calculée lundi 05:00, affichée dans le Bericht Kraftstoff et le digest GF.

### 2.4 LN & Rechnungen
- **leistungsnachweise** : baustelle_id, schicht_id, sakra_mitarbeiter_id, datei_id, status (angefordert/eingereicht/abgelehnt/akzeptiert), version, anzahl_ablehnungen (escalade Teamleiter à ≥ 2). **Déclencheur du cycle** *(corrige le manque §13/§14)* : trigger à la création d'une Zuweisung de funktion Sakra → ligne LN `angefordert` liée au Schicht ; notification au Sakra le jour du Schicht à la fin de l'horaire planifié ; relance J+1 puis escalade.
- **ln_ablehnungsgruende** (catalogue standardisé) + **ln_ablehnungen** (grund_id, note) → stats qualité par Sakra, impact note.
- **rechnungen** (nummer unique, betrag, datum, kunde, quelle import/manuell, storno, status) + **rechnung_zuordnungen** (typ auto_vorschlag/manuell, bestaetigt_von LN-Manager obligatoire) — cas 1:1 auto en Vorschlag, multi-chantiers/Storno/avoirs en file manuelle. S'appuie sur le matching Rechnungs-Nr. de la branche kasten-redesign.

### 2.5 Material, Verwaltung, coûts
- **material_katalog** (min_bestand → radar), **material_bestand**, **material_bewegungen** (schicht_id/baustelle_id, richtung, menge, statut, standort) — reproduit l'Excel de l'Einsatzleiter, Verlauf Tag/Woche/Monat par agrégats. **Flux (amendement 17.07.2026)** : l'**Einsatzleiter** saisit le matériel planifié par Schicht dans la mosaïque de l'Einsatz-Tabelle ; le **Materialwirtschaft** prend ensuite le relais sur ce matériel planifié (statuts, localisation, mouvements).
- **dokument_typen** (kategorie schein/pruefung/**medizinisch**/vertrag/**psa_quittung**/sonstiges, voraussetzung_fuer_funktionen[], warnung_tage {30,7}) ; **ma_dokumente** (typ_id, datei_id, ablauf_am, status). Trigger : doc Voraussetzung expiré → `planbar=false` + notifications ; doc expirant en semaine déjà bestätigt → alerte, décision manuelle. **schulungen** (thema, ablauf_am, kosten).
- **kosten_positionen** *(nouvelle table — corrige le manque bloquant §20 : les coûts manuels du Statistiker n'avaient aucune table)* : kategorie enum(steuern, psa_kleidung, verpflegung, ausbildung, leasing, **frei**) + kategorie_frei text, betrag, datum, baustelle_id null (imputable à un chantier ou global), mitarbeiter_id null, verteilungsregel enum(direkt, pro_kopf_tag, umsatzanteil), datei_id, erstellt_von. C'est la source de la colonne `sonstige` d'`agg_kosten_baustelle` ; les quittances PSA migrées (`state:psaq`) y créent des lignes psa_kleidung liées à un `ma_dokumente`.

### 2.6 Notation
- **stellungnahmen** (baustelle_id, schicht_id, text) + **stellungnahme_verursacher** ; trigger → `baustellen.stellungnahme_aktiv=true` (bandeau à la planif).
- **ma_bewertung_ereignisse** : quelle enum(stellungnahme, ln_ablehnung, bestaetigungs_quote, **puenktlichkeit** ← alimentée par `checkins`, manuell), delta, ref_id → recalcul de `zuverlaessigkeit` par trigger. Visibilité Dispo + direction (voir §3.4 pour le volet DSGVO).

### 2.7 Lohn
- **lohn_saetze** (mitarbeiter_id, funktion, satz, gueltig_ab — historisé) ; **arbeitszeiten** : zuweisung_id unique, ist_von/ist_bis, netto_min (Pausenregel en SQL), quelle enum(plan, ist, **ausfall_bezahlt**). **Règle Ausfall** *(corrige le manque §3)* : passage d'un Schicht à `ausfall_bezahlt` → trigger génère pour chaque Zuweisung **verte au moment du storno** une ligne arbeitszeiten quelle='ausfall_bezahlt' sur les heures planifiées (comptées en Lohn, sans Zuschläge de nuit si non travaillées — paramétrable app_config) ; `ausfall_unbezahlt` → aucune heure ; dans les deux cas notification MA « Baustelle storniert ».
- **lohn_abrechnungen** (monat, brutto, zuschlaege jsonb, status, export_datei_id DATEV+PDF). Le MA n'accède qu'à la vue `meine_stunden` (netto_min, jamais d'euros).

### 2.8 Communication, annonces, notifications
- **konversationen** : typ enum(schicht, sakra_kanal, transaktion, direkt), ref_id, status aktiv/archiviert — créée au 1er planifié, archivée à la clôture du Schicht (trigger) ; canal Sakras unique (membres permanents : Chefin/GF, Admin, Teamleiter, LN-Manager). **konversation_teilnehmer** (letzte_lesung_am) synchronisé par trigger sur zuweisungen. **nachrichten** (text, datei_id, gepinnt). **Amendement 17.07.2026 (Wortlaut)** : le Mitarbeiter peut (a) écrire au **groupe de son Schicht du jour** (la konversation typ=schicht), et (b) **choisir une personne en particulier planifiée avec lui** pour lui écrire en **privé** → konversation typ=direkt, initiable par le MA uniquement vers un collègue du même Schicht (RLS : les deux participants doivent partager une zuweisung active sur le même Schicht ; la fiche équipe du Schicht offre l'action « Nachricht »).
- **anschlaege** *(nouvelle table — corrige la cible manquante du Schwarzes Brett `state:brett`)* : titel, text, datei_id, zielgruppe (rollen[] ou alle), gueltig_bis, erstellt_von + **anschlag_lesungen** (anschlag_id, profile_id, gelesen_am) — reprend le mécanisme brett+brettack.
- **notifications** (empfaenger_id, typ, prioritaet info/wichtig/kritisch, ref_tabelle/ref_id, gelesen_am, bestaetigt_am, push_gesendet_am), **push_subscriptions** (endpoint unique, keys VAPID), **erinnerungen** (relances escaladantes : typ bestaetigung/tankbeleg/dokument_ablauf/ln_korrektur, naechste_am, stufe, eskalation_rolle).

### 2.9 Todos, audit, fichiers, agrégats
- **todos** : besitzer_id, deadline, status, quelle (auto_vorschlag/zugewiesen/selbst), zugewiesen_von, ref — auto-générés depuis les anomalies ; lisibles Chefin/GF, Teamleiter, Admin.
- **event_log** : partitionné par mois, BRIN(am), `idempotenz_key` unique, processed_at (outbox). Lecture : Administrator, GF/Chefin, Teamleiter. **Les lectures de documents médicaux y sont aussi journalisées** (accès via RPC `dokument_oeffnen` qui logge puis retourne l'URL signée — exigence DSGVO Art. 9).
- **dateien** : bucket, pfad, mime, klassifikation, ref, **status neu → in_bearbeitung → bearbeitet → archiviert/geloescht**. **L'archivage ne déplace jamais le fichier** *(résout le risque Storage)* : le path est immuable, le statut vit dans `dateien`, les policies Storage s'appuient sur une jointure `dateien` et non sur le préfixe ; purge pg_cron des geloescht > 30 j.
- **Agrégats par delta** (UPSERT dans les triggers, jamais de refresh complet) : `agg_kosten_baustelle(baustelle_id, tag, lohn, kraftstoff, material, sonstige, erloes)` ; `agg_ma_stunden(mitarbeiter_id, tag, netto_min, bestaetigt)` ; `agg_kraftstoff(tag, baustellen_kosten, besonderheiten_kosten)`. Woche/Monat/Jahr = rollups sur `tag`. **Amendement 17.07 (Wortlaut) — règle de répartition du carburant dans la rentabilité** : le Tank d'une Baustelle est attribué **uniquement à cette Baustelle** (colonne kraftstoff d'agg_kosten_baustelle) ; les Anfragen **sans lien avec un chantier** (Besondere Fahrten) sont **pauschalisiert et redistribuées sur tous les chantiers** au moment du calcul plus/minus (clé de répartition configurable — pro_kopf_tag par défaut — appliquée dans les vues de rentabilité du Statistiker, P7). **Besondere Fahrten : itinéraire frei wählbar** (Startpunkt, Umwege, Endpunkt libres), et une Anfrage peut **combiner** trajet de Schicht et Besonderheit (ex. aller chercher du matériel en route) — la part Besonderheit est alors ventilée en pauschal, la part Schicht reste sur sa Baustelle.
- **geo_cache** (key pk, value jsonb) — reprend `geo:*`/`route:*`.

---

## 3. Permissions & RLS

### 3.1 Les 14 profils — définition tranchée
L'enum `rolle` compte **13 valeurs** : administrator, geschaeftsfuehrung, teamleiter, einsatzplaner, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, materialwirtschaft, ln_manager, mitarbeiter. **La Chefin = un compte de rôle `geschaeftsfuehrung`** (la distinction backend chefin/GF est supprimée ; partout où une spec citait « chefin », lire geschaeftsfuehrung). Le **14ᵉ profil « Mitarbeiter-Sakra » est une variante dérivée** : rôle mitarbeiter + `mitarbeiter.funktionen @> '{SAKRA}'` → active le Bereich Leistungsnachweis et l'appartenance au canal Sakras (capability `ln.eigene`, calculée serveur, exposée dans SessionContext). Cette résolution corrige l'incohérence RLS : les montants Kraftstoff sont überwacht par **geschaeftsfuehrung (donc la Chefin), teamleiter, statistiker, administrator** — conforme aux §15/§18.

### 3.2 Mécanique
1. Custom Access Token Hook copie `profiles.rolle` en claim `user_role` ; **TTL access token 10 minutes** + `aktiv=false` → révocation des refresh tokens : la fenêtre de droits obsolètes après rétrogradation est bornée à 10 min (résout le risque JWT).
2. Helper `authorize(permission)` lisant `role_permissions` ; **toutes les policies l'appellent en sous-select `(select authorize(...))`** pour bénéficier du cache initPlan (résout le risque perf RLS). Test de charge SQL : Wochenboard 200 MA × 7 jours sous EXPLAIN ANALYZE en recette P1.
3. **Droits par colonne du planning** : trigger BEFORE UPDATE comparant `OLD IS DISTINCT FROM NEW` champ par champ à `plan_spalten_rechte`. Standard : Einsatzplaner/-leiter→tout — **c'est l'Einsatzleiter qui planifie le matériel en première mesure dans la mosaïque de l'Einsatz-Tabelle** (amendement du 17.07.2026) ; Materialwirtschaft→**statuts & localisation du matériel planifié** (pas l'ajout/retrait du matériel planifié) ; LN-Manager→ln/re ; Kraftstoff→mit_auto/fahrzeug_id ; Fuhrpark→fahrzeug_id ; matrice éditable Admin/GF/Teamleiter, chaque modif → event_log.
4. `service_role` réservé aux Edge Functions ; GRANT execute par rôle sur chaque RPC.

### 3.3 Matrice de visibilité des données sensibles

| Donnée | Qui voit | Qui écrit |
|---|---|---|
| lohn_saetze, lohn_abrechnungen, colonnes lohn des agrégats | lohn, GF, admin, statistiker (agrégats via vue) | lohn |
| meine_stunden (netto_min, zéro €) | le MA propriétaire | — (vue) |
| ma_dokumente kategorie='medizinisch' | verwaltung, admin, GF — **chaque lecture journalisée** | verwaltung |
| ma_dokumente autres | MA propriétaire + Verwaltung ; Einsatzplaner : vue métadonnées (ablauf_am) | verwaltung |
| zuverlaessigkeit, ma_bewertung_ereignisse, stellungnahmen | einsatzplaner, einsatzleiter, teamleiter, GF, admin | système (triggers) + manuell direction |
| Montants Kraftstoff (vorschlag/freigegeben), saldi | kraftstoff (rw), GF/teamleiter/statistiker/admin (ro) ; le MA voit **ses** montants et **son** saldo | kraftstoff |
| Vorschuss-Anträge | lohn, GF, admin + le demandeur | lohn/GF |
| event_log, Verlauf global | admin, GF, teamleiter | système |
| Konversationen | participants ; **+ policy lecture des conversations archivées liées à un Schicht pour einsatzplaner, einsatzleiter, teamleiter, GF, admin, statistiker, ln_manager** *(résout la contradiction Baustellen-Postfach/onglet Chat)* | participants |

### 3.4 « Statistiques pour tous » — définition exacte *(résout le flou §8/§21)*
Tous les rôles ont `plan.select` + `stats.select`, mais « les statistiques » = **vues SQL dédiées par niveau** : `stats_basis` (heures, effectifs, Schichten, matériel — sans aucun montant) accessible à tous y compris Mitarbeiter (limité à ses propres données) ; `stats_kosten` (Kraftstoff, Material, sonstige — sans Lohn) pour kraftstoff, fuhrpark, materialwirtschaft, ln_manager, verwaltung, einsatz* ; `stats_voll` (Lohn inclus, rentabilité) pour statistiker, lohn, GF, teamleiter, admin. Aucun client ne lit les tables `agg_*` directement.

### 3.5 DSGVO (prérequis P5)
(a) **Note de fiabilité** : donnée personnelle — un export Art. 15 (RPC `dsgvo_export(mitarbeiter_id)` produisant le dossier complet, note et événements inclus) est fourni à la demande ; l'écran de la note affiche les critères et pondérations (transparence §26 BDSG) ; le recalcul reste algorithmique simple (somme pondérée, pas de profilage opaque — à documenter pour l'écueil Art. 22) ; information écrite des Mitarbeiter et consultation Mitbestimmung avant activation (action le propriétaire, hors code). (b) **Medizinische Unterlagen** : lecture auditée (§2.9), rétention configurée par dokument_typ (purge cron après austritt + délai légal). (c) Clone de staging pseudonymisé obligatoire.

---

## 4. Architecture frontend

### 4.1 Structure & stack
Structure `src/` en modules par domaine (planung, kraftstoff, fuhrpark, ln, lohn, material, verwaltung, statistik, baustellen, mitarbeiter, chat, notifications, todo, verlauf, admin), chacun avec `index.jsx` (routes), `components/`, `hooks/`, `api.js` ; `components/ui/` (design system sans import métier) ; `lib/` pur et testable (dates, lohn, zuschlaege, geo, excel — extraits d'App.jsx l.77–680) ; `data/` (supabase, queryClient, repositories) ; `legacy/` (App.jsx intact pendant la migration).

**React Router v7 (librairie)** : deep-links des push, bouton retour Android, code-splitting `lazy()`, guards par rôle. **TanStack Query** + broadcast ciblé → `invalidateQueries` **debouncé 500 ms par topic** ; optimistic updates (Bestätigung instantanée, rollback si échec) ; `persistQueryClient` → IndexedDB. Trois contexts : Session (user + rôle + capabilities serveur, dont `ln.eigene` Sakra), Ui (langue/thème/densité, persistés dans `profiles.einstellungen`), Notification. Dépendances ajoutées : `react-router`, `@tanstack/react-query` (+ persister), `@tanstack/react-virtual`, `dexie`, `vite-plugin-pwa`. Rien d'autre.

**Strangler fig en 5 paliers** : 0) extraction `lib/` + tests unitaires lohn ; 1) Router monté, App.jsx = catch-all `legacy/` ; 2) repositories double-écriture tables + KV ; 3) modules extraits un à un (ordre = phasage §7) ; 4) suppression de legacy/ quand le catch-all est vide.

### 4.2 Design system
- **Tokens CSS + CSS Modules** (pas de Tailwind, pas de CSS-in-JS runtime) : `--gold:#B0893C`, `--navy:#0C1826`, `--paper:#FAF8F4`, statuts `--ok:#3E7A4C / --warn:#B06A22 / --danger:#A2332F` avec variantes `-soft`/`-on` ; jamais de couleur en dur. Inter, `tabular-nums` obligatoire sur tout chiffre ; échelle 4 px ; rayons 10/14/18/999 ; transitions 130/200 ms ; thème sombre `[data-theme]` ; `prefers-reduced-motion` respecté.
- **Composants** : `DataTable` (colonnes typées, virtualisation > 60 lignes, export premium intégré, mode carte < 720 px), `PeriodSwitch` (Tag/Woche/Monat/Jahr, pilote `usePeriod()`), `KpiCard`, `StatusBadge` tri-état, `Timeline`, `Modal`/`Drawer`, `Stepper` (brouillon IndexedDB), `NotificationBell` (actions inline), `ChatPanel`, `FileDrop`, `EmptyState`, `Toast`, `Avatar`, `SearchInput`, `Sec`.
- **Appels (§16, décision v1 = liens `tel:`)** *(corrige le manque)* : composant `<ContactActions tel mail wa>` normalisé — présent dans ChatPanel (en-tête de conversation), fiche équipe du Schicht côté MA, Drawer Mitarbeiter du Wochenboard, ligne Ansprechpartner. WebRTC réévalué post-v2.
- **Mobile-first Mitarbeiter** : cibles ≥ 44 px, safe-areas, bottom-tabs, gros boutons pleine largeur.

### 4.3 Navigation des 14 profils
Socle commun : Dashboard du rôle, Planung (lecture), Statistiken (vue de son niveau §3.4), Chat, Cloche, Mein Konto ; profils Dispo : + Todo + **Eingang (réception classée des fichiers)**. Ce dernier écran *(corrige le manque §25)* est un module partagé `dateien` : chaque profil Dispo voit les fichiers de **son** domaine (klassifikation), avec statut neu/in_bearbeitung/bearbeitet et actions archiver/löschen — LN-Management en a la version étendue (« Speicher »).

Menus spécifiques : **Administrator** tout + Rechte-Matrix, Konten, Stammdaten, Verlauf global, Config. **Geschäftsführung (Chefin)** Zahlen-Cockpit, rentabilité, Todo-Überwachung, digest, Verlauf global, montants Kraftstoff. **Teamleiter** Team-Planung, assignation de tâches, escalades (LN 2×, Bestätigungen en retard), canal Sakras, Verlauf global. **Einsatzplaner** Wochenboard (écriture), « Wer hat nicht bestätigt » + relance groupée, retour WhatsApp, charge MA/ArbZG, notation, alertes docs J-30/J-7. **Einsatzleiter** validation retours WhatsApp, **planification du matériel dans la mosaïque** (Baustellenkasten Material), planungs_faelle, rappels Stellungnahme. **Statistiker** file Kosten-Zuordnung (Vorschläge), rentabilité par Baustelle, **Kostenmodell = CRUD `kosten_positionen`** (catégories + libres, règle de ventilation), Kraftstoff/Tag. **Kraftstoff** file Anfragen (vorschlag vs freigegeben, bearbeitung_notiz), transactions & Belege manquants, saldi MA + Freischaltung Aufrechnung, Bericht Tag/Woche/Monat, volets Baustellen vs Besonderheiten, **prévision hebdo**, chat-transaction. **Amendements 17.07 (Wortlaut)** : (a) l'**Auswertung/Wochentabelle Kraftstoff est dynamique** — chaque Anfrage genehmigt (avec ses Umwege, Startpunkt et Endpunkt) modifie les chiffres du tableau correspondant : volet Schichten OU volet Besondere Fahrten ; le Verlauf/Bericht reflète ces données dynamiques, y compris Start-/Endpunkte réels ; (b) **récapitulatif de tous les Mitarbeiter mit Auto** filtrable Tag/Woche/Monat ; (c) sa vue « **Plan der Woche (lesen)** » ne montre **que** le récapitulatif des Mitarbeiter mit Auto — pas tout le planning. **Fuhrpark** cockpit véhicules, Zuordnung Auto↔MA, TÜV, Ereignisse. **Verwaltung** dossiers MA (y c. medizinisch), Schulungen, Urlaub-Verwaltung, Kfz-Kosten. **Lohn** Lohn-Monat auto paramétrable, exports DATEV/PDF, Stundenlöhne, Zuschlag-Config, **Vorschuss-Anträge**. **Materialwirtschaft** **accès au Wochenplanung (lecture)** — c'est son point de départ : son travail ne commence que quand l'Einsatzleiter/Einsatzplaner y a planifié du matériel (Wortlaut 17.07) ; vue du planning avec le **matériel planifié mis en évidence** + **notification « Material geplant »** à chaque nouvelle planification de matériel ; Bestand, Radar, Verlauf, **statuts/localisation du matériel planifié** (colonne Material) ; carte Kosten besonders Kraftstoff/Tag (N1). **LN-Management** file « ohne LN/RE », Prüfung, RE-Vorschläge, Re-Zuordnung, Tankbelege, canal Sakras, Speicher. **Mitarbeiter** bottom-tabs Heute · Plan · Anfragen · Chat · Profil ; l'onglet Plan porte **« Ganze Woche bestätigen »** (RPC `woche_bestaetigen`) au-dessus des cartes Schicht individuelles Bestätigen/Ablehnen ; Anfragen = Kraftstoff, Urlaub/Krank (avec upload), **Tausch, Vorschuss**, Besonderheiten. **Mitarbeiter-Sakra** + Bereich Leistungsnachweis (demandes auto par Schicht, upload, statuts, motifs de rejet, canal Sakras).

### 4.4 Écrans clés
Les wireframes de la spec frontend restent valides (Wochenboard, Stepper Kraftstoff 5 étapes, file ohne LN/RE, cockpit Fuhrpark, Baustellen-Postfach, dashboard Heute, centre de notifications) avec ces amendements :
- **Dashboard Heute** : bouton « Ganze Woche bestätigen » quand ≥ 2 Schichten en attente ; check-in « Je suis sur place » → INSERT `checkins`.
- **Stepper Kraftstoff hors-ligne** *(résout le risque offline)* : sans réseau, l'étape ⑤ affiche « Estimation calculée à la réception » — l'Anfrage part en outbox **sans** km/montant ; le calcul est de toute façon **autoritaire côté serveur** à la réception (Edge Function + geo_cache). En ligne, l'estimation s'affiche à titre indicatif.
- **Onglet Kosten du Baustellen-Postfach** *(complète l'analyse déficit §20)* : décomposition du plus/minus par poste (Lohn/Kraftstoff/Material/sonstige vs Erlös), comparaison aux **médianes des chantiers du même kunde/typ**, et liste des « leviers » chiffrés (poste le plus au-dessus de la médiane, Schichten sans RE, Besonderheiten imputées).

### 4.5 PWA
`vite-plugin-pwa` (Workbox injectManifest), precache du shell versionné. **Les handlers `push`/`notificationclick` (deep-link) sont livrés dès P2** *(résout la contradiction de phasage push)* ; le hors-ligne complet (persist, outbox Dexie avec Background Sync + fallback `online` listener, statut « En attente d'envoi ») arrive en P8. iOS : pas de Background Sync → flush de l'outbox à l'ouverture + listener ; push après installation seulement (écran explicatif) ; **session de test iOS réelle planifiée en P2 puis P8**. Install prompt : carte dans le Profil + suggestion après 2ᵉ visite.

---

## 5. Notifications & automatisations

**Cloche unifiée** (in-app) : sections « Zu erledigen » (actions inline triées par deadline) et « Infos » ; accusé `bestaetigt_am` obligatoire si prioritaet='kritisch'. **Amendement 17.07.2026 (Wortlaut) — notifications dynamiques** : chaque notification cliquée propose des **Handlungen contextuelles selon son typ**, pas seulement une navigation : Zuweisung proposée → Bestätigen / Ablehnen inline ; « MA hat nicht bestätigt » (Dispo) → Erneut erinnern / **Nachricht an den Betroffenen schreiben** ; LN abgelehnt (Sakra) → Korrigieren & neu hochladen ; Beleg fehlt → Beleg hochladen (MA) / Erinnern (gestionnaire) ; Dokument läuft ab → Dokument öffnen / Verwaltung benachrichtigen ; Schicht geändert → Neu bestätigen ; + sur toute notification : **« Erinnerung »** (rappel/snooze : repousse la notification à plus tard). **Chaque notification ouvre directement la partie de l'app où se traite le Fall** (deep-link vers l'écran de Bearbeitung, pas une simple page d'accueil) **et propose une action à faire**. Le mapping typ→actions vit dans le module notifications (registre extensible par domaine). **Routage strict par profil (Wortlaut 17.07)** : une notification qui concerne exclusivement un domaine (Tankbelege→kraftstoff, LN→ln_manager, Lohn→lohn, …) n'est délivrée **qu'au(x) profil(s) concerné(s)** — jamais en diffusion générale à tous les Dispo. `benachrichtige_rolle()` cible le rôle exact ; l'adapter KV (Hinweise legacy) doit filtrer par domaine du profil connecté ; test DB : un rôle non concerné ne voit pas la notification d'un autre domaine. **Push VAPID** dès P2 via Edge Function `push-dispatch`, payload avec URL profonde, purge endpoints 410, Badging API.

Chaînes d'événements notifiables (triggers synchrones → notifications + erinnerungen ; fan-out push asynchrone) :

| Événement | Destinataires | Suite |
|---|---|---|
| Zuweisung créée / Schicht modifié (version++) | MA (bestätigen/ablehnen, deadline 24 h config) | erinnerung stufe 1→2 (Einsatzplaner, vue « qui n'a pas répondu » + relance groupée)→3 (Teamleiter) |
| **Chaque changement de statut MA (bestätigt/abgelehnt/pendeln)** | **Einsatzleiter** *(corrige le manque §19)* + Einsatzplaner | — |
| Schicht storniert / ausfall_(un)bezahlt | MA concernés : « Baustelle storniert » | heures selon règle §2.7 |
| **presence genehmigt chevauchant une Zuweisung verte** | trigger : zuweisung → **pendeln** + notification Einsatzplaner/-leiter + création planungs_fall *(corrige le manque « Urlaub après Bestätigung »)* | décision manuelle |
| Anfrage Kraftstoff acceptée | MA (montant freigegeben) ; transaction + chat + agrégats | erinnerung tankbeleg (délai config, **rappels sans blocage**) |
| Tankbeleg < montant | MA (différence portée au saldo) | aufrechnung si freigeschaltet |
| LN angefordert / abgelehnt (avec note) / 2ᵉ rejet | Sakra / Sakra sommé / **Teamleiter (escalade)** | erinnerung ln_korrektur |
| Doc J-30/J-7, TÜV J-60/J-30, doc expiré | Verwaltung + Einsatzplaner ; expiré → planbar=false | todo auto |
| Retour WhatsApp saisi | Einsatzleiter (file de validation) | appliqué après validation, horodatage fait foi |
| Anschlag publié | zielgruppe | accusés anschlag_lesungen |

**pg_cron** (+ pg_net → Edge Functions) : toutes les 5 min scan `erinnerungen` ; 05:30 Europe/Berlin docs/TÜV/todos auto ; 06:00 **digest matinal Chefin/GF** (résumé composé par Edge Function : Bestätigungen manquantes, Belege fehlend, chantiers déficitaires, todos en retard) ; lundi 05:00 **prévision carburant** → `kraftstoff_prognosen` ; nightly purge fichiers, rollups Monat/Jahr, partitions event_log, **job de réconciliation KV↔tables** (pendant la migration).

---

## 6. Migration des données existantes

**Principe : bascule par domaine, jamais big-bang.** Par domaine : double-écriture courte (1–2 semaines, repositories écrivant tables **et** clé KV), les **tables sont la vérité**, job de réconciliation nocturne, puis coupure de la clé. Après coupure d'un domaine, sa clé KV devient lecture seule ; `app_state` complet est conservé en lecture seule **3 mois** après la dernière bascule, puis exporté en JSON archivé et supprimé.

**Scripts Node** (service_role, jamais côté client), idempotents (`source_key` + hash, `ON CONFLICT DO UPDATE`), rejouables en cron pendant le recouvrement. **Ordre et mapping complet** *(inventaire corrigé — plus aucune clé orpheline)* :

1. profiles/rôles : enrichissement (mapping auto drole→rolle, revue manuelle le propriétaire) + `role_permissions` + `plan_spalten_rechte`. `state:dispoprofiles` → profiles/app_config.
2. `app:stammdaten` → mitarbeiter (funktionen, dont SAKRA), lohn_saetze, app_config. `app:ui` → `profiles.einstellungen` (per-user).
3. `plan:index` + `plan:week:*` (unpackWeek porté en Node) → baustellen, ansprechpartner, schichten, **zuweisungen**, material_bewegungen, flags LN/RE. Zuweisungen migrées = bestaetigt, bestaetigte_version=1. Round-trip tests obligatoires (packWeek positional fragile).
4. `state:conf`, `state:wa`, `state:msgs` → zuweisungen/notifications/konversationen. `state:antraege` → **presence (avec datei_id) + sonstige_antraege (Tausch, Vorschuss)**. `state:verf`, `state:anwesen` → presence. **`state:hinweise` → notifications archivées (typ hinweis)**.
5. `state:fuelwk`, `state:finanzen` → kraftstoff_*, fahrzeug_kosten ; `geo:*`/`route:*` → geo_cache.
6. `state:ln`, `state:rechnreg` → leistungsnachweise, rechnungen(+zuordnungen).
7. `state:qualis` → ma_dokumente/schulungen ; **`state:psaq` → ma_dokumente (psa_quittung) + kosten_positionen (psa_kleidung)**.
8. `state:lohn`, `state:lohnabschluss`, `state:abschluss`, `state:ist` → lohn_abrechnungen, arbeitszeiten.
9. `chat:*`, `state:dispomsgs` → konversationen/nachrichten ; **`state:brett`+`brettack` → anschlaege + anschlag_lesungen** ; **`state:showroom` → dateien (klassifikation foto) + bucket dédié**.
10. `file:*`/`foto:*` → Storage (data-URL décodées en binaire, batch 100/run, reprise sur erreur, vérification taille/hash) + lignes dateien.

**Validation** : après chaque run, rapport compteurs KV vs tables (semaines, zuweisungen, fichiers, sommes heures et € Kraftstoff) — **aucune coupure sans rapport à zéro écart validé par le propriétaire**. Données douteuses : politique « migrer + marquer » (`migration_status='review'` → todos Teamleiter/Verwaltung) ; Mitarbeiter inconnus = fiches minimales `quelle='migration'` + **écran de fusion de doublons** (fusion des historiques heures/notes — indispensable au Lohn, voir §8.9).

**Environnements & rollback** : staging = second projet Supabase + un second Worker Cloudflare, `VITE_SUPABASE_URL/KEY` cuites par build (suppression du fallback en dur de supabase.js) ; clone pseudonymisé (DSGVO) ; migrations SQL versionnées (supabase CLI), jamais de DDL manuel en prod ; recette de chaque phase sur staging avec scripts rejoués avant prod (fenêtre week-end). Rollback pendant la double-écriture = redéployer le build précédent (le KV est resté à jour) ; après coupure = PITR (plan Pro) + exports JSON horodatés. Feature-flag par domaine `read_from='tables'|'kv'` dans app_config pour basculer sans redéploiement. **Le mode démo est le jeu de recette permanent** : chaque domaine passe par un repository mockable (Supabase vs in-memory seedé par `demoData()`), tests E2E Playwright en CI à chaque phase.

---

## 7. Phasage de livraison

Chaque phase laisse la prod utilisable et se recette sur staging. **Total : 17–21 semaines de charge nominale ; en réalité, développeur unique + double-écriture + réconciliation + portage démo + i18n ⇒ objectif de pilotage : 5–6 mois** *(l'estimation « 14–18 semaines » des specs précédentes est corrigée)*.

**P0 — Socle & staging (1 sem.)** Staging + seed démo SQL, CI branch-deploys, palier 0 du strangler fig (extraction `lib/` + tests lohn) et palier 1 (Router + legacy catch-all) — **pas de découpage complet d'App.jsx** (contradiction levée : le démontage s'étale sur P1–P8). Recette : prod inchangée ; staging identique avec données pseudonymisées.

**P1 — Socle données (2–3 sem.)** Tables personnes/baustellen/schichten/zuweisungen/material + checkins, RLS + `authorize()` (pattern initPlan) + plan_spalten_rechte, event_log partitionné, broadcast privé `plan:{jahr}-{kw}` avec debounce client, double-écriture planning (persistWeek KV+tables), **suite pgTAP** sur les triggers critiques (version++, règle verte, agrégats). Recette : round-trip Excel identique ancien/nouveau ; Wochenboard < 2 s à 200 MA simulés **y compris le plan SQL** ; démo intacte.

**P2 — Notifications, Bestätigung, push (2 sem.)** Cloche unifiée, tri-état versionné (modif ⇒ coche saute), **RPC `woche_bestaetigen`**, deadlines/relances escaladantes, notification Einsatzleiter à chaque changement de statut, retour WhatsApp validé, **web-push VAPID + handlers sw.js push/notificationclick + deep-links** (avancé depuis P8 — le « premier gain visible » repose dessus), test iOS installé. Migre conf/wa/msgs/hinweise. Passage plan Supabase Pro. Recette : proposer un Schicht ⇒ push < 5 s app fermée ; « ganze Woche » confirme tout en un tap ; heures non comptées tant que rouge.

**P3 — Kraftstoff + Fuhrpark minimal (2–3 sem.)** Anfragen dynamiques (Schicht/Besonderheit, Auto/Bus programmable, calcul serveur + geo_cache, flux offline dégradé), vorschlag vs freigegeben, bearbeitung_notiz, saldo MA + Freischaltung, file Belege avec rappels sans blocage, **OCR des Tankbelege en Vorschlag validé par le gestionnaire** (§2.3 — tesseract.js, jamais auto-appliqué), chat-transaction, fichiers en Storage (migration `file:*` complète — allège les backups), fahrzeuge embryonnaire, **décision budget géocodage** (seuil fournisseur payant). Migre fuelwk/geo/route. Recette : cycle complet Anfrage→Beleg→clôture ; volets Baustellen vs Besonderheiten justes au centime ; OCR proposé mais montant final toujours celui validé par le gestionnaire.

**P4 — LN/RE (2 sem.)** Cycle LN complet (déclencheur auto à la planification Sakra, rejet motivé standardisé, escalade 2 rejets), file « ohne LN/RE », Re-Zuordnung, Ansprechpartner, RE semi-auto depuis rechnreg (base kasten-redesign), canal Sakras. Migre ln/rechnreg. Recette : chaque Baustelle de la semaine test finit LN+RE cochés.

**P5 — Fuhrpark/Verwaltung/Teamleiter/Matériel (3–4 sem.)** **Gate DSGVO en entrée de phase** (§3.5 : export Art. 15, audit lecture medizinisch, rétention, information MA/Mitbestimmung). Dossier véhicule (TÜV, Ereignisse), registre documentaire avec blocage planbar (J-30/J-7), Urlaub par Verwaltung, presence avec upload, **Tausch/Vorschuss**, todos assignables, notation + check-in actifs, écran fusion doublons. **Corrections audit de traçabilité 17.07 (T1-T3, N1-N2)** : (T1) **module Matériel complet** — Bestand & Radar refondus, Verlauf Tag/Woche/Monat (la saisie mosaïque de l'Einsatzleiter est livrée dès P3) ; (T2) cockpit Fuhrpark + vue **« Fahrten je Fahrzeug »** (jour/semaine/mois — itinéraires reconstitués depuis l'Einsatzplanung et les trajets Kraftstoff genehmigt) ; (T3) **vue calendrier** du module todo + statut « Organisation vorgeschlagen » avec **notification retour au demandeur** qui suit l'avancée de SA demande ; (N1) carte « Kosten besonders (Kraftstoff) je Tag » en lecture au tableau de bord **Materialwirtschaft** ; (N2, confirmé par le propriétaire le 17.07) la **Verwaltung gère/saisit** les kosten_positionen standard (formation, PSA & Kleidung, Verpflegung par chantier, leasing autos — liste véhicules fournie par le Fuhrpark) ; **les chiffres remontent chez le Statistiker, qui peut également erfassen d'autres Kosten lui-même — il doit rester flexible** (consolidation, Zuordnung, saisies manuelles et catégories libres, P7). Migre qualis/psaq/antraege/verf/anwesen. Recette : doc expiré ⇒ MA non planifiable + notifs ; AU uploadée visible Verwaltung ; Radar matériel juste.

**P6 — Chat v2 + Baustellen-Postfach + annonces (2 sem.)** Chat par Schicht à cycle de vie auto (avec **message groupé du MA à son Schicht du jour**), **messages privés MA→collègue du même Schicht** (typ direkt, action « Nachricht » sur la fiche équipe — amendement 17.07), canal Sakras finalisé, `anschlaege` (Schwarzes Brett), showroom → Storage, liens tel: partout, Baustellen-Postfach (policy lecture archives §3.3), écran Eingang classé pour tous les profils Dispo. Migre chat:*/brett/showroom/dispomsgs.

**P7 — Statistiker + Lohn + exports (2–3 sem.)** File Kosten-Zuordnung (Vorschläge), **kosten_positionen** (consolidation, Zuordnung aux chantiers et catégories libres — la saisie des catégories standard revient à la Verwaltung dès P5, correction N2), rentabilité avec analyse de déficit (décomposition, médianes, leviers), Lohn auto paramétrable (règle Ausfall bezahlt incluse), exports DATEV+PDF au gabarit premium — **correction N3 : l'export du Verlauf Mitarbeiter couvre Tag/Woche/Monat (PeriodSwitch, PDF premium) ; le DATEV officiel reste mensuel (norme Steuerberater)**, vues stats par niveau. Migre lohn/finanzen/abschluss/lohnabschluss/ist. Recette : mois de paie recalculé = ancien calcul à l'euro près (+ cas Ausfall documentés).

**P8 — PWA offline + prévisions + clôture (2 sem.)** persistQueryClient + outbox Dexie (Background Sync + fallback, re-test iOS), bandeau hors-ligne, install prompt, digest matinal, `kraftstoff_prognosen` + écran, note de fiabilité affinée. **Décommission** : rapport final zéro écart → app_state lecture seule 3 mois → export JSON → suppression ; suppression de `legacy/`.

Dépendances : P1 précède tout ; P2 avant P3/P4 (la Bestätigung conditionne heures et Kraftstoff) ; P5 exige P2 (notifications) et la gate DSGVO ; P7 exige P3–P5 (toutes les sources de coûts).

---

## 8. Risques & parades

1. **DSGVO / droit du travail** (note cachée au MA, données Art. 9, scoring) → §3.5 : export Art. 15, critères transparents, lecture medizinisch auditée, rétention, information/Mitbestimmung — gate bloquante avant P5.
2. **Tempête de re-fetch realtime** (broadcast → invalidate chez ≤ 200 abonnés) → debounce 500 ms par topic, un re-fetch par rafale, abonnement à la seule semaine affichée (≤ 5 channels par MA), plan Pro dès P2, test de charge « lundi matin » simulé en recette P2.
3. **Complexité des triggers synchrones** (version++, saldo, agrégats, conversations en cascade ; contention sur lignes chaudes d'agrégats) → suite **pgTAP** dès P1 (chaque invariant = un test), triggers courts O(1), UPSERT par delta, verrous ligne courts ; tout ce qui n'est pas invariant part en asynchrone.
4. **Effort sous-estimé** → pilotage sur **5–6 mois** assumé ; jalons de valeur (P2 = douleur n°1) protégés ; toute demande hors plan passe en post-v2.
5. **Perte de données en migration** → idempotence, double-écriture par domaine, tables = vérité + réconciliation nocturne, rapports d'écarts bloquants, KV 3 mois, exports JSON, PITR.
6. **Offline incohérent avec le métier** → calcul Kraftstoff autoritaire côté serveur, envoi sans estimation hors-ligne ; iOS sans Background Sync → flush à l'ouverture ; tests iOS réels P2 et P8.
7. **i18n 6 langues** → fichiers de traduction par module chargés avec le module ; chaque phase livre **DE complet + les langues de l'équipe terrain concernée** ; glossaire métier unique ; budget de traduction inscrit à chaque recette de phase.
8. **Performance RLS** → `(select authorize(...))` initPlan, index sur role_permissions, EXPLAIN ANALYZE en recette P1, trigger colonne-par-colonne limité aux tables du planning.
9. **Doublons de Mitarbeiter à la migration** (rapprochement par nom depuis le packWeek positional) → fiches `quelle='migration'` + **écran de fusion** (P5) fusionnant heures/notes/documents — sinon Lohn et note faussés.
10. **Nominatim/OSRM** (1 req/s, adresses variables des Anfragen non couvertes par le cache) → géocodage serveur centralisé + geo_cache, Baustellen géocodées une fois à la saisie, fallback simplifyAddr ; **décision budget fournisseur payant prise en P3** (pas différée).
11. **Storage** → paths immuables, statut/archivage dans `dateien` (jamais de déplacement de préfixe), policies par jointure dateien, purge cron — plus de risque d'orphelins ou d'exposition au déplacement.
12. **Fuite de données salariales via « stats pour tous »** → vues `stats_basis/kosten/voll` par niveau (§3.4), aucun accès client direct aux `agg_*`, test automatisé « le rôle mitarbeiter ne peut sélectionner aucune colonne € » dans la suite pgTAP.
13. **Fenêtre de droits après rétrogradation** → TTL access token 10 min + révocation des refresh tokens sur changement de rôle ou aktiv=false.
14. **Régression du mode démo** → repository pattern mockable par domaine, démo complète Lun→Ven = critère de recette transverse de chaque phase, E2E Playwright en CI.

---

*Fin du plan directeur. Toute évolution passe par un amendement de ce document avant implémentation.*