T16 « Verteilung übernehmen » : poussé, `m10/zw-verteilung-1204` @a611b3562dc496e167c01a613626b171548e50ea (base dd777fc7c = intégration 3 + train14). `merge-tree` contre origin/m3/train14-1204 propre.

## Clés, migration, chemin d'écriture
- Clés AUS : serveur `netz:verteilung_1204`, client `zwilling:verteilung_1204`. Fiche `docs/schalter/zwilling-verteilung-1204.md`, ETAT-CIBLE.json/.md complétés.
- Migration `20261204200500_netz_verteilung.sql` : objets neufs seulement (table `netz_verteilung_versionen` + 10 fonctions), aucune fonction du moteur redéfinie, 0 DELETE. Inverse `supabase/rollback/20261204200500_netz_verteilung_inverse.sql`. Manifeste 0 écart.
- Écriture : `netz_verteilung_uebernehmen(vorschlag, grund, stand, simulation)`, Leitung seulement ; liste fermée figée côté serveur, copie client identique à l'octet (banc). Écrit uniquement par les portes existantes `tagesbericht_stamm_schreiben`, `tagesbericht_ablauf_schreiben` (version +1 par Ablauf), `tagesbericht_auftrag_abteilung_setzen` ; trace dans `netz_verteilung_versionen`.
- Retour : `netz_verteilung_zurueck(version, grund)` = dernière version seulement, PT409 si changement depuis, contrôle du retour à l'état « avant ».
- Abläufe en cours : gardent leur copie. Le jumeau n'écrit rien.
- Einstufung : les lignes `netz_schutz_klassen` des étapes déplacées passent au nouveau fingerprint avec la même classe ; `netz_reglage_schutz` ni appelée ni modifiée. (A4 a choisi plus prudent : la classe ne voyage que si la porte est ouverte — voir FUSION.md.)

## Comptes avant → après (jumeau = analyse)
- Einsatzleitung : étapes 38 → 27 ; Abläufe 35 → 26 ; cascades 141 → 84 (16,8 % → 10,0 %) ; absence totale 63 → 44 étapes bloquées ; absence deux semaines 58 → 37 en attente.
- Fuhrpark : 20 étapes. Personal & Lohn : inchangé.
- Banc pglite (Übernehmen) : 14 Abläufe, 18 étapes, 19 classes, 9 Aufgaben « Entfällt ab » + 2 neuves, Vertretungen, P2.

## Bancs
- zwilling-verteilung-1204 13/13 ; -aus 3/3 ; -pglite 15/15 ; -browser vert (390/1280, clair/sombre, 0 débordement, ≥ 44 px, AA hors dialogue Bestätigen commun).
- Rejeux verts : netz-reglage-1203, netz-reglage-schutz-1204, netz-echt-schutz-1202, katalog, zwilling-lernen-1203(+aus), zwilling-qv2-entlastung-1203(+aus,+pglite), l5b/paie-unveraendert, audit-schirm-rendu, zwilling-rejeu-reglage-1203-aus.
- netz-p4-paie-luecken vert après reformulation d'un `grund` (mot « Kosten » dans S17, client et serveur).
- Build vert, 140 assets.
- Rejoué par M10 (ancien conteneur) : aus + jumeau 16/16.
- Rouges hérités de la base : vertretung-pglite (sans 20261204300000) ; t12-etat-cible-pglite (`zwilling:eskalation_1204` absente d'ETAT-CIBLE.json).

## Mesures
Übernehmen pglite < 1 s ; Chromium : Anzeigen 69–110 ms, Simulieren (sans appel serveur) 231–299 ms, Übernehmen 50–138 ms ; rendu replié : 0 appel.

## Limites
Vier-Augen → GF seulement tracé ; étapes déplacées perdent `aufgabe_id` ; signal `fahrt_nach_planaenderung` non déplacé ; Fristen des Aufgaben non reportées ; steuer/rechnungswesen sans titulaire → « ohne_inhaber » ; Zurücksetzen « à l'octet » = contenu (compteurs, dates, lignes archivées restent).

## Questions
1. Classes cibles de la U-liste (plan pour material_verlust#2, mietmaterial#3, tank_kontrolle#2 ; frei pour material_qr#3) : à confirmer.
2. Étendre le garde personal_lohn aux Vertretungen (V06/V07) ?
3. Étapes déplacées dans des Abläufe classés paie : classe jugée sur la ligne de l'étape — à valider (le moteur applique de toute façon la classe la plus stricte de l'Ablauf).
