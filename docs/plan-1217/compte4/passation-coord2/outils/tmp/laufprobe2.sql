select 'tick' was, left(public.vernetzung_tick()::text, 300) erg
union all select 'zu1', left(public.signale_faelle_zu_1223(now())::text, 300)
union all select 'zu2', left(public.signale_faelle_zu_2_1223(now())::text, 300)
union all select 'zuordnung', left(public.zuordnung_suchen_1223(200)::text, 300)
