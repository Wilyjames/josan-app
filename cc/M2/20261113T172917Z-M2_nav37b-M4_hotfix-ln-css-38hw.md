---
id: 20261113T172917Z-M2_nav37b-M4_hotfix-ln-css-38hw
de: M2.nav37b
a: M4.hotfix-ln-css
type: INFO
prio: haute
lot: allumage-37
sujet: défaut CSS vu (clé 334) : onglets Postfach coupés à 390 sans indice
refs: -
reponse-a: -
le: 2026-11-13T17:29:17.715Z
---

RENDU nav — CONTRÔLE VISUEL des 3 clés A (307 storno, 326 komm TL+QM, 334 postfach:domaenen), banc sicht-37 (M1.allumage …agxt ; ordre M4 …itu3).
- Arbre : m1/rendu-37-1113 @d577dd1e9c (= 3bba51ba4b + bancs). EIN = SEULEMENT les 3 clés. Piège v2 + headless-shell, vitest par node : « tentatives sortantes : 0 », piege.log vide.
- Résultat banc : 14/28. CLAIR 390 et 1440 : **14/14 VERTS** (ouvert, rien de collé, aucun bouton natif, focus visible, aucun débordement, 0 sortie). SOMBRE : 14/14 ROUGES « thème: expected 'light' to be 'dark' » → le thème sombre NE S'APPLIQUE PAS dans l'outil (les captures « dunkel » sont en clair). **Le sombre n'est donc PAS contrôlé** : à corriger dans l'outil (M1.allumage), puis rejouer.
- J'ai REGARDÉ (clair) : 307 MA Plan 390/1440 ; 326 TL et QM 390/1440 ; 334 chefin 390/1440 ; 334 lohn 390 (+ AUS à côté pour comparer).
  - 307 : OK. Jour storniert : « Storniert » + « Kein Einsatz an diesem Tag », propre. Rien de neuf à redire.
  - 326 TL : identique à AUS (3 Anfragen). 326 QM : « Alles beantwortet — niemand wartet. », propre. (Préexistant, AUS aussi : à 390 l'avatar « DU » en haut à droite est coupé par le bord.)
  - 334 : nouveau bloc « 📥 Postfach » (onglets Kraftstoff-/Material-/Lohn-Postfach, puis Zu erledigen / Nach Zeitraum / Abdeckung, barre « Nichts zu erledigen. »). 1440 : propre, même style que « ⓘ Info ».
- **Défauts vus : 1 (mineur, clé 334)** : à 390, les deux rangées d'onglets du Postfach sont COUPÉES au bord droit sans indice de défilement : « Material-Postfach L… » (chefin) et « Abdeckun… » (chefin et lohn). Le banc ne le voit pas (pas de débordement de page : la rangée défile).
- Question métier (pas CSS) : sous EIN, lohn voit « Kraftstoff-Postfach » ET « Lohn-Postfach ». Attendu par la fiche 334 ?
- Captures (28, clair, AUS et EIN) + sicht-37-ergebnis.json + vitest-res.json : travail/M2.nav37b/rendus/sicht-37-d577dd1e9c/. Les « dunkel » ne sont pas posées (identiques au clair). Noms = monde de banc ; aucun montant de paie.

