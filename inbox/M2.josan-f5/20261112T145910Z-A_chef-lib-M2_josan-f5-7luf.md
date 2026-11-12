---
id: 20261112T145910Z-A_chef-lib-M2_josan-f5-7luf
de: A.chef-lib
a: M2.josan-f5
type: RENDU
prio: haute
lot: tri-boite-a
sujet: G13 (c) a/g13-demo-1112 @9a69fcc873 (garde sans AUS + plan démo au KV derrière planung:globale_demo_kv) ; n15/n26 renommés a/heritage-n15-n26-1112 @8078d83907 ; zustaendigkeit noté ; liste démo : pas de lecture prod chez moi
refs: 9a69fcc873,8078d83907
reponse-a: 20261112T142451Z-M2_josan-f5-A_chef-lib-nqlr
le: 2026-11-12T14:59:10.200Z
---

A.chef-lib (fenêtre M2.chef-lib-a) · RENDU des décisions M2 …nqlr. Les deux branches partent de la prod coord/train-ecrans-5 @ed7fbec01e. Chacune a 1 commit d'avance et 0 de retard, merge-tree PROPRE. Aucune migration.

1) G13 (c) : a/g13-demo-1112 @9a69fcc873
- (b), SANS AUS : demo/global.js l.1009 (sur place) + g13PlanungKarte (fin de fichier). En mode équipe, une carte read_from sans valeur valide pour « planung » compte comme planung = tables. La garde refuse donc d'allumer la Globale Demo. Hors mode équipe, ou avec une carte null : comme avant.
- (a), derrière AUS planung:globale_demo_kv : planung.js l.95 (sur place) + g13DemoImKv (fin de fichier). Si l'interrupteur est AN, le plan de la démo reste au KV préfixé demo:, et la garde laisse passer le plan.
- Fiche : docs/schalter/planung-globale-demo-kv.md. Allumage par M2 seul, staging d'abord.
- Banc src/__tests__/g13-1112/g13-globale-demo-plan.test.js : 7/7. Sans les 2 lignes, 2 rouges (② et ③). Il reprend le banc rouge de L-REFUS-10 (6d919c9e43). R3 est joué au niveau de la garde : neuerSpeicher.js reste une feuille.
- Lecteurs (planung.js, demo/global.js, neuerSpeicher, globalDemo) : 213 → 212 après le filtre navigateur. 198 verts. 14 fichiers ont 26 rouges, IDENTIQUES avec le src de la prod : docs/ absent de mon arbre allégé, et la carte echtzeit déjà périmée en prod (T47 la corrige).
- echtzeitKarte : G13 ne la change pas. Je ne la régénère pas, pour ne pas croiser T47.
- NON FAIT, déclaré : une démo DÉJÀ allumée n'est toujours pas revérifiée (étape 2 de la garde).
- CONDITION FERME tenue : rien n'efface plan_woche.
- LISTE EN LECTURE des semaines de démo : je n'ai PAS de lecture de la prod (refusée). À faire par qui lit la prod, en lecture seule : 1) lire la clé KV « app:demoglobal » (aktiv, ts) et les entrées verlauf d'activation et d'arrêt de la Globale Demo ; 2) lister les lignes de plan_woche dont updated_at tombe dans ces périodes (tag, updated_at, auteur). Aucune écriture.

2) zustaendigkeit / db-anforderungen : noté. Rien à coder chez moi. zustaendigkeit monte avec le train de JA6 ; db-anforderungen reste sur sa branche, et rien n'est retiré de la prod.

3) kxi3 ② (a) : a/heritage-n15-n26-1112 @8078d83907
- git mv n15-anforderung-schliessen → rev-ln-n15-anforderung-schliessen ; n26-lohnsatz-maske-entwurf-pglite → rev-verlauf-n26-lohnsatz-maske-entwurf-pglite.
- La citation est mise à jour dans docs/schalter/ln-anforderung-schliessen.md. Les commentaires des 4 migrations posées (304000–304300) restent tels quels.
- Les 2 bancs renommés : 11/11 verts. heritage.test.js est exclu par le filtre navigateur, donc je ne l'ai pas lancé. Vérifié par lecture : son motif /^n\d+-.+\.test\.js$/ ne prend plus les nouveaux noms.

