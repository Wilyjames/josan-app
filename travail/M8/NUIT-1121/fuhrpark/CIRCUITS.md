# M8.fuhrpark — circuits (nuit 20→21.11) — mis à jour 2026-11-21T03:00Z (relève 3)
Bases : 5e218490a6 (lot 1), puis 3858760959. Interrupteurs : cartes 1121T0003Z du bus.

| module | circuit | état |
|---|---|---|
| fuhrpark | Schaden / Unfall / Panne du travailleur → cloche Fuhrpark → statut → retour au travailleur | défaut → lot schaden-fg-fahrer (RENDU yzjb + qnem) ; le reste lu : sain |
| fuhrpark | Zuweisung / retrait d'un véhicule → cloche du travailleur | défaut → lot fz-zuordnung-glocke @90db33de18 (RENDU sqfm + banc PGlite tables pz5y) |
| fuhrpark | Schaden d'un jour passé, mois clos (monatsWache) | non corrigé — décision (NOTES.md n°1) |
| fuhrpark | cibles des cloches contre les vues des profils (roles.js) | vérifié sain |
| fuhrpark | Übernahme / Rückgabe (Protokoll, QR) | lu. DÉFAUT NON CORRIGÉ (gz8t) : reprise par QR d'un véhicule attribué à un collègue — le serveur refuse 42501 les deux cloches au conducteur précédent (fz-protokoll-ma-vorher, fz-entzug) ; banc PGlite rouge : defauts/qr-uebernahme-vorheriger-fahrer-ROUGE.test.js ; remède = lot serveur (migration), proposé. Le reste (PV, Widerruf, Zweitwagen, cloches par PV à id unique, envois en tâche de fond) : sain |
| fuhrpark | Fahrzeug-Anfrage (demande du travailleur → réponse du Fuhrpark → cloche au travailleur) | lu : le circuit tient. Constat (gz8t) : la cloche fz-anfrage:<id> du Fuhrpark n'est jamais retirée à la réponse (aucun zurueckziehen dans le module hors sentinelles) — non corrigé, à décider |
| fuhrpark | Fristen : TÜV (FuhrparkWaechter), Führerschein-Wächter, besoin véhicule (bedarfGlocke) | lu : sentinelles à soll + raeumeAuf, elles sortent ; sain |
| fuhrpark | Bußgeld → Lohnabzug (abzugTuer.js ↔ lohn/fuhrparkAbzug.js) | lu, CONSTAT seul (paie, M3) : proposer → cloches Lohn + travailleur → le Lohn tranche (retire sa cloche, prévient travailleur et Fuhrpark) : tient. Constat : quand le FUHRPARK retire sa proposition (abzugZurueckziehen), la cloche « Lohnabzug prüfen » du Lohn (fp-lohnabzug:<id>) n'est pas retirée ; et ces cloches sont attendues (await) par le geste (règle du train n°1). Pas encore envoyé à M8 en DEMANDE M3 |
| fuhrpark | Team-Sicht (fzteam) | lu : lecture seule par la RPC team_fahrzeuge_lesen (son équipe de la semaine, sans numéro de permis) ; sain |
| kraftstoff | Chat du Tankbeleg (Manager ↔ Mitarbeiter) | défaut → lot ks-chat-glocke @220c74677a (RENDU i70m + banc PGlite tables pz5y) |
| kraftstoff | bouton « Zurücknehmen » du fil (décision M6 56dn) | lot ks-chat-zuruecknehmen @b38d57fcde (RENDU adup), clé neuve AUS, chaîne LAUF 4 à 0, 18 captures. ÉCART : pas de bouton chez le Mitarbeiter |
| kraftstoff | chatZuruecknehmen côté Mitarbeiter | défaut → complément du lot ks-chat-zuruecknehmen @c583e1c334 (relève 3) : la porte relit le serveur et refuse (PGlite 3 rouges → 8/8), sous la clé du bouton. Reste : lot serveur (droit du Mitarbeiter de marquer son message), pas cette nuit. Constat annexe : sa saisie refusée reste dans la file du poste (sGet la lui ressert) |
| kraftstoff | clé konto_verwaist_1119 | R9 local PASS (RENDU 4c11) |
| kraftstoff | Tankanfrage → Freigabe → Tankbeleg → Prüfung → Rückzahlung / Lohnabzug | PAS ENCORE LU (seulement : les cloches à id fixe ci-dessous, et les dates — noon-UTC, saines) |
| fahrgemeinschaft | Vorschlag → Bestätigung → réponse du travailleur → retour ; Handfahrten | PAS ENCORE LU en entier (lu : empfangBestaetigen / empfangZurueckziehen, les retraits de cloches zieheZurueck, les 2 ids ci-dessous) |
| geraet | Berechtigungen de l'appareil | lu : sain ; pas un circuit Disposition ↔ travailleur |
| pwa | mise à jour | lu : sain |
| pwa / hors ligne | gestes de terrain hors ligne (panne, Schaden, Tankbeleg) | PAS ENCORE LU |
| datencenter, diagnose | ce qui touche ces circuits | PAS ENCORE LU |
| (hors périmètre) | netz:app_config_wache | ENQUÊTE rendue (u5m6) |

