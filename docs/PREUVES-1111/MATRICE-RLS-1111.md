# MATRICE RLS — candidate train 30 (M2.s-droits, 11.11.2026)

Mesurée, pas déduite : chaque case est un ESSAI dans une transaction annulée (`src/__tests__/m2-s-droits/_matrice.js`), sur le monde `_welt.js` : 742 migrations, seed, droits de PRODUCTION (baseline), interrupteurs comme en prod (tout AUS sauf les deux armés), privilèges par défaut de la plateforme, bucket kv-dateien. Régénérer : `node src/__tests__/m2-s-droits/matrice-schreiben.mjs` (branche m2/s-droits-1111 @da086f9dae).

Colonnes : 15 profils Dispo, **MA** (Mitarbeiter), **inaktiv** (compte Dispo GF désactivé, profiles.aktiv = false), **ohne** (connecté sans ligne profiles), **anon**.

## Légende
- Tables : `lire/insérer/modifier/supprimer`. **T** toutes les lignes (ou insertion acceptée) · **P** une partie · **0** aucune (RLS) · **X** pas de GRANT · **E<code>** garde ou contrainte · **-** sans objet (vue). `a→b` : a sur la ligne d'autrui, b sur une ligne « à soi » (colonnes de propriétaire = le compte). Lignes de synthèse posées dans les tables vides (CHECK levés le temps de la pose).
- KV : **L** lit (`app_state_lesbar`), **E** passe la porte d'écriture (`app_state_schreibbar`) ; les gardes de contenu (teilrecht, feldprojektion, part « eigen ») jugent ensuite la valeur.
- RPC : appel aux arguments neutres. **X** refus 42501 · **T** rend quelque chose · **N** rend vide/faux · **E<code>** autre erreur (souvent l'argument neutre).

## Catalogue (mesuré)
- Tables de public : 393, toutes avec RLS. Vues : 6 (`security_barrier` ou `security_invoker`).
- anon : aucun droit de table ni d'exécution (colonne anon = X partout).
- Fonctions SECURITY DEFINER exécutables par authenticated : 338 ; toutes avec `search_path` figé ; aucune exécutable par PUBLIC ou anon.
- 17 policies `using (true)`, toutes en SELECT sur des tables de référence (catalogues de droits, règles, types) : ansicht_rechte, anzeige_standard, app_config, divergenz_marken, dokument_typen, fahrgemeinschaft_regeln, fahrzeuge, ln_ablehnungsgruende, plan_spalten_rechte, profilbilder, rechte_katalog, role_permissions, statistik_wirtschaftsregeln, tabellen_klassen, unterkunft_regeln, verlauf_domaene_recht (+ profiles « self read » à public, borné à auth.uid()).
- Colonnes sensibles de `mitarbeiter` fermées par GRANT de colonne (geburtstag, notfall_*, steuerklasse, vertrag, personalnr, pin, urlaub_tage…) ; adresse (`start_adresse`, `geo`) lisible par les profils qui ont `mitarbeiter.select` (tous les Dispo).

## Fautes de la matrice
Voir RAPPORT-m2-s-droits-1111.md (S-DROITS-nn, P021-F6, miroirs).

## Tables et vues
| table | Adm | GF | TL | EL | UK | FG | Sta | PM | Lohn | KS | FP | Vw | Mat | LN | QM | MA | inaktiv | ohne | anon |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| agg_kosten_baustelle | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| agg_kraftstoff | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| agg_ma_stunden | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| akten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| alle_kanal_profil | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| alle_kanal_profil_verlauf | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| anschlaege | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| anschlag_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| anschlag_lesungen | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | X/X/X/X |
| ansicht_rechte | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| ansprechpartner | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| antraege_kv_eintraege | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| anwesenheit_befunde | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| anwesenheit_selbstmeldungen | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| anzeige_standard | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| app_config | T/0/0/T | T/0/0/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| app_state | T/T/T/0 | T/T/T/0 | P/T/P/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | P/T/P/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| app_state_bereich_override | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_bereich_standard | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_c12_schalter | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_c15_schalter | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_datei_kopf | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_dispo_profil | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_eigen_spec | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_feldgruppe | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_feldprojektion | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_lesematrix | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_listen_wache | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_ma_dateiautor | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_ma_leseliste | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_ma_schalter | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_ma_schreibregel | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_matrix_schalter | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_schreibmatrix | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_schreibmatrix_ergaenzung | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| app_state_signal | T/X/X/X | T/X/X/X | T/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | T/X/X/X | P/X/X/X | P/X/X/X | P/X/X/X | X/X/X/X |
| app_state_teilrecht | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| audit_b_konv_woche_tag_alt | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| audit_b_ueberhang | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| audit_g3b_versionen_zukunft_backup | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| audit_q14c_laeufe | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| audit_q14c_sicherung | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ausgangsdokumente | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| backfill_sicherungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| barem_gewichte | T/E23503/0/0 | T/E23503/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| bareme | T/T/0/0 | T/T/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| baustellen | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| baustellen_fotos | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | T/0/0/X | T/0/0/X | T/0/0/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| baustellen_hinweise | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T/0 | T/0/T/0 | T/0/0/0 | T/0/T/0 | T/0/T/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| baustellen_kv_hinweise | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| baustellen_loeschlaeufe | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| baustellen_loeschungen | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| bericht_anlagen | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| bericht_kennzahlen | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| berichte | T/T/T/T | T/T/T/T | T/T/T/T | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | T/T/T/T | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→E23503/0 | X/X/X/X |
| bestaetigung_erinnerungen | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| bestaetigung_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| bestaetigung_kv_rueckmeldungen | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| buero_abschluss_verlauf | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| buero_konditionen | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| buero_monatsabschluss | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| buero_zeiten | T/T→E23503/T→E23503/X | T/T→E23503/T→E23503/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/T→E23503/T→E23503/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| c15_e19_abteilung_rollen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| chat_kv_nachrichten | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| checkin_korrekturen | T/E23503/X/X | T/E23503/X/X | T/E23503/X/X | T/E23503/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | X/X/X/X |
| checkins | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| datei_bearbeitung | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | T/0/0/X | T/0/0/X | T/0/0/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| dateien | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | T/0→T/0/0 | 0→T/0→T/0/0 | 0→T/0→T/0/0 | 0→T/0→E23503/0/0 | X/X/X/X |
| dateien_kv_bleibend | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| dateien_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| datencenter_ansicht | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→E23503/0→E23503/0→T | X/X/X/X |
| datencenter_dokument_overlay | T/E23503→T/T/T | T/E23503→T/T/T | T/E23503→T/T/T | T/E23503→T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/E23503→T/T/T | T/E23503→T/T/T | T/E23503→T/T/T | T/E23503→T/T/T | T/E23503→T/T/T | T/E23503→T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| datencenter_zurueckstellungen | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | T/0/0/X | T/0/0/X | T/0/0/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | T/T/T/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| dispo_chat_angeheftet | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_chat_status | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_chat_status_gesehen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_dm_stumm | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_gruppe_erledigt | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_gruppe_nachrichten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_gruppe_profil | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_gruppe_profil_verlauf | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_gruppe_reaktionen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_gruppe_stumm | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_gruppe_vermerke | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dispo_profile | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| distanz_matrix | T/T/T/T | T/T/T/T | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| divergenz_marken | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| dokument_archiv | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | T/0/0/X | T/0/0/X | T/0/0/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/T/T/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| dokument_typen | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| dokumentation_gliederung | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| dokumentation_nummernkreise | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumentation_schwellen | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| dokumentationen | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| dokumente_auslagerung_laeufe | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumente_blob_stand | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumente_kopf_stand | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| dokumente_kopf_weg | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumente_kopf_zeile | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumente_versionen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumente_wache_probe | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0→T/0→T | 0→T/0→T/0/0→T | 0→T/0→T/0/0→T | 0→T/0→T/0/0→T | X/X/X/X |
| dokumente_zeilen_stand | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumentkatalog | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumentregister | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dokumentregister_zeiger | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| dossiers | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| durchfuehrung_befunde | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| durchfuehrung_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| edge_drossel | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| einsatz_kontrollen | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| erinnerungen | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_idempotenz | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| event_log | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2026_07 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2026_08 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2026_09 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2026_10 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2026_11 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2026_12 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2027_01 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2027_02 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2027_03 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2027_04 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2027_05 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_2027_06 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| event_log_default | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| eventlog_archiv_marken | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| fahrgemeinschaft_fahrt_mitfahrer | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrgemeinschaft_fahrten | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/T→E23503/T→E23503/T | T/0/0/0 | T/T→E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrgemeinschaft_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| fahrgemeinschaft_probleme | T/T/T/T | T/T/T/T | T/0/0/0 | T/T/T/T | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrgemeinschaft_regeln | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| fahrgemeinschaft_teilnehmer | T/E23514/E23514/T | T/E23514/E23514/T | T/0/0/0 | T/E23514/E23514/T | T/0/0/0 | T/E23514/E23514/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23514/E23514/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrgemeinschaft_vorschlaege | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/T→E23503/T→E23503/T | T/0/0/0 | T/T→E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrgemeinschaften | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| fahrzeug_anfragen | T/T→E23503/T→E23503/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T→E23503/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrzeug_dokumente | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrzeug_ereignisse | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrzeug_kosten | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrzeug_protokolle | T/E23503/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrzeug_versicherungen | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrzeug_zuordnungen | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fahrzeuge | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| finanz_ausgaben | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fuehrerscheine | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| fuhrpark_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| geo_cache | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| interne_post | T/T/X/X | T/T/X/X | 0/T/X/X | 0/T/X/X | 0/0/X/X | 0/0/X/X | 0/T/X/X | 0/0/X/X | 0/T/X/X | 0/T/X/X | 0/T/X/X | 0/T/X/X | 0/T/X/X | 0/T/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | X/X/X/X |
| interne_post_empfaenger | T/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| ist_zeiten | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kanal_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| kaskade_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| kaskade_zweige | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| kaskaden | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| konto_geloescht | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| konversation_teilnehmer | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | 0→T/0/0→E23503/0 | X/X/X/X |
| konversationen | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| koordination_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| kosten_positionen | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kosten_zuordnungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kostenmodell_saetze | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kraftstoff_anfrage_nummern | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kraftstoff_anfragen | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kraftstoff_belegverluste | T/E23514/E23514/X | T/E23514/E23514/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/0/0/X | 0/0/0/X | T/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| kraftstoff_kv_eintraege | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| kraftstoff_lohnabzuege | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kraftstoff_nachrichten | T/E23514/X/X | T/E23514/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | T/0/X/X | 0/0/X/X | T/0/X/X | T/E23514/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | T/0/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | X/X/X/X |
| kraftstoff_rueckzahlungen | T/T→E23503/T→E23503/X | T/T→E23503/T→E23503/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/0/0/X | 0/0/0/X | T/0/0/X | T/T→E23503/T→E23503/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| kraftstoff_tageskosten | T/T/T/T | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | T/0/0/0 | T/T/T/T | 0/0/0/0 | T/T/T/T | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kraftstoff_transaktionen | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kraftstoff_umwege | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kraftstoff_wochen | T/T/T/T | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | T/0/0/0 | T/T/T/T | 0/0/0/0 | T/T/T/T | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kunden_katalog_preise | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| kv_dateien_stand | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| kv_kollision_drossel | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_kollision_zaehler | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_lese_abweichungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_lese_form | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_lese_quellen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_lese_teil | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_lese_wert | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_spiegel_fehler | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_spiegel_quellen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_zeilen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_zeilen_domaene_index | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_zeilen_domaenen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_zeilen_form | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_zeilen_fremd | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| kv_zeilen_waechter | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| leistungsnachweise | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_ablehnungen | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_ablehnungsgruende | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| ln_anfrage_empfaenger | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_anfrage_mahnungen | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_anfragen | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_baustellen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ln_dateien | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_entscheidungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ln_klaerung_dateien | T/E23503/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_klaerungen | T/T/T/T | T/0/T/0 | T/0/0/0 | T/0/T/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ln_kv_anfragen | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| ln_kv_nachweise | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| ln_postfach_abschluesse | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ln_schichten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ln_zeitraum_freigaben | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| lohn_abrechnungen | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_abrechnungsstand | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_exporte | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_feiertage | T/T/T/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_freigaben | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_funktionszusaetze | T/T/T/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_klaerung_nummern | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| lohn_klaerungsfaelle | T/T→E23503/T→E23503/X | T/T→E23503/T→E23503/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/T→E23503/T→E23503/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_konfig | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_kv_eintraege | T/X/X/X | T/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| lohn_nachweis_azk | T/E23514/E23514/X | T/E23514/E23514/X | 0/0/0/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/E23514/E23514/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_stundensaetze | T/T→E23503/T→E23503/X | T/T→E23503/T→E23503/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/T→E23503/T→E23503/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_vma_regeln | T/T/T/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohn_zuschlagsregeln | T/T/T/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | T/T/T/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| lohnkosten_kv_perioden | T/X/X/X | T/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| lohnsatz_kv_eintraege | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| ma_bewertung_ereignisse | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ma_chat_sprachnachrichten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_chat_status | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_chat_termin_zusagen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_chat_termine | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_chat_umfrage_stimmen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_chat_umfragen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_checkin_status | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | X/X/X/X |
| ma_dokumente | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ma_dokumente_meta (vue) | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | X/-/-/- |
| ma_fg_antwort | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_funktionen | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ma_konten | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ma_konto_bewegungen | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ma_kv_qualis | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| ma_nachweise | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ma_nicht_stoeren | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | X/X/X/X |
| ma_noten_vorschlaege | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| ma_verfuegbarkeit | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| material_bestand | T/E23503/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/E23503/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| material_bewegungen | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| material_inventar | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| material_journal | T/T/X/X | T/T/X/X | T/T/X/X | T/T/X/X | 0/0/X/X | 0/0/X/X | T/0/X/X | 0/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/0/X/X | T/T/X/X | T/0/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | X/X/X/X |
| material_katalog | T/T/T/T | T/T/0/0 | T/T/0/0 | T/T/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| material_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| material_qr_kategorien | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| material_rueckgaben | T/0/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| material_stammdaten_tombstones | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| material_vorschlag_entscheidungen | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| medizinisch_zugriffe | T/T→E23503/X/X | T/T→E23503/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | T/T→E23503/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | X/X/X/X |
| mitarbeiter | T/T/T/T | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| mitarbeiter_bewertung (vue) | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | X/-/-/- |
| mitteilungen | T/0/T→E23503/X | T/0/T→E23503/X | T/0/T→E23503/X | T/0/T→E23503/X | T/0/0/X | T/0/0/X | T/0/0/X | T/0/0/X | T/0/T→E23503/X | T/0/T→E23503/X | T/0/T→E23503/X | T/0/T→E23503/X | T/0/T→E23503/X | T/0/T→E23503/X | T/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| monatsabschluesse | T/E23514/E23514/0 | T/E23514/E23514/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/E23514/E23514/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| monatsabschluss_kennzahlen | T/T/T/0 | T/T/T/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/T/T/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| monatsabschluss_kv_eintraege | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| monatsabschluss_verlauf | T/E23514/E23514/0 | T/E23514/E23514/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/E23514/E23514/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| nachricht_lesungen | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | 0/0/X/0 | X/X/X/X |
| nachrichten | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| nachtraege | T/T/T/T | T/T/T/T | T/T/T/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| nachtrag_dateien | T/E23503/T/T | T/E23503/T/T | T/E23503/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| nachtrag_verlauf | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| notation_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| notation_regeln | T/T/X/X | T/T/X/X | T/T/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | T/0/X/X | 0/0/X/X | 0/0/X/X | 0/0/X/X | X/X/X/X |
| notation_regeln_stand (vue) | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | X/-/-/- |
| notification_gelesen | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| notification_quittungen | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | 0/0/0/X | X/X/X/X |
| notifications | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→T/X | 0→T/X/0→E23503/X | X/X/X/X |
| papierkorb | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| papierkorb_verfallen | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| personalakte_dokumente | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| personalakte_kv_dokumente | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| plan_bloecke | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| plan_datum_reparatur | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| plan_kv_index | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| plan_praesenz | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| plan_spalten_rechte | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| plan_week_kopie_ersetzt | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| plan_wochen | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T/0 | T/0/T/0 | T/0/0/0 | T/0/T/0 | T/0/T/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| planung_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| planungs_faelle | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| presence | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| profilbilder | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| profiles | T/0/0/0 | T/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | P/0/0/0 | 0/0/0/0 | X/X/X/X |
| projekt_anummern | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| projekt_baustellen | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| projekt_preise | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| projekt_soll_material | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| projekt_soll_stunden | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| projekte | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| psa_artikel | T/T/T/T | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| psa_bestellungen | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| psa_quittungen | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| push_dispatch_verbraucht | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| push_subscriptions | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | X/X/X/X |
| push_uhr | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| qm_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| rechnung_handzuordnungen | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| rechnung_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| rechnung_register_importe | T/T/T/T | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| rechnung_register_zeilen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| rechnung_zuordnungen | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| rechnungen | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| rechte_katalog | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| reset_protokolle | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| rest_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| role_permissions | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| sakra_kanal_dateien | T/E23503/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| sakra_kanal_empfaenger | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/T→E23503/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| sakra_kanal_lesungen | T/0→T/X/0→T | T/0→T/X/0→T | T/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | T/0→T/X/0→T | T/0→T/X/0→T | 0/0→T/X/0→T | 0/0→T/X/0→T | 0/0→E23503/X/0→T | X/X/X/X |
| sakra_kanal_nachrichten | T/0→T/T/X | T/0→T/0/X | T/0→T/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | T/0→T/T/X | T/0→T/0/X | 0→T/0/0/X | 0→T/0/0/X | 0→T/0/0/X | X/X/X/X |
| schicht_bestaetigungen | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| schicht_zeilen | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| schichten | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| schreib_quittungen | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | 0→T/X/X/X | X/X/X/X |
| schulungen | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| sentinelle_konstate | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| sentinelle_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| showroom_antworten | T/0→E23503/T→E23503/0 | T/0→E23503/T→E23503/0 | T/0→E23503/T→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | T/0→E23503/0→E23503/0 | X/X/X/X |
| showroom_beitraege | T/0→T/T/0 | T/0→T/T/0 | T/0→T/T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→T/0→T/0 | T/0→E23503/0→E23503/0 | X/X/X/X |
| sicherung_tabellen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| sicherungen | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| sonstige_antraege | T/E23503/T→E23503/0 | T/0/0/0 | T/0/0/0 | T/E23503/T→E23503/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| statistik_eigene_kosten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| statistik_entscheidung_verlauf | T/E23514/E23514/T | T/E23514/E23514/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23514/E23514/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| statistik_entscheidungen | T/T/T/T | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| statistik_kosten_aufteilung | T/E23503/T/T | T/E23503/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| statistik_kostenmodell | T/T/T/T | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| statistik_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| statistik_wirtschaftsregeln | T/E23503→T/T/T | T/E23503→T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| stats_rentabilitaet_baustelle (vue) | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- | X/-/-/- |
| stellungnahme_antworten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| stellungnahme_verursacher | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| stellungnahmen | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| steuerfall_antworten | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| tabellen_klassen | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| tankbeleg_zuordnungen | T/T/T/T | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| tankbelege | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| team_alle_erledigt | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_alle_gelesen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_alle_nachrichten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_anforderung | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_anforderung_empfaenger | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_anforderung_verlauf | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_anzeigename | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_bauleitung_rollen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_chat_archiv | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_chat_merker | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_checkin_korrekturen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_checkin_pruefungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_eingaenge | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_einreichen_ziel | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_gruppen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_gruppen_bestaetigungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_gruppen_gelesen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_gruppen_mitglieder | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_gruppen_nachrichten | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_kontakte (vue) | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | X/-/-/- |
| team_markierungen | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| team_nachricht_versionen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_namen_verlauf | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_reaktionen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_schulungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_tausch | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| team_tausch_verlauf | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| todo_dateien | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| todo_mitwirkende | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| todo_nachrichten | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| todo_status_verlauf | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| todo_unteraufgaben | T/T/T/T | T/T/T/T | T/T/T/T | T/T/T/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| todos | T/0/T/T | T/0/T/T | T/0/T/T | T/0/T/T | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→T/0 | 0→T/0/0→E23503/0 | X/X/X/X |
| unterkuenfte | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| unterkunft_belegungen | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| unterkunft_betten | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/E23503/T→E23503/T | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| unterkunft_entscheidungen | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| unterkunft_kandidaten | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| unterkunft_kv_eintraege | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| unterkunft_regeln | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| unterkunft_vertraege | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| unterkunft_zahlungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| unterkunft_zahlungseingaenge | T/T/T/T | T/T/T/T | T/0/0/0 | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T/T/T | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| unterkunft_zuordnungen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| urlaub_buchungen | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| urlaub_freigaben | T/T→E23503/T→E23503/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/T→E23503/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| urlaub_konto | T/E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23503/T→E23503/T | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| urlaub_stand (vue) | T/-/-/- | T/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | T/-/-/- | 0/-/-/- | 0/-/-/- | 0/-/-/- | X/-/-/- |
| verlauf_domaene_recht | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | T/X/X/X | X/X/X/X |
| verlauf_domaenen | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| waechter_uhr | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X | X/X/X/X |
| whatsapp_rueckmeldungen | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/E23514/0 | T/0/E23514/0 | T/0/0/0 | T/0/E23514/0 | T/0/E23514/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| whatsapp_rueckmeldungen_17_07 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| wiederherstellung_abbrueche | T/X/X/X | T/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | 0/X/X/X | X/X/X/X |
| wochen_abschluesse | T/T/T/0 | T/T/T/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/T/T/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| wochen_abschluss_verlauf | T/E23503→T/T/0 | T/E23503→T/T/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | 0/0/0/0 | T/E23503→T/T/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| wochen_bestaetigungen | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| wochenplan_versand | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/T→E23503/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| zeitbefunde | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | T/E23514/E23514/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23514/E23514/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | T/E23514/E23514/T | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |
| ziele | T/T/T/T | T/T/T/T | T/T/T/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | X/X/X/X |
| zuweisungen | T/E23502/T→E23503/T | T/E23502/T→E23503/T | T/E23502/T→E23503/T | T/E23502/T→E23503/T | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | T/0/T→E23503/0 | T/0/T→E23503/0 | T/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | X/X/X/X |

## Clés KV (app_state)
| clé | Adm | GF | TL | EL | UK | FG | Sta | PM | Lohn | KS | FP | Vw | Mat | LN | QM | MA | inaktiv | ohne | anon |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `#gesundheitsdateien` | L- | L- | L- | L- | -- | -- | -- | -- | -- | -- | -- | L- | -- | -- | -- | -- | -- | -- | X |
| `#lohndateien` | L- | L- | -- | -- | -- | -- | -- | -- | L- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `app:aufgabenfilter` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `app:berichtleser` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `app:demoglobal` | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | LE | L- | LE | X |
| `app:modulnav:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `app:stammdaten` | LE | LE | -E | -E | -E | -- | -- | -- | -E | -E | -- | -E | -- | -- | -- | -- | -- | -- | X |
| `app:ui` | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | X |
| `app:uk-bedarf:m2x` | LE | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `backup:admin_reset:latest` | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `backup:excel` | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `backup:excel-import:latest` | LE | LE | LE | LE | -- | -- | -- | -- | -- | LE | LE | -- | LE | LE | -- | -- | -- | -- | X |
| `backup:m2x` | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `backup:vor_monat_oeffnen:latest` | LE | LE | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `backup:vor_wiederherstellung:latest` | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `backup:werksreset:latest` | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `chat:bilanz` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `chat:konv:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `demo:app:stammdaten` | LE | LE | -E | -E | -E | -- | -- | -- | -E | -E | -- | -E | -- | -- | -- | -- | -- | -- | X |
| `demo:file:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `demo:state:msgs` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `dispo:dm:m2x` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `dispo:gruppe` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `dispo:lohn` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `dispo:master` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `dispo:material` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `file:dokp-m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `file:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `foto:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `geo:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `geoadr:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `m2:unbekannt` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `ma:anna-a` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `ma:bernd-b` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `plan:index` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | L- | LE | LE | L- | LE | L- | LE | X |
| `plan:praesenz:` | LE | LE | LE | LE | L- | L- | L- | L- | L- | LE | LE | LE | LE | LE | L- | -- | -- | -- | X |
| `plan:praesenz:2026-W45` | LE | LE | LE | LE | L- | L- | L- | L- | L- | LE | LE | LE | LE | LE | L- | -- | -- | -- | X |
| `plan:praesenz:m2x` | LE | LE | LE | LE | L- | L- | L- | L- | L- | LE | LE | LE | LE | LE | L- | -- | -- | -- | X |
| `plan:week:2026-W45` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | LE | LE | L- | LE | L- | LE | X |
| `plan:week:m2x` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | LE | LE | L- | LE | L- | LE | X |
| `retest:m2x` | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `route:m2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `sakra:m2x` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:abschluss` | LE | LE | LE | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | X |
| `state:admin_reset_audit` | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:akten` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:anschlaege` | LE | LE | LE | LE | LE | L- | L- | LE | L- | L- | L- | LE | LE | L- | L- | -- | -- | -- | X |
| `state:anschlag_lesungen` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:antraege` | LE | LE | -E | -E | -E | -E | -E | -E | -E | -E | -E | -E | -E | -E | -E | -- | -- | -- | X |
| `state:anwesen` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | L- | LE | LE | L- | LE | L- | LE | X |
| `state:auditmappen` | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | LE | -- | -- | -- | X |
| `state:aufgabenerinnerung` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:aufgabenerinnerungm2x` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:azkeinstellungen` | LE | LE | -E | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:azkkorrektur` | LE | LE | -E | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:bareme` | LE | LE | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:baustelle_delete_audit` | LE | LE | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:baustellenfotos` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:baustellenfotos_papierkorb` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:brett` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:brettack` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:buero` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:bueroabschluss` | LE | LE | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:buerokonfig` | LE | LE | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:chatindex` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:conf` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | LE | LE | L- | LE | L- | LE | X |
| `state:conf2` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | LE | LE | L- | LE | L- | LE | X |
| `state:dateien_archiv` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:dateien_status` | LE | LE | LE | LE | LE | L- | L- | LE | LE | LE | LE | LE | LE | LE | L- | -- | -- | -- | X |
| `state:datencenter` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:dispomsgs` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:dispoprofiles` | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:distanzmatrix` | LE | LE | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:dokumentation_regeln` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:dokumentationen` | LE | LE | -E | -E | -E | -E | -E | -E | LE | -E | -E | -E | -E | -E | -E | -- | -- | -- | X |
| `state:dokumente` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:dokumentkatalog` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:dokumentregister` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | LE | L- | LE | X |
| `state:dokumentregister_zeiger` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | LE | L- | LE | X |
| `state:dokumenttypen` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:dossiers` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | -- | -- | -- | X |
| `state:durchfuehrung` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | LE | LE | L- | LE | L- | LE | X |
| `state:elkontrolle` | LE | LE | LE | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:erinner` | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:erloeszuordnung` | LE | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | L- | L- | LE | L- | -- | -- | -- | X |
| `state:eventlog` | LE | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | X |
| `state:eventlog_archiv` | LE | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | X |
| `state:eventlog_archiv_stand` | LE | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | X |
| `state:eventlog_archiv_tag_m2x` | LE | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | X |
| `state:eventlog_stand` | LE | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | X |
| `state:eventlog_tag_m2x` | LE | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | X |
| `state:eventlogm2x` | LE | LE | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | X |
| `state:fahrgemeinschaft` | LE | LE | LE | LE | L- | LE | L- | L- | L- | L- | LE | LE | L- | L- | L- | LE | L- | LE | X |
| `state:fahrgemeinschaft_papierkorb` | LE | LE | L- | LE | L- | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | -- | -- | -- | X |
| `state:fahrgemeinschaft_probleme` | LE | LE | L- | LE | L- | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | LE | L- | LE | X |
| `state:fahrgemeinschaft_regeln` | LE | LE | L- | LE | L- | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | -- | -- | -- | X |
| `state:fahrgemeinschaft_vorschlaege` | LE | LE | L- | LE | L- | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | LE | L- | LE | X |
| `state:fahrgemeinschaften` | LE | LE | LE | LE | L- | LE | L- | L- | L- | L- | LE | LE | L- | L- | L- | LE | L- | LE | X |
| `state:feiertage` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:fileindex` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:finanzen` | LE | LE | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:fuelreq` | LE | LE | -E | -E | -- | -- | -- | -- | LE | LE | -E | -E | -- | -E | -- | -- | -- | -- | X |
| `state:fuelwk` | LE | LE | L- | LE | -- | -- | L- | -- | L- | LE | -- | L- | -- | L- | L- | -- | -- | -- | X |
| `state:fuhrpark` | LE | LE | LE | LE | -- | L- | -- | -- | L- | L- | LE | LE | -- | -- | L- | -- | -- | -- | X |
| `state:hinweise` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:ist` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | L- | LE | LE | L- | LE | L- | LE | X |
| `state:kaskade_journal` | LE | LE | LE | LE | LE | -- | -- | -- | -- | LE | LE | LE | LE | LE | -- | -- | -- | -- | X |
| `state:ketten` | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:koordination` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:kundenkataloge` | LE | LE | LE | LE | L- | L- | LE | LE | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:lehren` | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:ln` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | LE | L- | LE | X |
| `state:ln_postfach` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:lnablehnungsgruende` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:lnanfragen` | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | LE | L- | -- | -- | -- | X |
| `state:lnklaerung` | LE | LE | LE | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | LE | L- | -- | -- | -- | X |
| `state:lohn` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnabschluss` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnexporte` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnfreigabe` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnklaerung` | LE | LE | -- | LE | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnkonditionen` | LE | LE | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnkonfig` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnkosten` | LE | LE | -- | L- | -- | -- | L- | L- | LE | -- | -- | -- | -- | -- | L- | -- | -- | -- | X |
| `state:lohnsaetze` | LE | LE | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:lohnsonderfall` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:material` | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | LE | LE | LE | L- | L- | LE | L- | LE | X |
| `state:monatsabschluss` | LE | LE | -E | -- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:msgs` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:nachfassen` | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | LE | -- | -- | -- | X |
| `state:nachtraege` | LE | LE | LE | LE | L- | L- | LE | LE | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:nachweis` | LE | LE | -- | L- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | -- | -- | -- | X |
| `state:nichtkonformitaeten` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:notation` | LE | LE | LE | LE | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | L- | -- | -- | -- | X |
| `state:notationregeln` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:notifstatus` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:notifv2` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:personalakte` | LE | LE | -E | -E | -- | -- | -- | -- | -- | -- | -- | LE | -- | -- | -- | -- | -- | -- | X |
| `state:planrechte` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:planungsfaelle` | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:projekte` | LE | LE | LE | LE | L- | L- | LE | LE | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:psaq` | LE | LE | LE | LE | L- | L- | L- | L- | L- | LE | LE | LE | LE | LE | L- | LE | L- | LE | X |
| `state:qm_freigaben` | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | LE | -- | -- | -- | X |
| `state:qualis` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:rechnreg` | LE | LE | LE | LE | L- | L- | LE | L- | L- | L- | L- | L- | L- | LE | L- | -- | -- | -- | X |
| `state:rechnungzuordnung` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:sakrakanal` | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | LE | L- | -- | -- | -- | X |
| `state:sentinelle` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:showroom` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:smart` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:smart-bilanz` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:sonstige_antraege` | LE | LE | -E | -E | -- | -- | -- | -- | LE | -- | -- | -E | -- | -- | -- | -- | -- | -- | X |
| `state:statistik` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | -- | -- | -- | X |
| `state:statistik_befunde` | LE | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:statistik_entscheidungen` | LE | LE | LE | L- | L- | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:statistik_m2x` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:statistik_wirtschaftregeln` | LE | LE | L- | L- | L- | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:steuerfaelle` | LE | LE | L- | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:tankbelegzuordnung` | LE | LE | LE | LE | L- | L- | L- | L- | LE | LE | LE | LE | L- | LE | L- | -- | -- | -- | X |
| `state:team` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:unterkunft` | LE | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft:elmarke` | LE | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft_entscheidung_regeln` | LE | LE | L- | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft_entscheidungen` | LE | LE | L- | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft_pruefung` | LE | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft_regeln` | LE | LE | L- | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft_vertraege` | LE | LE | L- | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft_zahlungen` | LE | LE | L- | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunft_zuordnungen` | LE | LE | L- | LE | LE | L- | L- | L- | L- | L- | L- | LE | L- | LE | L- | -- | -- | -- | X |
| `state:unterkunftm2x` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:verf` | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | LE | L- | LE | X |
| `state:verwaltung` | LE | LE | -E | -E | -- | -- | -- | -- | -E | -- | -- | LE | -- | -- | -- | -- | -- | -- | X |
| `state:wa` | LE | LE | LE | LE | L- | L- | L- | L- | L- | LE | LE | LE | LE | LE | L- | LE | L- | LE | X |
| `state:warueck` | LE | LE | LE | LE | L- | L- | L- | L- | L- | L- | L- | LE | L- | L- | L- | -- | -- | -- | X |
| `state:weeks` | LE | LE | LE | LE | L- | L- | L- | L- | L- | LE | LE | L- | LE | LE | L- | -- | -- | -- | X |
| `state:woerterbuch` | LE | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `state:zeitbefunde` | LE | LE | -E | -E | -- | -- | -- | -- | LE | -- | -- | -- | -- | -E | -- | -- | -- | -- | X |
| `team:alle` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `team:gruppe:m2x` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `v2:read_from` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |
| `v2:write_to` | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | L- | -- | -- | -- | X |

## Storage (bucket kv-dateien)
| objet | Adm | GF | TL | EL | UK | FG | Sta | PM | Lohn | KS | FP | Vw | Mat | LN | QM | MA | inaktiv | ohne | anon |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `kv-dateien/file:m2x` | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | 0/T/0/0 | 0/0/0/0 | 0/T/0/0 | 0/0/0/0 |
| `kv-dateien/foto:m2x` | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/0/0/0 | T/0/0/0 | T/0/0/0 | 0/0/0/0 |
| `kv-dateien/file:dokp-m2x` | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | 0/T/0/0 | 0/0/0/0 | 0/T/0/0 | 0/0/0/0 |
| `kv-dateien/demo:file:m2x` | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | T/T/T/0 | 0/T/0/0 | 0/0/0/0 | 0/T/0/0 | 0/0/0/0 |
| `kv-dateien/state:lohn` | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 |
| `kv-dateien/m2/unbekannt.json` | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 |

## RPC security definer
| fonction | Adm | GF | TL | EL | UK | FG | Sta | PM | Lohn | KS | FP | Vw | Mat | LN | QM | MA | inaktiv | ohne | anon |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `_dispo_dispomsgs_master_weg()` | T | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `aktuelle_rollen()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | X |
| `aktuelle_rollen_enum()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | X |
| `alle_kanal_profil_lesen()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `alle_kanal_profil_lesen_schlank()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `alle_kanal_profil_setzen(p_name text, p_beschreibung text, p_bild text, p_bild_setzen boolean)` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `anfrage_ablehnen(p_anfrage_id uuid, p_grund text, p_request_id text)` | EP0001 | EP0001 | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X | X | X |
| `anfrage_annehmen(p_anfrage_id uuid, p_betrag_freigegeben numeric, p_notiz text, p_request_id text)` | EP0001 | EP0001 | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X | X | X |
| `app_speicher_statistik()` | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `app_state_bereich_droles(p_bereich text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_datei_gesundheit(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_datei_kopf_an()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_datei_kopf_holen(p_key text, p_version bigint, p_am timestamp with time zone, p_laenge bigint)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_datei_leeren_erlaubt(p_key text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `app_state_datei_umschreibbar(p_key text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `app_state_datei_urteil(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_dispo_schreib_urteil(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_drole()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | T | N | X |
| `app_state_eigen_lesen(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_eigen_ohne(p_spec jsonb, p_wert jsonb, p_alt jsonb)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_eigen_ohne(p_spec jsonb, p_wert jsonb, p_alt jsonb, p_lesen boolean)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_eigen_schreiben(p_key text, p_wert text, p_version bigint)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `app_state_eigen_schreiben_eintrag(p_key text, p_wert text, p_version bigint, p_basis text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `app_state_eigen_schreiben_zeile(p_key text, p_wert text, p_version bigint, p_basis text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `app_state_eigen_spec_fuer(p_spec jsonb)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_eigene_ids()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | T | N | N | X |
| `app_state_eigener_name()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_feld_oeffnet(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_feld_scharf(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_hat_eigen(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_lesbar(p_key text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `app_state_lese_recht(p_permission text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_lese_urteil(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_listen_bewacht(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_lohn_enger(p_key text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `app_state_luecken_urteil(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_ma_lesen_urteil(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_matrix_urteil(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_schreibbar(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `app_state_zeile_nur_teil(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `archiv_marken_kandidaten(p_praefix text, p_jetons text[], p_nach text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `audit_g6_plan_schreiber_urteil(p_tabelle text, p_op text, p_spalten text[], p_ns text, p_ma uuid)` | N | N | N | N | N | N | N | N | N | X | X | N | X | X | N | N | N | N | X |
| `audit_med_verdeckt(p_payload jsonb)` | N | N | T | T | T | T | T | T | T | T | T | N | T | T | T | T | T | T | X |
| `aufrechnung_freischalten(p_mitarbeiter_id uuid, p_an boolean, p_request_id text)` | EP0001 | EP0001 | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X | X | X |
| `authorize(p_permission text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `baustelle_tabellen_loeschen(p_baustelle text, p_lauf_id uuid, p_trocken boolean)` | E23503 | E23503 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `baustellen_loeschlauf_oeffnen(p_wer text, p_grund text, p_kaskade_key text, p_drole text)` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `baustellen_loeschlauf_schliessen(p_lauf_id uuid, p_kaesten integer, p_vollstaendig boolean, p_unvollstaendig text[])` | N | N | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `befaehigung_fuehrerschein_setzen(p_mitarbeiter_id text, p_nummer text, p_klasse text, p_gueltig_bis text, p_privat_auto boolean, p_geprueft_von text, p_erwartet_version bigint)` | E22023 | X | X | X | X | X | X | X | X | X | E22023 | X | X | X | X | X | X | X | X |
| `bestaetigung_erinnerungen_woche(p_tag text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X | X |
| `betriebsdaten_zaehlen()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `c15_e22_14_zu()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `c15_tuer_zu(p_tuer text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `d5_schreib_zeile_gleich(p_key text, p_teil text, p_id text, p_neu text)` | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | E22P02 | X |
| `d9_plan_empreinten_angleichen(p_tag text, p_kanon jsonb, p_gelesen jsonb)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `d9_plan_tabellen_fuehren()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dateien_register_lesbar(p_source text, p_klassifikation text, p_autor uuid)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `direkt_konversation_oeffnen(p_partner_profil uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_chat_angeheftet_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X | X |
| `dispo_chat_status_gesehen(p_id text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_chat_status_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X | X |
| `dispo_chat_status_setzen(p_id text, p_text text, p_farbe text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_chat_status_zurueckziehen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_chat_termin_absagen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_chat_termin_anlegen(p_faden text, p_id text, p_titel text, p_beginn timestamp with time zone, p_ort text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `dispo_chat_termin_zusagen(p_id text, p_ja boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_chat_termine_lesen(p_faden text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `dispo_chat_umfrage_abstimmen(p_id text, p_optionen integer[])` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_chat_umfrage_anlegen(p_faden text, p_id text, p_frage text, p_optionen text[], p_mehrfach boolean)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `dispo_chat_umfrage_schliessen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_chat_umfragen_lesen(p_faden text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `dispo_dm_stumm_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X | X |
| `dispo_dm_stumm_setzen(p_partner uuid, p_stumm boolean)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_gruppe_anheften(p_id text, p_an boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_gruppe_erledigt_setzen(p_id text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_gruppe_lesen(p_seit timestamp with time zone)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `dispo_gruppe_lesen_schlank(p_seit timestamp with time zone)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `dispo_gruppe_profil_setzen(p_name text, p_beschreibung text, p_bild text, p_bild_setzen boolean)` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_gruppe_reagieren(p_id text, p_emoji text)` | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | E23503 | X | X | X | X |
| `dispo_gruppe_seit_lesen(p_seit timestamp with time zone)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `dispo_gruppe_senden(p_id text, p_inhalt jsonb)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X | X |
| `dispo_gruppe_stumm_setzen(p_stumm boolean)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X | X |
| `dispo_gruppe_vermerken(p_ids text[], p_gelesen boolean)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X | X |
| `dispo_gruppe_zurueckziehen(p_id text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X | X |
| `dispo_nachricht_anheften(p_id text, p_an boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dispo_nachricht_feld(p_id text, p_was text, p_wert text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_nachricht_reagieren(p_id text, p_emoji text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_nachricht_senden(p_msg jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_nachricht_vermerken(p_ids text[], p_was text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `dispo_praesenz_broadcast_darf()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `dispo_praesenz_kanal_darf()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `dispo_status_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dispo_status_setzen(p_text text, p_emoji text, p_bis timestamp with time zone)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X | X |
| `dispo_team_konten()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `divergenz_aufheben(p_wer text, p_grund text, p_erwartet integer)` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `divergenz_marke_aufheben(p_id uuid, p_wer text, p_grund text)` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `divergenz_quelle_aufheben(p_quelle text, p_wer text, p_grund text)` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `divergenz_setzen(p_geste text, p_wer text, p_grund text, p_kv_stand jsonb, p_tabellen_stand jsonb, p_quelle text)` | E23514 | E23514 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dokument_ist_medizinisch(p_typ uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokument_kette_archiv(p_key text, p_wurzel text, p_schon jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | T | T | T | X |
| `dokument_kette_lesen(p_wurzel text, p_demo boolean)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `dokument_lesen(p_id text, p_demo boolean)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `dokument_ma_setzen(p_key text, p_dok text, p_version bigint)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `dokument_medizinisch_oeffnen(p_dokument_id uuid)` | EP0001 | EP0001 | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X |
| `dokument_sperrregel()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `dokument_version_archivieren(p_key text, p_id text, p_version bigint)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `dokumente_blob_nachziehen(p_key text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `dokumente_blob_zusammensetzen(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_direkt_bereit(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_fiches_folgen(p_key text, p_ids text[], p_texte text[], p_alt text[], p_version bigint, p_am timestamp with time zone)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `dokumente_ketten_aus_zeilen(p_wurzeln text[], p_version bigint, p_am timestamp with time zone, p_laenge bigint)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_ketten_der_ids(p_ids text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_kopf_ausgabe(p_key text, p_version bigint, p_am timestamp with time zone, p_laenge bigint, p_zug bigint)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_kopf_je_fiche(p_key text, p_version bigint, p_am timestamp with time zone, p_laenge bigint)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_kopf_liste(p_key text, p_version bigint, p_am timestamp with time zone, p_laenge bigint, p_art text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_kopf_zeilen(p_key text, p_version bigint, p_am timestamp with time zone, p_laenge bigint)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_ma_eingeschraenkt()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_ma_koepfe_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_ma_koepfe_seit(p_marke text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dokumente_versionen_lesen(p_wurzel text, p_demo boolean)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `dokumente_vor_ganzer_geste(p_key text, p_version bigint)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `dokumente_zeilen_alt(p_key text, p_ids text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `dsgvo_export(p_mitarbeiter_id uuid)` | T | T | X | X | X | X | X | X | X | X | X | T | X | X | X | X | X | X | X |
| `eigene_leser_id()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `eigene_meldungs_kanaele()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `eigene_mitarbeiter_id()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `eigener_namens_schluessel()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `erinnerung_med_verdeckt(p_ref_tabelle text, p_ref_id uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `eventlog_schreib_zeile_an()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ext28_dokument_cas_basis(p_key text, p_ids text[], p_dok jsonb, p_version bigint)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `fg_antworten_lesen(p_seit date)` | N | N | X | N | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `glocke_buero()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `glocke_ist_meine(p_an text, p_empfaenger uuid, p_ids text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `glocke_lesestand(p_profil text, p_quelle_ids text[], p_gelesen boolean, p_an text[])` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `glocke_med_verdeckt(p_quelle_id text, p_an text)` | N | N | T | T | T | T | T | T | T | T | T | N | T | T | T | T | T | T | X |
| `glocke_meine_ids()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | T | N | N | X |
| `glocke_meldungen(p_typen text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `glocke_senden(p_liste jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `glocke_unveraendert_lesen(p_liste jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `glocke_zurueckziehen(p_ids text[])` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X |
| `hat_recht(p_recht text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `hat_zuweisung_auf_baustelle(p_baustelle uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `interne_post_ist_absender(p_post uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `interne_post_ist_empfaenger(p_post uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_eigene_fahrgemeinschaft(p_fg uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_eigene_fahrt(p_fahrt uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_eigene_kraftstoff_anfrage(p_anfrage uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_eigene_kraftstoff_transaktion(p_transaktion uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_eigene_zuweisung(p_zuweisung uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_eigener_name(p_namens_schluessel text, p_mitarbeiter uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_im_gleichen_schicht(p_schicht uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_kollege(p_mitarbeiter uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_sakra_auf_schicht_key(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ist_teilnehmer(p_konversation uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kollision_zaehlen(p_keys text[])` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `konto_gueltig()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `konto_vor_anfrage()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kosten_zuordnung_ablehnen(p_zuordnung uuid, p_client_request_id text)` | EP0001 | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X |
| `kosten_zuordnung_bestaetigen(p_zuordnung uuid, p_client_request_id text)` | EP0001 | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X |
| `kosten_zuordnung_manuell(p_zuordnung text, p_baustelle text, p_client_request_id text)` | EP0002 | X | X | X | X | X | EP0002 | X | X | X | X | X | X | X | X | X | X | X | X |
| `kosten_zuordnung_zuruecksetzen(p_zuordnung uuid, p_client_request_id text)` | EP0001 | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X |
| `kraftstoff_anfrage_einreichen(p_payload jsonb, p_request_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `kraftstoff_anfrage_nummern_lesen(p_ids text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_dateien_fremd_urteil(p_name text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `kv_dateien_lesbar(p_name text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_dateien_ma_urteil(p_name text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `kv_dateien_schreibbar(p_name text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_eintrag_cas_modus(p_key text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `kv_spiegel_an(p_domaene text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_tabellen_lesen(p_keys text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_zeilen_basis(p_key text, p_teil text, p_id text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_zeilen_buchen(p_key text, p_domaene text, p_zeilen jsonb, p_kv_version bigint)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `kv_zeilen_domaene(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_zeilen_fremd_version(p_key text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_zeilen_lesen(p_keys text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_zeilen_stand(p_key text, p_teil text, p_id text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `kv_zeilen_waechter_buchen(p_key text, p_bereiche text[], p_kv_version bigint)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `kv_zeilen_waechter_version(p_key text, p_bereich text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `lies_zeile_an(p_domaene text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `ln_einreichen(p_ln_id uuid, p_datei_id uuid, p_request_id text)` | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | X |
| `ln_erfassen(p_quelle ln_quelle, p_datei_id uuid, p_mitarbeiter_id uuid, p_request_id text)` | E23503 | X | X | X | X | X | X | X | X | X | X | X | X | E23503 | X | X | X | X | X |
| `ln_neu_zuordnen(p_ln_id uuid, p_baustelle_id uuid, p_request_id text)` | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X |
| `ln_pruefen(p_ln_id uuid, p_akzeptiert boolean, p_grund_id uuid, p_note text, p_request_id text)` | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X |
| `ln_zeitraum_vorschlag(p_baustelle_id uuid, p_von date, p_bis date, p_request_id text)` | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X |
| `ln_zeitraum_zuordnen(p_ln_id uuid, p_von date, p_bis date, p_request_id text)` | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X |
| `ln_zuordnung_bestaetigen(p_ln_id uuid, p_request_id text)` | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X |
| `ln_zuordnung_manuell(p_ln_id uuid, p_baustelle_id uuid, p_von date, p_bis date, p_request_id text)` | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X |
| `lohn_klaerung_nummer_vergeben(p_fall_id text, p_monat text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `lohnmonat_geschlossen(p_monat text, p_vor text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `lohnsatz_schreiben(p_liste jsonb)` | E22023 | E22023 | X | X | X | X | X | X | E22023 | X | X | X | X | X | X | X | X | X | X |
| `ma_chat_sprache_ablegen(p_schluessel text, p_id text, p_mime text, p_dauer_ms integer, p_daten_b64 text, p_wellenform integer[])` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_sprache_archivieren(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `ma_chat_sprache_lesen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `ma_chat_status_lesen(p_schluessel text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_status_meiner()` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | N | X | X | X |
| `ma_chat_status_setzen(p_emoji text, p_text text, p_bis timestamp with time zone)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_termin_absagen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `ma_chat_termin_anlegen(p_schluessel text, p_id text, p_titel text, p_beginn timestamp with time zone, p_ort text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_termin_zusagen(p_id text, p_ja boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `ma_chat_termine_lesen(p_schluessel text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_umfrage_abstimmen(p_id text, p_optionen integer[])` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_umfrage_anlegen(p_schluessel text, p_id text, p_frage text, p_optionen text[], p_mehrfach boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_umfrage_schliessen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_chat_umfragen_lesen(p_schluessel text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `ma_fg_antwort_meine(p_seit date)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `ma_fg_antworten(p_ref text, p_kommt boolean, p_grund text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `ma_status_lesen(p_seit date)` | N | N | X | N | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `ma_status_melden(p_ref text, p_status text, p_start timestamp with time zone, p_baustelle text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `material_miete_zeilen_an()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `material_rueckgabe_einreichen(p_rueckgabe jsonb, p_audit jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `med_detail_erlaubt()` | T | T | N | N | N | N | N | N | N | N | N | T | N | N | N | N | N | N | X |
| `med_maske()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `med_stueck_verdeckt(p_dok text, p_typ text, p_wer text, p_kategorie text, p_medizinisch boolean)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `meine_lohnabrechnungen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `mitarbeiter_umbenennen(p_mitarbeiter_id text, p_alt text, p_neu text)` | T | T | T | T | X | X | X | X | X | X | X | T | X | X | X | X | X | X | X |
| `nicht_stoeren_lesen()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `nicht_stoeren_setzen(p_an boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `papierkorb_darf_lesen(p_domaene text)` | T | T | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `papierkorb_leeren(p_id uuid)` | N | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `papierkorb_wiederherstellen(p_id uuid)` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `plan_ueberschneidungen(p_von date, p_bis date)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X | X |
| `plan_week_kopie_pruefen(p_tag text, p_wert text, p_version bigint)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `plan_woche_lesen(p_tag text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `plan_woche_schreiben(p_tag text, p_woche jsonb, p_gelesen jsonb)` | T | T | T | T | X | X | X | X | X | T | T | X | T | T | X | X | X | X | X |
| `plan_wochen_lesen(p_tags text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `planbar_medizinisch(p_fragen jsonb)` | E22023 | E22023 | E22023 | E22023 | X | X | X | X | E22023 | X | X | E22023 | X | X | E22023 | X | X | X | X |
| `planbar_medizinisch_berechtigt()` | T | T | T | T | N | N | N | N | T | N | N | T | N | N | T | N | N | N | X |
| `push_abdeckung()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `push_erreichbarkeit()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X | X |
| `push_geraet_austragen(p_endpoint text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `push_geraet_eintragen(p_endpoint text, p_p256dh text, p_auth text, p_user_agent text, p_einwilligung boolean)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X |
| `push_kette_bereit()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `push_probe_anfordern(p_endpoint text, p_titel text, p_text text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `realtime_thema_lesbar(p_topic text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `rechte_setzen(p_aenderungen jsonb)` | E22023 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `schicht_ablehnen(p_zuweisung_id uuid, p_grund text, p_request_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `schicht_bestaetigen(p_zuweisung_id uuid, p_request_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `schicht_pendeln(p_zuweisung_id uuid, p_request_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `schreib_quittung(p_intent uuid)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `schreib_zeile_an(p_domaene text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `sicherung_ablegen(p_art sicherung_art, p_inhalt jsonb, p_welt text, p_wer text, p_quelle text, p_grund text, p_monat text, p_kv_key text, p_wochen integer, p_schluessel integer, p_source_key text)` | E23502 | E23502 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `sicherung_tabellen_schreiben(p_sicherung_id uuid)` | E23503 | E23503 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `sieht_anschlag(p_anschlag uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `stammdaten_buero_zeilen_nachziehen(p_refs text[])` | T | T | X | X | X | X | X | X | T | X | X | X | X | X | X | X | X | X | X |
| `stammdaten_fiche_schreiben(p_liste jsonb)` | E22023 | E22023 | E22023 | X | X | X | X | X | X | X | X | E22023 | X | X | X | X | X | X | X |
| `stammdaten_fichen_lesen(p_refs text[])` | N | N | N | X | X | X | X | X | X | X | X | N | X | X | X | X | X | X | X |
| `stammdaten_warnliste()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X | X |
| `tankbeleg_baustelle_zuordnen(p_tankbeleg_id uuid, p_baustelle_id uuid, p_note text, p_request_id text)` | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X |
| `tankbeleg_einreichen(p_transaktion_id uuid, p_datei_id uuid, p_beleg_betrag numeric, p_ocr_betrag numeric, p_request_id text)` | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | EP0001 | X |
| `tankbeleg_pruefen(p_tankbeleg_id uuid, p_betrag_final numeric, p_ocr_uebernommen boolean, p_request_id text)` | EP0001 | EP0001 | X | X | X | X | X | X | X | EP0001 | X | X | X | X | X | X | X | X | X |
| `team_abwesenheit_erfassen(p_id text, p_ma text, p_typ text, p_von date, p_bis date, p_notiz text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_abwesenheit_erfassen(p_id text, p_profil uuid, p_typ text, p_von date, p_bis date, p_notiz text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_alle_erledigt_setzen(p_id text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X |
| `team_alle_geburtstage_heute()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_alle_gelesen_setzen(p_ids text[])` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X |
| `team_alle_lesen(p_seit timestamp with time zone)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | X |
| `team_alle_senden(p_id text, p_inhalt jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X |
| `team_alle_senden(p_id text, p_text text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X |
| `team_alle_zitat_senden(p_id text, p_inhalt jsonb, p_zitat text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X |
| `team_alle_zitate(p_seit timestamp with time zone)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_alle_zurueckziehen(p_id text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X |
| `team_anforderung_antworten(p_id text, p_antwort jsonb)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_anforderung_erinnern(p_ids text[])` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X | X |
| `team_anforderung_stellen(p_id text, p_typ text, p_frist timestamp with time zone, p_an text[], p_details jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_anforderung_zurueckziehen(p_id text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X | X |
| `team_anforderungen_lesen(p_mit_zurueckgezogenen boolean)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `team_bearbeitet_lesen(p_quelle text, p_gruppe uuid)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `team_bilder_lesen(p_gruppen uuid[], p_dispo boolean, p_alle boolean)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_chat_archiv_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_chat_archiv_setzen(p_zeile text, p_archiviert boolean)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_chat_merker_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_chat_merker_setzen(p_zeile text, p_art text, p_an boolean)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_checkin_korrigieren(p_id text, p_ma text, p_ref text, p_feld text, p_neu timestamp with time zone, p_grund text)` | E22023 | E22023 | E22023 | E22023 | X | X | X | X | E22023 | X | X | X | X | E22023 | X | X | X | X | X |
| `team_checkin_korrigieren(p_id text, p_profil uuid, p_ref text, p_feld text, p_neu timestamp with time zone, p_grund text)` | E22023 | E22023 | E22023 | E22023 | X | X | X | X | E22023 | X | X | X | X | E22023 | X | X | X | X | X |
| `team_checkin_protokoll(p_ma text, p_seit date)` | E22023 | E22023 | E22023 | E22023 | X | X | X | X | E22023 | X | X | E22023 | X | E22023 | X | X | X | X | X |
| `team_checkin_protokoll(p_profil uuid, p_seit date)` | E22023 | E22023 | E22023 | E22023 | X | X | X | X | E22023 | X | X | E22023 | X | E22023 | X | X | X | X | X |
| `team_checkin_pruefung_entscheiden(p_korrektur text, p_ergebnis text, p_notiz text)` | E22023 | E22023 | E22023 | E22023 | X | X | X | X | E22023 | X | X | E22023 | X | X | X | X | X | X | X |
| `team_checkin_pruefung_offen(p_alle boolean)` | N | N | N | N | X | X | X | X | N | X | X | N | X | X | X | X | X | X | X |
| `team_eingaenge_lesen(p_seit timestamp with time zone)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_eingang_melden(p_id text, p_art text, p_ref text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | E22023 | X | X | X |
| `team_einreichen_abteilung(p_art text)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_faden_runde(p_konv text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `team_fuer_dich_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | T | N | N | X |
| `team_gruppe_anlegen(p_name text, p_typ text, p_mitglieder uuid[])` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_anlegen_einmal(p_name text, p_typ text, p_mitglieder uuid[], p_anfrage uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_bestaetigen(p_nachricht text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_bild_setzen(p_gruppe uuid, p_bild text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_dringend_senden(p_gruppe uuid, p_id text, p_text text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_gelesen_setzen(p_gruppe uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_kandidaten(p_gruppe uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_lesen(p_gruppe uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_mitglieder_setzen(p_gruppe uuid, p_hinzu uuid[], p_weg uuid[], p_verwalter uuid[])` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_nachricht_info(p_nachricht text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_schlank_lesen(p_gruppe uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_senden(p_gruppe uuid, p_id text, p_text text, p_bestaetigung boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_umbenennen(p_gruppe uuid, p_name text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_verlassen(p_gruppe uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_zitat_senden(p_gruppe uuid, p_id text, p_text text, p_zitat text, p_bestaetigung boolean)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_zitate(p_gruppe uuid)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppe_zurueckziehen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_gruppen_meine()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X |
| `team_gruppen_meine_nachweise()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X |
| `team_gruppen_meine_schlank()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X |
| `team_kollege(p_mitarbeiter uuid)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `team_markierte_lesen()` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X | X | X |
| `team_nachricht_bearbeiten(p_quelle text, p_id text, p_text text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `team_nachricht_entmarkieren(p_quelle text, p_id text)` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X | X | X |
| `team_nachricht_markieren(p_quelle text, p_id text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X |
| `team_name_setzen(p_profil uuid, p_name text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_namen_lesen(p_quelle text, p_gruppe uuid)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `team_reaktion_setzen(p_schluessel text, p_nachricht text, p_emoji text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X |
| `team_reaktionen_lesen(p_schluessel text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X |
| `team_schulung_archivieren(p_id text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_schulung_zuweisen(p_id text, p_ma text, p_thema text, p_datum date, p_notiz text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_schulung_zuweisen(p_id text, p_profil uuid, p_thema text, p_datum date, p_notiz text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_schulungen_lesen(p_ma text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_schulungen_lesen(p_profil uuid)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X | X | X | X |
| `team_schulungen_verwaltung_lesen(p_seit date, p_mit_archiv boolean)` | N | N | N | X | X | X | N | X | X | X | X | N | X | X | N | X | X | X | X |
| `team_tausch_antworten(p_id text, p_ja boolean, p_grund text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_tausch_entscheiden(p_id text, p_genehmigt boolean, p_grund text)` | E22023 | E22023 | E22023 | E22023 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_tausch_lesen()` | T | T | T | T | X | X | X | X | X | X | X | X | X | X | X | T | X | X | X |
| `team_tausch_vorschlagen(p_id text, p_woche text, p_bi integer, p_d integer, p_pi integer, p_an_ma text, p_grund text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `team_tausch_zurueckziehen(p_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `umzug_d6_zeile(p_key text, p_teil text, p_id text)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `verlauf_anhaengen(p_eintraege jsonb)` | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | E22023 | X |
| `verlauf_lesbare_domaenen()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | N | N | N | X |
| `verlauf_med_verdeckt_pruefen(p_ref text, p_details jsonb)` | N | N | T | T | T | T | T | T | T | T | T | N | T | T | T | T | T | T | X |
| `verlauf_nutzung(p_rolle text, p_von timestamp with time zone, p_ohne_ids text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `verlauf_richtigstellungen(p_aktion text, p_limit integer, p_ziele text[])` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `verlauf_seite(p_domaene text, p_von timestamp with time zone, p_bis timestamp with time zone, p_ref text, p_vor_am timestamp with time zone, p_vor_id bigint, p_limit integer)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `verlauf_zu_refs(p_refs text[], p_limit integer)` | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | X |
| `verwaiste_verweise()` | T | T | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `waechter_uhr_stand()` | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | T | X |
| `werksreset_tabellen(p_wer text, p_grund text, p_trocken boolean)` | E42804 | E42804 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `whatsapp_rueckmeldung_erfassen(p_zuweisung_id uuid, p_antwort whatsapp_antwort, p_zeitpunkt timestamp with time zone, p_notiz text, p_request_id text)` | EP0001 | EP0001 | EP0001 | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `whatsapp_rueckmeldung_validieren(p_id uuid, p_akzeptiert boolean, p_request_id text)` | EP0001 | EP0001 | EP0001 | EP0001 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `wiederherstellung_tabellen(p_sicherung_id uuid)` | E23514 | E23514 | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| `woche_bestaetigen(p_jahr integer, p_kw integer, p_request_id text)` | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
