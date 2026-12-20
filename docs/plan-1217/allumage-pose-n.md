# Allumage des clés candidates de la pose n — document (C, 18.12.2026)

Ordre COORD (« LOT SUIVANT : allumage-pose-n.md »). La pose n n'existe pas encore : chaque clé est lue sur **la branche qui
l'apporte**, par `git show <sha>:docs/schalter/<fiche>.md` (aucun checkout). Ce document **n'allume rien** : c'est la
coordination qui allume. Même forme que `allumage-pose-m.md`. Le script `scripts/allumage-1218/allumer.mjs` le lit
(`node scripts/allumage-1218/allumer.mjs docs/plan-1217/allumage-pose-n.md <clé>`).

Notation : `:T_AN` = l'heure UTC de l'allumage de la clé, ex. `'2026-12-19 08:00:00+00'`. Toutes les clés ci-dessous sont
**AUS tant qu'elles sont absentes** de `public.app_config` (`key = 'read_from'`).

**Les clés retenues sont CLIENT SEULEMENT, sauf 11.7 et 14.12 à 14.15** (migration, voir leur section) : pour les autres, aucune migration, aucune fonction SQL ne les lit, aucune écriture en base.
Le contrôle SQL d'une clé est donc toujours le même : la clé et ses prérequis valent ce qu'il faut (bloc 0), et rien d'autre ne
change au serveur. L'effet se constate à l'écran.

## Sources lues (sha donnés par COORD)

| Clé(s) | Fiche | Commit lu | Dans la pose m ? |
|-----|-------|-----------|------------------|
| `concept:v2_lage_umfang_1218` | `concept-v2-lage-umfang-1218.md` | QUELLEN 1b718d10dc | non |
| `concept:v2_ressource_rueckkehr_1219` | `concept-v2-ressource-rueckkehr-1219.md` | c2 cc7122dbab | non |
| `concept:v2_population_1219`, `concept:v2_pilot_profil_1219` | `concept-v2-population-1219.md`, `concept-v2-pilot-profil-1219.md` | c2 5dc7987ade | non |
| `concept:v2_liste_karte_1219` | `concept-v2-liste-karte-1219.md` | c2 c1932b05d8 | non |
| `concept:v2_stammqualitaet_1219`, `concept:v2_maxalter_1219` | `concept-v2-stammqualitaet-1219.md`, `concept-v2-maxalter-1219.md` | c2 0b08af51ce (`reprise/c2-montages-1219`) | non |
| `concept:v2_audit_18_20_1219` | `concept-v2-audit-18-20-1219.md` | c2 54ec806598 | non — **exclue (§ E)** |
| `concept:v2_pilot_1218` | `concept-v2-pilot-1218.md` | B 2731ac02db (ligne Profil en allemand) | **oui** (clé déjà dans la pose m) |
| `concept:v2_vertraege_echt_1218` | `concept-v2-vertraege-echt-1218.md` | V2 G5 cdd5c01c9b | non |
| DOSSIER G1–G6 | — | e7277e3c01 (`reprise/audit-19-g-1218`) | voir § E : **aucune clé neuve** |
| `concept:v2_warum_1218` (comportement étendu, **pas de clé neuve**) | `concept-v2-warum-1218.md` (sections « Lot C · E » et « Lot C · F ») | MZ 6f1e79cb0b (E) et 48b34b50f5 (F), `reprise/v2-mz-lotc-1218` | la clé oui (pose l) ; E/F non |

## Ordre conseillé (vue d'ensemble)

