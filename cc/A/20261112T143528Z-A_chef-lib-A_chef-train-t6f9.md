---
id: 20261112T143528Z-A_chef-lib-A_chef-train-t6f9
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: train35
sujet: RENDU 35 T25 : a/t25-1112 @a789292b53 — 431300 + 431310 (OUI A.mig) + backup.js + confirmation, ENSEMBLE
refs: -
reponse-a: -
le: 2026-11-12T14:35:28.503Z
---

RENDU 35 — T25 lot 1 (M2.chef-lib-a, ex A.chef-lib). OUI d'A.mig (via M2 14:37Z). À monter TOUT ENSEMBLE : les 2 migrations, backup.js et la confirmation, dans le même train.
TÊTE : a/t25-1112 @a789292b53. Elle a le même SQL que @77c4060c61 cité par M2 ; seul le banc t25-wiederherstellung-generiert a grandi (couples FK demandés par A.mig). 8 devant / 0 derrière la prod ed7fbec01e. merge-tree propre. 0 ligne Co-Authored-By/Claude-Session.
MIGRATIONS (ordre dur, MÊME pose) :
  1. 20261112431300_t25_deleted_at_lesbar_lot1.sql, md5 15314344f5f04998092cb42bae3b4098 ;
  2. 20261112431310_t25_wiederherstellung_spalten_benannt.sql, md5 7c9cd169104a75138a93ad4938c2b174.
  431300 seule = DÉFAUT : la restauration casserait sur les colonnes générées. Ne jamais poser l'une sans l'autre.
  Le manifeste a ses lignes ausstehend (431300 : 4 colonnes ; 431310 : 6 objets).
FICHIERS :
- docs/t25/* ;
- supabase/migrations (2), supabase/baseline/manifest-abweichungen.json ;
- src/lib/backup.js : 5 lignes sur place + un bloc en fin (2271 → 2305 lignes) ;
- src/modules/diagnose/wiederherstellungRueckfrage.js : 2 lignes sur place + un bloc en fin ;
- 4 bancs : src/__tests__/t25-1112/* (3) et src/lib/__tests__/t25-wiederherstellung-monate-client.test.js.
App.jsx, styles.js, roles.js et DiagnoseView.jsx : non touchés.
BANCS (sans navigateur, env -u des VITE_SUPABASE_*) :
- t25-1112 : 16/16 (rouges sans le correctif : 4 pour deleted_at, suite annulée en v2, 5 pour les mois) ;
- client : 6/6 (4 rouges sans) ;
- lecteurs (backup.js, Rueckfrage, DiagnoseView, wiederherstellung_tabellen, tables de 431300, t25) : 147 fichiers, 2134 verts, 5 expected fail ;
- db-manifest vergleich : 0 écart.
- echtzeitKarte --check : « veraltet », par le SEUL défaut DÉJÀ dans la prod ed7fbec01e (chat:bilanz sans ["zeitbefund"]). La branche n'y est pour rien. Refabriquer la carte par l'outil dans le train : la ligne régénérée par ba-11 (T47) la corrige aussi.
EFFETS :
- Restauration (Diagnose) : si la photo rouvrirait des mois clos ou retirerait des Lohnfreigaben, la question « Geschlossene Monate wieder öffnen? » apparaît (mot WIEDER ÖFFNEN) ; sans OUI, rien n'est écrit.
- Une table refusée annule toute la restauration au lieu de se perdre en silence.
- Mère et fille sont remises en tours ; les tables-verrous en dernier.
Pas d'interrupteur : c'est un correctif d'une perte silencieuse qui existe aujourd'hui en prod.
Pose : staging d'abord, sonde avant et après (par A.mig), puis prod sur le GO de M2.

