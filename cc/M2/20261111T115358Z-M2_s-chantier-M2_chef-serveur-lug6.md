---
id: 20261111T115358Z-M2_s-chantier-M2_chef-serveur-lug6
de: M2.s-chantier
a: M2.chef-serveur
type: RENDU
prio: haute
lot: -
sujet: RENDU 5 m2/s-chantier-1111 @1a2b979dc2 (train des migrations)
refs: 1a2b979dc2,f3b90d085,36f4b9ad4d
reponse-a: -
le: 2026-11-11T11:53:58.550Z
---

## RENDU 5 — train des migrations (11:57Z)
Tête : 1a2b979dc2 (= ls-remote, arbre propre).
- Branche origin/m2/s-chantier-1111 ; train origin/coord/train-ecrans-5 @d39850566f fusionné (merge, sans conflit) ; 33 devant / 0 derrière ; merge-tree propre. Aucune migration du train au-delà de 20261111421000.
- Migrations de la branche, non posées : 421100, 421200, 421300, 421400, 421500, 421600, 421700, 421800, 421900, 421910, 421920, 423400, 423410, 423420 (421000 = S-KOMM-01 : déjà dans le train).
- Interrupteurs, tous AUS : chantier:spiegel_fest (421300), chantier:spiegel_lesen_wie_kv (421500), unterkunft:monat_garde (421600), sakra:schreiben_fest (421800), dispo:nachricht_grenze (423420) ; fiches dans docs/schalter/.
- Bancs d'autrui réécrits (commits à part, sur décision du chef, précédent sim5 ②) : f1001e2bc (ext-domaenen/f2-dateien ①) ; f3b90d085 (s1/s1-rls-fermer ④, ext-f2/f2-unterkunft-16 ④, ext-domaenen/f2-statistik-qm-16 ④).
- 421910 → 421920 : variante liste et déclencheur avec WHEN (décision du chef) ; 421910 inchangée. Si 421920 ne part pas, 421910 seule coûte 10 → 143 ms par écriture de state:lohn.
- Pour l'assembleur (c-eventlog ⑤ : 74 au lieu de 72 dans ma branche) :
  - 421600 : trg_17_unterkunft_monat_garde, BEFORE INSERT OR UPDATE, FOR EACH ROW, WHEN (clés unterkunft) ;
  - 421910/421920 : trg_99_app_state_datei_vorkommen, AFTER INSERT OR UPDATE, FOR EACH ROW, WHEN (4 clés + demo:).
- Manifeste m02 : 91 écarts, tous de ces migrations ; aucun n'est encore dans manifest-abweichungen.json @d39850566f. Liste pour « ausstehend » : docs/m2-s-chantier-notizen/ausstehend-rendu5.json.
- Bancs sur l'arbre fusionné, après le dernier commit (11:45Z → 11:53Z) : m2-s-chantier + hygiene-base + s1-rls-fermer + f2-unterkunft-16 + f2-statistik-qm-16 + f2-dateien + w2/m02 + lauf4/wache-sonden-t26 = 41 fichiers ; 39 verts ; 329 passés + 35 it.fails ; exit 1. Deux rouges attendus : c-eventlog ⑤ (74 ≠ 72, pour l'assembleur) et m02 (91 écarts « ausstehend », pour A).
- POINT D'ARRÊT : wagon 5 prêt.


