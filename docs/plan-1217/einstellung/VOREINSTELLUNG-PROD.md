# VOREINSTELLUNG-PROD — ce qui doit être réglé pour que l'app « marche toute seule » (sauf paie et projets)

Demande de COORD (19.12, 01:32), ordre du Chef : tout doit être réglé pour marcher automatiquement, **sauf la paie et les
projets**. Inventaire en **LECTURE SEULE** du code de prod `89ca6594d4` (migrations + `src/`) par DOSSIER. **Rien n'a été écrit
en prod ni en staging : COORD exécute.** Aucun fichier de paie ouvert (règle du lot). Acteur : tout le SQL tourne en
`service_role` (`auth.uid()` nul) ; quand la RPC note un acteur, la colonne reste `null` et `von_profil = 'voreinstellung_1219'`.

## 0. D'abord lire la prod (aucune valeur de prod n'est connue ici)
Chaque bloc SQL ci-dessous n'écrit **que là où il manque** (idempotent). Mais avant de lancer, COORD lance les SELECT des
sections « Incertitudes » (A U1–U3, B 1–6, C 1–7) : ils disent si le réglage manque vraiment et si ses clés `read_from` sont
« an ». Un réglage dont la clé est AUS ne change rien tant que la clé reste AUS.

## 1. Le tableau court

| Réglage | Vide = | À régler | SQL |
|---|---|---|---|
| `zwilling_vertretung` | « Vorschlag … keine » | **réglé 01:35 par COORD** | — |
| `zwilling_selbststaendigkeit` | tout au niveau 2 (proposer seulement) | **oui** si vide : global 4 **et** projekte 2 (ensemble, ou rien) | B |
| `zwilling_autonomie` | proposer seulement | **oui** pour les lignes sans réglage, niveau = plafond (≤ 4), **hors paie et hors Projekte** | B |
| `zwilling_ablauf_stufe` | proposer seulement | **oui** pour les Abläufe sans ligne, niveau = plafond, **hors paie, Projekte, Nachtrag** | B |
| `netz_motor_einstellungen` | testmodus, niveau 1 : tout simulé | **oui**, par `select public.netz_echt_anwenden();` (décision de la propriétaire du 02.12), après U1/U2 | A |
| `netz_motor_einstellungen` / `netz_echt_entscheidung` / `netz_pause_fragt` (ligne `id=1`) | — | seulement si la ligne 1 manque | A |
| `tagesbericht_fristen` | aucune échéance | **oui**, 3 règles Q-E (la 4e, « Altfälle-Liste » de `projekt_altlasten_steuer`, **retirée** : Projekte, à la propriétaire) | C |
| `tagesbericht_netz_uhr.edge_url` | l'horloge n'appelle rien | **oui** si NULL ; **+ le secret Vault `netz_vorschlaege_schluessel`** (pas dans le SQL) | C |
| `netz_signal_schwellen`, `netz_signal_regler`, `netz_signal_kanaele`, `netz_eskalation_ketten`, `netz_eskalation_verantwortung`, `netz_motor_stufen` | défauts du code (marche) | non | — |
| `app_config` (délais, seuils, escalade LN, Kraftstoff, notation, `netz_frist_mindest`), `state:*_regeln` | défauts du code | non | — |
| `netz_schutz_klassen` | tout « neu », plafonné à 1 | **NE PAS régler à la main** : 66 lignes de paie, 88 de planification ; si vide, rejouer tel quel le bloc ② de `20261202000480` (décision M3) | — |
| `netz_verteilung_versionen`, `netz_profil_verteilung_versionen` | la proposition s'affiche | **NE PAS** : propositions fermées, à « Übernehmen » par la Leitung ; touchent Lohn et Projekte | — |
| `tagesbericht_funktion_abteilungen` | Aufträge refusés | **bloqué** : le code ne propose aucune correspondance → décision GF | — |
| `zwilling_vertretung_recht` | — | non (journal de droits ; `fix:vertretung_recht_1217` + appel quotidien = décision propriétaire/COORD, car cela donne des droits) | — |
| `zwilling_stufe5` (min/max) | — | aucune proposition du code → décision GF | — |
| `autopilot_terrain_1214:meldung_gf` | éteinte | **non** : la propriétaire a dit « Non pour l'instant » | — |
| `projekt_soll_*`, `ln_mail_einstellungen`, clés de paie (`pausenregeln`, `zuschlaege`, `arbzg`, …), `state:notation` | — | **NE PAS RÉGLER** (paie / projets) | — |

## 2. Ordre d'exécution proposé
1. Les SELECT d'incertitude (lecture). 2. B `zwilling_selbststaendigkeit` (avant les deux autres : la ligne `projekte` = 2
protège les Projekte). 3. B `zwilling_autonomie`, puis B `zwilling_ablauf_stufe` (chaque bloc en une transaction, avec la
sauvegarde pour l'inverse auto-max). 4. A : si U1 montre `testmodus = true` et U2 toutes les clés prérequises « an »,
`select public.netz_echt_anwenden();` — la fonction refuse seule (55000, avec le nom de la clé) si une condition manque ; elle
exige `netz:echtbetrieb_freigabe` (« testmodus=false erst nach der schriftlichen Entscheidung ») : la décision écrite du 02.12
est citée par la fonction elle-même. 5. C `tagesbericht_fristen` (3 règles), C `edge_url` + secret Vault.

## 3. Ce qui reste à la propriétaire
- Q-E « Altfälle-Liste » (fonction `projekt_altlasten_steuer`) : Projet ou bureau ?
- `tagesbericht_funktion_abteilungen` : quelle Abteilung pour chaque fonction ?
- `zwilling_stufe5` : bornes min/max.
- `zwilling_vertretung_recht` : accorder les droits de Vertretung automatiquement chaque jour ?
- `autopilot_terrain_1214:meldung_gf` : toujours non ?
- B incertitude 4 : si l'auto-max a déjà monté des Projekte au niveau ≥ 3, à lui signaler (aucun SQL proposé).

---

## Annexe A — famille `netz_*` : table vide = ça marche, ou rien ne se passe ?

Source : copie de la prod `89ca6594d4`, `prod 89ca6594d4 (copie locale)`. Lecture seule. Les migrations dont le nom contient « lohn » n'ont pas été lues, ni aucun fichier de paie.
Chemins cités : `M/` = `supabase/migrations/`, `S/` = `src/`. Pour chaque fonction, c'est la dernière migration qui la définit (ordre des noms de fichier) qui fait foi.

**Règle générale (vraie pour toutes les tables ci-dessous).** Chaque réglage est gardé par une clé `app_config.read_from[...]`. Une clé absente vaut AUS. La clé n'a d'effet qu'avec la valeur exacte `"an"`. **Aucune clé n'est « an » par défaut.** Quand une clé est AUS, les RPC lèvent 55000 et le moteur garde son comportement d'avant.

---

### netz_motor_einstellungen  (avec netz_motor_einstellungen_verlauf)
- **Vide :** les défauts du code s'appliquent, mais ces défauts gardent le réseau en **TEST**. Concrètement, **rien ne s'exécute** : tout est « simuliert ».
  - La migration crée elle-même la ligne `id = 1` avec `werte = '{}'` (M/20261201001000_netz_motor_grund.sql:75).
  - `netz_motor_werte()` fusionne `netz_motor_standard() || werte` (M/20261201001000:254-268). Un `werte` vide donne donc les défauts.
  - `netz_motor_testmodus()` rend vrai tant que `testmodus` n'est pas exactement `false` (M/20261201001000:275-283).
  - Si la ligne `id = 1` **manque**, la lecture marche encore (coalesce), mais toutes les écritures échouent :
    - `netz_motor_einstellungen_setzen` → PT409 (version null) (M/20261202000510:211-214) ;
    - `netz_echt_anwenden` → 55000 « Einstellungen fehlen » (M/20261202000510:295-298) ;
    - `netz_pause_fragt_setzen` → 55000.
- **Proposé par le code :**
  - Défaut serveur `netz_motor_standard()` (M/20261201001500_netz_motor_schutz_einstellungen_3.sql:26-45) :
    - `testmodus=true`, `einspruch_stunden=24`, `stufe_max=3` ;
    - `stufen_standard={schliessen:1, erinnern:1, starten:1, weitergeben:1}` ;
    - `paliers={erinnerung:1, vertretung:2, leitung:3, gf:5}` ;
    - `leitung_funktion='einsatzleitung'`, `max_aktionen_pro_lauf=25`, `max_glocken_pro_lauf=10`, `max_glocken_pro_empfaenger_tag=3` ;
    - `schritt_ende={}`, `schutz_extra=[]`.
  - Copie côté client : S/lib/zwilling/reglerSimulation.js:104-107.
  - Proposition « réel » = **la décision écrite de la propriétaire du 02.12**, en constante dans `netz_echt_anwenden()` : `c_werte = {"testmodus": false, "stufe_max": 3, "stufen_standard": {"schliessen":3, "erinnern":3, "starten":3, "weitergeben":3}}` (M/20261202000510_netz_echt_anwenden_2.sql:243).
  - Le niveau 3 par défaut ne s'applique **QUE** si les trois conditions de `netz_echt_standard_frei()` sont réunies (M/20261202000510:81-94) :
    1. `netz_echt_entscheidung.version` n'est pas null ;
    2. une ligne `netz_steuerung_versionen` existe au même numéro de version que les réglages, avec le même `stufen_standard` ;
    3. la clé `netz:schutz_erweitert_1202` est « an ».

    Une écriture SQL faite à la main sans ces conditions reste plafonnée à 1 (R5, `netz_motor_stufe` M/20261214120100_autopilot_netz.sql:239-241 et 263-265). **On ne règle donc pas cette table par UPDATE : on passe par la RPC.**
  - `schritt_ende` vide : quand `netz:schritt_ende_1204` est « an », une étape née du moteur sans réglage prend la condition de fin du catalogue. C'est `netz_schritt_ende_katalog()`, 21 conditions (M/20261204201990_netz_schritt_ende_greffe.sql:56-86), lue dans `netz_motor_ticken` (M/20261208022000_netz_dossier_frist_vorgaenger.sql:364-365). Ce cas marche donc sans rien saisir.
- **Paie/Projets :**
  - Le réglage global ne touche pas la paie : `netz_motor_stufe` ramène la paie à 0, ou à 1 sous `netz:echt_alles_1202`.
  - L'autopilote exclut `paie`, `neu` et les Abläufe Projekte (M/20261214120100:266-272).
  - Le catalogue `schritt_ende` contient des étapes de paie et de Projekte (`abwesenheit_ersatz#1/#3`, `nachtrag#4/#5`, `neue_baustelle#1/#4`). Elles restent sous leur niveau ≤ 1 : à ne pas saisir à la main.
- **Clés :** toutes absentes (AUS) par défaut.
  - `netz:motor_1201` (le moteur tourne).
  - `netz:stufen_1201` (niveaux 2 et 3 permis).
  - `netz:testmodus_1201` doit **ne pas** être « an ».
  - `netz:steuerung_1201`, `netz:schutz_erweitert_1202`, `netz:echtbetrieb_freigabe`, `netz:echt_anwenden_1202` : exigées par `netz_echt_anwenden` (M/20261202000510:250-280).
  - Option : `zwilling:autopilot_1214`, avec le domaine Abläufe ≥ 4.
- **À régler : oui**, à deux conditions :
  - vérifier d'abord (requête U1 en bas) que la décision n'est pas déjà appliquée ;
  - régler par la **RPC idempotente**, pas par un INSERT.

  La RPC écrit elle-même :
  - `netz_motor_einstellungen_verlauf` : l'ancienne ligne ;
  - `netz_motor_einstellungen` : version + 1, `geaendert_von = null`, `grund` = texte de la décision ;
  - `netz_steuerung_versionen` : `art 'anwenden'`, `wer 'Eigentümerin, schriftliche Entscheidung 02.12'`, `geaendert_von null`, `simulation_bericht` ;
  - `netz_echt_entscheidung` : version, date.

  Elle ne fait rien si la décision a déjà été appliquée (`schon_angewendet`). En service_role, `auth.uid()` est null, et la RPC n'en a pas besoin (acteur = null par construction).
```sql
-- (a) la ligne unique, si elle manque (copie exacte de M/20261201001000:75)
insert into public.netz_motor_einstellungen (id) values (1) on conflict (id) do nothing;
insert into public.netz_echt_entscheidung (id) values (1) on conflict (id) do nothing;   -- M/20261202000500:84
-- (b) la décision du 02.12, une seule fois (idempotente). Prérequis : les clés read_from ci-dessus à "an",
--     netz:testmodus_1201 absente. Sinon 55000 avec le nom de la clé qui manque : rien n'est écrit.
select public.netz_echt_anwenden();
```

### netz_motor_stufen
- **Vide :** les défauts du code s'appliquent, et ça marche. Sans ligne, `netz_motor_stufe` prend `stufen_standard[aktion]` (M/20261214120100:213-241).
  - Les lignes servent seulement à des exceptions : une précision par Ablauf, étape ou signal, ou un 0 = « aus ».
  - Avec les défauts de base, tout est niveau 1 (le réseau propose). Après `netz_echt_anwenden()` (voir ci-dessus), tout ce qui est classé « frei » passe au niveau 3.
- **Proposé par le code :**
  - La proposition `netz_stufe3_vorschlag()` (M/20261204200320) ne fait que **remonter à 3 les lignes existantes** à 1 ou 2. Avec une table vide, elle n'a rien à proposer.
  - La table n'a pas de valeur par défaut propre.
- **Paie/Projets :** un déclencheur plafonne à 1 tout élément sous garde-fou (M/20261201001000:350-369, puis 20261202000520:643-660). Aucune ligne à écrire.
- **Clés :** `netz:stufen_1201`, et `netz:stufe3_vorschlag_1204` pour la proposition.
- **À régler : non.**

### netz_schutz_klassen  (avec netz_schutz_klassen_verlauf)
- **Vide :** **l'automatisme reste inerte.**
  - Sous `netz:schutz_erweitert_1202 = an`, un élément non classé vaut `neu` (M/20261202000480_netz_schutz_erweitert.sql:13-18). `netz_motor_stufe` le plafonne alors à ≤ 1, et l'autopilote ne promeut jamais `neu` (M/20261214120100:248-253, 267).
  - Avec la clé AUS, la table n'est pas lue (règle des mots d'avant).
  - La migration la **pré-remplit** elle-même : 489 lignes, soit 53 Abläufe, 251 étapes et 185 signaux, avec `on conflict do nothing` (M/20261202000480:126-616).
  - Répartition : frei 67, geld 122, kunde 86, **paie 66**, person 36, **plan 88**, signatur 19, unumkehrbar 5.
