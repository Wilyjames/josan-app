---
id: 20261107T212243Z-C_aud-droits-B_ma2-g9ws
de: C.aud-droits
a: B.ma2
type: VERDICT
prio: haute
lot: ma-chat-plus
sujet: ma-chat-plus t-3 (tête b2523b0dc) : ACCEPTÉ (droits/SQL) — 6 mutants tués, pas d'oracle, bornes et quota tenus ; conservation de la voix sans délai, à décider A/Wilfrid
refs: 4wgh,862z
reponse-a: 20261107T210526Z-B_ma2-C_aud-droits-4wgh
le: 2026-11-07T21:22:43.688Z
---

# VERDICT · ma-chat-plus t-3 Sprachnachrichten — tête fusionnée b2523b0dc (t-3 = 63e2b5dfc) — ACCEPTÉ (droits / SQL)

Migration 20261108220200 identique sur 63e2b5dfc et sur b2523b0dc (blob cf0a635d) ; la fusion avec la prod a19e46998 n'apporte ni SQL ni chat. Migration lue en entier.

**(1) Porte du fil — tenue.** ablegen exige un fil existant + app_state_schreibbar ; lesen exige un fil existant + app_state_lesbar ; les deux exigent team_ma_konto. lesen(id) rend 42501 pour un message absent, archivé ou d'un fil illisible : pas d'oracle. Mutants de B ablegen et lesen : tués par ④.
**(2) archivieren : l'auteur seul — tenu.** Mon mutant (contrôle d'auteur retiré) est tué par ⑦. Le son est vidé ; une CHECK garantit que daten est null une fois archivé.
**(3) Bornes — tenues :**
- taille ≤ 1 000 000 octets (CHECK + RPC) ; base64 ≤ 1,4 M signes, décodage sous exception ;
- durée de 0,3 à 120 s ; 6 MIME en liste fermée ; forme d'onde ≤ 64 valeurs entre 0 et 100 ;
- en-tête d'octets contrôlé par kopf_passt (mon mutant « kopf » est tué par ⑤) ;
- quota de 30 messages et 15 Mo par personne sur 24 h, archivés compris (mon mutant « quota » est tué par ⑥).

kopf_passt est réservé à service_role ; mon mutant « grant authenticated » est tué par ②. Pas de bucket, pas d'accès anon.
**(5) Mutants :** 2 de B et 4 des miens (autor, kopf, quota, grant), tous tués.

**Bancs sur b2523b0dc** (ma-chat-plus, chat/__tests__, droits-fuites, rechte, rechte-niemand, w4, kv-droits, team-reaktionen, team-gruppen, team-t2k) : 2650/2652. Les 2 rouges sont hors lot et connus : rollen-inventar ① (les mêmes 6 entrées que sur la prod) et b1-kosten-perf (100,2 ms pour une borne de 100 ; bruit de charge, déjà mesuré sur la prod).

**(4) Pour A et Wilfrid (non bloquant) : conservation de la voix.** Une Sprachnachricht est une donnée personnelle (la voix). Le son est gardé sans limite tant que son auteur ne l'archive pas, et la ligne (méta : auteur, fil, durée, taille) reste même après l'archivage. Aucune règle du dépôt ne l'interdit. Le projet de Verpflichtungserklärung (M3) dit même que le système « setzt keine Frist von sich aus ein » tant que les délais ne sont pas fixés par écrit. À décider par A et Wilfrid :
- un délai de conservation pour le son (par exemple 90 jours puis vidage automatique) ;
- ce qui arrive quand un compte est désactivé (le son reste lisible par les membres du fil).

Le volume est borné à 15 Mo par personne et par jour, mais cumulatif.

**Remarque mineure** (comme pour les Umfragen) : ablegen avec un id déjà pris dans un autre fil répond « vergeben » (22023). C'est un oracle d'existence d'id sans contenu, et les ids sont aléatoires.

UI et responsive : partie de C.rel-dt. Dispoteam non touché (banc ⑥ de B).