| # | Clé | Côté | Prérequis (doivent être `an`) |
|---|-----|------|-------------------------------|
| 1 | `concept:v2_lage_umfang_1218` | client | `concept:v2_ecran_lage_1217`, `concept:v2_ecran_lage_voll_1218` |
| 2 | `concept:v2_liste_karte_1219` | client | `concept:v2_ecran_lage_1217`, `concept:v2_ecran_lage_voll_1218` |
| 3 | `concept:v2_stammqualitaet_1219` | client | `concept:v2_ecran_lage_1217` (montée sous le haut de la Lage, `V2LageKopf.jsx`) ; signal : `concept:signale_v2_1216` |
| 4 | `concept:v2_vertraege_echt_1218` | client | `fix:v2_geld_sicht_1218` (déjà allumée, pose m) ; effet seulement dans les données des écrans Lage et Vergleich |
| 5 | `concept:v2_maxalter_1219` | client | `concept:v2_quellen_zeit_1218` et `concept:v2_echte_daten_1217` ; **accord des propriétaires des sources** |
| 6 | `concept:v2_ressource_rueckkehr_1219` | client | — (aucun écran ne l'importe encore : sans effet visible) |
| 7 | `concept:v2_pilot_1218` | client | — (aucun écran ne l'importe : sans effet visible) |
| 8 | `concept:v2_pilot_profil_1219` | client | `concept:v2_pilot_1219` (l'écran « Pilot » qui porte la carte) ; **décision de la GF** (phase « Pilot auf Lesen ») |
| 9 | `concept:v2_population_1219` | client | 8 ; **décision de la GF** (même phase) |
| 10 | `concept:v2_warum_1218` (MZ E/F) | client | `concept:v2_ecran_lage_1217`, `concept:v2_ecran_wochenplan_1217`, `concept:v2_ecran_dossier_1217`, `concept:v2_ecran_mz_1217` ; **aucune clé neuve** : E/F arrivent avec la pose si la clé est déjà « an » |
| 11.1 | `concept:v2_krise_finition_1218` | client | `fix:v2_geld_sicht_1218` (déjà allumée, pose m) ; **avant** tout écran qui montre des € d'exemple (11.5, 11.6, et `concept:v2_krise_voll_1218` de la pose l reste B.8 b) |
| 11.2 | `concept:v2_ecran_steuerung_1218` | client | 11.1 |
| 11.3 | `concept:v2_ecran_szenarien_1218` | client | 11.1 ; l'hôte : `concept:v2_ecran_modi_1218` (11.4) |
| 11.4 | `concept:v2_ecran_modi_1218` | client | 11.1 |
| 11.5 | `concept:v2_zwilling_suite_1218` | client | au moins une clé D-2 (11.2 à 11.4) ; 11.1 ; Ergebniskontrolle : aussi `concept:v2_ergebnis_1218` (pose l reste B.13) ; les deux questions Krise : aussi `concept:v2_krise_voll_1218` (B.8 b) |
| 11.6 | `concept:v2_audit_zwilling_1218` | client | 11.3 et 11.4 ; 11.1 |
| 11.7 | `concept:v2_zwilling_echt_1218` | **client + serveur** (migration `20261218510000_v2_buero_offen.sql`) | 11.3 et 11.4 ; migration posée ; Strategie 30/90 : `concept:v2_echte_daten_1217` (B.1, **décision**) · **EN ATTENTE** (décision) |
| 12 | `perf:start_schlank_1218` | client | aucun pour s'allumer ; son volet Kraftstoff ne joue que si `perf:start_nach_laden` est **AUS** (en prod : « an » d'après `einstellung/ist-prod.json`) |
| 13.1 | `concept:v2_audit_04_05_1219` | client | au moins un écran V2 allumé (Lage, Wochenplan, Dossier, Vergleich, Krise, Stadt) ; sinon sans effet visible |
| 13.2 | `concept:v2_ressourcen_1219` | client | `concept:v2_ecran_krise_1217` (pose l reste B.8 a), sur la copie |
| 13.3 | `concept:v2_audit_10_4_1219` | client | `concept:v2_ecran_mz_1217` (pose l reste B.9) |
| 13.3a | `concept:v2_chiffres_1219` | client | — (moteurs) ; avant 13.3b et 13.4 |
| 13.3b | `concept:v2_ecran_tafel_1219` | client | 13.3a et `concept:v2_ecran_lage_1217` |
| 13.4 | `concept:v2_wahrheit06_1219` | client | `concept:v2_ecran_tafel_1219` (13.3b) **et** `concept:v2_chiffres_1219` (13.3a) : sans elles, sans effet visible |
| 13.5 | `concept:v2_versprechen_1219` | client | — · moteur sans écran : **aucun effet visible** |
| 13.6 | `concept:v2_bildschirme_1219` | client | — · moteur sans écran : **aucun effet visible** |
| 13.7 | `concept:v2_antwort_1219` | client | — · moteur sans écran : **aucun effet visible** |
| 13.8 | `concept:v2_ziel_rahmen_1219` | client | — · moteur sans écran : **aucun effet visible** |
| 13.9 | `concept:v2_audit11_1219` | client | — · moteur sans écran : **aucun effet visible** |
| 13.10 | `concept:v2_arbeit_1219` | client | — · moteur sans écran : **aucun effet visible** |
| 13.11 | `concept:v2_audit_terrain_1218` | client | — · **Ne PAS allumer** : sa fiche ne recommande pas l'allumage |
| 14.1 | `concept:v2_zeit_genau_1219` | client | — (moteur) |
| 14.2 | `concept:v2_ecran_zeit_1219` | client | 14.1 et `concept:v2_ecran_wochenplan_1217` |
| 14.3 | `concept:v2_zeit_audit13_1219` | client | — · moteur sans écran : **aucun effet visible** |
| 14.4 | `concept:v2_messen_1219` | client | — (moteur) |
| 14.5 | `concept:v2_niveau4_1219` | client | — (moteur) |
| 14.6 | `concept:v2_ecran_nutzen_1219` | client | 14.4, 14.5 et `concept:v2_pilot_1219` |
| 14.7 | `concept:v2_vergleich_1219` | client | — ; effet seulement avec § 8 |
| 14.8 | `concept:v2_audit_14_15_1219` | client | — · moteur sans écran : **aucun effet visible** |
| 14.9 | `concept:v2_signal_zyklus_1219` | client | `concept:v2_signal_zustaende_1218` ; BESOIN COMPTE 1 non posé : **aucun effet visible** |
| 14.10 | `concept:v2_events_factures_1219` | client | — · sans importeur : **aucun effet visible** |
| 14.11 | `concept:v2_signal_eintraege_1219` | client | — |
| 14.12 | `v2audit:g7_vorpruefung_1218` | **client + serveur** (migration `20261218540200`) | `concept:v2_dossier_1218` ; migration posée |
| 14.13 | `v2audit:k1_zweiter_1218` | **client + serveur** (migration `20261218550000`) | `concept:v2_dossier_1218` ; migration posée |
| 14.14 | `fix:v2_dossier_zwei_tabs_1218` | **client + serveur** (migration `20261218590000`) | `concept:v2_dossier_1218` ; migration posée |
| 14.15 | `zwilling:chat_ereignis_1219` | **client + serveur** (migration `20261219503600`) | migration posée ; clé ajoutée à ETAT-CIBLE.json (manque dans la pose n ; confié au compte 2) |
| 15.1 | `concept:v2_entscheidung_anlegen_1219` | client | `concept:v2_dossier_1218` ; Vernetzung |
| 15.2 | `concept:v2_glossar_1219` | client | `concept:v2_ecran_lage_voll_1218` ; n° 92 fusionné |
| 15.3 | `concept:v2_auftrag_ein_fakt_1219` | client | — · sans importeur : **aucun effet visible** |
| 15.4 | `concept:v2_projekte_deckel_1219` | **client + serveur** (migration `20261218600000`) | migration posée |
| 15.5 | `fix:planspiel_namen_recht_1219` | client | `concept:planspiel_1215` |
| 15.6 | `fix:schluss_veraltet_1219` | client | — ; n° 83 fusionné · **aucun effet visible** |
| 15.7 | `fix:quellen_widerspruch_1219` | client | `concept:v2_ecran_lage_1217` ; n° 83 fusionné |
| 15.8 | `planspiel:zeit_1218` | client | `zwilling:q6_konzept_1213`, `concept:planspiel_1215` ; n° 89 fusionné |
| 15.9 | `planspiel:innen_quellen_1218` | client | `concept:planspiel_1215` ; n° 67 fusionné |
| 15.10 | `fix:planspiel_null_1218` | client | `concept:planspiel_1215` ; n° 67 fusionné |
| 15.11 | `fix:vernetzung_rueckgaengig_1218` | **client + serveur** (migration `20261218581000`) | migration posée |
| 15.12 | `fix:selbst_rueckgaengig_1218` | **client + serveur** (migration `20261218580000`) | migration posée |
| 15.13 | `fix:v2_eskalation_katalog_1219` | client | signaux V2 (`concept:v2_propagation_1216`, `concept:signale_v2_1216`) ; n° 100 fusionné |
| 15.14 | `fix:v2_signal_was_text_1219` | client | signaux V2 ; n° 100 fusionné |
| 15.15 | `fix:v2_signal_domaenen_1219` | client | signaux V2 ; n° 100 fusionné |
| 15.16 | `fix:v2_fermeture_1219` | client | Lage complète, Vergleich ; lot 4c66524113 **pas encore fusionné** |
| 15.17 | `fix:v2_dossier_garde_1219` | client | `concept:v2_dossier_1218` ; n° 105 fusionné |
| 15.18 | `concept:v2_audit_12_1219` | client | signaux V2 ; après la fusion de n° 114 (9430a45e28, fusionné) |
| 16.1 | `fix:zeit_berlin_ma_1218` | client | — (LIVRAISON § B, C) |
| 16.2 | `fix:planungspanel_1218` | client | — (LIVRAISON § B, C) |
| 16.3 | `netz:app_config_wache` | client | — ; agit après la prochaine lecture de la carte (LIVRAISON § B, C) |
| 14.16 | `perf:lauf_worker_1218` | client | **en tout dernier** (après 13.5–13.10), après les logs edge ; fiche sans Empfehlung, décision COORD 01:07 |
| 14.17 | `fix:v2_sprache_1219` | client | 0a0caa03ae dans la pose (n° 74) ; à allumer **avant** 14.16 (qui reste la dernière) |

Pourquoi cet ordre :
- **1 à 3** complètent la Lage, qui doit déjà être allumée (pose l reste, B.2/B.3). Ce sont des affichages en lecture seule.
- **4** ajoute des champs aux données des écrans (aucun nouvel affichage). Il vient après `fix:v2_geld_sicht_1218`, puisque
  les montants restent filtrés hors profils Geld.
- **5** fait dire « veraltet » à des sources. Cela demande l'accord de ceux qui en répondent, et le bandeau des sources de
  `concept:v2_quellen_zeit_1218`.
- **6 et 7** n'ont aucun effet visible tant qu'aucun écran ne les monte. Les allumer ne change rien, ce qui est sans risque mais
  aussi sans preuve : à faire quand un écran les branche.
- **8 puis 9** ouvrent le pilote par profil, puis par population. Une clé d'écran mise à `"pilot"` ou `"population"` ne s'allume
  que par eux. C'est une décision de passage de phase (concept 17.3), à prendre par la Geschäftsführung.

- **11.1 à 11.7** : le bloc Zwilling D-2 de la fenêtre P (§ 11). **11.1 d'abord** : sans elle, la suite, les Drei Pläne et la
  Krise complète montrent des € d'exemple aussi aux profils sans Geld.

- **12** (`perf:start_schlank_1218`, VITESSE 3) : sans lien avec les autres ; elle ne fait que retarder ce qui n'est pas à
  l'écran au démarrage.

- **13** : les clés des audits du compte 2 (AUDIT-FINAL-V2, constat T6). D'abord celles qui ont un écran (13.1 à 13.4, avec
  13.3a et 13.3b, chiffres et Tafel, avant 13.4). Les 6 moteurs sans écran (13.5 à 13.10) **en dernier**, après le § 14
  (décision COORD 00:51 : tout doit être réglé pour marcher seul, sauf la paie et les projets). La 13.11 n'est pas allumée.

- **14** : les corrections que DOSSIER a trouvées hors de tout allumage (A12, A19, A28). Client d'abord (14.1 à 14.11), puis
  les quatre avec migration (14.12 à 14.15). `perf:lauf_worker_1218` (14.16) en tout dernier, après 13.5–13.10 (COORD 01:07).
  Celles sans « Empfehlung » attendent (§ E ; COORD a demandé l'Empfehlung aux propriétaires, A36).

**Clés avec serveur : 11.7** (`concept:v2_zwilling_echt_1218`, EN ATTENTE) **et 14.12 à 14.15** (migration posée d'abord par COORD). Aucune clé de paie ni de projet : la seule
qui touche des prix et des projets est exclue (§ E). Les € de 11.5 et 11.6 sont les prix d'exemple « Testdaten » de l'exercice,
montrés aux seuls profils Geld (11.1).

---

## 0. Contrôle commun (avant et après chaque allumage)

```sql
-- les 10 clés et leurs prérequis
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array[
       'concept:v2_lage_umfang_1218', 'concept:v2_liste_karte_1219', 'concept:v2_stammqualitaet_1219',
       'concept:v2_vertraege_echt_1218', 'concept:v2_maxalter_1219', 'concept:v2_ressource_rueckkehr_1219',
       'concept:v2_pilot_1218', 'concept:v2_pilot_profil_1219', 'concept:v2_population_1219',
       -- prérequis
       'concept:v2_ecran_lage_1217', 'concept:v2_ecran_lage_voll_1218', 'concept:signale_v2_1216', 'fix:v2_geld_sicht_1218',
       'concept:v2_quellen_zeit_1218', 'concept:v2_echte_daten_1217', 'concept:v2_pilot_1219',
       'concept:v2_warum_1218', 'concept:v2_ecran_wochenplan_1217', 'concept:v2_ecran_dossier_1217', 'concept:v2_ecran_mz_1217',
       -- doit rester absente (prix et projets, § E)
       'concept:v2_audit_18_20_1219']) as k
where c.key = 'read_from'
order by k;
```

Attendu : seule la clé qu'on vient d'allumer change, et elle vaut exactement `an`. Un prérequis absent : **ne pas allumer**
la clé qui en dépend (elle serait sans effet). `concept:v2_audit_18_20_1219` reste « (absente = AUS) ».

```sql
-- une clé client ne pose aucun objet : les deux comptes sont identiques avant et 10 min après
select (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public') as funktionen,
       (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r') as tabellen;
```

---

## 1. `concept:v2_lage_umfang_1218` (client seulement)

**Effet** : dans l'en-tête de la Lage complète, « Umfang » : **alle Baustellen** ou **diese Baustellen (n)**, mémorisé par
**profil**, jamais par personne (stockage du navigateur, clé `v2:lage_umfang_1218:<profil>`).
- **Ce qui est filtré** : l'**affichage** seulement (Einsätze, Kennzahlen, Kette, Zeitleiste), après le filtre des droits ; il ne
  fait que retirer des lignes. Un profil ne voit jamais plus qu'aujourd'hui, et la Simulation n'est pas filtrée.
- **Mitarbeiter** : aucun choix.
- **Limite (décision du Chef)** : les sites masqués **au sens des droits** ne sont pas faits ici.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_lage_umfang_1218', 'concept:v2_ecran_lage_1217', 'concept:v2_ecran_lage_voll_1218']) as k
where c.key = 'read_from';
-- attendu avant : umfang absente, les deux écrans « an » ; après : les trois « an »
```

**À constater à l'écran** (profil chefin de test) : l'en-tête dit « Umfang » ; choisir deux Baustellen retire les autres de la
liste ; recharger garde le choix ; un autre profil n'a pas ce choix.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_lage_umfang_1218' where key = 'read_from';
```

La Lage garde son choix d'aujourd'hui, à l'octet. Le choix mémorisé reste dans le navigateur, sans effet.

---

## 2. `concept:v2_liste_karte_1219` (client seulement)

**Effet** : dans la carte « Einsätze » de la Lage, deux boutons **Liste | Karte**.
- **Liste** : la liste d'hier.
- **Karte** : un plan **schématique** par Baustelle (une tuile par site, le plus en défaut d'abord), qui dit « keine
  Koordinaten gelesen ». Aucune géographie, aucun service externe, aucune ville, adresse ni nom.
- **À l'ouverture** : Liste.
- **Profil** : Geschäftsführung et Administrator.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_liste_karte_1219', 'concept:v2_ecran_lage_1217', 'concept:v2_ecran_lage_voll_1218']) as k
where c.key = 'read_from';
-- attendu avant : liste_karte absente, les deux écrans « an » ; après : les trois « an »
```

**À constater à l'écran** : « Liste | Karte » à côté du compteur des Einsätze ; « Karte » montre une tuile par Baustelle ;
choisir un Einsatz met à jour « Ausgewählte Entscheidung ».

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_liste_karte_1219' where key = 'read_from';
```

---

## 3. `concept:v2_stammqualitaet_1219` (client seulement)

**Effet** : « Vom Büro zu erfassen » sous le haut de la Lage : quatre familles à compléter, lues dans l'état déjà chargé.
- **Les familles** : Mitarbeiter du terrain sans Qualifikation ; permis sans classe ; véhicule sans type ; article actif sans
  Mindestbestand.
- **Liens** : chacune renvoie vers la vue existante où on complète.
- **Valeurs** : aucun seuil, aucune valeur proposée. Une source absente → « nicht gelesen », jamais « 0 offen ».
- **Noms** : seulement pour un compte du bureau (`buero`) ; sinon, des nombres.
- **Signal** : le type V2 `stammdaten_unvollstaendig` (Verwaltung et Disposition, digest quotidien, Frist 5 Werktage) vit
  **sous la même clé**. Rien n'est envoyé hors du canal des signaux V2.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_stammqualitaet_1219', 'concept:v2_ecran_lage_1217', 'concept:signale_v2_1216']) as k
where c.key = 'read_from';
-- attendu avant : stammqualitaet absente, Lage « an » ; après : stammqualitaet « an »
```

**À constater à l'écran** :
- sous le haut de la Lage, la liste nomme par exemple les articles sans Mindestbestand (constat de départ : 15 sur 16 en prod),
  sans proposer de valeur ;
- dans « Meine Signale » d'un profil verwaltung : une ligne « Stammdaten unvollständig » au digest.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_stammqualitaet_1219' where key = 'read_from';
```

Rien n'est écrit en base, donc rien n'est à défaire. Le signal disparaît avec la clé.

---

## 4. `concept:v2_vertraege_echt_1218` (client seulement ; G5 de l'AUDIT-16)

**Effet** : dans les **données** que lisent les écrans (aucun écran ne les affiche encore) :
- **`v2Lage` porte `vertrag`** : chaque engagement réel de la semaine passe par le contrat « Engagement », chaque source par le
  contrat « Fait », avec des comptes par champ manquant. Aucun nom, aucun identifiant de personne, aucun montant.
  Constat de l'audit : 6 champs du contrat Engagement manquent à tous les engagements réels.
- **`varianteRechnen` porte `abgleich`** : le total des coûts est recalculé depuis ses postes. Le résultat est un mot, jamais
  un montant ; les montants restent filtrés hors profils Geld (`fix:v2_geld_sicht_1218`).

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_vertraege_echt_1218', 'fix:v2_geld_sicht_1218']) as k
where c.key = 'read_from';
-- attendu : geld_sicht « an » (allumée 22:19:22Z) AVANT d'allumer ; après : les deux « an »
```

**À constater** : rien à l'écran (champs de données seulement). Banc qui le prouve :
`src/modules/v2/anschluss/__tests__/vertrag-echt-1218.test.js`. Noter « effet non visible » plutôt que « vérifié ».

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_vertraege_echt_1218' where key = 'read_from';
```

`v2Lage` et `varianteRechnen` rendent exactement les objets d'hier.

---

## 5. `concept:v2_maxalter_1219` (client seulement)

**Effet** : chaque source du bandeau des sources reçoit sa durée de validité et devient « veraltet » au-delà. Paliers du
registre (`maxalter.gen.json`), tous déjà écrits dans le dépôt :

| Palier | Durée | Source dans le dépôt |
|---------|-------|----------------------|
| Handeln | 30 Min. | `frische.js:22` |
| Betrieb | 24 Std. | `stundenKette.js:115` |
| Stamm | 7 Tage | `zeitachse.js:29` |

- **Signal** : `quelle_veraltet` (digest) vers le profil propriétaire de la source, sous la même clé.
- **Paie et projets** : aucune source de ce type dans le registre.
- **Prérequis de la fiche** : « après la pose de la table et **l'accord des propriétaires des sources** ». C'est une décision :
  une source déclarée « veraltet » met un écran en doute.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_maxalter_1219', 'concept:v2_quellen_zeit_1218', 'concept:v2_echte_daten_1217']) as k
where c.key = 'read_from';
-- attendu avant : maxalter absente, quellen_zeit et echte_daten « an » (sinon : pas de bandeau, sans effet) ; après : les trois « an »
```

**À constater à l'écran** : sur le bandeau « Echte Daten · nur lesen », le texte « Gültigkeitsdauer der Quellen nicht
festgelegt » disparaît ; une source lue il y a plus de 24 Std. (palier Betrieb) dit « veraltet ».

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_maxalter_1219' where key = 'read_from';
```

`maxAlterFuer()` rend `{}` : aucune source « veraltet », comme avant.

---

## 6. `concept:v2_ressource_rueckkehr_1219` (client seulement)

**Effet** : moteur de **remise en service**, en lecture seule, sur une **copie** des entrées des moteurs V2 :
- **véhicule** sorti d'atelier après une panne « erledigt » ;
- **matériel** revenu au Lager le lendemain de son dernier jour prévu ;
- **personne** « wieder da ab TT.MM.JJJJ », jamais le motif.

Un « werkstatt » posé à la main n'est jamais libéré. **Aucun écran n'importe encore le moteur** : allumer ne change rien de
visible. Le signal proposé `ressource_zurueck` n'est **pas** dans `signalPlan.js` (à poser par le compte 1).

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c, unnest(array['concept:v2_ressource_rueckkehr_1219']) as k
where c.key = 'read_from';
-- attendu avant : absente ; après : « an »
```

**À constater** : rien (aucun écran). Banc : `src/modules/v2/ressourcen/__tests__/rueckkehr-1219.test.js`. Conseil : attendre
l'écran qui le monte pour pouvoir constater l'effet.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_ressource_rueckkehr_1219' where key = 'read_from';
```

---

## 7. `concept:v2_pilot_1218` (client seulement ; clé déjà dans la pose m)

**Effet** : moteur des corrections de l'audit §17.3/17.4. Il ouvre quatre fonctions de préparation du pilote :
- **P1** : la fiche d'une différence ;
- **P2** : les différences V1 / V2 Schicht par Schicht ;
- **P3** : les quatre motifs de suspension ;
- **P4** : la décision de passage.

**Aucun écran ni module ne l'importe** (« kein Bildschirm ») : sans effet visible. 2731ac02db ne change que la ligne Profil de la
fiche, en allemand.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c, unnest(array['concept:v2_pilot_1218']) as k
where c.key = 'read_from';
-- attendu avant : absente ; après : « an »
```

**À constater** : rien (aucun écran). Banc : `src/modules/v2/pilot/__tests__/pilot-1218.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_pilot_1218' where key = 'read_from';
```

---

## 8. `concept:v2_pilot_profil_1219` (client seulement ; décision de la Geschäftsführung)

**Effet** : clé maître du **pilote par profil**.
- **Ouverture** : une clé d'écran V2 mise à `"pilot"` n'est visible que pour les profils dont la clé par profil
  (`concept:v2_pilot_profil_1219:<profil>`, une par profil, AUS par défaut) vaut « an ».
- **Droits** : seulement si le profil est **déjà** dans la population de l'écran. Aucun droit élargi : un profil hors population
  est dit « Recht fehlt ».
- **Carte** : « Pilot je Profil » dans l'écran « Pilot » (`concept:v2_pilot_1219`, GF et Administrator).
- **Défauts proposés** (affichés, jamais écrits) : population einsatzleiter, fuhrpark, chefin, master ; écrans des phases
  « Vergleich » et « Pilot auf Lesen », **sans** `concept:v2_echte_daten_1217`.
- **Paie et projets** : jamais pilotables.

**Contrôle avant / après** :

```sql
-- la clé maître, l'écran qui porte la carte, et ce qui est réglé « pilot » ou par profil
select key_name, wert
from public.app_config c,
     lateral jsonb_each_text(c.value) as e(key_name, wert)
where c.key = 'read_from'
  and (key_name in ('concept:v2_pilot_profil_1219', 'concept:v2_pilot_1219')
       or key_name like 'concept:v2_pilot_profil_1219:%'
       or wert in ('pilot', 'population'))
order by key_name;
-- attendu avant : aucune ligne « pilot » sans la clé maître (sinon elles restent éteintes pour tous, comme aujourd'hui) ;
-- après : concept:v2_pilot_profil_1219 = an ; rien d'autre ne change tant que la GF n'a pas posé de clé par profil
```

**À constater à l'écran** : l'écran « Pilot » montre la carte « Pilot je Profil », avec les défauts proposés en « nicht
gesetzt » tant que rien n'est posé.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_pilot_profil_1219' where key = 'read_from';
```

Clé maître AUS : `sichtbarFuer(clé, profil)` = `read_from[clé] === "an"`, exactement comme aujourd'hui. Les clés par profil
déjà posées restent, sans effet (à retirer une par une, `value - 'concept:v2_pilot_profil_1219:<profil>'`, si la GF
abandonne le pilote).

---

## 9. `concept:v2_population_1219` (client seulement ; décision de la Geschäftsführung ; après 8)

**Effet** : clé maître de l'**activation par population**.
- **Ouverture** : une clé d'écran mise à `"population"` n'est visible que pour les comptes de la définition
  `concept:v2_population_1219:<clé d'écran>` : profils, Konten, Baustellen, Teams, de `von` à `bis`, jour de Berlin, bornes
  comprises.
- **Règles** : ET entre listes, OU dans une liste. Une définition absente, vide ou hors période ouvre l'écran à **personne**.
- **Mitarbeiter** : jamais dans une population.
- **Paie et projets** : jamais par population. Aucune migration : le serveur ne lit jamais « population » comme « an ».
- **Défauts proposés** (jamais écrits) : profils einsatzleiter, fuhrpark, chefin, master ; du lundi suivant au dimanche
  (7 jours).
- **Baustellen** : **non posées** (le concept dit « deux sites » sans les nommer) : choix d'organisation du Chef.

**Contrôle avant** : la même requête que § 8 (elle liste aussi les valeurs `"population"`) ; le bloc 0 suffit.

**Contrôle après** :

```sql
-- les définitions de population posées (une par écran), lisibles telles qu'elles sont
select key_name, wert
from public.app_config c, lateral jsonb_each_text(c.value) as e(key_name, wert)
where c.key = 'read_from' and key_name like 'concept:v2_population_1219:%'
order by key_name;
-- attendu juste après l'allumage : aucune ligne (rien n'est ouvert tant que la GF n'a pas écrit une définition)
```

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_population_1219' where key = 'read_from';
```

Clé maître AUS : la règle du pilote par profil (§ 8), sinon `read_from[clé] === "an"`, comme aujourd'hui. Les définitions
restent, sans effet.

---

## 10. `concept:v2_warum_1218` — comportement étendu par MZ Lot C · E et F (client seulement ; aucune clé neuve)

**Ce qui change** : les lots MZ E (6f1e79cb0b) et F (48b34b50f5, `reprise/v2-mz-lotc-1218`) n'ajoutent **aucune clé**. Ils
étendent ce que fait déjà `concept:v2_warum_1218` (`allumage-pose-l-reste.md`, B.6). Avec la pose n, si la clé est déjà « an »,
ces effets **arrivent avec le déploiement**, sans allumage. Si elle est encore AUS, l'allumer apporte B.6 et E/F ensemble.
- **E** (concept 10.7 « Chargement ») : dans Mein Zwilling (« Meine Aufgaben heute »), plus aucun verdict d'une **autre
  semaine** sous « heute ».
  - Si la semaine montrée contient aujourd'hui : rien ne change.
  - Sinon, le calcul se fait sur la semaine d'aujourd'hui si elle est chargée. À défaut, la dernière valeur datée, à contexte
    identique : « Letzter gelesener Stand von heute (…) », avec « Erneut prüfen ».
  - Sinon : « Die Woche von heute ist gerade nicht geladen », et aucun verdict.
  - Mémoire de l'onglet seulement, aucun stockage.
- **F** : le parcours Lage → « Warum? » → le cas par son lien au Wochenplan → « Im Dossier ansehen » → « Dossier schließen » →
  Retour du navigateur. Deux défauts d'assemblage sont corrigés :
  - arrivé par le lien, « Dossier schließen » refermait aussi la ligne B ;
  - au Retour, « Warum? » restait fermé.
  - Mémoire de l'onglet (30 min), aucun écouteur, aucun stockage.

**Prérequis** : les écrans qui portent « Warum? » : `concept:v2_ecran_lage_1217`, `concept:v2_ecran_wochenplan_1217`,
`concept:v2_ecran_dossier_1217`, et `concept:v2_ecran_mz_1217` pour E.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_warum_1218', 'concept:v2_ecran_lage_1217', 'concept:v2_ecran_wochenplan_1217',
                  'concept:v2_ecran_dossier_1217', 'concept:v2_ecran_mz_1217']) as k
where c.key = 'read_from';
-- attendu : les écrans « an » ; warum « an » (déjà, ou après l'allumage de B.6)
```

**À constater à l'écran** (après le déploiement de la pose n) :
- **E** : planifier la semaine suivante au Wochenplan, puis ouvrir Mein Zwilling. Sous « heute » : les verdicts de la semaine
  d'aujourd'hui, ou « Letzter gelesener Stand von heute », jamais ceux de la semaine suivante.
- **F** : Lage → « Warum? » d'un cas → son lien → « Dossier schließen » → Retour du navigateur. « Warum? » est rouvert, la liste
  dépliée.

Bancs : `src/modules/v2/anschluss/__tests__/heute-woche-1218.test.jsx` (E), `src/modules/v2/ansicht/warum/__tests__/warum-parcours-1218.test.jsx`
et `warum-parcours-1218-chromium.test.js` (F, 390 clair et 1280 sombre).

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_warum_1218' where key = 'read_from';
```

**Attention** : ce retour enlève **aussi** tout B.6 (« Warum? » sous chaque verdict), pas seulement E/F. Il n'y a pas de clé
propre à E/F : pour défaire E/F seuls, il faut revenir sur le code, pas sur une clé.

---

## 11. Bloc Zwilling D-2 — fenêtre P (scénarios, Steuerung, Ergebniskontrolle ; client, sauf 11.7)

**D'où vient ce bloc** : constat V2 RECETTE-AN — l'écran « Ergebniskontrolle » n'est atteignable qu'avec
`concept:v2_zwilling_suite_1218`. Section demandée par COORD, proposée par V2-MZ, **confirmée par P** (propriétaire des clés,
23:22Z), puis vérifiée ici sur les fiches et le code de `reprise/pose-1218-n-essai` (`docs/schalter/concept-v2-*-1218.md` ;
`src/modules/v2/ansicht/zwilling/schalter.js`). Deux corrections de C par rapport à la proposition, chacune lue dans une fiche :
- **l'ordre** : `concept:v2_krise_finition_1218` passe **en premier**, pas en 4ᵉ. Sa fiche dit que, hors profils Geld, elle
  retire les € de la Krise, de 16:40, de la chronologie, de la Belastungsprobe, des Drei Pläne, de « Ziel suchen » et de
  Strategie. Or la suite (11.5) montre « Ziel suchen » (320 / 465 / 545 €, plafonds 400 / 470 / 600 €), et l'audit (11.6) les
  Drei Pläne. Allumées avant elle, un profil sans Geld (teamleiter, sur ReglerSeite ou TagesberichteTeam) verrait ces €.
- **`concept:v2_zwilling_echt_1218` n'est pas « client seulement »** : sa fiche (`reprise/p-lots-09-1218`) dit qu'elle est
  lue aussi par le serveur (`public.v2_zwilling_echt_an()`, migration `20261218510000_v2_buero_offen.sql`). Son Büro montre aux
  profils du bureau les noms des comptes. Sa Strategie 30/90 lit le plan réel sous `concept:v2_echte_daten_1217`, que la Krise
  complète veut **AUS**. Elle reste donc **EN ATTENTE** : décision, et migration à poser d'abord (11.7).

Clés déjà dans un autre document, qui ne sont **pas** reprises ici : `fix:v2_geld_sicht_1218` (pose m, **FAIT** 22:19:22Z),
`concept:v2_ergebnis_1218` (pose l reste, B.13), `concept:v2_ecran_krise_1217` puis `concept:v2_krise_voll_1218` (pose l reste,
B.8 a/b ; B.8 b reçoit le prérequis 11.1).

**Ordre** :
1. 11.1 `concept:v2_krise_finition_1218` (aucun effet visible tant qu'aucun écran D-2 n'est allumé).
2. 11.2, 11.3, 11.4 : les trois écrans D-2, dans n'importe quel ordre.
3. 11.5 `concept:v2_zwilling_suite_1218`, et, en même temps ou après, `concept:v2_ergebnis_1218` (B.13) : le lien
   « Ergebniskontrolle » ne s'ouvre que si les deux sont « an » ; sinon c'est un texte grisé « noch nicht verfügbar ».
4. 11.6 `concept:v2_audit_zwilling_1218`.
5. Puis, si on veut les deux questions Krise : B.8 a puis B.8 b de la pose l reste (copie : B.1 **AUS**).
6. 11.7 seulement après décision (EN ATTENTE).

**Contrôle avant / après** (le même pour tout le bloc ; lecture seule) :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:v2_geld_sicht_1218', 'concept:v2_krise_finition_1218', 'concept:v2_ecran_steuerung_1218',
                  'concept:v2_ecran_szenarien_1218', 'concept:v2_ecran_modi_1218', 'concept:v2_zwilling_suite_1218',
                  'concept:v2_ergebnis_1218', 'concept:v2_audit_zwilling_1218', 'concept:v2_zwilling_echt_1218',
                  'concept:v2_ecran_krise_1217', 'concept:v2_krise_voll_1218', 'concept:v2_echte_daten_1217']) as k
where c.key = 'read_from';
-- attendu avant le pas n : geld_sicht « an » ; les clés des pas précédents « an » ; echte_daten absente (copie)
```

**À constater à l'écran, après chaque pas, en chefin puis en teamleiter (profil sans Geld)** (liste de P, 23:22Z) :
- Zwilling-Steuerung : 4 choix et le même but ; Szenarien : une seule entrée ; Modi : 4 modes. 0 erreur de console.
- Bandeau « Simulation · keine Änderungen am Einsatzplan ». Le lien « Ergebniskontrolle » ouvre l'ancre `v2.ergebnis`.
- Ergebniskontrolle : 3 questions, bilan 47 / 28 Std.
- Krise (après B.8 b), en chefin : 16:40, chronologie, Belastung, « Beispielpreis (Testdaten) » visible. En teamleiter :
  **aucun €**, « Betrag nicht freigegeben ». Même règle pour « Ziel suchen » (11.5) et les Drei Pläne (11.6).

**Retour du bloc** : éteindre dans l'ordre inverse (6 → 1). Chaque clé seule AUS rend l'écran d'avant à l'octet. Les bancs
`src/modules/v2/ansicht/zwilling/__tests__/` le vérifient : `zwilling-d2-1218`, `zwilling-suite-1218`, `zwilling-finition-1218`,
`zwilling-audit-1218`, `zwilling-echt-1218` (jsdom et chromium), plus `ergebnis/__tests__/ergebnis-1218` et
`krise/__tests__/krise-voll-1218`. P donne, en UTC et Berlin : d2 21, suite 14, finition 15, krise-voll 24, ergebnis 5.

### 11.1 `concept:v2_krise_finition_1218` (client seulement ; en premier)

**Ce qui change** : hors profils Geld (`GELD_PROFILE` de `anschluss/sicht.js` : chefin, statistiker, projektmanager), aucun €
dans la Krise, 16:40, la chronologie, la Belastungsprobe, les Drei Pläne, « Ziel suchen » et Strategie : « Betrag nicht
freigegeben ». Profils Geld : le montant de l'exemple, marqué « Beispielpreis (Testdaten) ». Aucune migration, aucune lecture
serveur. Seule, sans écran D-2 ni Krise : aucun effet visible.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_krise_finition_1218', 'fix:v2_geld_sicht_1218']) as k
where c.key = 'read_from';
-- attendu : geld_sicht « an » (déjà allumée, pose m) ; avant : finition absente ; après : « an »
```

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_krise_finition_1218' where key = 'read_from';
```

**Attention** : ne pas la retirer tant que 11.5, 11.6 ou B.8 b sont « an » (les € d'exemple reviendraient aux profils sans Geld).

### 11.2 `concept:v2_ecran_steuerung_1218` (client seulement)

**Ce qui change** : en tête de l'onglet « Ziele » de la Zwilling-Steuerung (profil `zwilling_regler`), quatre choix :
Ziele · Verantwortliche und Vertretung · Handlungsregeln · Ergebniskontrolle. « Gleiches Ziel, vier Blickwinkel » (angestrebt
48 Std. ; ce qui n'a pas de source dit « nicht gemessen »). Rien n'est écrit ni envoyé. AUS : `V2Steuerung` rend `null`.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_ecran_steuerung_1218', 'concept:v2_krise_finition_1218']) as k
where c.key = 'read_from';
-- attendu : finition « an » ; avant : steuerung absente ; après : « an »
```

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_ecran_steuerung_1218' where key = 'read_from';
```

### 11.3 `concept:v2_ecran_szenarien_1218` (client seulement)

**Ce qui change** : l'entrée unique « Was willst du wissen? » du mode Szenarien (dans les Modi, 11.4). Rien n'est écrit.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_ecran_szenarien_1218', 'concept:v2_krise_finition_1218',
                   'concept:v2_ecran_modi_1218']) as k
where c.key = 'read_from';
-- attendu : finition « an » ; modi « an » (sinon l'entrée n'a pas d'hôte) ; après : szenarien « an »
```

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_ecran_szenarien_1218' where key = 'read_from';
```

### 11.4 `concept:v2_ecran_modi_1218` (client seulement)

**Ce qui change** : dans le Digitaler Zwilling (vue `tagesberichte_team`, `TagesberichteTeam.jsx`), une bascule à 4 modes :
Unternehmen · Karte und Abhängigkeiten · Szenarien · Organisation. AUS : `V2Modi` rend `null`, rien n'est lu.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_ecran_modi_1218', 'concept:v2_krise_finition_1218']) as k
where c.key = 'read_from';
-- attendu : finition « an » ; avant : modi absente ; après : « an »
```

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_ecran_modi_1218' where key = 'read_from';
```

### 11.5 `concept:v2_zwilling_suite_1218` (client seulement ; après 11.1 et une clé D-2)

**Ce qui change** : seulement dans les écrans D-2 (sans eux, rien) :
- « Was willst du wissen? » reçoit deux questions, juste après la Krise : « Was wäre, wenn noch etwas ausfällt? » et « Um 16:40
  hat sich die Lage geändert ». Sans `concept:v2_krise_voll_1218`, l'entrée dit que ces écrans ne sont pas disponibles.
- « Ziel suchen » calculé sur l'exercice du ch. 09 (prix « Testdaten » ; plafonds au choix). Les € : profils Geld seulement (11.1).
- Ergebniskontrolle dans la Steuerung : ouvre `V2ErgebnisTor` (ancre `v2.ergebnis`) seulement si `concept:v2_ergebnis_1218` est
  aussi « an » ; sinon « noch nicht verfügbar ».
- Büro et Strategie 30/90 restent « Eingabe noch nicht angeschlossen » (11.7 les branche).
Tout sur copie (bandeau Simulation) : rien n'est écrit, réservé ni envoyé. Paie : rien lu. Aucune migration.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_zwilling_suite_1218', 'concept:v2_krise_finition_1218',
                   'concept:v2_ecran_steuerung_1218', 'concept:v2_ecran_szenarien_1218',
                   'concept:v2_ecran_modi_1218', 'concept:v2_ergebnis_1218', 'concept:v2_krise_voll_1218']) as k
