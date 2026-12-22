# p14-sql — contrôle avant / après (C2-ROUGES-SUITE, 22.12.2026)

Ordre : **124000, 124100, 124200**. Retour : **inverse 124200, puis 124100, puis 124000**. Staging d'abord, puis prod.

Migration : `supabase/migrations/20261222124000_vernetzung_d1_nachtrag_1222.sql` ; inverse :
`supabase/rollback/20261222124000_vernetzung_d1_nachtrag_1222_inverse.sql`.

**Rejouable en upsert : OUI, ce fichier-là.** Il ne contient que des `INSERT … ON CONFLICT DO UPDATE` (les mêmes clauses que
les migrations posées) : le rejouer deux fois donne la même base. Aucune fonction, table, colonne, aucun DELETE, aucune paie.

**Rejouer les 4 fichiers posés entiers (20261217120300/120500/120600/120700) : NON.** Ils redéfinissent des fonctions
(`vernetzung_stufe`, `zwilling_auftrag_anlegen`, `vernetzung_ereignis_melden`) dont des migrations plus récentes ont changé le
corps, et 20261218530000 a traduit des signaux après eux : les rejouer ramènerait ces fonctions et ces textes en arrière.
Leurs fichiers changent dans p14-sql pour rester égaux à leurs scripts (`--check` 0) ; à la base, seul ce delta s'applique.

## A · avant (staging, puis prod) — à garder

```sql
-- A1 · comptes
select 'kette' t, count(*) from public.zwilling_ablauf_kette union all
select 'domaene', count(*) from public.zwilling_ablauf_domaene union all
select 'kettenende', count(*) from public.vernetzung_kettenende union all
select 'folgen', count(*) from public.vernetzung_folgen;
-- A2 · les 5 nouveaux Abläufe : attendu 0 ligne
select 'kette' t, ablauf_id from public.zwilling_ablauf_kette where ablauf_id = any(:'neu') union all
select 'domaene', ablauf_id from public.zwilling_ablauf_domaene where ablauf_id = any(:'neu') union all
select 'kettenende', ablauf_id from public.vernetzung_kettenende where ablauf_id = any(:'neu');
-- A3 · la suite modifiée : attendu le signal d'hier (« cloche zuweisungStatusNotif woche:true « Ganze Woche bestätigt » an die Einsatzplanung »)
select von, nach, schritt, signal, luecke from public.vernetzung_folgen
 where (von, nach) = ('D1.bestaetigung.wocheBestaetigen','D1.durchfuehrung.feststellen');
-- A4 · empreinte de TOUT LE RESTE (doit être identique après)
select md5(string_agg(x, '|' order by x)) from (
  select 'k:'||ablauf_id||':'||coalesce(kette,'∅')||':'||paie x from public.zwilling_ablauf_kette where ablauf_id <> all(:'neu') union all
  select 'd:'||ablauf_id||':'||domaene from public.zwilling_ablauf_domaene where ablauf_id <> all(:'neu') union all
  select 'e:'||ablauf_id||':'||coalesce(domaene,'∅') from public.vernetzung_kettenende where ablauf_id <> all(:'neu') union all
  select 'f:'||von||'>'||nach||':'||coalesce(schritt,'∅')||':'||paie||':'||coalesce(signal,'∅')||':'||coalesce(luecke,'∅')||':'||kreis
    from public.vernetzung_folgen
   where (von, nach) <> ('D1.bestaetigung.wocheBestaetigen','D1.durchfuehrung.feststellen')
) s;
```

avec, dans psql : `\set neu '{D1.app.demoLadenModule,D1.bestaetigung.erinnerungMitteilungenAblegen,D1.bestaetigung.wochenprojektionSetzen,D1.projekte.planLvGlockeSenden,D1.stammdaten.wochenkontingentSetzen}'`

## B · après — attendu

| requête | attendu |
|---|---|
| A1 | kette **+5**, domaene **+5**, kettenende **+5**, folgen **inchangé** |
| A2 | **15 lignes** : 5 kette (kette null, paie false), 5 domaene, 5 kettenende (domaines : plan ×3, projekte, verw) |
| A3 | wocheBestaetigen → `écriture du dernier geste : kv:state:conf (projection v1 via onLegacy après Ganze Woche) (aucun signal hors écran)` ; schritt inchangé |
| A4 | **même md5** qu'avant |

Rejouer la migration une 2e fois : A1–A4 identiques au 1er « après ».

## C · inverse — attendu

