-- Inverse de 20261224003200. Danach ist alles wie vor der Migration : keine Funktion, kein Auslöser mehr, und die Glocken von vorher hat sie nie geändert. Eine Glocke, die in der Zwischenzeit kurz zugestellt wurde, bleibt kurz.
drop trigger if exists trg_03_nachweis_ohne_gesundheit on public.notifications;
drop function if exists public.nachweis_glocke_ohne_gesundheit_1224();
drop function if exists public.nachweis_glocke_medizinisch_1224(text, text, text);
