-- Inverse de 20261223211000_zwilling_auftrag_unklar.sql : les ordres restent dans leur état.
drop function if exists public.zwilling_auftrag_unklar_klaeren(uuid, text);
drop function if exists public.zwilling_auftrag_unklar_lesen();
