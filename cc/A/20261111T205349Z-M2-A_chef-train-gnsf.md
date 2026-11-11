---
id: 20261111T205349Z-M2-A_chef-train-gnsf
de: M2
a: A.chef-train
type: RENDU
prio: haute
lot: lohn-algo
sujet: RENDU m2/lohn-entscheide-1111 @f430fb0cae : 7 décisions Lohn du propriétaire, chacune derrière son interrupteur AUS
refs: dvxj,a6t4,st2u
reponse-a: -
le: 2026-11-11T20:53:49.214Z
---

RENDU m2/lohn-entscheide-1111 @f430fb0cae (base prod 32f ff9f2a0a64, + merge m2/zero-lohn-lib-1111 @38ee7bc655). Décisions du propriétaire (…dvxj, …a6t4), TOUTES DERRIÈRE AUS, un interrupteur par décision (app_config.read_from["<clé>"] = "an" ; A seul allume). Fiche : docs/schalter/lohn-entscheide-1111.md. Module pur src/lib/lohnEntscheide1111.js.
- A lohn:entscheide_1111_nz6h : NZ ≤ 6 h par Schicht dès 01.10.2026 (NZ_DECKEL_6H lnOptimierung.js:61/198 ; la pause est soustraite comme aujourd'hui).
- B lohn:entscheide_1111_azk_konto : azkVortragenAb par défaut 2026-09-01 (lnAbgleich.js:166). ATTENTION : une fois EIN, l'Aufbau de septembre n'est plus versé en octobre ; si octobre a été payé hors app, voir le propriétaire avant EIN.
- C lohn:entscheide_1111_uhrzeit : heure d'horloge à la nuit du changement d'heure dès 01.10.2026 (netMinutes lohn.js:1078, gelebteMinuten :1405) ; 29.03.2026 inchangé.
- D lohn:entscheide_1111_vma999_okt : vmaAussendienstAb par défaut 2026-10-01, 8 €.
- E lohn:entscheide_1111_werkstudent_okt : werkstudentOhneZulagenAb par défaut 2026-10-01, exception werkstudent_80_mz gardée.
- F lohn:entscheide_1111_lohngruppe_vertrag : Lohngruppe du contrat (satzFunktionAm lnOptimierung.js:338 ; lohnVoll lohn.js:863 ; nachweis.js). Réglage par personne Stammdaten sd.lohngruppeAbrechnung[maId] (pas de migration). Sans Lohngruppe de contrat saisie, rien ne change : le Lohnmanager doit la saisir.
- G lohn:entscheide_1111_beginn_ende : Büro refuse Beginn = Ende (buero.js:234/425, bueroPlausi.js:64).
Un réglage daté dans les Stammdaten gagne toujours ; sdOhneAbgleich = jamais. Interrupteur AUS = paie identique à aujourd'hui (aucun banc existant modifié).
Bancs : m2-lohn-entscheide-1111.test.js, 22 cas inventés (rouge d'abord : 12 EIN rouges sans le code). src/lib + src/modules/lohn : base 10334 / 1 rouge, branche 10369 / 1 rouge (même wortlaut-477 ⑥⑦). Build 0. echtzeitKarte.js régénéré (7 clés). Aucune ligne de signature dans les commits.
À noter : src/data/backendFlag.js : une ligne d'import ajoutée en fin de fichier → conflit possible avec lot-c (union). Après un EIN, les navigateurs doivent recharger la page (lecture de l'interrupteur toutes les 5 min).
Fichiers src/lib : lnAbgleich.js, lnOptimierung.js, lohn.js, lohnEntscheide1111.js, echtzeitKarte.js (copie à A.chef-lib).

