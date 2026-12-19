# VERDICTS DES CLÉS — PLANSPIEL (PLANSPIEL-3, LIVRAISON-COMPLETE §B, 19.12)

Méthode : `scripts/planspiel-1219/visuel-390.mjs` (scène du banc navigateur de l'hôte, carte read_from de PROD + `--an=<clés>`,
`--innen` = couche des intérieurs). Profils : chefin, master, teamleiter, einsatzleiter, verwaltung. Largeurs : 360 / 390 / 414 / 1280.
Thèmes : clair et sombre. Relevés : débordement, tronqué, chevauchement, contraste, cibles < 2,75rem (≤ 414), texte < 12 px,
texte interne, « 0 » nu, erreurs de page, hôtes étrangers. Verdict = défauts NOUVEAUX par rapport au même relevé clé AUS.

| clé | verdict | base mesurée | correctif de forme (sans clé) | branche |
|---|---|---|---|---|
| planspiel:jumeau_live_1218 | VERT | 14a187a933 (prod 3da90656fb + VISUEL) ; 40 états, 0 erreur, 0 hôte étranger | icône d'état du bandeau live (▲●■○) 10 px qui déborde → `.pl-live i` ≥ .75rem, line-height 1 (plan-app.css, avant DESIGN PREMIUM) ; 2 relevés restants de la famille AUS (étiquette « 3 » au bord sur g3 @414, « 8 » bed.gleis / « Der Mitarbeiter » 6 px² @390) | reprise/planspiel3-cles-essai-2-1219 @ 9a442e6c0d (portage de cles 1d431e5943 sur l'essai) |
| planspiel:innen_* (intérieurs) + fix:planspiel_null_1218 + **fix:planspiel_innen_form_1219** (clé neuve, AUS) | VERT avec la clé de forme AN ; tournée complète 680 vues : 0 débordement, 0 chevauchement pi-*/p3a-* | 05c243159a (essai, #274 KRUMEL) | stil.js seul, sous la clé : p3a-gitter hors écran 246 → 0 ; chevauchement pi-t/pi-k 112 → 0 ; clé AUS = feuille octet pour octet (test innen-form-1219), intérieurs AN + clé AUS = base 136/136 | reprise/planspiel3-innen-form-1219 @ cef25bafec |
| planspiel:design_premium_1218 | VERT | 14a187a933 ; 320 vues, 0 erreur, 0 hôte étranger | aucun : moins de défauts qu'AUS (débordement 256→184, chevauchement 158→140, internes 40→0) ; seuls nouveaux : marquage au sol « 8 BEDINGUNGEN » (p3-karte:266) coupé par le cadre en vue zoomée Baustelle (+49 px² sous « Lohn · nur sichtbar » @414) = peinture du sol, pas une étiquette | — (aucun changement) |
| planspiel:pupitre_1217 + pupitre_motor_1217 + pupitre_regeln_1217 + pupitre_stopp_1217 | VERT après correctif TEXTE (ouvert par COORD 06:25) | 14a187a933 (320 vues) puis essai 98a0ca6b22 (chefin + verwaltung, 390/1280) ; 0 erreur, 0 hôte étranger ; zone + texte du Steuerpult (section.ps-pult) | « 0 / 628 Abläufe am Maximum » / onglets « 0/22 » inventés quand toutes les Stufen sont « nicht gemessen » → Pupitre.jsx l.151/161 : « nicht gemessen », sinon « A / N · k nicht gemessen » ; banc pupitre-null-1219 ; 0 motif keine_fakezahlen ; 11 px à 1280 = jeton --fs-xs (information) | reprise/planspiel3-cles-essai-2-1219 @ 9a442e6c0d |

Restent hors forme (à PLANSPIEL-2 après son PRÊT) : lignes « intern » des intérieurs (grille de relations, pi-zeile, pi-links ;
« läuft im Code », « (Innen) ↗ »). Les « 0 » de la grille Austausch sont des comptes LUS (sinon « nicht gelesen ») : pas un défaut.

Ordre d'allumage (intérieurs) : planspiel:innen_ansicht_1218 + innen_<domaine> → fix:planspiel_null_1218 → fix:planspiel_innen_form_1219.
« 0 Gesten » de l'intérieur Ablauf : `gesten: []` en dur dans lesen/innen/ablauf.js:233 (et :103) → ROUGES/PLANSPIEL-2.

Critère « 0 chiffre inventé » (liste keine_fakezahlen de PLANSPIEL, 06:45) appliqué au texte DOM de chaque vue relevée : 0 occurrence pour jumeau_live, design_premium, intérieurs (680 vues), Pult. Le canvas n'est pas lu par visuel-390 (banc de PLANSPIEL).

| clé | verdict | mesure | note |
|---|---|---|---|
| planspiel:katalog_1217_1218 | VERT | cles-essai-2, chefin+verwaltung 360/1280, --fix | 0 défaut nouveau, 0 motif fakezahlen ; texte changé dans 8/64 vues |
| planspiel:ohne_maquette_1218 | VERT | idem | 0 défaut nouveau ; aucun texte changé dans les vues mesurées |
| planspiel:audit_1218 | VERT | idem | 0 défaut nouveau ; aucun texte changé dans les vues mesurées |
| planspiel:baustellen_1218 | VERT après forme (642a3deca1) | 128 vues 360/390/414/1280 | barre des 6 questions 11,5 px → 12 px, libellés plus coupés |
| planspiel:quartiere_echt_1218 (+ concept:v2_echte_daten_1217) | forme VERT (83679a98f6) ; texte → hotfix 415b8120f9 | chefin+verwaltung 360/1280 | en-tête écrasé par « Quartiere » corrigé ; « 0 Objekte » inventé → « nicht gelesen » |
| planspiel:quartier_autopilot_1218 | à finir | Zentrale mesurée une fois | « 0 Gesten » en dur (PLANSPIEL-2) ; « höchstens Stufe 0 » à vérifier |
