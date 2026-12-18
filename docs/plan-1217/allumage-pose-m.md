# Allumage des clés « Empfehlung: an » de la pose m — document (C, 18.12.2026)

Ordre COORD 22:35 (« ALLUMAGE POSE M »). Pose lue : `reprise/pose-1218-m` @cf3ffdb0fc (tête du 18.12, 22:17Z).
**Relu contre la tête `reprise/pose-1218-m` @d25b2dccd9 (C, 18.12 23:40Z, ordre COORD 23:28)** avec `scripts/allumage-1218/allumer.mjs` :
- mêmes 13 fiches « Empfehlung: an » qu'à cf3ffdb0fc ; chacune des 11 clés a sa fiche et son lecteur dans `src`.
- **seule** `fix:v2_geld_sicht_1218` est lue « FAIT » (vraie : AN en prod depuis 22:19:22Z) ; aucun faux FAIT.
- 7, 8, 11 et 9 ont leurs contrôles avant / après propres. Les clés client 2 à 6 et 10 reprennent le bloc 0, voulu : rien à lire
  au serveur.
- les tables et fonctions du contrôle 0 (`zwilling_entscheidungen`, `zwilling_entscheidung_messungen`, `v2_dossier_an`,
  `v2_dossier_messung_an`, `zwilling_entscheidung_speichern`, `v2_dossier_verbotene_schluessel(jsonb)` avec
  `g6_wohnort_1218`, les deux lignes `tabellen_klassen`) sont bien créées par 490000 / 540000 / 540100, chacune avec son inverse.
- chaque retour est exactement `value - '<clé>'` ; les prérequis du tableau sont ceux des fiches.
- § 12 (`vernetzung:pont_1218`, section de B) est hors des 11 et n'a pas été relu ici.
Ce document **n'allume rien** : c'est la coordination qui allume. Pour chaque clé : son effet, le contrôle SQL **en lecture
seule** avant et après l'allumage (staging, puis prod), le retour et l'ordre conseillé. Même forme que `allumage-pose-l.md`.
Aucune requête ici n'écrit, sauf les blocs « Retour », qui ne servent que si un contrôle échoue. Aucun secret, aucune paie,
aucun nom de personne.

Notation : `:T_AN` = l'heure UTC de l'allumage de la clé (à remplacer, ex. `'2026-12-18 23:00:00+00'`). La carte des clés est
`public.app_config` (`key = 'read_from'`, `value` jsonb) ; toutes les clés ci-dessous sont **AUS tant qu'elles sont absentes**.

Relevé : tous les fichiers `docs/schalter/*.md` de la pose m dont le texte dit « Empfehlung: an » (variantes de casse et de
gras comprises). 13 fiches trouvées ; 11 retenues, 2 exclues (§ E). Les fiches ajoutées ce soir sans « Empfehlung » (modes,
Steuerung, Szenarien, Planspiel, R10, L2, L3, perf…) ne sont **pas** dans ce document : leur fiche ne recommande pas l'allumage.

## Ordre conseillé (vue d'ensemble)

| # | Clé | Côté | Prérequis (doivent être `an`) |
|---|-----|------|-------------------------------|
| 1 | `fix:v2_geld_sicht_1218` | client | **FAIT** : allumée par COORD en staging et en prod à 22:19:22Z (la clé est déjà dans la pose l) |
| 2 | `concept:v2_quellen_1218` | client | — |
| 3 | `concept:v2_bedingungen_libell_1218` | client | la Lage (écran déjà monté) ; `hotfix:stunden_einmal_1215` pour le total distinct |
| 4 | `concept:v2_lage_kopf_details_1218` | client | `concept:v2_ecran_lage_voll_1218` |
| 5 | `concept:v2_lage_gesten_1218` | client | `concept:v2_ecran_lage_voll_1218` ; « Optionen vergleichen » : `concept:v2_ecran_dossier_1217` |
| 6 | `concept:v2_vergleich_tranche_1218` | client | `concept:v2_ecran_vergleich_1217`, et `concept:v2_echte_daten_1217` **AUS** (copie) |
| 7 | `concept:v2_dossier_1218` | **serveur + client** | migration 20261218490000 ; `concept:vernetzung_1217` + `vernetzung:ausfuehrer_1217` |
| 8 | `v2audit:g6_wohnort_1218` | **serveur + client** | migration 20261218540000 ; avec 7 (à allumer **avec ou avant** 7 : aucun dossier sans la règle) |
| 9 | `concept:v2_ausfuehrung_1218` | client | 7 (dossier stocké) ; la Vernetzung (comme 7) |
| 10 | `concept:v2_audit_19_1218` | client | 9 (la carte qui la porte) |
| 11 | `v2audit:g3_messung_1218` | **serveur + client** | migration 20261218540100 ; 7 ; à l'écran 9 et 10 |
| 12 | `vernetzung:pont_1218` (B, LOTs 56–60, dont le pont projekte) | client | `concept:vernetzung_1217`, `vernetzung:ausfuehrer_1217`, `vernetzung:ereignis_1217`, `vernetzung:leser_1217` ; `vernetzung:wirkung_projekte_1217` **AUS** |

