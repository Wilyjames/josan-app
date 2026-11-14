# Train 43 — allumages et gestes, liste préparée par CTRL (ORGANISATION-PARALLELE § 7)

Créé 2026-11-14T10:59Z. Source : travail/M4/plan/registre/TRAIN-43.txt (53 lignes). Règle : un à la fois, staging → prod ; avant chaque prod CTRL confirme (1) captures nav37 AUS/EIN 390/1440 clair/sombre 0 défaut (ou « aucun écran » prouvé par grep), (2) prérequis PLAN-2 § 4 / PLAN-4 § 4 + items porteurs en prod, (3) aucun autre allumage en cours.

Types : **A** = allumage de clé ; **G** = geste (staging/prod, propriétaire ou M4) ; **X** = abandon / ne pas reprendre (rien à faire, à garder visible) ; **V** = contrôle visuel.

| # | item | quoi | clés / geste | type | prérequis | captures | état |
|---|---|---|---|---|---|---|---|
| 1 | P1 P62 | Allumage des clés déjà en prod : `lohn:abrechnung_nur_lohn`, `buero:alter_monat_sperre`, `lohn.abzug_folgemonat` | 3 clés AUS → AN | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 2 | P1 P63 | Allumage C6 (5 clés) : #209 `lohn:bestaetigt_ein_richter`, #210 `lohn:feiertag_stundengenau`, #211 `lohn:minijob_baustelle_mindest`, #213 `lohn_grundlage_ausgleich`, #212 `lohn:urlaub_ohne_v | 5 clés AUS → AN | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 3 | P1 P64 | Allumage des ≈ 30 clés du paquet D14 (P03a–P03d) | AUS → AN, par groupe | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 4 | P1 P65 | Allumage des clés livrées aux trains 40–42 : `lohn.abschluss_journal_nur_anfuegen`, `stunden_ohne_plan_write` (+P07), clé de P05, `lohn:urlaub_kuerzung_entscheidung`, `lohn:einstellungen`, ` | AUS → AN | A | items des trains 40–42 en prod (P05, P07…) | nav37 à faire | à préparer |
| 5 | P1 P66 | `eigen_zeile`, `eigen_eintrag` (le MA écrit sa ligne d'heures sans tomber sur la ligne d'un autre) — partagé avec le plan Serveur : le retirer d'ici s'il le prend | AUS → AN | A | vérifier qu'il n'est pas pris par le plan Serveur (sinon le retirer) | nav37 à faire | à préparer |
| 6 | P1 P67 | Contrôles visuels restants : tuile Resturlaub sur deux lignes à 320 px ; « Urlaub beantragen » désactivé en lecture seule (jamais vérifié au navigateur) | — | V | items porteurs en prod (train 39–42) | nav37 (c'est l'item) | à préparer |
| 7 | P2 A10 | Permis TL/EL v4 : la clé est livrée, il manque l'allumage | fuhrpark:fuehrerschein_tl_el AUS→AN | A | A8 (41) + A9 (42) en prod ; = allumage 38 n°10 | nav37 à faire | à préparer |
| 8 | P2 A13 | Droit séparé « LN-Postfach : accepter, archiver, clôturer » (sonder.ln_postfach_entscheiden), retirable à l'écran Droits | le droit lui-même | G | items porteurs en prod (train 39–42) | — | à préparer |
| 9 | P2 C4 | Comptes de test : archiver les 16 comptes test (outil R8 en prod, jeu jamais prouvé), désactiver les 2 encore actifs (S5), corriger le compte Dispo au rôle serveur « mitarbeiter » (S6), chan | — | G | items porteurs en prod (train 39–42) | — | à préparer |
| 10 | P2 C13 | Déconnexion forcée de tous les comptes après e16_01 | — | G | items porteurs en prod (train 39–42) | — | à préparer |
| 11 | P2 D9 | Dérive staging : 20261108270900 waechter_uk_bedarf_berlin « posé en STAGING seul » | — | G | items porteurs en prod (train 39–42) | — | à préparer |
| 12 | P2 E2 | Fin de zuweisungen : retirer les 14 déclencheurs et lecteurs restants, puis REVOKE | après E1 allumé et observé | G | E1 (40) allumé et observé | — | à préparer |
| 13 | P2 E6 | state:dokumente (3,25 Mo, réécrit entier, +14 %/jour) : poser la bascule D2 (lecture par tables) | bascule D2 dokumente | G | items porteurs en prod (train 39–42) | — | à préparer |
| 14 | P2 F7 | Archiver (jamais supprimer) la semaine aberrante du 28.08.2056 par le geste T21 | — | G | items porteurs en prod (train 39–42) | — | à préparer |
| 15 | P2 L1 | E1 : idle_in_transaction_session_timeout = 60 s (geste ALTER, jamais en migration) | — | G | items porteurs en prod (train 39–42) | — | à préparer |
| 16 | P2 L2 | E3 staging : août 2026 « geschlossen » hors KV aligné ; miroir Stammdaten staging allumé et réaligné ; restauration après l'incident (chats à null, photos, documents) ; nettoyage (dok-oc2oel | — | G | items porteurs en prod (train 39–42) | — | à préparer |
| 17 | P2 L7 | Déployer en prod les Edge admin-accounts, notify, kartenlink (geste réservé au propriétaire) | — | G | geste réservé au propriétaire | — | à préparer |
| 18 | P3 P109 | Allumage Plansperre (3 clés) | plan.sperre_serveur, plansperre.je_funkt | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 19 | P3 P110 | Allumage joignabilité | mae:client → AN | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 20 | P3 P111 | Allumage « seulement ses propres messages » | komm:nur_eigene_nachrichten → AN | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 21 | P3 P112 | Allumage Bautagebuch v2 | doku:bautagebuch → AN | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 22 | P3 P113 | Allumage Arbeitsunfall MA | ma:arbeitsunfall, arbeitsunfall:foto_nur | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 23 | P3 P114 | Allumage NK et Dokumente | nk:zweite_meldung, dokumente:ma_beteilig | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 24 | P3 P115 | Allumage kvs:dokumente (OUI du propriétaire 14.11 04:39Z) | kvs:dokumente → AN | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 25 | P3 P116 | Allumage LN | ln:vorbereitet_nur_auf_wunsch (lnp3), ln | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 26 | P3 P117 | Allumage Dokumente stricts | dokumente:schon_unterwegs_streng → AN | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 27 | P3 P118 | Allumages Plan divers | planung:duplikat_neu_zuordnen, plan:stor | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 28 | P3 P119 | Allumages écrans | audit:parcours_gefuehrt, ui:barrierefrei | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 29 | P3 P120 | Allumages livrés AUS (Komm/Anträge/MA) — partagés | verlauf:antraege_wie_bildschirm, chat:na | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 30 | P3 P121 | ArbZG : planung:arbzg_streng, josan.arbzg_tor, josan.vorwarnen, clés de nuit (P42) | **restent AUS** (ordre du propriétaire) | X | **RESTE AUS — ordre du propriétaire (ArbZG éteint)** | — | à préparer |
| 31 | P4 GF-29 | Audit CSS du profil GF (2920 cases, 146 écrans, 10 défauts) : base du contrôle visuel avant allumage | — | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 32 | P4 SM-05 | Auftragsbuch serveur (livre des ordres côté serveur) | `smart.auftragsbuch_server` AUS | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 33 | P4 SM-06 | Gedächtnis : mémoire et veilles de Josan côté serveur (G8) | `josan.gedaechtnis` AUS | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 34 | P4 SM-07 | Réglages Smart : bande à 7 lignes, Verbunden partout, Erfahrung reliée | `smart.band_sieben`, `smart.verbunden_al | G | items porteurs en prod (train 39–42) | — | à préparer |
| 35 | P4 SM-08 | Autres clés smart.* livrées (dauerauftrag_server, kette_kompass, ma_pastille, morgen_abend, radar_lage, staffelstab_lage, vorschau_kette, ziele_44, zwilling_woche, dossier_link_sicht, bilanz | à relire (SELECT read_from) | G | items porteurs en prod (train 39–42) | — | à préparer |
| 36 | P4 SM-10 | kein_modell (classé « abandonné », à réintégrer) : fiche d'allumage et sonde | `smart.kein_modell` | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 37 | P4 SM-16 | Les branches SMART d'octobre : smart-ketten-hosts @fcb39ee7c2, smart-ketten @599679b655, smart-pruefassistent @ca5d3d8467, smart-lage-ma @0336c5417c, smart-bilanz @d472464960, smart-woerterb | — | X | items porteurs en prod (train 39–42) | — | à préparer |
| 38 | P4 SM-18 | a/chef-uniques-smart-1112 @365a394fbf (union smart-ch4 + josan-ja8) | — | X | items porteurs en prod (train 39–42) | — | à préparer |
| 39 | P4 PN-13 | Nachtrag-Tracker (alarme du suivi des Nachträge) | `projekt.tracker.alarm` AUS | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 40 | P4 PN-17 | `chantier:spiegel_lesen_wie_kv` : la Baustelle se lit comme le KV | AUS (« allumable maintenant » depuis le  | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 41 | P4 PN-21 | G24 : ajouter 'storniert' à l'enum `nachtrag_status` | — | X | items porteurs en prod (train 39–42) | — | à préparer |
| 42 | P4 PN-22 | qcm_a5 nachtraege_wache (20261031141700) | — | X | items porteurs en prod (train 39–42) | — | à préparer |
| 43 | P4 PN-23 | s-chantier datei-vorkommen 421910, 421920, 421940, 421960 | — | X | items porteurs en prod (train 39–42) | — | à préparer |
| 44 | P4 ST-13 | Seuil MIN_KOEPFE = 2 (montant caché sous 2 personnes) | — | X | items porteurs en prod (train 39–42) | — | à préparer |
| 45 | P4 ST-14 | Leerstand : une maison sans occupant compte 100 % Leerstand au lieu du chantier de la fiche | — | G | items porteurs en prod (train 39–42) | — | à préparer |
| 46 | P4 ST-25 | Décisions Statistiques D1, D3–D6 jamais tranchées | — | G | items porteurs en prod (train 39–42) | — | à préparer |
| 47 | P4 MT-10 | `material:stueck_familien` : fiche en prod ; code porté par verw-c (39) | `material:stueck_familien` AUS | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 48 | P4 KS-13 | Archive hebdomadaire Kraftstoff | `kraftstoff:wochen_archiv` AUS | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 49 | P4 KS-14 | Saisie Kraftstoff après coup par le MA | `kraftstoff:ma_nachtraeglich` AUS | A | items porteurs en prod (train 39–42) | nav37 à faire | à préparer |
| 50 | P4 FZ-16 | Livrés AUS au 38 : T02 Schaden sur tout véhicule (432330), T07 retenue Fuhrpark (432370), permis TL/EL v4 (432600) ; Fahrzeug-Notiz (432910, en prod) | `fuhrpark:schaden_jedes_fahrzeug`, `fuhr | G | = allumages 38 n°7/n°8/n°10/notiz ; correctifs 40 (A11Y-TUTO 390, C6a 403) | — | à préparer |
| 51 | P4 UK-11 | Austritt avec un lit dans un mois clos : le lit reste occupé + cloche, les autres lits se libèrent (la prod refuse tout) | — | G | items porteurs en prod (train 39–42) | — | à préparer |
| 52 | P4 UK-14 | s-flotte : montants Miete et état de la Kaution aux seuls profils argent | `geld_sicht.material` (état à relire) | X | items porteurs en prod (train 39–42) | — | à préparer |
| 53 | P4 VW-19 | 7 fiches stammdaten divergentes entre le blob et la table (C3/A4) | — | G | items porteurs en prod (train 39–42) | — | à préparer |
| 54 | P47 / A11 | Teamleiter : les 6 droits d'écriture (geste) AVEC l'allumage de `lohn:teamleiter_lesen` ; A11 : `lohn.betraege_lesen` EXCLU (M4 12:35Z, validé) | `lohn:teamleiter_lesen` + geste des 6 droits | G | P47 et A11 en prod (42) ; verrou CTRL | avant ET après, par l'écran des droits, JAMAIS en SQL | à préparer |
| 55 | P2 A21 / P3 P101 | Chat d'équipe : id préfixé par le compte (client RAPPELS @8720ebe878) + garde serveur 433740 et limite de débit | `chat:teamchat_id_drossel` | A | ORDRE OBLIGATOIRE : le CLIENT en prod d'abord, PUIS la clé ; staging avant prod (dans l'autre sens, le serveur refuse tous les envois du chat d'équipe) ; verrou CTRL | envoi d'un message d'équipe AUS puis AN, 390/1440 | à préparer (inscrit 12:55Z) |

