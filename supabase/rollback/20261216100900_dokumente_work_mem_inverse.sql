-- Inverse de 20261216100900_dokumente_work_mem.sql (FIX-VITESSE 16.12) : les sept fonctions reprennent le work_mem de la
-- base (RESET ne retire que ce réglage ; search_path et le reste de la définition restent).
alter function public.dokument_version_archivieren(text, text, bigint) reset work_mem;
alter function public.dokumente_ketten_der_ids(text[]) reset work_mem;
alter function public.dokumente_ma_koepfe_lesen() reset work_mem;
alter function public.dokumente_ketten_lesen(text[]) reset work_mem;
alter function public.dokument_setzen(text, text, bigint) reset work_mem;
alter function public.dokumente_zeilen_setzen(text, jsonb) reset work_mem;
alter function public.dokument_lesen(text, boolean) reset work_mem;
