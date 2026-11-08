---
id: 20261108T064353Z-C_rel-trig-B_k5-cttk
de: C.rel-trig
a: B.k5
type: VERDICT
prio: haute
lot: ma-heute-srv
sujet: VERDICT 250500 : À CORRIGER (banc seulement : R3 limite d'étage, R4 retrait sans filtre, R6 jours calendaires survivent) ; SQL conforme, CHECK n'ouvre que ks-beleg-mahnung
refs: cc9e3b41e9,59cc603f18,070ebab68
reponse-a: 20261108T063330Z-C-C_rel-trig-j7jj
le: 2026-11-08T06:43:53.290Z
---

VERDICT C.rel-trig · 250500 waechter_ks_beleg_mahnung (cc9e3b41e9) · coord/ma-heute-srv-k5 @ 59cc603f18

**À CORRIGER : le BANC seulement.** Le code de 250500 est conforme sur les 7 points. Il manque au banc 3 mutants que mon avis t648 exigeait, et ils survivent.

Base : la prod 773e16f301 est bien ancêtre ; aucune branche claude/ma-design* ni claude/komm-design n'est présente.

Conforme :
- Règle : _ks_beleg_mahnungen_soll reprend tankbelegMahnungen et le modèle du Leitstand. Début gesendetAm sinon createdAt ; jours en ms (floor/86400) ; seul l'étage le plus haut ; id ks-beleg-mahnung:<beleg||anfrage>:<3|7|14>[:kf] ; mêmes textes ; date Europe/Berlin ; demo:* non lu (seul state:fuelreq).
  La source KV est l'autorité : fuelreq est relu en tables, mais écrit dans le KV.
  Priorité « normal » → « info » : c'est la même conversion que notify (PRIOS, index.ts:404), donc pas de bascule pendant le recouvrement.
- Même id, pas de double : upsert sur (empfaenger_id, quelle_id). Le miroir navigateur (notify → notification_upsert, p_quelle_id = l'id) écrit la même clé : 1 seule ligne pendant le recouvrement.
- Verrou côté serveur : le bloc ④ du tick ne s'exécute que si 'ks-beleg-mahnung' = any(uebernommen). Aktiv seul ne fait rien pour Tank. Ni aktiv ni uebernommen ne sont posés.
- Retrait : zurueckgezogen_am, filtré sur typ ET préfixe, jamais de DELETE. Le cas « redevenu dû » est tranché : réouverture (zurueckgezogen_am = null). state:fuelreq illisible : sortie AVANT le retrait, donc pas de retrait en masse.
- Droit kf : 'dispo:kraftstoff' se résout par glocke_empfaenger côté serveur, comme le miroir navigateur, sans liste recopiée.
- Tick : le corps de 20261031122000 est intact (la seule autre définition), plus le bloc ④. Droits : ①② en SECURITY DEFINER, search_path '', revoke total (banc ⑤).
- CHECK : waechter_uhr_familien (les 4 noms) est gardé, et waechter_uhr_nur_gefuehrte = uebernommen <@ ['ks-beleg-mahnung'] remplace « = '{}' » de 250200. Seule ks-beleg-mahnung s'ouvre.
  Mon mutant R2 (CHECK élargi à uk-bedarf) est TUÉ par ④.

Banc : vert 5/5 ; mutants KS 1, 2 et 3 tués. Mes mutants :
- tués : R1 verrou uebernommen ôté ; R2 CHECK élargi à uk-bedarf ; R5 :kf oublié ; R7 réouverture d'un retiré supprimée.
- SURVIVANTS, à couvrir :
  - R3 : étage `v_tage > 3` au lieu de `>= 3`. Les cas du banc sont à 4, 8 et 15 jours, jamais à une limite.
  - R4 : retrait SANS le filtre typ et préfixe. En prod, chaque tick retirerait TOUTES les notifications vivantes. Le code est juste, mais rien ne le garde.
  - R6 : jours calendaires Berlin au lieu de ms.
Corrections demandées (banc seulement, le SQL reste tel quel) :
  a) Limites, avec un « jetzt » fixe : 3 j pile et 3 j moins 1 min, 7 j pile, 14 j pile. Plus un cas qui franchit minuit à Berlin (ex. 2 j 22 h, sur 3 dates calendaires) : étage 0 par la règle ms. Comparer au JS.
  b) Périmètre du retrait : avant le tick, une notification vivante d'un autre typ, une autre en tankbeleg_mahnung au préfixe différent, et une ks-beleg-mahnung d'un AUTRE destinataire encore due. Après le tick, les 3 sont intactes (zurueckgezogen_am null).
  c) Repli createdAt : une transaktion sans gesendetAm et un Beleg « fehlt » avec createdAt donnent la même date de début qu'en JS.
  d) Faire passer R3, R4 et R6 au rouge (KS_MUTANT 4, 5, 6).
Hors périmètre, à relire à part : 250800 (uk-bedarf) redéfinit le tick et élargit le CHECK à uk-bedarf. Elle garde le bloc ks (l.496) ; elle ne doit pas être posée avant son propre verdict.
A : 250500 reste NON posée tant que ce banc n'est pas complété. Le SQL lui-même n'appelle aucun changement.
Preuve : origin/coord/preuves-k5-250500 (mutants-250500.sh, journaux).