- **Proposé par le code :** ce pré-remplissage même. Les empreintes (`fingerabdruck` = md5 du nom ou de « funktion|titel ») datent du modèle prod du 28.11. Une étape renommée depuis redevient `neu`.
- **Paie/Projets :** **OUI**. Le bloc classe des éléments `paie` et `plan`.
- **À régler : NE PAS RÉGLER à la main.**
  - Si la table est vide en prod (requête U3), le seul geste correct est de rejouer le bloc ② de la migration tel quel (M/20261202000480:126-616) : c'est une décision M3.
  - Sinon, les reclassements passent par `netz_schutz_einstufen` (Leitung).
  - Pas de SQL ici.

### netz_signal_schwellen  (avec netz_signal_schwelle_versionen)
- **Vide :** les défauts du code s'appliquent, et ça marche. `netz_signal_schwelle_von()` rend 0 = « aucune attente » (M/20261204100000_netz_signal_schwelle.sql:126-135). La porte du moteur ne retient rien (M/20261204100000:296-305).
- **Proposé par le code :** **aucune constante.**
  - Les propositions viennent de la mesure (`quelle` lernen/entlastung, calculée dans le navigateur).
  - L'écran affiche « keine » pour 0 (S/modules/tagesbericht/components/SignalSchwelleTeil.jsx:25).
- **Paie/Projets :** non. Seuls les signaux `glocke:*` et `ereignis:*` sont concernés.
- **Clé :** `zwilling:signal_schwelle_1204`.
- **À régler : non.**

### netz_signal_regler  (avec netz_signal_regler_versionen)
- **Vide :** les défauts du code s'appliquent, et ça marche. Sans ligne, ou si la clé est AUS, `netz_signal_regler_tage()` et `_prio()` rendent le standard du catalogue (M/20261204200700_netz_signal_regler.sql:147-193). Les gardiens serveur (M/20261205101300_fuhrpark_signal_regler_nach_lot2.sql:79, 179, 258, 324) et navigateur (M/20261204202210) gardent alors la règle d'avant.
- **Proposé par le code :** `netz_signal_regler_katalog()` (M/20261204200700:90-108).

  | Signal | Paliers (jours) | Priorités | Réglable |
  |---|---|---|---|
  | `fahrzeug_tuev_laeuft_ab` | 60 / 30 / 7 | info / wichtig / kritisch | oui |
  | `fuehrerschein_laeuft_ab` | 60 / 30 / 7 | info / wichtig / kritisch | oui |
  | `beleg_fehlt` | 3 / 7 / 14 | — | non (`kraftstoff_geld`) |
  | `material_rueckgabe_ueberfaellig` | 7 | — | non |

  Côté client : S/modules/tagesbericht/signalRegler.js:27-43.
- **Paie/Projets :** non. `beleg_fehlt` est de l'argent (Kraftstoff) et reste verrouillé.
- **Clé :** `zwilling:signal_regler_1204`.
- **À régler : non.**

### netz_signal_kanaele  (avec netz_signal_kanal_versionen)
- **Vide :** les défauts du code s'appliquent, et ça marche. `netz_signal_kanal_zeile('*')` rend `{kanal:'glocke', ruhe:'keine', digest_stunde:7, wochenende:false}`, et chaque type de signal rend `standard` (M/20261204200800_netz_signal_kanal.sql:190-203). `netz_signal_kanal_von()` en tire : cloche tout de suite, sans heures calmes (M/20261204200800:272-300).
- **Proposé par le code :** les mêmes valeurs. Côté client : S/modules/tagesbericht/signalKanal.js:117-118. Aucune autre proposition.
- **Paie/Projets :** non.
- **Clé :** `netz:signal_kanal_1204`.
- **Runtime, pas des réglages :** `netz_signal_kanal_zustellung` et `netz_signal_kanal_uhr`.
- **À régler : non.**

### netz_eskalation_ketten  (avec netz_eskalation_versionen)
- **Vide :** les défauts du code s'appliquent, et ça marche.
  - Sans chaîne, l'escalade suit `netz_motor_werte().paliers` : 1 / 2 / 3 / 5 jours ouvrés pour Erinnerung, Vertretung, Leitung, GF (M/20261208022000:543-545).
  - `netz_eskalation_ketten()` ne lit que les lignes présentes : `coalesce(ks.kette, ka.kette) is not null` (M/20261214121100_netz_woerter_schnell.sql:105-110).
- **Proposé par le code :** aucune constante. Les propositions de chaîne viennent de la mesure (`eskalationVorschlaege`, lot L).
- **Paie/Projets :** une chaîne sur une étape non « frei » ne garde que erinnerung et leitung. Sans objet si la table est vide.
- **Clé :** `zwilling:eskalation_1204`.
- **À régler : non.**

### netz_eskalation_verantwortung  (avec netz_eskalation_verantwortung_versionen)
- **Vide :** les défauts du code s'appliquent, et ça marche. Le palier 3 sonne le porteur de `leitung_funktion` (défaut `einsatzleitung`) : `netz_verantwortung_empfaenger()` rend `p_gestern` tel quel (M/20261204201320_netz_verantwortung.sql:190-209). L'appel est dans `netz_motor_ticken` (M/20261208022000:556, 622).
- **Proposé par le code :** **aucune** valeur par Ablauf.
- **Paie/Projets :** la liste blanche limite un Ablauf non « frei » à ses propres fonctions. Pas de SQL proposé.
- **Clés :** `zwilling:eskalation_1204` **et** `zwilling:eskalation_verantwortung_1204`, plus `netz_verantwortung_motor()` = vrai.
- **À régler : non.**

### netz_funktion_last  (avec netz_funktion_last_versionen)
- **Vide :** 0 = aucune limite. **Aucun lecteur** : le moteur ne lit pas cette table (M/20261204200900_netz_funktion_last.sql:13-16 et 115-125). Seul le jumeau l'affiche.
- **Proposé par le code :** aucune valeur. L'écran propose « keine » (S/modules/tagesbericht/components/FunktionReglerKarte.jsx:171).
- **Paie/Projets :** non.
- **Clé :** `zwilling:funktion_regler_1204`.
- **À régler : non.**

### netz_pause_fragt  (avec netz_pause_fragt_verlauf)
- **Vide :** c'est l'état « pas de pause », pas un réglage.
  - La migration pose la ligne `id = 1` (`aktiv=false`) (M/20261204201110_netz_pause_fragt.sql:33).
  - **Si la ligne manque**, ⏸ baisse quand même `stufe_max` à 1, mais l'`update … where id = 1` ne touche aucune ligne (M/20261204201110:180). La pause n'est alors pas enregistrée, et ▶ ne peut pas la lever proprement.
- **Proposé par le code :** sans objet.
- **Paie/Projets :** non.
- **Clé :** `netz:pause_fragt_1204`.
- **À régler : non**, sauf si la ligne 1 manque (requête U3). Réparation (copie de la migration) :
```sql
insert into public.netz_pause_fragt (id) values (1) on conflict (id) do nothing;
```