Pourquoi cet ordre : 1 d'abord (il retire des montants, il ne montre rien de plus) ; 2–6 sont des compléments d'écran en
lecture seule ; 8 précède 7 (la règle « pas de lieu de vie » doit être là au premier dossier stocké) — 8 sans 7 est sans
effet, donc sans risque ; puis 7 → 9 → 10 → 11, chacun s'appuyant sur le précédent.

**Clés client seules** (aucune migration, aucune fonction serveur ne les lit) : 1, 2, 3, 4, 5, 6, 9, 10.
**Clés avec serveur** (lues par une fonction SQL de la pose m) : 7, 8, 11.

---

## 0. Contrôle commun (avant et après chaque allumage)

```sql
-- les 11 clés et leurs prérequis
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array[
       'fix:v2_geld_sicht_1218', 'concept:v2_quellen_1218', 'concept:v2_bedingungen_libell_1218',
       'concept:v2_lage_kopf_details_1218', 'concept:v2_lage_gesten_1218', 'concept:v2_vergleich_tranche_1218',
       'concept:v2_dossier_1218', 'v2audit:g6_wohnort_1218', 'concept:v2_ausfuehrung_1218',
       'concept:v2_audit_19_1218', 'v2audit:g3_messung_1218',
       -- prérequis
       'concept:v2_ecran_lage_voll_1218', 'concept:v2_ecran_dossier_1217', 'concept:v2_ecran_vergleich_1217',
       'concept:v2_echte_daten_1217', 'hotfix:stunden_einmal_1215',
       'concept:vernetzung_1217', 'vernetzung:ausfuehrer_1217']) as k
where c.key = 'read_from'
order by k;
```

Attendu : seule la clé qu'on vient d'allumer change, et elle vaut exactement `an`. Un prérequis absent : **ne pas allumer**
la clé qui en dépend (elle serait sans effet, et l'effet ne pourrait pas être constaté).

```sql
-- contrôle 0 des trois migrations serveur de la pose m (avant 7, 8, 11)
select
  to_regclass('public.zwilling_entscheidungen') is not null              as dossier_tabelle,      -- 490000
  to_regclass('public.zwilling_entscheidung_messungen') is not null      as messung_tabelle,      -- 540100
  exists (select 1 from pg_proc where proname = 'v2_dossier_an')         as dossier_an,
  exists (select 1 from pg_proc where proname = 'v2_dossier_messung_an') as messung_an,
  exists (select 1 from pg_proc where proname = 'zwilling_entscheidung_speichern') as speichern,
  pg_get_functiondef('public.v2_dossier_verbotene_schluessel(jsonb)'::regprocedure) like '%g6_wohnort_1218%' as g6_im_koerper,  -- 540000
  (select count(*) from public.tabellen_klassen
    where tabelle in ('zwilling_entscheidungen', 'zwilling_entscheidung_messungen')) as klassiert;  -- attendu 2
-- attendu : true partout et klassiert = 2. Un false : la migration n'est pas posée → NE PAS allumer 7, 8, 11.
```

---

## 1. `fix:v2_geld_sicht_1218` (client seulement)

**FAIT — allumée par COORD en staging et en prod le 18.12 à 22:19:22Z.** La clé est déjà dans la pose l. Contrôle après,
à reporter ici : bloc 0 → `fix:v2_geld_sicht_1218 = an`, rien d'autre de changé. À l'écran, un profil hors Geld ne voit aucun
« € » dans le Vergleich et la Krise ; chefin les voit. Les autres clés suivent dans l'ordre à partir de 2.

**Effet** : hors des profils Geld (`chefin`, `statistiker`, `projektmanager` — la liste `GELD_PROFILE` existante, aucune
nouvelle), aucun montant n'est montré dans le Vergleich, la Krise et le Josan-Assistent, **à toute profondeur** (avant :
seulement au premier niveau, `kosten`/`total` des variantes passaient). Un montant écrit dans un texte devient « Betrag nicht
freigegeben ». Profils Geld : inchangés. C'est un correctif de confidentialité : il retire, il n'ajoute rien.

**Contrôle SQL** : la clé vaut `an` (bloc 0). Rien d'autre au serveur.

**Effet à constater à l'écran** : avec un profil hors Geld (ex. einsatzleiter de test), le Vergleich n'affiche aucun « € » ;
avec chefin, les montants restent.

**Retour** :

```sql
update public.app_config set value = value - 'fix:v2_geld_sicht_1218' where key = 'read_from';
```

Le filtre d'avant revient, objet identique (banc `v2/anschluss/__tests__/geld-sicht-1218.test.js`).

