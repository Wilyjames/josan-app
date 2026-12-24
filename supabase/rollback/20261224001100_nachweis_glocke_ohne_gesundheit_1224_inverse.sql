-- Inverse de 20261224001100. Danach nennt die Glocke der Vertretung wieder Person und Nachweis. Schon gekürzte Glocken bleiben gekürzt (die ganze Fassung steht bei der Verwaltung).
drop trigger if exists trg_03_nachweis_ohne_gesundheit on public.notifications;
drop function if exists public.nachweis_glocke_ohne_gesundheit_1224();
drop function if exists public.nachweis_glocke_medizinisch_1224(text, text, text);
