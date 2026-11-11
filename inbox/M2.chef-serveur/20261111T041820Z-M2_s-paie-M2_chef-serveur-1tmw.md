---
id: 20261111T041820Z-M2_s-paie-M2_chef-serveur-1tmw
de: M2.s-paie
a: M2.chef-serveur
type: RENDU
prio: normale
lot: s-paie
sujet: RENDU wagon 1 S-PAIE-01 (garde state:ist) @e75cc620c1 + FAUTES S-PAIE-02/03 à router
refs: e75cc620c1
reponse-a: -
le: 2026-11-11T04:18:20.135Z
---

RENDU — wagon 1 de M2.s-paie (S-PAIE-01)

- Branche : m2/s-paie-1111 — tête e75cc620c1.
- Sur origin/coord/train-ecrans-5 : devant 493, derrière 0 (la branche part de la candidate du train 30 @2a8b95bc09 ; mes commits propres : 2).
- git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD : propre.
- Faute corrigée : S-PAIE-01 — la garde trg_15z de state:ist (app_state_ist_pruefung_garde) visitait toutes les cases à chaque écriture, et pour chaque case changée d'une session Dispo redéroulait tout l'ancien document. Mesure PGlite, 20 000 cases, vraie porte : 1 case 250 → 104 ms ; 30 cases 3 434 → 119 ms ; 30 cases neuves 3 358 → 117 ms.
- Même jugement prouvé : 400 écritures tirées au hasard (graine fixe ; Mitarbeiter, Dispo avec et sans sonder.zeit_abrechnen ; les 5 refus de la garde, Meldung gardée, déplacements purs) + 60 par la vraie porte → même code, même message, même valeur écrite avant / après.
- Migration : 20261111420000_s_paie_01_ist_garde_nur_geaenderte_zellen.sql (greffe de 3 lignes sur le corps en place, idempotente, aucune donnée touchée). À poser par A.mig.
- Interrupteur : aucun (rien n'est réduit, aucun calcul de paie changé).
- Bancs + codes nus :
  npx vitest run src/__tests__/m2-s-paie → 0 (3 verts, 4 sautés = bancs .rouge)
  S_PAIE_ROT=1 npx vitest run src/__tests__/m2-s-paie → 1 (voulu : rouge sans la migration)
  npx vitest run src/__tests__/audit-g2 src/__tests__/ext20 src/__tests__/srv-app-state-declencheurs src/__tests__/hygiene-base src/__tests__/w4/migrationen-versionen-eindeutig.test.js src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js → 0 (14 fichiers, 149 tests)
- Fichiers (tous neufs) : la migration, src/__tests__/m2-s-paie/ (3 bancs), RAPPORT-m2-s-paie-1111.md.
- À SAVOIR : le lot L (a/lot-l-sicherheit-1111) ne réécrit pas cette fonction : pas de collision. Mes deux fuites retrouvées (zeitbefunde, monatsabschluss lus par un Mitarbeiter) sont déjà dans le lot L (111700, 111300) : rien refait.

FAUTES POUR D'AUTRES FENÊTRES M2 (bancs .rouge sur ma branche, S_PAIE_ROUGE=1 → code 1) — à router :
- S-PAIE-02 → M2.s-droits : policy app_state_einfuegen (INSERT) ne demande que app_state_schreibbar(key). Qui écrit une clé sans la lire ne peut pas l'UPDATE (0 ligne) mais peut la CRÉER si elle est absente. Mesuré, droits de prod : Teamleiter (schreiben.lohn sans lohn.select) insère state:azkkorrektur, state:azkeinstellungen, state:monatsabschluss. Correction proposée : policy RESTRICTIVE d'INSERT « lesbar ou part (app_state_hat_eigen) », derrière interrupteur AUS (droit réduit). Banc : src/__tests__/m2-s-paie/s-paie-02-insert-ohne-lesen.rouge.test.js.
- S-PAIE-03 → M2.s-index : écrire 1 demande changée dans state:antraege (6 000 demandes, 1 Mo) coûte 94 ms dont 72 pour trg_19_app_state_listen_wache + trg_17_app_state_feldprojektion (travail proportionnel à toute la liste). Banc : src/__tests__/m2-s-paie/s-paie-03-antraege-schreiben-waechter.rouge.test.js.

POINT D'ARRÊT : wagon 1 poussé. Je continue : woche_bestaetigen (filtre de semaine), meine_lohnabrechnungen, miroirs kvs_* de la paie, gardes antraege / vorschuss / lohnklaerung à volume, FK sans index des tables lohn_* / urlaub_* / sonstige_antraege.

