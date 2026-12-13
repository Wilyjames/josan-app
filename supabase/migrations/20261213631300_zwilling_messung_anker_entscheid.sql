-- =============================================================================
-- 20261213631300 · MESURE (après la ligne 183) — les trois rattachements incertains, TRANCHÉS avec leur preuve.
-- public.zwilling_anker et ses copies (20261213030000, 20261213110000) ne sont pas touchés ; la décision s'AJOUTE dans une
-- table neuve, jumelle de src/modules/zwillingRegler/ankerEntscheid.js (le banc compare les deux). Aucun destinataire ne
-- bouge : le drapeau « sicher » d'une règle ne route rien ; chat_nachricht suit le chemin « destinataire nommé par l'acte ».
-- Lecture : public.zwilling_anker_entscheid_lesen() — Büro (zwilling_verteil_profile non vide), clé zwilling:messung_alles_1213.
-- ADDITIF : une table neuve (RLS, aucun droit direct, sa ligne tabellen_klassen ici), une fonction neuve.
-- Inverse : supabase/rollback/20261213631300_zwilling_messung_anker_entscheid_inverse.sql (droit retiré, rien effacé).
-- =============================================================================
create table if not exists public.zwilling_anker_entscheid (
  art      text not null check (art in ('regel', 'glocke')),
  element  text not null check (element ~ '^[a-z0-9_]{2,60}$'),
  katalog_id text not null references public.zwilling_katalog (id),
  sicher   boolean not null,
  weg      text check (weg is null or weg in ('vom_akt', 'katalog', 'geschuetzt')),
  beweis   text not null check (length(beweis) between 20 and 1000),
  am       timestamptz not null default now(),
  primary key (art, element)
);
comment on table public.zwilling_anker_entscheid is
  'MESURE (13.12.2026) : Entscheid der drei unsicheren Verankerungen, mit Beleg. Nur über RPC. Nie löschen.';
alter table public.zwilling_anker_entscheid enable row level security;
revoke all on table public.zwilling_anker_entscheid from public, anon, authenticated;

do $klassen$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_anker_entscheid', 'referenz', 'Zwilling (13.12) : Entscheid der unsicheren Katalog-Verankerungen, mit Beleg (Referenz, bleibt).', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$klassen$;

insert into public.zwilling_anker_entscheid (art, element, katalog_id, sicher, weg, beweis)
select v.art, v.element, v.katalog_id, v.sicher, v.weg, v.beweis
  from (values
    ('regel', 'fahrzeug_bedarf', '0aa9c4414f', true, null::text,
     'Die Zeile 0aa9c4414f nennt die Regel im Auslöser: „Plan: Auto-Bedarf ohne passendes Fahrzeug (Regel fahrzeug_bedarf, Glocke fz_bedarf)“. 76bd9e971d ist die Zeile der Glocke fz_bedarf („Meldung typ „fz_bedarf““), dort schon als Glocke verankert — keine zweite Zeile der Regel.'),
    ('regel', 'rechnung_fehlt', '8e2257e6bd', true, null::text,
     'Die Zeile 8e2257e6bd nennt die Regel im Auslöser: „Regel rechnung_fehlt (C2-Schalter)“. bc748aacbf („aktive Baustelle ohne Rechnung“) nennt keine Regel: Doppel, nie zusammengelegt.'),
    ('glocke', 'chat_nachricht', 'ca24cb7af2', true, 'vom_akt',
     'Code notifications/ereignisse.js (CHAT_NACHRICHT_TYP): ein Typ für beide Richtungen des Fadens, Empfänger = empfaengerRollen / empfaengerMaIds des Fadens, der Absender ausgenommen — der Empfänger kommt aus dem Akt. Die Zeile ca24cb7af2 („Mitarbeiter-Nachricht wartet“) ist die wartende Nachricht, die die Glocke meldet. Weg: vom Akt (Empfänger der Eigentümerin vom 12.09 bleiben).')
  ) v(art, element, katalog_id, sicher, weg, beweis)
 where exists (select 1 from public.zwilling_katalog k where k.id = v.katalog_id)
on conflict (art, element) do nothing;

create or replace function public.zwilling_anker_entscheid_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or coalesce(cardinality(public.zwilling_verteil_profile(auth.uid())), 0) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if not public.zwilling_messung_an() then raise exception 'Die Messung ist ausgeschaltet' using errcode = '55000'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('art', e.art, 'element', e.element, 'id', e.katalog_id, 'sicher', e.sicher,
                                                       'weg', e.weg, 'beweis', e.beweis) order by e.art, e.element)
                     from public.zwilling_anker_entscheid e), '[]'::jsonb);
end;
$$;
revoke all on function public.zwilling_anker_entscheid_lesen() from public, anon;
grant execute on function public.zwilling_anker_entscheid_lesen() to authenticated, service_role;
