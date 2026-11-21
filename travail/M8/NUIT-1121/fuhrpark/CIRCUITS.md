# M8.fuhrpark — circuits (nuit 20→21.11) — mis à jour par la relève 4 (voir l'historique du bus)
Bases : 5e218490a6 (lot 1), puis 3858760959. Interrupteurs : cartes 1121T0003Z du bus.

| module | circuit | état |
|---|---|---|
| fuhrpark | Schaden / Unfall / Panne du travailleur → cloche Fuhrpark → statut → retour au travailleur | défaut → lot schaden-fg-fahrer (RENDU yzjb + qnem) ; le reste lu : sain |
| fuhrpark | Zuweisung / retrait d'un véhicule → cloche du travailleur | défaut → lot fz-zuordnung-glocke @90db33de18 (RENDU sqfm + banc PGlite tables pz5y) |
| fuhrpark | Schaden d'un jour passé, mois clos (monatsWache) | non corrigé — décision (NOTES.md n°1) |
| fuhrpark | cibles des cloches contre les vues des profils (roles.js) | vérifié sain |
| fuhrpark | Übernahme / Rückgabe (Protokoll, QR) | défaut (gz8t) → LOT SEUL n°54 qr-uebernahme-glocke @8abbc76d82 (RENDUS qf0r + zetw) : migration 20261121030000 LIVRÉE, non posée ; fait « fuhrpark », DERNIER conducteur seulement (verdict CTRL) ; PGlite 25/25. Le reste : sain |
| fuhrpark | Fahrzeug-Anfrage (demande du travailleur → réponse du Fuhrpark → cloche au travailleur) | lu : le circuit tient. Constat (gz8t) : la cloche fz-anfrage:<id> du Fuhrpark n'est jamais retirée à la réponse (aucun zurueckziehen dans le module hors sentinelles) — non corrigé, à décider |
| fuhrpark | Fristen : TÜV (FuhrparkWaechter), Führerschein-Wächter, besoin véhicule (bedarfGlocke) | lu : sentinelles à soll + raeumeAuf, elles sortent ; sain |
| fuhrpark | Bußgeld → Lohnabzug (abzugTuer.js ↔ lohn/fuhrparkAbzug.js) | lu, CONSTAT seul (paie) : envoyé en DEMANDE POUR M3 (7kb0) — cloche « Lohnabzug prüfen » jamais retirée quand le Fuhrpark retire sa proposition ; cloches attendues par le geste. Rien n'est codé, attend le OUI de M3 |
| fuhrpark | Bußgeld → Lohnabzug : cloche « Lohnabzug prüfen » morte + gestes qui attendent (n°91, OUI de M3 607w) | défaut → lot fz-abzug-glocke @054a4b51fd (relève 5, base N2) : retrait sous clé neuve AUS fuhrpark:abzug_glocke_zurueck_1121, cloches en file de fond ; KV 13/13 + PGlite tables 2/2 ; module lohn non touché |
| fuhrpark | Schaden / Unfall melden : les Fahrten saisies à la main comptent comme « véhicule utilisé » (n°178, décision 8A) | lot schaden-handfahrt @6532d6f7ec (relève 5), EMPILÉ sur le n°5 @0cc6512497 : clé neuve AUS fuhrpark:schaden_handfahrt_zaehlt_1121 au client ET au serveur ; migration 20261121051500 EN FICHIER (garde md5, registre « ausstehend »), jamais jouée ; chaîne LAUF 4 à 0 |
| fuhrpark | Schaden / Unfall melden : jour d'un mois clos (n°179, décision 9A) | MESURÉ (fuhrpark/MESURE-179.md) puis lot schaden-monat-zu @8c0af790ac (relève 5), EMPILÉ sur le n°178 @6532d6f7ec : accepté avec avertissement sous clé neuve AUS fuhrpark:schaden_monat_zu_warnung_1121 ; aucune écriture de paie, aucune migration ; chaîne LAUF 4 à 0 |
| fuhrpark | Team-Sicht (fzteam) | lu : lecture seule par la RPC team_fahrzeuge_lesen (son équipe de la semaine, sans numéro de permis) ; sain |
| kraftstoff | Chat du Tankbeleg (Manager ↔ Mitarbeiter) | défaut → lot ks-chat-glocke @220c74677a (RENDU i70m + banc PGlite tables pz5y) |
| kraftstoff | bouton « Zurücknehmen » du fil (décision M6 56dn) | lot n°27 ks-chat-zuruecknehmen @dbe2bae231 (RENDUS adup + hjr6 + ejbd) : bouton sous clé neuve AUS ; la porte relit le serveur et refuse si rien n'est gardé ; relecture bornée à 4 s |
| kraftstoff | chatZuruecknehmen côté Mitarbeiter | corrigé côté porte (n°27 @dbe2bae231, PGlite 8/8). Reste : lot serveur (droit du Mitarbeiter de marquer son message), pas cette nuit. Constat annexe transmis : sa saisie refusée reste dans la file du poste (sGet la lui ressert) |
| kraftstoff | clé konto_verwaist_1119 | R9 local PASS (RENDU 4c11) |
| kraftstoff | portes du Mitarbeiter sur state:fuelreq depuis un écran périmé (MESURE (b) du n°66) | MESURÉ, banc seul @0307ae6ee0 (m8/nuit-fuelreq-portes-mesure-1121) : aucune chute muette par 6 portes × 3 voies ; 9 écarts nommés (tunnel refusé au retour ×7, « Kollision (veraltet) » brut à l'écran mais gardé au retour ×2) — fuhrpark/fuelreq-portes-mesure/MESURE-66b.md |
| kraftstoff | texte interne « Kollision (veraltet): state:fuelreq » dans les toasts Tank du Mitarbeiter | défaut → lot tank-kollision-text @b6613f61e8 (relève 5, EMPILÉ sur N2 2fa30c8c64) : phrase en clair sur les 5 portes d'écriture, « Beleg verloren » gardé = phrase d'attente ; texte seul, sans clé ; chaîne LAUF 4 entière à 0 |
| kraftstoff | Tankanfrage → Freigabe → Tankbeleg → Prüfung → Rückzahlung / Lohnabzug | PAS ENCORE LU en entier (relève 4 : lus pour la mesure — einreichen, belegEinreichen, belegErgaenzen, belegverlustErfassen, anfrageKorrigieren, maNachtraeglich ; reste : annehmen / ablehnen / ablehnungAufheben, belegPruefen + Revision, Rückzahlung, Lohnabzug en constat) (seulement : les cloches à id fixe ci-dessous, et les dates — noon-UTC, saines) |
| fahrgemeinschaft | Vorschlag → Bestätigung → réponse du travailleur → retour ; Handfahrten | lu en partie (relève 3) : Zusage / retrait / Absage / cascade d'annulation / ronde d'actualité. Défauts → lot n°84 fg-glocke-wieder @60de6ea1c8 (RENDU yhvz) ; n°85 les gestes ATTENDAIENT leurs cloches → lot fg-glocke-hintergrund @a229a24022 (variante B, file ordonnée bornée à 4 s ; RENDU relève 4, détail : fuhrpark/fg-glocke-hintergrund/RENDU-85-detail.md). Vorschlag → Bestätigung par la Disposition : LU (relève 4) — défaut PROUVÉ, NON CORRIGÉ : la cloche « Fahrgemeinschaft möglich » (fg-vorschlag:<profil>:<jour>:<baustelle>) n'est jamais retirée quand la proposition est bestätigt / abgelehnt → banc ROUGE @branche m8/nuit-fg-vorschlag-glocke-1121 (EMPILÉ sur a229a24022), correctif à écrire sous clé neuve. PAS ENCORE LU : Fahrerwechsel, Handfahrten |
| fahrgemeinschaft | cloche « Fahrgemeinschaft möglich » (fg-vorschlag) quand la proposition est tranchée (n°188) | défaut → lot fg-vorschlag-glocke @5ca4fadb9b (relève 5), EMPILÉ sur n°85 @a229a24022 : retrait sous clé neuve AUS fahrgemeinschaft:vorschlag_glocke_weg_1121 ; bancs KV 17/17 + PGlite tables 3/3 |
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
Lots ÉCRITS par la relève 3 : n°84 fg-glocke-wieder @60de6ea1c8 (fg-empfang + fg-ausfall) et ks-glocke-wieder @453ce5526b (ks-pruefung-revision + ks-tankbeleg-zurueck, EMPILÉ sur dbe2bae231) — bancs KV + PGlite tables rouges → verts, un champ de plus, aucune ligne déplacée.

Balayage de nuit de la 1re session (horloge figée 23:30Z) : fuhrpark, geraet, pwa, kraftstoff, fahrgemeinschaft : verts.