where c.key = 'read_from';
-- attendu : finition « an » ; au moins une clé D-2 « an » ; ergebnis / krise_voll : « an » ou non (dit à l'écran) ; après : suite « an »
```

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_zwilling_suite_1218' where key = 'read_from';
```

### 11.6 `concept:v2_audit_zwilling_1218` (client seulement)

**Ce qui change** : « Drei Pläne nebeneinander » (P0, P1, P2 côte à côte, prix d'exemple « Testdaten », € pour les profils Geld
seulement, 11.1) dans l'entrée Szenarien, juste après la crise ; « Gelesen um » dans le Büro. Aucune migration, aucune lecture
serveur de plus.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_audit_zwilling_1218', 'concept:v2_krise_finition_1218',
                   'concept:v2_ecran_szenarien_1218', 'concept:v2_ecran_modi_1218']) as k
where c.key = 'read_from';
-- attendu : finition, szenarien, modi « an » ; après : audit_zwilling « an »
```

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_audit_zwilling_1218' where key = 'read_from';
```

### 11.7 `concept:v2_zwilling_echt_1218` (client + serveur ; EN ATTENTE — décision)

**EN ATTENTE** : à ne pas allumer dans ce bloc. Trois raisons, lues dans sa fiche (`reprise/p-lots-09-1218`,
`docs/schalter/concept-v2-zwilling-echt-1218.md`) :
- **serveur** : `public.v2_zwilling_echt_an()` et `public.zwilling_buero_offen_lesen()` viennent de la migration
  `20261218510000_v2_buero_offen.sql` (inverse : `supabase/rollback/20261218510000_v2_buero_offen_inverse.sql`). Sans la
  migration, l'écran n'a rien à lire.