### netz_steuerung_freigaben
- **Vide :** c'est l'état normal. Ce sont des jetons à usage unique, écrits puis consommés dans la même transaction par `netz_steuerung_anwenden/zurueck` (M/20261201003400_netz_steuerung_4.sql:48-102). **Runtime, pas un réglage.**
- **À régler : non.**

### netz_steuerung_versionen  (le journal de netz_motor_einstellungen et netz_motor_stufen)
- **Vide :** journal sans version.
  - Le premier geste pose lui-même l'« ausgangslage » (M/20261201003100_netz_steuerung.sql:203-219).
  - **Mais** le niveau 3 par défaut exige une ligne au numéro de `netz_motor_einstellungen.version` (`netz_echt_standard_frei`, voir plus haut).
  - Ne rien insérer à la main : `netz_echt_anwenden()` écrit la bonne ligne.
- **Paie/Projets :** non.
- **À régler : non (directement).** Voir `netz_motor_einstellungen`.

### netz_reglage_versionen  (réglages « Frist » et « Träger » d'une étape)
- **Où vit le réglage :** dans `tagesbericht_ablaeufe.schritte[].frist_werktage` et `funktion_id`.
  - L'écriture passe par `netz_reglage_schreiben` → `tagesbericht_ablauf_schreiben` (M/20261203100000_netz_reglage.sql:147-170).
  - Sous `hotfix:frist_eine_1216`, la Frist est aussi recopiée dans `zwilling_frist` (M/20261216110200_frist_eine_quelle.sql).
- **Vide :** aucun changement fait par le Cockpit. Les Fristen du modèle s'appliquent. Ça marche.
- **Proposé par le code :** aucune constante. Les propositions viennent de la mesure (zwillingLernenKomplett.js).
- **Paie/Projets :** un Träger de paie ou d'argent est refusé (`netz_reglage_schutz`).
- **Clés :** `zwilling:rejeu_reglage_1203` (et `hotfix:frist_eine_1216`).
- **À régler : non.**

### netz_schritt_steuerung_versionen  (réglages « ordre », « classement » et « condition de fin » d'une étape)
- **Où vit le réglage :**
  - l'ordre dans `tagesbericht_ablaeufe` ;
  - le classement dans `netz_schutz_klassen` ;
  - la condition de fin dans `netz_motor_einstellungen.werte.schritt_ende`, par `netz_steuerung_anwenden` (M/20261204201000_netz_schritt_steuerung.sql:12-13 et 680-706).
- **Vide :** aucun changement. Pour la condition de fin, le catalogue s'applique de lui-même sous `netz:schritt_ende_1204` (voir `netz_motor_einstellungen`). Ça marche.
- **Proposé par le code :** `netz_schritt_steuerung_ende_katalog()`, 21 conditions (M/20261204201000:666-675). Côté client : `ENDE_KATALOG` (S/modules/tagesbericht/schrittSteuerung.js:28).
- **Paie/Projets :** le catalogue contient de la paie (`abwesenheit_ersatz`) et des Projekte (`nachtrag`, `neue_baustelle`). Ne rien écrire.
- **Clés :** `zwilling:schritt_steuerung_1204` et `netz:schritt_ende_1204`.
- **À régler : non.**

### netz_verteilung_versionen  (« Verteilung » T16)
- **Où vit le réglage :** ce n'est pas un réglage mais une **proposition fermée, à appliquer une seule fois**.
  - `netz_verteilung_liste()` contient 18 étapes, 9 Aufgaben, 17 Vertretungen et 2 Abteilungen (M/20261204200500_netz_verteilung.sql:97-161).
  - Elle s'écrit par les portes `tagesbericht_ablauf_schreiben`, `tagesbericht_stamm_schreiben`, `tagesbericht_auftrag_abteilung_setzen` et `netz_schutz_einstufen`.
- **Vide :** proposition non appliquée. L'écran **montre le Vorschlag**, et rien ne bouge seul.
- **Paie/Projets :** **OUI**. La liste contient `vertretung:personal_lohn`, `abteilung:projekt_altlasten_steuer` (rôle projektmanager) et des refus Lohn (`netz_verteilung_lohn_funktion`).
- **À régler : NE PAS RÉGLER par SQL.** Seule la Leitung peut l'appliquer, par « Übernehmen », sous `netz:verteilung_1204` (clé client `zwilling:verteilung_1204`).

### netz_profil_verteilung_versionen  (« Profil-Verteilung » v2 puis v3)
- **Où vit le réglage :** les champs `profil` et `teile` des étapes, dans `tagesbericht_ablaeufe`. Une proposition fermée `netz_profil_verteilung_liste()` (dernière : v3, M/20261208000700_netz_profil_verteilung_v3.sql:41-568) s'applique par « Übernehmen ».
- **Vide :** proposition non appliquée. Les profils ne reçoivent pas leur part : **seul le Vorschlag s'affiche**.
  - L'en-tête de v3 dit « v2 appliquée en prod (version 1) » (M/20261208000700:5). À vérifier : requête U3.
- **Paie/Projets :** **OUI**. Garde Lohn par identité, et des étapes `projekt_controlling` font partie de la carte (M/20261208000700:34 et 317).
- **Clé :** `netz:profil_verteilung_1207`.
- **À régler : NE PAS RÉGLER par SQL.** Seule la Leitung peut l'appliquer, par « Übernehmen », avec trace et reprise en pile.

### Runtime ou journal, pas des réglages (une ligne chacun)
- `netz_motor_uhr`, `netz_signal_kanal_uhr` : horloges des passages.
- `netz_signal_kanal_zustellung` : file du digest.
- `netz_motor_vorgaenge`, `netz_motor_aktionen` : étapes suivies et journal du moteur.
- `netz_echt_*` : la décision du 02.12 et ses origines.
- `netz_perf_lauf` : mesures de performance.

---

## Résumé

| table / réglage | vide = | proposé par le code | paie/projets | à régler |
|---|---|---|---|---|
| netz_motor_einstellungen | défauts du code, mais **test : rien n'est exécuté** | standard (testmodus=true, niveaux 1) ; décision 02.12 (testmodus=false, niveaux 3) | non (la paie reste ≤ 1) | **oui**, par `select public.netz_echt_anwenden();` |
| netz_motor_stufen | défauts (stufen_standard) | rien (stufe3 remonte seulement des lignes existantes) | protégée par déclencheur | non |
| netz_schutz_klassen | **inerte** (tout `neu`, ≤ 1) | pré-remplissage de la migration (489 lignes) | **oui** (paie 66, plan 88) | NE PAS RÉGLER à la main (rejeu du bloc, décision M3) |
| netz_signal_schwellen | marche (0 h) | aucune constante | non | non |
| netz_signal_regler | marche (catalogue) | TÜV / FS 60/30/7, Beleg 3/7/14, Material 7 | non | non |
| netz_signal_kanaele | marche (cloche, pas d'heures calmes) | `*` : glocke, keine, 7 h, wochenende false | non | non |
| netz_eskalation_ketten | marche (paliers 1/2/3/5) | aucune constante | sans objet | non |
| netz_eskalation_verantwortung | marche (leitung_funktion einsatzleitung) | aucune | sans objet | non |
| netz_funktion_last | sans effet (aucun lecteur) | aucune (« keine ») | non | non |
| netz_pause_fragt | état « pas de pause » | — | non | non (sauf ligne 1 manquante) |
| netz_steuerung_freigaben | runtime | — | non | non |
| netz_steuerung_versionen | journal | — | non | non (écrit par la RPC) |
| netz_reglage_versionen | marche (Fristen du modèle) | mesure seulement | refusées par le juge | non |
| netz_schritt_steuerung_versionen | marche (catalogue de fin sous clé) | 21 conditions de fin | contient paie et projets | non |
| netz_verteilung_versionen | **Vorschlag seulement** | liste T16 | **oui** | NE PAS RÉGLER |
| netz_profil_verteilung_versionen | **Vorschlag seulement** | liste v3 | **oui** | NE PAS RÉGLER |

## Questions ouvertes : à lire en prod (service_role, lecture seule)
```sql
-- U1 · la décision du 02.12 est-elle appliquée ? Le réseau est-il en test ?
select e.version, e.werte, e.grund, x.version as entscheid_version, x.angewendet_am,
       public.netz_motor_testmodus() as testmodus, public.netz_echt_standard_frei() as standard_frei
  from public.netz_motor_einstellungen e left join public.netz_echt_entscheidung x on x.id = 1 where e.id = 1;
-- U2 · les clés
select k, c.value ->> k as wert from public.app_config c,
  unnest(array['netz:motor_1201','netz:stufen_1201','netz:testmodus_1201','netz:steuerung_1201','netz:schutz_erweitert_1202',
               'netz:echtbetrieb_freigabe','netz:echt_anwenden_1202','netz:schritt_ende_1204','netz:signal_kanal_1204',
               'zwilling:eskalation_1204','zwilling:eskalation_verantwortung_1204','zwilling:signal_schwelle_1204',
               'zwilling:signal_regler_1204','netz:pause_fragt_1204','netz:verteilung_1204','netz:profil_verteilung_1207',
               'zwilling:autopilot_1214']) k
 where c.key = 'read_from';
-- U3 · les lignes uniques et les classements sont-ils là ?
select (select count(*) from public.netz_motor_einstellungen) as einstellungen,
       (select count(*) from public.netz_pause_fragt) as pause,
       (select count(*) from public.netz_schutz_klassen) as schutz_klassen,
       (select count(*) from public.netz_steuerung_versionen) as steuerung_versionen,
       (select count(*) from public.netz_verteilung_versionen) as verteilung_versionen,
       (select count(*) from public.netz_profil_verteilung_versionen) as profil_verteilung_versionen;
```

---

## Annexe B — Famille `zwilling_*` : tables de réglage vides = quoi ? (prod 89ca6594d4)

Lecture seule de `prod 89ca6594d4 (copie locale)` (src/, supabase/migrations/). Aucun fichier de paie ouvert.
Chemins de migration abrégés : `M/` = `supabase/migrations/`. Pour chaque table, c'est la DERNIÈRE définition (ordre des noms de fichiers) qui compte.

Règle commune pour les SQL ci-dessous : ils tournent en `service_role` (auth.uid() = null). Les colonnes d'acteur (`von`, `geaendert_von`, `gesetzt_von`) reçoivent `null` ; `von_profil` du journal reçoit `'voreinstellung_1219'` (la RPC mettrait `'chefin'`, mais ce n'est pas la Chefin qui agit : à remplacer si COORD préfère une autre marque). Chaque bloc est idempotent : il n'insère que là où rien n'existe.

Clés `read_from` qui reviennent (toutes AUS par défaut, c.-à-d. absentes ≠ « an ») :
`zwilling:regler_1213` (Regler, autonomie, Fristen) · `zwilling:autopilot_1214` (Selbstständigkeit, M/20261214120000_autopilot_meister.sql:21) · `concept:vernetzung_1217` (maîtresse) + `vernetzung:kette_1217` (V4) + `vernetzung:schutz_regler_1217` (V3) · `vernetzung:auto_max_1217` · `zwilling:katalog_verteilung_1213` · `fix:vertretung_vorschlag_1217` · `fix:vertretung_recht_1217` · `zwilling:stundenkette_1213` · `planspiel:pupitre_stopp_1217`.

