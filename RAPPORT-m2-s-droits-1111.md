# RAPPORT — M2.s-droits (branche m2/s-droits-1111)

Poste : la RLS de TOUTES les tables × TOUS les rôles (ni fuite, ni refus à tort). Base : candidate train 30 @2a8b95bc09 (742 migrations).

## Fait
- Monde pglite `src/__tests__/m2-s-droits/_welt.js` : 742 migrations + seed + droits de PRODUCTION (baseline) + privilèges par défaut de la plateforme (`SUPABASE_STANDARDRECHTE`, pas `supabaseTischrechte` : les GRANT réels comptent) + schéma `storage` minimal (bucket kv-dateien et ses 3 policies naissent). 19 comptes : 15 profils Dispo, 2 Mitarbeiter, 1 Dispo désactivé (`inaktiv`), 1 compte sans profil (`ohne`), + `anon`.
- Mesure `src/__tests__/m2-s-droits/_matrice.js` : chaque case ESSAYÉE (transaction annulée), pas déduite du texte : 399 tables/vues × 19 colonnes × lire/insérer/modifier/supprimer (variante « ligne d'autrui » et « ligne à soi »), 181 clés KV × lire/écrire, 6 noms du bucket × 4 gestes, 336 RPC security definer × appel neutre. Une passe ≈ 2 min.
- Catalogue (mesuré) : 0 table de public sans RLS ; 0 grant à anon (tables, fonctions) ; 0 fonction security definer sans `search_path` ; 0 security definer exécutable par PUBLIC/anon ; 17 policies `using (true)`, toutes en SELECT sur des tables de référence (catalogues, règles) — voir matrice ; 6 vues : 4 `security_barrier` (owner = postgres, filtrent elles-mêmes), 2 `security_invoker`.

## Fautes
| n° | type | table / clé | rôle | état |
|---|---|---|---|---|
| S-DROITS-01 | fuite | toutes (RLS + RPC + storage) | compte désactivé (`profiles.aktiv=false`), compte sans profil | migrations 424000/424100, porte `e42_40` AUS, fiche docs/schalter/konto-gueltig.md ; banc s-droits-01 (en cours) |
| S-DROITS-02 | fuite (écriture/suppression REST) | 9 miroirs KV : ma_dokumente, dokument_typen, urlaub_konto, medizinisch_zugriffe, ma_verfuegbarkeit, einsatz_kontrollen, psa_quittungen, wochenplan_versand, bestaetigung_erinnerungen | Adm, GF, TL, EL, Vw (selon table), MA sur ses lignes | migration 424200, porte `e42_42` AUS, fiche docs/schalter/spiegel-nur-trigger.md ; banc s-droits-02 (en cours) |
| P021-F6 | refus à tort (CLIENT) | state:zeitbefunde (+ 10 clés « eigen ») | Einsatzleitung, TL, LN… | serveur cohérent, prouvé (banc vert 4/4) ; FAUTE rendue à A.l-supakv (src/supabase.js:353), banc rouge `p021-f6-client.rouge.mjs` |
| MIROIRS autres domaines | fuite (écriture REST) | zeitbefunde, ist_zeiten, lohn_klaerungsfaelle, bareme / fahrzeuge, kraftstoff_wochen / dokumentationen | voir matrice | INFO à s-paie, s-flotte, s-chantier (pas de numéro pris) |
| P023-D1 | fuite (décision adoptée) | state:fuelreq (anfragen.betrag*, transaktionen.betrag, belege.betrag), state:fuelwk entier, state:tankbelegzuordnung | Einsatzleitung (aussi TL, Statistiker) | mesuré → INFO à s-flotte (domaine Kraftstoff, plage 422000). state:statistik / finanzen : coûts agrégés par chantier (W3), pas de montant Kraftstoff par personne → rien pour 424000 |
| PR-gf-c-12 | écran | Feldgruppe baustellen_adresse | profil sans baustellen.adresse_bearbeiten | Wortlaut (clause 29 : « le Kraftstoff saisit les adresses ») ne dit pas que SEUL le droit ouvre l'écriture → serveur inchangé (décision n°10 : l'écran s'aligne) ; faute écran chez M1.c-divers1 (routée par le chef) |

## Migrations (plage 20261111424000–424999)
- 20261111424000_m2_droits_konto_gueltig.sql — porte e42_40 (AUS), policy restrictive konto_gueltig_sperre (262 tables + storage.objects)
- 20261111424100_m2_droits_konto_vor_anfrage.sql — pre-request PostgREST, même porte
- 20261111424200_m2_droits_spiegel_nur_trigger.sql — porte e42_42 (AUS), 3 policies restrictives × 9 miroirs

## Interrupteurs (tous AUS)
- `app_state_c15_schalter.tuer = 'e42_40'` — docs/schalter/konto-gueltig.md
- `app_state_c15_schalter.tuer = 'e42_42'` — docs/schalter/spiegel-nur-trigger.md

## Bancs
- src/__tests__/m2-s-droits/p021-f6-zeitbefunde-einsatzleiter-pglite.test.js — 4/4 vert
- src/__tests__/m2-s-droits/p021-f6-client.rouge.mjs — code 1 (rouge voulu, faute client)
- src/__tests__/m2-s-droits/s-droits-01-konto-gueltig-pglite.test.js — en cours
- src/__tests__/m2-s-droits/s-droits-02-spiegel-nur-trigger-pglite.test.js — en cours
- Matrice : `node src/__tests__/m2-s-droits/matrice-schreiben.mjs` → docs/PREUVES-1111/MATRICE-RLS-1111.md

## POINT D'ARRÊT
Bancs S-DROITS-01 et 02 en cours ; ensuite RENDU au chef (avec DECISION proposée : S-DROITS-01 et 02 retirent un accès → AUS, A bascule après preuve en staging).
