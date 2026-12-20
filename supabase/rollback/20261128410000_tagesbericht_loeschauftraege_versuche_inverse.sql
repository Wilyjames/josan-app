-- =============================================================================
-- INVERSE de 20261128410000 · TAGESBERICHT — la file d'effacement ne se bloque plus. Jamais joué d'office.
-- Les trois fonctions tombent ; les colonnes versuche, letzter_versuch, beiseite_am RESTENT (aucune donnée perdue ;
-- l'ancien processus, qui lit bucket et pfad par eingereiht_am, ne les voit pas). Une ligne mise de côté redevient
-- servie par l'ancien processus. Ne jamais jouer avant d'avoir redéployé l'ancien index.ts (sans les trois RPC).
-- =============================================================================
drop function if exists public.tagesbericht_anhang_loeschauftraege_holen(int);
drop function if exists public.tagesbericht_anhang_loeschauftrag_fehlschlag(text, text);
drop function if exists public.tagesbericht_anhang_loeschauftraege_stand();
