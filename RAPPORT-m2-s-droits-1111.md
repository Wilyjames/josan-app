# RAPPORT — M2.s-droits (branche m2/s-droits-1111)

Poste : la RLS de TOUTES les tables × TOUS les rôles (ni fuite, ni refus à tort). Base : candidate train 30 @2a8b95bc09 (742 migrations).

## Fait
- Monde pglite `src/__tests__/m2-s-droits/_welt.js` : 742 migrations + seed + droits de PRODUCTION (baseline) + privilèges par défaut de la plateforme (`SUPABASE_STANDARDRECHTE`, pas `supabaseTischrechte` : les GRANT réels comptent) + schéma `storage` minimal (bucket kv-dateien et ses 3 policies naissent). 19 comptes : 15 profils Dispo, 2 Mitarbeiter, 1 Dispo désactivé (`inaktiv`), 1 compte sans profil (`ohne`), + `anon`.
- Mesure `src/__tests__/m2-s-droits/_matrice.js` : chaque case ESSAYÉE (transaction annulée), pas déduite du texte : 399 tables/vues × 19 colonnes × lire/insérer/modifier/supprimer (variante « ligne d'autrui » et « ligne à soi »), 181 clés KV × lire/écrire, 6 noms du bucket × 4 gestes, 336 RPC security definer × appel neutre. Une passe ≈ 2 min.
- Catalogue (mesuré) : 0 table de public sans RLS ; 0 grant à anon (tables, fonctions) ; 0 fonction security definer sans `search_path` ; 0 security definer exécutable par PUBLIC/anon ; 17 policies `using (true)`, toutes en SELECT sur des tables de référence (catalogues, règles) — voir matrice ; 6 vues : 4 `security_barrier` (owner = postgres, filtrent elles-mêmes), 2 `security_invoker`.

## Fautes
| n° | type | table / clé | rôle | état |
|---|---|---|---|---|
| S-DROITS-01 | fuite | toutes (RLS + RPC + storage) | compte désactivé (`profiles.aktiv=false`), compte sans profil | migrations 424000/424100 derrière porte AUS `e42_40` ; banc en cours |
| P021-F6 | refus à tort (client) | state:zeitbefunde (et 11 autres clés « écrit sans lire ») | Einsatzleiter, Teamleiter, LNB… | serveur cohérent (lecture par projection `app_state_eigen_lesen`) ; le chemin table du client échoue → FAUTE à A.l-supakv (src/supabase.js:353) ; banc en cours |
| PR-gf-c-12 | à juger (Wortlaut) | Feldgruppe baustellen_adresse | profil sans droit baustellen.adresse_bearbeiten | reçue, à instruire |
| MIROIRS | à signaler | 16 tables miroir kv_version écrites/supprimées en REST | voir matrice | INFO aux domaines (s-paie, s-flotte, s-chantier) ; les miens (verwaltung, einsatzsteuerung, stammdaten) à instruire |

## Migrations (plage 20261111424000–424999)
- 20261111424000_m2_droits_konto_gueltig.sql (porte e42_40, policy restrictive) — WIP : écrite, NON JOUÉE, AUCUN BANC. NE PAS POSER.
- 20261111424100_m2_droits_konto_vor_anfrage.sql (pre-request PostgREST, même porte) — WIP : écrite, NON JOUÉE, AUCUN BANC. NE PAS POSER.

## Interrupteurs
- `app_state_c15_schalter.tuer = 'e42_40'` (AUS) — fiche docs/schalter/konto-gueltig.md (à écrire)

## Bancs
- (en cours) src/__tests__/m2-s-droits/*.test.js

## POINT D'ARRÊT (11.11, arrêt demandé par M2.chef-serveur, relève §8)
Commit WIP. Rien n'est rendu ; aucune migration n'est prête à poser.
1. **P021-F6** — instruit, banc PAS écrit. Constat (pglite, Einsatzleiter, state:zeitbefunde) : `select version` → 0 ligne, `insert … returning` → 42501, `update` → 0 ligne ; `app_state_eigen_lesen` rend value+version ; `app_state_eigen_schreiben` passe. Le serveur est cohérent (lecture par projection, les taux restent masqués) : élargir `lesbar` serait une FUITE (taux). Cause côté client : `src/supabase.js:353` n'emprunte `eigenSchreiben` que si la clé a déjà été lue « en part » (`eigenGelesen.hat`) ; sinon chemin table → 42501 muet. Même motif sur 11 autres clés « écrit sans lire » (app:stammdaten, state:antraege, state:fuelreq, state:verwaltung, state:personalakte, state:sonstige_antraege, state:dokumentationen, state:monatsabschluss, state:azkeinstellungen, state:azkkorrektur). À faire : banc pglite (serveur vert) + banc .rouge client, puis RENDU « FAUTE P021-F6 » à A.l-supakv (propriétaire de src/supabase.js et src/lib/kvEigen.js) — correction proposée : pour `eigenSchluessel(key)` non encore lu, `eigenLesen` puis `eigenSchreiben`.
2. **S-DROITS-01** — migrations 424000/424100 écrites, à jouer : banc rouge (inaktiv/ohne lisent 39 clés KV, 46 tables, 29 RPC) puis vert porte EIN, inchangé porte AUS ; fiche docs/schalter/konto-gueltig.md ; proposition de DECISION au chef (retire un accès → AUS).
3. **Miroirs kv_version** (INFO s-realtime) : 16 des 74 miroirs sont écrits/supprimés en REST par un profil (mesuré). INFO à envoyer : zeitbefunde, ist_zeiten, lohn_klaerungsfaelle, bareme → s-paie ; fahrzeuge, kraftstoff_wochen → s-flotte ; dokumentationen → s-chantier. Les miens : ma_dokumente, urlaub_konto, medizinisch_zugriffe, ma_verfuegbarkeit, dokument_typen, einsatz_kontrollen, wochenplan_versand, bestaetigung_erinnerungen, psa_quittungen.
4. **PR-gf-c-12** (baustellen_adresse) : Wortlaut à lire, rien fait. **P023-D1** (montants Kraftstoff × Einsatzleitung) : ligne de matrice à ajouter, rien fait.
5. MATRICE-RLS-1111.md à générer depuis `_matrice.js` (une passe ≈ 2 min ; fichiers temporaires de mesure hors git, à régénérer).
Bus : 2 messages non ackés (P021-F6 de M1.r15a, INFO miroirs de s-realtime).