## Remarques CTRL
- Lignes tronquées dans le registre (« … ») : relire la ligne complète dans PLAN-1..4 avant l'allumage.
- P3 P121 (ArbZG) : jamais allumé ; signaler toute planification.
- Abandons (X) : SM-16, SM-18, PN-21, PN-22, PN-23, ST-13, UK-14 (couvert) — rien à fusionner ; à garder visibles.
- UK-11 : « 43 → 41 » : item déplacé au 41 (C8) ; vérifier qu'il est bien dans TRAIN-41.

| + | GF-05 (433790) | droit GF : rejouer le fichier à l'allumage, APRÈS B5 = 433310 (ex-433060, ne plus poser 433060) posée et interrupteur B5 « an » (A.mig 11:55Z) | — | G | B5 433310 (41) posé + allumé | — | à préparer |

## Bloc « APRÈS 43 » — blob = aus (décision propriétaire 07:03Z ; M4 12:18:49Z)
E3 est CODÉ au 42, INERTE (aucune clé <domaine>:blob posée). Allumages read_from["<domaine>:blob"] = aus : APRÈS le 43 seulement, un domaine à la fois, petit domaine sans paie d'abord, comparaison bloc/lignes AVANT chaque domaine, verrou CTRL, captures nav37. E4 (copie AZK en lignes + KERN) n'est pas un blob aus : reste au 42.
