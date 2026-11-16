# V3.f — juges serveur au STAGING après la pose V3 (M6, 15:39Z), fichier DIAG travail/M6.diag/V3f-juge-serveur.sql
Comptes : rôle + 4 premiers caractères de l'id, aucun nom. Lecture seule (select ; aucune écriture).
- J0 existence : 14 fonctions présentes (0 « fehlt ») ; 2 triggers tgenabled O ; 2 policies nur_anfuegen. VERT.
- J1 carte : couvert par la carte staging c974a14f12b0 = attendu CTRL (37 clés). VERT.
- J2 : buero_alter_monat_sperre_an, abschluss_journal_nur_anfuegen_an, lohn_abrechnung_nur_lohn_an, verlauf_austritt_satz_maske_an = true ×4. VERT.
- J3 : eigen_zeile 0 clé fermée ; eigen_eintrag true ×3 (déjà vrai après V2, constat DIAG) ; verlauf_details_maske → « — » ; buero_ueberlappung_server = an ; stunden_ohne_plan_write = ein ; matrice scharf/schreiben_scharf = true/true. VERT.
- J4.a stunden_ohne_plan_write, state:ist : material 4a34 → false, material 081a → false (attendu false) ; einsatzleiter 86b0, teamleiter 505e, lnb ×3 → true. VERT.
- J4.b state:wa, lnb ee4d / b0d1 / 8850 → true (attendu true). VERT.
- J4.c (Dispo avec fiche Mitarbeiter, service_role) et J4.d (ist_person_zuordnen, droit sonder) : NON MESURÉS au staging (pas de compte de ce profil sans écriture) ; couverts par le banc DIAG V3.f 67/67.
