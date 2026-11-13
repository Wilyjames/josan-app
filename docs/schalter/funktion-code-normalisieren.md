# Interrupteur `read_from["funktion.code_normalisieren"] = "ein"` (M2, REGISTRE n473)

12.11.2026. Migration `20261111429860_m2_n473_funktions_code_alte_schreibweisen.sql`.
Banc : `src/__tests__/zero-n473-1111/funktions-code-alte-schreibweisen-pglite.test.js` (16 tests ;
`N473_PROD=1` rejoue les attentes sur la prod nue : 7 rouges, le constat).
État : **AUS partout** (aucune entrée). La migration posée seule ne change rien (banc ②, ⑤ « retour »).

## Le défaut
`public.funktions_code` (la clef de comparaison des fonctions du serveur : `ma_voraussetzung_offen`,
`ma_gesperrte_funktionen`, donc `mitarbeiter.planbar` / `gesperrte_funktionen` via `trg_60_planbar`)
ne connaît pas les anciennes graphies du client (`ALTE_SCHREIBWEISEN`, `src/lib/funktionen.js`) :
`funktions_code('HIBA') = 'HIBA'`, le client lit `375`. Les portes de l'app normalisent (n473 côté client),
mais une écriture REST directe (`mitarbeiter.funktionen` : administrator, geschaeftsfuehrung, teamleiter,
verwaltung ; `dokument_typen.voraussetzung_fuer_funktionen` : administrator, verwaltung) garde l'ancienne graphie.
Prouvé au banc : un homme écrit « HIBA » (ou « helfer fa », « BUEP ») avec une pièce requise pour 375 (325)
périmée reste **planbar** au serveur, le client le dit bloqué ; un type écrit « HIBA » n'est dû à personne.

## Ce que l'interrupteur change
- `funktions_code(p)` : sans code à trois chiffres en tête, l'écriture pliée comme le client (trim, espaces
  réduits, NFC, majuscules) est cherchée dans `funktions_alte_schreibweisen()` (copie mot pour mot de la table
  client, 42 entrées), puis le texte après un nombre en tête. Trouvée → le code. Sinon → la réponse d'aujourd'hui.
- Graphie actuelle (« 375 HIB », « 100 ») : inchangée. Valeur inconnue (« Kranführer ») : inchangée, ni refusée
  ni effacée.
- Aucune donnée n'est réécrite : ni par la migration, ni à l'allumage. `ma_gesperrte_funktionen` nomme toujours
  la fonction dans l'écriture de l'homme (« HIBA »).
- `funktions_code` passe IMMUTABLE → STABLE (elle lit `app_config`) ; aucun index, colonne générée ni contrainte
  ne l'utilise (banc ②).

## Qui perd / gagne quoi
Aucun droit ne change (aucune policy, aucun grant de table). Ce qui change, c'est un **verdict** : un Mitarbeiter
dont la fiche porte une ancienne graphie et dont une pièce requise pour cette fonction est périmée devient
**non planbar** (comme le client le dit déjà), à la prochaine écriture de pièce (`trg_60_planbar`). C'est la raison
de l'interrupteur. Inversement aucun homme ne devient planbar.

## Avant d'allumer : compter (LECTURE SEULE, pour A)
```sql
-- lignes portant une ancienne graphie sans code en tête (ce que l'interrupteur va rapprocher)
with g as (
  select 'mitarbeiter' as tab, m.id::text as id, f
  from public.mitarbeiter m, unnest(coalesce(m.funktionen, '{}')) f
  union all
  select 'dokument_typen', t.id::text, f
  from public.dokument_typen t, unnest(coalesce(t.voraussetzung_fuer_funktionen, '{}')) f
), n as (
  select tab, id, f, regexp_replace(upper(normalize(btrim(regexp_replace(f, '\s+', ' ', 'g')), NFC)), '\s+', ' ', 'g') as p
  from g where substring(btrim(f) from '^([0-9]{3})(?![0-9])') is null
)
select tab, count(distinct id) as zeilen, count(*) as eintraege, array_agg(distinct f) as graphien
from n
where public.funktions_alte_schreibweisen() ? p
   or public.funktions_alte_schreibweisen() ? regexp_replace(p, '^[0-9]+ ?', '')
group by tab;
```
0 ligne partout → l'allumage ne change aucun verdict aujourd'hui (il ferme seulement la porte pour demain).

## Proposition de remise en forme (NON jouée, à part, décision A)
Réécrire les anciennes graphies au libellé du catalogue, comme `normFunktion` le ferait :
```sql
-- NON JOUÉE. Libellés = funktionsLabel(code) du client au 12.11.2026.
with lab(code, label) as (values ('100','100 SI'),('150','150 SA'),('175','175 SA W'),('200','200 HELFER'),
  ('225','225 ARB W'),('250','250 BAE'),('275','275 MO LF'),('300','300 SAS'),('325','325 BÜP'),
  ('350','350 HBÜP'),('375','375 HIB'),('400','400 ATWS BED'),('425','425 WS HFE'))
update public.mitarbeiter m
   set funktionen = (select array_agg(coalesce(l.label, f) order by o)
                       from unnest(m.funktionen) with ordinality u(f, o)
                       left join lab l on l.code = public.funktions_code(f) and public.funktions_code(f) <> f)
 where read_from_ein_et_comptage_verifie;   -- garde volontairement invalide : à écrire par A
```
Les libellés sont à vérifier contre `FUNKTIONS_KATALOG` le jour de la pose ; doublons à dédoublonner comme `normCodes`.

## Allumer
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"funktion.code_normalisieren": "ein"}'::jsonb where key = 'read_from';
select public.funktion_code_normalisieren_ein(), public.funktions_code('HIBA');   -- attendu : true, 375
```
Ordre : migration staging → migration prod → comptage → interrupteur staging → observation → interrupteur prod.

## Retour
```sql
update public.app_config set value = value - 'funktion.code_normalisieren' where key = 'read_from';
select public.funktions_code('HIBA');   -- attendu : HIBA
```
Immédiat, sans deploy. `planbar` se réaligne à la prochaine écriture de pièce.

## Limites connues
- `EIGENE_SCHREIBWEISEN` (sigles réglés par la maison dans `app:stammdaten`) : non connus du serveur.
- Code en tête hors catalogue (« 999 HIBA ») : le serveur garde « 999 » (aujourd'hui), le client lit 375 ;
  code de combinaison (« 302 SAS/BE ») : serveur « 302 », client `null`. Inchangés, hors n473.
- La table vit en deux copies (client, serveur) : le banc ④ rougit à la première divergence.