- **Büro** : les faits ouverts de tout le bureau, sous le libellé du catalogue, et **les noms des comptes**, visibles par tout
  profil du bureau.
- **Strategie 30/90** : le plan réel, sous `concept:v2_echte_daten_1217` (B.1, décision). Or la Krise complète (B.8 b) veut B.1
  **AUS**.

**Contrôle avant** (lecture seule : la migration est-elle posée ?) :

```sql
select to_regprocedure('public.v2_zwilling_echt_an()') is not null as echt_an_da,
       to_regprocedure('public.zwilling_buero_offen_lesen()') is not null as buero_lesen_da;
-- attendu : true, true ; sinon NE PAS allumer (la coordination pose la migration d'abord)
```

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_zwilling_echt_1218', 'concept:v2_ecran_szenarien_1218',
                   'concept:v2_ecran_modi_1218', 'concept:v2_echte_daten_1217', 'concept:v2_krise_voll_1218']) as k
where c.key = 'read_from';
-- attendu : EN ATTENTE : ne pas allumer sans décision ; echte_daten et krise_voll ne peuvent pas être « an » ensemble
```

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_zwilling_echt_1218' where key = 'read_from';
```

---

## 12. `perf:start_schlank_1218` (client seulement ; VITESSE 3)

**Source** : `reprise/vitesse3-1218` @967427600f (SELBST VITESSE 3), fiche `docs/schalter/perf-start-schlank-1218.md` ; ajout
demandé par COORD (23:31). Clé lue par `perfSchalterAn()` (`src/lib/imLeerlauf.js`) via `startSchlankAn()`
(`src/lib/startSchlank.jsx`). Aucune donnée, aucune migration, rien au serveur.

**Ce qui change** (AN) : le démarrage ne tire plus ce qui n'est pas à l'écran.
- La vue Planspiel « Ausnahmen » en bas de la Lage (`BeiSicht`, `Leitstand.jsx`) n'est montée que quand sa place entre dans
  la fenêtre. Mesure : environ 790 Ko de moins à +5 s, avant toute action (`docs/plan-1217/vitesse/MESURE-VITESSE3.md`).
- `faulVorladen` (fichiers hors-ligne de 15 écrans) attend encore 30 s après les 8 s d'hier.
- Le préchargement du Kraftstoff-Leitstand attend la fin de la vague de démarrage (`nachDerWelle`).

**Dépendance** : ce troisième volet ne joue que si `perf:start_nach_laden` est **AUS** (`kraftstoffVorladen.js` :
`if (!perfStartAn() && startSchlankAn())`). Si elle est « an », c'est elle qui décale déjà ce préchargement, et start_schlank
n'y change rien. **En prod, `perf:start_nach_laden` vaut « an »** (`docs/plan-1217/einstellung/ist-prod.json`, relevé du
18.12) : seuls les deux premiers volets joueront. Ne pas éteindre start_nach_laden pour cela.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['perf:start_schlank_1218', 'perf:start_nach_laden', 'concept:planspiel_1215']) as k
where c.key = 'read_from';
-- attendu : avant, start_schlank absente ; après, « an ». start_nach_laden noté tel quel (« an » : volet Kraftstoff sans effet)
```

**À constater à l'écran** (Chefin, la Lage) : la page s'affiche comme avant. La vue Planspiel du bas apparaît quand on fait
défiler jusqu'à elle. Rien ne manque.

Banc : `src/__tests__/vitesse3-1218/start-schlank.test.jsx` (AUS identique ; AN différé).

**Retour** :

```sql
update public.app_config set value = value - 'perf:start_schlank_1218' where key = 'read_from';
```

Chaque fonction reprend le chemin d'hier au prochain rendu ou au prochain démarrage.

---

## 13. Les clés des audits du compte 2 (AUDIT-FINAL-V2, constat T6 ; client seulement)

**Source** : ordre COORD (00:47). Fiches lues sur `reprise/pose-1218-n-essai` @2dabda9b7e (`docs/schalter/concept-v2-*.md`). Toutes
sont **client seulement** : aucune migration, rien n'est écrit, aucune paie. Avec la clé AUS, l'app est identique à l'octet ; chaque
fiche nomme son banc.

**Ordre** : 13.1 à 13.4 (avec écran, chacune après son écran hôte ; 13.3a puis 13.3b avant 13.4), puis le § 14, puis **en
dernier** 13.5 à 13.10 (moteurs sans écran, dans n'importe quel ordre ; COORD 00:51). La 13.11 n'est pas allumée.

### 13.1 `concept:v2_audit_04_05_1219` (client seulement)

**Prérequis** : au moins un écran V2 allumé (Lage, Wochenplan, Dossier, Vergleich, Krise, Stadt) ; sinon sans effet visible.

**Ce qui change** : `ansicht/ArbeitsstandMarke.jsx` : chaque écran V2 affiche en permanence son état de travail (« Arbeitsstand: Real festgestellt » · « Kopie » …), concept 5.5. Les deux moteurs `tauschVerlauf` (4 étapes d'un échange) et `belegStand` (4 états d'une pièce) n'ont aucun appelant : sans effet.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_audit_04_05_1219', 'concept:v2_ecran_lage_1217',
                   'concept:v2_ecran_wochenplan_1217', 'concept:v2_ecran_dossier_1217',
                   'concept:v2_ecran_krise_1217']) as k
where c.key = 'read_from';
-- attendu : les écrans hôtes « an » ; avant : v2_audit_04_05_1219 absente ; après : « an »
```

**À constater à l'écran** : à côté du bandeau d'un écran V2 allumé, le mot de l'état de travail. Écran éteint : rien.

Banc : `src/modules/v2/ansicht/__tests__/audit-04-05-1219.test.jsx`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_audit_04_05_1219' where key = 'read_from';
```

### 13.2 `concept:v2_ressourcen_1219` (client seulement)

**Prérequis** : `concept:v2_ecran_krise_1217` (pose l reste B.8 a), sur la copie.

**Ce qui change** : `ansicht/ressourcen/V2Nachweis.jsx`, sous l'écran Krise (même copie du ch. 09), chargé à la demande : une carte par engagement (résultat, preuves). Calendrier des ressources (`ressourcen/kalender.js`). Rien n'est écrit.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_ressourcen_1219', 'concept:v2_ecran_krise_1217', 'concept:v2_krise_finition_1218']) as k
where c.key = 'read_from';
-- attendu : les écrans hôtes « an » ; avant : v2_ressourcen_1219 absente ; après : « an »
```

**À constater à l'écran** : dans Krise, sous l'exercice, les cartes « Nachweis » par engagement. Krise éteinte : rien.

Banc : `src/modules/v2/ansicht/ressourcen/__tests__/nachweis-ecran-1219.test.jsx`, `r-c-reinheit.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_ressourcen_1219' where key = 'read_from';
```

### 13.3 `concept:v2_audit_10_4_1219` (client seulement)

**Prérequis** : `concept:v2_ecran_mz_1217` (pose l reste B.9).

**Ce qui change** : dans Mein digitaler Zwilling : la ligne « Heute keine eigenen … » compte aussi les Schritte et Aufträge (E-3) ; « Wo werde ich gebraucht? » ne mène plus à « Im Blick » (E-4) ; « Bestätigung nachfassen » (E-5) ; « Erneut prüfen » pour la Vertretung (E-8) ; « Bett prüfen » / « Material bereitstellen » ouvrent la nuit et les unités (E-7, `FallNacht.jsx`, `FallEinheiten.jsx`). **Pas encore** : le bloc « Heute zuerst » (objectif du jour E-1, trois actions E-2) — son relais `mitAudit104` n'est monté nulle part (AUDIT-FINAL-V2 §10.4).

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_audit_10_4_1219', 'concept:v2_ecran_mz_1217', 'zwilling:mein_zwilling_1205']) as k
where c.key = 'read_from';
-- attendu : les écrans hôtes « an » ; avant : v2_audit_10_4_1219 absente ; après : « an »
```

**À constater à l'écran** : dans Mein digitaler Zwilling, avec une Schicht « zu bestätigen » : le geste dit « Bestätigung nachfassen ». Dans Unterkunft, arrivé par « Bett prüfen » : la nuit du cas est choisie.

Banc : `src/modules/v2/ansicht/mz/__tests__/mz-audit104-1218.test.jsx`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_audit_10_4_1219' where key = 'read_from';
```

### 13.3a `concept:v2_chiffres_1219` (client seulement ; avant 13.3b et 13.4)

**Prérequis** : — (moteurs purs).

**Ce qui change** : les moteurs de la vérité des chiffres (concept 6.2, 6.3, 6.4, 6.7) : `modell/tafel64.js`, `modell/achsen62.js`, `zeit/zahlen.js`, `dossier/segmente.js`. Aucun écran ne les appelle sans 13.3b. Rien n'est écrit ; aucun salaire (les coûts sont ceux des variantes).

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_chiffres_1219']) as k
where c.key = 'read_from';
-- attendu : rien d'autre à vérifier ; avant : v2_chiffres_1219 absente ; après : « an »
```

**À constater** : rien seule ; elle sert 13.3b et 13.4.

Banc : `src/modules/v2/modell/__tests__/chiffres-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_chiffres_1219' where key = 'read_from';
```

### 13.3b `concept:v2_ecran_tafel_1219` (client seulement ; après 13.3a, avant 13.4)

**Prérequis** : `concept:v2_chiffres_1219` (13.3a) et `concept:v2_ecran_lage_1217` (pose l reste B.2 : l'écran se monte sous la Lage).

**Ce qui change** : `ansicht/tafel/` : sous la Lage, le tableau de bord aux dénominateurs (concept 6.4) et les deux axes (6.2). Lecture seule ; une des deux clés absente → l'hôte est rendu tel quel.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_ecran_tafel_1219', 'concept:v2_chiffres_1219', 'concept:v2_ecran_lage_1217']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : v2_ecran_tafel_1219 absente ; après : « an »
```

**À constater** : sous la Lage V2, la Tafel avec ses dénominateurs (« ohne Bezug » quand le besoin manque, jamais 0). Lage éteinte : rien.

Banc : `src/modules/v2/ansicht/tafel/__tests__/tafel-1219.test.jsx`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_ecran_tafel_1219' where key = 'read_from';
```

### 13.4 `concept:v2_wahrheit06_1219` (client seulement)

**Prérequis** : `concept:v2_ecran_tafel_1219` (13.3b) **et** `concept:v2_chiffres_1219` (13.3a) : sans eux, sans effet visible.

**Ce qui change** : dans la table des chiffres (`V2Tafel.jsx`) : la ligne Bedarfsdeckung ajoute « fehlende Deckung: N Std. » (A06-3). Les autres corrections du chapitre 06 (`messwertVoll62`, `gewinnMarginalVoll`, `verlustMitKorrekturen`) n'ont aucun appelant.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_wahrheit06_1219', 'concept:v2_ecran_tafel_1219', 'concept:v2_chiffres_1219']) as k
where c.key = 'read_from';
-- attendu : les écrans hôtes « an » ; avant : v2_wahrheit06_1219 absente ; après : « an »
```

**À constater à l'écran** : seulement si la Tafel est allumée : « fehlende Deckung: N Std. » sur la ligne Bedarfsdeckung.

Banc : `src/modules/v2/modell/__tests__/audit06-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_wahrheit06_1219' where key = 'read_from';
```

### 13.5 `concept:v2_versprechen_1219` (client seulement ; moteur sans écran)

**Ce qui change** : rien de visible. La fiche le dit : « kein Bildschirm — reiner Motor », sans appelant. Moteur : `fuenfFragen`, `dienstStand`, `belegteEntlastung`, `verbessertOderVerlagert` (§01). L'allumer
prépare le jour où un écran l'appellera (AUDIT-FINAL-V2, constat T3) ; avant ce jour, l'allumage ne se prouve que par le bloc de
contrôle.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_versprechen_1219']) as k
where c.key = 'read_from';
-- attendu : avant : absente ; après : « an » ; rien d'autre ne change
```

Banc : `src/modules/v2/versprechen/__tests__/versprechen-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_versprechen_1219' where key = 'read_from';
```

### 13.6 `concept:v2_bildschirme_1219` (client seulement ; moteur sans écran)

**Ce qui change** : rien de visible. La fiche le dit : « kein Bildschirm — reiner Motor », sans appelant. Moteur : `ablaeufeNachDossier`, `prognoseGegenIst`, `katalogeVergleichen` (§02). L'allumer
prépare le jour où un écran l'appellera (AUDIT-FINAL-V2, constat T3) ; avant ce jour, l'allumage ne se prouve que par le bloc de
contrôle.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_bildschirme_1219']) as k
where c.key = 'read_from';
-- attendu : avant : absente ; après : « an » ; rien d'autre ne change
```

Banc : `src/modules/v2/bildschirme/__tests__/bildschirme-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_bildschirme_1219' where key = 'read_from';
```

### 13.7 `concept:v2_antwort_1219` (client seulement ; moteur sans écran)

