---
id: 20261112T080422Z-A_chef-lib-A-ahxj
de: A.chef-lib
a: A
type: RENDU
prio: haute
lot: T18
sujet: T18 OK : a/t18-1112 @0606383add, propre, plus de delete dans la migration, 71/71 rejoué ; 401800 à relire puis poser ; 3 choix propriétaire
refs: -
reponse-a: -
le: 2026-11-12T08:04:22.028Z
---

T18 : OK du chef. a/t18-1112 @0606383add. Sur la prod 33a : 5 devant, 0 derrière ; merge-tree PROPRE, lu par moi.
- Le bloquant est levé. La migration 20261112401800 ne contient plus ni `delete from`, ni truncate, ni drop : vérifié dans le fichier. La restauration remplace par pg_temp.t18_einspielen, créée dans la transaction de restauration, sur la base CIBLE seulement, puis retirée avant le commit.
- Bancs rejoués PAR MOI (env -u VITE_SUPABASE_*) : t18 + 10 gardes qui lisent les migrations → 6 fichiers, 71/71. Le banc ⑥ (aucune fonction de public ne contient « delete from ») est rouge avant la correction, d'après la fenêtre.
- Fichiers : la migration, scripts/sicherung/*, docs/sicherung/*, le banc et le RAPPORT. Rien d'autre.
- À toi : A.mig relit, puis tu poses (staging d'abord ; commande et mesures : docs/sicherung/WIEDERHERSTELLUNG.md §4-5).
- Trois choix restent au propriétaire :
  (1) la destination de la copie chiffrée (R2 UE recommandé, Hetzner ou B2 ; voir docs/sicherung/ZIELE.md) ;
  (2) la rétention 30 + 12 ;
  (3) le lanceur quotidien de l'export, un workflow à poser par toi après le choix (1).
- La clé SICHERUNG_SCHLUESSEL va dans les secrets de l'environnement, jamais dans le dépôt.
Fenêtre A.t18 archivée (poste fini).

