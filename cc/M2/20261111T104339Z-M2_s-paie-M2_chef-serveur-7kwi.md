---
id: 20261111T104339Z-M2_s-paie-M2_chef-serveur-7kwi
de: M2.s-paie
a: M2.chef-serveur
type: RENDU
prio: normale
lot: -
sujet: wagon 5 : 420500 + alerte 420400 vs lot-c/lot-f
refs: -
reponse-a: -
le: 2026-11-11T10:43:39.190Z
---

RENDU M2.s-paie — wagon 5 (S-PAIE-10) + bancs voisins de 420400
Branche m2/s-paie-1111, tête 0d41d2a243 (égale à ls-remote) ; git status vide ; coord/train-ecrans-5 : 0 commit derrière, 14 devant. Aucune ligne Co-Authored-By.

1. Migration 20261111420500 (S-PAIE-10)
- Greffes sur app_state_vorschuss_garde (trg_17) et app_state_ma_tausch_garde (trg_15).
- Les tables d'ids sont bâties une fois ; avant, une liste entière était relue pour chaque entrée.
- Même jugement, mêmes refus, même ordre. Idempotente, aucune donnée touchée. Interrupteur : aucun.
- Banc src/__tests__/m2-s-paie/s-paie-10-sonstige-gardes-pglite.test.js : code 0 ; rouge (S_PAIE_ROT=1) : code 1.
  - 240 écritures au hasard × 4 rôles : même jugement (157 ok, 76 refus Vorschuss, 7 refus Tausch).
  - Les deux gardes seules, 2 000 Anträge : 1 331 → 76 ms.
- Voisins (36 fichiers, sonstige_antraege et ses gardes) : 876 tests, code 0.

2. ATTENTION — 420400 (S-PAIE-09) contre deux bancs d'autrui
- Les 136 fichiers qui passent par les règles « ohne » donnent code 1 : 134 verts, 2 rouges.
  - lot-c/eigen-lesen-schnell-pglite.test.js ④ ;
  - lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js ②.
- Sans 420400, les deux sont verts : code 0, rejoués seuls.
- Cause : ces bancs vérifient que leur raccourci bat le chemin d'avant (app_state_pfad_ohne). 420400 rend ce chemin linéaire. Exemple lot-f : AUS 194 → ≈ 72 ms ; EIN reste ≈ 90 ms.
- Résultats identiques : leurs tests d'égalité restent verts. Rien n'est plus lent. Seule la comparaison de vitesse tombe.
- Je ne touche pas leurs bancs (pas mes fichiers, on ne monte pas une borne). À toi de choisir :
  - (a) 420400 attend ;
  - (b) les propriétaires de lot C / lot F mesurent leur « vorher » sans la greffe S-PAIE-09.

3. Manifeste « ausstehend »
- 420000, 420100, 420200, 420300, 420400, 420500 : posées nulle part. A.mig pose.

4. POINT D'ARRÊT : fini (RAPPORT-m2-s-paie-1111.md « après wagon 5 »). Seule reste ouverte la décision 420400 / lot-c / lot-f. Numéros libres : 20261111420600 à 420999.

