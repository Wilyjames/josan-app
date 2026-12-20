# AUTO-GELD · Inventaire 14.12.2026 — Geld hors paie (clé `autopilot:geld_1214`)

Sources : KATALOG-1213.json (d = geld, m = kraftstoff ; actions et entscheidungen Kraftstoff/LN-Rechnungen/Statistik), code `src/modules/kraftstoff/**`, migrations Kraftstoff/Lexoffice. Aucune ligne `eig=true` dans le domaine geld du catalogue.
Légende : **A** = devient automatique (lot indiqué) · **D** = automatique après délai d'opposition (24 Std. = `einspruch_stunden` du Netz) · **H** = reste humain · **déjà** = déjà automatique aujourd'hui.

| # | Endroit | Ce qui attend | Décision | Pourquoi |
|---|---|---|---|---|
| 1 | Kraftstoff › Lexoffice « An Lexoffice freigeben » (8045d199e3) | clic par unité | **D — lot 1 (fait)** | part chez un tiers ; annoncé à l'entrée, rappelé 24 Std. avant, libéré seul après 72 Std. (3 Tage, décision de la propriétaire) sans Einspruch ; jamais avant la vérification d'avance si elle est allumée |
| 2 | Lexoffice « Erneut freigeben (nach Fehler) » (40c6b3ec01) | clic après « aufgegeben » | A — lot 2 (une relance par jour, plafonnée, seulement erreurs passagères 5xx/réseau ; 4xx reste H) | réessayer = même envoi (voucher_nummer unique) |
| 3 | Lexoffice « Bereits in Lexoffice : erledigt / doch senden » (0f46565212) | choix | « erledigt » A si montant + date + nom identiques ; sinon H (kraftstoff) | « doch senden » crée un doublon possible |
| 4 | Lexoffice « Mit Lexoffice abgleichen » (66067d9a10) | clic | **A — lot 2 (fait)** : job serveur quotidien `geld-lexoffice-auto-abgleich` (20261214160100) | lecture seule chez Lexware |
| 5 | Kraftstoff › Belege « Erinnern (Tankbeleg fehlt) » (cdb5495638) | clic | **déjà** (relances serveur 3/7/14 j., `ks_beleg_mahnungen_fuehren`) ; le clic manuel **H** | le clic manuel monte un cran qui mène au Lohnabzug = paie |
| 6 | Kraftstoff › Anfragen « Nachfassen » (72cc838e64) | clic | A — lot 2 (rappel au profil Kraftstoff après N Std., plafonds de cloches) | ne décide rien |
| 7 | Anfrage annehmen & senden (6c57baae85) | clic, montant = Vorschlag | A — lot 3 si aucun Warnhinweis, montant = Vorschlag ± tolérance, une seule Freigabe par Schicht ; sinon H (kraftstoff) | argent versé au MA ; voie du magasin KV `state:fuelreq`, à faire par la RPC existante |
| 8 | Trotz Hinweis / zweites Mal freigeben, Abweichung begründen, Ablehnen, Teil-Tage | jugement | H (kraftstoff) | décision avec motif obligatoire |
| 9 | Anfrage : Schicht findet nicht statt (18e7c8b808) | décision | A — lot 3 : Anfrage non encore payée → « erledigt, Schicht entfallen » ; déjà payée → voir #12 | réversible avant paiement |
| 10 | Tankbeleg prüfen : OCR übernehmen (e53e959e43) | clic | A — lot 3 si OCR = saisie MA (montant, date) ; sinon H | réversible (Prüfung wieder öffnen) |
| 11 | Zuordnung Tankbeleg → Baustelle « Alle Vorschläge übernehmen » (46a4140237, c26ee8a6e7) | clic | **A — lot 2 (fait)** : pris seul à l'ouverture de l'écran, réservé au serveur (20261214160100) | réversible (aufheben) ; jamais repris après un aufheben |
| 12 | Rückzahlung anfordern (ac9cd2e42d) | clic | D — lot 3 (demande au MA après 24 Std.) | part chez le MA ; l'erledigen « mit Lohn aufgerechnet » reste H (paie) |
| 13 | Rückzahlung erlassen, fehlendes Geld buchen, Aufrechnung, **Vom Lohn abziehen**, Belegverlust, Buchung zurücknehmen | décision | **H** | paie ou jugement sur une personne (Lohnabzug = paie) |
| 14 | Doppelter Tankbeleg (c4c6b2532b) | choix | H (kraftstoff) | risque de double paiement |
| 15 | Verbrauch : Begründung der Woche, Auszahlung ohne Fahrt zuordnen | écriture | H ; « Abgelaufene Wochen archivieren » (83b5d9f4a8) **A — lot 2 (fait)**, réservé au serveur | archivage = figer, réversible côté dossier |
| 16 | LN-Management « RE setzen », « Rechnung zuordnen », « Zahlungseingang » | clic | domaine AUTO-LN (Rechnungen ↔ LN) — rien ici, sauf Zahlungseingang depuis l'import Rechnungsausgang (A — lot 3, à voir avec AUTO-LN) | partage avec AUTO-LN |
| 17 | Statistik › Rechnungen « Leistungszeitraum übernehmen » (9d24602c08), Kosten-Zuordnung Vorschlag (5ded9fb1ae) | clic | **H — retiré (DOK, 14.12)** : le Vorschlag compte déjà dans les montants (geld.js:342-349, statistik/logic.js:444-447) ; confirmer seul figerait la Baustelle | voir travail/AUTO-GELD/DOUBLONS-1214.md |
| 18 | Ablauf « Offene Ausgangsrechnung : Verfolgung und Mahnung » (6aefe17cc1) | Leitung startet | D — via le moteur du Netz (AUTO) : rappel interne A ; Mahnung au client D 24 Std. | part chez un client ; pas de deuxième moteur |
| 19 | Fuhrpark « Rechnung anhängen und an die Leitung senden » | clic | domaine AUTO-RES | — |
| 20 | Lohn › Büro « Rechnungsausgang importieren » | import mensuel | H | fichier externe, écran Lohn (intouché) |

Plafond de la zwilling_autonomie_grenze : `domaene = 'geld'` → 3 (20261214110000). Le lever sous la clé est du ressort de la fonction partagée : à décider avec AUTO / Z1 (une seule redéfinition).
