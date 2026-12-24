-- 20261224015200, retour : les corps d'avant, au caractère près des fins de ligne Windows, qui ne reviennent pas. Ensuite seulement l'inverse de 20261224015100.
do $z1$
declare
  r     record;
  v_def text;
  v_alt text;
  v_neu text;
begin
  for r in select * from (values
    ('public.dok_ablauf_listen_geregelt_1224(timestamptz)',
     $a$where x.typ in ('dokument_ablauf_liste', 'eskalation_dokument_ablauf_liste') and x.quelle_id = any (v_weg)$a$,
     $b$where x.typ = 'dokument_ablauf_liste' and x.quelle_id = any (v_weg)$b$),
    ('public.dok_ablauf_listen_geregelt_1224(timestamptz)',
     $a$where x.typ in ('dokument_ablauf_liste', 'eskalation_dokument_ablauf_liste') and x.zurueckgezogen_am is null and x.quelle_id is not null$a$,
     $b$where x.typ = 'dokument_ablauf_liste' and x.zurueckgezogen_am is null and x.quelle_id is not null$b$),
    ('public.signal_namen_1223()',
     $a$    ('eskalation_dokument_ablauf', 'Nachweis läuft ab', false),
    ('eskalation_dokument_ablauf_liste', 'Nachweise nicht erneuert', false),
$a$,
     $b$    ('eskalation_dokument_ablauf', 'Nachweis läuft ab', false),
$b$),
    ('public.signal_namen_1223()',
     $a$    ('dokument_ablauf_liste', 'Nachweise laufen ab', false),
    ('dokument_angefordert', 'Dokument angefordert', false),
$a$,
     $b$    ('dokument_angefordert', 'Dokument angefordert', false),
$b$),
    ('public.erinnerungen_verarbeiten()',
     $a$    v_n := v_n + 1;
  end loop;
  if cardinality(v_erst) > 0 or jsonb_array_length(v_esk) > 0 then perform public.dok_eskalation_sagen_1224(v_erst, v_esk); end if;   -- 20261224015100
$a$,
     $b$    v_n := v_n + 1;
  end loop;
$b$),
    ('public.erinnerungen_verarbeiten()',
     $a$      if r.typ = 'dokument_ablauf' then v_esk := v_esk || jsonb_build_object('dok', r.ref_id, 'rolle', r.eskalation_rolle); else   -- 20261224015100
      perform public.benachrichtige_rolle(
        r.eskalation_rolle, 'eskalation_' || r.typ, (case when r.typ = 'dokument_ablauf' and not public.dokument_ablauf_sperrt(r.ref_id) then 'wichtig' else 'kritisch' end)::public.notification_prioritaet,
        format('Eskalation: %s', v_titel),
        case when r.typ <> 'dokument_ablauf' then 'Keine Reaktion trotz Erinnerung — bitte übernehmen.'
             when public.dokument_ablauf_sperrt(r.ref_id) then 'Nach dem Ablauf gesperrt, weil die Sperre für dieses Dokument eingeschaltet ist — bitte erneuern lassen.'
             else 'Bitte erneuern lassen. Erinnerung, kein Sperrgrund.' end,
        r.ref_tabelle, r.ref_id
      );
      end if;
$a$,
     $b$      perform public.benachrichtige_rolle(
        r.eskalation_rolle, 'eskalation_' || r.typ, (case when r.typ = 'dokument_ablauf' and not public.dokument_ablauf_sperrt(r.ref_id) then 'wichtig' else 'kritisch' end)::public.notification_prioritaet,
        format('Eskalation: %s', v_titel),
        case when r.typ <> 'dokument_ablauf' then 'Keine Reaktion trotz Erinnerung — bitte übernehmen.'
             when public.dokument_ablauf_sperrt(r.ref_id) then 'Nach dem Ablauf gesperrt, weil die Sperre für dieses Dokument eingeschaltet ist — bitte erneuern lassen.'
             else 'Bitte erneuern lassen. Erinnerung, kein Sperrgrund.' end,
        r.ref_tabelle, r.ref_id
      );
$b$),
    ('public.erinnerungen_verarbeiten()',
     $a$      if r.typ = 'dokument_ablauf' then v_erst := v_erst || r.ref_id; else   -- 20261224015100
      perform public.benachrichtige_rolle(
        'einsatzplaner', 'erinnerung_offen', 'wichtig',
        format('Unbeantwortet: %s', v_titel),
        'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.',
        r.ref_tabelle, r.ref_id
      );
      end if;
$a$,
     $b$      perform public.benachrichtige_rolle(
        'einsatzplaner', 'erinnerung_offen', 'wichtig',
        format('Unbeantwortet: %s', v_titel),
        'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.',
        r.ref_tabelle, r.ref_id
      );
$b$),
    ('public.erinnerungen_verarbeiten()',
     $a$  v_titel text;
  v_erst  uuid[] := '{}';   -- 20261224015100 : les papiers de ce passage, dits ensemble à la fin
  v_esk   jsonb := '[]'::jsonb;
$a$,
     $b$  v_titel text;
$b$)
  ) x(fn, alt, neu)
  loop
    if to_regprocedure(r.fn) is null then raise exception '20261224015200 inverse : % fehlt', r.fn; end if;
    v_def := replace(pg_get_functiondef(to_regprocedure(r.fn)), E'\r', '');   -- un corps collé depuis Windows, en entier ou par endroits : comparé et rendu sans ces signes
    v_alt := r.alt; v_neu := r.neu;
    if position(v_alt in v_def) = 0 then continue; end if;
    if length(v_def) - length(replace(v_def, v_alt, '')) <> length(v_alt) then raise exception '20261224015200 inverse : Anker in % nicht genau einmal : nichts geändert', r.fn; end if;
    execute replace(v_def, v_alt, v_neu);
  end loop;
end
$z1$;
