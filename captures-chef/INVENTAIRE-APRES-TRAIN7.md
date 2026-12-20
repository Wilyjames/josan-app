# Ce qui manque après le train 7 — inventaire du 20.12.2026, vers 13:00Z

Méthode : les 1 444 clés qui ont une fiche dans le train 7 (tête 33701ecede), comparées une à une aux clés allumées dans la production réelle (af681c95c5). 1 295 sont déjà allumées. Il en reste **149** : 134 sont triées dans les groupes A, B et C ; les 15 autres sont des fiches dont je n'ai pas pu lire la clé automatiquement (noms de données, valeurs de mode) : le compte 3 les vérifie avec le groupe C. Les intérieurs (D), les rouges (E) et vos décisions (F) sont listés à part.

## A. Arrivent avec le train 7 : 30 clés (code pas encore en prod)
À allumer après la pose du train 7, si les captures sont bonnes :
abschluss_nachweis, assistent_anwendung, assistent_deckung_funktion, assistent_typen, ausfuehrung_basis, basis_auftrag, baustelle_abschluss, dossier_vier_sichten, empfaenger_pruefung, erste_schicht_bedingungen, gesten_natur, horizont_90, lernen_ln, messwert_art, naechste_24_std, plan_staende, rueckkehr_ecran, storno_bedingungen, stufe5_messung, teil_neuberechnung, verdikt_rolle, vertrag_felder, wiederaufnahme (23 clés concept) ; knopf_grund, beziehung_wort, dossier_ohne_id, mz_pflicht_alarm, personal_ohne_id, personentag_uhrzeit, rot_datum (7 correctifs).

## B. En prod, éteintes par décision : 29 clés
- **Projekte** (votre décision) : innen_projekte, projekte_deckel, projekte:loeschen, nachtrag_teilbetrag, projekte_kein_falsches_gruen.
- **Écrans R3** (Krise, Vergleich, Stadt, Szenarien, Modi, Steuerung, Pilot, Choix, Ziel-Haus, Inverse réel, Entlastung) : 15 clés.
- **Automatique** : quartier_autopilot, autopilot:geld, events_factures, fristen_fragil.
- **Attendent le train 7** : dossier_akte (sa correction est dans le train 7) ; kataloge_vergleich et vergleich_folgewoche (l'écran Vergleich est éteint).
- **Ne jamais allumer** (risque connu) : dokumente:blob, ma_suche_ersatz, audit_reste.

## C. En prod, éteintes SANS raison écrite : 75 clés → à trancher
Environ 20 dépendent visiblement des écrans R3 (krise_echt, krise_voll, krise_finition, steuerung_echt, szenarien_echt, vergleich, vergleich_tranche, zwilling_suite, zwilling_echt, inverse, ergebnis…). Le reste couvre des domaines variés : ArbZG (arbzg_streng, arbzg_nacht, ausnahme_gf), Datenschutz Tagesbericht, fristen_server (Dokumente, Unterkunft, Unterweisung), team_ecran, team_unterkunft, lage_komplett, ressourcen, buero_listen, domaenen_alle, dossier_warum, gf:profil_v2, push:abo_erinnerung, ln:unterschrift_server, etc.
→ Ordre n°104 : le compte 3 donne pour CHACUNE « allumer » (je l'allume après contrôle) ou « garder éteinte » (avec la raison).

## D. Intérieurs : trous de branchement (ordre n°102)
Signale lus par aucun intérieur ; QM einweisungen (seule source : la paie) ; Sperren du Wochenplan incomplètes ; ln du Mitarbeiter ; bouton « Zurück » figé ; chiffres de l'écran Organisation. Relevé complet des 17 domaines demandé.

## E. Rouges (ordre n°100)
Dernier bilan écrit (08:40Z) : 2 264 au départ, 374 corrigés, 1 541 non prouvés (surtout paie), 349 à traiter. Corrections en cours, la plupart dans le train 7.

## F. Vos décisions en attente
D1 et D2 (prix du renfort et de la location) ; D13 (case « teilbar ») ; priorités du Leitstand (quelle urgence est irréversible, dans quel délai) ; allumer ou non Projekte et les écrans R3.

## G. Concept non programmé
Inconnu à ce jour : relevé partie par partie demandé (ordre n°103).