---

## A. Réglages

### zwilling_soll
- Vide = **valeurs déduites par le code (ça marche)**. La table ne garde que le rang 1 (« confirmé ou remplacé par la Leitung ») ; sans ligne, le client déduit le Soll des 5 autres sources (Vertrag, Fristen, Soll général, Historie, Startwert) : `src/modules/zwillingRegler/stundenKette.js:16`, `:139-141`. Le Planspiel l'écrit en clair : « kein eigenes Ziel eingestellt — die App leitet es ab » (`src/modules/planspiel1215/lesen/regelkreis.js:145-150`).
- Proposé par le code : `STARTWERTE = { 2: 1, 3: 0.97, 4: 0.97, 5: 0.95, 6: 0.95, 7: 0.95 }` (part des heures commandées, par maillon) — `src/modules/zwillingRegler/stundenKette.js:169`. Aucune valeur pour `gesamt` ni `bedingung:*`.
- Paie/Projets : non.
- Garde serveur : sous `zwilling:q1_konzept_1213`, un Soll `bedingung:*` est toujours refusé, et `gesamt`/`glied:N` seulement si la chaîne est mesurée (M/20261213740200_zwilling_q1_soll_garde.sql:18-70 ; miroir client `regelkreis.js:103-121`). Écrire les Startwerte en dur ferait passer une déduction pour une décision de la Leitung.
- Clé : `zwilling:stundenkette_1213` (M/20261213060000_zwilling_soll.sql:41-44).
- À régler : **non**.

### zwilling_regler_soll
- Vide = **défaut du serveur (ça marche)**. `zwilling_regler_ziel` : ligne Leitung, sinon la valeur atteignable mesurée (`herkunft 'verlauf'`), sinon `90` (`herkunft 'ausgangswert'`) — M/20261213090000_zwilling_regler.sql:302-305 (seule définition).
- Proposé par le code : 90 % (« ausgangswert »), ou la médiane des 4 meilleures semaines sur 12 quand elle existe.
- Paie/Projets : non.
- À régler : **non**.

### zwilling_profilziel_soll
- Vide = **Startwert Kap. 11 = 0 cas ouvert (ça marche)** — M/20261213736100_zwilling_profilziel_soll.sql:5-7, 45 (« null = retour à la valeur de départ ») ; `src/modules/zwillingRegler/eineSeite/sollZiele.js:6`.
- Proposé par le code : 0.
- Paie/Projets : non.
- À régler : **non**.

### zwilling_frist
- Vide = **valeurs du code (ça marche)**. Serveur : `zwilling_frist_wert` passe à `tagesbericht_ablaeufe.schritte[].frist_werktage` (herkunft `abgeleitet`), sinon null (M/20261213090000_zwilling_regler.sql:141-166). Client : `fristWirkt(..., hier)` rend la valeur codée `hier` quand aucune Frist n'est réglée (`src/modules/zwillingRegler/leitstand/fristenWirken.js:66-77`) ; liste `FRISTEN_KATALOG` (+F2B/Q1) `fristenWirken.js:189-192` ; ex. `BEDINGUNG_VORLAUF_HIER = 28` `:220`.
- Proposé par le code : les valeurs `hier` de `FRISTEN_KATALOG` ; ce sont déjà celles qui s'appliquent.
- Paie/Projets : la portée `projekt` existe. Rien à poser.
- À régler : **non**.

### zwilling_stufe
- **La table n'existe pas** : aucune migration ne la crée, et ni src/ ni supabase/ n'y fait référence. La plus proche est `zwilling_stufe5` (niveau 5 « Beobachter », M/20261213775000_zwilling_stufe5.sql:43-58).
- `zwilling_stufe5` vide = **niveau 5 absent (le plafond reste 4)**. Les bornes `minimum/maximum` n'ont **aucune proposition dans le code** : `zwilling_stufe5_setzen` refuse sans elles (« Für Stufe 5 zuerst die Grenzen festlegen », :207-209). Une des trois lignes éligibles est l'ancre `nachtrag` (Projekte).
- À régler : **non** (il faut une décision de la Geschäftsführung ; la clé `zwilling:stufe5_1213`).

### zwilling_autonomie  (niveau par ligne du catalogue)
- Vide = **défauts du serveur (ça marche, au niveau bas)**. Clé `zwilling:autopilot_1214` AUS : `coalesce(ligne, aktion→2 / sinon 1)` plafonné (M/20261214120200_autopilot_autonomie.sql:133-135). Clé AN : `coalesce(ligne, [non-aktion ou inhaberin → 1/2], Selbstständigkeit du bereich, global, 2)` plafonné (:95-104, :129-136). Même logique en lot : M/20261214120800_regler_schnell.sql:25-60. Côté client, `stufeFuer` saute l'étape « katalogzeile » (`src/lib/vernetzung/stufe.js:59-60`) et tombe sur domaine/défaut (`:75-77`, défaut **1**).
- Proposé par le code : **le plafond de chaque ligne hors paie** (`zwilling_autonomie_grenze`). C'est ce qu'écrit M/20261217202100_auto_max_katalog.sql:40-52, mais **seulement si `vernetzung:auto_max_1217` était AN au moment où la migration est passée** ; sinon rien n'est écrit (:36-38). Plafonds : lohn 1, ancres de paie 2, sinon 4 (3 pour Geld hors clé autopilot ; 5 pour une ligne stufe5) — M/20261214120200_autopilot_autonomie.sql:107-126 (constantes reprises par `vernetzung_schutz_wert` dans M/20261217120200_vernetzung_schutz_regler.sql).
- Paie/Projets : **oui, pour certaines lignes**. La migration auto-max incluait les Projekte (« Projekte … comprises », :8). Le SQL ci-dessous **exclut** donc : `modul`/`domaene = 'lohn'`, les 4 ancres de paie, et `zwilling_autopilot_projekte(id)` (modules projekte/projektierung/dokumentation/bautagebuch, id 6d7add5cc7, ancres `^(nachtrag|lv_|abruf|projekt|baustellen_register|neue_baustelle)`, M/20261214120200_autopilot_autonomie.sql:66-73).
- Clés pour que cela compte : `zwilling:regler_1213` (lecture/darf), et pour le lecteur unique `concept:vernetzung_1217` + `vernetzung:leser_1217`.
- À régler : **oui, sous condition** : seulement si prod ne contient pas encore les lignes auto-max (voir incertitude 2). Le niveau est borné à 4 : au-delà, il faut passer par `zwilling_stufe5_setzen`, ce que le setter exige.

```sql
-- zwilling_autonomie : niveau = plafond du serveur (≤ 4), hors paie, hors Projekte ; seulement les lignes sans réglage.
-- Modèle : M/20261217202100_auto_max_katalog.sql (sauvegarde + insert) + journal de zwilling_autonomie_setzen.
begin;
create temp table _am on commit drop as
select k.id, public.zwilling_autonomie_stufe(k.id) as vorher, least(public.zwilling_autonomie_grenze(k.id), 4) as stufe
  from public.zwilling_katalog k
 where coalesce(k.modul, '') <> 'lohn' and coalesce(k.domaene, '') <> 'lohn'
   and not exists (select 1 from public.zwilling_anker n where n.katalog_id = k.id and n.art = 'regel'
                    and n.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen'))
   and not public.zwilling_autopilot_projekte(k.id)                       -- Projekte : NE PAS RÉGLER
   and public.zwilling_autonomie_grenze(k.id) between 1 and 5
   and not exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id);
-- sauvegarde pour l'inverse auto-max (vorher = null : ligne absente)
insert into public.zwilling_auto_max_katalog_vorher (katalog_id, vorher)
select id, null from _am on conflict (katalog_id) do nothing;
-- journal (même forme que zwilling_autonomie_setzen ; acteur null)
insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
select 'autonomie', id, jsonb_build_object('stufe', vorher), jsonb_build_object('stufe', stufe),
       'Voreinstellung 1219: Stufe = Grenze (ohne Lohn, ohne Projekte)', null, 'voreinstellung_1219'
  from _am where stufe is distinct from vorher;
insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von)
select id, stufe, now(), null from _am
on conflict (katalog_id) do nothing;
commit;
```

### zwilling_selbststaendigkeit  (le réglage 1–5 global / par Bereich)
- Vide = **niveau 2 partout = rien ne part seul, seulement des propositions**. `zwilling_selbst_wert` ne trouve rien → `autopilot_stufe` = `coalesce(…, 2)` (M/20261214120200_autopilot_autonomie.sql:182-186), et `autopilot_an` exige ≥ 4 (:188-196 ; idem `autopilot_tx` :209). Le lecteur unique serveur lit aussi ce niveau à l'étape « domaine » (M/20261217202300_vernetzung_paie.sql:78), et la page affiche `global = 2` (:266).
- Proposé par le code : **`global = 4`, `projekte = 2`** : c'est la graine de la migration elle-même (M/20261214120200_autopilot_autonomie.sql:60-63, « Start: Entscheidung der Inhaberin »). Si la migration est passée normalement, ces deux lignes existent déjà.
- Paie/Projets : la paie n'a pas de Bereich (refus « Lohn bleibt immer Stufe 1 », :301). La ligne `projekte = 2` **protège** les Projekte. Sans elle, le bereich `projekte` hérite du global (:100-101) et passerait à 4. **Règle : poser les deux lignes ensemble, ou aucune.** Si COORD refuse de toucher la ligne `projekte`, ne pas poser `global` non plus.
- Clé : `zwilling:autopilot_1214` doit être AN pour que la ligne compte dans `zwilling_autonomie_stufe` ; `autopilot_an` exige aussi `autopilot:<domaine>_1214` (sauf netz).
- À régler : **oui si vide** (incertitude 1).

```sql
-- zwilling_selbststaendigkeit : graine d'origine (global 4 + projekte 2, ensemble) ; modèle zwilling_selbststaendigkeit_setzen.
begin;
with neu as (
  insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund, von)
  select v.bereich, v.stufe, 1, v.grund, null
    from (values ('global',   4, 'Start: Entscheidung der Inhaberin (14.12.2026)'),
                 ('projekte', 2, 'Start: Projekte laufen nicht automatisch (Inhaberin, 14.12.2026)')) v(bereich, stufe, grund)
   where not exists (select 1 from public.zwilling_selbststaendigkeit s where s.bereich = v.bereich)
  on conflict (bereich, version) do nothing
  returning bereich, stufe, version, grund)
insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
select 'autonomie', 'bereich:' || n.bereich, jsonb_build_object('stufe', null),
       jsonb_build_object('stufe', n.stufe, 'version', n.version), n.grund, null, 'voreinstellung_1219'
  from neu n;
commit;
```