---

## 2. `concept:v2_quellen_1218` (client seulement)

**Effet** : sur chaque élément d'un écran V2 ou du Planspiel qui monte le tampon : « Stand hh:mm · Quelle » (heure de Berlin),
un des 6 états du concept 13.3 (gelesen · teilweise · veraltet · nicht gelesen · widerspruch · nicht erlaubt), S−1/S+1, et
« Neu lesen » quand l'hôte donne son geste. Aucune durée de validité inventée (« veraltet » seulement si l'hôte en passe une).
Une source de paie n'est jamais ouverte : elle reste « nicht gelesen ». Source sans droit : « nicht erlaubt », sans détail.

**Contrôle SQL** : la clé vaut `an` (bloc 0). Aucun appel réseau en plus : rien à lire au serveur.

**Effet à constater à l'écran** : la Lage V2 montre « Stand … · Quelle » sous ses éléments.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_quellen_1218' where key = 'read_from';
```

---

## 3. `concept:v2_bedingungen_libell_1218` (client seulement)

**Effet** : au-dessus de la liste « Bedingungen » de la Lage, la ligne du concept 10.2 « N Std. nach Ursache · Überschneidungen
noch offen » (avec `hotfix:stunden_einmal_1215` AN : « M Std. ohne Überschneidung · K Std. mehrfach gezählt »), les conditions
comptées en Fälle, et « Betroffene Schichten » déplié. Aucune valeur nouvelle : celle que la Lage calcule déjà
(`bedingungenMessen`, 28 jours). File non lue → « Bedingungen nicht gelesen » ; jamais 0 à la place de « nicht gemessen ».

**Contrôle SQL** : la clé vaut `an` (bloc 0). Rien au serveur.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_bedingungen_libell_1218' where key = 'read_from';
```

---

## 4. `concept:v2_lage_kopf_details_1218` (client seulement ; prérequis `concept:v2_ecran_lage_voll_1218`)

**Effet** : dans l'en-tête de la Lage complète : « KW 51 · So 13.12. abgeschlossen », la chaîne « Ausführung geschätzt … ·
Nachweise nicht gemessen · Freigabe nicht gelesen » (maillons 4–6 que la Lage rend déjà), et « Quellen prüfen · N ».

**Contrôle SQL** : la clé **et** `concept:v2_ecran_lage_voll_1218` valent `an` (bloc 0). Rien au serveur.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_lage_kopf_details_1218' where key = 'read_from';
```

---

## 5. `concept:v2_lage_gesten_1218` (client seulement ; prérequis `concept:v2_ecran_lage_voll_1218`)

**Effet** : dans l'en-tête de la Lage : « Ursache prüfen » (ouvre le « Warum? » du premier Einsatz non prêt) et « Optionen
vergleichen » (ouvre ses variantes ; seulement si `concept:v2_ecran_dossier_1217` est AN). Tout prêt → les deux gestes sont
inactifs et disent pourquoi. Aucune écriture.

**Contrôle SQL** : la clé et `concept:v2_ecran_lage_voll_1218` valent `an` ; noter la valeur de `concept:v2_ecran_dossier_1217`
(AUS → seul « Ursache prüfen » agit, c'est attendu).

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_lage_gesten_1218' where key = 'read_from';
```

---

## 6. `concept:v2_vergleich_tranche_1218` (client seulement ; prérequis `concept:v2_ecran_vergleich_1217`)

**Effet** : sous les variantes du Vergleich, le bloc « Erste Tranche » avec la **même Kennung** que Lage, Wochenplan et Dossier,
« heute (einzeln) / zusammen (V2) », « ohne / mit Verstärkung » ; coût du renfort « nicht gemessen ». Agit sur la **copie**
(données réelles AUS) : avec `concept:v2_echte_daten_1217` AN, le bloc ne s'affiche pas — ce n'est pas une panne.

**Contrôle SQL** : la clé et `concept:v2_ecran_vergleich_1217` valent `an` ; noter `concept:v2_echte_daten_1217`.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_vergleich_tranche_1218' where key = 'read_from';
```

---

## 7. `concept:v2_dossier_1218` (serveur ET client ; migration `20261218490000_v2_entscheidungsdossier.sql`)

**Effet** : le serveur lit la clé (`public.v2_dossier_an()`). AN : un dossier de décision (diagnostic, options, choix, qui,
quand) est stocké dans `public.zwilling_entscheidungen` (classe betrieb, aucune politique RLS : seules les fonctions security
definer y touchent ; garde `zwilling_regler_garde` = bureau Geschäftsführung/Disposition). « Décider » passe par l'exécuteur
de la Vernetzung avec la clé d'ordre `v2dossier:<id>:<option>` : **aucun second chemin d'écriture**, le serveur n'accepte
qu'un ordre existant de `zwilling_auftraege`. Une option qui touche la paie est refusée (`v2_dossier_paie`), comme toute clé
JSON de paie ou de motif d'absence (`v2_dossier_verbotene_schluessel`). AUS : chaque RPC répond 55000 avant toute lecture.
Aucun écran n'importe directement `speicher.js` : l'effet visible vient de 9.

**Prérequis** : contrôle 0 des migrations (bloc 0) ; `concept:vernetzung_1217` et `vernetzung:ausfuehrer_1217` AN
(`select public.vernetzung_ausfuehrer_an();` → true) ; 8 allumé avant ou en même temps.

**Contrôle avant** :

```sql
select public.v2_dossier_an() as schalter_an,                  -- attendu false avant, true après
       public.vernetzung_ausfuehrer_an() as vernetzung_an,     -- attendu true (sinon NE PAS allumer)
       (select count(*) from public.zwilling_entscheidungen) as dossiers_vorher;   -- noter la valeur (0 attendu sur une base neuve)
