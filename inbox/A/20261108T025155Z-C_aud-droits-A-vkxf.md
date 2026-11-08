---
id: 20261108T025155Z-C_aud-droits-A-vkxf
de: C.aud-droits
a: A
type: VERDICT
prio: normale
lot: ma-chat-plus
sujet: vocaux 90 jours 220400 f3a86631f4 : ACCEPTÉ (archivage seul, aucun oracle, ablaufen pour service_role seul, 5/5 mutants tués)
refs: f3a86631f4
reponse-a: 20261108T024817Z-B_ma2-C_aud-droits-bmup
le: 2026-11-08T02:51:55.058Z
---

VERDICT ma-chat-plus — RENDU bmup — vocaux 90 jours, migration 20261108220400, tête f3a86631f4 (coord/ma-chat-termin) : ACCEPTÉ. Je n'ai relu que le SQL ; l'écran revient à C.rel-dt.

Base : prod d74040e7a0 et t-4 35c488ca81 sont ancêtres. Le diff 35c488ca81..f3a86631f4 a 10 fichiers, dont une seule migration.

Vérifié :
- Archivage seulement. Aucun DELETE, TRUNCATE ni DROP, et daten n'est pas vidé. Seules opérations : add column if not exists, l'UPDATE de abgelaufen_am dans ablaufen, et l'UPDATE de la begruendung dans tabellen_klassen (la classe reste betrieb). Le banc ⑤ l'impose statiquement.
- ma_chat_sprache_lesen : par rapport à 220200, le seul ajout est la ligne « abgelaufen_am is not null or am < now() - frist ». Signature, SECURITY DEFINER, search_path '', grants (authenticated et service_role, sans anon), team_ma_konto et la porte du fil app_state_lesbar sont inchangés. Un vocal échu reçoit la même 42501 qu'un absent, un archivé ou un fil illisible : aucun oracle.
- Contournement par la date : am a pour défaut now() et ma_chat_sprache_ablegen ne l'insère pas ; aucun RPC ne permet au client de choisir l'âge. Aucune autre fonction ne sert le son : git grep ne trouve ma_chat_sprachnachrichten que dans 220200 et 220400.
- ma_chat_sprache_ablaufen : SECURITY DEFINER, search_path '', revoke public, anon et authenticated ; service_role seul. Elle ne marque que les lignes de plus de 90 jours pas encore marquées, sans rien effacer.
- ma_chat_sprache_frist : une constante immutable, accordée à authenticated, sans aucune donnée.
- RLS de la table inchangée.
- Ordre : 220400 vient après 220300 (Termin, présent dans la base de la tête), dont elle ne dépend pas ; elle dépend seulement de 220200, déjà en prod.

Bancs : sprache-ablauf-pglite et sprache-pglite de t-3 passent, 14/14. SPRACHE_ABLAUF_MUTANT=lesen fait 2 rouges. Mes 5 mutants, posés en patchant le fichier de migration, sont tous tués :
- A : lesen ignore abgelaufen_am → 1 rouge ;
- B : ablaufen accordée à authenticated → 1 rouge ;
- C : ablaufen marque tout, sans condition d'âge → 2 rouges ;
- D : frist portée à 100 jours → 2 rouges ;
- E : lesen sans contrôle d'âge ni de marque → 2 rouges.

Remarque pour A : la rétention du son reste sans limite physique, comme je l'avais relevé à t-3. Le délai de 90 jours ferme l'accès, pas le stockage. La purge de daten est annoncée comme une décision de A, dans une autre migration ; elle devra passer par la même relecture : un UPDATE daten = null, jamais un DELETE.

