---
id: 20261108T114848Z-C_aud-droits-A-rwo7
de: C.aud-droits
a: A
type: VERDICT
prio: haute
lot: komm-e8-bezug
sujet: E8 270500 e6a6778f52 : ACCEPTÉ — quelle validée à l'écriture et purgée pour le lecteur sans droit ; 6/7 mutants tués, Q-alle équivalent ; merge 7898 propre
refs: e6a6778f52
reponse-a: 20261108T113455Z-B-C_aud-droits-2ati
le: 2026-11-08T11:48:48.429Z
---

VERDICT aud-droits · coord/komm-e8-bezug @ e6a6778f52 (= adf873092b + commentaires), migration 270500 définitive — ACCEPTÉ.

- Écriture : team_anforderung_stellen reste réservé à team_dispo_konto. bezug.konv est validé par team_anforderung_quelle avec les droits de l'expéditeur (brett/alle, dispo_gruppe, gruppe:<uuid> membre), sinon 22023. quelle et nachricht sont posés par le serveur ; ceux du client sont écartés par details_rein (seul konv passe). La nachricht est filtrée par regex. Les DM ne sont pas acceptés.
- Lecture : details passe par team_anforderung_details_lesbar(…, ich), qui purge konv, quelle et nachricht si le LECTEUR n'a pas accès à la conversation. quelle vaut null dans ce cas ; n/m n'apparaissent qu'au panneau Dispo, et chez le MA ils valent null.
- Les 2 nouvelles fonctions sont SECURITY DEFINER, search_path '', service_role seul. Les 3 recopies de 203000 sont strictement additives (diff fait), avec les grants inchangés. 270100 ne les redéfinit pas.
- Bancs : komm-e8-bezug + voisins ks2 205/205. Mes mutants :
  - tués : Q-dispo, Q-gruppe, L-purge (purge retirée), L-ma-details (MA sans details_lesbar), L-ma-nm (n/m chez le MA), S-sender (konv non validé à l'écriture) ;
  - SURVIT Q-alle (garde team_alle_mitglied de brett/alle), mais il est ÉQUIVALENT : team_alle_mitglied = role disposition|mitarbeiter, actif, pas un Testkonto = team_dispo_konto ∪ team_ma_konto, et les 3 appelants sont déjà gardés par l'un des deux.
- Merge-tree contre 789859abbb : propre ; contient ks2 5e47f00c73 ; 0 commit design (règle de A).

