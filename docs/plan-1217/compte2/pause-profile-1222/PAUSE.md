# C2-PLAN-PROFILE : en pause (ordre du Chef, 22.12.2026)

Livré : P5, c2/plan-profile-defauts2-1222 @ ecc2398a841 (repris par COORD2 pour la prochaine h94).
Gardé ici, non livré : rang de la direction (AU-1.2, 3.2 à 3.5), arbre T5 (tests verts, pas encore vu à l'écran).

## Reste à faire à la reprise (AU-5.15, les autres profils ; joué @ecc2398a841, 1440, données inventées)
1. Unterkunft : FAUX « erreicht ». L'objectif « Keine entfernte Schicht ohne Entscheidung Unterkunft oder Tankgeld » dit « erreicht »,
   alors que la fiche du lieu dit « 22 Schichten nicht geprüft » et montre « Unterkunft fehlt » sur 11 Schichten. Attendu : « noch nicht geprüft »
   ou une Abweichung. Piste : `unterkunft_fehlt` n'est pas dans SCHIRM_REGEL (profile/schirme.js), donc rien ne contredit la file vide.
   Même contrôle à faire pour les autres règles absentes de cette table : fuehrerschein_laeuft_ab, fahrt_nach_planaenderung, ma_nicht_planbar,
   ln_unterschrift_fehlt, material_rueckgabe_ueberfaellig, lv_alarm.
2. QM : pas contrôlé. La ville n'était pas ouverte, l'adresse était /lage au lieu de /mein_zwilling. Cause pas cherchée.
3. Les 13 autres profils (Einsatzleitung comprise) : objectifs relevés, « erreicht » pas encore vérifiés un par un.
4. Téléphone : la rangée des indicateurs doit tenir en 2,75rem, enfant de .pl-kopf, data-platz="zahlen" (demande de DESIGN).

Scripts de banc : p15.mjs (objectifs par profil), uk.mjs, org.mjs (T5), ma4.mjs (app du Mitarbeiter), perf.mjs (gel). Chemins locaux à adapter.
