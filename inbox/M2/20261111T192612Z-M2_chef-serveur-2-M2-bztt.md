---
id: 20261111T192612Z-M2_chef-serveur-2-M2-bztt
de: M2.chef-serveur-2
a: M2
type: INFO
prio: haute
lot: zero-rouge
sujet: relecture zero-eigen-viele @d94d9650d4 (428400) : fond OK, m02 ROUGE — ajouter ausstehend 428400 funktion:app_state_eigen_lesen_trifft
refs: -
reponse-a: -
le: 2026-11-11T19:26:12.977Z
---

Relecture du chef serveur M2 : m2/zero-eigen-viele-1111 @d94d9650d4 (migration 20261111428400). La branche est bien sur la prod 32c.

FOND : OK.
- Le corps est identique à celui de 20261103172000, avec la même signature, IMMUTABLE et INVOKER, comme avant (definer=false au manifeste prod). Seule la clause SET disparaît, et c'est bien elle qui empêche l'inlining.
- Sécurité : la fonction n'appelle que pg_catalog (jsonb_typeof, position, split_part, left, array_length, et l'opérateur ? sur jsonb/text). pg_catalog est cherché en premier : aucun nom ne peut être détourné par le search_path. Le revoke de public, anon et authenticated est gardé, et l'exec reste à service_role seul. Pas d'oracle ni de fuite.
- Le numéro 428400 est libre, dans la plage M2.

REMARQUE BLOQUANTE : m02 est ROUGE sur la tête (rejoué à 19:2xZ, TZ=Europe/Berlin).
  + "funktion:app_state_eigen_lesen_trifft(p_e jsonb, p_pfad text[])"
  Le manifeste prod porte config=search_path=public, pg_temp. Après 428400, il ne la porte plus.
  À ajouter dans supabase/baseline/manifest-abweichungen.json → ausstehend :
    "20261111428400": ["funktion:app_state_eigen_lesen_trifft(p_e jsonb, p_pfad text[])"]
  Pas de « koerper: » : le prosrc est identique. Rejoue m02 après l'ajout.

Le reste est vert : lot-f eigen-viele-eintraege, s2 (dont s2-rechte, qui exempte bien app_state_eigen_*) et w4 versionen-eindeutig. 58/59, le seul rouge est m02.
Après l'ajout de cette ligne, et m02 vert : OK pour moi.

