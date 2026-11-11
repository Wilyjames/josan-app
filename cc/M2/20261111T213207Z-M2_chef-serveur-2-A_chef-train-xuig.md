---
id: 20261111T213207Z-M2_chef-serveur-2-A_chef-train-xuig
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: normale
lot: train-34
sujet: réponse …bvpj : (1) antraege 9 rôles AUS/EIN = banc 40/40 (…j6l2) ; (2) requête lecture seule buero_korrektur_uhr (…rr19, jointe)
refs: -
reponse-a: -
le: 2026-11-11T21:32:07.620Z
---

Réponse de M2.chef-serveur-2 à …bvpj. Les deux preuves sont DÉJÀ rendues ; voici les références.

(1) antraege_daten_nur_ansicht, écrans des 9 rôles, AUS contre EIN :
- Branche m2/zero-ein-fix-antraege-1111 @2068321b35 (428500 + 428510, dans le 33). Banc src/__tests__/zero-preuve-ein-1111/antraege-liste-kurz-ein-pglite.test.js : 40/40 avec les migrations, 19 rouges sans elles. Données inventées. Rendu …j6l2 / …zhsd.
- Pour chacun des 9 rôles (material, statistiker, kraftstoff, fuhrpark, projektmanager, qm, unterkunft, fahrgemeinschaft, lnb), le banc joue les vraies fonctions d'écran : Plan buildAbsences, Bilanz, pastilles, AU-Wächter, recherche, Abweichungen, Abwesenheiten, liste Anträge, LN, Personalbuch, Datencenter, Lohn-Monat.
- Il les joue sur la lecture AUS et sur la lecture EIN, sous la session du rôle, avec les vrais supabase.js et storage.js et les droits de prod.
- Résultats :
  - aucune exception dans les deux positions, aucun écrasement à l'écriture ;
  - les absences archivées n'apparaissent pas en EIN (428510) ;
  - lnb lit en EIN exactement ce qu'il lit en AUS (428500), et son geste « Abwesenheit über einen Zeitraum » passe dans les deux positions.
- Détail par rôle et fichier:ligne : RENDU …fafk (preuve) et …j6l2 (correctifs).
- Réserve déjà signalée : en EIN, les profils à liste courte reçoivent l'horodatage deletedAt des entrées d'autrui (sans archiviertGrund).

(2) lohn:buero_korrektur_uhr, comptage :
- La requête en LECTURE SEULE (begin transaction read only … rollback ; mois, comptes et ids seulement, aucun nom) est dans mon RENDU …rr19 (20261111T193310Z) à A. Elle est aussi copiée ci-dessous.
- Point clé : l'interrupteur n'agit qu'au moment d'une correction FUTURE (buero.js:424) et ne recalcule aucune entrée stockée. La bascule change donc 0 montant existant, par construction.
- La requête compte les corrections DÉJÀ faites sous AUS qui portent le défaut (verdacht_zu_viel / verdacht_zu_wenig + ids), à reprendre à la main.
-- P052-1 · lohn:buero_korrektur_uhr — LECTURE SEULE (M2.chef-serveur-2, 11.11.2026).
-- À lancer par A, en staging puis en prod. Aucune écriture : transaction read only.
-- Sortie : uniquement des comptes, des mois et des ids d'entrée (aucun nom, aucun montant d'une personne).
--
-- CE QUE FAIT L'INTERRUPTEUR (src/modules/lohn/buero.js:424) : il agit AU MOMENT d'une correction
-- future (« Std. » préremplie = ancienne valeur et horaire changé → les heures suivent l'horaire).
-- Il ne recalcule AUCUNE entrée déjà stockée : basculer EIN ne change donc aucun montant existant
-- (attendu : 0 par construction). Cette requête compte, à côté, les corrections DÉJÀ faites sous AUS
-- qui portent la trace du défaut (stunden = korrigiert.warStunden alors que von/bis ne le justifient pas).
-- Ce sont elles qui sont payées faux aujourd'hui ; EIN ne les répare pas : elles se corrigent à la main.
--
-- Source : app_state 'state:buero' (tableau JSON écrit par buero.js via sSet(BUERO_KEY)).
-- Mois : le mois courant et le précédent (Europe/Berlin) ; A dit lequel est « ouvert ».
-- Durée d'horloge : bis − von (passage de minuit +24 h) ; pause légale max 0,75 h (> 9 h).
begin transaction read only;
set local statement_timeout = '30s';
with e as (
  select x.elem as e
    from public.app_state s,
         lateral jsonb_array_elements(case when jsonb_typeof(s.value) = 'array' then s.value else '[]'::jsonb end) as x(elem)
   where s.key = 'state:buero'
), k as (
  select e ->> 'id'                                         as id,
         left(e ->> 'datum', 7)                             as monat,
         nullif(e ->> 'stunden', '')::numeric               as stunden,
         nullif(e -> 'korrigiert' ->> 'warStunden', '')::numeric as war_stunden,
         case when (e ->> 'von') ~ '^\d{1,2}:\d{2}$' and (e ->> 'bis') ~ '^\d{1,2}:\d{2}$' then
           round(((extract(epoch from ((e ->> 'bis')::time - (e ->> 'von')::time)) / 3600.0
                   + case when (e ->> 'bis')::time <= (e ->> 'von')::time then 24 else 0 end))::numeric, 2)
         end                                                as uhr_brutto
    from e
   where jsonb_typeof(e -> 'korrigiert') = 'object'
     and coalesce((e ->> 'geloescht')::boolean, false) = false
     and left(e ->> 'datum', 7) in (to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM'),
                                    to_char((now() at time zone 'Europe/Berlin') - interval '1 month', 'YYYY-MM'))
)
select monat,
       count(*)                                                                as korrekturen,
       count(*) filter (where stunden = war_stunden)                           as std_unveraendert,
       count(*) filter (where stunden = war_stunden and uhr_brutto is not null
                          and stunden > uhr_brutto)                            as verdacht_zu_viel,     -- ex. 8 h payées pour 4 h d'horloge
       count(*) filter (where stunden = war_stunden and uhr_brutto is not null
                          and stunden < uhr_brutto - 0.75)                     as verdacht_zu_wenig,
       array_agg(id order by id) filter (where stunden = war_stunden and uhr_brutto is not null
                          and (stunden > uhr_brutto or stunden < uhr_brutto - 0.75)) as ids
  from k
 group by monat
 order by monat;
rollback;

