# Annexe B — inventaire des signaux

> Inventaire en lecture seule du 16.12.2026 (agent d'inventaire). **Corrections ABL-AUDIT d'après la prod (lecture seule, 16.12., `docs/ablaeufe-1216/messung-prod-1216.json`) — elles priment sur le texte ci-dessous :**
>
> 1. « Aucun job pg_cron ne lance netz_motor_ticken » est **faux** : le job `netz-motor` (`*/15 * * * *`) appelle `netz_motor_ticken` ; 96 passages en 24 Std., 1,7 s en moyenne.
> 2. Les clés lues dans `app_config.read_from` : `netz:signal_einmal_1204` = **an**, `zwilling:autopilot_1214` = **an**, `kraftstoff:lexoffice_1201` = **an**, `autopilot:geld_1214` = **aus**, `zwilling:katalog_verteilung_1213` = an. Les valeurs « prod null / AUS » de l'inventaire viennent d'ETAT-CIBLE.json, qui se déclare lui-même « NON TENU ».
> 3. Les doublons restent réels malgré `netz:signal_einmal_1204` = an : la clé replie à l'AFFICHAGE les cloches d'un même fait (une ligne dans la Glocke, `src/lib/zwilling/signalEinmal.js:8-16`), mais les jobs serveur écrivent toujours une ligne par voie dans `notifications` et l'envoient (TÜV 4 voies, LN du lundi 3 voies). La charge et le Push restent doubles.

# Inventaire des SIGNAUX du Zwilling — josan-app @ reprise/ablaeufe-audit-1216 (lecture seule, 16.12.2026)

Sources lues : src/lib/zwilling/{netzBasis,verdrahtungKern,signalRegister,signalEinmal,reglerSimulation,drahtVorschlaege,drahtNkVerw1214,drahtT15}.js ; src/lib/entscheidungen.js (règles) ; src/modules/ln/zeitbefundLnRegel1214.js ; src/modules/tagesbericht/{signale,signalKanal,signalRegler,signalSchwelle,fristen,erinnerung,eskalationKette,eskalationVerantwortung,meineSchritteV2,zwillingLernenKomplett,profilEmpfang,vorrat}.js ; src/lib/autopilot/autopilot.js ; src/modules/planspiel1215/lesen/{signale,ablaeufe}.js ; src/modules/zwillingRegler/anker.js ; docs/ZWILLING-1213/KATALOG-1213.json (profils `v` des lignes) ; src/lib/zwilling/katalogModelle.gen.json (Fristen des pas) ; docs/schalter/ETAT-CIBLE.{md,json} ; 56 `cron.schedule` de supabase/migrations (fichiers « lohn » exclus, non ouverts).
Avertissement : ETAT-CIBLE.json porte `statut: "NON TENU — … champs prod/staging périmés"` ; « cible » ci-dessous = `valeur_ein` (valeur qui allume), prod = valeur notée (souvent null = AUS). Les clés purement client (`entscheidungen:*`, `smart.kette_kompass`, `qm:nk_bewertung_offen`, `concept:*`) n'ont pas de ligne dans ETAT-CIBLE (fichier = gardes serveur seulement).

## A. Signaux de la file des décisions (le « Zwilling » client) — 52 règles
Colonnes : id | définition | famille | gravité | destinataire « besitzer » (règle) | destinataires catalogue `v` (REGEL_ANKER → KATALOG-1213, appliqués si `zwilling:katalog_verteilung_1213` + `zwilling:alt_rueckbau_1213` AN — valeur_ein « an », prod null) | fonction (VORRAT_STANDARD) | Ablauf rattaché (lien D1 `regel:` explicite) | clé qui gate.
Déclencheur = la source `quellen` de la règle (calcul navigateur à la lecture, aucun délai propre : le fait apparaît dès que la donnée est vue ; `frist` de l'entrée = échéance de l'objet). Quand : voir colonne « moment » en B.1.

| id | déf. | fam. | grav. | besitzer | catalogue v | fonction | Ablauf | clé |
|---|---|---|---|---|---|---|---|---|
| schicht_problem | src/lib/entscheidungen.js:251 | FILE | rot | teamleiter | einsatzleiter,qm | einsatzleitung | S22→problem_baustelle | aucune (toujours actif) |
| ln_fehlt | src/lib/entscheidungen.js:268 | FILE | rot | lnb | lnb | ln_ausgang | S40→ln_anforderung | aucune (toujours actif) |
| ln_abgelehnt | src/lib/entscheidungen.js:276 | FILE | rot | lnb | lnb | ln_ausgang | aucun | aucune (toujours actif) |
| schicht_unbestaetigt | src/lib/entscheidungen.js:287 | FILE | orange | einsatzleiter | einsatzleiter | einsatzleitung | aucun | aucune (toujours actif) |
| kraftstoff_offen | src/lib/entscheidungen.js:295 | FILE | orange | kraftstoff | kraftstoff | tank_ln | S64→tankbeleg | aucune (toujours actif) |
| beleg_fehlt | src/lib/entscheidungen.js:303 | FILE | orange | kraftstoff | kraftstoff | tank_ln | S65→tank_beleg_fehlt | aucune (toujours actif) |
| ma_nicht_planbar | src/lib/entscheidungen.js:311 | FILE | rot | verwaltung | chefin,einsatzleiter,verwaltung | verwaltung | S16→nachweis_ablauf | aucune (toujours actif) |
| aufgabe_ueberfaellig | src/lib/entscheidungen.js:319 | FILE | rot | teamleiter | teamleiter | — (hors VORRAT/registre) | aucun | aucune (toujours actif) |
| einweisung_fehlt | src/lib/entscheidungen.js:331 | FILE | rot | einsatzleiter | einsatzleiter,qm | einsatzleitung | aucun | aucune (toujours actif) |
| kontrolle_offen | src/lib/entscheidungen.js:339 | FILE | orange | verwaltung | master,chefin,einsatzleiter,qm | verwaltung | S26→qualitaet_baustelle | aucune (toujours actif) |
| abwesenheit_offen | src/lib/entscheidungen.js:354 | FILE | orange | verwaltung | einsatzleiter,lohn | — (hors VORRAT/registre) | aucun | aucune (toujours actif) |
| material_nicht_bereit | src/lib/entscheidungen.js:391 | FILE | rot | material | material | material_logistik | S80→material_verlust | aucune (toujours actif) |
| unterkunft_fehlt | src/lib/entscheidungen.js:413 | FILE | orange | unterkunft | unterkunft | rechnung_unterkunft | S90→unterkunft | aucune (toujours actif) |
| lohn_ist_abweichung | src/lib/entscheidungen.js:430 | FILE | orange | lohn | lohn | — (hors VORRAT/registre) | aucun | aucune (toujours actif) |
| fahrt_nach_planaenderung | src/lib/entscheidungen.js:457 | FILE | orange | fahrgemeinschaft | einsatzleiter,fahrgemeinschaft | einsatzleitung | S70→fahrgemeinschaft_ausfall | aucune (toujours actif) |
| bericht_kritisch | src/lib/entscheidungen.js:475 | FILE | rot | chefin | chefin | — (hors VORRAT/registre) | aucun | aucune (toujours actif) |
| aufgabe_blockiert | src/lib/entscheidungen.js:485 | FILE | orange | teamleiter | teamleiter | — (hors VORRAT/registre) | aucun | aucune (toujours actif) |
| lohn_abrechnung_ungesehen | src/lib/entscheidungen.js:507 | FILE | orange | chefin (nurFuer chefin,teamleiter,master) | chefin,lohn | — (hors VORRAT/registre) | aucun | aucune (toujours actif) |
| ln_scan_ohne_zuordnung | src/lib/entscheidungen.js:538 | FILE | orange | lnb | lnb | ln_ausgang | aucun | aucune (toujours actif) |
| ln_freigabe_ohne_empfaenger | src/lib/entscheidungen.js:546 | FILE | orange | lnb | lnb | ln_ausgang | aucun | aucune (toujours actif) |
| ln_unterschrift_fehlt | src/lib/entscheidungen.js:559 | FILE | orange | lnb | lnb | ln_ausgang | aucun | aucune (toujours actif) |
| ln_ruecklauf_zu_pruefen | src/lib/entscheidungen.js:567 | FILE | orange | lnb | lnb | ln_ausgang | aucun | aucune (toujours actif) |
| ln_zuordnung_abweichung | src/lib/entscheidungen.js:575 | FILE | rot | lnb | lnb | ln_ausgang | aucun | aucune (toujours actif) |
| pflicht_vor_einsatz | src/lib/entscheidungen.js:611 | FILE | rot | verwaltung | verwaltung | verwaltung | S15→nachweis_ablauf | aucune (toujours actif) |
| ln_korrektur_angefordert | src/lib/entscheidungen.js:648 | FILE | orange | lnb | lnb | ln_ausgang | aucun | aucune (toujours actif) |
| nachweis_laeuft_ab | src/lib/entscheidungen.js:698 | FILE | orange | verwaltung | einsatzleiter,verwaltung | verwaltung | S14→nachweis_ablauf | aucune (toujours actif) |
| fahrzeug_tuev_laeuft_ab | src/lib/entscheidungen.js:724 | FILE | orange | fuhrpark | fuhrpark,material | lager_fuhrpark | S50→fahrzeug | aucune (toujours actif) |
| fuehrerschein_laeuft_ab | src/lib/entscheidungen.js:738 | FILE | rot | fuhrpark | fuhrpark,material | fuhrpark_uebergabe | S54→fuehrerschein_kontrolle | aucune (toujours actif) |
| material_rueckgabe_ueberfaellig | src/lib/entscheidungen.js:752 | FILE | orange | material | material | material_logistik | aucun | aucune (toujours actif) |
| monat_nicht_abschliessbar | src/lib/entscheidungen.js:760 | FILE | orange | lohn | lohn | — (hors VORRAT/registre) | aucun | aucune (toujours actif) |
| nk_wirksamkeit_offen | src/lib/entscheidungen.js:818 | FILE | rot | qm | qm | qm | R41→nichtkonformitaet#3 + S111 | aucune (toujours actif) |
| nk_frist_ueberschritten | src/lib/entscheidungen.js:826 | FILE | orange | qm | qm | qm | R40→nichtkonformitaet#2 + S110 | aucune (toujours actif) |
| dokument_auffaelligkeit | src/lib/entscheidungen.js:855 | FILE | info | teamleiter | master | verwaltung | aucun | aucune (toujours actif) |
| kette_schritt_wartet | src/lib/entscheidungen.js:1624 | SCHALTER | orange | einsatzleiter | master,einsatzleiter | — (hors VORRAT/registre) | aucun | smart.kette_kompass |
| nk_bewertung_offen | src/lib/entscheidungen.js:1645 | SCHALTER | orange | qm | master,qm | qm | S27→nichtkonformitaet | qm:nk_bewertung_offen |
| anforderung_ueberfaellig_bestaetigung | src/lib/entscheidungen.js:1700 | C2 | orange | einsatzleiter | einsatzleiter,lohn | einsatzleitung | aucun | entscheidungen:anforderung_ueberfaellig |
| anforderung_ueberfaellig_ln | src/lib/entscheidungen.js:1700 | C2 | orange | lnb | einsatzleiter,lohn | ln_ausgang | aucun | entscheidungen:anforderung_ueberfaellig |
| anforderung_ueberfaellig_kraftstoff | src/lib/entscheidungen.js:1700 | C2 | orange | kraftstoff | einsatzleiter,lohn | tank_ln | aucun | entscheidungen:anforderung_ueberfaellig |
| anforderung_ueberfaellig_verfuegbarkeit | src/lib/entscheidungen.js:1700 | C2 | orange | teamleiter | einsatzleiter,lohn | einsatzleitung | aucun | entscheidungen:anforderung_ueberfaellig |
| anforderung_ueberfaellig_anschlaege | src/lib/entscheidungen.js:1700 | C2 | orange | teamleiter | einsatzleiter,lohn | einsatzleitung | aucun | entscheidungen:anforderung_ueberfaellig |
| anforderung_ueberfaellig_checkliste | src/lib/entscheidungen.js:1700 | C2 | orange | teamleiter | einsatzleiter,lohn | sicherung | aucun | entscheidungen:anforderung_ueberfaellig |
| tausch_offen | src/lib/entscheidungen.js:1707 | C2 | orange | einsatzleiter | master,einsatzleiter | einsatzleitung | S02→schicht_tausch | entscheidungen:tausch_offen |
| lv_alarm | src/lib/entscheidungen.js:1711 | C2 | orange | projektmanager | projektmanager | rechnungswesen | S42→nachtrag | entscheidungen:lv_alarm |
| bestand_niedrig | src/lib/entscheidungen.js:1715 | C2 | orange | material | master,material | material_logistik | S84→materialbestellung | entscheidungen:bestand_niedrig |
| fahrzeug_bedarf | src/lib/entscheidungen.js:1719 | C2 | orange | fuhrpark | fuhrpark | fuhrpark_uebergabe | S57→fahrzeug_nehmen | entscheidungen:fahrzeug_bedarf |
| rechnung_fehlt | src/lib/entscheidungen.js:1723 | C2 | orange | lnb | master,lnb | ln_ausgang | R06→einsatz_zur_rechnung#4 | entscheidungen:rechnung_fehlt | business:rechnung_fehlt_alle_wochen_1213 |
| rechnung_ueberfaellig | src/lib/entscheidungen.js:1743 | N3 | orange | chefin | — (hors catalogue) | — (hors VORRAT/registre) | aucun | business:rechnung_ueberfaellig_1213 |
| bg_anzeige_frist | src/lib/entscheidungen.js:1747 | N3 | rot | verwaltung | — (hors catalogue) | — (hors VORRAT/registre) | aucun | business:bg_unfallanzeige_frist_1213 |
| stunden_ohne_lv | src/lib/entscheidungen.js:1751 | N3 | orange | projektmanager | — (hors catalogue) | — (hors VORRAT/registre) | aucun | business:stunden_ohne_lv_position_1213 |
| traeger_ohne_recht | src/lib/entscheidungen.js:1756 | N3 | orange | master | — (hors catalogue) | — (hors VORRAT/registre) | aucun | n3:q2_reste_1213 |
| problem_gemeldet | src/lib/entscheidungen.js:1819 | Q2 | orange | einsatzleiter | — (hors catalogue) | — (hors VORRAT/registre) | aucun | zwilling:q2_konzept_1213 |
| ln_zeitbefund_offen | src/modules/ln/zeitbefundLnRegel1214.js:20 | ZB | orange | lnb | — (hors catalogue) | — (hors VORRAT/registre) | aucun | concept:zeitbefund_ln_1214 |

Totaux A : 52 signaux (33 FILE toujours actifs, 2 SCHALTER, 11 C2, 4 N3, 1 Q2, 1 ZB-LN). Sans Ablauf rattaché : **31/52**. Hors registre unique (`signalRegister()` ne lit que FILE+SCHALTER+C2, src/lib/zwilling/signalRegister.js:60-65) : **6** (rechnung_ueberfaellig, bg_anzeige_frist, stunden_ohne_lv, traeger_ohne_recht, problem_gemeldet, ln_zeitbefund_offen) → ni fonction, ni Aufgabe, ni lien Netz.
Signaux registre « server » (signalRegister.js:47-54, seulement si clé AN) : `adac_laeuft_ab` (clé fuhrpark:adac_frist_1204, cible an, prod null ; → lager_fuhrpark/fuhrpark ; Ablauf fahrzeug via S100) et `miete_ende` (material:miete_ende_server_1204, cible an, prod null ; → material_logistik ; Ablauf mietmaterial via S101). **Total registre : 54.**

Par profil destinataire — besitzer : lnb 11, teamleiter 7, einsatzleiter 6, verwaltung 6, kraftstoff 3, material 3, chefin 3, fuhrpark 3, qm 3, lohn 2, projektmanager 2, unterkunft 1, fahrgemeinschaft 1, master 1 (+ adac→fuhrpark, miete→material).
Par profil — catalogue `v` (somme d'occurrences, 46 règles ancrées) : einsatzleiter 16, lohn 10, lnb 9, master 7, qm 6, material 5, chefin 4, verwaltung 3, fuhrpark 3, kraftstoff 2, teamleiter 2, unterkunft 1, fahrgemeinschaft 1, projektmanager 1. 6 règles N3/Q2/ZB hors catalogue (routées par besitzer/écran seulement).

## B. Moments, Fristen et escalades

### B.1 Moment de départ des règles client (texte `ursache`)
- einweisung_fehlt (entscheidungen.js:336) : « Die Schicht beginnt, ohne … Einweisung » → part au début de la Schicht.
- fuehrerschein_laeuft_ab (entscheidungen.js:743) : seulement si le permis est expiré le jour planifié (pas d'avance) ; la Glocke fz_fuehrerschein, elle, sonne à 60/30/7/abgelaufen.
- fahrzeug_tuev_laeuft_ab : ≤ 30 jours ou dépassé ; Glocke serveur 60/30/7/0/abgelaufen.
- monat_nicht_abschliessbar : à partir du 25 du mois.
- rechnung_fehlt (entscheidungen.js:1726) : « aktive Baustelle dieser Woche » sans Rechnungs-Nr./RE-Haken (semaine en cours).
- anforderung_ueberfaellig_* : Frist de l'Anforderung passée, réponses manquantes ; team-anforderung-auto-erinnern relance l'Empfänger 2 h avant la Frist (20261108203050:19).
- aufgabe_ueberfaellig : maßgebliche Frist passée (+ rappel notify-auto-taeglich le jour J, + escalade serveur 24 h, cf. B.2).
- bg_anzeige_frist : accident + 3 jours (§193 SGB VII) ; cloche serveur Verwaltung dès la déclaration, GF « dès J+3 » (20261213200200:13, :53).
- Les autres : dès que la source les voit (aucun délai de grâce, aucune échéance propre).

### B.2 Escalade du Netz (paliers après la Frist d'un pas)
- Défaut : Erinnerung +1 WT, Vertretung +2, Leitung +3, GF +5 Werktage RP après max(échéance, début) (src/lib/zwilling/reglerSimulation.js:108 ; moteur 20261204100050, clé zwilling:eskalation_1204, cible an, prod null). Un palier par pas et par jour ; arriéré « lissé » (début + floor(rang/N) WT) ; plafonds 3 cloches/personne/jour, 10 par passage (reglerSimulation.js:109, signalKanal.js:19-20).
- Chaîne par pas : 1–4 paliers, 1–60 WT (eskalationKette.js:25, :68-80) ; pas « protégé » (paie, geld, kunde, neu…) : seulement Erinnerung + Leitung (eskalationKette.js:27).
- Leitung = fonction responsable de l'Ablauf, sinon `einsatzleitung` ; si R = F → GF (eskalationVerantwortung.js:3-6 ; clé zwilling:eskalation_verantwortung_1204, prod null).
- Profil sans membre actif → l'étape va à la Leitung `chefin` (profilEmpfang.js:25 ; netz:profil_empfang_1206 prod an).
- « Du bist dran » : pas une notification poussée — lecture (planspiel1215/lesen/ablaeufe.js:249, source zwilling_mein_zwilling_profil_lesen) ; le push d'un pas = geste `starten/weitergeben` du moteur Netz (netz:motor_1201, prod null) ou la règle kette_schritt_wartet (smart.kette_kompass).
- Fristen Tagesbericht (fristen.js) : échéances récurrentes affichées 7 j avant (fristen.js:25), week-end/férié RP → Werktag précédent ; aucune cloche (la migration 20261126120000 ne pose pas de notification).
- Rappel Tagesbericht : manuel QM (erinnerung.js, clé tagesbericht:erinnerung, prod an) + auto 16:00 et 07:30/08:30 Berlin (20261128430000:308-310, tagesbericht:auto_erinnerung_1128, prod null).
- Seuils réglables (signalRegler, clé zwilling:signal_regler_1204, prod null) : TÜV 60/30/7 avant, Beleg 3/7/14 après, Material-Rückgabe 7 après (20261204200700:98-104). Wartezeit (signalSchwelle) 0–168 h avant un départ auto. Canal/heures calmes (signalKanal) : escalade palier ≥ 3 toujours en Glocke.

### B.3 Émetteurs serveur (pg_cron) — signaux poussés en Glocke
| job | fichier:ligne | déclencheur | quand | destinataires | Ablauf | clé (cible / prod ETAT) |
|---|---|---|---|---|---|---|
| fuhrpark-glocken (TÜV) | 20261130020000:286 | state:fuhrpark tuevBis | 30/7/0/abgelaufen, 06:xx | dispo:fuhrpark, dispo:chefin, conducteur | fahrzeug (via regel S50 seulement) | **aucune clé read_from**, seul waechter_uhr.aktiv (prod true) |
| fuhrpark-tuev-60 | 20261204200100:180 | idem | 31–60 j | idem | idem | fuhrpark:tuev_60_server_1204 (an / null) |
| n3-fz-tuev-sortie | 20261213200400:62 | TÜV renouvelé | retrait | — | — | business:fz_tuev_sortie_1213 (an/null) |
| fuhrpark-fristen (FS) | 20261130160100:176 | permis gueltigBis | 30/7/abgelaufen | dispo:fuhrpark, ma:<id> | fuehrerschein_kontrolle (via regel) | fuhrpark:fz02_fristen_glocken (an / **prod an**) |
| fuhrpark-fs-60 | 20261204200110:172 | idem | 31–60 j | idem | idem | fuhrpark:fuehrerschein_60_server_1204 (an/null) |
| fuhrpark-adac | 20261204200120:327 | adacBis | 30/7/0/abgelaufen | porteur lager_fuhrpark, sinon dispo:fuhrpark | fahrzeug (S100) | fuhrpark:adac_frist_1204 (an/null) |
| material-miete-ende | 20261204200130:187 | fin de location | 3/0/überfällig | porteur material_logistik / dispo:material | mietmaterial (S101) | material:miete_ende_server_1204 (an/null) |
| l2-fristen-glocken | 20261130110000:364 | Miete fällig, Kaution offen, Stellungnahme | ≤3 j / passée ; horaire | material ; MA + Einsatzleitung | aucun | material:miete_glocke_server_1130, notation:stellungnahme_erinnerung_1130 (an/null) |
| material-bestand | 20261204200140:324 | Bestand < Mindest | horaire | porteur material_logistik / dispo:material | materialbestellung (S102) | material:bestand_niedrig_server_1204 |
| unterkunft-fristen-glocken | 20261105010200:367 | Vertrag/Kündigung | Warn 60 j, deadline | dispo:unterkunft, dispo:verwaltung | unterkunft_auszug (S91/R20) | unterkunft:fristen_server (notschalter « aus ») |
| ma-fristen-glocken | 20261105040300:41 | Dokument, Unterweisung, LN-Unterschrift | Unterweisung J-14/J-3/J ; LN J+2/J+4 (20261112402130 en-tête) | ma:<id> | nachweis_ablauf / unterweisung_schulung / ln_anforderung#2 | dokumente:/unterweisung:fristen_server, ln:unterschrift_server |
| dokumente-ablauf | 20260718400000:647 | Nachweis | blocage planbar J-30/J-7 | Verwaltung/Teamleiter/Fuhrpark | nachweis_ablauf | — |
| notify-auto-taeglich | 20261112402130:170 | Aufgabe fällig | jour J 07:41 | dispo:<rôle>/konto | aucun | notify:auto_taeglich (an ; prod « an » selon 20261130131000:4, ETAT null) |
| waechter-uhr (5 min) | 20261031122000:226 | familles : Aufgabe-Eskalation 24 h (20261130131000:5-12, poseur + chefin), KS-Beleg-Mahnung 3/7/14, Material-Rückgabe… | */5 | variés | aucun / tank_beleg_fehlt (R14) | waechter_uhr.aktiv + koordination:eskalation_server_1130 etc. |
| erinnerungen-verarbeiten | 20260717100002:342 | relances stufe 1→2→3 | */5 ; intervalle erinnerung_stufen_intervall_h | Empfänger + Einsatzplaner, puis eskalation_rolle (kritisch) | aucun | — |
| bestaetigung-ep-erinnern | 20261107180100:154 | Plan non confirmé | J+1, J+3, 7–21 h | dispo:einsatzleiter | wochenplan_bestaetigung#1 (R33) | bestaetigung:erinnerung_ep_server |
| l1-abgelehnt-ohne-ersatz | 20261130101000:192 | refus sans remplaçant | horaire ; escalade **J-1** (l.27) | dispo:einsatzleiter → dispo:teamleiter | aucun | bestaetigung:abgelehnt_ohne_ersatz_1130 |
| planungsfall-offen-erinnern | 20261130197000:165 | Planungsfall offen | 1/jour 07:13–21 h | dispo:einsatzleiter | aucun | bestaetigung:planungsfall_erinnerung_1130 (+ autopilot:plan) |
| team-anforderung-auto-erinnern | 20261108203050:19 | Anforderung | 2 h avant Frist | Empfänger | aucun | — |
| au-fehlt-server | 20261130170100:36 | AU manquante | 06:07 Berlin | bureau | abwesenheit_ersatz#1 (pas Lohn) | abwesenheit:au_fehlt_server_1130 |
| psa-ausgabe-erinnern | 20261130170210:20 | PSA non signée | 07:23 | MA | aucun | psa:ausgabe_signatur_1130 |
| l3-klaerung-fristen | 20261130121000:207 | Klärung LN | +2 WT (fériés non comptés) | dispo:einsatzleiter / dispo:lnb | ln_anforderung#4 (R05) | ln:klaerung_frist_1130 |
| ln-offenbach-ln-fehlt | 20261208003400:344 | LN KW manquant | lundi 06:30 | dispo:lnb + dispo:chefin | ln_anforderung | ln:offenbach_signal_1208 |
| n3-ln-kw-fehlt-alle | 20261213200600:177 | LN KW manquant (tous modes) | lundi 06:35 | dispo:lnb + dispo:chefin | ln_anforderung | business:ln_kw_fehlt_alle_modi_1213 |
| n3-bg-frist | 20261213200200:87 | Arbeitsunfall | dès déclaration ; GF à J+3 | dispo:verwaltung, dispo:chefin | arbeitsunfall#3 | business:bg_unfallanzeige_frist_1213 |
| n3-lv-verbrauch | 20261213200000:206 | Rest/Soll ≤ seuil | 06:23 | dispo:projektmanager, dispo:chefin | nachtrag | business:lv_alarm_server_1213 |
| zwilling-kette-woche-mahnen | 20261213650300:80 | semaine Kette non écrite | lundi | dispo:chefin, dispo:master | aucun | zwilling:leitstand_voll_1213 |
| tagesbericht-auto-erinnerung | 20261128430000:308/310 | jour TB non saisi | 16:00 / 07:30 | MA | aucun | tagesbericht:auto_erinnerung_1128 |
| push-abo-erinnerung | 20261106150350:177 | compte sans push | lundi 08:37 | compte | aucun | push:abo_erinnerung |
| smart-dauerauftraege | 20261112420400:329 | ordre récurrent échu | */15 | porteur | aucun | smart.dauerauftrag_server |
| kv-spiegel-fehler-alarm | 20261113433230:180 | erreur technique | horaire | admin | aucun | — |
| komm-autopilot-1214 | 20261214190000:523 | Vertretung/Weitergabe | Weitergabe 3 jours | porteur Vertretung / Leitung | aucun | autopilot:komm_1214 + maîtresse |
| geld-lexoffice-auto-freigabe | 20261214160000:494 | Beleg « wartet_freigabe » | 72 h d'opposition, préavis 24 h | — | — | autopilot:geld_1214 + maîtresse (AUS) |
| (aucun job) netz_motor_ticken | 20261202000400:47 | escalade/relais Netz | « */15 » à poser par M3 | traeger/vertretung/leitung/gf | tous | netz:motor_1201 (null) |
Total serveur : 34 émetteurs (33 jobs + moteur sans job) ; 18 sans Ablauf.

## C. Défauts

### C.1 Trop tôt (part avant que la donnée existe / soit due) — 3
1. rechnung_fehlt — entscheidungen.js:1723/1726 : vise « aktive Baustelle dieser Woche » ; une facture ne naît qu'après le LN accepté (einsatz_zur_rechnung#4, R06) → signal sur la semaine en cours, avant la donnée. La clé `business:rechnung_fehlt_alle_wochen_1213` (auchSchalter) l'allume « à LN accepté » pour les autres semaines, pas celle-ci.
2. l3-klaerung-fristen — 20261130121000:16 : +2 jours ouvrés sans fériés (« ils comptent comme ouvrés ») alors que fristen.js:66-87 connaît les fériés RP → l'échéance tombe un jour trop tôt autour d'un férié.
3. ln_zeitbefund_offen / ln_fehlt — zeitbefundLnRegel1214.js:20 vs entscheidungen.js:268 : ln_fehlt sonne « pour un jour dû » pendant que le Zeitbefund n'est pas libéré (le LN ne doit pas partir) → le LN est réclamé avant que ses heures soient validées.

### C.2 Trop tard — 6
1. Pas d'horloge pour le moteur : aucun `cron.schedule` pour netz_motor_ticken dans le dépôt (20261202000400:47 « CRON (M3, avec la clé AN) » ; seule ligne commentée l.48) → paliers d'escalade et « starten/weitergeben » jamais poussés tant qu'un job n'est pas posé à la main.
2. einweisung_fehlt — entscheidungen.js:336 : naît quand la Schicht « beginnt » → après le moment où l'Einweisung devait être signée.
3. fuehrerschein_laeuft_ab (règle) — entscheidungen.js:743 : seulement si déjà expiré le jour planifié (0 j d'avance) ; Ablauf fuehrerschein_kontrolle (S54, pas 1 = 2 WT) démarre donc après l'échéance.
4. bg_anzeige_frist — 20261213200200:13/:53 : la GF n'est appelée qu'à J+3 = le jour de l'échéance légale ; et le pas arbeitsunfall#3 a frist 3 **Werktage** (> 3 jours calendaires §193) + escalade +1…+5 WT → l'escalade du Netz tombe après la Frist légale.
5. nk_frist_ueberschritten / nk_wirksamkeit_offen — drahtNkVerw1214.js:26/:28 (S110/S111) : l'Ablauf nichtkonformitaet n'est démarré qu'APRÈS le dépassement de Frist quand aucun ne tourne.
6. l1-abgelehnt-ohne-ersatz — 20261130101000:27 : escalade Teamleiter à J-1 seulement (la veille de la Schicht) ; Ablauf de remplacement : aucun.

### C.3 Délais trop longs / trop courts vs pas — 6
1. Paliers uniformes 1/2/3/5 WT (reglerSimulation.js:108) appliqués à des pas « frist 0 » urgents : arbeitsunfall#1, fahrzeug_schaden#1-2, fahrgemeinschaft_ausfall#1-2, problem_baustelle#1, material_verlust#1, tankbeleg#1, ln_anforderung#1, fahrzeug_nehmen#1, wochenplan_bestaetigung#5 (katalogModelle.gen.json) → GF au mieux à J+5 WT : trop long.
2. arbeitsunfall#3 (BG-Anzeige) frist 3 WT vs 3 jours calendaires légaux → trop long dès qu'un week-end tombe dedans.
3. abwesenheit_ersatz (Krankmeldung) : pas 1-3 à 1 WT, mais pas 1 est Lohn (« nicht_anwendbar », meineSchritteV2.js:7-9) → escalade limitée à Erinnerung/Leitung (eskalationKette.js:27) ; le remplaçant (pas 2-3) n'a aucune escalade au-delà de la Leitung le jour même : trop long pour une absence du jour.
4. vorschuss#3 = 10 WT, nachtrag#5/#6 = 10 WT (katalogModelle.gen.json) : longs ; rappel 1 WT après seulement.
5. tankbeleg_mahnung 3/7/14 j (20261204200700:102) vs tank_beleg_fehlt#1 frist 2 WT : la 1re Mahnung (J+3) part après la Frist du pas.
6. material_rueckgabe_ueberfaellig 7 j après (20261204200700:104) vs material_qr#2 frist 1 WT.

### C.4 Doublons (même fait, plusieurs signaux) — 11 familles
`netz:signal_einmal_1204` (repli « une sonnerie par fait », signalEinmal.js:31) est AUS (prod null) → tous actifs en parallèle :
1. TÜV : règle fahrzeug_tuev_laeuft_ab (sans clé) + fuhrpark-glocken (sans clé, prod actif) + fuhrpark-tuev-60 + FuhrparkWaechter navigateur (signalEinmal.js:45-47).
2. Führerschein : règle + fuhrpark-fristen (prod an) + fs-60 + FuehrerscheinWaechter.
3. Bestand niedrig : règle C2 + glocke material_bestand_niedrig + material-bestand serveur + Vorschlag écran + S84/S102/PSA S112.
4. Miete : l2-fristen-glocken (≤3 j) + material-miete-ende (3/0/überfällig) — même fait, deux jobs.
5. LN de la semaine : ln_fehlt + ln-offenbach-ln-fehlt + n3-ln-kw-fehlt-alle (lundi 06:30 et 06:35, mêmes destinataires lnb+chefin) + anforderung_ueberfaellig_ln.
6. LV : lv_alarm (C2) + glocke lv-alarm navigateur + n3-lv-verbrauch.
7. Bestätigung : schicht_unbestaetigt + bestaetigung-ep-erinnern J+1/J+3 + anforderung_ueberfaellig_bestaetigung + erinnerungen-verarbeiten stufe 2.
8. Kraftstoff/Beleg : kraftstoff_offen/beleg_fehlt + glocke ks-anfrage + tankbeleg_mahnung + TodoEcke auto:* + Postfach + anforderung_ueberfaellig_kraftstoff (signalRegister.js:128-146).
9. Aufgabe : aufgabe_ueberfaellig + notify-auto-taeglich + escalade 24 h (waechter-uhr, 20261130131000) + escalade Netz.
10. Problème chantier : schicht_problem (S22) + problem_gemeldet (Q2) + glocke ma_problem/ma_notfall/bautagebuch (S23-25) → 5 départs vers problem_baustelle.
11. Nachweis : nachweis_laeuft_ab + pflicht_vor_einsatz + ma_nicht_planbar (S14-16, drahtT15.js:104-108 « doublon ») + dokumente-ablauf J-30/J-7 + ma-fristen dok_ablauf_ma ; et BG : règle bg_anzeige_frist + n3-bg-frist (même clé).

### C.5 Mauvais profil / aucun destinataire résolu — 10
1. anforderung_ueberfaellig_ln/_kraftstoff/_verfuegbarkeit/_anschlaege/_checkliste (anker.js:51-56) : les 6 flux sur UNE ligne 9f00b5cd46, v = einsatzleiter,lohn → sous katalog+rückbau, Kraftstoff/LNB/Teamleiter ne reçoivent plus leur flux, et **lohn** reçoit 6 signaux non-paie.
2. dokument_auffaelligkeit : besitzer teamleiter, catalogue master, fonction verwaltung — trois cibles différentes.
3. kontrolle_offen : besitzer verwaltung absent du catalogue (master,chefin,einsatzleiter,qm).
4. schicht_problem : besitzer teamleiter absent du catalogue (einsatzleiter,qm).
5. fahrzeug_tuev_laeuft_ab / fuehrerschein_laeuft_ab : catalogue ajoute **material** (fuhrpark,material).
6. lohn_abrechnung_ungesehen : catalogue chefin,lohn mais nurFuer chefin,teamleiter,master → lohn filtré par le droit, teamleiter/master perdus (protégé : chemin écran).
7. kette_schritt_wartet (« wartet auf dich ») : catalogue master,einsatzleiter → sous rückbau, les autres profils dont c'est le tour ne reçoivent pas le signal.
8. aufgabe_ueberfaellig / aufgabe_blockiert : catalogue teamleiter seul ; le porteur de l'Aufgabe n'est pas destinataire de la file (escalade 24 h va au poseur + chefin).
9. 6 règles hors registre (A) : aucune fonction/Aufgabe résolue → tuile Tagesbericht et Netz ne les voient pas.
10. 9 pas « nicht_anwendbar » (7 Lohn, 2 vier Augen, meineSchritteV2.js:7-9) : servis « à la personne qui porte la fonction ce jour » ; fonction non couverte = aucun destinataire (le repli chefin de profilEmpfang.js:25 ne vaut que pour les pas à profil).

### C.6 Signaux sans Ablauf
- Client : 31/52 (ln_abgelehnt, schicht_unbestaetigt, aufgabe_ueberfaellig, einweisung_fehlt, abwesenheit_offen, lohn_ist_abweichung, bericht_kritisch, aufgabe_blockiert, lohn_abrechnung_ungesehen, ln_scan_ohne_zuordnung, ln_freigabe_ohne_empfaenger, ln_unterschrift_fehlt, ln_ruecklauf_zu_pruefen, ln_zuordnung_abweichung, ln_korrektur_angefordert, material_rueckgabe_ueberfaellig, monat_nicht_abschliessbar, dokument_auffaelligkeit, kette_schritt_wartet (par nature), 6× anforderung_ueberfaellig_*, rechnung_ueberfaellig, bg_anzeige_frist, stunden_ohne_lv, traeger_ohne_recht, problem_gemeldet, ln_zeitbefund_offen). Notables : rechnung_ueberfaellig ↔ Ablauf rechnung_verfolgung existe (lien S43 seulement sur `ereignis:rechnung:ausgang_ueberfaellig`) ; bg_anzeige_frist ↔ arbeitsunfall#3 ; material_rueckgabe_ueberfaellig ↔ material_qr#2 (seulement via glocke R26) ; ln_* ↔ ln_anforderung#3/#4.
- Serveur : 18/34 sans Ablauf.

## D. Autopilotes (src/lib/autopilot/autopilot.js)
- Clé maîtresse `zwilling:autopilot_1214` (autopilot.js:11) ; domaines netz, plan, terrain, ln, geld, res, verw, komm (l.12) → clé `autopilot:<d>_1214` (l.13). `autopilotAn(d)` = maîtresse AN ET domaine AN ; « netz » = maîtresse seule (l.27) ; lohn/paie : aucun domaine → toujours faux (l.24-26).
- Niveau 1–5 par domaine (serveur `autopilot_stufen_lesen`) : ≤2 propose, 3 prépare + Ja, ≥4 agit seul (l.37, l.57-60). Lu une fois quand la maîtresse passe AN (l.65-72).
- Défauts : tout AUS (ETAT-CIBLE : zwilling:autopilot_1214, autopilot:plan/terrain/geld/res/verw/komm = prod null ; `autopilot:ln_1214` n'a AUCUNE ligne dans ETAT-CIBLE ni migration garde dédiée). Défaut de conception : la maîtresse seule allume le domaine « netz » (moteur) sans clé de domaine.
- Ce que font les domaines (migrations 20261214*) : plan = Planungsfall-Glocke quotidienne + trace « automatisch » (130000) ; terrain = A1 prévenir l'Absender 24 h après Frist d'une Anforderung, A2 « nicht mehr verfolgen » à 7 j avec Einspruch 24 h (140000) ; res = PSA sous Mindestbestand → fait Netz S112 (170100) ; verw = canal « Sicherheitsrisiko » vers GF (180000) + NK-Fristen + Dokument anfordern (180100/180200) ; komm = Vertretung meldet sich, Weitergabe 3 jours (190000) ; geld = Freigabe Lexoffice automatique (160000) + Abgleich lecture (160100).
- **autopilot:geld_1214 = AUS** : ETAT-CIBLE.json ligne `autopilot:geld_1214 prod null, valeur_ein an` ; aucune migration n'écrit « an » ; `geld_autopilot_an()` exige geld + maîtresse = « an » (20261214160000:72-75) et `geld_lexoffice_auto_freigeben` sort à la 1re ligne sinon (l.85) ; le déclencheur de délai ne fait rien (l.187).
- **Rien ne pousse vers Lexoffice automatiquement** : le Tankbeleg geprüft entre en `wartet_freigabe` « RIEN n'est envoyé avant la Freigabe » (20261201005100 en-tête ③) ; le job kraftstoff-lexoffice (*/5, 20261201005110:20) n'envoie que les lignes déjà libérées par un humain et sort « aus » sous kraftstoff:lexoffice_1201 (prod null) ; geld-lexoffice-auto-abgleich = lecture (20261214160100 en-tête). Réserve : si kraftstoff:lexoffice_1201 passe AN, l'ENVOI d'un Beleg libéré à la main est automatique (transport, pas décision).

## E. Chiffres
- Signaux : 52 règles client + 2 signaux registre serveur = 54 ; + 34 émetteurs serveur (Glocken/rappels/escalades) = **88 sources de signal**.
- Par besitzer (54) : lnb 11, teamleiter 7, einsatzleiter 6, verwaltung 6, material 4, fuhrpark 4, kraftstoff 3, chefin 3, qm 3, lohn 2, projektmanager 2, unterkunft 1, fahrgemeinschaft 1, master 1.
- Sans Ablauf : 31 client + 18 serveur = **49**.
- Défauts : trop tôt 3 · trop tard 6 · délais 6 · doublons 11 familles · mauvais profil / sans destinataire 10 · hors registre 6.
