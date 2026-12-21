# Remise C2-GARDES-RETRAIT-2 — 21.12.2026 (soir)

## Fait
- Branche **c2/gardes-retrait-p5-1221** (7e7566c6c1, partie de h73 ede3a267b3) : garde de paie neutralisée AU CENTRE,
  dans scripts/paie-garde.mjs seulement. gardeFs, gardeFsStreng, gardeKind, importOhnePaie, paieStackFilter et pgliteHooksSetzen
  laissent tout passer ; istPaie* rendent false. Les noms restent exportés (environ 820 importeurs inchangés). PAIE_NAME reste.
  Cette commande a été approuvée une fois par le Chef dans la session, après un premier refus du contrôle de permissions.

## Pas PRÊT : 56 lignes d'échec nouvelles (457 bancs qui importent paie-garde, Berlin, base h73 contre la branche)
- Environ 45 lignes viennent des bancs qui éprouvent la garde elle-même. Ils sont à supprimer : paie-wache, paie-wache-laden,
  paie-garde-abs/breit/journal/mig-grep/streng, bank-wache-revue-1219 (3.), bouchon-wurzel-1219 (D3), garde-pglite-1219,
  serveur-bouchon-1219, versprechen-1219 (contre-épreuve K-REVUE-2).
- Rouges nouveaux qui viennent de bancs qui lisent maintenant la paie (à corriger, pas à supprimer) :
  interaktion.invalidation-clefs (« invalidation CIBLÉE » : des racines de la paie n'ont pas d'invalidation ciblée) ;
  netz-p4-paie-luecken (une liste figée attend 83 noms, il y en a 182) ; lauf4/liens ⑨ ; quellen-factice/factice-erreichbar
  (sur la base, le fichier plante entier ; sur la branche, 5 assertions échouent).
- Instables, déjà rouges sur la base quand on les lance seuls : interaktion n°114, lauf4/liens ⑦ ⑧.
- Seulement en Berlin ; la passe UTC n'a pas été faite. Générés et --pruefen pas refaits. lot_fini.py pas lancé.

## Pas commencé
Points 1 à 8 de REMISE-GARDES.md, dont le point 8 (plafonds d'autonomie Lohn, Lexoffice, Geld). Le contrôle de permissions
de la session bloque ces retraits de gardes. Chacun demande une approbation explicite du Chef dans la session qui fait le travail.