Jours UTC / Berlin (relève 2) : dans fuhrpark, kraftstoff, fahrgemeinschaft, geraet, pwa, les 4 seuls « toISOString().slice(0,10) » sont du calcul de calendrier ancré à midi UTC — sains ; « aujourd'hui » passe par heuteIso / berlinTag.

## LES 5 CLOCHES À ID FIXE — JUGÉES (famille « réémission identique = reste LUE », kv.sende et glocke_senden)
| id | où | jugement |
|---|---|---|
| fz-tuev-anfrage:<fz> | kraftstoff/repository.js:497 (Anfrage refusée, TÜV périmé → Fuhrpark) | VOULU, sain : le texte porte le nom du demandeur et la date ; le même homme qui réessaie ne re-sonne pas (pas de spam), un autre homme sonne |
| ks-pruefung-revision:<beleg> | kraftstoff/repository.js:2270 (« Dein Tankbeleg wird erneut geprüft », texte = le motif seul) | DÉFAUT (rare) : une 2e réouverture de la même Prüfung avec le même motif ne sonne pas chez le travailleur. Remède : un champ de plus (instant de l'acte), comme fz-zuordnung — pas de clé. NON ÉCRIT |
| ks-tankbeleg-zurueck:<beleg> | kraftstoff/repository.js:1100 (Tankbeleg restauré → Kraftstoff ; texte = montant + motif) | DÉFAUT (très rare) : supprimé puis restauré deux fois avec le même motif. Même remède, même lot que le précédent. NON ÉCRIT |
| fg-empfang:<fg>:<wer> | fahrgemeinschaft/repository.js:1268 (« Mitfahrer bestätigt » → conducteur) | DÉFAUT (plausible) : le passager dit « ich komme », retire sa Zusage (cloche « Zusage zurückgezogen », autre id), puis redit « ich komme » → cloche identique, reste LUE : le conducteur croit qu'il ne vient pas. Remède : champ de plus (l'heure de la Zusage). NON ÉCRIT. Attention : cloche d'un Mitarbeiter à un collègue, le serveur rédige titre et texte (glocke_kollegen_sachverhalt) ; « daten » vient de l'envoi → le champ de plus doit suffire, à PROUVER en PGlite tables |
| fg-ausfall:<fg>:<ma> | fahrgemeinschaft/repository.js:1478, 1769, 1777 (conducteur tombé / Schicht stornée → équipage) | DÉFAUT (plausible) : même FG, le conducteur tombe, est remplacé, retombe → même texte, reste LUE ; fgProblemGlockenIds ne retire pas cet id à la résolution. Remède : champ de plus (instant du problème) ou retrait à la résolution. NON ÉCRIT |
Lots à écrire par la relève : « fg-glocke-wieder » (fg-empfang + fg-ausfall) et « ks-glocke-wieder » (ks-pruefung-revision + ks-tankbeleg-zurueck) : banc KV rouge, banc PGlite tables rouge (modèle : src/__tests__/m8-nuit-1121/*-tabellen-pglite.test.js des branches fz-zuordnung et ks-chat), correctif d'un champ, aucune ligne déplacée.

Balayage de nuit de la 1re session (horloge figée 23:30Z) : fuhrpark, geraet, pwa, kraftstoff, fahrgemeinschaft : verts.
