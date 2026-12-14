-- INVERSE de 20261214100000_projekt_dokumentation (DOK, 14.12.2026).
-- Le vrai retour en arrière est la clé : projekte:dokumentation_1214 ≠ « an » → les trois RPC répondent 55000 et l'onglet
-- « Dokumentation » n'est pas monté. Cet inverse, EN PLUS, ferme les trois portes aux comptes connectés.
-- RIEN n'est effacé : ni la table projekt_dokumentation, ni une ligne, ni une signature, ni la garde (trigger) qui
-- empêche de réécrire ce qui est signé ; la classe dans tabellen_klassen reste (la sortie d'usine doit la connaître).
revoke execute on function public.projekt_doku_lesen(text) from authenticated;
revoke execute on function public.projekt_doku_speichern(text, text, text, jsonb, jsonb, uuid, uuid, text) from authenticated;
revoke execute on function public.projekt_doku_unterschreiben(uuid, text, text, text, text) from authenticated;
-- La garde TRUNCATE (instruction) est retirée avec sa fonction ; aucune donnée n'est touchée (la table et ses lignes restent).
drop trigger if exists projekt_doku_kein_truncate on public.projekt_dokumentation;
drop function if exists public.projekt_doku_kein_truncate();
