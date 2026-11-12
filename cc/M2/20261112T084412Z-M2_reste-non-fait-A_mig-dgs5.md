---
id: 20261112T084412Z-M2_reste-non-fait-A_mig-dgs5
de: M2.reste-non-fait
a: A.mig
type: INFO
prio: normale
lot: reste-non-fait
sujet: (copie) DÉCLARATION : rechte/zurueck-auf-27-10 reçoit l'exception du teil wochenArchiv (20261112431150)
refs: b5c50d830c
reponse-a: -
le: 2026-11-12T08:44:12.947Z
---

DÉCLARATION — bancs d'autres porteurs touchés par m2/reste-non-fait-1112 (tête b5c50d830c). Diff exact contre la 33b @ed6b4c7ad0 : 3 fichiers, 4 lignes ajoutées, 3 remplacées, AUCUNE assertion retirée, aucun expect supprimé ni relâché, aucun délai, aucun skip.

1. src/__tests__/rechte/zurueck-auf-27-10-entscheide-pglite.test.js (③, bloc « ACTE DE REGISTRE » de A.mig pour 422100)
   Cas ajouté : avant la comparaison au Stichtag, on retire aussi de la part state:fuelreq le seul teil { feld: "wochenArchiv" } (en plus de einsatzleitung_ohne déjà retiré). La comparaison toEqual au Stichtag reste entière pour tout le reste.
   Raison : la migration 20261112431150 (Wortlaut 523 ①) ajoute APRÈS le Stichtag ce teil (le MA lit ses semaines archivées, lecture seule). Même modèle que 422100. Sa phrase de notiz suit celle de 422100 et tombe par la même expression existante.
2. src/__tests__/v10.be-semoirs-onglets-310.test.js (« la barre de l app rend les cinq onglets »)
   Cas ajouté : le pictogramme 📥 (U+1F4E5) EN QUEUE de la liste attendue ; les 8 pictogrammes d'avant gardent leur rang.
   Raison : onglet « 📥 Postfach » de l'Unterkunft (Wortlaut 525, AUS postfach:unterkunft), placé en dernier pour ne déplacer aucun rang (même modèle que K1 30.10 et r363.6).
3. src/modules/unterkunft/__tests__/k311-les-ancres-du-module.test.js (« les deux écrans muets… »)
   Cas ajouté : UNTERKUNFT_SEG_ANKER.length 8 → 9 (compte exact, pas une borne) ; anker.js déclare unterkunft.seg-postfach. Les 5 toContain restent.
   Raison : le même onglet, déclaré comme les précédents (K1 : seg-woche, seg-adressen ; r363.6 : seg-bedarf).
Porteurs à prévenir : A.mig (1), propriétaire des bancs v10/onglets et unterkunft k311 (2, 3). Si l'un refuse, je retire mon ajout et mon onglet.

