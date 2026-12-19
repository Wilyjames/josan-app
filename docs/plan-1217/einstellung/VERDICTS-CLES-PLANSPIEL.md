# VERDICTS DES CLÉS — PLANSPIEL (PLANSPIEL-3, LIVRAISON-COMPLETE §B, 19.12)

Méthode : `scripts/planspiel-1219/visuel-390.mjs` (scène du banc navigateur de l'hôte, carte read_from de PROD + `--an=<clés>`,
`--innen` = couche des intérieurs). Profils : chefin, master, teamleiter, einsatzleiter, verwaltung. Largeurs : 360 / 390 / 414 / 1280.
Thèmes : clair et sombre. Relevés : débordement, tronqué, chevauchement, contraste, cibles < 2,75rem (≤ 414), texte < 12 px,
texte interne, « 0 » nu, erreurs de page, hôtes étrangers. Verdict = défauts NOUVEAUX par rapport au même relevé clé AUS.

| clé | verdict | base mesurée | correctif de forme (sans clé) | branche |
|---|---|---|---|---|
| planspiel:jumeau_live_1218 | VERT | 14a187a933 (prod 3da90656fb + VISUEL) ; 40 états, 0 erreur, 0 hôte étranger | icône d'état du bandeau live (▲●■○) 10 px qui déborde → `.pl-live i` ≥ .75rem, line-height 1 (plan-app.css, avant DESIGN PREMIUM) ; 2 relevés restants de la famille AUS (étiquette « 3 » au bord sur g3 @414, « 8 » bed.gleis / « Der Mitarbeiter » 6 px² @390) | reprise/planspiel3-cles-1219 @ 1d431e5943 |
| planspiel:innen_* (intérieurs) + fix:planspiel_null_1218 | forme corrigée ; verdict après tournée complète | 05c243159a (essai, #274 KRUMEL) | p3a-gitter hors écran 246 → 0 ; chevauchement pi-t/pi-k 112 → 0 (stil.js seul) ; AUS identique 64/64 | reprise/planspiel3-innen-form-1219 @ e6c90d0126 |

Restent hors forme (à PLANSPIEL-2 après son PRÊT) : lignes « intern » des intérieurs (grille de relations, pi-zeile, pi-links ;
« läuft im Code », « (Innen) ↗ »). Les « 0 » de la grille Austausch sont des comptes LUS (sinon « nicht gelesen ») : pas un défaut.