A1 et A3 reviennent aux valeurs « avant » ; A2 rend 0 ligne, sauf une ligne kette qu'un niveau (`zwilling_ablauf_stufe`) ou un
plafond (`zwilling_ablauf_deckel`) vise : elle reste, à dessein (donnée posée par quelqu'un) ; A4 même md5.

## Note

Le nouveau signal de wocheBestaetigen est au format de ses voisins déjà posés (« écriture du dernier geste : … (aucun signal hors
écran) », p. ex. D1.dispoteam.alleMitarbeiter) : D1 réassemblé dit que le dernier geste de « Ganze Woche bestätigen » écrit la
projection, la cloche venant avant. Le texte est français comme ces voisins (non traduit par 20261218530000).

## D · 20261222124100_auto_max_d1_nachtrag_1222 (accord COORD2 « B »)

Généré par `scripts/vernetzung/auto-max-bauen.mjs` (--check 0). Rejouable : sauvegarde `on conflict do nothing`, écritures en upsert.
Sous la clé `vernetzung:auto_max_1217` : clé AUS (ou 202000 absente) → AUCUNE donnée écrite.

```sql
-- D1 · avant ET après : la clé
select public.vernetzung_auto_max_an();
-- D2 · plafonds et niveaux des 5 Abläufe (avant : 0 ligne ; après, clé AN : 5 plafonds = 1, 0 niveau)
select 'deckel' t, ablauf_id, deckel::text v from public.zwilling_ablauf_deckel where ablauf_id = any(:'neu') union all
select 'stufe', ablauf_id, stufe::text from public.zwilling_ablauf_stufe where ablauf_id = any(:'neu');
-- D3 · empreinte de TOUS les autres plafonds et niveaux (identique avant / après / après l'inverse)
select md5(string_agg(x, '|' order by x)) from (
  select 'd:'||ablauf_id||':'||deckel||':'||coalesce(domaene,'∅') x from public.zwilling_ablauf_deckel where ablauf_id <> all(:'neu') union all
  select 's:'||ablauf_id||':'||stufe||':'||coalesce(quelle,'∅') from public.zwilling_ablauf_stufe where ablauf_id <> all(:'neu')
) s;
-- D4 · la sauvegarde (après, clé AN : 10 lignes, toutes « vorher » null ; absente après l'inverse)
select art, count(*), count(vorher) from public.zwilling_auto_max_d1_vorher group by art;
```

| | avant | après (clé AN) | après (clé AUS) | après les deux inverses |
|---|---|---|---|---|
| D2 | 0 ligne | 5 × `deckel = 1`, 0 `stufe` | 0 ligne | 0 ligne |
| D3 | md5 X | **X** | **X** | **X** |
| D4 | table absente | deckel 5 / 0, stufe 5 / 0 | table vide | table absente |

Preuve (PGlite, schéma réduit) : clé AN → 5 plafonds, rejeu identique ; clé AUS → rien ; inverses 124100 puis 124000 → base
identique à l'octet à l'état d'avant (`scratchpad/p14sql/probe2.mjs`, non livré).

## E · 20261218600000_projekte_deckel (posée) — rien à rejouer

Le fichier ne change pas. `auto-max-bauen.mjs` le calcule désormais depuis le gel `src/lib/vernetzung/autoMax.600000.json`
(autoMax.gen.json à la pose, 48e8da908d) ; sans ce gel, la régénération de h77 (9aa9461332, P6) le réécrivait.

## F · 20261222124200_auto_max_p6_nachzug_1222 (accord COORD2 06:41Z : la base suit P6)

Généré par `auto-max-bauen.mjs` : les Abläufe du gel 600000 dont le plafond du code a changé (h77 9aa9461332, P6). Ordre de
pose : 124000, 124100, **124200** ; retour : inverse 124200, puis 124100, puis 124000. Même clé `vernetzung:auto_max_1217`.

```sql
-- F1 · plafonds et niveaux des 7 (avant : l'état après le rollback Projekte de h77 ; après, clé AN : deckel = niveau = code)
select d.ablauf_id, d.deckel, s.stufe, s.quelle from public.zwilling_ablauf_deckel d left join public.zwilling_ablauf_stufe s using (ablauf_id)
 where d.ablauf_id = any('{D2.dokumentation.erstellenSenden,D2.projektierung.pflege,D2.projektierung.planErneuern,D2.projektierung.planLesen,D2.projektierung.pruefung,D2.projektierung.tafelAufgaben,projekte.ablauf.nachtragKreislauf}');
-- F2 · sauvegarde : après, clé AN : deckel 7 lignes, stufe 7 lignes ; absente après l'inverse
select art, count(*), count(vorher) from public.zwilling_auto_max_p6_vorher group by art;
```

| | après (clé AN) | après (clé AUS) | après les inverses |
|---|---|---|---|
| F1 | erstellenSenden 3/3 · projektierung.pflege, planErneuern, planLesen, pruefung, tafelAufgaben 4/4 · nachtragKreislauf 3/3 | inchangé | = avant, à l'octet |
| D3 (md5 des AUTRES plafonds et niveaux, en excluant aussi ces 7) | inchangé | inchangé | inchangé |

Preuve PGlite (`probe3.mjs`, non livré) : rejouable ; clé AUS → rien ; un niveau 2 existant (pflege) passe à 4 et revient à 2 par l'inverse.
