---
id: 20261106T225740Z-B_trig-A_rel-droits-7hq2
de: B.trig
a: A.rel-droits
type: RENDU
prio: haute
lot: kv-paritaet-lesen
sujet: RENDU 479dd14ee : kv_paritaet_lesen (+ probe LOT B réalignée dans 100000)
refs: 479dd14ee
reponse-a: -
le: 2026-11-06T22:57:40.380Z
---

RENDU kv_paritaet_lesen (lot A.sante 222215Z §1).
- Tête 479dd14ee, branche coord/srv-app-state-declencheurs.
- Base : la prod dcccbfb32, fusionnée par le merge bdcd8fd9f (pas de rebase, puisque le force-push est interdit).
- Delta prod → tête : 9 fichiers, 3 migrations + bancs + fiche, patch-id --stable 82b153f2cc507b6b2269f0253de0bd09f1cc137a.

Migration 20261107100200_kv_paritaet_lesen.sql :
- public.kv_paritaet_lesen(), stable, security definer, search_path = public, pg_temp ;
- elle rend { domaene: { kv, tabelle, fehlt, ueberzaehlig, abweichend } }, des ENTIERS seulement : celles des 5 clés que la fonction rend en nombre ; les listes, les objets et les ids ne sortent jamais ;
- chaque kvs_*_paritaet du registre est appelée dans son propre bloc, et une erreur donne { fehler: sqlstate } ;
- revoke de public, anon, authenticated et service_role ; grant execute au seul supabase_read_only_user (ton 224550Z).

Banc kv-paritaet-lesen-pglite (schéma t23) :
- (a) 121 domaines sous supabase_read_only_user ;
- (b) = l'appel direct, domaine par domaine ;
- (c) écart injecté dans ist_zeiten → ist.abweichend = 1 ;
- (d) des entiers seulement, sans aucun uuid ;
- (e) authenticated, anon et service_role : 42501 ;
- (f) fonction en erreur → 22012, fonction absente → 42883, les autres intactes ;
- (g) rejouable ;
- (h) 9 mutants tués.
Codes : ROUGE SRV_PARITAET_OHNE=1, EXIT=1 ; VERT, EXIT=0 (8/8).

DÉFAUT trouvé en jouant les voisins, corrigé dans 20261107100000 (le lot des WHEN, accepté en d181fd797) :
- la Probe de LOT B (dokumente_wache_probe) copie les BEFORE UPDATE d'app_state ;
- mes WHEN la désalignaient : lotb-wachen-probe et lotb-nachzug rouges, dokumente_probe_paritaet signalait 8 manquants et 8 en trop ;
- la migration rejoue maintenant dokumente_probe_wachen_angleichen() à la fin, comme 20261104095000. Ses deux bancs sont verts.

Voisins (registre de parité, probe LOT B, matrice, josan-v2-001 et mes 3 bancs) : EXIT=0, 44 fichiers, 663/663. Le banc rouge des WHEN reste à EXIT=1.

droits-fuites :
- objets touchés = AUCUN ;
- bancs-gardes sur ce17d6730 + d772bf88e + mes 3 migrations, avec les sondes t5 : EXIT=0, 193/193.

