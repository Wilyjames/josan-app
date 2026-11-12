# RAPPORT M2.s-flotte — branche m2/s-flotte-1111

Poste : serveur flotte & matériel (kraftstoff, fuhrpark, material dont Miete, fahrgemeinschaft) : RLS × rôle, index, lenteurs, idempotence.
Base : 2a8b95bc09 (candidate train 30, 742 migrations). Tout prouvé en LOCAL (pglite, décor `src/__tests__/droits-fuites/_basis.js` : toutes les migrations + seed + droits de PRODUCTION, 16 rôles).

## Fait
- Inventaire (catalogue pglite) : 44 tables, 81 policies, 70 fonctions, 88 déclencheurs des quatre domaines ; 11 clés KV miroir (`kv_spiegel_quellen`) ; parts `app_state_eigen_spec` de state:fuelreq, fuhrpark, material, fahrgemeinschaft×4, tankbelegzuordnung.
- App réelle : les 4 modules lisent/écrivent par le KV (`state:fuelreq`, `state:material`, `state:fuhrpark`, `state:fahrgemeinschaft*`, `state:tankbelegzuordnung`) ; RPC appelées : kraftstoff_anfrage_einreichen, tankbeleg_einreichen, kraftstoff_anfrage_nummern_lesen, befaehigung_fuehrerschein_setzen, material_rueckgabe_einreichen ; tables lues : fahrzeuge (kraftstoff), app_config/fahrzeuge (upsert fuhrpark). Les tables « tables » (fahrzeug_*, kraftstoff_*, material_bewegungen…) ne sont écrites que par les RPC P3 « best-effort ».
- Lecture des 16 rôles sur les 11 clés et les 4 tables miroir (`*_kv_eintraege`) : pas de fuite par les miroirs (ils suivent `app_state_lesbar`).
- Idempotence relue : kraftstoff_anfrage_einreichen, tankbeleg_einreichen, tankbeleg_pruefen, tankbeleg_baustelle_zuordnen (log_event + request_id), material_rueckgabe_einreichen (id déjà présent → `schon`), ma_fg_antworten (upsert par (profile, ref)) : double envoi sans effet.

