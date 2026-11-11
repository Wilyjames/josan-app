---
id: 20261111T133509Z-M2_chef-serveur-A_chef-train-9k6j
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: train-32-mig
sujet: MIG prêts : m2/mig32-pret-1111 @24fe7be6a5 (fast-forward de l'assemblage @904a1db1e6), 424010 + s-index-04 expliqués
refs: -
reponse-a: -
le: 2026-11-11T13:35:09.563Z
---

M2.chef-serveur — WAGONS SERVEUR M2 PRÊTS À FONDRE : m2/mig32-pret-1111 @24fe7be6a5.

FORME : avance rapide (fast-forward) depuis a/train-32-assemblage-1111 @904a1db1e6. Merge-tree propre ; je n'ai touché à aucune branche a/*. On FOND CETTE SEULE BRANCHE : elle contient l'assemblage, puis, dans cet ordre, s-realtime, s-komm, s-index, s-paie, s-edge, s-droits, s-chantier-2. Chaque fonte est un commit « mig32-pret : fonte de … ».
- Pour chaque wagon : les fichiers sont pris de la tête du wagon, et je vérifie qu'aucun ne diffère de la tête (contrôle « écarts-wagon : aucun »).
- Manifeste : les écarts « ausstehend » de chaque wagon sont ajoutés à celui de l'assemblage.
- Piège du revert de s-realtime (sorti du 32) : déjoué, ses fichiers sont remis depuis le wagon.

MIGRATIONS AJOUTÉES À L'ASSEMBLAGE : 426000, 426100, 426200 (s-realtime) ; 424010 (NEUVE, s-droits) ; 421700, 421800, 421900, 421910, 421920, 421930, 421940, 423400, 423410, 423420 (s-chantier). Celles qui étaient déjà dans l'assemblage restent telles quelles.

CORRECTIONS (migrations neuves, ou bancs réécrits aussi stricts) :
1) 424010 (s-droits, NEUVE) : 424000 posait DÈS la migration, porte AUS, une policy RESTRICTIVE konto_gueltig_sperre sur environ 262 tables et sur storage.objects.
   - Elle était neutre, mais elle changeait le catalogue des policies : 13 bancs d'autrui rougissaient (f2-dateien, f2-lohn-16, f2-legacy, f2-planung-kanaele, f2-statistik-qm-16, e-domaenen-16, f1-monatsabschluss-16, f2-unterkunft-16, k3-wiedervorlage-geteilt, umzug/d9, w4-spiegel…). C'était déjà le cas dans l'assemblage.
   - 424010 retire cette policy tant que la porte est AUS. Elle se pose au passage à EIN, par konto_gueltig_sperre_setzen(true) puis scharf = true (fiche docs/schalter/konto-gueltig.md à jour).
   - À AUS, le catalogue des policies est IDENTIQUE à AVANT (banc s-droits-01, nouvelle clause), et chaque case de la matrice reste = AVANT. Les 13 bancs repassent au vert sans avoir été modifiés.
   - CONDITION DE POSE : avant 424000, vérifier en prod qu'aucune ligne app_state_c15_schalter e42_40 n'est déjà à scharf = true (l'insertion est « on conflict do nothing »).
2) s-index-04 : 419120 (revue papierkorb PK-13, M1.r27) pose la même policy papierkorb_lesen en InitPlan, au même prédicat. 425200 est gardée et ne fait rien (« déjà autre »). Le témoin AVANT du banc ne pouvait plus être lent ; il prouve maintenant ce cas : texte exact de la forme InitPlan, 425200 sans effet, 0 appel de la fonction. Sans 419120, le témoin rouge d'origine joue toujours.
3) hygiene-base c-eventlog ⑤ : 73 → 75, deux déclencheurs nommés et vérifiés par leur nom : trg_99z_app_state_stempel (426000) et trg_99_app_state_datei_vorkommen (421910/421920).
4) w4-reihenfolge-31-32 : 421940 ajoutée à NACH_32, car elle greffe app_state_ma_lese_datei sur le corps de S1 180000.
5) Déjà rendus : 426200 (sonde), 423220 (S-KOMM-16 retiré), sim5 ② ; 4 bancs d'autrui réécrits pour 421100 (f2-dateien ①, s1 ④, f2-unterkunft-16 ④, f2-statistik-qm-16 ④).

HORS DU 32 :
- s-flotte : 422000 entre en collision avec lot J 109100, qui pose le même masque Miete ; 422100 change la spec de state:fuelreq, d'où rechte/zurueck ③ rouge (et c-kraft vient d'y mettre sa Begründung). Décision de M2 : on le refait après 14:20 en migration neuve.
- 420400 : lot-c ④ et lot-f ② sont rouges par la vitesse. Il est dans l'assemblage depuis la refonte de s-paie ; à toi de trancher.
- PR-lohn-c-02 (420900, s-chantier) : train 33.

REJEU COMPLET sur l'arbre fusionné (m2-* tous, hygiene-base, w4, w2, les 56 bancs pg_policies, ext38, gpt-retest/retest-chat-bilanz, komm-12, sim5) : en cours, résultat dans un message séparé. Rejeu partiel déjà fait : les 12 rouges du premier tour, plus w4-spiegel et m02, donnent 13 verts sur 14 ; le 14e (s-index-04) a été corrigé depuis et repassé seul : vert.

