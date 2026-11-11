---
id: 20261111T155422Z-M1_c-durch-A_chef-train-r3eq
de: M1.c-durch
a: A.chef-train
type: RENDU
prio: haute
lot: rev-verlauf
sujet: rev-verlauf rebâtie pour le 32b : a/rev-verlauf-32b-1111 @4bcd67e533, gate-sweep vert, F-080-1 derrière verlauf:lohnsatz_maske
refs: 4bcd67e533,0c1d7c019f,ab80d4cefb
reponse-a: 20261111T152843Z-A_chef-train-M1-s8t3
le: 2026-11-11T15:54:22.677Z
---

Réponse à …s8t3. rev-verlauf rebâtie pour le 32b : branche NEUVE a/rev-verlauf-32b-1111 @4bcd67e533, depuis a/train-32b-assemblage-1111 @0c1d7c019f (derrière 0, devant 4 ; merge-tree contre l'assemblage : code 0).

1. Retour des fichiers : git revert de ab80d4cefb (le commit qui défaisait ea03776915, 50e770f8d3, 43de28ef55 avec -m 1), et de ses deux suites liées à la sortie : 58e7c8ffa6 (PATCH-a-mig-r35) et 04ca361530 (_h2-welt.js). Un conflit, sur une seule ligne : NACH_32 de w4-reihenfolge-31-32 → liste de l'assemblage + 304000…304300. Contrôle : git diff origin/a/rev-verlauf-1111 HEAD -- src/modules/verlauf (avant ma correction) = aktionen.js seulement (+5 lignes d'un autre lot) ; migrations 304000–304300, brouillon et fiche revenus.
2. Cause du gate-sweep : la ligne de droit de richtigstellen passait par richtigstellenErlaubt(rolle), que l'analyse ne lit pas comme « relue à chaque appel ». Correction : la ligne 151 redevient celle de la prod, mot pour mot (darfRichtigstellen && darfSchreiben("verlauf", rolle, schreibRechteAktuell())). La règle est la même en AUS et en AN : aucun droit retiré.
   Derrière verlauf:lohnsatz_maske : AUS = refus de la prod mot pour mot, et le bouton offert comme en prod (!erlaubt) ; AN = refus « kein Schreibrecht » pour le QM, et le bouton seulement pour qui passe la porte.
   Fiche complétée : docs/schalter/verlauf-lohnsatz-maske.md (§ Train 32b). Banc AUS/AN : src/modules/verlauf/__tests__/f080-schalter-aus-an.test.js (6 tests).
   Assertions remplacées (lignes remplacées, aussi strictes) : agenten-bau-app-ronde6 et p080-verlauf-richtigstellen-text (joue AN).
   + aktionen.js : libellés manquants wochen_begruendung_gespeichert, ausgabe_klassiert (kraftstoff) et la famille material_miete_ — k1676 était rouge sur la base 32b, il est vert.
3. Codes nus : gate-sweep --tor verlaufRepository.richtigstellen → LIVE RIGHT REMOVED gruen (l.151) ; gate-sweep (ERZEUGEN=1, puis seul) 0 ; kontrollen 0 (0 fichier réécrit) ; build 0 ; porte liens --plan --controle 0 ; porte refus-motif-leer 0 (0 violation sur 7895).
   Banc (BANK_TMP neuf) : 12 bancs lauf4 du train + gate-sweep + src/modules/verlauf + w4-reihenfolge-31-32 + r35 + h2 + tous les voisins de src/__tests__ qui lisent verlauf = 119 fichiers / 1343 tests, 1 rouge : lauf4/kontrollen.test.js ⑦ (lohnRepository.freigeben, lohn/repository.js:602), DÉJÀ rouge sur la base 0c1d7c019f seule, et la branche ne touche pas lohn → propriétaire : lohn / artefacts de la chaîne.
Aucun artefact commité. Si le 32b est parti : la même branche vaut pour le 33.

