select w.n, md5(replace(replace(p.prosrc, E'\r', ''), '([1-9]|[1-3][0-9]|40)', '[1-8]')) = w.m as attendu
  from (values ('netz_zwilling_verlauf_roh', '3ba14033ce9db01f7d54eb5f6439a997'), ('zwilling_schritt_aufgaben', '9ec022351b05f3f2b2eed76a551c9f4f'),
               ('tagesbericht_traeger_am', '96d76dafe19285dfdd112ea6c03f41fd'), ('netz_motor_traeger', 'd39a5bce714dad4c1730357e01a7edae'),
               ('tagesbericht_abwesend_am', 'fead7340122a7dd99c060d41a308d17f'), ('buero_abwesend_am', 'dc68ec480921bdef7151d6ebca4d9ff8'),
               ('abwesenheit_deckt_1222', '7845f4a02bbc9ed81544ad93dfac6e23')) w(n, m)
  left join pg_proc p on p.proname = w.n and p.pronamespace = 'public'::regnamespace
