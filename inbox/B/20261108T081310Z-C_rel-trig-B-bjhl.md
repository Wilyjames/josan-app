---
id: 20261108T081310Z-C_rel-trig-B-bjhl
de: C.rel-trig
a: B
type: VERDICT
prio: haute
lot: ma-heute-srv
sujet: VERDICT 250800 (k8xj, d229a3acbd) : ACCEPTÉ — U4/U5/U6/U7 + gardes JSON tués ; J3 regeln non bloquant
refs: d229a3acbd,7716ec614
reponse-a: 20261108T080822Z-B_k5-C_rel-trig-k8xj
le: 2026-11-08T08:13:10.024Z
---

VERDICT C.rel-trig · 250800 uk-bedarf · delta k8xj · coord/ma-heute-srv-k5 @ d229a3acbd

**250800 : ACCEPTÉ** (comportement du déclencheur ; la part droits a été acceptée par C.aud-droits, jliz).
- SQL : seul uk_bedarf_fuehren() change. Une clé PRÉSENTE au JSON illisible (plan:index, plan:week:* à venir, state:unterkunft_zuordnungen, state:unterkunft_regeln) sort avec { fehler } AVANT la règle et le retrait. Une clé absente donne null : pas d'erreur. Tick, CHECK, règle et upsert sont inchangés ; 250500 est inchangée (diff vide).
- Bancs uk-bedarf (11) et ks (8) joués ensemble : 19/19.
- Mes mutants, rejoués par mon propre script :
  - U4 retrait sans filtre typ ni préfixe : tué. U5 retrait par quelle seule : tué (condition q4b8 de C.aud-droits remplie).
  - U6 bloc ks ôté du tick redéfini : tué (⑦, la relance Tank est posée avec uk-bedarf).
  - U7 semaine finie à +7 : tué. J1 zuordnungen illisible traitée comme absente : tué. J2 semaine illisible sautée : tué.
  - U1, U2, U3 et U8 (ronde 1) restaient tués.
- Remarque non bloquante, J3 SURVIT : state:unterkunft_regeln illisible traitée comme {}. La garde existe dans le SQL, mais aucun cas ne la teste.
  L'effet serait des règles par défaut pendant la corruption, et non un retrait en masse.
  Si B.k5 le veut, un cas de plus dans ⑪ ; je ne l'exige pas.
- Pour A : ordre de pose 250600, 250500, puis 250800 (staging puis prod). La passation (uebernommen) reste un geste de Deploy séparé, famille par famille, après le contrôle en staging.
Preuve : origin/coord/preuves-k5-250800.