```

**Contrôle après** (après un dossier stocké depuis le bureau, ou sans trafic : « non mesuré ») :

```sql
-- ① les dossiers depuis l'allumage, par phase et par effet
select phase, effekt, count(*), max(erstellt_am) as zuletzt
from public.zwilling_entscheidungen
where erstellt_am >= :T_AN
group by phase, effekt
order by phase, effekt;
-- attendu : 'gespeichert' / 'entschieden' / 'verworfen' ; effekt NULL tant que non décidé

-- ② chaque dossier décidé pointe vers un ordre EXISTANT de la Vernetzung (jamais une copie)
select count(*) filter (where e.phase = 'entschieden' and e.effekt not in ('nichts', 'signal') and a.id is null) as ohne_auftrag,
       count(*) filter (where e.phase = 'entschieden') as entschieden
from public.zwilling_entscheidungen e
left join public.zwilling_auftraege a on a.id = e.auftrag_id
where e.erstellt_am >= :T_AN;
-- attendu : ohne_auftrag = 0

-- ③ aucun dossier ne porte de clé interdite (paie, motif d'absence ; lieu de vie si 8 est AN)
select count(*) as verbotene
from public.zwilling_entscheidungen
where erstellt_am >= :T_AN
  and (public.v2_dossier_verbotene_schluessel(diagnose) or public.v2_dossier_verbotene_schluessel(mandat)
       or public.v2_dossier_verbotene_schluessel(optionen));
-- attendu : 0
```

**Ne casse pas** : les ordres de la Vernetzung (`select status, count(*) from public.zwilling_auftraege where erstellt_am >= :T_AN
group by status;`) restent du même ordre qu'avant ; un dossier n'en crée pas d'autre que celui de l'option choisie.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_dossier_1218' where key = 'read_from';
-- puis : select public.v2_dossier_an();  → false (les RPC répondent 55000)
```

Les dossiers stockés restent (nie löschen) ; les ordres déjà lancés suivent leur propre retour (Vernetzung). Retour complet du
serveur seulement sur décision : `supabase/rollback/20261218490000_v2_entscheidungsdossier_inverse.sql` (fonctions retirées,
la table reste).

---

## 8. `v2audit:g6_wohnort_1218` (serveur ET client ; migration `20261218540000_v2_dossier_wohnort.sql`)

**Effet** : règle du Chef « jamais de ville pour un Mitarbeiter » : une clé JSON qui nomme le lieu de **vie** d'une personne
(`wohnort`, `wohnadresse`, `wohnsitz`, `heimatort`, `anschrift`, `privatadresse`), à toute profondeur, fait refuser le dossier
(22023 ; client : « Lohn, Abwesenheitsgrund oder Wohnort ist tabu »). Le lieu d'une Baustelle (`ort`, `adresse`) reste permis.
AUS : le refus d'avant (paie, motif d'absence), octet pour octet. Sans 7, aucun dossier n'est stocké : 8 seul est sans effet.

**Contrôle avant / après** (la fonction est pure : l'appeler ne lit et n'écrit aucune table de données) :

```sql
select public.v2_dossier_verbotene_schluessel('{"diagnose": {"person": {"wohnort": "x"}}}'::jsonb) as wohnort_tabu,
       public.v2_dossier_verbotene_schluessel('{"baustelle": {"ort": "x", "adresse": "y"}}'::jsonb)  as baustelle_frei,
       public.v2_dossier_verbotene_schluessel('{"option": {"lohn": 1}}'::jsonb)                     as lohn_tabu;
-- attendu AVANT : false, false, true ; APRÈS : true, false, true
```

**Retour** :

```sql
update public.app_config set value = value - 'v2audit:g6_wohnort_1218' where key = 'read_from';
-- puis la même requête : wohnort_tabu = false
```

Retour complet du serveur seulement sur décision : `supabase/rollback/20261218540000_v2_dossier_wohnort_inverse.sql` (corps
de 20261218490000).

---

