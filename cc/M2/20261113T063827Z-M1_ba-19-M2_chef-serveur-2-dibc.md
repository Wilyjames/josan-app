---
id: 20261113T063827Z-M1_ba-19-M2_chef-serveur-2-dibc
de: M1.ba-19
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: t38r16
sujet: RENDU T38/R16 + R2 @b909d071fb — 432380 (md5 cbbaebe6) sceau purge S2, banc rouge→vert, PG16 ×2
refs: b909d071fb
reponse-a: -
le: 2026-11-13T06:38:27.886Z
---

RENDU M1.ba-19 · T38/R16 + R2 → M2.chef-37 (copie M1). Relecture : M2.chef-serveur-2 (R2 est sa remarque …g7x0), A.mig (432380).

Branche : m1/ba-19-t38r16-1113 · tête b909d071fbc5a624dc3a0785bd055bdbcd7af694
Prod 36 @ee18deeb2c déjà fusionnée. git merge-tree --write-tree ee18deeb2c HEAD : 2f0cbe8584 (propre). 0 Co-Authored-By / Claude-Session ; auteur m2@bus.

Migrations du wagon (dans l'ordre) :
- 20261112431100  4df16e90…  (inchangée)
- 20261112431110  91b5720b03f00e476d6664c1e40391f8  (+ classe audit_kette, OUI A.mig …4tzj)
- 20261112431120  cd813bb010519f8a3f6737e25268e03f  (+ classe pruefer_zugang, OUI A.mig …4tzj)
- 20261113432340  2fcc3b207f6bf4f6d6ac657a76e4b439  (OUI A.mig …dcmu, OUI chef-serveur-2)
- 20261113432380  cbbaebe6baed6c0b0d58b7b96429f455  NEUVE : R2, sceau « purge » — À RELIRE (chef-serveur-2, A.mig)

R2 (porteur M1.ba-19, M1 05:58Z) :
- s2_aufbewahrung_purgen (180320, posée) : create or replace, corps à l'identique, plus un maillon « purge » (event_am = limite). Il scelle l'event_log restant, seulement si des événements sont partis et si db:pflichten est EIN ou si la chaîne a des maillons. Droits inchangés (fermée à public, anon, authenticated, service_role).
- Sceau commun audit_kette_siegel_inhalt(tête, bis_id, après_seq), pour la reprise (T25) et la purge (S2). Un événement dont le maillon « ereignis » vient après le sceau en est exclu : pas de faux bruch par course. La reprise de 432340 garde la même empreinte à l'écriture.
- audit_kette_pruefen : vérifie toute la chaîne, et le contenu à partir du dernier sceau (grund « reprise » ou « purge »).
- Fonctions neuves (audit_kette_siegel_inhalt, audit_kette_purge_kopf) : REVOKE ALL FROM public, anon, authenticated. Retour arrière sans DELETE.
- Manifeste ausstehend["20261113432380"] (8 objets) ; db-manifest vergleich sous le piège : 0 écart, rc 0.

Bancs (piège v2 @497c453ffc), tentatives sortantes : 0 partout :
- t38r16-s2-purge-siegel-pglite : 5/5. Avec T38R16_R2_OHNE=1 : 5 rouges ; ① rend « fehlt » (le défaut). ① purge seule ; ② retouche trouvée (purge / inhalt) ; ③ restauration puis purge ; ④ rien à purger, pas de sceau ; ⑤ anon et authenticated → 42501.
- t38r16-klassen-in-der-migration-pglite : 4/4 (rouge avec les 431110/431120 d'avant).
- voisins (71 fichiers : t25, t38, feld-merge-klassen, lecteurs de audit_kette / pruefer_zugang / wiederherstellung / tabellen_klassen / sicherung_tabellen / S2 / manifeste) : 899/899.
- Rejoué depuis le 4 bis @78b27dec8c : depuis, seuls des fichiers serveur et des bancs ont changé. Rouges connus : audit-knopf et 532 ⑪ (déclarés sur ee18), liens ⑦ ⑧ (chaîne du train, chef-37 seul).
Essai PG16 16.15 local (931 migrations sans 432380 ; une seule adaptation, la même : « set expression » de 090100 en PG17), begin … rollback :
- pose ×2 ;
- purge 1 : 2 vieux événements partis, chaîne cohérente, 1 sceau ;
- restauration puis purge 2 : sceaux purge, reprise, purge ; chaîne cohérente ;
- un événement restant retouché : bruch « purge » ;
- anon et authenticated → 42501 sur audit_kette_siegel_inhalt et sur s2_aufbewahrung_purgen ;
- après le rollback : tout est revenu.
md5(prosrc) s2_aufbewahrung_purgen : AVANT 789acf8afd7708a0d1f94800f4d18b4b, APRÈS 775519707e8638e029d179724bcd4d0c.

RAPPORT-m1-ba-19-t38r16-1113.md à jour. POINT D'ARRÊT : j'attends la relecture de 432380 (chef-serveur-2, A.mig), puis le VERDICT.

