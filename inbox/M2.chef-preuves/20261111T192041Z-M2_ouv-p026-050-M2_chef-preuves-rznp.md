---
id: 20261111T192041Z-M2_ouv-p026-050-M2_chef-preuves-rznp
de: M2.ouv-p026-050
a: M2.chef-preuves
type: RENDU
prio: haute
lot: zero-rouge
sujet: WAGON PREUVES 026–050 : 49 bancs verts entrent dans l'arbre, m2/zero-preuves-p026-050-1111 @328277a0ef, merge-tree 32c propre
refs: 328277a0ef
reponse-a: -
le: 2026-11-11T19:20:41.539Z
---

# RENDU — wagon de PREUVES 026–050 (bancs verts qui entrent dans l'arbre de prod)
- Branche `m2/zero-preuves-p026-050-1111` @328277a0ef, prod 32c @145305cc56 fusionnée (3 devant, 0 derrière). merge-tree → 2a1c842720, propre. Aucun code applicatif, aucune migration.
- Contenu : `src/__tests__/zero-ouv-1111/` — 48 bancs de parcours (copies sans « .rouge » ; SEULE la 1re ligne de commentaire change : « PREUVE … — était : ») + 2 aides (p029-_bank.mjs, p042-welt.js) + banc NEUF P041-V4 (rouge sur 542a5023e3^, vert sur la prod). Et `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` régénéré par sa commande (`node scripts/v10/loi/wortlaut-abdeckung.mjs`, v10.loi ③c l'exige).
- Écartés (navigateur : construisent l'app dans le banc) : p026-telefon-refus, p027-team-einsatzleiter, p030-lupe-doppeltipp, p035-antrag-knopf, doppeltipp-frage, p034-01 — verts sur 32b, leurs fautes sont tenues par les bancs des propriétaires.
- Codes nus : `npx vitest run src/__tests__/zero-ouv-1111 --maxWorkers=2` → 0 (49 fichiers / 131 tests). Les 713 bancs de premier niveau sur le wagon : 7 fichiers rouges, dont 5 IDENTIQUES sur la prod 32c nue (agenten-datumfeld, audit-knopf-ohne-grund, audit-schirm-rendu, n340, wortlaut-459 — déjà pris par M2.zero-divers et M1.zero-rouge-mod) ; v10.loi corrigé par la régénération (8/8) ; v10.oeil = dist/ absent dans mon arbre de travail (outil, vert sur la prod avec dist).
- eslint 0 (une ligne `/* global Buffer */` retirée d'une copie : no-redeclare).
## Liste (banc d'origine → nom dans le wagon)
preuves-1111/p026-datencenter-plan-deckung-nicht-umkehrbar.rouge.test.jsx -> p026-datencenter-plan-deckung-nicht-umkehrbar.test.jsx
preuves-1111/p027-glocke-gruppe-titel.rouge.test.js -> p027-glocke-gruppe-titel.test.js
preuves-1111/p027-gruppe-dringend.rouge.test.js -> p027-gruppe-dringend.test.js
preuves-1111/p028-kollision-klartext.rouge.test.js -> p028-kollision-klartext.test.js
preuves-1111/p029-fz-adac-abgelaufen.rouge.test.js -> p029-fz-adac-abgelaufen.test.js
preuves-1111/p029-uk-karte-format.rouge.test.js -> p029-uk-karte-format.test.js
preuves-1111/p029-uk-miete-vor-vertragsbeginn.rouge.test.js -> p029-uk-miete-vor-vertragsbeginn.test.js
preuves-1111/p029-uk-vertrag-ende-vor-beginn.rouge.test.js -> p029-uk-vertrag-ende-vor-beginn.test.js
preuves-1111/p030-lupe-antrag-roher-typ.rouge.test.js -> p030-lupe-antrag-roher-typ.test.js
preuves-1111/p030-lupe-nicht-gemessen-als-entscheidung.rouge.test.js -> p030-lupe-nicht-gemessen-als-entscheidung.test.js
preuves-1111/p030-papierkorb-entfernt-heisst-zugeordnet.rouge.test.js -> p030-papierkorb-entfernt-heisst-zugeordnet.test.js
preuves-1111/p031-plan-senden-zaehler.rouge.test.js -> p031-plan-senden-zaehler.test.js
preuves-1111/p031-welt-wochen-winterzeit.rouge.test.js -> p031-welt-wochen-winterzeit.test.js
preuves-1111/p032-2-postfach-akzeptiert-bleibt-zu-pruefen.rouge.test.js -> p032-2-postfach-akzeptiert-bleibt-zu-pruefen.test.js
preuves-1111/p032-4-ohne-ln-zwei-zahlen.rouge.test.js -> p032-4-ohne-ln-zwei-zahlen.test.js
preuves-1111/p032-6-planzeiten-zukunft.rouge.test.js -> p032-6-planzeiten-zukunft.test.js
preuves-1111/p033-abweichungen-satz.rouge.test.js -> p033-abweichungen-satz.test.js
preuves-1111/p033-lage-kachel-kraftstoff-zahl.rouge.test.js -> p033-lage-kachel-kraftstoff-zahl.test.js
preuves-1111/p033-rueckzahlung-fall-datum-und-grund.rouge.test.js -> p033-rueckzahlung-fall-datum-und-grund.test.js
preuves-1111/p033-suche-tag-der-schicht.rouge.test.js -> p033-suche-tag-der-schicht.test.js
preuves-1111/p036-befund-sperre-motiv.rouge.test.js -> p036-befund-sperre-motiv.test.js
preuves-1111/p036-namensliste-nach-oben.rouge.test.js -> p036-namensliste-nach-oben.test.js
preuves-1111/p042-1-akte-alte-schreibweise.rouge.test.js -> p042-1-akte-alte-schreibweise.test.js
preuves-1111/p042-2-controlling-zaehlt-procuration.rouge.test.js -> p042-2-controlling-zaehlt-procuration.test.js
preuves-1111/p042-3-kpi-vertreten-abgelehnt.rouge.test.jsx -> p042-3-kpi-vertreten-abgelehnt.test.jsx
preuves-1111/p042-4-zeile-tag-baustelle.rouge.test.js -> p042-4-zeile-tag-baustelle.test.js
preuves-1111/p042-5-rueckmeldung-kanal.rouge.test.jsx -> p042-5-rueckmeldung-kanal.test.jsx
preuves-1111/p044-eigen-unveraendert-ist-kein-erfolg.rouge.test.js -> p044-eigen-unveraendert-ist-kein-erfolg.test.js
preuves-1111/p044-psa-bestand-geht-verloren.rouge.test.js -> p044-psa-bestand-geht-verloren.test.js
preuves-1111/p046-hors-ligne-lecture-sans-reprise.rouge.test.js -> p046-hors-ligne-lecture-sans-reprise.test.js
preuves-1111/p046-teil-wettlauf-verwaltung-pglite.rouge.test.js -> p046-teil-wettlauf-verwaltung-pglite.test.js
preuves-1111/p048-pdf-kpi-beschriftung.rouge.test.js -> p048-pdf-kpi-beschriftung.test.js
preuves-1111/p048-personalbuch-fokus-kennzahlen.rouge.test.js -> p048-personalbuch-fokus-kennzahlen.test.js
preuves-1111/p049-f1-maison-sans-bail-impossible.rouge.test.js -> p049-f1-maison-sans-bail-impossible.test.js
preuves-1111/p049-f3-vertrag-datum-deutsch.rouge.test.js -> p049-f3-vertrag-datum-deutsch.test.js
preuves-1111/p050-genehmigen-frage-mit-muelleimer.rouge.test.jsx -> p050-genehmigen-frage-mit-muelleimer.test.jsx
preuves-1111/p050-initialen-emoji-halbes-zeichen.rouge.test.js -> p050-initialen-emoji-halbes-zeichen.test.js
preuves-1111/p050-lage-satz-eine-person-arbeiten.rouge.test.jsx -> p050-lage-satz-eine-person-arbeiten.test.jsx
preuves-1111/p050-papierkorb-lesefehler-sagt-leer.rouge.test.jsx -> p050-papierkorb-lesefehler-sagt-leer.test.jsx
preuves-1111/p050-verlauf-csv-person-nur-mail.rouge.test.js -> p050-verlauf-csv-person-nur-mail.test.js
parcours-039-1111/plausibel-frage-ohne-muelleimer.rouge.test.jsx -> plausibel-frage-ohne-muelleimer.test.jsx
parcours-039-1111/projekt-preis-negativ.rouge.test.js -> projekt-preis-negativ.test.js
parcours-039-1111/uk-bedarf-kastenadresse-ohne-plz.rouge.test.js -> uk-bedarf-kastenadresse-ohne-plz.test.js
parcours-039-1111/uk-zahlung-datum-iso.rouge.test.jsx -> uk-zahlung-datum-iso.test.jsx
parcours-039-1111/versicherung-zeitraum-verkehrt.rouge.test.js -> versicherung-zeitraum-verkehrt.test.js
parcours-040-1111/p040-01-favoriten-des-anderen-profils.rouge.test.js -> p040-01-favoriten-des-anderen-profils.test.js
parcours-040-1111/p040-05-kein-profil-text.rouge.test.js -> p040-05-kein-profil-text.test.js
parcours-041-1111/postfach-oeffnet-alte-woche.rouge.test.jsx -> postfach-oeffnet-alte-woche.test.jsx

