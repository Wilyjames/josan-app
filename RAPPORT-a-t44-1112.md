# RAPPORT A.t44 — T44 « notifications automatiques + rappels quotidiens + alertes documents »

Base : prod 33a @bcf6e6d236 · branche a/t44-1112.

## Constat (lu, avant le code)
- Le lot E6 sonne DÉJÀ côté serveur (cron `ma-fristen-glocken`, 06:23 UTC) mais par PALIERS : Unterweisung J-14/J-3/J, LN J+2/J+4 (deux au plus), document à ses paliers. Entre deux paliers : rien.
- Todo : aucun émetteur serveur ; seulement le clic (todo/components/erinnerungenAusloesen.js:22).
- Les trois modules clients cités ne changent pas : aucune FAUTE à envoyer.

## Fait
- Migration `20261112402130_t44_notify_auto_taeglich.sql` :
  - `notify_auto_taeglich_soll(jour)` : objets du jour — uw (Unterweisung maßgeblich échue dans 0..14 j, par salarié), ln (demande `ln-zur-unterschrift:*` vivante née avant ce jour ; E6 la retire quand c'est fait), todo (state:koordination.todos ouverte et échue, règle `aufgabenErinnerungen`, adresse dispo:<rôle> ou konto:<id>), dok (échéance de document de la personne, `dok_ablauf_ma_soll`, adresse ma: seulement).
  - `notify_auto_taeglich(jour)` : une cloche par objet et par jour, clé `auto-taeglich:<jour>:<objet>` (unique empfaenger_id+quelle_id, upsert `e6_glocke_setzen`) ; objet déjà sonné ce jour par son émetteur d'origine → sauté ; rappels des jours précédents retirés (zurueckgezogen_am, jamais DELETE).
  - Interrupteur `read_from["notify:auto_taeglich"]`, absent = « aus » → `{lauf:"aus"}` sans lecture ni écriture.
  - pg_cron `notify-auto-taeglich` 06:41 UTC (après E6).
- `supabase/baseline/manifest-abweichungen.json` : ligne `ausstehend` 20261112402130 (4 écarts, à retirer après pose).
- Pas de module src/lib : rien côté client n'est nécessaire (AUS = identique par construction).

## Bancs (env -u VITE_SUPABASE_*)
- src/__tests__/t44/t44-notify-auto-taeglich-pglite.test.js : 5/5 vert avec ; 5/5 rouge sans la migration.
  ① AUS (absent, « aus ») rien · ② chaque type une fois (uw, ln, todo, dok) · ③ deux passages même jour = 4 cloches, 0 écrite au 2e · ④ clic Todo du jour non doublé · ⑤ lendemain : veille retirée, un seul ouvert.
- Voisins : audit-e6 (4 fichiers), w4 migrationen-versionen-eindeutig, wortlaut-477-migrationen, agenten-migrationen-drei-entscheidungen, m02-manifest-rekonstruktion (rouge avant la ligne ausstehend, vert après), sim5 push-uhr-cron, sim5-o4 zweimal, lot-l l9-l15 rejeu, lecteurs de manifest-abweichungen : tous verts.

## Limites dites
- Todo : « rôle = profil » approché côté SQL par « un profil porte ce drole » (le client lit DISPO_ALLOW).
- Un clic Todo APRÈS le cron du jour peut encore créer sa propre cloche (clé client `aufgabe:<id>:erinnerung`) : deux sources, deux clés.

## POINT D'ARRÊT
fini — RENDU envoyé ; pose (staging puis prod) et allumage par A.