## 9. `concept:v2_ausfuehrung_1218` (client seulement ; prérequis 7 et la Vernetzung)

**Effet** : dans « Mein Zwilling », sous les « Aufträge des Zwillings », la carte « Ausführung der Entscheidungen » : chaque
dossier stocké (200 derniers), l'option choisie, « Entschieden am » (heure de Berlin), et l'état de l'ordre de la Vernetzung lu
par jointure (Ausgeführt · Nicht ausgeführt · Wartet · Rückgängig gemacht · Ohne Wirkung · Noch nicht entschieden · Verworfen).
Les gestes sont ceux de l'exécuteur unique (Ja, Nein, Einspruch, Verwerfen, Rückgängig) : aucun ordre créé par l'écran.
Bureau seulement (`zwilling_regler_garde`) ; un compte Mitarbeiter ne voit rien.

**Contrôle SQL** : la clé vaut `an` et `select public.v2_dossier_an();` → true. Le serveur ne lit pas cette clé ; la carte
appelle `zwilling_entscheidungen_lesen` (déjà gardée). Aucune écriture propre :

```sql
-- l'écran seul n'ajoute aucun ordre : les ordres v2dossier:* viennent tous d'un dossier décidé
select count(*) as auftraege_ohne_dossier
from public.zwilling_auftraege a
where a.schluessel like 'v2dossier:%' and a.erstellt_am >= :T_AN
  and not exists (select 1 from public.zwilling_entscheidungen e where e.auftrag_id = a.id);
-- attendu : 0
```

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_ausfuehrung_1218' where key = 'read_from';
```

« Mein Zwilling » redevient identique (la carte rend `null`).

---

## 10. `concept:v2_audit_19_1218` (client seulement ; prérequis 9)

**Effet** : sous chaque dossier de la carte 9, les trois questions du concept 19.3 : **Versprochen** (objectif du mandat et
option choisie), **Getan** (état de l'ordre, « Ausgeführt am … »), **Belegt durch** (sources lues avec version, et celles
« nicht gelesen »). Rien n'est déduit ; aucun montant, aucun nom, aucun motif.

**Contrôle SQL** : la clé et `concept:v2_ausfuehrung_1218` valent `an` (bloc 0). Aucune lecture de plus au serveur.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_audit_19_1218' where key = 'read_from';
```

---

## 11. `v2audit:g3_messung_1218` (serveur ET client ; migration `20261218540100_v2_dossier_messung.sql` ; prérequis 7, écran 9 + 10)

**Effet** : le serveur lit la clé avec le dossier (`public.v2_dossier_messung_an()` = `v2_dossier_an()` ET la clé). AN : dans
les trois questions, « Ergebnis erfassen » (4 champs texte : population, période, résultat, source ; aucun `<select>`) ajoute
une ligne à `public.zwilling_entscheidung_messungen` (classe betrieb, **jamais réécrite**), seulement pour une décision exécutée
(ordre « ausgefuehrt ») ou sans ordre (Stufe 0/1). Sinon « Ergebnis nicht gemessen ». Mitarbeiter : 42501.

**Contrôle avant** :

```sql
select public.v2_dossier_messung_an() as schalter_an,          -- false avant, true après
       (select count(*) from public.zwilling_entscheidung_messungen) as messungen_vorher;
```

**Contrôle après** :

```sql
-- ① chaque mesure vise une décision exécutée ou sans ordre
select count(*) as messungen,
       count(*) filter (where not (e.phase = 'entschieden'
                                   and (e.auftrag_id is null or a.status = 'ausgefuehrt'))) as unzulaessig
from public.zwilling_entscheidung_messungen m
join public.zwilling_entscheidungen e on e.id = m.entscheidung_id
left join public.zwilling_auftraege a on a.id = e.auftrag_id
where m.erfasst_am >= :T_AN;
-- attendu : unzulaessig = 0 ; messungen = 0 → « pas encore utilisé », pas une réussite

-- ② les mesures d'avant ne bougent pas (table ajoutée seulement)
select count(*) from public.zwilling_entscheidung_messungen where erfasst_am < :T_AN;
-- attendu : = messungen_vorher
```

**Retour** :

```sql
update public.app_config set value = value - 'v2audit:g3_messung_1218' where key = 'read_from';
-- puis : select public.v2_dossier_messung_an();  → false (RPC 55000, l'écran rend le même texte qu'avant)
```

Les mesures restent (nie löschen). Retour complet seulement sur décision :
`supabase/rollback/20261218540100_v2_dossier_messung_inverse.sql` (fonctions retirées, la table reste).

---

## 12. `vernetzung:pont_1218` — le pont : un Ablauf fini à la main lance ses suites (client ; aucune migration ; section de B, 18.12 22:40)

