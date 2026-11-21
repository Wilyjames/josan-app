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
| kraftstoff | Tankanfrage → Freigabe → Tankbeleg → Prüfung → Rückzahlung / Lohnabzug | LU EN ENTIER (relève 5). annehmen : sain (droit avant le magasin, notiz exigée, montant absent refusé, seconde Freigabe motivée, mois clos, Aufrechnung seulement si freigeschaltet). ablehnen / ablehnungAufheben (anfrageWiederOeffnen) / belegPruefen + Revision : lus. Défauts → lots ks-anfrage-revision-glocke @949bb213a3 (seit) et ks-anfrage-glocke-weg @28cd6d2e07 (clé AUS kraftstoff:anfrage_glocke_weg_1121) ; ks-pruefung-revision couvert par ks-glocke-wieder @453ce5526b. Rückzahlung / Lohnabzug : CONSTAT M3 (aavi), aucun défaut. |
| fahrgemeinschaft | Vorschlag → Bestätigung → réponse du travailleur → retour ; Handfahrten | LU EN ENTIER (relèves 3 à 5) : Zusage / retrait / Absage / cascade / ronde d'actualité (lots n°84, n°85) ; Vorschlag-Glocke (n°192 + conditions) ; fahrerWechseln (fg-fahrer-abgeloest) ; Aufheben et Handfahrten : sains (lignes (b) ci-dessus). |
| fahrgemeinschaft | cloche « Fahrgemeinschaft möglich » (fg-vorschlag) quand la proposition est tranchée (n°188) | défaut → lot fg-vorschlag-glocke @5ca4fadb9b (relève 5), EMPILÉ sur n°85 @a229a24022 : retrait sous clé neuve AUS fahrgemeinschaft:vorschlag_glocke_weg_1121 ; bancs KV 17/17 + PGlite tables 3/3 |
| fahrgemeinschaft | (b) fahrerWechseln → cloche « du fährst nicht mehr » à l'ancien conducteur | défaut → lot fg-fahrer-abgeloest-glocke @c65b5babd3 (relève 5, EMPILÉ sur 1dfa15db15) : réémission identique restait LUE ; seit ajouté, sans clé |
| fahrgemeinschaft | (b) bestaetigungAufheben / ablehnungAufheben | lu : sain — motif exigé, mois clos gardé, ablehnungAufheben rejoue les collisions et retire fg-abgelehnt ; cloches meldeTeilnehmer sans id fixe (chaque geste sonne) |
| fahrgemeinschaft | (b) Handfahrten einsteigen / aussteigen | lu : sain — doublon refusé, place pleine refusée, descente fantôme refusée, mois clos gardé ; cloche handwegGlocke (sous fahrgemeinschaft:handfahrten_ma, an en prod) une PAR geste (stamp) : « ein, aus, ein » sonne deux fois. Constat : aendern / loeschen d'une Handfahrt ne préviennent pas l'équipage — comportement d'origine, pas changé |
| geraet | Berechtigungen de l'appareil | lu : sain ; pas un circuit Disposition ↔ travailleur |
| pwa | mise à jour | lu : sain |
| pwa / hors ligne | gestes de terrain hors ligne (panne, Schaden, Tankbeleg) | LU (relève 5) : Schaden hors ligne = refus honnête « Keine Verbindung zum Server — bitte Internet prüfen und erneut versuchen. » (fehler:klartext_breit an), formulaire gardé, rien perdu ; panne = écriture du magasin, file standard ; Tank : Anfrage et Beleg gardés en file et resservis au rechargement (mesure 66b), quittance « Offline gespeichert … » (kraftstoff:offline_wartet_netz = ein). Défaut → lot leiste-fahrten-name @04434acf22 (« Fahrten » au lieu de state:fahrgemeinschaft dans la Leiste). |
| datencenter, diagnose | ce qui touche ces circuits | LU (relève 5) : Tankbelege (toutes les pages, belegEinreichen et belegErgaenzen écrivent dateien[]), pièces des Anfragen, Fahrzeug-Dokumente (TÜV), Übergabe-Protokolle : entrent au centre. Défaut → lot dc-protokoll-widerrufen @7227a6be43 (PV révoqué listé comme valide). Constat sans lot : les photos de Schaden et les Bußgeldbescheide (fuhrpark.ereignisse) n'entrent pas au centre — périmètre du centre, pas une rupture. Diagnose : nomme les clés par kollisionsText (même lot leiste-fahrten-name). |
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

n°190 (TEXTE FIGÉ M3 rh4a point 2) — Tank « Beleg verloren » → avertissement « Achtung: Abzug vom Lohn » (case obligatoire, bouton actif case cochée, Abbrechen) sous clé neuve AUS kraftstoff:beleg_verlust_warnung_1121 : ÉCRIT, m8/nuit-beleg-verlust-warnung-1121 @4416f9d09e sur N2 2fa30c8c64 (rouge 0abceefdfd). Aucune écriture lohn nouvelle.

Suite 21.11 (réécritures et cloches VIVANTES) :
- R6 (n°4) : ABSORBÉ derrière lohn_nachweis_festsatz_zeile (AUS en prod ; vert 4/4 clé AN) — aucun lot.
- R10 (n°6) : « Zeiten bestreiten », clé zeit:ist_bestreiten_1121 AUS — m8/nuit-r10-t05-nachmeldung-1121 @d830e072f4 (aw8p).
- n°190 pose : m8/nuit-pose-beleg-verlust-1121 @23437c7f83 poussée avant le contre-ordre, REMPLACÉE par la pile M6 ; lot avancé à 452b95db2c (classe 44 px).
- n°160 : cloche fz-anfrage retirée à la réponse, clé fuhrpark:anfrage_glocke_weg_1121 — @a5aa994860 (pp5b).
- n°142 : cloche contraire de la paire Fahrzeug/MA, clé fuhrpark:glocke_gegenteil_zurueck_1121 — @3c9c73d0ee, EMPILÉ sur n°160 (pp5b).
- n°88 : kv.sendeAlle efface l'accusé d'une cloche changée, sans clé — @9201da8146 (kek1).
- Anciens réouverts (11:30Z) : n°113 ABSORBÉ (0924781959, PT409) ; n°115 ABSORBÉ derrière lohn:teamleiter_lesen (AUS, allumage G3) ;
  n°114 vws-zeile-2 @44ebc04d62 (lohn:vws_zeile_eingabe_1121) ; n°112 T-12 @7e08abc873 (assistent:handbuch_deutsch_titel_1121).
- n°55 suite (12:54Z) : ABSORBÉ — mitarbeiter_entfernt déjà journalisé (verwaltung/repository.js:1263 e313aaff9d ; StammdatenSchirm.jsx:488 d03f5114bd) ; invisible tant que verlauf:ganz=aus. RENDU l11k.
- n°54 recalé v8f (17:37Z) : @84f1657e98 sur m6/pile-v8f2-1121 @32f7553eb4, migration 20261121030000 md5 363be0ed (non posée).
- n°54 v8f4 (17:42Z) : @ea7133f8f1 sur m6/pile-v8f4-1121 @5d283b09e5 — REMPLACE -v8f-1121 @84f1657e98 (base v8f2, abandonnée).
- n°188 E nom (18:25Z) : @4c9b499aca sur v8f4 @c402e8e0cb, rueckzugAbspielen{zurueckziehen→ruecknehmen}, banc-spielen 165/165 ; szenario.28 6.2 rouge déjà sur la base.
