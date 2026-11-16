-- ============================================================
--  10.11.2026 · MIETMATERIAL (relecture) — LE MITARBEITER NE REÇOIT PAS LE TIROIR « miete » DE state:material.
--  Le lot Mietmaterial pose un tiroir de plus dans le MÊME magasin : state:material.miete (une ligne par location :
--  loueur, prix, frais annexes, Kaution, coût final). La part du Mitarbeiter (app_state_ma_material_sicht, 20261029180600
--  r35 E4) filtre les listes qu'elle connaît et laisse passer TOUT AUTRE tiroir tel quel : sans cette migration, chaque
--  compte Mitarbeiter recevrait les prix et les contrats de location avec sa part du magasin.
--
--  CE QUI CHANGE — UNE LIGNE. La fonction est rejouée À L'IDENTIQUE de sa dernière définition (20261029180600, l. 374-414 ;
--  aucune migration plus récente ne la redéfinit — 20261103180370 S2 lui a seulement posé son search_path, repris ici
--  parce qu'un CREATE OR REPLACE sans clause SET l'effacerait) : même signature, même langage (plpgsql), même volatilité
--  (IMMUTABLE), toujours SECURITY INVOKER, même search_path (public, pg_temp), même corps. Seule différence :
--      return v - 'vorschlagEntscheidungen';   →   return v - 'vorschlagEntscheidungen' - 'miete';
--  Les droits ne bougent pas : CREATE OR REPLACE garde le propriétaire et l'ACL ; le REVOKE d'origine (public, anon) est
--  rejoué tel quel. AUCUN DROIT RETIRÉ NI AJOUTÉ à un rôle : Materialwirtschaft, Einsatzleitung, Geschäftsführung,
--  Administrator, Lohnbuchhaltung, Teamleiter et QM lisent state:material comme avant (ils ne passent pas par cette part).
--
--  CE QUI NE CHANGE PAS POUR LE MITARBEITER : ses mouvements, ses Rückgaben, ses Verbrauch, ses « nicht erhalten », son
--  journal, l'inventaire. SES ÉCRITURES NON PLUS : app_state_ma_einblenden (20261031110000, K4) part de la valeur
--  entière — un tiroir que la part ne montre pas et que le client ne renvoie pas RESTE (le client ne pose « miete » ni
--  dans LEER ni dans norm, src/modules/material/miete.js) ; une écriture du Mitarbeiter ne vide donc pas les locations.
--
--  LA MÉMOIRE DE LA PORTE (kv_lese_teil, 20261030130400 EXT-13) garde, par compte, le TEXTE de la part ; son « stand »
--  connaît la ligne app_state, la fiche, les rôles et les droits — pas le corps de cette fonction. Si une location a été
--  saisie avant que cette migration soit posée, un texte gardé peut encore porter « miete » jusqu'à la prochaine
--  écriture de state:material. Les textes gardés de state:material sont donc écartés ici (valeur DÉRIVÉE, recalculée à
--  la lecture suivante ; aucune donnée métier n'est touchée, app_state n'est pas lu ni écrit).
--
--  Rejouable (CREATE OR REPLACE ; le vidage de la mémoire est idempotent et saute si la table n'existe pas).
--  Banc : src/__tests__/miet-material/ma-sicht-ohne-miete-pglite.test.js (rouge sans cette migration : le tiroir arrive).
--  Manifeste : supabase/baseline/manifest-abweichungen.json « ausstehend » 20261110110100 (koerper de la fonction), à
--  retirer après application + manifeste Production relu.
--  ROLLBACK : rejouer la fonction avec « return v - 'vorschlagEntscheidungen'; » (20261029180600 + search_path S2).
-- ============================================================

create or replace function public.app_state_ma_material_sicht(p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v jsonb := p_wert;
begin
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  if jsonb_typeof(v -> 'bewegungen') = 'array' then
    v := v || jsonb_build_object('bewegungen', coalesce((select jsonb_agg(case
           when public.app_state_ma_ich(b.e, array['empfaengerId'], array['empfaenger', 'wer'], p_id, p_name) then b.e
           else public.app_state_ma_nur(b.e, array['id', 'artikelId', 'typ', 'menge', 'einheitNr', 'baustelle', 'ts', 'geplantFuer']) end
         order by b.n) from jsonb_array_elements(v -> 'bewegungen') with ordinality b(e, n)), '[]'::jsonb));
  end if;
  if jsonb_typeof(v -> 'verbrauch') = 'array' then
    v := v || jsonb_build_object('verbrauch', coalesce((select jsonb_agg(case
           when public.app_state_ma_ich(b.e, null, array['akteur'], p_id, p_name) then b.e
           else public.app_state_ma_nur(b.e, array['id', 'artikelId', 'name', 'menge', 'einheit', 'einheitNr', 'ts', 'storniert', 'quelle'])
                || case when jsonb_typeof(b.e -> 'schicht') = 'object'
                        then jsonb_build_object('schicht', public.app_state_ma_nur(b.e -> 'schicht', array['sid', 'baustelle', 'tag']))
                        else '{}'::jsonb end end
         order by b.n) from jsonb_array_elements(v -> 'verbrauch') with ordinality b(e, n)), '[]'::jsonb));
  end if;
  if jsonb_typeof(v -> 'rueckgaben') = 'array' then
    v := v || jsonb_build_object('rueckgaben', coalesce((select jsonb_agg(b.e order by b.n)
           from jsonb_array_elements(v -> 'rueckgaben') with ordinality b(e, n)
          where public.app_state_ma_ich(b.e, array['maId'], array['maName'], p_id, p_name)), '[]'::jsonb));
  end if;
  if jsonb_typeof(v -> 'nichtErhalten') = 'array' then
    v := v || jsonb_build_object('nichtErhalten', coalesce((select jsonb_agg(b.e order by b.n)
           from jsonb_array_elements(v -> 'nichtErhalten') with ordinality b(e, n)
          where public.app_state_ma_ich(b.e, null, array['gemeldetVon', 'person'], p_id, p_name)), '[]'::jsonb));
  end if;
  if jsonb_typeof(v -> 'audit') = 'array' then
    v := v || jsonb_build_object('audit', coalesce((select jsonb_agg(b.e order by b.n)
           from jsonb_array_elements(v -> 'audit') with ordinality b(e, n)
          where public.app_state_ma_ich(b.e, array['maId'], array['wer'], p_id, p_name)), '[]'::jsonb));
  end if;
  return v - 'vorschlagEntscheidungen' - 'miete';
end;
$$;

revoke all on function public.app_state_ma_material_sicht(jsonb, text, text) from public, anon;

-- La mémoire de la porte pour state:material (monde réel et monde de démonstration) : PÉRIMÉE, jamais supprimée
-- (règle de la maison : aucun DELETE). Une ligne à la version -1 ne correspond à aucune version vivante
-- (kvl_eigen_teil compare kv_version) : la part est recalculée à la lecture suivante et la ligne réécrite.
do $miete$
begin
  if to_regclass('public.kv_lese_teil') is not null then
    update public.kv_lese_teil set kv_version = -1
     where public.app_state_grundschluessel(schluessel) = 'state:material' and kv_version <> -1;
  end if;
end;
$miete$;