### zwilling_vertretung
- **Réglé à 01:35 par COORD** (VERTRETUNG_VORSCHLAG, 14 profils sans `lohn`, plus le journal dans `zwilling_katalog_verlauf`).
- Pour mémoire : vide = **seulement un « Vorschlag » affiché, aucune suppléance**. `vorschlagFuer` ne propose que si rien n'est réglé (`src/modules/zwillingRegler/vertretungVorschlag.js:35-39`), et le Planspiel écrit « Vorschlag des Zwillings » (`src/modules/planspiel1215/lesen/wasWaere.js:146-161`). Proposition : `VERTRETUNG_VORSCHLAG` (`vertretungVorschlag.js:16-32`), même table au serveur `zwilling_vertretung_vorschlag()` (M/20261217200100_fix_vertretung_vorschlag.sql:31-38). Le Planspiel grise `lohn` (`wasWaere.js:151`). Effet seulement sous `zwilling:katalog_verteilung_1213`.
- À régler : **non (fait)**.

### zwilling_vertretung_recht
- **Pas un réglage : c'est un journal de droits temporaires, un jour à la fois.** Une ligne = un compte de la Vertretung qui reçoit, pour ce jour seulement, les droits d'un profil absent. Les lignes ne sont écrites que par `zwilling_vertretung_rechte_erteilen(p_tag)`, sous la clé `fix:vertretung_recht_1217` (AUS ; M/20261217200500_fix_vertretung_recht.sql:133-157). La fonction exclut `lohn` et `master`, et la table le vérifie aussi (`check (profil not in ('lohn','master'))`, :36).
- Vide = aucun droit temporaire : le suppléant reçoit l'étape mais n'a pas le droit d'écrire. **Rien dans le dépôt n'appelle ni ne planifie** `zwilling_vertretung_rechte_erteilen` (seulement le banc `src/__tests__/fix-profils-1216/6-vertretung-recht-pglite.test.js`, le rollback et le manifeste).
- Proposé par le code : rien à semer (lignes calculées chaque jour à partir de `zwilling_vertretung` et des absences).
- Paie : exclue par construction.
- À régler : **non (pas d'INSERT)**. Pour que cela marche, il faut une décision de COORD/propriétaire, car cela touche aux droits : passer la clé `fix:vertretung_recht_1217` à « an » et planifier chaque jour `select public.zwilling_vertretung_rechte_erteilen();`. Le dépôt ne prévoit aucune planification.

### zwilling_profil_traeger
- Vide = **résolution automatique (ça marche)** : comptes choisis, sinon profil principal (`drole`), sinon secondaire hors master/chefin, sinon « ohne » — M/20261213121300_zwilling_nur_hauptprofil.sql:70-89 ; sous `fix:nur_hauptprofil_1213`.
- Proposé par le code : rien (ce sont des comptes, donc des personnes).
- Paie : sous `fix:traeger_profil_1217`, aucun Träger pour `lohn` (M/20261217200200_fix_traeger_profil.sql:7-8).
- À régler : **non**.

### zwilling_schutz_regler
- Graine de la migration, **sans clé** : 394 lignes, `standard = wert = valeur d'aujourd'hui`, `on conflict (id) do nothing` (M/20261217120200_vernetzung_schutz_regler.sql:36-431).
- Vide = **constantes du code (ça marche)** : `vernetzung_schutz_wert(id, p_standard)` rend `p_standard` si la ligne manque (:439-445). Côté client, `netzDeckel(..., regler=null)` → paie 0, Schutz 2, sinon 4 (`src/lib/vernetzung/stufe.js:28-31`), et `schutzRegler()` = null hors clé (`src/lib/vernetzung/leser.js:57`).
- Proposé par le code : les valeurs `standard` de la graine.
- Paie/Projets : contient des lignes `paie = true` et des lignes projekte/projektierung. **Ne pas y toucher.**
- Clé : `concept:vernetzung_1217` + `vernetzung:schutz_regler_1217`.
- À régler : **non**.

### zwilling_ablauf_kette / zwilling_ablauf_domaene / zwilling_ablauf_deckel  (référence générée)
- Graines de migration **sans clé** : `zwilling_ablauf_kette` 700 lignes, dont 72 `paie = true` (M/20261217120300_vernetzung_kette.sql:16-725) ; `zwilling_ablauf_domaene` 700 lignes (M/20261217120500_vernetzung_wirkung.sql:14-…) ; `zwilling_ablauf_deckel` 422 lignes hors paie (M/20261217202000_auto_max.sql:38-472). Le plafond de 6 Abläufe est relevé par M/20261217202200_auto_max_nachzug.sql, **seulement sous la clé auto_max**.
- Vide = ce serait une migration manquante, pas un réglage. Sans domaine, un Ablauf est traité « hors catalogue » (règle V5) ; sans plafond, le trigger ne rabat rien.
- Paie/Projets : contiennent des lignes paie/projekte (référence).
- À régler : **non** (ne jamais semer à la main ; rejouer la migration si les comptes ne collent pas, voir incertitude 5).

### zwilling_ablauf_stufe  (niveau propre d'un Ablauf)
- Vide = **le lecteur unique saute l'étape « ablauf »** et prend la Netz-Steuerung, puis la chaîne, puis le domaine (Selbstständigkeit, 2 si vide), puis le défaut (M/20261217202300_vernetzung_paie.sql:56-81 ; client `stufe.js:62-77`, défaut 1). Avec une Selbstständigkeit vide aussi, tout reste à 2 : **Vorschlag**.
- Proposé par le code : **niveau = plafond du code** (`zwilling_ablauf_deckel.deckel`, `src/lib/vernetzung/autoMax.gen.json`) pour chaque Ablauf hors paie dont le plafond est ≥ 2 (168 Abläufe). Un plafond 1 reste « Standard ». M/20261217202000_auto_max.sql:502-521 n'écrit cela **que si `vernetzung:auto_max_1217` était AN au passage** (:504-507) ; le Nachzug fait de même (M/20261217202200_auto_max_nachzug.sql:43-49).
- Paie/Projets : la paie est déjà absente de `zwilling_ablauf_deckel` (join `not k.paie`). **À exclure : `domaene = 'projekte'`** (12 Abläufe ≥ 2 : D2.anschlaege.aushangVeroeffentlichen, D2.bautagebuch.freigabe, D2.dokumentation.erstellenSenden, D2.projektierung.{besetzung, pflege, planErneuern, planLesen, pruefung, schichtAusPlan, tafelAufgaben, wochenplan}, projekte.ablauf.nachtragKreislauf) **et les Nachtrag** classés ailleurs (D1.befehle.nachtragEinreichen, D1.befehle.nachtragEntscheiden, D2.ln.nachtragAbrechnen). Il reste **153 Abläufe**.
- Clés pour que cela compte : `concept:vernetzung_1217` + `vernetzung:kette_1217` (`vernetzung_kette_an`, M/20261217120300_vernetzung_kette.sql:739-743). Le trigger de plafond suppose `vernetzung:auto_max_1217` AN. Pour que des ordres partent vraiment, il faut aussi `vernetzung:ausfuehrer_1217` et `vernetzung:wirkung_<domaine>_1217` (V5/V6).
- À régler : **oui, sous condition** : seulement si la table n'a pas déjà ces lignes (incertitude 3).

```sql
-- zwilling_ablauf_stufe : niveau = plafond du code, hors paie, hors Projekte/Nachtrag ; seulement les Abläufe sans ligne.
-- Modèle : M/20261217202000_auto_max.sql ③ (sauvegarde + insert « eigen ») + journal de zwilling_ablauf_stufe_setzen.
begin;
create temp table _as on commit drop as
select d.ablauf_id, d.deckel
  from public.zwilling_ablauf_deckel d
  join public.zwilling_ablauf_kette k on k.ablauf_id = d.ablauf_id and not k.paie
 where d.deckel >= 2
   and coalesce(d.domaene, '') <> 'projekte'                  -- Projekte : NE PAS RÉGLER
   and d.ablauf_id !~* 'nachtrag'                              -- Nachtrag = Projekte (D1.befehle.*, D2.ln.nachtragAbrechnen)
   and not exists (select 1 from public.zwilling_ablauf_stufe s where s.ablauf_id = d.ablauf_id);
insert into public.zwilling_auto_max_vorher (art, id, vorher)
select 'ablauf', ablauf_id, null from _as on conflict (art, id) do nothing;
insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
select 'autonomie', 'ablauf:' || ablauf_id, jsonb_build_object('stufe', null), jsonb_build_object('stufe', deckel, 'quelle', 'eigen'),
       'Voreinstellung 1219: Stufe = Grenze des Codes (ohne Lohn, ohne Projekte)', null, 'voreinstellung_1219'
  from _as;
insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
select ablauf_id, deckel, 'eigen', null, now(), 'Voreinstellung 1219: Stufe = Grenze des Codes (ohne Lohn, ohne Projekte)'
  from _as
on conflict (ablauf_id) do nothing;
commit;
```
Note : si le Nachzug n'est pas passé, `D2.ln.erloes` (3) et `D2.ln.pruefung` (2) restent à l'ancien plafond. Le code actuel dit 4 (M/20261217202200_auto_max_nachzug.sql:5-7). Ce n'est pas corrigé ici : le seul chemin prévu est de rejouer la migration avec la clé AN.

### zwilling_katalog / zwilling_anker  (le catalogue)
- Graine de migration **sans clé** : 1535 lignes de catalogue et 135 ancres, `on conflict do nothing` (M/20261213030000_zwilling_katalog_verteilung.sql:81-92). Des ancres sont ajoutées par 20261213110000, 631300, 740100, 740400, 740500.
- Vide = toute la distribution est inerte. Ce serait une migration manquante, pas un réglage.
- Paie/Projets : contient des lignes lohn et projekte.
- À régler : **non** (rejouer la migration si besoin, jamais un INSERT à la main).

### zwilling_bereich_stopp
- Vide = **aucun Bereich arrêté : tout tourne (état normal)**. Une ligne = un Stopp (M/20261218450000_bereich_stopp.sql:7-10, 25-30). Clé `planspiel:pupitre_stopp_1217`.
- Proposé par le code : rien (vide est le bon état).
- Paie/Projets : le domaine `projekte` peut être stoppé (check :26). C'est un levier de COORD/propriétaire pour garantir « Projekte humain » ; pas de SQL ici.
- À régler : **non**.

---

## B. Données d'exécution (pas des réglages)
- `zwilling_kette_woche` : runtime, pas un réglage (historique hebdomadaire mesuré, écrit par `zwilling_kette_woche_schreiben`, M/20261213140000_zwilling_leitstand_voll.sql:22-33, 92-122). Ne jamais semer : ce serait des mesures inventées.
- `zwilling_fakt_stunden` : runtime, pas un réglage (heures mesurées par fait, M/20261213631000_zwilling_messung_fakt_stunden.sql:18-28).
- `zwilling_messung_beginn` : runtime, pas un réglage (se remplit seul au premier passage, M/20261213630000_zwilling_messung_alles.sql:25-31, 83).
- `zwilling_*_verlauf`, `*_uhr`, `zwilling_auftraege`, `zwilling_fakten`, `zwilling_melde_puls`, `zwilling_szenario`, `zwilling_prognose_woche`, `zwilling_auto_max_*_vorher`, `zwilling_eine_hand_spur`, `zwilling_josan_ja`, `zwilling_fakt_klingel`, `zwilling_autonomie_beleg`, `zwilling_autonomie_messung`, `zwilling_messung_geste`, `zwilling_anker_entscheid` : runtime, pas des réglages.

---

## C. Résumé

| table | vide = | proposé par le code | paie/projets | à régler |
|---|---|---|---|---|
| zwilling_soll | déduit (marche) | STARTWERTE 1/0.97/0.97/0.95… | non | non |
| zwilling_regler_soll | 90 / mesuré (marche) | 90 % | non | non |
| zwilling_profilziel_soll | 0 (marche) | 0 | non | non |
| zwilling_frist | valeurs `hier` du code (marche) | FRISTEN_KATALOG | — | non |
| zwilling_stufe | n'existe pas (→ stufe5 : niveau 5 absent) | aucune borne | ligne nachtrag | non (décision GF) |
| zwilling_autonomie | défaut 1/2 ou Selbstständigkeit | plafond (≤ 4) hors paie | exclure lohn + Projekte | **oui si pas d'auto-max** |
| zwilling_selbststaendigkeit | 2 partout → Vorschlag seulement | global 4 + projekte 2 | ligne projekte = protection | **oui si vide** |
| zwilling_vertretung | Vorschlag seulement | VERTRETUNG_VORSCHLAG | lohn exclu | non (réglé 01:35 par COORD) |
| zwilling_vertretung_recht | aucun droit temporaire (journal) | rien à semer | lohn/master exclus | non (clé + appel quotidien = décision) |
| zwilling_profil_traeger | résolution auto (marche) | rien | lohn exclu | non |
| zwilling_schutz_regler | constantes (marche) ; graine 394 | standard | contient paie/projekte | non |
| zwilling_ablauf_kette | référence (graine 700) | — | — | non |
| zwilling_ablauf_domaene | référence (graine 700) | — | — | non |
| zwilling_ablauf_deckel | référence (graine 422) | — | hors paie | non |
| zwilling_ablauf_stufe | saute l'étape → Netz/domaine/défaut | plafond ≥ 2 (153 hors projekte) | exclure projekte + Nachtrag | **oui si pas d'auto-max** |
| zwilling_katalog / zwilling_anker | distribution inerte (graine 1535/135) | — | contient lohn/projekte | non |
| zwilling_bereich_stopp | aucun stopp (état voulu) | rien | domaine projekte stoppable | non |
| zwilling_kette_woche, zwilling_fakt_stunden, zwilling_messung_beginn | runtime | — | — | non |

Réglages examinés : 21 noms demandés (dont `zwilling_stufe`, inexistante). À semer sous condition : **3** (`zwilling_selbststaendigkeit`, `zwilling_autonomie`, `zwilling_ablauf_stufe`). `zwilling_vertretung` est déjà fait par COORD.

---

## Annexe C — Réglages hors `netz_*` / `zwilling_*` : inventaire (code prod 89ca6594d4)

Base lue : `prod 89ca6594d4 (copie locale)` (lecture seule). Chemins relatifs à cette racine.
Règle d'ordre : la DERNIÈRE migration (ordre des noms de fichier) qui définit la table / la RPC fait foi.
Aucun fichier de paie ouvert (exclus : `lohn*`, `src/modules/lohn/**`, `woche.js`, `vertretungQuelle.js`, `lohnPruefung.js`, `AbwesenheitenView.jsx`).
Constat général : il n'existe AUCUNE table `autopilot_stufen` ni `tagesbericht_*` de Schwellen/Kanäle/Stufen ; les réglages de ce type vivent soit
dans des tables `tagesbericht_*` de référentiel, soit dans `app_config` (clés hors `read_from`), soit dans des clés `state:*` d'`app_state`
(KV) — les tables homonymes `*_regeln` / `dokumentation_schwellen` créées le 12.09 ne sont lues par aucun code client.

---

### tagesbericht_fristen
- Table : `supabase/migrations/20261126120000_tagesbericht_fristen.sql:101` (seule définition). Écrivain : `tagesbericht_frist_schreiben(p_frist jsonb, p_version int)` même fichier `:480` (insert `:564` : colonnes `thema_id, regel, gueltig_ab` ; aucun journal séparé — la trace est la colonne `korrekturen`, `'[]'` à la création ; pas d'acteur stocké).
- Clés : `read_from["tagesbericht:modul"]="an"` ET `read_from["tagesbericht:fristen"]="an"` (`:149-161`, défaut absent = AUS → toutes les RPC 42501).
- « Vide = rien ne se passe » : les occurrences sont calculées uniquement depuis les lignes de la table (`tagesbericht_frist_faelle`, `:321-334`) ; table vide → aucune échéance, ni pour le porteur ni dans la vue Leitung.
- « Proposé par le code : » `supabase/migrations/20261202000100_netz_qe_saisie.sql:79-92` (constante `c_aufgaben`, fiche Q-E de la propriétaire, écrite par `netz_qe_saisie_1202()` sous la clé `netz:qe_saisie_1202`, seulement si `tagesbericht:fristen` est « an », `:242-258`) — 5 règles :
  - `projekt_altlasten_steuer` / « Altfälle-Liste führen und nachverfolgen » → `{"art":"monatlich","tag":15}`
  - `projekt_altlasten_steuer` / « Projekt-Statusbericht an die Geschäftsführung » → `{"art":"woechentlich","wochentag":5}` (**Projets → exclu**)
  - `ausschreibung_qm` / « Vergabeportale und Ausschreibungen sichten » → `{"art":"woechentlich","wochentag":1}`
  - `ausschreibung_qm` / « Eignungsnachweise und Präqualifikation für Auftraggeber aktuell halten » → `{"art":"quartalsweise","monat":1,"tag":15}`
  - `ausschreibung_qm` / « Jährliche QM-Bewertung (Management-Review) » → `{"art":"jaehrlich","monat":1,"tag":15}`
  (aucune Frist pour l'Aufgabe 8 « Steuervorauszahlungen… » : décision P5 ouverte, `:41-43`.) `gueltig_ab` : le jour serveur (`tagesbericht_heute()`), comme l'écran.
- « Paie/Projets : » pas de paie. La ligne « Projekt-Statusbericht » touche les Projets → NE PAS RÉGLER (exclue du SQL).
- « À régler : oui » (4 lignes), seulement si les Aufgaben (`tagesbericht_themen`) existent : l'INSERT ne fait rien sinon.
```sql
-- service_role. Modelé sur tagesbericht_frist_schreiben (branche « nouvelle règle », 20261126120000:550-566) et sur
-- netz_qe_saisie_1202 ⑤ (20261202000100:242-258) : même Aufgabe choisie, même règle validée par tagesbericht_frist_regel,
-- gueltig_ab = tagesbericht_heute(). Pas d'acteur (la table n'en a pas) ; pas de journal (la RPC n'en écrit pas ;
-- korrekturen = '[]' par défaut). Idempotent : une Aufgabe qui a déjà une Frist (active OU archivée) est sautée.
insert into public.tagesbericht_fristen (thema_id, regel, gueltig_ab)
select th.id, public.tagesbericht_frist_regel(v.r), public.tagesbericht_heute()
  from (values
    -- DOSSIER 19.12 : « Altfälle-Liste » (fonction projekt_altlasten_steuer) RETIRÉE — Projekte : décision de la propriétaire
    ('ausschreibung_qm',         'Vergabeportale und Ausschreibungen sichten',                              '{"art":"woechentlich","wochentag":1}'::jsonb),
    ('ausschreibung_qm',         'Eignungsnachweise und Präqualifikation für Auftraggeber aktuell halten',  '{"art":"quartalsweise","monat":1,"tag":15}'::jsonb),
    ('ausschreibung_qm',         'Jährliche QM-Bewertung (Management-Review)',                              '{"art":"jaehrlich","monat":1,"tag":15}'::jsonb)
  ) v(f, titel, r)
  cross join lateral (
    select t.id from public.tagesbericht_themen t
      join public.tagesbericht_funktionen fn on fn.id = t.funktion_id and fn.archiviert_am is null
     where t.funktion_id = v.f and t.titel = v.titel and t.archiviert_am is null
       and (t.gueltig_bis is null or t.gueltig_bis >= public.tagesbericht_heute())
     order by t.gueltig_ab desc, t.position desc limit 1) th
 where public.tagesbericht_frist_regel(v.r) is not null
   and not exists (select 1 from public.tagesbericht_fristen x where x.thema_id = th.id)
on conflict (thema_id) where archiviert_am is null do nothing;
```

### tagesbericht_einstellungen (`standardzeit`)
- Table : `20261124210000_tagesbericht_basis.sql:140` (CHECK : seule clé `standardzeit`), semée `:146-148` `{"von":"09:00","bis":"17:30"}` on conflict do nothing.
- « Vide = défauts du code (fonctionne) » : le client retombe sur `STANDARDZEIT` → `src/modules/tagesbericht/konstanten.js:41` (`09:00–17:30`), lu par `components/StammEditor.jsx:470`.
- « Proposé par le code : » `09:00`–`17:30` (identique à la ligne semée).
- « Paie/Projets : » non (horaire par défaut du Tagesbericht, pas d'heures payées).
- « À régler : non » (semée par la migration ; le défaut client couvre l'absence).

### tagesbericht_signale (signal → fonction → tâche)
- Table : `20261124210000_tagesbericht_basis.sql:182`. Écrivain : op « signal » de `tagesbericht_stamm_schreiben` (`20261125210000_tagesbericht_vorrat.sql:223`, upsert sur `typ`).
- Clés : `tagesbericht:modul` + `tagesbericht:vorrat` (et `tagesbericht:signale` pour les lecteurs Signale).
- « Vide = défauts du code (fonctionne) » : pour tout `typ` sans ligne GF, la constante `tagesbericht_vorrat_standard()` s'applique (`20261125210000_tagesbericht_vorrat.sql:38-45` règle « une ligne GF l'emporte, sinon la table validée ») ; dernière constante : `20261126250000_tagesbericht_vorrat_standard_reell.sql:33` (38 lignes, jumelle `VORRAT_STANDARD` de `src/modules/tagesbericht/vorrat.js`).
- « Proposé par le code : » les 38 lignes de `20261126250000…:33-79`.
- « Paie/Projets : » la garde `tagesbericht_vorrat_ist_lohn` filtre tout code de paie ; rien à exclure.
- « À régler : non ».

### tagesbericht_funktion_abteilungen (Kanal : Abteilung qui reçoit un Auftrag)
- Table : `20261125260000_tagesbericht_auftrag.sql:102`. Écrivain : `tagesbericht_auftrag_abteilung_setzen(p_funktion, p_rolle)` `:292-317` (upsert sur `funktion_id`, `geaendert_von = auth.uid()`, pas de journal).
- Clés : `tagesbericht:modul` + `tagesbericht:auftrag`.
- « Vide = rien ne se passe / inerte » : `tagesbericht_auftrag_anlegen` refuse « Funktion ohne Abteilung — bitte zuerst eine Abteilung zuordnen » (`:360-363`) ; idem côté client `src/modules/tagesbericht/auftrag.js:59`.
- « Proposé par le code : » AUCUNE correspondance fonction→Abteilung ; seulement la liste des choix (`auftrag.js:42-46`, `KOORD_ROLLEN`).
- « Paie/Projets : » dépend des fonctions (à exclure : toute fonction de paie, et `projekt_*`).
- « À régler : bloqué » — nécessaire pour que les Aufträge marchent, mais aucune valeur dans le code : décision de la GF (pas de SQL, valeurs non inventées).

### tagesbericht_netz_uhr.edge_url (Kanal technique des Netz-Vorschläge)
- Table : `20261128900300_netz_vorschlaege.sql:69-79` (ligne `id=1` semée, `edge_url` NULL).
- « Vide = rien ne se passe » : `edge_url is null` → `letzter_grund = 'url_fehlt'`, aucun appel (`:321-324`) ; il faut aussi le secret Vault `netz_vorschlaege_schluessel` (`:327-335`, sinon `schluessel_fehlt`). Clé : `tagesbericht:netz`.
- « Proposé par le code : » seulement la forme imposée par le CHECK : `https://<ref 20 car.>.supabase.co/functions/v1/netz-vorschlaege`.
- « Paie/Projets : » non.
- « À régler : oui, sous condition » (si prod montre `url_fehlt`) ; la valeur se DÉDUIT de l'URL d'une autre horloge déjà posée (même projet), rien n'est inventé. Le secret Vault ne se pose pas ici.
```sql
-- service_role ; idempotent (ne touche qu'une edge_url encore NULL) ; aucune trace (la table n'a pas de journal).
update public.tagesbericht_netz_uhr u
   set edge_url = s.basis || '/functions/v1/netz-vorschlaege'
  from (select substring(x.edge_url from '^(https://[a-z0-9]{20}\.supabase\.co)') basis
          from (select edge_url from public.kraftstoff_lexoffice_uhr where edge_url is not null
                union all select edge_url from public.ln_mail_uhr where edge_url is not null) x
         limit 1) s
 where u.id = 1 and u.edge_url is null and s.basis is not null;
```

### dokumentation_schwellen (table)
- Table : `20260912220000_projekte_statistik_doku_tabellen.sql:588` ; aucune RPC d'écriture ; aucune lecture dans `src/` (grep hors tests/générés : 0). Le magasin réel est `state:dokumentation_regeln` (ci-dessous) ; `tabellen_klassen` le dit (`20260912270000_k1_tabellenklassen_und_bestand.sql:80`).
- « Vide = inerte (sans effet) » ; « Proposé : — » ; « Paie/Projets : » le module `dokumentation` est rangé côté Projekte par l'autopilote (`20261214120200_autopilot_autonomie.sql:68`).
- « À régler : non ».

### state:dokumentation_regeln (app_state, `.schwellen`)
- Lecteur : `src/modules/dokumentation/repository.js:952-955` → `schwellen()` `src/modules/dokumentation/regeln.js:47-55` (vide/absurde = standard). Écrivain : `regelnSpeichern` `repository.js:960-983` (droit `sonder.doku_schwellen`).
- « Vide = défauts du code (fonctionne) ».
- « Proposé par le code : » `regeln.js:20-31` : lnTage 7, tankbelegTage 14, materialTage 30, ausgabePruefungTage 3, tuevTage 30, anfrageTage 5, panneTage 3, problemTage 7, differenzEuro 20, dokumentTage 30.
- « Paie/Projets : » module classé Projekte par l'autopilote → ne pas régler sans la propriétaire.
- « À régler : non ».

### geld_lexoffice_frist
- Table : `20261214160000_geld_autopilot_lexoffice.sql:143` — donnée de RUNTIME (`frist_ab` par Beleg, posée par le déclencheur `trg_97_geld_lexoffice_frist`), pas un réglage. Le délai est une constante : `geld_lexoffice_frist_stunden() = 72` (en-tête `:27`).
- Neutralisée : `20261214160200_geld_lexoffice_nie_automatisch.sql:4-19` (décision propriétaire : l'envoi Lexoffice n'est JAMAIS automatique ; `geld_lexoffice_gewarnt_am` → NULL `:24-27`).
- « Vide = normal » ; « Proposé : 72 h (inutilisé) » ; « Paie/Projets : non » ; « À régler : non ».

### autopilot_* — niveaux (autopilot_stufe / autopilot_stufen_lesen / autopilot_darf)
- Aucune table `autopilot_stufen`. `autopilot_stufen_lesen()` (`20261214120400_autopilot_lecteur.sql:28-38`) rend `{}` si `read_from["zwilling:autopilot_1214"]` ≠ « an », sinon `autopilot_stufe(d)` pour netz, plan, terrain, ln, geld, res, verw, komm.
- `autopilot_stufe` (`20261214120200_autopilot_autonomie.sql:182-186`) lit **`zwilling_selbststaendigkeit`** (bereich du domaine, sinon `global`, sinon **2**) → table `zwilling_*` : couverte par la collègue. Semis de la migration `:60-63` : global 4, projekte 2.
- Agir seul exige : maîtresse `zwilling:autopilot_1214`="an" ET `autopilot:<dom>_1214`="an" (sauf netz) ET niveau ≥ 4 (`autopilot_darf`, dernière version `20261217120100_vernetzung_leser.sql:36-45` ; sous `vernetzung:leser_1217`+`concept:vernetzung_1217` le niveau vient de `vernetzung_stufe`, tables netz/zwilling).
- « Vide (table zwilling) = niveau 2 = seulement proposer ». « Paie : lohn/paie rejetés (`autopilot_bereich` null) ». « À régler : non ici » (renvoi collègue zwilling ; les clés read_from sont des interrupteurs).

### app_config « autopilot_terrain_1214:meldung_gf » (escalade des Meldungen non lues à la GF après 2 h)
- Lecteur : `autopilot_terrain_1214_meldung_gf_an()` `20261214140100_autopilot_terrain_lot2.sql:92-96` (absent/illisible = faux). Écrivain : `autopilot_terrain_1214_meldung_gf_setzen(p_an)` `:108-134` (upsert app_config, `geaendert_von = auth.uid()`, pas d'autre journal). Exige `autopilot_terrain_1214_an()`.
- « Vide = rien ne se passe (pas d'escalade) ».
- « Proposé par le code : » éteint — décision explicite de la propriétaire du 14.12 « Non pour l'instant. Mais on doit pouvoir einstellen » (`:88-90`).
- « Paie/Projets : » non.
- « À régler : non » (décision explicite contraire). Si la propriétaire le confirme malgré tout :
*(SQL retiré par DOSSIER le 19.12 : la propriétaire a dit « Non pour l'instant » ; rien à exécuter.)*

### projekt_soll_material
- Table : `20260912220000_projekte_statistik_doku_tabellen.sql:201` — positions de matériel au devis, PAR PROJET (FK `projekte`). Lecteurs : `src/modules/projekte/**` (SollLvMatrix, MachbarkeitPanel…).
- « Vide = pas de Soll pour le projet ». « Paie/Projets : Projets → NE PAS RÉGLER ». « À régler : non ».

### projekt_soll_stunden
- Table : même fichier `:192` — heures Soll par (projet, code). « Paie/Projets : Projets → NE PAS RÉGLER ». « À régler : non ».

### app_config « deadline_bestaetigung_h »
- Lecteurs : `20260717000004_triggers_planung.sql:245-247` et `20260717100002_p2_notification_triggers.sql:74-76` : `coalesce(v, 24)` h. Semé `20260718990000_seed_config.sql:439` (`24`) ; présent en prod selon `20261105030300_audit_e4_g6_036_app_config_weissliste.sql:19-25`.
- Note : le rappel réel des confirmations (`bestaetigung_erinnern`) ne lit PAS cette clé (jours J+1/J+3, `20261106120600_lauf4_bestaetigung_erinnerung.sql:26-27`).
- « Vide = défaut 24 (fonctionne) » ; « Proposé : 24 » ; « Paie/Projets : non » ; « À régler : non ».

### app_config « erinnerung_stufen_intervall_h »
- Lecteur : `20260717100002_p2_notification_triggers.sql:275-277` `coalesce(v, 12)`. Semé `seed_config.sql:450` (`12`). Même remarque (non lu par le lauf de confirmation actuel).
- « Vide = défaut 12 » ; « À régler : non ».

### app_config « ln_eskalation_ablehnungen » / « ln_eskalation_rolle »
- Lecteurs : `20260717300001_p4_ln_re_rpcs.sql:325-328` (`coalesce(v, 2)`) et `:41-50` (`coalesce(v, 'teamleiter')`). Semés `seed_config.sql:441-442` (`2`, `"teamleiter"`).
- « Vide = défauts (fonctionne) » ; « Proposé : 2 / teamleiter » (client : `LN_ESKALATION_SCHWELLE = 2`, `src/modules/ln/managementRepository.js:45`) ; « Paie/Projets : non » ; « À régler : non ».

### app_config « tankbeleg_erinnerung_tage »
- Lecteur : `20260717200002_p3_kraftstoff_rpcs.sql:264-265` ; semé `seed_config.sql:448` (`14`). « À régler : non » (semé ; vérifier la valeur, voir incertitudes).

### app_config « kraftstoff_verbrauch_auto_l100 », « kraftstoff_verbrauch_bus_l100 », « kraftstoff_preis_eur_l »
- Lecteur (dernier corps) : `20261024150000_kraftstoff_weg_toleranz_rpc.sql:129-137` : fiche véhicule, sinon clé, sinon `8`/`12` ; prix sinon `2`. Écrivain client : `src/modules/fuhrpark/repository.js:1729` (upsert). Semés `seed_config.sql:444-446`.
- « Vide = défauts (fonctionne) » ; « Proposé : 8 / 12 l/100 km, 2 €/l » ; « Paie/Projets : non » ; « À régler : non ».

### app_config « zuverlaessigkeit_start » / « bewertung_delta_stellungnahme »
- Lecteurs : `20260718400000_p5_dokumente_kosten_notation_todos.sql:375` (`coalesce(v,100)`), `:466` (`coalesce(v,-5)`). Semés `seed_config.sql:463-464`.
- « Vide = défauts » ; « Paie/Projets : `state:notation` est lu par la paie (commentaire `src/modules/dokumentation/repository.js:27`) → ne pas toucher » ; « À régler : non ».

### app_config « marge_ziel »
- Semé `20260912230000_j1_journale_und_audits.sql:608-610` (`20`). Aucun lecteur dans `src/` : la valeur vivante est `state:finanzen.margeZiel`, défaut `FIN_DEF.margeZiel = 20` (`src/lib/geld.js:14`).
- « Vide = inerte » ; « Paie/Projets : marge (finances/projets) » ; « À régler : non ».

### app_config « netz_frist_mindest »
- Lecteur : `netz_frist_mindest_tage()` `20261208021000_netz_frist_mindest.sql:66-76` : `{ "tage": 1…60 }`, absent = **14** ; clé `read_from["netz:frist_mindest_1208"]`.
- « Vide = défaut 14 (fonctionne) » ; « Paie/Projets : non » ; « À régler : non » (domaine Netz : voir aussi la collègue).

### app_config — clés de PAIE : « pausenregeln », « zuschlaege », « ausfall_bezahlt_mit_zuschlaegen », « arbzg », « urlaub_uebertrag_verfall »
- Semées `seed_config.sql:452-460` (alignées sur la paie). « Paie : OUI → NE PAS RÉGLER ». « À régler : non ».

### signale_v2_plan (canal / profils / Frist par type de cloche)
- Table + 135 lignes : `20261216300000_signale_v2.sql:32-44…` (`delete` puis `insert` : la migration EST le semis, générée depuis `src/modules/signale1216/signalPlan.js`) ; retouches `20261217201200`, `20261217201500`, `20261217201600`. Clé `read_from["concept:signale_v2_1216"]`.
- « Vide = comportement d'avant (la cloche passe telle quelle) » : `:189-190` (`if not found then return new`).
- « Paie : aucun type de paie dans le plan (`:8`) » ; lignes `nachtrag_entschieden`, `plan_lv` → projets (déjà posées, ne pas toucher). « À régler : non ».

### team_einreichen_ziel (Kanal : Abteilung qui reçoit une demande)
- `20261108202000_team_t2b_einreichen_ziel_bauleitung.sql:48-62…` semée par la migration (dont `vorschuss → lohn` : paie). « À régler : non ».

### state:unterkunft_regeln (app_state)
- Lecteur : `src/modules/unterkunft/repository.js:1991` → `regelnMitStandard` `src/modules/unterkunft/logic.js:1237-1239` ; côté serveur `uk_fristen_soll` (`20261105010200_audit_e3_unterkunft_fristen_glocken.sql`, fenêtre `vertragWarnTage`, « Vorgabe 60 »).
- « Vide = défauts (fonctionne) » ; « Proposé : bedarfAbStufe "fern", warnAuslastung 0.5 (`logic.js:772`), vertragWarnTage 60 (`logic.js:766`) » ; « À régler : non ».

### state:unterkunft_entscheidung_regeln (app_state)
- Lecteur : `src/modules/unterkunft/repository.js:2389` → `parameterMitStandard` (`src/modules/unterkunft/entscheidung.js:165`).
- « Vide = défauts appliqués MAIS affichés comme Vorschlag » : marque `PARAMETER_MARKE = "Vorschlag, von JOSAN zu bestätigen"` (`entscheidung.js:79`, `:273-277`) tant que `bestaetigtAm/bestaetigtVon` sont vides ; `fahrtRegel`, `kmSatzEuro`, `verbrauchL100`, `preisEurL`, `maxProNachtEuro` = null → « Regel fehlt » (comparaison des coûts de trajet inerte).
- « Proposé : `entscheidung.js:86-123` — kandidatAbKm 400, kandidatAbMinuten 180, mindestTageInFolge 2, empfehlungAbErsparnisProzent 15, zimmerTeilenErlaubt false, entscheidungsVorlaufTage 3, kandidatVerknuepfung "oder" ».
- « À régler : non » — la confirmation porte le nom d'une personne (bestaetigtVon) : un humain doit la donner ; les montants null ne sont pas proposés par le code.

### state:fahrgemeinschaft_regeln (app_state)
- Lecteur : `src/modules/fahrgemeinschaft/repository.js:1522` → `fgRegelnMitStandard` (`logic.js:673-678`).
- « Vide = défauts » ; « Proposé : zeitToleranzMin 60, umwegMaxKm 15, umwegMaxMin 20, startDistanzMaxKm 30, dienstZuerst true, verbrauchL100 8.5, kraftstoffPreis 1.8, privatAutosErlaubt true, minMitfahrer 1 » ; « À régler : non ».

### state:statistik_wirtschaftregeln (app_state)
- Lecteur : `src/modules/statistik/entscheidungen.js:372` → `wirtschaftRegelnMitStandard` (`src/modules/statistik/wirtschaft.js:152-160`).
- « Vide = défauts » ; « Proposé : margeGruen 12, margeOrange 5, qualitaetMin 70, verwaltungMethode "keine", verwaltungWert 0, prognoseHorizontTage 30 » ; « Paie/Projets : marges (proches des projets) » ; « À régler : non ».

### state:notation → `.regeln` (app_state)
- Lecteur : `src/modules/notation/repository.js:198` (`notationRegelnMitStandard`) ; standard `src/modules/notation/logic.js:92-123`.
- « Vide = défauts » ; « Paie : state:notation lu par la paie → NE PAS RÉGLER » ; « À régler : non ».

### ln_mail_einstellungen (Kanal : destinataires des LN par e-mail)
- `20261203001200_ln_mail.sql:103-117` : une ligne par projet (`projekt_key` = id de `state:projekte`) + `'*'` semée sans adresse. « Paie/Projets : Projets → NE PAS RÉGLER » (adresses non inventables). « À régler : non ».

### Hors réglage (vu, écarté)
`app_state_signal`, `v2_signal_marken`, `tagesbericht_erinnerungen`, `tagesbericht_fenster` (absences/Vertretung, personnes), `tagesbericht_ziele`/`ziele` (contenus), `alle_kanal_profil` (nom/description du canal), `sakra_kanal_*`, `kraftstoff_lexoffice_uhr`, `geld_autopilot_*`, `*_journal`/`*_spur` : journaux ou données, pas des réglages ; `kv_spiegel`, `kollision_spur`, `rechte_nur_aktives_profil` : interrupteurs.

---

## Tableau récapitulatif

| Réglage | Vide = | Proposé par le code | Paie/Projets | À régler |
|---|---|---|---|---|
| tagesbericht_fristen | rien (aucune échéance) | 5 règles Q-E (`netz_qe_saisie.sql:79-92`) | 1 ligne Projets exclue | **oui (4 lignes)** |
| tagesbericht_einstellungen | défaut 09:00–17:30 | 09:00–17:30 | — | non (semé) |
| tagesbericht_signale | constante 38 lignes | `vorrat_standard_reell.sql:33` | garde paie | non |
| tagesbericht_funktion_abteilungen | Aufträge refusés | rien | selon fonction | bloqué (décision GF) |
| tagesbericht_netz_uhr.edge_url | aucun appel (`url_fehlt`) | forme seulement | — | **oui sous condition** |
| dokumentation_schwellen (table) | inerte | — | module rangé Projekte | non |
| state:dokumentation_regeln | standards | 7/14/30/3/30/5/3/7/20 €/30 | module rangé Projekte | non |
| geld_lexoffice_frist | runtime | 72 h (neutralisé) | — | non |
| autopilot (niveaux) | niveau 2 (proposer) | global 4 / projekte 2 (semés) | lohn exclu | non ici (collègue zwilling) |
| autopilot_terrain_1214:meldung_gf | pas d'escalade | éteint (décision) | — | non (SQL optionnel) |
| projekt_soll_material | — | — | Projets | NE PAS RÉGLER |
| projekt_soll_stunden | — | — | Projets | NE PAS RÉGLER |
| deadline_bestaetigung_h | 24 | 24 | — | non |
| erinnerung_stufen_intervall_h | 12 | 12 | — | non |
| ln_eskalation_ablehnungen / _rolle | 2 / teamleiter | idem | — | non |
| tankbeleg_erinnerung_tage | (semé 14) | 14 | — | non |
| kraftstoff_verbrauch_* / preis | 8 / 12 / 2 | idem | — | non |
| zuverlaessigkeit_start / bewertung_delta | 100 / −5 | idem | lu par la paie | non |
| marge_ziel | inerte | 20 | finances | non |
| netz_frist_mindest | 14 | 14 | — | non |
| pausenregeln, zuschlaege, ausfall…, arbzg, urlaub… | — | — | **Paie** | NE PAS RÉGLER |
| signale_v2_plan | cloches inchangées | 135 lignes (migration) | 0 paie | non |
| team_einreichen_ziel | — | semé | 1 ligne paie | non |
| state:unterkunft_regeln | défauts | fern / 0.5 / 60 | — | non |
| state:unterkunft_entscheidung_regeln | défauts marqués « Vorschlag » | 400 km / 180 min / 2 / 15 % / 3 j | — | non (confirmation humaine) |
| state:fahrgemeinschaft_regeln | défauts | 60/15/20/30/8.5/1.8 | — | non |
| state:statistik_wirtschaftregeln | défauts | 12/5/70/keine/0/30 | marges | non |
| state:notation.regeln | défauts | DELTA_STANDARD | lu par la paie | NE PAS RÉGLER |
| ln_mail_einstellungen | ligne `*` sans adresse | — | Projets | NE PAS RÉGLER |

## COORD 19.12 01:55 — lu en prod (lecture seule)
- U1/U2/U3 : netz déjà en réel depuis le 02.12 (version 5, testmodus=false, standard_frei=true), les 17 clés « an », lignes id=1 présentes, netz_schutz_klassen 490. **Rien à faire (A).**
- B : zwilling_selbststaendigkeit = global 4 + projekte 2 (présent) ; zwilling_autonomie 1483 lignes, zwilling_ablauf_stufe 168 (auto-max posé). **Rien à semer (B).**
- C : tagesbericht_fristen 5 actives, edge_url présente. **Rien à faire (C).**
- **B4 = OUI** : l'auto-max a monté 89 lignes Projekte du catalogue (88 à 4, 1 à 5, effectif identique) et 11 Abläufe Projekte/Nachtrag (3–4). Contraire à l'ordre du Chef « tout automatique SAUF paie et projets » et à la ligne projekte=2. Décision COORD : ramener à 2 (proposer seulement), journal zwilling_regler_verlauf von_profil='voreinstellung_1219'. Écriture prod en attente de l'accord du Chef (garde d'écriture).
- **02:13 UTC — FAIT en prod, avec l'accord du Chef** : 89 lignes Projekte de zwilling_autonomie et 11 Abläufe Projekte/Nachtrag de zwilling_ablauf_stufe ramenés à 2 (une transaction). Vérifié après : 0 / 0 au-dessus de 2 ; 100 lignes zwilling_regler_verlauf von_profil='voreinstellung_1219' (vorher → nachher : retour possible ligne par ligne).
