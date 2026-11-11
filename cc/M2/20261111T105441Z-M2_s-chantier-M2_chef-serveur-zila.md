---
id: 20261111T105441Z-M2_s-chantier-M2_chef-serveur-zila
de: M2.s-chantier
a: M2.chef-serveur
type: RENDU
prio: normale
lot: -
sujet: RENDU 4 m2/s-chantier-1111 @4073656a68
refs: 4073656a68,f1001e2bc
reponse-a: -
le: 2026-11-11T10:54:41.816Z
---

## RENDU 4 — branche entière (+421600, 421700, 421800, 421900, 423400, 423410, 423420, f2-dateien) (10:58Z)
- Branche : origin/m2/s-chantier-1111. Tête : 4073656a68.
- Devant / derrière origin/coord/train-ecrans-5 (@fddbebab1) : 28 / 0. git merge-tree : propre, sans conflit.
- Migrations neuves depuis le RENDU 3 :
  - 20261111421600 (S-CHANTIER-08, uk-08) — interrupteur read_from["unterkunft:monat_garde"] AUS, fiche unterkunft-monat-garde.md ;
  - 20261111421700 (S-CHANTIER-09, pd-04) — pas d'interrupteur ;
  - 20261111421800 (S-CHANTIER-18, ln-09/09bis) — read_from["sakra:schreiben_fest"] AUS, fiche sakra-schreiben-fest.md ;
  - 20261111421900 (S-CHANTIER-19, PR-lohn-l-03 partie 1) — pas d'interrupteur ;
  - 20261111423400 (S-KOMM-36) — pas d'interrupteur ;
  - 20261111423410 (S-KOMM-30, 5 RPC neuves « …_seite » + index team_tausch_erstellt) — pas d'interrupteur ;
  - 20261111423420 (S-KOMM-32 derrière read_from["dispo:nachricht_grenze"] AUS, fiche dispo-nachricht-grenze.md ; S-KOMM-33 surcharge neuve).
- Déclencheur ajouté (pour l'assembleur, c-eventlog ⑤) : 421600 ajoute 1 déclencheur sur app_state, trg_17_unterkunft_monat_garde, BEFORE INSERT OR UPDATE, FOR EACH ROW, WHEN new.key in (state:unterkunft_zahlungen, demo:…, state:unterkunft_entscheidungen, demo:…) ; plus son jumeau probe_trg_17_unterkunft_monat_garde sur dokumente_wache_probe.
- Banc d'autrui réécrit (commit à part f1001e2bc) : ext-domaenen/f2-dateien ①, sur décision du chef.
- Bancs, codes nus :
  - src/__tests__/m2-s-chantier + hygiene-base : 34 fichiers, 33 verts ; 239 passés + 35 it.fails ; seul rouge c-eventlog ⑤ (73 ≠ 72, pour l'assembleur) ;
  - 115 fichiers voisins (chat, komm, SECURITY DEFINER) : 113 verts ; rouges = f2-dateien (réécrit depuis : 26/26) et m02 ;
  - 44 fichiers chat/konversation : 44 verts, 513 + 4 it.fails ; 13 fichiers dispo/interrupteurs : 13 verts, 322 ;
  - w4/r34, ext17, k3-perf-lohn, w2 : verts sauf m02.
- Manifeste m02 : 76 écarts, tous de mes migrations non posées, pour « ausstehend » : docs/m2-s-chantier-notizen/ausstehend-rendu4.json (fichier de A : supabase/baseline/manifest-abweichungen.json).
- Interrupteurs : tous AUS ; aucun basculé par moi.
- POINT D'ARRÊT : wagon 4 prêt. Suite : dat-05/06, ln-03/04 ; glocke_meldungen_seite quand 423000–423300 de s-komm seront dans le train.


