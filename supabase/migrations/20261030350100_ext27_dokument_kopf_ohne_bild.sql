-- =============================================================================
-- R3.5.5 · EXT-27 · H5 · 28.10.2026 — DIE KÖPFE OHNE DAS UNTERSCHRIFTSBILD
-- (Koordinator #35 6479267503 / 6479296747 : Bereich 20261030350000–359999).
-- =============================================================================
-- BEFUND : die Köpfe (`dokument_kopf_aus`, gelesen über
-- dokumente_koepfe_stand_lesen / dokumente_koepfe_lesen und den Stand
-- dokumente_kopf_stand) tragen jede Unterschrift MIT ihrem Strich
-- (`unterschriften[].bild`, PNG als data URL). Kein Kopf-Leser liest ihn :
-- Menü-Zähler (postfachRechnen, lnMenueQuellen), planFolger
-- (nachfuehrenLetzte), inhaltGesperrt und n/pflicht lesen von einer
-- Unterschrift nur, DASS es sie gibt (zone, name, zeit, maId …).
-- Anteil : 2–7 % des Schlüssels state:dokumente (3 580 276 o ganz) —
-- ≈ 0,07–0,26 MB je Dispo-Boot, nicht der ganze Schlüssel.
--
-- DIE REGEL (Whitelist) : alles bleibt wie in 20261030240000, AUSSER dem
-- Inhalt eines Bildes : ein `unterschriften[i].bild`, das eine Zeichenkette
-- ist und mit `data:image/` beginnt, wird zu EINEM festen 1×1-GIF
-- (`data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7`).
-- Jedes andere Feld bleibt (ein Feld ohne Nachweis bleibt im Kopf).
-- WARUM NICHT `"bild": true` : `unterschriftEintrag` (objekt.js) behält nur
-- Einträge, deren Bild mit `data:image/` beginnt — mit `true` verlöre der
-- normierte Kopf JEDE Unterschrift (inhaltGesperrt, lnUnterschriftFehlt
-- kippten). Der Platzhalter hält die Leser gleich ; er ist kein Strich.
-- Der Client spiegelt die Regel Wort für Wort (src/lib/dokument/koepfe.js,
-- `dokumentKopf`).
--
-- state:dokumente selbst wird NICHT angefasst ; nur der vorberechnete Stand
-- wird EINMAL für 'state:dokumente' neu gerechnet (n, pflicht, ids, eindeutig
-- bleiben gleich — sie lesen kein Bild).
-- Wiederholbar (create or replace ; Neurechnung idempotent). Rechte wie zuvor.
-- Bank : src/__tests__/w4/r355-kopf-ohne-bild-pglite.test.js (16 Rollen,
-- Server = Client, Leser gleich mit vollem und gekürztem Kopf,
-- state:dokumente bytegleich, n/pflicht unverändert).
--
-- RÜCKWEG : create or replace mit dem alten Körper (20261030240000 ①) :
--   create or replace function public.dokument_kopf_aus(p_dok jsonb)
--   returns jsonb language sql immutable set search_path = public, pg_temp as $f$
--     select case when jsonb_typeof(p_dok) <> 'object' then p_dok
--                 when jsonb_typeof(p_dok -> 'felder') = 'object' then
--                   (p_dok - 'tabellen') || jsonb_build_object('felder', coalesce((
--                     select jsonb_object_agg(f.key, f.value)
--                       from jsonb_each(p_dok -> 'felder') f
--                      where f.key in ('anr', 'lnNr', 'baustelle')), '{}'::jsonb))
--                 else p_dok - 'tabellen' end
--   $f$;
-- dann dieselbe Neurechnung wie unten ; Client : `dokumentKopf` ohne
-- `kopfUnterschrift` (Commit dieser Migration zurücknehmen).
-- =============================================================================
create or replace function public.dokument_kopf_aus(p_dok jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(k.kopf) = 'object' and jsonb_typeof(k.kopf -> 'unterschriften') = 'array' then
                jsonb_set(k.kopf, '{unterschriften}', coalesce((
                  select jsonb_agg(case when jsonb_typeof(u.e) = 'object' and jsonb_typeof(u.e -> 'bild') = 'string'
                                         and left(u.e ->> 'bild', 11) = 'data:image/'
                                        then jsonb_set(u.e, '{bild}', to_jsonb('data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'::text))
                                        else u.e end order by u.o)
                    from jsonb_array_elements(k.kopf -> 'unterschriften') with ordinality u(e, o)), '[]'::jsonb))
              else k.kopf end
    from (select case when jsonb_typeof(p_dok) <> 'object' then p_dok
                      when jsonb_typeof(p_dok -> 'felder') = 'object' then
                        (p_dok - 'tabellen') || jsonb_build_object('felder', coalesce((
                          select jsonb_object_agg(f.key, f.value)
                            from jsonb_each(p_dok -> 'felder') f
                           where f.key in ('anr', 'lnNr', 'baustelle')), '{}'::jsonb))
                      else p_dok - 'tabellen' end as kopf) k
$$;
revoke all on function public.dokument_kopf_aus(jsonb) from public, anon;
grant execute on function public.dokument_kopf_aus(jsonb) to authenticated, service_role;

-- Neurechnung (wiederholbar) : der Stand der vorhandenen Zeile, mit der neuen Regel
select public.dokumente_kopf_stand_setzen(a.key, a.value, a.version, a.updated_at)
  from public.app_state a
 where a.key = 'state:dokumente' and a.value is not null;