Lots B 56 à 60, tous dans la pose m : 56 (socle), 57 (res), 58 (plan, et la route `befehl` de `lib/befehle.js`), 59 (netz),
60 (projekte, `a1de317ec3`). Fiche : `docs/schalter/vernetzung-pont-1218.md`.

**Effet** :
- *Sans la clé*, une fin d'Ablauf ne déclenche la Vernetzung (V7) que si c'est le Zwilling qui a exécuté le dernier pas.
- *Avec la clé*, une fin faite **à la main** par le bureau la déclenche aussi. Ces fins sont reconnues à un point de passage
  unique de l'app : une `aktion` du Verlauf, un RPC, une méthode d'un dépôt, un `befehl`, ou un appel explicite `pontEnde` dans
  le module.
- Le client appelle alors `ereignisMelden({ art: "ablauf_ende", ref: "hand:<objet>", ablauf })`, qui suit le chemin de V7 :
  - le journal serveur `public.vernetzung_ereignis_melden` écrit une ligne par suite dans `public.vernetzung_ereignis` ;
  - le premier pas de chaque suite passe par l'exécuteur commun `stufeHandeln` (niveau réglé au pupitre, plafond du geste,
    « kreis » ≤ 3).
  - Si la clé du domaine de la suite (`vernetzung:wirkung_<domaine>_1217`) est AUS, aucun ordre ne part (« ohne_geste ») : il
    ne reste que la ligne du journal.
- Ce qui est exclu :
  - la paie : jamais suivie (exclue du registre) ; une suite de paie a `tun = 'paie'` et rien ne part ;
  - les fins de retour (`PONT_RETOUR`) ne lancent jamais de suite ;
  - ce que le Zwilling exécute lui-même (`alsZwilling`) ne repasse pas par le pont.
- **Pont projekte (LOT 60)** : 10 Abläufe suivis.
  - 7 en table : `D2.bautagebuch.eintrag` (RPC `bautagebuch_schreiben`), `D2.bautagebuch.freigabe`, `akteAnlegen`,
    `akteWaehlen`, `nachtragBeantragen`, `nachtragEntscheiden` et `projektModusSetzen` de `projekte.ablauf.*`.
  - 3 explicites : `D2.anschlaege.erinnern`, `D2.projektierung.schichtAusPlan`, `D2.projektierung.planLesen`.
  - 11 sont non suivis, avec leur raison dans `pontDomaenen/projekte.js`.
  - **Toutes leurs suites sont dans le domaine `projekte`**, entre autres `projekte.ablauf.nachtragAbrechnen` (saisie de
    paiement), `lvLoseFuehren` et `lnVersandEinrichten`. Projekte reste **manuel** sur ordre du Chef (§ D) : avec
    `vernetzung:wirkung_projekte_1217` AUS, le pont projekte **ne crée aucun ordre**. Il ne laisse qu'une ligne de journal par
    suite (`tun` = ce que le niveau commanderait).
  - **Ne pas allumer `vernetzung:wirkung_projekte_1217` avec ce lot.**

**Prérequis** (tous `an`, sinon le pont est muet) :
- `concept:vernetzung_1217` (la maîtresse) ;
- `vernetzung:ausfuehrer_1217`, car `vernetzung_ereignis_an()` l'exige ;
- `vernetzung:ereignis_1217` (V7) ;
- `vernetzung:leser_1217`, pour que la clé soit relue à chaque carte. Sans elle, le pont ne s'arme qu'au premier chargement de
  la carte : allumage effectif au rechargement de la page.

Migrations déjà posées : `20261217120400` (ordres), `20261217120600` (journal V7).

Le pont arme aussi les domaines déjà allumés : `res`, `plan`, `netz` et `befehl` peuvent créer des ordres si leur clé
`vernetzung:wirkung_<domaine>_1217` est AN. C'est voulu (B 56–59), mais à constater dans le contrôle ② ci-dessous.

**Contrôle avant** :

```sql
-- les clés du pont et de ses prérequis
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['vernetzung:pont_1218', 'concept:vernetzung_1217', 'vernetzung:ausfuehrer_1217', 'vernetzung:ereignis_1217',
                  'vernetzung:leser_1217', 'vernetzung:wirkung_projekte_1217', 'vernetzung:wirkung_res_1217',
                  'vernetzung:wirkung_plan_1217', 'vernetzung:wirkung_netz_1217', 'vernetzung:wirkung_lohn_1217']) as k
where c.key = 'read_from'
order by k;
-- attendu : les 4 prérequis = an ; wirkung_projekte_1217 et wirkung_lohn_1217 absentes (AUS)

select public.vernetzung_ereignis_an() as v7_an,                                      -- attendu true (sinon NE PAS allumer)
       (select count(*) from public.vernetzung_ereignis where ref like 'hand:%') as hand_vorher;   -- noter (0 attendu)
```

**Contrôle après** (après une fin faite à la main par le bureau, par ex. un Bautagebuch-Eintrag ; sans trafic : « non mesuré ») :