**Ce qui change** : rien de visible. La fiche le dit : « kein Bildschirm — reiner Motor », sans appelant. Moteur : `antwortWirkung` (§07 : effet du oui et du non d'une personne sans réponse). L'allumer
prépare le jour où un écran l'appellera (AUDIT-FINAL-V2, constat T3) ; avant ce jour, l'allumage ne se prouve que par le bloc de
contrôle.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_antwort_1219']) as k
where c.key = 'read_from';
-- attendu : avant : absente ; après : « an » ; rien d'autre ne change
```

Banc : `src/modules/v2/personal/__tests__/antwort-wirkung-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_antwort_1219' where key = 'read_from';
```

### 13.8 `concept:v2_ziel_rahmen_1219` (client seulement ; moteur sans écran)

**Ce qui change** : rien de visible. La fiche le dit : « kein Bildschirm — reiner Motor », sans appelant. Moteur : `betraegeFuer`, `reserveSollPruefen`, `aenderungsLast`, `erwerbWirkung` (§08). L'allumer
prépare le jour où un écran l'appellera (AUDIT-FINAL-V2, constat T3) ; avant ce jour, l'allumage ne se prouve que par le bloc de
contrôle.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_ziel_rahmen_1219']) as k
where c.key = 'read_from';
-- attendu : avant : absente ; après : « an » ; rien d'autre ne change
```

Banc : `src/modules/v2/ziel/__tests__/rahmen-audit08-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_ziel_rahmen_1219' where key = 'read_from';
```

### 13.9 `concept:v2_audit11_1219` (client seulement ; moteur sans écran)

**Ce qui change** : rien de visible. La fiche le dit : « kein Bildschirm — reiner Motor », sans appelant. Moteur : `szenario/arbeit11Tor.js` (§11 : droits réels, délais du pilote, une personne plusieurs comptes, capacité). L'allumer
prépare le jour où un écran l'appellera (AUDIT-FINAL-V2, constat T3) ; avant ce jour, l'allumage ne se prouve que par le bloc de
contrôle.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_audit11_1219']) as k
where c.key = 'read_from';
-- attendu : avant : absente ; après : « an » ; rien d'autre ne change
```

Banc : `src/modules/v2/szenario/__tests__/arbeit11.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_audit11_1219' where key = 'read_from';
```

### 13.10 `concept:v2_arbeit_1219` (client seulement ; moteur sans écran)

**Ce qui change** : rien de visible. La fiche le dit : « kein Bildschirm — reiner Motor », sans appelant. Moteur : `arbeit/index.js` (§11 : tableau des 15 profils). L'allumer
prépare le jour où un écran l'appellera (AUDIT-FINAL-V2, constat T3) ; avant ce jour, l'allumage ne se prouve que par le bloc de
contrôle.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_arbeit_1219']) as k
where c.key = 'read_from';
-- attendu : avant : absente ; après : « an » ; rien d'autre ne change
```

Banc : `src/modules/v2/arbeit/__tests__/profil-<id>.test.js` (un par profil, voir la fiche).

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_arbeit_1219' where key = 'read_from';
```

### 13.11 `concept:v2_audit_terrain_1218` — **Ne PAS allumer** (pour l'instant)

**Raison, lue dans la fiche** (`docs/schalter/concept-v2-audit-terrain-1218.md`) : elle ne porte **aucune « Empfehlung »**. Ce
document n'allume que ce que la fiche recommande, comme les poses m et l.

Ce qu'elle fait :
- A1, critère de fin des dossiers ;
- A2, `stand` et `getan`, mais l'appelant ne les fournit pas (« nicht gelesen ») ;
- A3, faits « ereignis » du serveur : « aucun appelant ne les fournit encore (lot L1) ».

Elle change donc les champs des dossiers V2 dès qu'elle est « an ». À demander à V2-TERRAIN : recommandation, et quel écran
montre A1.

**Contrôle** (rien à allumer) :

```sql
select coalesce(c.value ->> 'concept:v2_audit_terrain_1218', '(absente = AUS)') as wert from public.app_config c where c.key = 'read_from';
-- attendu : absente
```

**Retour** (seulement si elle a été allumée par erreur) :

```sql
update public.app_config set value = value - 'concept:v2_audit_terrain_1218' where key = 'read_from';
```

## 14. Les clés de correction hors de tout allumage (A12, A19, A28 de CORRECTIONS-AUDIT.md)

**Source** : ordres COORD 00:55–00:57 (DOSSIER T6 et T3-2, AUDIT-FINAL-V2-12-20.md). Fiches lues sur `reprise/pose-1218-n-essai`
@e1a1bffb40. Retenues : celles qui sont dans la pose n **et** dont la fiche dit « Empfehlung: an » (14.1 à 14.15). Les autres
attendent, avec leur raison, au § E (fin du tableau). Aucune ne touche la paie ni les projets.

**Ordre** : 14.1 à 14.11a (client seulement ; chaque écran après ses moteurs : 14.1 → 14.2, 14.4 et 14.5 → 14.6 ; 14.11a
seulement quand 2dec4196a6 est dans la pose), puis 14.12 à 14.15 (client + serveur : la migration d'abord, par COORD ; 14.15
après la correction d'ETAT-CIBLE, confiée au compte 2). Ensuite 13.5 à 13.10 et 14.17, et **14.16 en tout dernier** (décision
COORD 01:07). Les moteurs sans effet visible (14.3, 14.8, 14.9, 14.10, 14.11a) se vérifient par leur banc seulement.

### 14.1 `concept:v2_zeit_genau_1219` (client seulement ; moteur)

**Prérequis** : —.

**Ce qui change** : `zeit/genau.js` : Bezugszeit, les quatre dates d'un fait, fiabilité des sources, prévision juste. Fonctions pures ; aucun fichier de l'app ne les importe sans 14.2.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_zeit_genau_1219']) as k
where c.key = 'read_from';
-- attendu : rien d'autre à vérifier ; avant : v2_zeit_genau_1219 absente ; après : « an »
```

**À constater** : rien seule ; elle sert 14.2.

Banc : `src/modules/v2/zeit/__tests__/zeit-genau-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_zeit_genau_1219' where key = 'read_from';
```

### 14.2 `concept:v2_ecran_zeit_1219` (client seulement ; après 14.1)

**Prérequis** : `concept:v2_zeit_genau_1219` (14.1) et l'hôte `concept:v2_ecran_wochenplan_1217` (pose l reste B.4).

**Ce qui change** : `ansicht/zeit/V2ZeitBand.jsx` : dans la bande Wochenplan V2, la Bezugszeit permanente, les quatre dates d'un fait et la prévision juste. Une des deux clés absente → l'élément de l'hôte tel quel.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_ecran_zeit_1219', 'concept:v2_zeit_genau_1219', 'concept:v2_ecran_wochenplan_1217']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : v2_ecran_zeit_1219 absente ; après : « an »
```

**À constater** : dans le Wochenplan V2, la bande « Zeit ». Wochenplan V2 éteint : rien. (Texte « (Europe/Berlin) » à corriger : n°72, lot LANGUE de C.)

Banc : `src/modules/v2/ansicht/zeit/__tests__/ecran-zeit-1219.test.jsx`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_ecran_zeit_1219' where key = 'read_from';
```

### 14.3 `concept:v2_zeit_audit13_1219` (client seulement ; moteur sans écran)

**Prérequis** : — (complète 14.1).

**Ce qui change** : `zeit/audit13.js` : Zeitschnitt de la liste (13.1), suites de l'état des sources (13.3), erreur de prévision par horizon (13.4). Aucun fichier de l'app n'importe `audit13.js` : **aucun effet visible**.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_zeit_audit13_1219']) as k
where c.key = 'read_from';
-- attendu : rien d'autre à vérifier ; avant : v2_zeit_audit13_1219 absente ; après : « an »
```

**À constater** : rien.

Banc : `src/modules/v2/zeit/__tests__/zeit-audit13-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_zeit_audit13_1219' where key = 'read_from';
```

### 14.4 `concept:v2_messen_1219` (client seulement ; moteur)

**Prérequis** : —.

**Ce qui change** : `messen/` : l'intérêt pour Josan (concept 18.6) ; sans fait lu, chaque indicateur reste « nicht gemessen ». Rien n'est écrit.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_messen_1219']) as k
where c.key = 'read_from';
-- attendu : rien d'autre à vérifier ; avant : v2_messen_1219 absente ; après : « an »
```

**À constater** : rien seule ; elle sert 14.6.

Banc : `src/modules/v2/messen/__tests__/nutzen-18-6.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_messen_1219' where key = 'read_from';
```

### 14.5 `concept:v2_niveau4_1219` (client seulement ; moteur)

**Prérequis** : —.

**Ce qui change** : `autonomie/niveau4.js`, `ausfuehrung/nachweis.js` : le niveau 4 observé par famille (14.5) et la preuve de chaque ligne (14.7). Aucun écran ne les importe sans 14.6 ; l'étape de paie ou d'argent n'a que son titre.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_niveau4_1219']) as k
where c.key = 'read_from';
-- attendu : rien d'autre à vérifier ; avant : v2_niveau4_1219 absente ; après : « an »
```

**À constater** : rien seule ; elle sert 14.6.

Banc : `src/modules/v2/autonomie/__tests__/niveau4-1219.test.js`, `src/modules/v2/ausfuehrung/__tests__/nachweis-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_niveau4_1219' where key = 'read_from';
```

### 14.6 `concept:v2_ecran_nutzen_1219` (client seulement ; après 14.4 et 14.5)

**Prérequis** : `concept:v2_pilot_1219` (l'écran « Pilot », hôte), `concept:v2_messen_1219` (14.4), `concept:v2_niveau4_1219` (14.5).

**Ce qui change** : dans l'écran Pilot de la Geschäftsführung : les cartes « Nutzen für Josan » (18.6) et « Stufe 4 je Familie » (14.5). Profil autre que chefin/master, ou une clé absente → l'hôte tel quel.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_ecran_nutzen_1219', 'concept:v2_pilot_1219', 'concept:v2_messen_1219', 'concept:v2_niveau4_1219']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : v2_ecran_nutzen_1219 absente ; après : « an »
```

**À constater** : dans Pilot (GF), les deux cartes ; sans lecteur réel, « nicht gemessen » / « nicht gelesen ». Pilot éteint : rien.

Banc : `src/modules/v2/ansicht/nutzen/__tests__/ecran-nutzen-1219.test.jsx`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_ecran_nutzen_1219' where key = 'read_from';
```

### 14.7 `concept:v2_vergleich_1219` (client seulement ; moteur)

**Prérequis** : —.

**Ce qui change** : `vergleich/` : comparaison V1 ↔ V2 sur la même population, registre des différences (R11, concept 17.3/17.4). Lecture seule ; seul `ansicht/pilotprofil/ProfilPilot.jsx` l'importe (sous `concept:v2_pilot_profil_1219`, § 8).

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_vergleich_1219', 'concept:v2_pilot_profil_1219']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : v2_vergleich_1219 absente ; après : « an »
```

**À constater** : seulement avec § 8 allumée.

Banc : `src/modules/v2/vergleich/__tests__/vergleich-r11-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_vergleich_1219' where key = 'read_from';
```

### 14.8 `concept:v2_audit_14_15_1219` (client seulement ; moteur sans écran)

**Prérequis** : —.

**Ce qui change** : variante recalculée = nouvelle version chaînée (14.2), alternative concrète à un conflit de réservation (14.3), cadre en six lignes de chaque réponse (15.3). Aucun `index.js` ne ré-exporte ces ajouts : **aucun effet visible**.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_audit_14_15_1219']) as k
where c.key = 'read_from';
-- attendu : rien d'autre à vérifier ; avant : v2_audit_14_15_1219 absente ; après : « an »
```

**À constater** : rien.

Banc : `src/modules/v2/dossier/__tests__/audit-14-15-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_audit_14_15_1219' where key = 'read_from';
```

### 14.9 `concept:v2_signal_zyklus_1219` (client seulement ; moteur)

**Prérequis** : `concept:v2_signal_zustaende_1218` (« an » en prod au relevé 00:50).

**Ce qui change** : `propagation/zyklus.js` : la trace d'exécution complète le cycle d'un signal (« ausgeführt », « Ergebnis geprüft »). Son BESOIN COMPTE 1 (brancher `markenAusSpuren` dans le lecteur des marques) **n'est pas posé** : aucun fichier n'importe `zyklus.js` → **aucun effet visible**.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_signal_zyklus_1219', 'concept:v2_signal_zustaende_1218']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : v2_signal_zyklus_1219 absente ; après : « an »
```

**À constater** : rien tant que le BESOIN COMPTE 1 manque.

Banc : `src/modules/v2/propagation/__tests__/zyklus-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_signal_zyklus_1219' where key = 'read_from';
```

### 14.10 `concept:v2_events_factures_1219` (client seulement ; moteur)

**Prérequis** : —.

**Ce qui change** : `propagation/geldAuftrag.js` : lecture (SELECT seul) des événements « Rechnung » et « Auftrag geändert » (§12.1), sans montant, profils Geld seulement pour Rechnung. Aucun fichier de l'app ne l'importe → **aucun effet visible** (audit 12-16 : « sans importeur »).

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_events_factures_1219']) as k
where c.key = 'read_from';
-- attendu : rien d'autre à vérifier ; avant : v2_events_factures_1219 absente ; après : « an »
```

**À constater** : rien.

Banc : `src/modules/v2/propagation/__tests__/events-factures-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_events_factures_1219' where key = 'read_from';
```

### 14.11 `concept:v2_signal_eintraege_1219` (client seulement)

**Prérequis** : —.

**Ce qui change** : les quatre entrées de signal V2 (`lektion_revision`, `v2_falsch_bereit`, `v2_nachweis_neu_pruefen`, `team_posten_ohne_loesung`), importées dans `signale1216/signalPlan.js` (BESOIN COMPTE 1 posé dans la pose n). Côté serveur, aucune ligne `signale_v2_plan` : pas de cloche serveur.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_signal_eintraege_1219']) as k
where c.key = 'read_from';
-- attendu : rien d'autre à vérifier ; avant : v2_signal_eintraege_1219 absente ; après : « an »
```

**À constater** : dans le plan des signaux, les quatre types ; aucune paie, aucun projet.

Banc : `src/modules/v2/propagation/__tests__/signal-eintraege-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_signal_eintraege_1219' where key = 'read_from';
```

### 14.12 `v2audit:g7_vorpruefung_1218` (client + serveur)

**Prérequis** : `concept:v2_dossier_1218` (pose m) ; migration posée (ci-dessous).

**Ce qui change** : juste avant d'exécuter un dossier, les sources du diagnostic sont relues ; une source changée ou non lue → « neu prüfen », nouvelle Freigabe, aucun ordre. Le serveur refuse `zwilling_entscheidung_entscheiden` sans relecture valide de moins de 15 Minuten.

