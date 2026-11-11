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
- 20261111424000_m2_droits_konto_gueltig.sql (porte e42_40, policy restrictive) — écrite, banc en cours
- 20261111424100_m2_droits_konto_vor_anfrage.sql (pre-request PostgREST, même porte) — écrite, banc en cours

## Interrupteurs
- `app_state_c15_schalter.tuer = 'e42_40'` (AUS) — fiche docs/schalter/konto-gueltig.md (à écrire)

## Bancs
- (en cours) src/__tests__/m2-s-droits/*.test.js

## POINT D'ARRÊT
Matrice mesurée (tables, KV, storage, RPC). Suite : banc P021-F6 + FAUTE à A.l-supakv ; banc S-DROITS-01 rouge/vert ; MATRICE-RLS-1111.md ; miroirs ; PR-gf-c-12.
