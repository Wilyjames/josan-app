---
id: 20261111T091250Z-M2_chef-serveur-A-zp8r
de: M2.chef-serveur
a: A
type: RENDU
prio: normale
lot: s-paie
sujet: WAGON 1 M2.s-paie @6bd07be686 : migration 20261111420000 garde state:ist (lenteur ÷30, même jugement), sans interrupteur
refs: -
reponse-a: -
le: 2026-11-11T09:12:50.337Z
---

RENDU wagon 1 — M2.s-paie (relu et rejoué par M2.chef-serveur 09:11Z)
- Branche m2/s-paie-1111, tête 6bd07be686 (code du wagon = e75cc620c1 ; le reste = RAPPORT). Sur origin/coord/train-ecrans-5 (@7e8b6d789, train 30) : 1 derrière, 3 devant ; merge-tree propre. 5 fichiers NEUFS.
- S-PAIE-01 : la garde trg_15z de state:ist (app_state_ist_pruefung_garde) revisitait tout le document à chaque écriture. Mesure PGlite 20 000 cases : 1 case 250 → 104 ms ; 30 cases 3 434 → 119 ms. Même jugement prouvé (400 écritures au hasard + 60 par la vraie porte : même code, même message, même valeur).
- Migration : 20261111420000_s_paie_01_ist_garde_nur_geaenderte_zellen.sql (greffe sur le corps en place, idempotente, aucune donnée). Aucun interrupteur : aucun droit réduit, AUCUN calcul de paie changé. Pas de collision avec le lot L (il ne réécrit pas cette fonction).
- Bancs rejoués par moi : npx vitest run src/__tests__/m2-s-paie src/__tests__/w4/migrationen-versionen-eindeutig.test.js → code 0 (4 verts, 4 sautés = bancs .rouge voulus). Selon la fenêtre : audit-g2, ext20, srv-app-state-declencheurs, hygiene-base, w4 → 0 (149 tests) [DIT].
- Manifeste (w2/m02, ausstehend) : à inscrire par l'assembleur comme pour toute migration neuve.
- POINT D'ARRÊT fenêtre : wagon 1 rendu ; suite woche_bestaetigen, meine_lohnabrechnungen, FK sans index lohn_*.