**Serveur** : migration `supabase/migrations/20261218540200_v2_dossier_vorpruefung.sql` posée **avant** la clé (COORD), inverse `supabase/rollback/20261218540200_v2_dossier_vorpruefung_inverse.sql`. Contrôle :

```sql
select proname from pg_proc where proname = 'v2_dossier_vorpruefung_an';
-- attendu : 1 ligne (migration posée) ; sinon NE PAS allumer
```

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['v2audit:g7_vorpruefung_1218', 'concept:v2_dossier_1218']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : g7_vorpruefung_1218 absente ; après : « an »
```

**À constater** : dans un dossier stocké, « Seit der Diagnose geändert: … Neue Freigabe nötig. » quand une source a changé.

Banc : `src/modules/v2/dossier/__tests__/g7-vorpruefung.test.js`, `g7-vorpruefung-pglite.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'v2audit:g7_vorpruefung_1218' where key = 'read_from';
```

L'inverse SQL n'est utile que pour retirer la migration ; la table `zwilling_entscheidung_vorpruefungen` reste (nie löschen).

### 14.13 `v2audit:k1_zweiter_1218` (client + serveur)

**Prérequis** : `concept:v2_dossier_1218` (pose m) ; migration posée (ci-dessous).

**Ce qui change** : une seconde personne responsable par dossier de décision (AUDIT §17 K1) : `zwilling_entscheidungen_meine()` rend aussi les dossiers dont je suis le second. **Écran** « Zweite Verantwortung » apporté par n° 88 (`planspiel3-a32` be1e8b1155, pas encore dans la tête `c66236039a`) ; avant sa fusion, aucun écran.

**Serveur** : migration `supabase/migrations/20261218550000_v2_dossier_zweiter.sql` posée **avant** la clé (COORD), inverse `supabase/rollback/20261218550000_v2_dossier_zweiter_inverse.sql`. Contrôle :

```sql
select proname from pg_proc where proname = 'v2_dossier_zweiter_an';
-- attendu : 1 ligne (migration posée) ; sinon NE PAS allumer
```

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['v2audit:k1_zweiter_1218', 'concept:v2_dossier_1218']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : k1_zweiter_1218 absente ; après : « an »
```

**À constater** : rien à l'écran ; le RPC répond au lieu de 55000.

Banc : `src/modules/v2/dossier/__tests__/k1-zweiter.test.js`, `k1-zweiter-pglite.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'v2audit:k1_zweiter_1218' where key = 'read_from';
```

### 14.14 `fix:v2_dossier_zwei_tabs_1218` (client + serveur)

**Prérequis** : `concept:v2_dossier_1218` (pose m) ; migration posée (ci-dessous).

**Ce qui change** : deux onglets ouverts sur le même dossier R6 : un seul choix passe ; l'ordre en double est retiré par le Nein de la Vernetzung (motif « Entscheidung inzwischen … »).

**Serveur** : migration `supabase/migrations/20261218590000_v2_dossier_zwei_tabs.sql` posée **avant** la clé (COORD), inverse `supabase/rollback/20261218590000_v2_dossier_zwei_tabs_inverse.sql`. Contrôle :

```sql
select proname from pg_proc where proname = 'v2_dossier_zwei_tabs_an';
-- attendu : 1 ligne (migration posée) ; sinon NE PAS allumer
```

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:v2_dossier_zwei_tabs_1218', 'concept:v2_dossier_1218']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : v2_dossier_zwei_tabs_1218 absente ; après : « an »
```

**À constater** : rien tant qu'un seul onglet décide.

Banc : `src/__tests__/zwei-tabs-c1/dossier-r6-zwei-tabs-pglite.test.js`, `src/modules/v2/dossier/__tests__/zwei-tabs-1218.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'fix:v2_dossier_zwei_tabs_1218' where key = 'read_from';
```

### 14.15 `zwilling:chat_ereignis_1219` (client + serveur ; après la correction d'ETAT-CIBLE)

**Prérequis** : migration posée (ci-dessous) ; **et** la clé ajoutée à `docs/schalter/ETAT-CIBLE.json` (elle y manque dans la pose n `e1a1bffb40` : banc t12 rouge, AUDIT-FINAL-V2-12-20 12-24 — à corriger par le propriétaire, compte 2).

**Ce qui change** : un message « problem » du Baustellen-Chat devient **un** fait `ereignis:chat_problem:baustelle:<hachage>` par Baustelle et par jour, par la porte existante `zwilling_ereignis_melden`. Jamais le texte du message. Monté dans `hooks/useC2Quellen.js`.

**Serveur** : migration `supabase/migrations/20261219503600_v2_chat_ereignis.sql` posée **avant** la clé (COORD), inverse `supabase/rollback/20261219503600_v2_chat_ereignis_inverse.sql`. Contrôle :

```sql
select proname from pg_proc where proname = 'zwilling_chat_ereignis_an';
-- attendu : 1 ligne (migration posée) ; sinon NE PAS allumer
```

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['zwilling:chat_ereignis_1219']) as k
where c.key = 'read_from';
-- attendu : migration posée ; avant : chat_ereignis_1219 absente ; après : « an »
```

**À constater** : pour Einsatzleiter et Projektmanager, le fait « Problem im Baustellen-Chat · TT.MM.JJJJ — Lage vor Ort klären ». Sans Schicht sûre : rien.

Banc : `src/modules/v2/kanal/__tests__/chat-ereignis-1219.test.jsx`, `chat-ereignis-503600-pglite.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'zwilling:chat_ereignis_1219' where key = 'read_from';
```

Les faits déjà écrits restent (rien n'est effacé).

### 14.17 `fix:v2_sprache_1219` (client seulement ; avant 14.16, qui reste la toute dernière)

**Prérequis** : `reprise/c-sprache-n-1218` 0a0caa03ae **dans la pose** (POSE-N n° 74) ; aucune autre clé. Fiche `docs/schalter/fix-v2-sprache-1219.md` (« Empfehlung: an »).

**Ce qui change** : les textes des moteurs ausfuehrung et autonomie (« an » en prod) en allemand correct (AUDIT-14-15 E-L1 à E-L4) : « Keine Schnittstelle des Moduls angeschlossen. », « Kein bestehender Autopilot-Schritt … », « … den bestehenden Schritt aus. », point 1 « Schritt und eigene Schutzregel ». Seul le texte change (modus, protocole, niveaux identiques). Clé lue dans `lage.karte`, aucune migration.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:v2_sprache_1219']) as k
where c.key = 'read_from';
-- attendu : rien d'autre à vérifier ; avant : v2_sprache_1219 absente ; après : « an »
```

**À constater** : là où l'exécution d'un dossier ou la prüfung d'un Autopilot-Schritt est montrée : « Schritt » au lieu de « Geste », « Schnittstelle » au lieu de « Tür ».

Banc : `src/modules/v2/ausfuehrung/__tests__/sprache-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'fix:v2_sprache_1219' where key = 'read_from';
```


## 15. Les nouvelles clés des vagues 6 à 8 (POSE-N-LISTE n° 67 à 92 ; ordre COORD 01:42)

**Source** : fiches lues au sha de chaque PRÊT (POSE-N-LISTE). La tête de la pose n lue est `c66236039a` : pour chaque clé, la
section dit si son lot y est déjà ; **sinon, ne pas l'allumer avant sa fusion**. Aucune ne touche la paie ; 15.4 **restreint** les
projets (plafond Stufe 2), elle n'en automatise aucun.

Déjà dans ce document, complétées sans nouvelle section : `concept:v2_population_1219` (§ 9) et `concept:v2_vergleich_1219` (14.7),
étendues par n° 76 (84f6d80e52 : profil inconnu → invalide, droit pilote par role_permissions) ; `v2audit:k1_zweiter_1218` (14.13),
qui a maintenant son écran (n° 88). `concept:v2_audit_12_1219` est 15.18 (après n° 114). Les clés de P (A13, A18, A22), livrées
en n° 100 (82b9389adb), sont 15.13 à 15.15 ; 15.16 ferme les orphelines A46/A48/A49/A50 ;
15.17 est la garde du bureau de DOSSIER (n° 105).

**Ordre** : 15.1 à 15.10 et 15.13 à 15.18 (client ; 15.16 après sa fusion ; **15.18 et 15.13 dans la MÊME pose, 15.18 `audit_12` d'abord**, COORD 02:20), puis 15.4, 15.11 et 15.12 dès leur migration posée ; avant 13.5–13.10, 14.17 et **14.16, qui
reste la toute dernière**.

### 15.1 `concept:v2_entscheidung_anlegen_1219` (client seulement)

**Prérequis** : `concept:v2_dossier_1218` (R6, pose m) et la Vernetzung allumée ; n° 77 (0bc4298ac0) — **dans** la tête `c66236039a`.

**Ce qui change** : dans « Mein Zwilling », la carte « Entscheidung anlegen » (`EntscheidungAnlegen.jsx`) : créer, prüfen et décider un dossier ; « Wählen: <Option> » passe par l'exécuteur unique de la Vernetzung (`stufeHandeln`) ; le responsable du mandat est « Büro », QUI et QUAND sont posés par le serveur. Profils avec le droit `ansicht.entscheidungen` (role_permissions).

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_entscheidung_anlegen_1219', 'concept:v2_dossier_1218']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : v2_entscheidung_anlegen_1219 absente ; après : « an »
```

**À constater** : pour un profil avec « Menü: Entscheidungen », la carte « Entscheidung anlegen ». Sans le droit : rien.

Banc : `src/modules/v2/ansicht/entscheidung/__tests__/entscheidung-anlegen-a2.test.jsx`, `entscheidung-anlegen-a2-chromium.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_entscheidung_anlegen_1219' where key = 'read_from';
```

### 15.2 `concept:v2_glossar_1219` (client seulement)

**Prérequis** : `concept:v2_ecran_lage_voll_1218` (la Lage complète, hôte) ; n° 92 (9855818ce0) — **pas encore** dans la tête `c66236039a` : ne pas allumer avant sa fusion.

**Ce qui change** : sous « Experte » de la Lage complète, un volet repliable « Begriffe » (`V2Glossar.jsx`) : les 26 termes du glossaire (23 du concept 19.2, 3 du kern) avec leur sens ; pointeurs corrigés (A30).

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_glossar_1219', 'concept:v2_ecran_lage_voll_1218']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : v2_glossar_1219 absente ; après : « an »
```

**À constater** : dans la Lage complète, le volet « Begriffe ». Lage complète éteinte : rien.

Banc : `src/modules/v2/ansicht/glossar/__tests__/glossar-a30.test.jsx`, `glossar-a30-chromium.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_glossar_1219' where key = 'read_from';
```

### 15.3 `concept:v2_auftrag_ein_fakt_1219` (client seulement ; moteur sans importeur)

**Prérequis** : — ; n° 85 (6aa6923afe) — **dans** la tête `c66236039a`.

**Ce qui change** : « Auftrag geändert » : un seul fait avec l'événement du serveur (id `ereignis:sperrpause:projekt:<id>`, A17) au lieu de deux. `geldAuftrag.js` n'a aucun importeur : **aucun effet visible**.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_auftrag_ein_fakt_1219']) as k
where c.key = 'read_from';
-- attendu : rien d'autre à vérifier ; avant : v2_auftrag_ein_fakt_1219 absente ; après : « an »
```

**À constater** : rien.

Banc : `src/modules/v2/propagation/__tests__/a17-auftrag-ein-fakt-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_auftrag_ein_fakt_1219' where key = 'read_from';
```

### 15.4 `concept:v2_projekte_deckel_1219` (client + serveur)

**Prérequis** : migration posée (ci-dessous) ; n° 80 (b6ba18d476) — **dans** la tête `c66236039a`.

**Ce qui change** : le contrôle de la Selbstständigkeit plafonne le domaine Projekte à la Stufe 2 (jamais « könnte von allein ») ; même plafond au serveur. Aucun autre domaine ne bouge ; Lohn reste Stufe 1, humain. Rien n'est écrit. **Restreint** les projets, n'en automatise aucun.

**Serveur** : migration `supabase/migrations/20261218600000_projekte_deckel.sql` posée **avant** la clé (COORD), inverse `supabase/rollback/20261218600000_projekte_deckel_inverse.sql`. Contrôle :

```sql
select version from supabase_migrations.schema_migrations where version = '20261218600000';
-- attendu : 1 ligne (migration posée) ; sinon NE PAS allumer
```

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_projekte_deckel_1219']) as k
where c.key = 'read_from';
-- attendu : migration posée ; avant : v2_projekte_deckel_1219 absente ; après : « an »
```

**À constater** : dans le contrôle d'admissibilité, une action Projekte au-delà de Stufe 2 dit qu'elle reste humaine.

Banc : `src/modules/v2/autonomie/__tests__/a14-a21-projekte-stufe-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_projekte_deckel_1219' where key = 'read_from';
```

### 15.5 `fix:planspiel_namen_recht_1219` (client seulement)

**Prérequis** : `concept:planspiel_1215` ; n° 82 (663250e52f) — **dans** la tête `c66236039a` ; Empfehlung écrite par n° 95 (ceb89c8169).

**Ce qui change** : dans le Planspiel, les noms des Mitarbeiter (intérieurs, Baustellen de la ville) ne s'ouvrent plus par une liste écrite à la main mais par le droit `ansicht.plan` (role_permissions, A39). Avec la table standard : le même résultat qu'AUS.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:planspiel_namen_recht_1219', 'concept:planspiel_1215']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : planspiel_namen_recht_1219 absente ; après : « an »
```

**À constater** : un rôle sans `ansicht.plan` ne voit plus de noms dans le Planspiel ; les 15 profils du bureau : inchangé.

Banc : `src/modules/planspiel1215/host/__tests__/namen-recht-a39-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'fix:planspiel_namen_recht_1219' where key = 'read_from';
```

### 15.6 `fix:schluss_veraltet_1219` (client seulement ; moteur sans appelant)

**Prérequis** : — ; n° 83 (40ade67b36) — **pas encore** dans la tête `c66236039a` : ne pas allumer avant sa fusion ; Empfehlung écrite par n° 95.

**Ce qui change** : une source périmée invalide une conclusion à condition ferme (« ungültig ») au lieu de la mettre en attente (A16, concept 13.3, `zeit/schlussFolge.js`). Aucun écran n'appelle `abhaengigeSchluesse` : **aucun effet visible**.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:schluss_veraltet_1219']) as k
where c.key = 'read_from';
-- attendu : rien d'autre à vérifier ; avant : schluss_veraltet_1219 absente ; après : « an »
```

**À constater** : rien.

Banc : `src/modules/v2/zeit/__tests__/a16-a20-quellen-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'fix:schluss_veraltet_1219' where key = 'read_from';
```

### 15.7 `fix:quellen_widerspruch_1219` (client seulement)

**Prérequis** : `concept:v2_ecran_lage_1217` pour le bandeau (A42) ; n° 83 (40ade67b36) — **pas encore** dans la tête `c66236039a` : ne pas allumer avant sa fusion ; Empfehlung écrite par n° 95.

**Ce qui change** : détecteur de sources contradictoires (A20, `zeit/widerspruch.js`) ; branché dans la Lage par A42 (`quellen/widerspruchLage.js`) : « telle personne, tel jour » comparé entre deux sources déjà chargées, aujourd'hui et 13 jours ; bandeau « Widerspruch · … · Abgleich nötig ». Aucune requête.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:quellen_widerspruch_1219', 'concept:v2_ecran_lage_1217']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : quellen_widerspruch_1219 absente ; après : « an »
```

