-- Inverse de 20261224009400 : l'ordre « Wo arbeite ich morgen? » redevient une préparation qui attend un « Ja ». Les cloches déjà posées restent.
drop trigger if exists josan_abend_schicht on public.smart_vorbereitungen;
drop function if exists public.josan_abend_schicht_melden();
drop function if exists public.josan_abend_schicht(uuid, date);
