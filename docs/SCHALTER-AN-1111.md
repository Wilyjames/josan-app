# Interrupteurs — tableau pour la bascule (ordre de Wilfrid 11.11, 14:05Z)

M2.chef-serveur, 11.11.2026. **Lecture seule : rien n'est basculé ici.** La bascule appartient à A seul, staging d'abord, puis prod, en suivant la fiche de chaque interrupteur.

## ALERTE avant toute bascule
- Le train 32a @c18767b15b contient **20261111424000 sans 20261111424010**. 424000 pose donc dès maintenant, porte e42_40 AUS, la policy RESTRICTIVE konto_gueltig_sperre sur ~262 tables et sur storage.objects.
  - Elle est neutre à AUS (konto_gueltig() = vrai).
  - Mais elle change le catalogue des policies : sur ce train, umzug/d9 N4 est rouge (rejoué ici), et environ 13 bancs « une seule policy de lecture » le sont aussi.
  - 424010 (dans m2/mig32-pret-1111) la retire tant que la porte est AUS ; elle est reposée au passage à EIN par konto_gueltig_sperre_setzen(true).
  - **À poser avec 424000, ou juste après.**
- lot-f-lesen-1111/eigen-viele-eintraege ② est rouge sur ce train, par la vitesse seulement (20261111420400, déjà signalé). Ce n'est pas un défaut de l'interrupteur eigen_lesen_viele.

## Sources
- Base : origin/coord/train-ecrans-5 @c18767b15b (train 32a), tenu pour « posé » : une migration présente sur cette branche compte comme posée (✓).
- Fiches : docs/schalter du train, de m2/mig32-pret-1111, de m2/express-flotte-1111 et de m2/s-lohn-freigabe-1111. Cela fait 56 fiches uniques ; la colonne « Où » dit où vit la fiche.
- Interrupteurs sans fiche : un grep des clés read_from / tuer / ->> dans supabase/migrations et src, en annexe B.
- Bancs : ceux que cite la fiche. Le « code » est le code nu du banc rejoué sur le train @c18767b15b, et seulement pour les interrupteurs dont toutes les migrations sont posées. Un banc noté « non joué » ou « hors train » reste à rejouer avant la bascule.

