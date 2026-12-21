# Besoin — C2-PS-EING paquet 4 : Drähte ouverts et morts (21.12.2026)

Client fait : `c2/ps-eingestellt-p4-1221` (clé `planspiel:ablaeufe_takt_1221`) — les Auslöser passent seuls, sans ouvrir Mein Zwilling.

Reste, décision serveur / données (COORD2) :
- **23 Drähte ouverts** (S96–S112, F22–F24, R39–R41) : décision « ja » au niveau de l'Ablauf, par la RPC des Drähte (Geschäftsführung).
  C'est une écriture en base : elle ne part PAS du Planspiel (règle gardée) ; à faire par la GF ou par COORD2.
- **13 Drähte morts** : 11 au niveau 0 → avec `planspiel:eingestellt_real_1221` AN (paquet 2), un Ablauf jamais réglé passe à 4 ;
  ceux dont le niveau 0 est RÉGLÉ restent à 0 (Manuell) : à revoir ligne par ligne. 2 ont une source hors app : rien à faire côté app.
- **Ereignisse** : `arbeitsunfall` ne démarre aucun Ablauf côté serveur (`n3_ereignis_start_ziel`) ; ajouter un bras si un Ablauf
  « Arbeitsunfall » doit partir. `chat_problem` (clé `zwilling:chat_ereignis_1219`) absent de `lesen/signale.js EREIGNISSE`.
- 10 tableaux `_AUSLOESER` vides (terrain, geld, netz, komm…) : à remplir par les propriétaires des domaines.

## SQL écrit (C2-SQL-EING P2, 21.12) — `ps-eingestellt-p4-draehte/`
- `20261221_draehte_ja_23.sql` (+ `_inverse.sql`) ; dans le dépôt : `supabase/nur-produktion/` (fichier de DONNÉES, pas une
  migration : il ne tourne pas dans les bancs), branche `c2/sql-eing-p2-1221`.
- Même chemin que l'écran Verbindungen : chaque Draht passe par `tagesbericht_draht_entscheiden(id, 'ja', 1, version)` sous
  l'identité d'un compte Leitung (variable de session `c2.draehte_gf` = son uuid, sinon le premier profil actif avec
  `sonder.vollzugriff`) ; mêmes gardes (clés `tagesbericht:modul` et `tagesbericht:ablauf` AN, sinon 42501 et RIEN d'écrit),
  même table, même trace (version + 1, geaendert_am, geaendert_von). Pas de table journal propre à cette RPC : la trace est la ligne.
- Seuls les ouverts (aucune ligne, ou « offen ») ; un « nein » / « ja » existant reste. Trace pour l'inverse : ligne app_config
  `pose:c2_draehte_ja_1221` (ids, état d'avant, version posée ; aucun nom). Inverse : « offen » par la même RPC, seulement si la
  ligne est encore celle posée. Rejouables tous les deux.
- Preuve PGlite : `src/__tests__/c2-sql-eing-1221/2-draehte-ja-pglite.test.js` 5/5 (gardes, égalité avec la Leitung à l'écran sur
  un monde jumeau, nein/ja gardés, rejeu, inverse, repose).
- Pose (COORD2) : psql / éditeur SQL en `postgres`, en une fois ; facultatif avant : `set c2.draehte_gf = '<uuid GF>';`.
