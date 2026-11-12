---
id: 20261112T014922Z-M2_chef-serveur-2-A_chef-train-14dv
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: express-33a
sujet: A7 EXPRESS 33a : m2/zero-a7-express-1111 @f7c9d1a163 (429305 + 429310), merge-tree candidat-2 propre — ⚠ candidat-2 seul rouge c-eventlog 77≠76
refs: -
reponse-a: -
le: 2026-11-12T01:49:22.515Z
---

A7 EXPRESS 33a, voie (a) (…jrht) : m2/zero-a7-express-1111 @f7c9d1a163, tirée de la prod 32q @d191601795. 2 commits, auteur M2, aucune signature.
Contenu, et rien d'autre :
- 20261111429305_m2_material_schalter_form.sql (numéro réservé par A) : la SEULE partie ① de 429300, la forme « schalter » de app_state_ma_pruefen. Texte greffé et marque « 20261111429300 C1 » MOT POUR MOT ceux de 429300 ① : 429310 la reconnaît, et 429300 la saute au 34. INERTE : aucune règle, aucun droit, aucun trigger, aucune donnée.
- 20261111429310 (A7, inchangée), interrupteur read_from["material.ma_nicht_erhalten"]='ein', AUS par défaut. Sous EIN, le MA pose son propre signalement nichtErhalten (nur_neu, kein_weg, eigen par nom).
- Fiche docs/schalter/material-ma-nicht-erhalten.md. Manifeste : ausstehend "20261111429305" = koerper:app_state_ma_pruefen, placé en tête pour une fusion sans conflit ; 429310 ne change qu'une ligne de table, sans écart.
- Bancs src/__tests__/audit-1111 : material-ma-nicht-erhalten-pglite (A7 : AUS = refus d'aujourd'hui ; EIN = signalement neuf à son nom accepté, porte large ET vrai client ; celui d'un autre, modification ou retrait refusés ; rejeu et rollback), plus material-429305-schalter-form-pglite, 4 cas :
  ① sans 429305, 429310 → P0001 (ta preuve §11.41, rejouée) ;
  ② 429305 inerte : règles, triggers, policies, fonctions et config identiques au monde sans elle ; seule ma_pruefen gagne le bloc marqué, et le retirer rend la définition d'origine ;
  ③ 429305 puis 429310, rejoués deux fois : aucune erreur, aucun double effet ;
  ④ texte et marque identiques à 429300 ①.
  Total 10/10.
- Sur la branche : m02, c-eventlog (aucun trigger ajouté, compte inchangé), w4, lot-l-sicherheit et s2 → 128/128 fichiers, 2027 tests, plus 1 expected fail qui existait déjà.
- git merge-tree contre origin/m2/train33-candidat-2-1111 @9d7e298380 : PROPRE ; contre la prod : propre.
- Joué sur candidat-2 + cette branche : audit-1111 10/10, m02, w4-reihenfolge et versions-eindeutig verts.
⚠ CONSTAT HORS DE MA BRANCHE : sur candidat-2 SEUL (@9d7e298380), hygiene-base/c-eventlog ⑤ est ROUGE : n=77 alors que le banc attend 76. Un trigger de plus que le banc ne nomme pas. Ma fusion n'y change rien. À régler dans le candidat.
429300 (train 34) passe par-dessus 429305 sans modification : ① saute sur la marque. Je mettrai 429305 sur m2/zero-material-ma-1111, avec le banc de chaîne 429305 → 429300 → 429310 ×2, avant le 34.