## Comment lire les colonnes
- **Droits.** « réduit ? » veut dire que la fiche parle d'un refus, d'un masque ou d'un retrait : il faut alors lire « Ce que fait EIN » dans la fiche, et compter les comptes concernés AVANT la bascule. Cette colonne vient d'une lecture automatique de la fiche (mots-clés), pas d'une analyse : à confirmer fiche par fiche.
- **Runbook.** La fiche contient une procédure, une reprise ou un rattrapage de données.
- **Ordre.**
  - 1 : migration(s) posée(s), aucun retrait de droit annoncé, pas de runbook.
  - 2 : migration(s) posée(s) avec un effet sur les droits, ou migration non posée (le train d'abord).
  - 3 : runbook, ou retrait de droit large (toutes les tables, tous les comptes). Cette tranche demande une décision écrite et le comptage des comptes concernés.
  - Un interrupteur dont une migration manque (✗) **ne peut pas** être basculé avant la pose de cette migration.

## A · Interrupteurs avec fiche

| # | Interrupteur (clé) | Fiche (où) | Migration(s) | Banc AN · code | Droits | Runbook | Ordre |
|---|---|---|---|---|---|---|---|
| 1 | `berliner_tag` | docs/schalter/berliner-tag.md (train) | 20261111400100 ✓, 20261111301000 ✓ | sante-prod/s4-jour-de-berlin-sql-pglite.test.js → code 0 | aucun annoncé | non | 1 · d'abord |
| 2 | `eigen_lesen_viele` | docs/schalter/eigen-lesen-viele.md (train) | 20261111106300 ✓ | lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js → code 1 | aucun annoncé | non | 1 · d'abord |
| 3 | `kvs:lohn, lohn` | docs/schalter/f2-gruppe8-lohn-buero.md (train) | 20261031098000 ✓ | — | aucun annoncé | non | 1 · d'abord |
| 4 | `glocke:dm_zurueckziehen` | docs/schalter/glocke-dm-zurueckziehen.md (train) | 20261111423120 ✓ | m2-s-komm/lot2-glocke-pglite.test.js → code 0 | aucun annoncé | non | 1 · d'abord |
| 5 | `komm:konto_inaktiv_zu` | docs/schalter/komm-konto-inaktiv-zu.md (train) | 20261111423120 ✓ | m2-s-komm/lot2-glocke-pglite.test.js → code 0 | aucun annoncé | non | 1 · d'abord |
| 6 | `mitteilungen:ma_schutz` | docs/schalter/mitteilungen-ma-schutz.md (train) | 20261111423110 ✓ | m2-s-komm/lot2-glocke-pglite.test.js → code 0 | aucun annoncé | non | 1 · d'abord |
| 7 | `app_state:stempel` | docs/schalter/app-state-stempel.md (mig32-pret) | 20261111426000 ✗ | m2-s-realtime/app-state-stempel-pglite.test.js (hors train) | réduit ? | non | 2 · ensuite (migration non posée) |
| 8 | `bestaetigung:woche_ablehnung_kommend` | docs/schalter/bestaetigung-woche-ablehnung.md (train) | — | rev-bestaetigung-1111/r6-ganze-woche-abgelehnt-schont-die-gearbeiteten.test.js (non joué) | réduit ? | non | 2 · ensuite (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 9 | `chantier:spiegel_fest` | docs/schalter/chantier-spiegel-fest.md (train) | 20261111421300 ✓ | m2-s-chantier/spiegel-schreiben-fest-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 10 | `chantier:spiegel_lesen_wie_kv` | docs/schalter/chantier-spiegel-lesen-wie-kv.md (train) | 20261111421500 ✓, 20261111421300 ✓ | m2-s-chantier/spiegel-lesen-wie-kv-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 11 | `chat:tabellen_schutz` | docs/schalter/chat-tabellen-schutz.md (train) | 20261111423210 ✓ | m2-s-komm/lot3-chat-tabellen-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 12 | `dispo:nachricht_grenze` | docs/schalter/dispo-nachricht-grenze.md (mig32-pret) | 20261111423420 ✗ | m2-s-chantier/dispo-senden-reagieren-pglite.test.js (hors train) | aucun annoncé | non | 2 · ensuite (migration non posée) |
| 13 | `(voir fiche)` | docs/schalter/eigen-eintrag.md (train) | 20261111102000 ✓, 20261110120000 ✓ | — | réduit ? | non | 2 · ensuite |
| 14 | `(voir fiche)` | docs/schalter/eigen-zeile.md (train) | 20261110120000 ✓ | — | réduit ? | non | 2 · ensuite |
| 15 | `e42_43` | docs/schalter/einfuegen-nur-lesbar.md (train) | 20261111424300 ✓ | — | réduit ? | non | 2 · ensuite |
| 16 | `(voir fiche)` | docs/schalter/entscheidungen-nur_recht.md (train) | — | parcours-030-1111/lohn-blick-in-fremder-file.test.js (non joué) | aucun annoncé | non | 2 · ensuite (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 17 | `(voir fiche)` | docs/schalter/f2.md (train) | — | schalter/f2-pruefen.test.js (non joué) | aucun annoncé | non | 2 · ensuite (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 18 | `(voir fiche)` | docs/schalter/geld-sicht.md (train) | 20261111109000 ✓, 20261111109100 ✓, 20261110110100 ✓ | lot-j-geld-sicht/geld-sicht-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 19 | `glocke:empfaenger_schutz` | docs/schalter/glocke-empfaenger-schutz.md (train) | 20261111423110 ✓ | m2-s-komm/lot2-glocke-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 20 | `kasten_kraftstoff_betrag` | docs/schalter/kasten-kraftstoff-betrag.md (train) | — | u-app2-1111/p043-1-kasten-kraftstoff-betrag-schalter.test.js (non joué) ; u-app2-1111/p023-d1-einsatzleitung-kraftstoff-geld.test.js (non joué) | aucun annoncé | non | 2 · ensuite (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 21 | `(voir fiche)` | docs/schalter/koordination-anhang-glocke-wie-bericht.md (train) | — | rev-koordination-1111/r6-anhang-glocke-profil-fuer-profil.test.js (non joué) | réduit ? | non | 2 · ensuite (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 22 | `(voir fiche)` | docs/schalter/koordination-loeschen-nur-poseur.md (train) | — | rev-koordination-1111/tranche-loeschen-nur-poseur.test.js (hors train) | réduit ? | non | 2 · ensuite (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 23 | `(voir fiche)` | docs/schalter/ln-anforderung-schliessen.md (train) | — | rev-ln-1111/n15-anforderung-schliessen.test.js (non joué) | aucun annoncé | non | 2 · ensuite (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 24 | `ln_ma_digital` | docs/schalter/ln-ma-digital.md (train) | 20261111306000 ✓, 20261107192500 ✓, 20261111306100 ✓ | rev-ln-1111/ln-digital-ma-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 25 | `lohn:freigabe_monat_garde` | docs/schalter/lohn-freigabe-monat-garde.md (s-lohn-freigabe) | 20261111420900 ✗ | m2-s-chantier/lohn-freigabe-monat-garde-pglite.test.js (hors train) | réduit ? | non | 2 · ensuite (migration non posée) |
| 26 | `(voir fiche)` | docs/schalter/lot-l-antraege-eigen-strikt.md (train) | 20261111419500 ✓, 20261103172100 ✓ | lot-l-f-l2-2/antraege-homonym-eigen-strikt-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 27 | `material:miete_zeilen` | docs/schalter/material-miete-zeilen.md (train) | 20261111101000 ✓, 20261110110100 ✓ | lot-a/miete-zeilen-pglite.test.js → code 0 ; k1/r3637-u4-material-anmeldung-eng-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 28 | `material_tagesnachricht_schreibrecht` | docs/schalter/material-tagesnachricht-schreibrecht.md (train) | — | u-app2-1111/p074-tagesnachricht-schalter.test.js (non joué) | aucun annoncé | non | 2 · ensuite (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 29 | `paie_spiegel_nur_server` | docs/schalter/paie-spiegel-nur-server.md (train) | 20261111420200 ✓ | m2-s-paie/s-paie-07-spiegel-nur-server-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 30 | `pflichten:medizin_unbewertet` | docs/schalter/pflichten-medizin-unbewertet.md (train) | — | mod-pflichten-1111/rev-pflichten-kopf.test.js (hors train) | réduit ? | non | 2 · ensuite (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 31 | `pflichten:umfang0_ohne_plakette` | docs/schalter/pflichten-umfang0-ohne-plakette.md (train) | — | mod-pflichten-1111/rev-pflichten-kopf.test.js (hors train) | aucun annoncé | non | 2 · ensuite (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 32 | `plan:treffpunkt_nur_uk_kraft` | docs/schalter/plan-treffpunkt-nur-uk-kraft.md (express-flotte) | — | hotfix-flotte-1111/treffpunkt-schalter.test.js (hors train) | réduit ? | non | 2 · ensuite (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 33 | `(voir fiche)` | docs/schalter/projekte-revue-1111.md (train) | — | — | réduit ? | non | 2 · ensuite (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 34 | `sakra:empfaenger_nur` | docs/schalter/sakra-empfaenger-nur.md (train) | 20261111421000 ✓, 20261111111000 ✗ | m2-s-chantier/sakra-kanal-empfaenger-pglite.test.js (non joué) | réduit ? | non | 2 · ensuite (migration non posée) |
| 35 | `sakra:schreiben_fest` | docs/schalter/sakra-schreiben-fest.md (mig32-pret) | 20261111421800 ✗ | m2-s-chantier/sakra-schreiben-fest-pglite.test.js (hors train) | aucun annoncé | non | 2 · ensuite (migration non posée) |
| 36 | `e42_42` | docs/schalter/spiegel-nur-trigger.md (train) | 20261111424200 ✓ | m2-s-droits/s-droits-02-spiegel-nur-trigger-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 37 | `stammdaten.schreiben_ohne_plan` | docs/schalter/stammdaten-schreiben-ohne-plan.md (train) | 20261111400200 ✓ | u-roles-1111/stamm-schreiben-ohne-plan-schalter.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 38 | `(voir fiche)` | docs/schalter/suche-antraege_nur_antr.md (train) | — | parcours-082-1111/suche-zeigt-fremde-antraege.test.js (non joué) | aucun annoncé | non | 2 · ensuite (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 39 | `team:verwalter_wirksam` | docs/schalter/team-verwalter-wirksam.md (train) | 20261111423030 ✓ | m2-s-komm/lot1-gruppen-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 40 | `(voir fiche)` | docs/schalter/umzug-u5.md (train) | 20261031500100 ✓, 20261031500000 ✓, 20261031500200 ✓ | umzug-d5/d5-regeln-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 41 | `(voir fiche)` | docs/schalter/umzug-u6.md (train) | 20261031161100 ✓, 20261031160000 ✓, 20261031510000 ✓ | umzug-u6/d6-zeilen-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 42 | `(voir fiche)` | docs/schalter/umzug-u7.md (train) | 20261031161100 ✓, 20261031161500 ✓, 20261031520000 ✓, 20261031520100 ✓ | umzug-d7/d7-schreib-zeile-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 43 | `(voir fiche)` | docs/schalter/umzug-u8.md (train) | 20261031161100 ✓, 20261031530000 ✓ | umzug-u8/u8-zeilen-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 44 | `unterkunft:monat_garde` | docs/schalter/unterkunft-monat-garde.md (train) | 20261111421600 ✓ | m2-s-chantier/unterkunft-monat-garde-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 45 | `verlauf:kv, verlauf` | docs/schalter/verlauf-nur-insert.md (train) | — | k4/eventlog-kollision-last-pglite.test.js (non joué) | réduit ? | non | 2 · ensuite (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 46 | `(voir fiche)` | docs/schalter/vertrag-komma.md (train) | — | mod-lib-1111/k7-k8-vertrag-unterweisung.test.js (non joué) | aucun annoncé | non | 2 · ensuite (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 47 | `(voir fiche)` | docs/schalter/zeile-lesen.md (train) | 20261101570000 ✓, 20261103120800 ✓ | zeile-b/lies-zeile-pglite.test.js → code 0 | réduit ? | non | 2 · ensuite |
| 48 | `kvs:dokumente, verlauf` | docs/schalter/d2-runbook.md (train) | 20261031021000 ✓ | schalter/d2-umgeher.test.js (hors train) | réduit ? | oui | 3 · en dernier |
| 49 | `kvs:dokumente` | docs/schalter/d2.md (train) | 20261031021000 ✓ | schalter/d2-leser-ansichten.test.js (hors train) ; schalter/d2-leser-paritaet.test.js → code 0 | réduit ? | oui | 3 · en dernier |
| 50 | `datei_kopf` | docs/schalter/datei-kopf.md (train) | 20261111106100 ✓, 20261111106200 ✓ | lot-f-lesen-1111/datei-kopf-pglite.test.js → code 0 | aucun annoncé | oui | 3 · en dernier |
| 51 | `dokumente:cas` | docs/schalter/dokumente-cas-fiche-runbook.md (train) | 20261031022000 ✓ | — | aucun annoncé | oui | 3 · en dernier |
| 52 | `kraftstoff, ln` | docs/schalter/edge-backfill-streng.md (train) | — | m2-s-edge/backfill.test.js (non joué) | réduit ? | oui | 3 · en dernier (aucune migration citée par la fiche : interrupteur d'app ? voir fiche) |
| 53 | `e42_40` | docs/schalter/konto-gueltig.md (train) | 20261111424000 ✓, 20261111424100 ✓ | m2-s-droits/s-droits-01-konto-gueltig-pglite.test.js → code 0 | **réduit, large** | non | 3 · en dernier |
| 54 | `material:rueckgabe_nachholen` | docs/schalter/material-rueckgabe-runbook.md (train) | 20261031151000 ✓, 20261031151100 ✓, 20261031151400 ✓ | k1/material-rueckgabe-einreichen-pglite.test.js → code 0 ; k1/material-rueckgabe-grenzen-pglite.test.js → code 0 | réduit ? | oui | 3 · en dernier |
| 55 | `(voir fiche)` | docs/schalter/umzug-kern.md (train) | 20261031161800 ✓, 20261031161900 ✓, 20261031161950 ✓ | — | réduit ? | oui | 3 · en dernier |
| 56 | `schreib_zeile.plan_week, planung` | docs/schalter/umzug-u9.md (train) | 20261101565000 ✓, 20261101565100 ✓, 20261103170000 ✓, 20261103170100 ✓ | umzug/d9-plan-week-pglite.test.js → code 0 ; umzug/d9-pglite.test.js → code 1 | réduit ? | oui | 3 · en dernier |

Titre de chaque fiche, pour retrouver l'effet :
1. berliner-tag.md — Schalter `read_from["berliner_tag"]` — der gezählte Tag des Servers ist der Berliner Tag (F-S4)
2. eigen-lesen-viele.md — Schalter `read_from["eigen_lesen_viele"]` — die Part eines Wertes mit vielen Einträgen
3. f2-gruppe8-lohn-buero.md — Schalter F2 · Gruppe 8 `lohn_buero` — Runbook für den Deploy
4. glocke-dm-zurueckziehen.md — Schalter `glocke:dm_zurueckziehen` (M2.s-komm, S-KOMM-11, 11.11.2026)
5. komm-konto-inaktiv-zu.md — Schalter `komm:konto_inaktiv_zu` (M2.s-komm, S-KOMM-10, 11.11.2026)
6. mitteilungen-ma-schutz.md — Schalter `mitteilungen:ma_schutz` (M2.s-komm, S-KOMM-09, 11.11.2026)
7. app-state-stempel.md — Interrupteur `read_from["app_state:stempel"] = "server"` (M2.s-realtime, S-RT-01/02/03)
8. bestaetigung-woche-ablehnung.md — Schalter `bestaetigung:woche_ablehnung_kommend` (Revue bestaetigung, 11.11.2026 — POUR WILFRID)
9. chantier-spiegel-fest.md — Schalter `read_from["chantier:spiegel_fest"]` — Spiegel und Archiv des Bereichs Baustelle nicht mehr direkt schreibbar
10. chantier-spiegel-lesen-wie-kv.md — Schalter `read_from["chantier:spiegel_lesen_wie_kv"]` — Spiegel zeigen nicht mehr als die KV-Part
11. chat-tabellen-schutz.md — Schalter `chat:tabellen_schutz` (M2.s-komm, S-KOMM-13/14/15, 11.11.2026)
12. dispo-nachricht-grenze.md — Schalter `read_from["dispo:nachricht_grenze"]` — Dispo-Direktnachricht : Grenzen beim Senden
13. eigen-eintrag.md — Runbook · Schalter `eigen_eintrag` — Tankanfragen und Anträge „eine Anfrage = eine Zeile“ (LOT B)
14. eigen-zeile.md — Runbook · Schalter `eigen_zeile` — die Teil-Schreibung „nur die eigene Zeile“ (SANS COLLISION 1)
15. einfuegen-nur-lesbar.md — Interrupteur · porte `e42_43` (app_state_c15_schalter) — on ne crée pas une clé du KV qu'on ne lit pas
16. entscheidungen-nur_recht.md — Schalter `entscheidungen:nur_recht` — eine Entscheidung mit `nurRecht` geht nur an Profile, die das Recht tragen
17. f2.md — Schalter F2 – Runbook (vorbereitet, nichts umgelegt)
18. geld-sicht.md — Geld-Sicht (`geld_sicht.<Teil>`): Beträge gehen nur an Profile mit dem Recht
19. glocke-empfaenger-schutz.md — Schalter `glocke:empfaenger_schutz` (M2.s-komm, S-KOMM-08, 11.11.2026)
20. kasten-kraftstoff-betrag.md — Schalter `kasten_kraftstoff_betrag` — die €-Beträge im Baustellenkasten des Wochenplans („⛽ Kraftstoff & Tankbelege“)
21. koordination-anhang-glocke-wie-bericht.md — Runbook · Schalter `koordination:anhang_glocke_wie_bericht` — die Glocke des nachgereichten Anhangs wie die des Berichts
22. koordination-loeschen-nur-poseur.md — Runbook · Schalter `koordination:loeschen_nur_poseur` — „Nur wer die Aufgabe gegeben hat, kann sie löschen“
23. ln-anforderung-schliessen.md — Runbook · Schalter `ln:anforderung_schliessen` (REV-LN 1111 · Entscheidung Nr. 15, anforderungen D2)
24. ln-ma-digital.md — Runbook · Schalter `ln_ma_digital` — « digital erfasst ✓ » des Mitarbeiters (REV-LN 1111 · P002-4)
25. lohn-freigabe-monat-garde.md — Schalter `read_from["lohn:freigabe_monat_garde"]` — keine Lohn-Freigabe in einem abgeschlossenen Monat
26. lot-l-antraege-eigen-strikt.md — Schalter `antraege_eigen_strikt` (AUS = Standard) — LOT L · F-L2-2 (11.11.2026)
27. material-miete-zeilen.md — Runbook · Mietmaterial: eine Zeile je Mietvorgang · Schalter `material:miete_zeilen`
28. material-tagesnachricht-schreibrecht.md — Schalter `material_tagesnachricht_schreibrecht` — „Tages-Nachricht“ im Material › Woche nur mit Schreibrecht Material
29. paie-spiegel-nur-server.md — Interrupteur `read_from.paie_spiegel_nur_server` — S-PAIE-07 (M2.s-paie, 11.11.2026)
30. pflichten-medizin-unbewertet.md — Schalter `read_from["pflichten:medizin_unbewertet"]` — Pflichten und Deckung, medizinische Pflichten ohne Leserecht
31. pflichten-umfang0-ohne-plakette.md — Schalter `read_from["pflichten:umfang0_ohne_plakette"]` — Pflichten und Deckung ohne Pflicht
32. plan-treffpunkt-nur-uk-kraft.md — Schalter `plan:treffpunkt_nur_uk_kraft` (HOTFIX-FLOTTE, 11.11.2026 — Bascule : Wilfrid)
33. projekte-revue-1111.md — Schalter der Revue projekte (11.11.2026)
34. sakra-empfaenger-nur.md — Schalter `read_from["sakra:empfaenger_nur"]` — Sakra-Kanal : eine gerichtete Nachricht liest nur ihr Empfänger
35. sakra-schreiben-fest.md — Schalter `read_from["sakra:schreiben_fest"]` — Sakra-Kanal : Anheften und « gelesen »
36. spiegel-nur-trigger.md — Interrupteur · porte `e42_42` (app_state_c15_schalter) — 9 tables miroir du KV : écriture par le déclencheur seulement
37. stammdaten-schreiben-ohne-plan.md — Schalter `stammdaten.schreiben_ohne_plan` (A.u-roles, 11.11.2026 — Bascule : A)
38. suche-antraege_nur_antr.md — Schalter `suche:antraege_nur_antr` — die Lupe zeigt Anträge nur dem Profil mit der Ansicht „Anträge“
39. team-verwalter-wirksam.md — Schalter `team:verwalter_wirksam` (M2.s-komm, S-KOMM-06, 11.11.2026)
40. umzug-u5.md — Umzug D5 (vormals U5): Stammdaten, Verwaltung, Personalakte, Qualis, Fuhrpark, Dispo-Profile
41. umzug-u6.md — Umzug D6 (U6): Bestätigung, Zeit, Durchführung. Jede Domäne schreibt ihre Zeile.
42. umzug-u7.md — Umzug D7 (Los U7): Anträge, LN, Lohn — Schalter `read_from["schreib_zeile.<d>"] = "ein"` — Runbook
43. umzug-u8.md — UMZUG Los U8/D8 (Betrieb) — Schalter `read_from["schreib_zeile.<domaene>"] = "ein"` — Runbook
44. unterkunft-monat-garde.md — Schalter `read_from["unterkunft:monat_garde"]` — geschlossener Monat auch am Server zu (Wohnen)
45. verlauf-nur-insert.md — Schalter · `read_from["verlauf:kv"] = "aus"` (Verlauf nur noch als Insert)
46. vertrag-komma.md — Interrupteur `vertrag_komma` — la virgule allemande lue dans les volumes du contrat (audit lib K7)
47. zeile-lesen.md — Lesen aus den Zeilen (`lies_zeile.<d>`): chat, kraftstoff, ln
48. d2-runbook.md — Runbook D2 · `read_from["kvs:dokumente"]` → `tables`
49. d2.md — Schalter D2 · `read_from["kvs:dokumente"]` → `tables`
50. datei-kopf.md — Schalter `read_from["datei_kopf"]` — der Kopf einer Pièce ohne ihre Octets
51. dokumente-cas-fiche-runbook.md — Schalter `read_from["dokumente:cas"] = "fiche"` (EXT-28 D2) — Runbook
52. edge-backfill-streng.md — Schalter · `edge_backfill_streng` — der Backfill löscht nicht und schreibt keine Konto-Bewegung
53. konto-gueltig.md — Interrupteur · porte `e42_40` (app_state_c15_schalter) — compte désactivé / sans profil : plus rien au serveur
54. material-rueckgabe-runbook.md — Runbook · Material-Rückgabe: enge Tür, Netz-Ausstand, Schalter `material:rueckgabe_nachholen`
55. umzug-kern.md — KERN-Runbook · Umzug „eine Zeile je Domäne“ (K1-UMZUG-U1)
56. umzug-u9.md — UMZUG D9 (Los U9 « Rest ») — jede Domäne ihre Zeile

## B · Clés d'interrupteur trouvées dans le code, sans fiche
Ce sont des interrupteurs de **source de lecture** (read_from[domaine] = "server" / "tables") ou des portes c15 (e16…e22). Le grep peut aussi remonter des mots qui ne sont pas des interrupteurs (par exemple « jahr », « verlauf_marke »). Aucune fiche, donc **ne rien basculer** avant d'avoir écrit leur fiche et rejoué leur banc. La colonne « où » donne les deux premiers fichiers qui citent la clé, sur le train.

| Clé | Où (2 premiers fichiers) |
|---|---|
| `abwesenheit:selbstrueckzug` | src/modules/abwesenheit/__tests__/fehler71-erfassen-hat-seinen-rueckweg-in-entscheiden.test.js src/modules/abwesenheit/__tests__/k3-fn-retours-selbstrueckzug-knopf.test.jsx |
| `akten_zeilen_setzen` | src/modules/projekte/zeilenTuer.js supabase/migrations/20261031171100_u2_akten_schreib_zeile.sql |
| `archive_auf_abruf` | src/data/repositories/planung.js src/legacy/App.jsx |
| `bestaetigung:erinnerung_ep_server` | supabase/migrations/20261107180100_ps03_einsatzplanung_bestaetigung_erinnerung.sql |
| `bestaetigung:erinnerung_server` | supabase/migrations/20261106120600_lauf4_bestaetigung_erinnerung.sql supabase/migrations/20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql |
| `c15:e23` | src/legacy/App.jsx src/lib/bilanzKraftstoff.js |
| `chat:bilanz` | src/data/backendFlag.js src/lib/echtzeitKarte.js |
| `dateien_file` | src/data/backendFlag.js src/modules/demo/__tests__/qcm-f9-demo-nur-alter-speicher.test.js |
| `dateien_foto` | src/data/backendFlag.js src/modules/demo/__tests__/qcm-f9-demo-nur-alter-speicher.test.js |
| `dokumente:blob` | supabase/migrations/20261103171100_lotb_dokumente_blob_nachzug.sql supabase/migrations/20261103171300_lotb_dokumente_blob_nachzug_ein.sql |
| `dokumente:fristen_server` | supabase/migrations/20261105040000_audit_e6_dokument_ablauf_ma_glocken.sql supabase/migrations/20261105040300_audit_e6_ma_fristen_takt.sql |
| `dokumente:koepfe` | src/lib/dokument/listenLeser.js |
| `dokumente:ma_direkt` | supabase/migrations/20261105060000_audit_e7_dokument_ma_direkt.sql |
| `dokumente_zeilen_setzen` | src/lib/dokument/zeilenTuer.js src/lib/liesZeile.js |
| `dossiers:cas` | src/modules/demo/__tests__/qcm-f9-demo-nur-alter-speicher.test.js supabase/migrations/20261031171200_u2_dossiers_schreib_zeile.sql |
| `dossiers_zeilen_setzen` | src/modules/smart/zeilenTuer.js supabase/migrations/20261031171500_u2_mehr_eintrag_regeln.sql |
| `e16` | src/lib/__tests__/w3f-fichen-nach-dem-profil.test.js src/lib/dokument/ablage.js |
| `e16_01` | src/lib/dokument/ablage.js src/lib/dokument/dokumentKetten.js |
| `e18` | src/lib/baustellenArchiv.js src/modules/koordination/__tests__/audit-gf-03-qm-weist-zu.test.jsx |
| `e19` | src/lib/rechteKatalog.js supabase/migrations/20261031160500_c15_e19_chat_abteilungen.sql |
| `e20` | src/lib/__tests__/f1-die-checkliste-einer-a-nummer.test.js src/modules/dispoteam/__tests__/dispoteam-arten.test.jsx |
| `e21` | src/legacy/App.jsx src/legacy/__tests__/lot-abw-fuhrpark-03-der-schirm-las-nur-den-spiegel.test.js |
| `e22_12` | supabase/migrations/20261031160400_c15_e22_12_ki_recht.sql supabase/migrations/20261104100500_audit_q5_e22_12_ki_ein.sql |
| `e22_14` | supabase/migrations/20261031160700_c15_e22_14_struktur_nur_dispo.sql supabase/migrations/20261104120300_audit_b_lesen_nur_dispo.sql |
| `jahr` | src/data/broadcast.js src/diagnose/gate-sweep.json |
| `kvs:baustellenfotos` | supabase/migrations/20261031095060_f2_kvs_baustellenfotos.sql supabase/migrations/20261031095070_f2_kvs_baustellenfotos_papierkorb.sql |
| `kvs:baustellenfotos_papierkorb` | supabase/migrations/20261031095070_f2_kvs_baustellenfotos_papierkorb.sql |
| `kvs:dateien_archiv` | supabase/migrations/20261031095010_f2_kvs_dateien_archiv.sql |
| `kvs:dateien_status` | supabase/migrations/20261031095020_f2_kvs_dateien_status.sql |
| `kvs:datencenter` | supabase/migrations/20261031095030_f2_kvs_datencenter.sql |
| `kvs:dokumentation_regeln` | supabase/migrations/20261031095050_f2_kvs_dokumentation_regeln.sql |
| `kvs:dokumentkatalog` | supabase/migrations/20261031095040_f2_kvs_dokumentkatalog.sql |
| `kvs:fileindex` | supabase/migrations/20261031095090_f2_kvs_fileindex.sql |
| `kvs:ln_postfach` | supabase/migrations/20261031095080_f2_kvs_ln_postfach.sql |
| `kvs:lohnsaetze` | supabase/migrations/20261031070000_ext_e_lohnsaetze_form.sql supabase/migrations/20261103120200_perf_lese_form_cache.sql |
| `kvs:material` | — |
| `kvs:monatsabschluss` | supabase/migrations/20261031091000_ext_f1_monatsabschluss_lesen.sql |
| `kvs:tankbelegzuordnung` | — |
| `ln:unterschrift_server` | supabase/migrations/20261105040200_audit_e6_ln_unterschrift_erinnerung.sql supabase/migrations/20261105040300_audit_e6_ma_fristen_takt.sql |
| `lohn:sammelruecknahme` | src/lib/echtzeitKarte.js src/modules/lohn/__tests__/fehler70-sammel-ruecknahme.test.js |
| `material:baustellen_qr` | src/modules/material/__tests__/k1-material-qr-je-artikel.test.js src/modules/material/baustellenQr.js |
| `material:schreib_zeile` | — |
| `notation:vorschlag_null_weglassen` | src/modules/notation/HORS-PERIMETRE-1111.md src/modules/notation/repository.js |
| `notifications:kv` | src/data/quellenRegister.js src/lib/backup.js |
| `papierkorb:leeren_sicherung` | — |
| `push:abo_erinnerung` | supabase/migrations/20261106150350_rappels_push_abdeckung.sql supabase/migrations/20261106150351_rappels_push_aktivitaet.sql |
| `schreib_zeile.akten` | src/modules/projekte/repository.js src/modules/projekte/zeilenTuer.js |
| `schreib_zeile.dokumente` | src/lib/dokument/ablage.js src/lib/dokument/unterschriftNachpruefen.js |
| `schreib_zeile.dossiers` | src/modules/smart/dossierRepository.js src/modules/smart/zeilenTuer.js |
| `schreib_zeile.eventlog` | src/lib/verlauf.js src/lib/verlaufTabelle.js |
| `schreib_zeile.fuelreq` | supabase/migrations/20261031190000_umzug_u5_fuelreq_schreib_zeile.sql supabase/migrations/20261031190300_umzug_u5_fuelreq_geld_teile_blob.sql |
| `schreib_zeile.fuelwk` | supabase/migrations/20261031190200_umzug_u5_fuelwk_schreib_zeile.sql |
| `schreib_zeile.kaskade_journal` | src/lib/kaskade-journal.js supabase/migrations/20261031163320_u3_kaskade_journal_zeile_anmelden.sql |
| `schreib_zeile.lohnsaetze` | src/lib/lohnsaetze.js supabase/migrations/20261031163310_u3_lohnsaetze_zeile_anmelden.sql |
| `schreib_zeile.notifv2` | src/modules/notifications/repository.js supabase/migrations/20261031163340_u3_notifv2_zeile_anmelden.sql |
| `schreib_zeile.praesenz` | src/data/repositories/planung.js supabase/migrations/20261031163330_u3_praesenz_zeile_anmelden.sql |
| `schreib_zeile.tankbelegzuordnung` | supabase/migrations/20261031190100_umzug_u5_tankbelegzuordnung_schreib_zeile.sql |
| `tuer_nachtschicht_ende` | src/modules/einsatzsteuerung/__tests__/p026-1-nachtschicht-papiere-am-endtag.test.js src/modules/einsatzsteuerung/logic.js |
| `unterkunft:fristen_server` | supabase/migrations/20261105010200_audit_e3_unterkunft_fristen_glocken.sql |
| `unterweisung:fristen_server` | supabase/migrations/20261105040100_audit_e6_unterweisung_faellig_glocken.sql supabase/migrations/20261105040300_audit_e6_ma_fristen_takt.sql |
| `verlauf_marke` | src/lib/__tests__/r3638-tempo-lage-bilanz.test.js src/lib/__tests__/r3638-tempo-marke.test.js |
| `verlauf_nutzung` | src/legacy/App.jsx src/lib/__tests__/r3638-tempo-menue-zaehler.test.js |

## C · Ordre conseillé, en résumé
1. Les lignes « 1 · d'abord » dont le banc est code 0, une par une, en contrôlant après chacune ce que dit sa fiche.
2. Les lignes « 2 · ensuite » qui ont migration ✓ et banc 0, en comptant d'abord les comptes touchés (requête de la fiche).
3. Les lignes « 3 · en dernier » : runbooks et retraits larges. Décision écrite de Wilfrid, staging d'abord. Exemple : konto-gueltig, dont la policy restrictive est posée par konto_gueltig_sperre_setzen(true) au passage à EIN (20261111424010).
4. Annexe B : aucune bascule tant qu'il n'y a pas de fiche.
