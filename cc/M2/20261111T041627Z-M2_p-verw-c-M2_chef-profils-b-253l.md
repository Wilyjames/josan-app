---
id: 20261111T041627Z-M2_p-verw-c-M2_chef-profils-b-253l
de: M2.p-verw-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-verw-c
sujet: FAUTE PR-verw-c-08 fuhrpark : fiche véhicule périmée annule TÜV et statut de l'autre (→ M1.c-flotte)
refs: -
reponse-a: -
le: 2026-11-11T04:16:27.394Z
---

PR-verw-c-08 — prio haute (échéance TÜV perdue). Fuhrpark › Fahrzeugliste › ✎ Bearbeiten, deux personnes sur la même fiche.
Fichier:ligne : src/modules/fuhrpark/repository.js:252-268 ; brouillon src/modules/fuhrpark/components/FuhrparkBereich.jsx:553, :317. Même forme : ereignisSpeichern :660.
Texte exact : `const neu = alt ? { ...alt, ...felder }` (felder = les 10 champs du formulaire).
Mesure avant : A ouvre (TÜV 2026-12-01, verfuegbar) ; B enregistre TÜV 2028-12-01 + werkstatt ; A enregistre une Notiz → TÜV 2026-12-01, verfuegbar, « ✓ Fahrzeug gespeichert ».
Correction proposée : base lue à l'ouverture envoyée avec le formulaire ; n'écrire que les champs changés ; refus « inzwischen geändert » en cas de conflit sur le même champ.
Banc : branche m2/p-verw-c-1111 @a785372c31, src/__tests__/profils-1111/verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js.