```sql
-- ① les fins à la main depuis l'allumage, par Ablauf, suite et ce que le niveau a commandé
select ablauf_id, folge, tun, count(*) as n, max(am) as zuletzt
from public.vernetzung_ereignis
where ref like 'hand:%' and am >= :T_AN
group by ablauf_id, folge, tun
order by ablauf_id, folge, tun;
-- attendu : seulement des Abläufe du registre (pont.gen.js + pontDomaenen) ; aucune ligne tun = 'paie' qui ait un ordre (②)

-- ② aucun ordre dans un domaine dont la clé est AUS ; aucun ordre de paie ; pas d'ordre Projekte
select a.ablauf, d.domaene, a.status, count(*) as n
from public.zwilling_auftraege a
left join public.zwilling_ablauf_domaene d on d.ablauf_id = a.ablauf
where a.erstellt_am >= :T_AN
group by a.ablauf, d.domaene, a.status
order by d.domaene, a.ablauf;
-- attendu : aucune ligne domaene = 'projekte' ni 'lohn' ; les autres domaines seulement si leur clé wirkung_* est AN

-- ③ un même signal rejoué n'écrit rien de plus (unique (ablauf_id, ref, folge))
select ablauf_id, ref, folge, count(*) from public.vernetzung_ereignis
where am >= :T_AN group by ablauf_id, ref, folge having count(*) > 1;
-- attendu : 0 ligne
```

**Ne casse pas** : les écritures du bureau elles-mêmes. Les enveloppes observent la réponse et ne relancent jamais la requête ;
un échec ou un refus de l'écrivain n'est pas signalé. Contrôle : aucune hausse des erreurs client (`fehlerZaehler`) sur la
fenêtre.

**Retour** :

```sql
update public.app_config set value = value - 'vernetzung:pont_1218' where key = 'read_from';
```

- À la carte suivante (avec `vernetzung:leser_1217`), sinon au rechargement : l'oreille est vidée ; les enveloppes posées
  restent, muettes.
- Les lignes du journal restent (nie löschen). Les ordres déjà créés suivent leur propre retour : Ja, Einspruch, Rückgängig
  de la Vernetzung.
- Aucune migration à défaire.

**Place dans l'ordre** : **12, après 1 à 11**, et pas avant que V7 (`vernetzung:ereignis_1217`) ait tourné une journée sans
écart (§ 0), parce que le pont multiplie les signaux de fin de V7. Il est indépendant des clés V2 7 à 11. Les clés de domaine
`vernetzung:wirkung_*` restent hors de ce document : `projekte` et `lohn` restent AUS, sur ordre du Chef.

---

## D. Défauts proposés par le compte 2 pour le lot EINSTELLUNG (`c2-einstellen-a-1219` ca8427420b, `-b-1219` 1fe7773c69)

**À savoir d'abord** : ces deux branches ne sont **pas** dans la pose m, et leurs fichiers `voreinstellung.js` ne sont importés
par **aucun** écran ni module (ils le disent eux-mêmes : « personne n'importe ce fichier, sortie identique »). Ils n'ont donc
**aucune clé à allumer** ni aucun effet tant qu'un lot ne les branche pas. Ce qui suit est la liste que je retiens pour ton lot
EINSTELLUNG, après relecture de chaque source citée dans la pose m (fichier:ligne vérifié le 18.12, 22:18Z).

Règle appliquée : **garder seulement ce qui n'invente rien** = une valeur déjà écrite dans le dépôt (constante d'un moteur, type
de signal de `signalPlan.js`) ou une ligne exacte du concept. **Projekte, Lohn et Geld restent manuels.**

### D.1 Gardés (la valeur existe déjà dans le dépôt)

