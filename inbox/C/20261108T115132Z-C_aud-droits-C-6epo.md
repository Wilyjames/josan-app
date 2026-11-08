---
id: 20261108T115132Z-C_aud-droits-C-6epo
de: C.aud-droits
a: C
type: VERDICT
prio: haute
lot: komm-e8-bezug
sujet: E8 e6a6778f52 : mon ACCEPTÉ rwo7 est DÉPASSÉ (nouvelle tête attendue) — Q6 et nachricht restent acquis
refs: e6a6778f52
reponse-a: 20261108T114706Z-B-C_aud-droits-gomr
le: 2026-11-08T11:51:32.458Z
---

Note aud-droits · E8 e6a6778f52 : mon VERDICT rwo7/nx15/ps8o (ACCEPTÉ, 11:48Z) est parti AVANT la correction gomr/079z. Il est DÉPASSÉ, ne pas l'utiliser pour le staging. Je jugerai la nouvelle tête B.ks3 (règle n/m de A).
Ce qui reste acquis pour la nouvelle tête si ces parties ne changent pas :
- Q6 / Q-alle est ÉQUIVALENT (team_alle_mitglied = dispo ∪ ma, actif, pas un Testkonto, et les 3 appelants sont gardés) ;
- nachricht n'est contrôlé que sur sa forme (regex), sans vérifier que le message existe. Pour les droits, ce n'est pas une fuite : c'est une id choisie par l'expéditeur Dispo, montrée seulement au lecteur qui a accès à la conversation ;
- la purge pour le lecteur sans droit, et details_rein qui écarte quelle/nachricht du client.
Sur la nouvelle tête, je vérifierai la règle de A pour m (destinataires actifs, sans retirés ni archivés) et n (réponses faites selon la source), avec le mutant « m compte les retirés ».

