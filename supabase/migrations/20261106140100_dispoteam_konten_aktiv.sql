-- ============================================================
--  06.11.2026 · DISPO-TEAM — WER IST NOCH DA ? (Lot dispoteam-alle, Relecture M3)
--
--  BEFUND (Relecture der Koordination, 06.11) : das Register
--  state:dispoprofiles behält jeden Zugang, auch gelöscht oder deaktiviert —
--  nichts nimmt einen Eintrag heraus. Das Fenster « Team & Nachrichten »
--  listete damit ehemalige Kollegen, und man konnte ihnen schreiben.
--
--  DIE LESUNG : eine Funktion, nur LESEN, nur für ein AKTIVES Dispo-Konto :
--  (id, email, drole, aktiv) der Dispo-Profile. Dieselben Adressen stehen
--  schon im Register, das jedes Dispo-Konto liest — neu ist nur « aktiv ».
--  Kein Schreibrecht, keine Tabelle, keine Policy geändert.
--  Fehlt die Funktion (noch nicht eingespielt), zeigt das Fenster das
--  Register wie bisher und sagt es klein dazu.
--  Wiederholbar.
--
--  06.11.2026 (Regel Wilfrid, vorrangig) : KEIN Testkonto der Produktion in
--  der Nachrichtenwelt. Testkonten = Adressen @josan-test.invalid (16 in der
--  Prod, alle aktiv). EINE Definition : public.ist_testkonto(email) — auch
--  die Gruppe « Dispo » (20261106150100) benutzt sie. Ein Testkonto steht in
--  keiner Liste, und ein Testkonto, das sich anmeldet, liest niemanden.
-- ============================================================
create or replace function public.ist_testkonto(p_email text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select lower(btrim(coalesce(p_email, ''))) like '%@josan-test.invalid';
$$;
grant execute on function public.ist_testkonto(text) to authenticated, service_role;
comment on function public.ist_testkonto(text) is
  '06.11.2026 · Testkonto der Produktion (@josan-test.invalid) — nie in der Dispo-Nachrichtenwelt (Liste, Gruppe, Push).';

create or replace function public.dispo_team_konten()
returns table (id uuid, email text, drole text, aktiv boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, lower(btrim(p.email)), p.drole, coalesce(p.aktiv, false)
    from public.profiles p
   where p.role = 'disposition'
     and coalesce(btrim(p.email), '') <> ''
     and not public.ist_testkonto(p.email)
     and exists (select 1 from public.profiles ich
                  where ich.id = auth.uid() and ich.role = 'disposition' and coalesce(ich.aktiv, false)
                    and not public.ist_testkonto(ich.email));
$$;
revoke execute on function public.dispo_team_konten() from public, anon;
grant execute on function public.dispo_team_konten() to authenticated, service_role;
comment on function public.dispo_team_konten() is
  '06.11.2026 · Dispo-Team : die Dispo-Konten mit aktiv-Stand, nur für ein aktives Dispo-Konto lesbar (Fenster Team & Nachrichten).';
