# Revue des droits M3 — « Mein digitaler Zwilling » (m10/mein-zwilling-1205 @8425b97434) — 05.12 16:05Z

Verdict droits : **GO**, dans la limite de ce que j'ai relu (la migration, l'inverse et App.jsx). La relecture du code et des bancs reste celle de M11 (delta d2cf5ab701..8425b97434 attendu).

Relu : supabase/migrations/20261205112300_tagesbericht_mein_zwilling.sql, son inverse, et le diff App.jsx contre e3873c04c0.

1. **Une seule fonction neuve**, `tagesbericht_mein_zwilling_lesen()`. Elle est `stable` et `security definer`, avec `search_path = ''`. Elle n'écrit rien. Aucune table, aucune fonction et aucun droit existant n'est touché.
2. **Ordre des gardes.** D'abord `tagesbericht_konto()` : un Mitarbeiter, un compte anonyme ou inactif, ou un module éteint donne 42501, clé ou pas (Audit H). Ensuite seulement la clé `zwilling:mein_zwilling_1205` : si elle n'est pas `an`, 55000, avant toute autre lecture.
3. **Filtre serveur.** Il porte sur `auth.uid()` et sur le jour de Berlin, et n'utilise que les juges existants : auftrag_traeger, auftrag_sicht (G1), zu_vertreten (D1) et traeger_am. Aucune règle neuve.
4. **Paie et argent restent au niveau 1.** Les étapes classées paie ou geld sont exclues : par le juge du Netz, et aussi par la classe enregistrée telle quelle, ce qui couvre une classe périmée. Les signaux de paie (`vorrat_ist_lohn`) et ceux classés paie ou geld sont exclus. Aucune table Lohn, Urlaub, Abwesenheit, Zeitbefund ni Stundenzettel n'est lue.
5. **Personnes tierces.** On ne rend que le NOM AFFICHÉ du titulaire que je remplace (ma décision de 11:40Z) et celui de mes remplaçants (rang, « heute »). Aucun uuid d'une autre personne n'est rendu. J'ai vérifié que `tagesbericht_zu_vertreten` (20261125200000) ne rend que funktion_id, datum et rang, et que `mich_vertreten` ne sort pas profil_id.
6. **Grants.** `revoke all from public, anon` ; `grant execute to authenticated, service_role`. C'est cohérent avec le garde 2.
7. **Inverse.** Il refuse par 55000 tant que la clé est `an`, puis ne fait que `drop function if exists`, sans aucune donnée.
8. **App.jsx** (arbitré, couche MEINZWILLING). Deux lignes : `MeinZwilling` en chargement paresseux, collé à la ligne de SchwarzesBrett, sans ligne ajoutée, et `view==="mein_zwilling"` dans Dispo. Sous AUS, l'entrée de menu n'existe pas ; si la vue était forcée quand même, la RPC répondrait 55000.

À la pose, M3 vérifie : la preuve 137 C (md5 de la fonction absente en staging et en prod avant la pose), la fusion de 8de73ed3ef (et de 9544f12474, déjà contenu dans la prod), la régénération de lauf4, puis le cmp de paie avant et après, dans les deux mondes.
