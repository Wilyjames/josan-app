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
| S-FLOTTE-01 | material / Miete | le serveur envoie `miete[].preis/endkosten/nebenkosten[].betrag` (+ journal) aux 10 profils Dispo que l'écran prive des euros (MIETE_GELD_ROLLEN) ; contraire à la décision n°34 | banc ① rouge-avant | **corrigée derrière AUS** : migration 20261111422000, fiche docs/schalter/material-miete-betraege.md ; bancs ②–⑥ verts |
| S-FLOTTE-02 | material | la part du Mitarbeiter (`app_state_ma_material_sicht`) garde `inventar[]` entier : `preis`, et tout champ libre d'un article (ex. lieferant, einkaufspreis s'ils existent) | essai pglite | à instruire : le Wortlaut ne tranche pas le prix d'inventaire ; pas de montant de Miete (décision 34 respectée) |
| S-FLOTTE-03 | kraftstoff (P023-D1) | Einsatzleitung : ne lit pas `state:fuelreq` entier (lesematrix kraftstoff.bearbeiten|lohn.betraege_lesen) ; sa part Dispo retire les € des autres dans bewegungen/lohnabzuege/rueckzahlungen/konten — reste à prouver `anfragen[].betragVorschlag/betragFreigegeben`, transaktionen, belege | lecture du spec | en cours |
| S-FLOTTE-04 | fuhrpark / fahrgemeinschaft | miroir KV : `kvs_fuhrpark` (fuehrerscheine objet attendu, tableau lu) et `kvs_fahrgemeinschaft*` (objet attendu à la racine) tombent en `kv_spiegel_fehler` 22023 selon la forme du blob | essai pglite | à vérifier contre la forme réelle des blobs (DEMANDE à A envoyée) |
| S-FLOTTE-05 | perf | écriture `state:fuelreq` linéaire en taille : 23 ms à 74 Ko, 146 ms à 740 Ko, 299 ms à 1,5 Mo, 769 ms à 3,7 Mo ; ~12× dû aux déclencheurs (sans déclencheur : 23 ms à 1,5 Mo). Plus chers : trg_16_teilrecht 62, trg_95k_anfrage_nummer 56, trg_11_tankbeleg_doppel 36, trg_17_lohnabzug_monat 32, trg_15t_werkstatt_termin 31 ms. state:material : 50 ms à 620 Ko | mesure pglite | dépend de la taille prod (DEMANDE à A) |
| S-FLOTTE-06 | index | 33 clés étrangères des tables flotte/matériel sans index (created_by, datei_id, mitarbeiter_id …) | catalogue | basse priorité tant que ces tables restent vides en prod |

## Chiffres avant/après
- S-FLOTTE-01, interrupteur AN : 10 profils passent de 3 montants de Miete lus à 0 ; 5 profils d'argent et le Mitarbeiter : identique. AUS : identique pour les 16.

## Migrations (plage 20261111422000–422999)
- 20261111422000_s_flotte_miete_betraege_nur_geldprofile.sql (AUS)

## Bancs
- src/__tests__/m2-s-flotte/s-flotte-01-miete-betraege-pglite.test.js — 6/6, code nu 0

## Interrupteurs
- `app_state_lesematrix['state:material'].scharf` (AUS) — docs/schalter/material-miete-betraege.md

## Demandes en cours
- À A (bus 20261111T041154Z-M2_s-flotte-A-ge9h) : comptages prod (tailles des blobs, lignes par table, kv_spiegel, material_miete_zeilen_an).

## POINT D'ARRÊT
S-FLOTTE-01 livrée AUS et verte. Suite : S-FLOTTE-03 (P023-D1, banc Einsatzleitung sur state:fuelreq et state:fuhrpark), puis S-FLOTTE-04/05 selon les comptages de A.
