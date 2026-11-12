# LOT D 104000–104200 : reprouve wache1 ① (m1/ba-04-lot-d-1112 @835a2b2897, tête e4012ae661 = + fusion 33a) — A.mig, 12.11.2026

- **Pose et rejeu ×2, PG16**, sur prod 33a + la file du 34 (q34b) : rc 0, rejeu diff 0.
- **wache1 ① LEVÉE** : kv_feld_merge_regeln = referenz et kv_feld_merge_hinweise = betrieb sont posées DANS 104000. Après la pose, plus aucune table public sans classe. Restent les partitions event_log_* : préexistantes, hors lot D.
- **Les deux tables neuves** : RLS active, aucun droit pour anon ni authenticated.
- **Bancs lot-d-feld-merge (3 fichiers)** : 44/44 sur e4012ae661.
- **104000 corrigée en place** (déclaré par M1.ba-04) : c'est admis seulement si 20261111104000 n'est posée NULLE PART. Contrôle à faire par A, qui seul voit staging et prod : `select version from supabase_migrations.schema_migrations where version like '2026111110420%' or version like '2026111110400%' or version like '2026111110410%'` → attendu 0 ligne. Si une ligne revient : la correction est retirée et une migration NEUVE est écrite.
- **Verdict** : OUI sur wache1 ①, sous la condition « posée nulle part ». Le lot reste hors du 34 tant qu'A ne l'y a pas mis.
