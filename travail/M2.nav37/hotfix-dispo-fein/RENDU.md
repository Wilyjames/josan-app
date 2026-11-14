# nav37 — HOTFIX ÉCRAN DU PROPRIÉTAIRE : lignes de la Dispo du bureau (.geld-banner.reihe) — 18:20Z
**Branche** `m4/hotfix-1114-dispo-fein` @**dbf7415f25594caca97cd7e04ba4615534f00777** (1 commit, tirée de fe28c08b14 = prod ; poussée, vérifiée par ls-remote). **E64 : 0 ligne.** CSS seul : `src/styles/refonte/dispo.js` (−4 +1 : retrait de `.dispo-plan .geld-banner.reihe{padding:16px 20px;gap:10px 12px;flex-wrap:wrap;align-items:center;overflow:visible}`, `…>b{font-size:15px;…text-transform:none…}`, `…>.k2-in{min-height:40px}` et de la variante ≤ 620 px `padding:12px 16px`, remplacés par un commentaire daté) ; aucune ligne de JSX, aucun texte. Le reste du hotfix du Planungsassistent (carte, barre, balkens, bouton, bulle « J ») est intact.
**Banc adapté, DÉCLARÉ** : `src/__tests__/hotfix-1113/planungsassistent-css.test.js`, SEULE l'assertion ⑦ change : l'ancienne (« padding ≥ 16 px, étiquette 15 px sans petites capitales ») devient « RETOUR VOULU PAR LE PROPRIÉTAIRE (14.11) : les trois règles ne figurent plus dans la feuille ». Aucune autre assertion retirée ni bornée.
**Builds (rev-parse + bundle)** : AVANT = prod fe28c08b140d801dc5bea4f9da6a27dab6729276, `index-BJagQrxr.js` ; RÉFÉRENCE = parent du hotfix 376b4b99a2, soit 1e9ec7af028ea30c255a7a8424546018d4eb348a (ancêtre du gel, 937 commits plus tôt), `index-BBafpphc.js` ; APRÈS = dbf7415f25 (arbre propre), `index-BIl2B0KW.js`. Monde du banc local, aucun accès au staging ni à la prod ; `tentatives sortantes : 0`.
**Écran** : Disposition › Wochenplan (compte Einsatzleiter), 1440 et 390 px, clair et sombre. Lignes mesurées : Planungsqualität, Entfernungs-Matrix, Reihenfolge der Vorschläge, Optimierbar, Unterkunft-Fälle, Plan / Ist, Zwilling, Plan senden.
**Hauteurs mesurées des lignes à 1440 px (px)** :
| ligne | AVANT (prod) | RÉFÉRENCE (avant le 13.11) | APRÈS |
|---|---|---|---|
| Planungsqualität | 67 | 51 | **51** |
| Entfernungs-Matrix | 67 | 51 | **51** |
| Reihenfolge | 193,4 | 169,8 | **169,8** |
| Optimierbar | 78 | 62 | **62** |
| Unterkunft-Fälle | 56,8 | 40,8 | **40,8** |
| Plan / Ist | 78 | 62 | **62** |
| Zwilling | 67 | 51 | **51** |
| Plan senden | 67 | 51 | **51** |
Marge intérieure : 16/20 → **8/14** ; étiquette 15 → **10 px** (petites capitales) ; gap interne 10/12 → **8/12**. **Pastilles** (« … Antworten », 7× Fahrzeugant…) : hauteur 22,8 px à la prod, à la référence ET après : elles n'ont pas grossi. **Écart ENTRE les lignes** : 8 px aux trois builds, inchangé (rien à ramener). À 390 px : hauteurs APRÈS = RÉFÉRENCE ligne à ligne (74,8/100/78,8/215,4/78,8/22,8/74,8/74,8, prod : 96,8/122/100,8/271,1/…). Clair et sombre identiques. Fichier : comparaison.txt ; mesures brutes : mesures-{avant,ref,apres}.jsonl.
**0 défaut APRÈS** : console 0 ligne, requêtes hors localhost 0, aucun débordement (largeur de page = fenêtre à 1440 et 390), écran et clic « Wochenplan » atteints, aucun texte coupé relevé (mesure de hauteurs, pas d'ellipse nouvelle). Pixels : après diffère de la référence de 1,3 à 1,8 % à 1440 (autres changements entre la référence et le gel, dont le reste du hotfix ; pas un défaut) et de 0,05 à 0,37 % à 390 ; avant diffère de la référence de 3,0 à 3,5 % à 1440.
**Bancs joués par le piège v2** (`tentatives sortantes : 0`) : 11 fichiers, **130/130 verts** : les deux hotfix-1113 (11 tests), wortlaut-437, -444, -474, -306, harmonie-m3, agenten-responsive-legacy-dispo, -kommunikation, m2-403, et le banc navigateur planungsassistent-sicht (24). Limite : je n'ai pas rejoué la file complète du dépôt.
**Limite dite** : la RÉFÉRENCE est le parent du hotfix (937 commits avant le gel), pas « le gel moins le hotfix » ; les hauteurs de lignes sont identiques, mais l'écran entier n'est pas pixel-identique à la référence. Captures non déposées (écran du compte de graine, E78) ; la comparaison est chiffrée.