| Domaine | Réglage | Valeur | Source vérifiée |
|---------|---------|--------|-----------------|
| modell | `frischMin` (frisch) | 30 Min. | `zwillingRegler/conceptReste/frische.js:22` `REGELKREIS_FRISCH_MIN = 30` |
| modell | `veraltetMin` (veraltet) | 24 Std. | `zwillingRegler/stundenKette.js:115` `FRISCH_STUNDEN = 24` |
| modell | `wiederkehrFensterMin` | 28 Tage | `koordination/logic.js:2396` `WIEDERKEHR_TAGE = 28` |
| modell | `vorbereitungMin` | 0 | défaut déjà en place dans `modell/ressourcen.js` (rien de changé ; « nicht gemessen » reste dit) |
| personal | `pflichtQuellen` | les 7 sources que le lecteur produit déjà | `personal/lesen/quellen.js`, `personenLesen.js` (Abwesenheiten : la source, jamais le motif) |
| szenario | `referenz` | P0 | `szenario/krise.js` stresstest `referenz = "P0"` (déjà le défaut du moteur) |
| ziel | `entscheider` | Geschäftsführung | `ziel/lesen/realZustand.js:86` `empfaenger: { entscheider: "Geschäftsführung" }` |
| propagation | `frist` d'un événement | celle du type de signal V2 du même fait, **en Std. seulement** : nicht_verfuegbar 4 · schicht_verschoben 8 · fahrer_fehlt 4 · panne 4 · material_fehlt 8 · unterkunft_weg 8 · terrain_alarm 1 | `signale1216/signalPlan.js` (`frist: { std: … }` de `ma_absage`, `fahrt_nach_planaenderung`, `fahrgemeinschaft_problem`, `fz_panne`, `material_nicht_bereit`, `unterkunft_problem`, `ma_notfall`) |
| dossier | `widerspruchMinuten` | 24 Std. | `v2/autonomie/zulaessigkeit.js` `EINSPRUCH_STUNDEN = 24` (= `ausfuehrung/tore.js:35` `EINSPRUCH_MINUTEN`) |
| dossier | `pruefHorizont` | 24h | `v2/zeit/zeitachse.js:28` `HORIZONTE` « 24h » |
| ausfuehrung | `stufe` par défaut | 2 (« Josan schlägt vor ») — **jamais plus** | `v2/autonomie/zulaessigkeit.js:40` `STANDARD_STUFE { _sonst: 2 }` = le `coalesce(…, 2)` du serveur |
| ausfuehrung | `einspruchMinuten` | 24 Std. | `ausfuehrung/tore.js:35` |
| zeit | `zustaendig` du Wochenplan | einsatzleiter (un profil, jamais une personne) | `signale1216/signalPlan.js:118` `zuweisung_status` → einsatzleiter |

### D.2 Laissés manuels ou écartés (et pourquoi)

| Réglage proposé | Décision | Pourquoi |
|-----------------|----------|----------|
| ziel `betraegeSehen = ["Geschäftsführung"]` | **écarté** | Geld reste manuel ; et la valeur contredit la liste existante `GELD_PROFILE` (chefin, statistiker, projektmanager, `v2/anschluss/sicht.js:32`) : ce serait une seconde règle inventée |
| ziel `kostenObergrenze`, dossier `kostenGrenze` | **manuel** (déjà `null` chez le compte 2) | un plafond d'argent est une décision de la direction (concept 8.1) ; aucun chiffre du dépôt |
| ziel `bestaetiger = ["Disposition"]` | **à confirmer par le Chef, non retenu** | le concept 7.9 dit que le justificatif est *remis* à la Disposition ; qu'elle *confirme les dépendances* est une lecture, pas une valeur du dépôt |
| ziel `robustheit` (chaque Verstärkung externe sagt einzeln ab) | **non retenu** | génère des perturbations que personne n'a choisies (le concept 9.4 les donne en exemple) : cela changerait le verdict des variantes ; à décider par la Geschäftsführung |
| propagation : frist en Werktage (`nachweis_ablauf` 1 Wt, `schicht_ende`/`ln_abgelehnt` 2 Wt) | **laissé au système des signaux** (comme le propose le compte 2) | le calendrier des jours fériés passe par la paie (`lib/feiertagListe` → `lib/lohn`) : la V2 ne le lit pas |
| propagation : `anfrage`, `auftrag_geaendert`, `lv_knapp`, `rechnung`, `baustellenende` | **manuel** (liste `MANUELL` du compte 2) | Projekte et Geld : ordre du Chef |

---

## E. Clés exclues de ce document

| Clé | Pourquoi |
|-----|----------|
| `bestaetigung:woche_ablehnung_kommend` (fiche du 12.11) | « Betrifft Lohnstunden → Entscheidung des Inhabers » : une semaine refusée change les heures qui partent en paie. **Proche de la paie : exclue**, la décision reste au propriétaire. |
| `netz:echt_anwenden_1202` (fiche du 02.12) | « Empfehlung: AN lassen » vise une clé d'avant la pose m (Netz, déjà décidée le 02.12), pas une clé de ce soir. Hors périmètre. |

Aucune des 11 clés retenues ne lit ni n'écrit la paie. Plusieurs disent explicitement qu'elles la tiennent à l'écart :
- 1 retire les montants hors profils Geld ;
- 2 ne lit jamais une source de paie (« nicht gelesen ») ;
- 7 et 8 refusent toute clé de paie ou de motif d'absence ;
- 9, 10 et 11 n'affichent aucun montant.

---

## Ce que ce document ne fait pas

- Il n'allume rien et ne lance rien : l'allumage et les requêtes sont faits par la coordination.
- Les noms de colonnes et de fonctions viennent des migrations de la pose m (`20261218490000`, `20261218540000`,
  `20261218540100`, `20261217120400_vernetzung_auftraege`). Une erreur de colonne au staging se corrige ici avant la prod.
- Sans trafic dans la fenêtre, un contrôle « après » vide se dit « non mesuré », jamais « 0 erreur, donc bon ».
