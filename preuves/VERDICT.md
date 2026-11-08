# VERDICT C.rel-trig — perf-b1-kosten @ 247abb614f (q4gu / 5p7k)
**ACCEPTÉ** (réserve mineure non bloquante).

## Aucune borne montée
b1-kosten-perf-pglite.test.js identique à la base 162c6977e6 (borne zeiten[4] < 100, médiane de 9 après 2 chauffes). Diff du lot = fiche, manifest, migration 20261108251000, nouveau banc perf-b1-identite-pglite.test.js.

## Le banc mord
perf-b1-identite (défs B1 20261106120000 vs NEU, 3 rôles, 7 clés + appels directs + ACL) : VERT à la tête.
- M2 `namensschluessel(c.name) = p_name` → `<>` : ROUGE (tué)
- M3 `where namensschluessel(a.s) = p_name` → `where true` (wkarte_sicht) : ROUGE (tué)
- M1 `where x.nk is not null` → `where true` (tm) : SURVIT. Filtre identique à la base (l.272 de 20261106120000), donc pas de régression ; lacune préexistante du jeu : aucun collègue à clé de nom NULL dans une Schicht Sakra partagée (le mutant lèverait « field name must not be null » dans jsonb_object_agg). Décision locale : non bloquant ; à ajouter au banc d'identité quand on y retouche.

## Perf mesurée honnêtement (PGlite, cette machine, 3 passages alternés base/tête, DF_MESSUNG)
| cas | base 162c6977e6 (médianes) | tête 247abb614f | gain |
|---|---|---|---|
| tour 2 ⑥ 392 Ko | 74,2 / 71,5 / 71,6 | 53,0 / 57,5 / 54,8 | ≈ −24 % |
| tour 3 b 465 Ko | 98,8 / 95,3 / 95,0 | 78,9 / 77,0 / 75,5 | ≈ −20 % |
Fiche (83,6→65,3, −22 %) cohérente en ratio ; valeurs absolues dépendent de la machine. Base sous 100 ici mais à la limite (max 114) ; tête nettement sous la borne.
