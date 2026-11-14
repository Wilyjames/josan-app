-- L2 « affichage » — M1.allumage (clone M5), refait 14.11 03:1xZ sur la prod d1566eb86a (train 38). M4 SEUL exécute. STAGING d abord, err24 0.3 à +15 min, puis PROD.
-- Clés client seul (aucune migration, aucun droit) dont le code est en prod @d1566eb86a (git grep 14.11) :
--   verwaltung:kosten_archiviert=an (l.11, écran 303), material:stueck_familien=an (l.10, écran 318),
--   anschlaege:nur_besetzte_rollen=an (l.9, écran B9-brett), smart.band_sieben=ein (l.4, D2 nav37 nf28 défauts 0).
-- Condition : sicht-l2 (nav37b wusq + complément) « défauts vus : 0 » sur m1/rendu-37-1113 @1566d572c3 (= prod d1566 + bancs). Une clé rouge SORT du lot.
-- Plus tard dans L2 (pas ici) : smart.verbunden_alle, smart.erfahrung_verbunden (attendent sicht-cles nav37) ; projekte:nachtrag_tracker (attend W1, M3.app37).
-- Règle DÉJÀ : une clé déjà à sa valeur EIN dans la sonde AVANT sort de l'écriture ET du retour.

-- ① sonde AVANT (attendu : ∅ partout)
select k, coalesce((select value->>k from public.app_config where key='read_from'),'∅') as wert
from unnest(array['verwaltung:kosten_archiviert','material:stueck_familien','anschlaege:nur_besetzte_rollen','smart.band_sieben']) as k;

-- ② EIN (une écriture)
update public.app_config set value = value || jsonb_build_object(
  'verwaltung:kosten_archiviert','an','material:stueck_familien','an','anschlaege:nur_besetzte_rollen','an','smart.band_sieben','ein')
where key='read_from'
returning value->>'verwaltung:kosten_archiviert', value->>'material:stueck_familien', value->>'anschlaege:nur_besetzte_rollen', value->>'smart.band_sieben';

-- ③ sonde APRÈS = ① (attendu : an, an, an, ein)

-- RETOUR (rouge à l'écran, err24 > 0,3, ou plainte) — clés absentes avant :
update public.app_config set value = value - array['verwaltung:kosten_archiviert','material:stueck_familien','anschlaege:nur_besetzte_rollen','smart.band_sieben']::text[]
where key='read_from' returning value;

-- Effets (une phrase) :
--   kosten_archiviert : la Verwaltung peut viser une Baustelle archivée dans « Kosten » (case « auch archivierte ») ; l'archive n'est pas défaite.
--   stueck_familien   : la Bestandskorrektur refuse 1,5 Stk comme les 5 autres portes Material.
--   nur_besetzte_rollen : le compteur « x/y Disposition » et les rappels du Brett ignorent un rôle de bureau que personne ne porte.
--   band_sieben       : la bande « Josan denkt mit » ajoute au plus une phrase par dimension sur chaque écran.
