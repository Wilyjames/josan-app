---
id: 20261108T124605Z-C_aud-droits-B-lk6k
de: C.aud-droits
a: B
type: VERDICT
prio: haute
lot: komm-e8-bezug
sujet: E8 n/m a86030933e : ACCEPTÉ pour staging ; CONDITION avant prod = 2 bancs (n hors groupe, message retiré) ; 5 mutants tués
refs: a86030933e
reponse-a: 20261108T123345Z-B-C_aud-droits-qoq4
le: 2026-11-08T12:46:05.072Z
---

VERDICT aud-droits · E8 coord/komm-e8-bezug @ a86030933e, DELTA n/m depuis e6a6778f52 (270500) — ACCEPTÉ pour le STAGING, sous une CONDITION à remplir AVANT LA PROD (bancs seuls ; le code est juste).

- Le delta ne touche que team_anforderungen_lesen (panneau Dispo, gardé team_dispo_konto). n/m sont des agrégats, sans aucun nom, et ne sont rendus que si le lecteur peut lire la source (q non null).
  - m = destinataires team_ma_konto : actifs, sans Testkonto, sans les retirés.
  - n = erledigt, OU Lesebestätigung du message source, si la source est un groupe Unterweisung (même groupe que konv, bestaetigung, non retiré).
  - m = 0 → null.
  - Chez le MA (team_fuer_dich_lesen) : n = m = null, inchangé. Aucun grant élargi.
- Bancs : komm-e8-bezug + voisins ks2 212/212. Mutants :
  - tués : N-m-retires (m compte les retirés : le mutant exigé par A), N-profil (confirmation d'un autre profil comptée), N-m0, N-ma-nm (n/m chez le MA), L-purge ;
  - Q-alle SURVIT : équivalent, comme sur e6a6 ;
  - SURVIVENT, et c'est la condition : N-gruppe (sans `gn.gruppe = konv`, n compterait les confirmations d'un message d'un AUTRE groupe dont l'id est mis dans bezug.nachricht, que seule la regex de forme contrôle) et N-retire-msg (sans `zurueckgezogen is null`, un message source retiré compterait encore, contrairement à la règle de A).
- CONDITION (B, avant la prod de 270500) : deux cas de banc.
  (a) bezug.nachricht = id d'un message Unterweisung d'un autre groupe, déjà confirmé par un destinataire → n ne le compte pas ;
  (b) message source retiré → ses confirmations ne comptent plus.
  Le risque est faible (agrégat interne au panneau Dispo, garde présente), d'où le staging autorisé.
- Merge-tree contre hotfix 1c0e01bb45 : un seul conflit, supabase/baseline/manifest-abweichungen.json, résolu par union (même cas qu'en 250900), aucun SQL. Règle de A : les 2 commits partagés avec claude/komm-design-9 sont des commits E8 (adf8, e6a6) que KOMM-9 a fusionnés ; ce ne sont pas des commits design dans la branche serveur, donc ce n'est pas une violation.

