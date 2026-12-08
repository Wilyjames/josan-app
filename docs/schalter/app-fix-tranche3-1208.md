# `read_from["app:fix_tranche3_1208"]` — App.jsx, lignes 11250 à 16950 : correctifs de la lecture complète du 08.12

M3, 08.12.2026, branche `m3/fix-app3-1208`, base `b27562e58a` (front prod). Constats :
`bus/travail/M3/AUDIT-COMPLET-1208/app-11250-16950.md` (46 constats). Clé **CLIENT** (lue par `schalterAn` via
`src/lib/fixTranche3_1208.js#ft3Lesen`), aucune migration, aucune table, aucun droit neuf, **aucun calcul de paie
modifié** (`src/lib/lohn.js` et `src/modules/lohn/logic.js` intacts).

App.jsx n'est touché QUE dans la tranche 11250-16950, ligne par ligne (aucune ligne insérée ni retirée : les
bancs qui citent App.jsx par numéro de ligne restent justes). Le reste du fichier est identique à la base.

## État livré : AN (règle d'allumage de la propriétaire, 08.12)

La clé reste le bouton de retour ; l'état livré est `"an"`. Preuves sous AN : bancs
`src/__tests__/m3-fix-tranche3-1208/` (UTC et Europe/Berlin), CSS sous AN (440/1280, clair/sombre),
paie : `src/lib/lohn.js` et `src/modules/lohn/logic.js` intacts — le calcul (Lohn-Monat, DATEV, export) ne change
pas. Seul effet sur un document de paie : le bulletin PDF / Wochen-Verlauf d'un homme qui a un HOMONYME ne porte
plus les Schichten de l'autre (B2, voulu) ; pour tout nom sans homonyme, bulletin identique à l'octet (banc md5).

### Comptage à blanc (lecture seule, comptes seulement — à jouer par la coordination)

L'allumage n'écrit rien par lui-même (aucune migration, aucun balayage) : il change des gestes. Ce qui dit son
effet sur les données réelles : le nombre de noms partagés (B2, n°12, 14, 18, 19) et de LN « hochgeladen » sans
fichier (n°46).

```sql
with ma as (
  select lower(regexp_replace(btrim(m->>'name'),'\s+',' ','g')) as n
  from public.app_state s, jsonb_array_elements(coalesce(s.value->'mitarbeiter','[]'::jsonb)) m
  where s.key='app:stammdaten'),
g as (select n, count(*) c from ma where n<>'' group by n),
ln as (select v from public.app_state s, jsonb_each(coalesce(s.value,'{}'::jsonb)) e(k,v)
       where s.key='state:ln' and jsonb_typeof(s.value)='object')
select (select count(*) from ma) as mitarbeiter,
       (select count(*) from g where c>1) as homonym_gruppen,
       (select coalesce(sum(c),0) from g where c>1) as homonym_fiches,
       (select count(*) from ln where v->>'st'='hochgeladen' and coalesce(v->>'fileId','')='') as ln_hochgeladen_ohne_datei,
       (select count(*) from ln) as ln_eintraege
```

## Valeurs

| valeur | effet |
|---|---|
| absente / toute valeur sauf `"an"` (**défaut : AUS**) | l'app d'avant : chaque site garde sa branche d'hier (`ft3()?neu:alt`, `alt` = le texte de la base). |
| `"an"` | les correctifs ci-dessous. |

## Sans clé (faille de sécurité — règle du brief)

- **B1 · XSS du bulletin de paie** (`printLohnabrechnung`) : `e.baustelle`, la Uhrzeit (`L.von-L.bis` / `e.uhrzeit`),
  les noms de Zuschlag (tableau et boîte), le nom et le mois du `<title>`, le Kürzel des catégories passent par `esc()`
  (lib/bugs947/htmlText.js), comme le reste de la fiche et comme `printEinsatzplan`. Un texte sans `& < > " '` sort à
  l'octet ; un texte qui en porte s'affiche pareil et ne s'exécute plus. Aucun montant ne change.

## Sous la clé (AN)