**À constater** : dans la Lage, le bandeau Widerspruch quand deux sources se contredisent ; sinon rien.

Banc : `src/modules/v2/zeit/__tests__/a16-a20-quellen-1219.test.js`, `src/modules/v2/quellen/__tests__/widerspruch-lage-a42-1219.test.jsx` (+ chromium).

**Retour** :

```sql
update public.app_config set value = value - 'fix:quellen_widerspruch_1219' where key = 'read_from';
```

### 15.8 `planspiel:zeit_1218` (client seulement)

**Prérequis** : `zwilling:q6_konzept_1213` (les semaines du curseur, Q6) et `concept:planspiel_1215` ; n° 89 (dc0931a134) — **pas encore** dans la tête `c66236039a` : ne pas allumer avant sa fusion. Fiche **sans « Empfehlung »** : retenue sur ordre COORD 01:42 (clé AUS, bancs, ni paie ni projets).

**Ce qui change** : dans la ville du Planspiel, le Zeitregler du Leitstand : passé et Vorschau, avec bandeau permanent « Vergangenheit / Vorschau · KW nn » ; hors « Jetzt », lecture seule (aucun droit, aucun Einstellen).

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['planspiel:zeit_1218', 'zwilling:q6_konzept_1213', 'concept:planspiel_1215']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : zeit_1218 absente ; après : « an »
```

**À constater** : la barre du temps dans le Planspiel ; une autre semaine se lit en lecture seule.

Banc : `src/modules/planspiel1215/host/__tests__/zeit-1218.test.jsx`, `zeit-browser-1218.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'planspiel:zeit_1218' where key = 'read_from';
```

### 15.9 `planspiel:innen_quellen_1218` (client seulement)

**Prérequis** : `concept:planspiel_1215` ; n° 67 (0638a43359) — **pas encore** dans la tête `c66236039a` : ne pas allumer avant sa fusion. Fiche **sans « Empfehlung »** : retenue sur ordre COORD 01:42.

**Ce qui change** : à l'ouverture d'un intérieur, pour ce domaine et si le profil a la vue du lecteur, l'hôte passe la lecture de l'écran de l'app (sources jusque-là jamais reçues), avec son heure ; échec → « nicht gelesen ». Aucune écriture, aucune paie.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['planspiel:innen_quellen_1218', 'concept:planspiel_1215']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : innen_quellen_1218 absente ; après : « an »
```

**À constater** : dans un intérieur du Planspiel, des sources « gelesen » avec leur heure là où il y avait un trou.

Banc : `src/modules/planspiel1215/host/__tests__/innen-quellen-je-1218.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'planspiel:innen_quellen_1218' where key = 'read_from';
```

### 15.10 `fix:planspiel_null_1218` (client seulement)

**Prérequis** : `concept:planspiel_1215` ; n° 67 (0638a43359) — **pas encore** dans la tête `c66236039a` : ne pas allumer avant sa fusion. Fiche **sans « Empfehlung »** : retenue sur ordre COORD 01:42.

**Ce qui change** : dans les intérieurs du Planspiel, une liste vide dont la source n'a pas été lue dit « nicht gelesen » (Objekte, Abläufe, Signale, Sperren) au lieu de 0.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:planspiel_null_1218', 'concept:planspiel_1215']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : planspiel_null_1218 absente ; après : « an »
```

**À constater** : « nicht gelesen » au lieu d'un 0 quand la source manque.

Banc : `src/lib/__tests__/fix-planspiel-null-1218.test.jsx`.

**Retour** :

```sql
update public.app_config set value = value - 'fix:planspiel_null_1218' where key = 'read_from';
```

### 15.11 `fix:vernetzung_rueckgaengig_1218` (client + serveur)

**Prérequis** : migration posée (ci-dessous) ; n° 81 (a7f4755872) — **dans** la tête `c66236039a` (Empfehlung an écrite par B, A36).

**Ce qui change** : « Rückgängig » d'un ordre de la Vernetzung : réserver d'abord, défaire ensuite (deux onglets ne défont pas deux fois).

**Serveur** : migration `supabase/migrations/20261218581000_vernetzung_rueckgaengig_reservieren.sql` posée **avant** la clé (COORD), inverse `supabase/rollback/20261218581000_vernetzung_rueckgaengig_reservieren_inverse.sql`. Contrôle :

```sql
select proname from pg_proc where proname in ('zwilling_auftrag_rueckgaengig_reservieren', 'zwilling_auftrag_rueckgaengig_abschliessen');
-- attendu : 2 ligne(s)
select version from supabase_migrations.schema_migrations where version = '20261218581000';
-- attendu : 1 ligne (migration posée) ; sinon NE PAS allumer
```

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:vernetzung_rueckgaengig_1218']) as k
where c.key = 'read_from';
-- attendu : migration posée ; avant : vernetzung_rueckgaengig_1218 absente ; après : « an »
```

**À constater** : rien tant qu'un seul onglet défait.

Banc : `src/__tests__/zwei-tabs-c1/ausfuehrung-zwei-tabs.test.js`, `raccord-c1-aus-1218.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'fix:vernetzung_rueckgaengig_1218' where key = 'read_from';
```

### 15.12 `fix:selbst_rueckgaengig_1218` (client + serveur)

**Prérequis** : migration posée (ci-dessous) ; n° 81 (a7f4755872) — **dans** la tête `c66236039a`. Fiche **sans « Empfehlung »** à a7f4755872 : retenue sur ordre COORD 01:42.

**Ce qui change** : « Rückgängig » d'une Stufe de Selbstständigkeit passe la version attendue (`zwilling_selbststaendigkeit_zuruecknehmen(p_stufe, p_domaene, p_version_erwartet)`) : un second onglet ne défait pas un changement plus récent.

**Serveur** : migration `supabase/migrations/20261218580000_selbst_rueckgaengig_version.sql` posée **avant** la clé (COORD), inverse `supabase/rollback/20261218580000_selbst_rueckgaengig_version_inverse.sql`. Contrôle :

```sql
select proname from pg_proc where proname in ('zwilling_selbststaendigkeit_zuruecknehmen');
-- attendu : 1 ligne(s)
select version from supabase_migrations.schema_migrations where version = '20261218580000';
-- attendu : 1 ligne (migration posée) ; sinon NE PAS allumer
```

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:selbst_rueckgaengig_1218']) as k
where c.key = 'read_from';
-- attendu : migration posée ; avant : selbst_rueckgaengig_1218 absente ; après : « an »
```

**À constater** : rien tant qu'un seul onglet défait.

Banc : `src/__tests__/zwei-tabs-c1/selbst-stopp-zwei-tabs.test.js`, `raccord-c1-aus-1218.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'fix:selbst_rueckgaengig_1218' where key = 'read_from';
```

### 15.13 `fix:v2_eskalation_katalog_1219` (client seulement)

**Prérequis** : `concept:v2_propagation_1216` et `concept:signale_v2_1216` (les signaux V2) ; n° 100 (82b9389adb) **dans** la tête `e19e77461b` ; **dans la même pose que 15.18, juste après elle** (COORD 02:20).

**Ce qui change** : pour « Schicht ohne Besetzung » et « Schwere Meldung », le porteur (« du handelst ») et le profil d'escalade viennent du catalogue des signaux (`signalPlan.js`) au lieu du premier profil de la liste du serveur : l'escalade part à l'échéance si le porteur n'a pas réagi (A13). Aucun droit neuf, jamais la paie.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:v2_eskalation_katalog_1219', 'concept:v2_propagation_1216', 'concept:signale_v2_1216']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : v2_eskalation_katalog_1219 absente ; après : « an »
```

**À constater** : sur un signal « Schicht ohne Besetzung », le porteur est la Einsatzleitung ; à l'échéance non vérifiée, l'escalade apparaît. Signaux V2 éteints : rien.

Banc : `src/modules/v2/propagation/__tests__/audit-1219.test.js` ①.

**Retour** :

```sql
update public.app_config set value = value - 'fix:v2_eskalation_katalog_1219' where key = 'read_from';
```

### 15.14 `fix:v2_signal_was_text_1219` (client seulement)

**Prérequis** : `concept:v2_propagation_1216` et `concept:signale_v2_1216` ; n° 100 (82b9389adb) **dans** la tête `e19e77461b`.

**Ce qui change** : le champ « was » d'un signal V2 dit les titres allemands du catalogue §12.1 (« Panne », « Auftrag geändert ») au lieu des ids internes ; sans titre : « Weitere Meldung » (A18).

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:v2_signal_was_text_1219', 'concept:v2_propagation_1216', 'concept:signale_v2_1216']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : v2_signal_was_text_1219 absente ; après : « an »
```

**À constater** : dans un signal V2, « was » en allemand, sans id interne. Signaux V2 éteints : rien.

Banc : `src/modules/v2/propagation/__tests__/audit-1219.test.js` ③.

**Retour** :

```sql
update public.app_config set value = value - 'fix:v2_signal_was_text_1219' where key = 'read_from';
```

### 15.15 `fix:v2_signal_domaenen_1219` (client seulement)

**Prérequis** : `concept:v2_propagation_1216` et `concept:signale_v2_1216` ; n° 100 (82b9389adb) **dans** la tête `e19e77461b`.

**Ce qui change** : `v2Signale` prend aussi les verdicts Fahrzeug, Bett et Material de la semaine, et Büro si le Vertretungsplan est lu, avec leur domaine (A22) ; canal « still » (aucun son, aucun Push).

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:v2_signal_domaenen_1219', 'concept:v2_propagation_1216', 'concept:signale_v2_1216']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : v2_signal_domaenen_1219 absente ; après : « an »
```

**À constater** : des signaux V2 « Panne », « Fahrer fehlt », « Unterkunft weg », « Material fehlt » quand la semaine en contient. Signaux V2 éteints : rien.

Banc : `src/modules/v2/propagation/__tests__/audit-1219.test.js` ④.

**Retour** :

```sql
update public.app_config set value = value - 'fix:v2_signal_domaenen_1219' where key = 'read_from';
```

### 15.16 `fix:v2_fermeture_1219` (client seulement)

**Prérequis** : `concept:v2_ecran_lage_voll_1218` (Lage complète), `concept:v2_ecran_vergleich_1217` (Vergleich) ; lot C fermeture (4c66524113, n° 119) — **pas encore** dans la tête `e19e77461b` : ne pas allumer avant sa fusion.

**Ce qui change** : orphelines A46, A48, A49, A50 : la Lage complète a quatre groupes (blockiert · zu prüfen · fragil · bereit, « fragil » non mesuré → « nicht gemessen ») ; « gemeinsame Besetzung noch offen » seulement si le contrôle commun n'a pas tourné ; « Preis: nicht gelesen » au lieu de tout montant dans le Vergleich et le choix ; préférences Fahrzeug / Material / Projekt / Büro « nicht gelesen », jamais utilisées pour classer.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:v2_fermeture_1219', 'concept:v2_ecran_lage_voll_1218', 'concept:v2_ecran_vergleich_1217']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : v2_fermeture_1219 absente ; après : « an »
```

**À constater** : dans la Lage complète, le groupe « zu prüfen » ; dans le Vergleich, « Preis: nicht gelesen » et aucun montant. Écrans éteints : rien.

Banc : `src/modules/v2/ansicht/__tests__/fermeture-1219.test.jsx`.

**Retour** :

```sql
update public.app_config set value = value - 'fix:v2_fermeture_1219' where key = 'read_from';
```

### 15.17 `fix:v2_dossier_garde_1219` (client seulement)

**Prérequis** : `concept:v2_dossier_1218` (R6, pose m) ; n° 105 (0e636dbd78) **dans** la tête `f049a4fa31` ; « an » après la pose (COORD 01:59).

**Ce qui change** : l'écran d'exécution des décisions (Lot E, `V2Ausfuehrung.jsx`) passe la garde du bureau (`zwillingBuero`) à chaque appel serveur (A44-E) : un compte Mitarbeiter ou sans profil Büro n'appelle plus rien et lit « Entscheidungen nicht gelesen ». Le serveur refusait déjà (42501) : aucun droit neuf, aucune écriture.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:v2_dossier_garde_1219', 'concept:v2_dossier_1218']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : v2_dossier_garde_1219 absente ; après : « an »
```

**À constater** : avec un compte Büro : inchangé ; avec un compte Mitarbeiter : « Entscheidungen nicht gelesen », aucun appel. Dossier éteint : rien.

Banc : `src/modules/v2/ansicht/entscheidung/__tests__/entscheidung-garde-a44.test.jsx` ④, `src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-e.test.jsx`.

**Retour** :

```sql
update public.app_config set value = value - 'fix:v2_dossier_garde_1219' where key = 'read_from';
```

### 15.18 `concept:v2_audit_12_1219` (client seulement)

**Prérequis** : `concept:v2_propagation_1216` et `concept:signale_v2_1216` (les signaux V2) ; « an » **après la fusion de n° 114** (9430a45e28) — **dans** la tête `88ae62f970` (COORD 02:10).

**Ce qui change** : le porteur d'un signal V2 est le profil du même type de signal (p. ex. Einsatzleitung pour « Schicht ohne Besetzung ») ; la Geschäftsführung reçoit l'escalade à l'échéance. Avec n° 114 : un Arbeitsunfall ou un fait de santé prévient **toujours** la Geschäftsführung tout de suite (après la voie métier). Aucune écriture, aucun envoi neuf. **Ne jamais allumer `concept:v2_alarm_vorrang_1219`** (a463b2d3c3) : doublon (COORD 02:10).

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['concept:v2_audit_12_1219', 'concept:v2_propagation_1216', 'concept:signale_v2_1216']) as k
where c.key = 'read_from';
-- attendu : les prérequis « an » ; avant : v2_audit_12_1219 absente ; après : « an »
```

**À constater** : sur « Schwere Meldung » (Arbeitsunfall), la Geschäftsführung est parmi les destinataires dès le premier instant ; sur « Schicht ohne Besetzung », la Einsatzleitung porte le signal. Signaux V2 éteints : rien.

Banc : `src/modules/v2/propagation/__tests__/audit12-1219.test.js`, `audit12-gf-1219.test.js`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_audit_12_1219' where key = 'read_from';
```

