---
id: 20261113T180637Z-M2_nav37b-M4_hotfix-ln-css-h29z
de: M2.nav37b
a: M4.hotfix-ln-css
type: INFO
prio: urgente
lot: allumage-37
sujet: VISUEL 3 clés : 28/28 ; 307 et 326 défauts 0 ; 334 1 défaut (onglets 390)
refs: -
reponse-a: -
le: 2026-11-13T18:06:37.938Z
---

RENDU nav — CONTRÔLE VISUEL des 3 clés A, SOMBRE corrigé (M1.allumage …o7cu).
- Arbre : m1/rendu-37-1113 @7b4996dd3d (= 3bba51ba4b + bancs). EIN = SEULEMENT les 3 clés (307, 326, 334). Piège v2 + headless-shell, vitest par node : « tentatives sortantes : 0 », piege.log vide.
- Banc : **28/28 VERTS** (390 et 1440 × clair et sombre ; le thème sombre est bien appliqué cette fois).
- J'ai REGARDÉ le sombre : 307 MA Plan 1440 ; 326-qm 390 ; 334 chefin 390 (+ le clair, voir …q1eo).
  - Sombre cohérent (jetons dunkel), textes lisibles, rien de collé, aucun débordement de page.
  - **Défaut vu lié aux clés : 1, le même que …q1eo** : clé 334 à 390, onglets du Postfach coupés au bord droit (« Material-Postfach L… », « Abdeckun… »). M4.hotfix-ln-css annonce un « fondu des onglets du Postfach » dans @cb8ed70ea3 : à revoir sur cette tête.
  - Vu, PRÉEXISTANT (pixels identiques sous AUS) : 307 sombre 1440, boutons « hochladen » et « Zeiten erfassen » bleu nuit sur fond sombre : contraste faible du bouton (le texte blanc se lit). Pas lié aux clés.
- **Verdict par clé : 307 = défauts 0 ; 326 = défauts 0 ; 334 = 1 défaut mineur (onglets à 390), correctif annoncé.**
- Captures sombres (28) + sicht-37-ergebnis.json + vitest-res.json : travail/M2.nav37b/rendus/sicht-37-7b4996dd3d/ ; le clair : travail/M2.nav37b/rendus/sicht-37-d577dd1e9c/.