| n° | site | AN |
|---|---|---|
| B2 | Lohn-Monat › Verlauf + bulletin PDF | le menu porte `m.id` ; la fiche se choisit par identifiant (`gewaehlteFiche`). Nom SANS homonyme : liste et montants identiques à hier (filtre `gleicherName`, banc). Nom porté par deux fiches : seules les cellules `e.maId === id` ; catégories (`kategorienLohn`, `kategorienAusDaten`) sur la fiche choisie. |
| 3 | LohnView › hochladen | refus (`setLohn` → false) ou erreur après `saveFile` : le fichier posé est retiré (`dateiEntfernen`). |
| 4 | LohnView › löschen | l'entrée part d'abord ; refus → le fichier reste. |
| 5 | Lohn-Monat › « abgerechnet » | l'écriture se pose sur `state:lohnabschluss` RELU (intention vue à l'écran), plus sur l'instantané du rendu ; lecture impossible → message, rien d'écrit. Limite : le setter racine (`setLohnAb`, l.1976, hors tranche) ne rend pas de verdict. |
| 6 | idem | décocher demande le même droit `lohn_freigabe` que cocher. |
| 7 | CSV Lohn-Grundlage | Steuerklasse lue sur la fiche `v.maId` de la ligne. |
| 8 | Kraftstoff › Zuordnung | `darfSchreiben` lit `sd.schreibrechte`, comme le Leitstand. |
| 9 | LN `setRec`, `lnNotify`, MatTeamMsg | écritures fonctionnelles (`set(p=>…)`). |
| 10 | LN ablehnen | l'escalade (Teamleiter + Koordination) part APRÈS l'écriture tenue. |
| 11 | Optimierbar › Ablehnen | le refus est mémorisé pour la semaine (`vorschlagAbgelehnt`, clef `opt:<semaine>`) ; la proposition disparaît. |
| 12 | Optimierbar / Zwilling | candidat et destinataire résolus seulement si le nom est unique (`maEindeutig`) ; homonymes → pas de proposition, pas de cloche au mauvais homme. |
| 14 | SchichtDetail › personen | nom et identifiant de la MÊME case (abgerechnet → `abMaId`) ; Personalnummer par l'identifiant. |
| 15 | WhatsApp › Tag zurücknehmen | cloche à `z.e.maId`. |
| 16 | rueckName | un échec en chemin relit le tri-état (`best.refresh`). |
| 17 | WhatsApp gesendet | sans droit d'écrire `state:wa` : message d'information au lieu du silence. |
| 18 | Telefon-Erfassung | la liste porte `m.id` ; nom tiré de la fiche. |
| 19 | Antrag abgelehnt / Krank | `a.maId` d'abord (message de refus, Impakt, conflits Ist). |
| 20 | `.catch(()=>{})` | console + message (refus au demandeur) ; console (taux orphelin). |
| 21 | Fälle › Antworten | erreur → message ; refus → son motif réel (`r.grund`). |
| 22 | telErfassen | la suite (`abwesenheitWirkung`) qui tombe ne laisse plus le formulaire ouvert : message, formulaire fermé. |
| 24 | ZuschlagConfig | nom, %, €/h, von, bis, Lohnart s'écrivent en quittant le champ (une écriture par champ, plus une par frappe). |
| 25 | Vertragsart / Steuerklasse / DATEV-PNr | la ligne de Verlauf suit l'écriture tenue. |
| 26 | MatTeamMsg | l'équipe du jour = `geplanteSchicht` (confirmé ou non). |
| 27 | Material › alle übernehmen | garde double-clic (`doppelklick`). |
| 28 | AdressenErfassen | « N Baustellen-Adressen nicht gespeichert — Monat gesperrt ». |
| 29 | aujourd'hui / mois courant | jour de Berlin (`heuteIso`/`heuteMonat`) aux 21 sites cités. |
| 30 | LN › « LN setzen ✓ » | grisé sans droit `ln` (comme le select du même champ). |
| 33 | couleurs | jetons (`--st-warn`, `--st-gefahr`, `--akzent`, `--linie`, `--tx-muted`). |
| 34/35 | textes | `tt()` ; « 0 … gesendet » devient « Kein Mitarbeiter gefunden ». |
| 36 | Kraftstoff | « Verbrauch » affiché avec le repli 8 du calcul. |
| 37 | Schichten der Baustelle | infobulles « Schicht » au lieu de « Tag ». |
| 38 | Material | « Baustelle N » = `bi+1`. |
| 39 | LN | date « von » en jour de Berlin. |
| 40 | + Feiertag / Volumen | refus dit. |
| 41 | ZuschlagConfig journal | rejet de la promesse attrapé. |
| 42/43 | Zwilling | Verwerfen / Übernehmen demandent avant de jeter une simulation. |
| 44 | Plan | échecs `setDay`/`toggleDay`/`delB` dits (sauf `bereitsGemeldet`). |
| 45 | tris | sur copie. |
| 46 | LN select | « hochgeladen » n'est offert que si un fichier existe. |

## Non repris (voir rapport)

13 (le jeton 🏠 reçoit le NOM depuis l.6545, hors tranche), 23 (écriture fonctionnelle des Stammdaten : le setter
racine n'accepte pas de fonction et `mutiereStammdaten` n'arrive pas à ces écrans — passe par des lignes hors tranche),
31 (déjà gouverné par l'interrupteur `lo_setzen_nur_schreiber`), 32 (supposé ; le diff de la chaîne n'est pas exposé
par `ErsatzKetteHost`), la porte `tuer` du Zwilling (n°12, partie l.11857) et « RE setzen ✓ » (n°30, droit non établi).

## Bancs

`src/__tests__/m3-fix-tranche3-1208/` — fonctions vraies découpées dans App.jsx et rejouées contre la base
(`git show b27562e58a`) : AUS = base à l'octet (md5), AN = correctif ; XSS sans clé.

## Allumer (staging d'abord)

```sql
update public.app_config set value = value || '{"app:fix_tranche3_1208":"an"}'::jsonb where key = 'read_from';
```

## Éteindre

```sql
update public.app_config set value = value - 'app:fix_tranche3_1208' where key = 'read_from';
```