## Fautes
| n° | domaine | faute | preuve | état |
|---|---|---|---|---|
| S-FLOTTE-01 | material / Miete | le serveur envoie `miete[].preis/endkosten/nebenkosten[].betrag` (+ journal) aux 10 profils Dispo que l'écran prive des euros (MIETE_GELD_ROLLEN) ; contraire à la décision n°34 | banc s-flotte-01 ① | **corrigée derrière AUS** : 20261111422000 (interrupteur `app_state_lesematrix['state:material'].scharf`), bancs ②–⑥ verts |
| S-FLOTTE-02 | material | la part du Mitarbeiter garde `inventar[]` entier (dont `preis` d'article) | essai pglite | à instruire : le Wortlaut ne tranche pas le prix d'inventaire ; aucun montant de Miete (décision 34 respectée) ; rien changé |
| S-FLOTTE-03 | kraftstoff (P023-D1) | le serveur livre à l'Einsatzleitung tous les montants Kraftstoff (part de `state:fuelreq` : betragVorschlag, betragFreigegeben, betrag des transactions, belegBetrag, ocrBetrag…) — c'est sa part « ganz_mit » (kraftstoff.daten_lesen) | banc s-flotte-03 ① | **corrigée derrière AUS** : 20261111422100 (interrupteur `read_from["kraftstoff:geld_einsatzleitung_maske"]`), bancs ②–⑤ verts. Écrans à masquer avant AN : FAUTE S-FLOTTE-03b → A.u-app2 (App.jsx:11094), S-FLOTTE-03c → M1.c-flotte (FuhrparkBereich.jsx:1959/1970) |
| S-FLOTTE-04 | fuhrpark / fahrgemeinschaft | erreurs 22023 du miroir KV vues à l'essai | relecture du module | **retirée** : mes données d'essai avaient la mauvaise forme (`fuehrerscheine` est un objet, la Fahrgemeinschaft `{fahrten}`) ; avec la vraie forme, aucune erreur |
| S-FLOTTE-05 | perf | écriture `state:fuelreq` linéaire : 23 ms à 74 Ko, 146 ms à 740 Ko, 299 ms à 1,5 Mo, 769 ms à 3,7 Mo ; ~12× dû aux déclencheurs (sans : 23 ms à 1,5 Mo). Plus chers : trg_16_teilrecht 62, trg_95k_anfrage_nummer 56, trg_11_tankbeleg_doppel 36, trg_17_lohnabzug_monat 32, trg_15t_werkstatt_termin 31 ms. state:material : 50 ms à 620 Ko | mesure pglite | en attente de la taille prod (DEMANDE à A) ; pas de correction sans elle |
| S-FLOTTE-06 | index | 33 clés étrangères des tables flotte/matériel sans index (created_by, datei_id, mitarbeiter_id …) | catalogue | basse priorité : tables écrites seulement par les RPC P3 « best-effort », vides tant que la bascule « tables » n'est pas faite |
| S-FLOTTE-07 | kraftstoff | `state:fuelwk` (chiffres Kraftstoff par semaine) lu entier par l'Einsatzleitung (lesematrix kraftstoff.select\|kosten.select\|schreiben.kraftstoff) | essai pglite | hors P023-D1 (pas cité) ; noté, non touché |
| S-FLOTTE-08 | material / Kaution | état de la Kaution (`miete[].kautionErstattet`, journal `miete_kaution_*`, code M1 m1/c-material-1111) envoyé aux profils sans euro ; décision : état + montant aux seuls mieteGeldSicht | banc s-flotte-08 ① | **corrigée derrière AUS** (même interrupteur que 01) : 20261111422200, bancs ②–④ verts. Reste chez M1 (FAUTE S-FLOTTE-08b → M1.c-material) : pas `kaution_*` dans `miete[].verlauf`, ligne `nebenkosten` `art: "kaution"` |
| S-FLOTTE-09 | fuhrpark / kraftstoff | tables miroir écrivables en REST (mesuré par M2.s-droits) : `fahrzeuge` (master, fuhrpark : lire/insérer/modifier/supprimer), `kraftstoff_wochen` (master, chefin, statistiker, kraftstoff, verwaltung) ; une écriture directe fait diverger le miroir du blob | bus …-z4dc | décrite, non fermée : l'app ELLE-MÊME écrit `fahrzeuge` en REST en mode « tables » (fuhrpark/repository.js:1609 upsert, 1628 app_config) ; fermer retirerait un droit utilisé → à trancher avec la bascule « tables », pas avant |
| S-FLOTTE-10 | kraftstoff (PR-off-c-02) | une Anfrage d'un téléphone à l'horloge fausse garde l'heure du téléphone (`createdAt`) ; rangement semaine/mois et « Neueste zuerst » faux ; le serveur ne datait rien | banc s-flotte-10 ① | **corrigée derrière AUS** : 20261111422300 (interrupteur `read_from["kraftstoff:server_eingang"]`), bancs ②–⑤ verts ; pas de déclencheur neuf (appel en tête de trg_11, avant le garde trg_15 : sinon la copie périmée du téléphone serait refusée — mesuré) ; aucune écriture refusée. Écran : FAUTE S-FLOTTE-10b → M1.c-kraft |

## Idempotence (relue, sans faute)
kraftstoff_anfrage_einreichen, tankbeleg_einreichen, tankbeleg_pruefen, tankbeleg_baustelle_zuordnen (log_event + request_id) ; material_rueckgabe_einreichen (id déjà là → `schon`) ; ma_fg_antworten (upsert par profil + Schicht). Double envoi = sans effet.

## Chiffres avant/après
- S-FLOTTE-01/08, AN : 10 profils passent de 3 montants + état Kaution à 0 ; 5 profils d'argent et le Mitarbeiter : identiques. AUS : REST identique pour les 16.
- S-FLOTTE-03, AN : l'Einsatzleitung passe de tous les montants à 0 ; les 15 autres rôles identiques. Coût de sa lecture de part : 38 → 130 ms à 370 Ko, 166 → 468 ms à 1,5 Mo (les autres rôles inchangés).

## Migrations (plage 20261111422000–422999)
- 20261111422000_s_flotte_miete_betraege_nur_geldprofile.sql (AUS)
- 20261111422100_s_flotte_kraftstoff_geld_einsatzleitung_maske.sql (AUS) — redéfinit `app_state_eigen_spec_von` (corps de 20261029180600 + une clé) ; aucune autre branche ne la redéfinit (vérifié sur a/lot-*, m1/lot-*)
- 20261111422200_s_flotte_miete_kaution_stand_nur_geldprofile.sql (AUS, exige 422000)
- 20261111422300_s_flotte_kraftstoff_anfrage_server_zeit.sql (AUS) — redéfinit `tankbeleg_doppel_pruefen` (corps de 20261027120000 + un appel en tête), crée `kraftstoff_anfrage_server_zeit` ; rejouable

## Bancs
- src/__tests__/m2-s-flotte/s-flotte-01-miete-betraege-pglite.test.js — 6/6
- src/__tests__/m2-s-flotte/s-flotte-03-einsatzleitung-kraftstoff-geld-pglite.test.js — 5/5
- src/__tests__/m2-s-flotte/s-flotte-08-miete-kaution-stand-pglite.test.js — 4/4
- src/__tests__/m2-s-flotte/s-flotte-10-anfrage-server-zeit-pglite.test.js — 5/5
- les trois ensemble après fusion du train 30 : 15/15, code nu 0

## Interrupteurs
- `app_state_lesematrix['state:material'].scharf` (AUS) — docs/schalter/material-miete-betraege.md (S-FLOTTE-01 et 08)
- `app_config.read_from["kraftstoff:geld_einsatzleitung_maske"]` (AUS) — docs/schalter/kraftstoff-geld-einsatzleitung-maske.md
- `app_config.read_from["kraftstoff:server_eingang"]` (AUS) — docs/schalter/kraftstoff-server-eingang.md

## Messages envoyés (bus)
- DEMANDE à A : comptages prod (20261111T041154Z-M2_s-flotte-A-ge9h) — sans réponse
- INFO à M2.s-droits : numéro 422100 (…-uvwt) ; réponse P023-D1 / fuelwk / tankbelegzuordnung / miroirs (…-ya6z)
- INFO à M2.s-realtime : 422000 gardée non rejouable, sans risque en pose (…-0dn7)
- FAUTE S-FLOTTE-03b → A.u-app2 (…-lu32) ; S-FLOTTE-03c → M1.c-flotte (…-v6dh) ; S-FLOTTE-08b → M1.c-material (…-c9za)

## RENDU (wagon 2) — remplace le wagon 1 (il le contient)
- Branche `m2/s-flotte-1111` @79a7b978e9 (et ce commit de rapport) ; train 30 (@fddbebab1e) fusionné par merge ; `git merge-tree --write-tree` sur origin/coord/train-ecrans-5 : propre.
- Migrations, ordre de pose : 20261111422000, 422100, 422200, 422300 — toutes AUS. Aucun déclencheur ajouté.
- Bancs : `src/__tests__/m2-s-flotte/` 4 fichiers, 20/20 ; avec les bancs du Tankbeleg en double, werkstatt-termin, sha256, c15-38-10, s2-rechte, hygiene-base/c-eventlog : 10 fichiers, 75/75, code nu 0 ; plus les 13 voisins du wagon 1 (verts).
- Rouge ATTENDU, hors de mes fichiers : `w2/m02-manifest-rekonstruktion-pglite.test.js` — lignes « ausstehend » à ajouter par A dans `supabase/baseline/manifest-abweichungen.json` :
  ```json
  "20261111422100": ["funktion:kraftstoff_geld_einsatzleitung_maske_an()", "koerper:app_state_eigen_spec_von(p_gk text)", "koerper:kraftstoff_geld_einsatzleitung_maske_an()"],
  "20261111422300": ["funktion:kraftstoff_anfrage_server_zeit(p_key text, p_wert text)", "koerper:kraftstoff_anfrage_server_zeit(p_key text, p_wert text)", "koerper:tankbeleg_doppel_pruefen()"]
  ```
- Interrupteurs : lesematrix state:material.scharf ; read_from kraftstoff:geld_einsatzleitung_maske ; read_from kraftstoff:server_eingang.
- 422000 (poussée) reste non rejouable : je ne la réécris pas (consigne du chef) ; sans risque en pose (transaction unique, schema_migrations). 422300 (jamais poussée avant) est écrite rejouable.

## RENDU (wagon 1)
- Branche : `m2/s-flotte-1111` — tête : le commit qui porte ce RENDU (`git log -1 origin/m2/s-flotte-1111`).
- Sur `origin/coord/train-ecrans-5` @fddbebab1e (train 30, fusionné par merge) : devant/derrière = 7/0 ; `git merge-tree --write-tree` : propre.
- Fichiers : 3 migrations neuves, 3 bancs neufs, 2 fiches docs/schalter, ce RAPPORT. Aucun fichier partagé touché.
- Bancs joués :
  - `npx vitest run src/__tests__/m2-s-flotte/` → 3 fichiers, 15/15, code nu 0 (après fusion du train 30).
  - 14 bancs voisins (lecture par part, matrice, ordre, manifeste) : 13 verts, 241/242 ; 1 rouge ATTENDU : `src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js` — il exige la ligne « ausstehend » de 422100 dans `supabase/baseline/manifest-abweichungen.json` (hors de mes fichiers → DEMANDE à A) :
    ```json
    "20261111422100": [
      "funktion:kraftstoff_geld_einsatzleitung_maske_an()",
      "koerper:app_state_eigen_spec_von(p_gk text)",
      "koerper:kraftstoff_geld_einsatzleitung_maske_an()"
    ]
    ```
    (422000 et 422200 ne changent que des lignes de réglage : aucun écart de manifeste.) Verts : agenten-migrationen-drei-entscheidungen, droits-fuites/matrix-16, k4/quelle-fehlt-lesematrix, lauf4/wache-sonden-t26, s2/s2-rechte, sans-collision/sc1, umzug/kern-eigen-wache, umzug-d7/d7-schreib-zeile, umzug-u6/d6-ma-eigen, w4/antraege-kraftstoff-ma, w4/k1-eigen-viele-timeout, w4/rls-lesen, w4/w4-reihenfolge-31-32.
- Migrations : 20261111422000, 20261111422100, 20261111422200 — toutes AUS ; ordre de pose 422000, 422100, 422200 (422200 exige 422000). Aucun déclencheur ajouté.
- Interrupteurs : `app_state_lesematrix['state:material'].scharf` ; `app_config.read_from["kraftstoff:geld_einsatzleitung_maske"]`. Bascule AN de P023-D1 seulement APRÈS les écrans (FAUTES 03b, 03c).

## POINT D'ARRÊT (11.11, ordre « tout doit être poussé »)
- FAIT et rendu (wagons 1+2, relus par le chef, rendus à A) : S-FLOTTE-01, 03, 08, 10 corrigées AUS (422000–422300) ; 02, 05, 06, 07, 09 décrites ; 04 retirée. Fautes envoyées : 03b → A.u-app2, 03c → M1.c-flotte, 08b → M1.c-material, 10b → M1.c-kraft.
- RESTE (court) :
  1. S-FLOTTE-05 (lenteur d'écriture de state:fuelreq) : décider seulement quand A aura répondu aux comptages (bus 20261111T041154Z-M2_s-flotte-A-ge9h). Si le blob prod dépasse ~1 Mo : candidats trg_16_teilrecht et trg_95k_anfrage_nummer (mesures ci-dessus, outil `outils/prof.mjs`).
  2. S-FLOTTE-07 (state:fuelwk lu entier par l'Einsatzleitung) : une ligne de lesematrix si M1/s-droits l'ajoutent à P023-D1.
  3. S-FLOTTE-02 (prix d'inventaire dans la part du Mitarbeiter) : attendre une décision.
  4. Lignes « ausstehend » 422100 et 422300 du manifeste : à A (texte dans le RENDU wagon 2).
- COMMENT REPRENDRE : `git checkout m2/s-flotte-1111` ; `npx vitest run src/__tests__/m2-s-flotte/` (20 tests) ; outils d'exploration dans `src/__tests__/m2-s-flotte/outils/` (LISEZMOI.md) ; plage de migrations libre à partir de 20261111422400.

## Wagon 3 (M2.chef-serveur, 11.11 après le 32b) — branche locale `m2/s-flotte-2-1111`, sur a/train-32b-assemblage-1111
- **Base** : le 32b, qui contient le lot J 109100 (geld_sicht).
- **Doublon avec le lot J 109100.** 422000 (montants de la Miete) et 422200 (état de la Kaution) n'ont jamais été posées. Elles SORTENT, avec le banc s-flotte-01 et la fiche material-miete-betraege. Le lot J couvre 422000 en plus large, derrière read_from["geld_sicht.material"].
- **422400 (neuve)** pose seulement ce qui MANQUE au lot J : l'état de la Kaution (miete[].kautionErstattet, et les lignes de journal miete_kaution_*).
  - Elle greffe deux règles, par motif, dans `v_regel` de geld_sicht_abgleichen(), sur le corps en place.
  - Si le motif est absent, elle s'arrête ; si la greffe est déjà faite, elle saute. Sans le lot J, elle est sans objet.
  - Elle reste sous l'interrupteur du lot J. AUS = rien ne change.
- **422100 et c-kraft.** wochenBegruendungSpeichern (src/modules/kraftstoff/repository.js:1192, en prod) écrit `{...S, wochenBegruendungen}` dans state:fuelreq.
  - Aucun chemin de 422100 ne touche wochenBegruendungen ni ausgabeKlassen.
  - Banc s-flotte-03 ④b : à AN, l'Einsatzleitung écrit une Begründung par sa part. La Begründung survit, les montants aussi, et un profil d'argent la relit.
  - app_state_eigen_spec_von n'est redéfinie nulle part ailleurs depuis 20261029180600.
- **Manifeste** : ausstehend 422100, 422300 et 422400.
- **Bancs** : 14 fichiers, 95/95, code 0 ; puis s-flotte-08 ②b (AUS : spec et matrice identiques, abgleichen sans écriture, 16 rôles + MA identiques) : 6/6. NB : 109000 refusée → geld_sicht (#18) BLOQUÉ ; 422400 reste sans effet tant que l'interrupteur est AUS. Ils couvrent lot-j-geld-sicht/*, m2-s-flotte/* (dont s-flotte-08 refait sur le lot J, 5/5), rechte/zurueck-auf-27-10 (3 fichiers), m02, w4, c-eventlog et les versions uniques.
- **Fiche lot J** : docs/schalter/geld-sicht.md (propriétaire lot J) n'est pas touchée. À l'EIN de geld_sicht.material, l'état de la Kaution part aussi : à dire au runbook au moment du RENDU.
- **Ordre de pose** : 422100, 422300, 422400, toutes AUS, après le 32b. Aucun déclencheur ajouté.

## Wagon 33 (M2.chef-serveur, 11.11 18:40Z) — `m2/s-flotte-33-1111`, sur la PROD (coord/train-ecrans-5)
- **Verdict A** train 33 (bus …v986) : 422100, 422300 et 422400 OUI, tous les interrupteurs AUS (geld_sicht.material reste AUS : 109000 est refusée).
- **Branche** : montée sur la prod, qui porte déjà le lot J 109000/109100, et non sur le 32b. On évite ainsi les artefacts de chaîne du 32b. Les fichiers sont ceux de m2/s-flotte-2-1111, sans changement.
- **JAMAIS** : 421910, 421920, 421940, 421960, 422000, 422200 et 426100 sont absentes. Le manifeste porte la section « jamais » pour 4219x0.
