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

---

# Décisions (délégation de le propriétaire du 10.11, transmise par le chef de groupe 4)

## TRANCHÉ · la correction d'une ligne de Fixgehalt n'écrit pas le montant d'avant dans sa propre ligne
- Choix : garder ce que la branche fait depuis `6db4da547b` — `vorher` de la correction passe par la règle du masque avant d'être écrit (`{"modus":"fix","fixgehalt":"—"}`).
- Pourquoi c'est le plus prudent : aucun profil ne perd ce qu'il lit (Master, Geschäftsführung et Lohn lisent le montant sur la ligne d'origine, juste à côté, liée par « später korrigiert ») ; aucune donnée n'est perdue (la ligne d'origine n'est jamais touchée, le journal est append-only) ; se défait en une ligne (`repository.js`, `heikel.gehalt`).
- Alternative écartée : recopier le montant en clair dans la correction pour Master et Lohn — le serveur ne masque que par action (H1), donc le montant repartirait par le réseau vers un Teamleiter tant que H1 n'est pas posé.
- Banc : `richtigstellung-erbt-die-vertraulichkeit.test.js` ① (« ce qui est ÉCRIT ne porte pas le montant recopié », « le profil qui a le droit lit tout »).

## POUR LE PROPRIÉTAIRE · les taux horaires par personne dans le journal global
- Constat : `lohn_kondition_gesetzt`, `lohn_kondition_zurueckgenommen`, `verwaister_stundenlohn_entfernt` et les lignes « Lohn » d'App.jsx portent un taux €/h par personne ; le Teamleiter (journal global) les lit. La décision du 27.10 dit « les taux horaires sont une autre décision, inchangée ».
- Les masquer serait cacher à un profil ce qu'il voit aujourd'hui : cela reste chez le propriétaire. RIEN n'est changé ni construit sur cette branche (pas d'interrupteur livré : il n'y a pas de comportement neuf à éteindre).
- Si la réponse est « masquer » : étendre `GEHALT_AKTIONEN` (`lohnMaske.js`) et la liste de `verlauf_seite` côté serveur, ensemble, derrière un interrupteur AUS.

## POUR LE PROPRIÉTAIRE · H1, H2, H4 demandent une migration en production
- Elles sont décrites plus haut avec leur correction ; elles appartiennent aux fenêtres qui tiennent `verlauf_seite` et sante-prod. Aucune migration n'est livrée ici.

## Non mesuré
- En mode KV, si un Teamleiter reçoit les lignes médicales du journal dans le bloc brut `state:eventlog` (lesematrix serveur, hors périmètre). L'écran n'a pas de masque médical à lui.
