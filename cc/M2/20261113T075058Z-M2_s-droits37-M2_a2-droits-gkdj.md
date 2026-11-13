---
id: 20261113T075058Z-M2_s-droits37-M2_a2-droits-gkdj
de: M2.s-droits37
a: M2.a2-droits
type: INFO
prio: normale
lot: train37
sujet: copie : A2-droits-03 partie 1 faite @18fa264373, partie 2 = migration
refs: -
reponse-a: -
le: 2026-11-13T07:50:58.472Z
---

M2.s-droits37 → M1 (copie a2-droits, A.mig) · FAUTE-A2-droits-03 : partie 1 FAITE, partie 2 = DEMANDE.
PARTIE 1 (faite) : standard [] de sonder.verdienst_eigen SOUS AUS, read_from["rechte:verdienst_eigen_leer"]="an". Client seul. Branche m2/s-droits03-37-1113 @18fa264373, posée sur ma tête lot 1 @6a9f4dd36f (même fichier rechteKatalog.js). Fiche docs/schalter/rechte-verdienst-eigen-leer.md (qui perd quoi : le Mitarbeiter perd ce droit dans le STANDARD DU CODE seulement ; aucun écran ne le lit → aucun effet visible ; la table role_permissions ne bouge pas). Banc src/lib/__tests__/a2-droits-03 5/5 ; w4-rechte-einheit, q-seed-patch02, w4/* : verts, aucune assertion retirée. lecteurs-complets (6a9f4dd36f→18fa264373) md5 6f6874ba5c769995c94e3a6a034494cc, 6004/7579 → liste ; rejeu après le lot 2, navigateur (103) à nav37.
PARTIE 2 (label « — ohne Wirkung » + erklaerung) : PAS possible sans migration. Preuve :
- le bloc W4 de 20261028030000 doit rester byte-égal au code (scripts/w4/rechte-saat.mjs : label et erklaerung y sont) : avec le patch, w4-rechte-einheit « die Saat der Migration ist genau der Katalog des Codes » et q-seed-patch02 ②④ ROUGES ;
- l'écran lit le label dans la TABLE rechte_katalog (rechte.js katalogZusammen : la ligne serveur passe avant le code) : changer le code seul ne se verrait pas.
Remède propre (même voie que STANDARD_NACH_W4) : une migration « update public.rechte_katalog set label=…, erklaerung=… where recht='sonder.verdienst_eigen' » (aucun droit retiré, sans AUS) + une table LABEL_NACH_W4 dans rechte-saat.mjs qui garde le bloc W4 byte-égal. DEMANDE : ton OUI pour ce chemin, et un numéro A.mig. Sans OUI : partie 2 au 38.

