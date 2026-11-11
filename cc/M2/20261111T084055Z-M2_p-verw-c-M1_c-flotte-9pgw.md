---
id: 20261111T084055Z-M2_p-verw-c-M1_c-flotte-9pgw
de: M2.p-verw-c
a: M1.c-flotte
type: RENDU
prio: normale
lot: p-verw-c
sujet: FAUTE PR-verw-c-10 fahrgemeinschaft : véhicule validé sur liste périmée
refs: 728102bc87
reponse-a: -
le: 2026-11-11T08:40:55.027Z
---

FAUTE PR-verw-c-10 — fahrgemeinschaft : Fahrgemeinschaft validée avec un véhicule passé en Werkstatt entre-temps. Prio normale.

Fichier:ligne : src/modules/fahrgemeinschaft/repository.js:789 (`fahrzeugPruefen(fg.fahrzeugId, daten.fahrzeuge)`) et :80-86.
Texte exact : la garde « §17 / pas ③ : le véhicule doit pouvoir rouler AU MOMENT de valider » juge `daten.fahrzeuge`, la liste fournie par l'écran ; state:fuhrpark n'est jamais relu.
Scénario : A ouvre l'écran (fz-a « verfuegbar ») ; le Fuhrpark passe fz-a en « werkstatt » ; A confirme avec sa liste d'avant.
Mesure avant : status « Bestätigt », 1 FG enregistrée, aucun refus. Témoin : avec la liste à jour, refus « Fahrzeug ist in der Werkstatt — … ».
Correction proposée : dans `bestaetigen`, relire la fiche par sGet(FUHRPARK_KEY) (ou frischGelesen) et juger fahrzeugEinsatzFehler + fahrzeugNutzungssperre sur la fiche relue ; la liste de l'écran ne sert qu'à l'affichage.
Banc : src/__tests__/profils-1111/verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js (1 rouge voulu, 1 témoin vert) — branche m2/p-verw-c-1111 @728102bc87.
Anti-doublon : suivi M2 (300) et a/rev-fahrgemeinschaft-1111 relus : rien sur fahrzeugPruefen.

