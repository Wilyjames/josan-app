# mod-verlauf-1111 — fautes vues HORS du périmètre (non corrigées ici)

Périmètre de la fenêtre : `src/modules/verlauf/`. Ce qui suit appartient à d'autres fenêtres.

## H1 · serveur — une Richtigstellung déjà écrite d'une ligne de Fixgehalt sort en clair
- Où : `public.verlauf_seite` (dernière définition : `supabase/migrations/20261106120500_droits_fuites_b2_verwaltung_medizin.sql`, rejouée depuis `20261103177500`), et de même `verlauf_richtigstellungen` / `verlauf_gezielt`.
- Obtenu : le masque ne regarde que `aktion in ('buero_kondition','buero_kondition_entfernt')`. Une entrée `eintrag_richtiggestellt` qui corrige une telle ligne porte `vorher = '{"modus":"fix","fixgehalt":2600}'`, `nachher` et `details.richtig` (texte libre, souvent le bon montant) : un profil sans `lohn.betraege_lesen` les reçoit par le réseau.
- Attendu : même silence que la ligne d'origine.
- Correction proposée (migration neuve, fonction repartie de sa dernière définition) : quand `l.aktion = 'eintrag_richtiggestellt'` et `l.payload -> 'details' -> 'vorher' ->> 'aktion' in ('buero_kondition','buero_kondition_entfernt')` et `not v_euro` → `vorher := verlauf_ohne_fixgehalt(l.vorher)`, `nachher := case when l.nachher is null then null else '—' end`, `details := details - 'richtig'`.
- État côté client (cette branche) : l'écran, la recherche et le CSV masquent déjà (anciennes et nouvelles corrections) ; une NOUVELLE correction n'écrit plus le montant dans `vorher`. Reste au serveur : `nachher`/`details.richtig` des corrections, et le `vorher` des corrections écrites avant.

## H2 · serveur — la Richtigstellung d'une ligne `dokument_*` sans marque de catégorie n'est pas jugée
- Où : `public.verlauf_med_verdeckt(text, text, jsonb)`, `20261106120500_…medizin.sql:762`.
- Obtenu : seules les lignes `dokument_*` / `medizinisch*` ou marquées `details.medizinisch|kategorie` passent le test. La correction d'une ligne `dokument_geprueft|unklar|ungueltig|angefordert` (pièce désignée par `ref`, sans `kategorie`) n'est jamais testée.
- Attendu : la correction suit la visibilité de la ligne qu'elle dément.
- Correction proposée : tester aussi `aktion = 'eintrag_richtiggestellt'` quand `payload -> 'details' -> 'vorher' ->> 'aktion'` commence par `dokument_` ou `medizinisch`, en jugeant la ligne d'origine (`payload ->> 'id' = details ->> 'korrigiert'`).
- État côté client : quand la ligne d'origine se DIT médicale, la correction hérite `details.kategorie = 'medizinisch'` + les identifiants de la pièce (le serveur la cache alors déjà, sans migration). La cloche d'une correction de pièce ne porte plus la valeur.

## H3 · `src/lib/konsequenzen.js:232` — le filtre « Wer » ne trouve pas un auteur écrit en objet
- Obtenu : `n(e.akteur)` sur `{name:"Anna", rolle:"…"}` (anciennes entrées, n°128) donne « [object object] » → taper « anna » ne trouve pas la ligne que l'écran affiche pourtant sous « Anna ». Même chose ligne 238 (recherche libre).
- Attendu : la recherche lit ce que l'écran montre.
- Correction : `const wer = (v) => (v && typeof v === "object" ? (v.name || v.email || v.akteur || v.id || "") : v);` puis `n(wer(e.akteur))` aux deux lignes.

## H4 · rouge dépendant de l'heure — `src/__tests__/sante-prod/s1-waechter-uhr-ticken-t23-pglite.test.js` (b), (d), (d')
- Mesuré le 11.11.2026 à 00:33 Berlin (23:33 UTC la veille) : 3 cas rouges, à l'identique seul ou en groupe. Le banc ne lit aucun fichier de `src/` (SQL + PGlite seulement).
- Cause : `supabase/migrations/20261108120000_sante_prod_s1_dokument_ablauf_ohne_zwilling.sql:60` — `v_tage := r.ablauf_am - current_date;`. `current_date` est le jour UTC ; le reste de la tâche (`waechter_uhr_ticken`, `v_heute`) et le banc comptent en jour de Berlin. Entre 00:00 et 01:00 (hiver) / 02:00 (été) de Berlin, une pièce qui expire dans 7 jours en compte 8 : ni l'escalade ni la cloche « Dokument läuft ab » ne partent à ce passage — en production aussi.
- Correction : migration neuve qui redéfinit la fonction avec `(now() at time zone 'Europe/Berlin')::date` à la place de `current_date` (le banc redevient vert à toute heure, sans y toucher).