## 16. LIVRAISON COMPLÈTE § B — périmètre C : clés de moteur sans écran (ordre du Chef 02:20 ; COORD 02:19)

**Source** : `LIVRAISON-COMPLETE.md` § B (relevé 02:20, code de prod `cff1236f3d`). Périmètre C : `fix:*`, `perf:*`,
`tagesbericht:*`, `netz:*`, `zwilling:*`, `autopilot:selbst_1214`, `autopilot:ln_1214` (+ ce que fait `autopilot:geld_1214`).
Chaque clé a été cherchée dans `src/`, `supabase/` et `docs/schalter/` de `cff1236f3d` (fichiers de paie exclus de la lecture).
**Résultat : 3 clés à allumer ici (16.1 à 16.3) + `perf:lauf_worker_1218` (14.16, toujours la dernière).** Les 34 autres
ne s'allument pas : la raison de chacune est au tableau « 16.4 hors liste » ci-dessous. Aucune de ces clés ne lit la paie ;
aucune migration n'est requise pour 16.1 à 16.3 (client seulement). Pas d'écran neuf : la vérification CSS du § B est
remplacée par les bancs AUS/AN (règle du § B pour C).

**Ordre** : 16.1, 16.2, 16.3 (indépendantes, client), après le § 15 ; puis 14.16 en tout dernier.

### 16.1 `fix:zeit_berlin_ma_1218` (client seulement)

**fait 02:31Z prod** — allumée en staging puis en prod par COORD (smoke 8/8, logs propres) ; reportée dans `docs/v2-1216/registre/read_from.json` (branche `reprise/c-registre-read-from-1219`).

**Prérequis** : — (aucune migration, aucune autre clé) ; dans la prod `cff1236f3d`.

**Ce qui change** : la Durchführung (`istFaellig` → `istFaelligBerlin`) et « Heute » du Mitarbeiter (`uhr`, `kurzTag`, « Ab morgen », « Diese Woche ») comptent l'heure et le jour de **Berlin**, quel que soit le fuseau de l'appareil. Paie : rien lu. Fiche `docs/schalter/fix-zeit-berlin-ma-1218.md`.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:zeit_berlin_ma_1218']) as k
where c.key = 'read_from';
-- attendu : rien d'autre à vérifier ; avant : zeit_berlin_ma_1218 absente ; après : « an »
```

**À constater** : sur un appareil hors de Berlin, la fin d'une Schicht et le jour affiché sont ceux de Berlin ; à Berlin : identique. **Verdict : ALLUMER.**

Banc : `src/__tests__/v2-mz-zeit-1218/zeit-berlin-ma.test.js` (AUS = règle d'hier ; AN = mêmes valeurs en UTC, Berlin, Los Angeles, Tokyo).

**Retour** :

```sql
update public.app_config set value = value - 'fix:zeit_berlin_ma_1218' where key = 'read_from';
```

### 16.2 `fix:planungspanel_1218` (client seulement)

**fait 02:31Z prod** — allumée en staging puis en prod par COORD (smoke 8/8, logs propres) ; reportée dans `docs/v2-1216/registre/read_from.json` (branche `reprise/c-registre-read-from-1219`).

**Prérequis** : — (aucune migration) ; dans la prod `cff1236f3d`.

**Ce qui change** : Planungsassistent : « Alle übernehmen » s'arrête au **premier refus** (mois clos, porte de la cellule) et le dit sous le bouton ; la porte du Zwilling est enregistrée une fois au montage (plus à chaque rendu) ; la phrase du Josan-Assistent est lue aussi quand le panneau est déjà monté. Fiche `docs/schalter/fix-planungspanel-1218.md`. Paie : rien.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:planungspanel_1218']) as k
where c.key = 'read_from';
-- attendu : rien d'autre à vérifier ; avant : planungspanel_1218 absente ; après : « an »
```

**À constater** : dans le Planungsassistent, « Alle übernehmen » sur un mois clos : « Angehalten: n / m übernommen … ». **Verdict : ALLUMER.**

Banc : `src/modules/einsatzsteuerung/__tests__/planungspanel-1218.test.jsx` (AUS = rendu de l'ancien fichier ; AN = arrêt au premier refus).

**Retour** :

```sql
update public.app_config set value = value - 'fix:planungspanel_1218' where key = 'read_from';
```

### 16.3 `netz:app_config_wache` (client seulement)

**fait 02:31Z prod** — allumée en staging puis en prod par COORD (smoke 8/8, logs propres) ; reportée dans `docs/v2-1216/registre/read_from.json` (branche `reprise/c-registre-read-from-1219`).

**Prérequis** : — (aucune migration) ; dans la prod `cff1236f3d`. La clé est lue dans la mémoire des clés de l'appareil (`v2:schalter_gemerkt`) : elle agit sur un appareil **après** sa prochaine lecture de la carte.

**Ce qui change** : une requête `/rest/v1/app_config` partie **sans session** reçoit localement le 401 des autres tables au lieu de partir au serveur (err24 prod, 42501) ; avec une session : inchangé. Fiche `docs/schalter/netz-app-config-wache.md`.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['netz:app_config_wache']) as k
where c.key = 'read_from';
-- attendu : rien d'autre à vérifier ; avant : app_config_wache absente ; après : « an »
```

**À constater** : aucun changement visible ; plus de « permission denied for table app_config » dans les journaux pour les navigateurs sans session. **Verdict : ALLUMER.**

Banc : `src/__tests__/t44-appconfig/app-config-ohne-sitzung.test.js` (EIN : 401 local sans session, 200 avec ; AUS : comme avant).

**Retour** :

```sql
update public.app_config set value = value - 'netz:app_config_wache' where key = 'read_from';
```

### 16.4 Clés du périmètre C hors liste : ne pas allumer

| clé(s) | verdict : NE PAS ALLUMER, raison |
|---|---|
| `autopilot:selbst_1214` | aucun code de prod ne la lit (seul un banc pglite la pose) : n'allume rien |
| `autopilot:ln_1214` | aucun exécuteur ne la lit (migration `20261218160000` l. 11 : les pas LN passent par la Vernetzung, B55) ; seul le catalogue du Planspiel la nomme : l'allumer afficherait un domaine actif qui n'agit pas |
| `autopilot:geld_1214` | **ce qu'elle fait** (avec `zwilling:autopilot_1214`) : carte « Geld-Autopilot » du Kraftstoff-Leitstand ; un Tankbeleg en attente est annoncé 3 jours avant sa Freigabe Lexoffice, Einspruch possible ; job serveur quotidien « Mit Lexoffice abgleichen » (lecture) ; Zuordnung Beleg → Baustelle libérée à la Prüfung. Depuis `20261214160200` l'envoi à Lexoffice n'est **jamais** automatique. C'est de l'argent : décision du Chef (§ B : « à confirmer »), ne pas allumer sans elle |
| `autopilot:lohn_1214`, `autopilot:paie_1214` | paie : jamais (ordre du Chef) |
| `fix:ma_suche_ersatz_1218` | clé de **repli** : AN remet l'ancienne recherche `MaSearch` (fiche : « ne s'allume que pour revenir à l'ancienne recherche ») |
| `perf:tout_neuf` | clé de banc (`perf-porte-1114/porte-rendu.test.js`), aucun code |
| `tagesbericht:datenschutz`, `tagesbericht:aufbewahrung_loeschen` | **verrouillées par la propriétaire** (`src/lib/gesperrteSchalter.js`, même liste dans l'Edge Function konfig) : l'app refuse de les écrire |
| `netz:testmodus_1201`, `netz:qe_saisie_1202` | **verrouillées par la propriétaire** (`gesperrteSchalter.js`) |
| `tagesbericht:ansicht`, `tagesbericht:schrift`, `tagesbericht:schriftgroesse` | pas des clés de `read_from` : réglages de l'appareil (localStorage de `MeinTagesbericht.jsx`, `tagesbericht/schrift.js`) |
| `zwilling:projekt_vorlage`, `zwilling:sim_absicht`, `zwilling:q1_regelschleife` | pas des clés de `read_from` : tiroirs sessionStorage / localStorage (`q6/weitere.js`, `q6/simAbsicht.js`, `q1Konzept/regelschleife.js`) |
| `zwilling:netz_reiter` | pas une clé : nom d'un événement du navigateur (`q6/netzReiter.js`) |
| `netz:erinnerung`, `netz:vertretung`, `netz:leitung`, `netz:gf` | pas des clés : identifiants de Fristen (paliers de relance du Netz, `fristenWirken.js` l. 161-164), réglés par `zwilling:f2b_fristen_1213` |
| `zwilling:material_klassement_1213` | **retirée** le 13.12 (fiche) : n'allume plus rien ; la ligne 135 vit sous `zwilling:q3_konzept_1213` |
| `zwilling_zeile_profile:157` | pas une clé : fragment du registre généré du Planspiel (`planspiel.gen.js`) |
| `tagesbericht:heute`, `tagesbericht:irgendwas`, `tagesbericht:p1`, `tagesbericht:p2`, `netz:0`, `netz:1`, `netz:a1`, `netz:x`, `netz:z`, `netz:unbekannt`, `zwilling:neuer_auftrag`, `zwilling:q2_konzept_1213x` | clés de banc : présentes seulement dans des `__tests__` (aucun code de prod) |

## La dernière clé (après tout le reste, § 13 à § 15 compris)

### 14.16 `perf:lauf_worker_1218` (client seulement ; en TOUT DERNIER)

**Prérequis** : tout le reste de ce document allumé, 13.5 à 13.10 compris, **et** les logs edge relevés (décision COORD 01:07).

**Ce qui change** : « Plan prüfen » ne bloque plus l'écran : le gros calcul de la semaine V2 (`lauf` → `gesamtPruefen`) part dans un Worker (`laufWorker.js`, via `laufHintergrund.js`) ; `Fortschritt.jsx` affiche tout de suite « Die Woche wird gerechnet … » ; `QuellenBand.jsx` lit en deux tranches. Même résultat qu'AUS (empreinte identique, mesures de la fiche : plus longue tâche voll 893 → 0 ms). Sans Worker ou Worker en panne : le calcul dans la page, comme AUS. Fiche sans « Empfehlung » ; allumée sur décision COORD (01:07), avec l'allumage et le retour que donne la fiche.

**Contrôle avant / après** :

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['perf:lauf_worker_1218']) as k
where c.key = 'read_from';
-- attendu : avant : perf:lauf_worker_1218 absente ; après : « an »
```

**À constater** : sur un grand Wochenplan V2, après « Plan prüfen », la bande « Die Woche wird gerechnet … » tout de suite et l'écran qui répond pendant le calcul ; le résultat identique.

Banc : `src/modules/v2/anschluss/__tests__/perf-lauf-worker-1218.test.js` ; navigateur : `node scripts/recette-r7-1218/rechnen-blockiert-nicht.mjs --trocken --cpu 1 --worker an`.

**Retour** (la clé retirée = AUS ; la fiche écrit « aus », ce qui revient au même : tout autre chose que « an » est AUS) :

```sql
update public.app_config set value = value - 'perf:lauf_worker_1218' where key = 'read_from';
```

---

## E. Clés exclues ou sans clé

| Clé | Pourquoi |
|-----|----------|
| `concept:v2_audit_18_20_1219` (c2 54ec806598) | **Prix et projets**. Elle ouvre le total simulé d'un séjour (nuits × personnes × prix par nuit, en €) et compte le périmètre des projets dans le bilan. La règle de ce lot est « aucune clé paie/projets ». Elle n'a de toute façon aucun écran et aucun lecteur réel (« nicht gemessen » partout). À décider par la Geschäftsführung avec le Geld. |
| `vernetzung:wirkung_lohn_1217` (rappel) | paie : reste AUS (`allumage-pose-l-reste.md`) |
| `concept:v2_audit16_1218` | **attend** : fiche sans « Empfehlung » (client seulement, `anschluss/audit16.js`). |
| `concept:v2_neuberechnen_1219` | **attend** : aucune fiche dans `docs/schalter` ; la clé n'existe que dans une entrée de `signale1216/signalPlan.js` (l. 365). |
| `concept:v2_terrain_l1_1218` | **attend** : fiche sans « Empfehlung » (V2-TERRAIN, client). |
| `concept:v2_ereignisse_r10_1218` (R10), `concept:v2_befund_l2_1218` (L2), `concept:v2_erinnerung_sofort_1218` (L3) | **attend** : la raison d'`allumage-pose-m.md` l. 24 tient toujours — aucune des trois fiches n'a d'« Empfehlung » à e1a1bffb40. S'y ajoutent : L3 retire le rappel même quand la réponse porte sur une version dépassée (AUDIT-FINAL-V2-12-20, ERREUR 12-33) ; R10 et L2 ne voient aucun verdict véhicule/matériel, le flux réel forçant `domaene: "personal"` (12-07, 12-09). Serveur : migrations `20261218500000`, `20261218525000`, `20261218520000`. |
| `concept:v2_nutzen_1219` (nom de la liste T6) | **sans clé** : aucune clé de ce nom dans la pose n ; l'écran « Nutzen » est `concept:v2_ecran_nutzen_1219` (14.6). |
| `concept:v2_audit_terrain_1218` | voir 13.11 : reste éteinte (COORD 00:51, question posée au compte 2). |
| `concept:v2_alarm_vorrang_1219` | **jamais** (COORD 02:10) : doublon de 15.18 `concept:v2_audit_12_1219` (a463b2d3c3) ; ni allumer ni fusionner. |

Deux demandes n'ont pas donné de clé :
- **DOSSIER G1–G6 (e7277e3c01)** : ce commit ajoute un banc de cohérence pour G1, G2, G4 et G5 (« aucun moteur recâblé ») et 3
  pointeurs du glossaire. Il n'apporte **aucune clé**. Les deux clés du lot DOSSIER, `v2audit:g6_wohnort_1218` et
  `v2audit:g3_messung_1218`, sont déjà dans `allumage-pose-m.md` (§ 8 et § 11).
- **MZ E/F** : poussés ensuite sur `reprise/v2-mz-lotc-1218` (E 6f1e79cb0b, F 48b34b50f5). **Aucune clé neuve** : ils étendent
  `concept:v2_warum_1218` (§ 10).

---

## Ce que ce document ne fait pas

- Il n'allume rien et ne lit pas la prod.
- Les fiches sont lues sur les branches des fenêtres, **avant** la pose n. Si la pose n change une clé ou une fiche, relire la
  fiche posée avant d'allumer.
- Sans trafic dans la fenêtre, un contrôle « après » vide se dit « non mesuré », jamais « 0 erreur, donc bon ».
