# RAPPORT — M2.s-droits (branche m2/s-droits-1111)

Poste : la RLS de TOUTES les tables × TOUS les rôles (ni fuite, ni refus à tort). Base : candidate train 30 @2a8b95bc09 (742 migrations).

## Fait
- Monde pglite `src/__tests__/m2-s-droits/_welt.js` : 742 migrations + seed + droits de PRODUCTION (baseline) + privilèges par défaut de la plateforme (`SUPABASE_STANDARDRECHTE`, pas `supabaseTischrechte` : les GRANT réels comptent) + schéma `storage` minimal (bucket kv-dateien et ses 3 policies naissent). 19 comptes : 15 profils Dispo, 2 Mitarbeiter, 1 Dispo désactivé (`inaktiv`), 1 compte sans profil (`ohne`), + `anon`.
- Mesure `src/__tests__/m2-s-droits/_matrice.js` : chaque case ESSAYÉE (transaction annulée), pas déduite du texte : 399 tables/vues × 19 colonnes × lire/insérer/modifier/supprimer (variante « ligne d'autrui » et « ligne à soi »), 181 clés KV × lire/écrire, 6 noms du bucket × 4 gestes, 336 RPC security definer × appel neutre. Une passe ≈ 2 min.
- Catalogue (mesuré) : 0 table de public sans RLS ; 0 grant à anon (tables, fonctions) ; 0 fonction security definer sans `search_path` ; 0 security definer exécutable par PUBLIC/anon ; 17 policies `using (true)`, toutes en SELECT sur des tables de référence (catalogues, règles) — voir matrice ; 6 vues : 4 `security_barrier` (owner = postgres, filtrent elles-mêmes), 2 `security_invoker`.

## Fautes
| n° | type | table / clé | rôle | état |
|---|---|---|---|---|
| S-DROITS-01 | fuite | toutes (RLS + RPC + storage) | compte désactivé (`profiles.aktiv=false`), compte sans profil | migrations 424000/424100, porte `e42_40` AUS, fiche docs/schalter/konto-gueltig.md ; banc vert 7/7 |
| S-DROITS-02 | fuite (écriture/suppression REST) | 9 miroirs KV : ma_dokumente, dokument_typen, urlaub_konto, medizinisch_zugriffe, ma_verfuegbarkeit, einsatz_kontrollen, psa_quittungen, wochenplan_versand, bestaetigung_erinnerungen | Adm, GF, TL, EL, Vw (selon table), MA sur ses lignes | migration 424200, porte `e42_42` AUS, fiche docs/schalter/spiegel-nur-trigger.md ; banc vert 4/4 |
| P021-F6 | refus à tort (CLIENT) | state:zeitbefunde (+ 10 clés « eigen ») | Einsatzleitung, TL, LN… | serveur cohérent, prouvé (banc vert 4/4) ; FAUTE rendue à A.l-supakv (src/supabase.js:353), banc rouge `p021-f6-client.rouge.mjs` |
| MIROIRS autres domaines | fuite (écriture REST) | zeitbefunde, ist_zeiten, lohn_klaerungsfaelle, bareme / fahrzeuge, kraftstoff_wochen / dokumentationen | voir matrice | INFO à s-paie, s-flotte, s-chantier (pas de numéro pris) |
| P023-D1 | fuite (décision adoptée) | state:fuelreq (anfragen.betrag*, transaktionen.betrag, belege.betrag), state:fuelwk entier, state:tankbelegzuordnung | Einsatzleitung (aussi TL, Statistiker) | mesuré → INFO à s-flotte (domaine Kraftstoff, plage 422000). state:statistik / finanzen : coûts agrégés par chantier (W3), pas de montant Kraftstoff par personne → rien pour 424000 |
| S-PAIE-02 | fuite (création sans lecture) | app_state INSERT (state:azkkorrektur, state:azkeinstellungen, state:monatsabschluss…) | Teamleiter (et tout profil schreibbar sans lesbar) | migration 424300, porte `e42_43` AUS, fiche docs/schalter/einfuegen-nur-lesbar.md ; banc vert 5/5 (181 clés × 18 comptes, state:warueck de 400000 compris) |
| S-DROITS-03 | fuite LATENTE (aucune aujourd'hui) | mitarbeiter.start_adresse, geo (table) | tout profil avec mitarbeiter.select | la table sert l'adresse sur `mitarbeiter.select` seul ; le KV (app:stammdaten) la masque sans `stammdaten.adressen_lesen`. En prod les 15 profils ont les deux droits → rien ne fuit. Si l'Admin retire `stammdaten.adressen_lesen` à un profil, la table la sert encore. Noté, pas de migration (ne réduit rien aujourd'hui) ; à fermer avec le même juge que le KV si la matrice des droits change |
| PR-gf-c-12 | écran | Feldgruppe baustellen_adresse | profil sans baustellen.adresse_bearbeiten | Wortlaut (clause 29 : « le Kraftstoff saisit les adresses ») ne dit pas que SEUL le droit ouvre l'écriture → serveur inchangé (décision n°10 : l'écran s'aligne) ; RENDU « FAUTE » envoyé à M1.c-divers1 (bus …-vbbq) |

## Migrations (plage 20261111424000–424999)
- 20261111424000_m2_droits_konto_gueltig.sql — porte e42_40 (AUS), policy restrictive konto_gueltig_sperre (262 tables + storage.objects)
- 20261111424100_m2_droits_konto_vor_anfrage.sql — pre-request PostgREST, même porte
- 20261111424200_m2_droits_spiegel_nur_trigger.sql — porte e42_42 (AUS), 3 policies restrictives × 9 miroirs
- 20261111424300_m2_droits_einfuegen_nur_lesbar.sql — porte e42_43 (AUS), policy restrictive d'INSERT sur app_state

## Interrupteurs (tous AUS)
- `app_state_c15_schalter.tuer = 'e42_40'` — docs/schalter/konto-gueltig.md
- `app_state_c15_schalter.tuer = 'e42_42'` — docs/schalter/spiegel-nur-trigger.md
- `app_state_c15_schalter.tuer = 'e42_43'` — docs/schalter/einfuegen-nur-lesbar.md

## Bancs (rejoués après fusion du train 30 en prod)
- src/__tests__/m2-s-droits/s-droits-01-konto-gueltig-pglite.test.js — 7/7 (~2,5 min)
- src/__tests__/m2-s-droits/s-droits-02-spiegel-nur-trigger-pglite.test.js — 4/4
- src/__tests__/m2-s-droits/s-paie-02-einfuegen-nur-lesbar-pglite.test.js — 5/5
- src/__tests__/m2-s-droits/p021-f6-zeitbefunde-einsatzleiter-pglite.test.js — 4/4
- src/__tests__/m2-s-droits/p021-f6-client.rouge.mjs — code 1 (rouge voulu, faute client chez A.l-supakv)
- Matrice : `node src/__tests__/m2-s-droits/matrice-schreiben.mjs` → docs/PREUVES-1111/MATRICE-RLS-1111.md

## RENDU (wagon 1)
- Branche m2/s-droits-1111, tête 87c116e11a. Sur origin/coord/train-ecrans-5 : devant 12 / derrière 0 ; `git merge-tree --write-tree` propre. Train 30 (@b8f4157fed) et express 30b fusionnés (merge, pas de rebase).
- Migrations : 20261111424000, 424100, 424200, 424300. Toutes NEUVES, toutes derrière une porte AUS : posées, elles ne changent rien tant que A ne bascule pas.
- Interrupteurs : e42_40, e42_42, e42_43 (app_state_c15_schalter), AUS. Une fiche chacun dans docs/schalter/.
- Bancs : 20/20 verts, et le banc .rouge P021-F6 (code 1, voulu).
- Point de pose : 424100 règle `pgrst.db_pre_request` du rôle authenticator. En staging d'abord, puis contrôler qu'un compte actif répond comme avant.
- DECISION à porter (retire un accès → AUS, A bascule après preuve) : S-DROITS-01 (compte désactivé ou sans profil), S-DROITS-02 (écriture REST directe sur 9 miroirs), S-PAIE-02 (création d'une clé KV non lue).

## POINT D'ARRÊT (11.11 ~11:00Z)
**Fait** : la matrice RLS complète (tables, KV, storage, RPC × 19 comptes) est mesurée et poussée, dans docs/PREUVES-1111/MATRICE-RLS-1111.md. La mesure brute de la candidate est dans MATRICE-RLS-1111-mesure.json. Le wagon 1 (424000–424300, portes e42_40, e42_42 et e42_43, AUS) est relu par le chef et rendu à A, avec une réserve : 424100 se pose à part. P021-F6, PR-gf-c-12 et P023-D1 sont rendus ou transmis. Les miroirs des autres domaines sont signalés.
**Restant (vrai travail)** :
1. Les 46 tables qui se suppriment entières (`supprimer = T`) dans les domaines sans autre fenêtre (verwaltung, koordination, todo, notation, papierkorb…). À juger une par une contre le Wortlaut : un droit de suppression REST est-il voulu ? La liste se tire de MATRICE-RLS-1111-mesure.json (cellules dont le 4e champ commence par T).
2. Les colonnes sensibles contre le Wortlaut : team_kontakte (tel, email des collègues au MA), mitarbeiter_bewertung (Adm, GF, TL, EL, QM), urlaub_stand. S-DROITS-03 reste latente.
3. Rejouer la matrice après chaque train (une passe, environ 2 min).
**Reprendre** : `node src/__tests__/m2-s-droits/matrice-schreiben.mjs` régénère la matrice. Les bancs : `npx vitest run src/__tests__/m2-s-droits/` (environ 4 min). Les fonctions de mesure sont dans `_matrice.js` (`messen`, `matriceKv`, `matriceRpc`), le monde dans `_welt.js`. Les messages envoyés sont sur le bus (ids cités plus haut).
