# Allumage des clés candidates de la pose n — document (C, 18.12.2026)

Ordre COORD (« LOT SUIVANT : allumage-pose-n.md »). La pose n n'existe pas encore : chaque clé est lue sur **la branche qui
l'apporte**, par `git show <sha>:docs/schalter/<fiche>.md` (aucun checkout). Ce document **n'allume rien** : c'est la
coordination qui allume. Même forme que `allumage-pose-m.md`. Le script `scripts/allumage-1218/allumer.mjs` le lit
(`node scripts/allumage-1218/allumer.mjs docs/plan-1217/allumage-pose-n.md <clé>`).

Notation : `:T_AN` = l'heure UTC de l'allumage de la clé, ex. `'2026-12-19 08:00:00+00'`. Toutes les clés ci-dessous sont
**AUS tant qu'elles sont absentes** de `public.app_config` (`key = 'read_from'`).

**Toutes les clés retenues sont CLIENT SEULEMENT** : aucune migration, aucune fonction SQL ne les lit, aucune écriture en base.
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
| 4 | `concept:v2_vertraege_echt_1218` | client | `fix:v2_geld_sicht_1218` (FAIT) ; effet seulement dans les données des écrans Lage et Vergleich |
| 5 | `concept:v2_maxalter_1219` | client | `concept:v2_quellen_zeit_1218` et `concept:v2_echte_daten_1217` ; **accord des propriétaires des sources** |
| 6 | `concept:v2_ressource_rueckkehr_1219` | client | — (aucun écran ne l'importe encore : sans effet visible) |
| 7 | `concept:v2_pilot_1218` | client | — (aucun écran ne l'importe : sans effet visible) |
| 8 | `concept:v2_pilot_profil_1219` | client | `concept:v2_pilot_1219` (l'écran « Pilot » qui porte la carte) ; **décision de la GF** (phase « Pilot auf Lesen ») |
| 9 | `concept:v2_population_1219` | client | 8 ; **décision de la GF** (même phase) |
| 10 | `concept:v2_warum_1218` (MZ E/F) | client | `concept:v2_ecran_lage_1217`, `concept:v2_ecran_wochenplan_1217`, `concept:v2_ecran_dossier_1217`, `concept:v2_ecran_mz_1217` ; **aucune clé neuve** : E/F arrivent avec la pose si la clé est déjà « an » |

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

**Aucune clé avec serveur.** Aucune clé de paie ni de projet : la seule qui touche des prix et des projets est exclue (§ E).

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
-- attendu : geld_sicht « an » (FAIT 22:19:22Z) AVANT d'allumer ; après : les deux « an »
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

## E. Clés exclues ou sans clé

| Clé | Pourquoi |
|-----|----------|
| `concept:v2_audit_18_20_1219` (c2 54ec806598) | **Prix et projets**. Elle ouvre le total simulé d'un séjour (nuits × personnes × prix par nuit, en €) et compte le périmètre des projets dans le bilan. La règle de ce lot est « aucune clé paie/projets ». Elle n'a de toute façon aucun écran et aucun lecteur réel (« nicht gemessen » partout). À décider par la Geschäftsführung avec le Geld. |
| `vernetzung:wirkung_lohn_1217` (rappel) | paie : reste AUS (`allumage-pose-l-reste.md`) |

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
