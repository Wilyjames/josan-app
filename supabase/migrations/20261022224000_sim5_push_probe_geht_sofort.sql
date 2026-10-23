-- ============================================================
--  ABW-PUSH-GERAET-ANMELDUNG-01 / ABW-PUSH-PROBE-SOFORT-01 — « ACCEPTER DOIT
--  SUFFIRE » : L ESSAI PART A L INSTANT, ET IL DIT CE QU IL A FAIT.
--
--  Famille A19, maillon 4. Perimetre d O4 etendu par ecrit au §0 bis le 22.10
--  a 22 h 02 (d21ac68f5) pour supabase/migrations/ — ECRITE, JAMAIS APPLIQUEE.
--  AUCUN DROIT N EST TOUCHE : pas un grant, pas un revoke, pas une policy, pas
--  un role. La fonction garde sa signature, sa volatilite, son
--  `security definer` et son `search_path` ; ses grants d origine restent
--  valides. Le corps est DERIVE de sa source, non reecrit.
--
--  LE CAHIER DIT : « un envoi d essai part aussitot et arrive ». Il ne partait
--  pas : `push_probe_anfordern` inserait une ligne et rendait « ok: true ».
--  La livraison attendait pg_cron. Or la carte promet a l ecran « sie kommt in
--  spaetestens einer Minute » (PushOptIn.jsx:63) et « du wirst SOFORT
--  informiert » (l.77) — deux promesses chiffrees que le staging dementait
--  (passes de 6 a 87 s, 34 « job startup timeout », commit ade37d826).
--
--  Et c est le bouton dont la carte dit elle-meme qu il est « la preuve que la
--  personne peut se donner elle-meme » (PushOptIn.jsx, en-tete). Une preuve
--  qui arrive apres une minute et demie n en est pas une : la personne conclut
--  que le push ne marche pas, et s en va.
--
--  CE QUE CE FICHIER CHANGE, EN DEUX POINTS :
--   ① l essai appelle `push_uhr_ticken(true)` — l exemption de sonde existait
--      DEJA dans la maison et personne ne l avait branchee ;
--   ② le retour porte `tic` : le verdict du tic, ou le motif de son echec. Un
--      refus ne se tait jamais, et un « ok » ne doit pas promettre plus qu il
--      ne sait.
--
--  Banc : src/__tests__/sim5-abw-push-geraet-anmeldung-pglite.test.js
-- ============================================================

create or replace function public.push_probe_anfordern(p_endpoint text, p_titel text default null, p_text text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_abo uuid;
  v_id uuid;
  v_tic text;   -- ABW-PUSH-PROBE-SOFORT-01 : le verdict du tic immediat
begin
  if v_uid is null then
    raise exception 'push_probe: nicht angemeldet' using errcode = '28000';
  end if;
  select s.id into v_abo from public.push_subscriptions s
   where s.endpoint = p_endpoint and s.profile_id = v_uid;
  if v_abo is null then
    return jsonb_build_object('ok', false, 'grund', 'kein_abo');
  end if;
  if exists (select 1 from public.notifications n
              where n.empfaenger_id = v_uid and n.typ = 'push_probe'
                and n.created_at > now() - interval '60 seconds') then
    return jsonb_build_object('ok', false, 'grund', 'zu_oft');
  end if;
  delete from public.notifications n
   where n.empfaenger_id = v_uid and n.typ = 'push_probe' and n.created_at < now() - interval '1 hour';
  insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, ziel, absender_id)
  values (v_uid, 'push_probe', 'info',
          left(coalesce(nullif(btrim(p_titel), ''), 'Josan Cockpit'), 80),
          left(coalesce(p_text, ''), 200),
          jsonb_build_object('nur_abo', v_abo), v_uid)
  returning id into v_id;

  -- ABW-PUSH-PROBE-SOFORT-01 — L ESSAI PART, IL NE S ASSOIT PAS DANS LA FILE.
  --
  -- AVANT : cette fonction INSERAIT la ligne, rendait « ok: true », et c est
  -- tout. La livraison attendait le prochain tic de pg_cron — une minute au
  -- plus en theorie, et le staging mesurait des passes de 6 a 87 s avec 34
  -- « job startup timeout » (commit ade37d826). L ecran promettait pourtant
  -- « sie kommt in spaetestens einer Minute » : une promesse chiffree que la
  -- chaine ne tenait pas. Et « ok: true » voulait dire « EN FILE », pas
  -- « PARTI » — la meme tromperie que le `geschrieben` de glocke_senden.
  --
  -- L EXEMPTION EXISTAIT DEJA, PERSONNE NE L AVAIT BRANCHEE. `push_uhr_ticken`
  -- porte un parametre `p_probe` qui saute la garde des 55 secondes (l.79),
  -- le controle « horloge eteinte » (l.40) et — depuis
  -- 20261022221000 — le verrou consultatif anti-chevauchement. Elle a ete
  -- ecrite pour exactement ce bouton. Le bouton ne l appelait pas.
  --
  -- POURQUOI DANS UN BLOC A EXCEPTION : le tic sort de la base (net.http_post).
  -- S il echoue, la LIGNE DOIT SURVIVRE — le prochain tic du cron la livrera.
  -- Un bloc `begin … exception` ouvre une sous-transaction : seul l appel est
  -- annule, l insert demeure. Sans cela un essai rate ferait disparaitre
  -- l essai lui-meme.
  --
  -- ET LE RETOUR DIT CE QUI S EST PASSE, au lieu d un « ok » qui promet trop :
  -- `tic` porte le verdict du tic (« gesendet », « aus », « url_fehlt »,
  -- « laeuft », …) ou le motif de son echec. `ok` et `id` gardent leur nom et
  -- leur sens : un champ s ajoute, aucun lecteur existant ne change.
  --
  -- La cadence reste tenue par la garde « zu_oft » ci-dessus : un essai par
  -- minute et par compte, donc ce chemin ne peut pas marteler le repartiteur.
  begin
    v_tic := public.push_uhr_ticken(true);
  exception when others then
    v_tic := 'fehler: ' || left(coalesce(sqlerrm, 'unbekannt'), 120);
  end;

  return jsonb_build_object('ok', true, 'id', v_id, 'tic', v_tic);
end $$;
