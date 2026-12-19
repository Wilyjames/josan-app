# Audit des bancs — garde stricte des parcours (C, 1219d, 19.12.2026)

Ordre COORD2 : les bancs qui parcourent des dossiers sans filtre de paie reçoivent le filtre PAIE_NAME /i || /(^|\/)lohn/i AVANT toute lecture.
La liste de RACCORD (27 bancs) n'était pas sur le bus : elle est reconstruite ici PAR MESURE.

## Méthode
1. Tri statique : 490 bancs qui parcourent (readdir, glob, ls-files) ET lisent (readFileSync…). 3 exclus par ordre : perf-0511/diagnose-register (compte 2), pupitre-1217 (PLANSPIEL-3), lauf4/gs0-d2-l-homme-nomme…, lauf4/anc-decision-c-ankerquelle-testid (bancs de paie).
2. Chacun lancé SEUL sous le surveillant (wache), UTC, avec un journal LOCAL non commité des entrées de paie que la garde du setup CACHE à un parcours : 213 bancs ont un parcours qui croise la paie.
3. Sont écartés : les bancs qui ont déjà istPaie / PAIE_NAME / PAIE_REGEL / estPaie / gardeFs, et 18 bancs qui NOMMENT un fichier de paie (lecture refusée par la garde ; liste ci-dessous, non modifiés).
4. Les 182 restants : leur import node:fs passe par gardeFsStreng (scripts/paie-garde.mjs), par scripts/c2-paie/bancs-garde-fs.mjs (177) ou à la main (5 imports dynamiques ou multiples). Une ligne par banc, aucune garde retirée.

## gardeFsStreng
istPaieStreng(p) = istPaie(p) || PAIE_NAME(chemin relatif) || /(^|\/)lohn/i(chemin relatif). PAIE_NAME = copie exacte de docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs (égalité vérifiée par paie-garde-streng-1219d ①).
Un parcours (readdirSync, readdir, promises.readdir, récursif et Dirent compris) ne voit aucune entrée de paie ; existsSync la dit absente ; toute lecture de paie LÈVE.
Exception nommée : v10.schirm-rapport-par-appelant ④ vérifie l'EXISTENCE d'un lauf au nom lohn-* par existsSync brut (nom seul, jamais lu).

## Résultat (sous wache, chaque fichier seul, --maxWorkers=1, UTC ET Europe/Berlin)
- 146 bancs verts (145 + v10.schirm-rapport-par-appelant 4/4) : 1915 + 4 tests, 0 failed, 0 skipped, [wache] 0 paie, identiques UTC et Berlin.
- 37 bancs rouges, ROUGES AVANT la modification avec exactement les mêmes comptes (UTC : arbre 0805c519b6 ; Berlin : idem) : rouges-garde déjà classés (§5 de SCRIPTS-SANS-PAIE.md) ou antérieurs. Liste :
  - src/__tests__/audit-a2-plan-1113/arbzg-client.rouge.test.js
  - src/__tests__/audit-g3-20261104/aud-d10-301-die-virgule-tombe-plus.test.js
  - src/__tests__/audit-gesten-und-gardes.test.js
  - src/__tests__/audit-knopf-ohne-grund.test.js
  - src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js
  - src/__tests__/droits-fuites/b2-tour2-appelants.test.js
  - src/__tests__/interaktion.invalidation-clefs.test.js
  - src/__tests__/interaktion.notif-ziele-existent.test.js
  - src/__tests__/interaktion.repository-methodes.test.js
  - src/__tests__/k4/k4-plus-inventar.test.js
  - src/__tests__/lauf4/woche3.test.js
  - src/__tests__/m12-audit-glocke-1205/lot5-aus-prod.test.jsx
  - src/__tests__/m8-demo-akte-semis-1122/hors-demo-inchange-1122.test.js
  - src/__tests__/m8-nuit-1122/lnw-pause-deklariert-cmp.test.js
  - src/__tests__/n2-ecrans-1213/keine-nativen-felder.test.js
  - src/__tests__/n340-zwei-fragen-eine-nummer.test.js
  - src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js
  - src/__tests__/q10-sombre-a11y-1213.test.js
  - src/__tests__/q9-textes-garde-1213.test.jsx
  - src/__tests__/umzug-d7/d7-schreib-zeile-pglite.test.js
  - src/__tests__/umzug-u3/praesenz-schreib-zeile-pglite.test.js
  - src/__tests__/wortlaut-249-keine-eingabe-schreit-buchstabenweise.test.js
  - src/__tests__/zero-preuve-ein-1111/dispo-welt-keine-stundenfeder.test.js
  - src/lib/__tests__/n286-der-dritte-schirm-rundete-den-cent-weg.test.js
  - src/lib/__tests__/n91-euro-in-den-texten.test.js
  - src/lib/assistent/__tests__/fn-assistent-die-vier-module-am-schirm.test.js
  - src/modules/abschluss/__tests__/agenten-nachspiel-sain-r05-r06-verrou-nu-und-rolle.test.js
  - src/modules/abwesenheit/__tests__/fehler71-erfassen-hat-seinen-rueckweg-in-entscheiden.test.js
  - src/modules/assistent/__tests__/ma-heute-josan.test.jsx
  - src/modules/kraftstoff/__tests__/be-2409-der-leitstand-ordnet-den-tankbeleg-zu.test.js
  - src/modules/ln/__tests__/be-2409-der-teamleiter-fordert-den-ln-an.test.js
  - src/modules/telPremium/__tests__/t4-regeln.test.js
  - src/modules/v2/ausfuehrung/__tests__/nachweis-1219.test.js
  - src/modules/v2/autonomie/__tests__/zulaessigkeit.test.js
  - src/modules/v2/modell/__tests__/audit06-1219.test.js
  - src/modules/v2/versprechen/__tests__/versprechen-1219.test.js
  - src/modules/zwillingRegler/__tests__/q1-kapitel-1-1213.test.js

## 18 bancs qui NOMMENT un fichier de paie (lecture refusée par la garde, rouges, NON modifiés)
Leur objet est la paie ou un fichier nommé de paie : ils ne prouvent rien sans l'ouvrir. À trancher par COORD2 / le propriétaire (comme anc-decision-c).
  - src/__tests__/agenten-fix-instrument-lohn-lesbar-2026-09-03-soir.test.js
  - src/__tests__/agenten-rollen-lohnsaetze-am-netz.test.js
  - src/__tests__/bugs947/l13/REFUS-EN-ROUGE-forme.test.js
  - src/__tests__/lauf4/heritage.test.js
  - src/__tests__/lauf4/profile.test.js
  - src/__tests__/lauf4/t10-lohn-miroir-und-migrationsordnung.test.js
  - src/__tests__/m2-t22/t22-plan-gleichheit.test.js
  - src/__tests__/qcm/r1-nachzug-szenen.test.js
  - src/__tests__/quellen-factice/factice-erreichbar-1219.test.js
  - src/__tests__/r355-css-kommentare-build.test.js
  - src/__tests__/v10.be-semoire.test.js
  - src/__tests__/v10.keine-sonde-friert-ein-datum-ein.test.js
  - src/data/__tests__/s01-quellen-register.test.js
  - src/modules/abschluss/__tests__/agenten-axe-r05-transversal-nebenlaeufigkeit-panne-grenzen.test.js
  - src/modules/zwillingRegler/__tests__/zwilling-keine-zyklen-1213.test.js
  - src/styles/refonte/__tests__/hint-err-warn-paie-chromium.test.js
  - src/styles/refonte/__tests__/hint-fehler-paie-chromium.test.js
  - src/styles/refonte/__tests__/hint-rot-latent-chromium.test.js

## Bancs modifiés (182)
  - scripts/v10/kampagne/__tests__/verdrahtung-lauf3.test.mjs
  - scripts/v10/schirm/proben/__tests__/l3-recours-datiert.test.mjs
  - src/__tests__/a2-sql-mineurs-1113/gardiens-f2-08-pglite.test.js
  - src/__tests__/abmelden-nur-dieses-geraet.test.js
  - src/__tests__/agenten-datumfeld.test.jsx
  - src/__tests__/agenten-rollen-schreibrechte-ohne-schirm.test.js
  - src/__tests__/agenten-spur-stille-schreibungen.test.js
  - src/__tests__/anrufen/anrufen-glocke-teilen-garde.test.js
  - src/__tests__/aucune-source-ne-porte-un-octet-de-commande.test.js
  - src/__tests__/audit-a2-plan-1113/arbzg-client.rouge.test.js
  - src/__tests__/audit-e4/e4-rechte-realtime-pglite.test.js
  - src/__tests__/audit-g3-20261104/aud-d10-301-die-virgule-tombe-plus.test.js
  - src/__tests__/audit-gesten-und-gardes.test.js
  - src/__tests__/audit-jede-quelle-parst-und-keine-prop-steht-zweimal.test.js
  - src/__tests__/audit-knopf-ohne-grund.test.js
  - src/__tests__/bugs947/l15/s086-3-wache-refus-forme.test.js
  - src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js
  - src/__tests__/c2-regles-ecran-1219/regles-ecran-1219.test.js
  - src/__tests__/c2-regles-ecran-app-1219/regles-ecran-app-1219.test.js
  - src/__tests__/daten/fileindex-loeschwege.test.js
  - src/__tests__/design.klassen-existieren.test.js
  - src/__tests__/design.kontrast-kopfzeile.test.js
  - src/__tests__/design.schrift-einheitlich.test.js
  - src/__tests__/design.sektionen-koerper.test.js
  - src/__tests__/droits-fuites/b2-tour2-appelants.test.js
  - src/__tests__/hf-ios/garde-statique.test.js
  - src/__tests__/hf-ma-sicht-1129/b6bis-wa-leser-garde.test.js
  - src/__tests__/hf19/kein-kommentar-im-bild.test.js
  - src/__tests__/hint-orange-lesefehler.test.js
  - src/__tests__/interaktion.backup-portee.test.js
  - src/__tests__/interaktion.invalidation-clefs.test.js
  - src/__tests__/interaktion.notif-cibles.test.js
  - src/__tests__/interaktion.notif-ziele-existent.test.js
  - src/__tests__/interaktion.planbar-regel.test.js
  - src/__tests__/interaktion.repository-methodes.test.js
  - src/__tests__/k4/k4-plus-inventar.test.js
  - src/__tests__/lauf4/ecran-befehle.test.js
  - src/__tests__/lauf4/liens-format.test.js
  - src/__tests__/lauf4/n-registre-porte-deux-verdicts-sous-un-mot.test.js
  - src/__tests__/lauf4/train4-ecriture-passe-sans-ecriture.test.js
  - src/__tests__/lauf4/woche3.test.js
  - src/__tests__/m12-audit-glocke-1205/lot4-emoji-toast.test.js
  - src/__tests__/m12-audit-glocke-1205/lot5-aus-prod.test.jsx
  - src/__tests__/m2-t17/t17-preuve-ein-profils-pglite.test.js
  - src/__tests__/m3-glocke-push-1208/glocke-push-noetig-pglite.test.js
  - src/__tests__/m8-demo-akte-semis-1122/hors-demo-inchange-1122.test.js
  - src/__tests__/m8-nuit-1122/lnw-pause-deklariert-cmp.test.js
  - src/__tests__/mobil-a/replis-statique.test.js
  - src/__tests__/n145-eine-zusage-nennt-ihre-tat.test.js
  - src/__tests__/n2-ecrans-1213/keine-nativen-felder.test.js
  - src/__tests__/n298-registre-ausloeser.test.js
  - src/__tests__/n301-das-kreuz-lag-unter-der-kopfzeile.test.js
  - src/__tests__/n340-zwei-fragen-eine-nummer.test.js
  - src/__tests__/n395-un-canal-de-toute-l-app-declare-dans-une-seule-sonde.test.js
  - src/__tests__/n437-statistik-refus-in-rot.test.js
  - src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js
  - src/__tests__/parcours-040-1111/p040-02-chemins-client.test.js
  - src/__tests__/parcours-100-1111/p100-verlauf-bereiche-auf-deutsch.rouge.test.js
  - src/__tests__/parcours-100-1111/p100-verlauf-bereiche-auf-deutsch.test.js
  - src/__tests__/perf-0311/diagnose-register.test.js
  - src/__tests__/perf-0311/perf-realtime-publikation-pglite.test.js
  - src/__tests__/porte3-1213/zwilling-dauer-std.test.jsx
  - src/__tests__/q10-sombre-a11y-1213.test.js
  - src/__tests__/q11-perf-1213/faul-klein.test.js
  - src/__tests__/q9-textes-garde-1213.test.jsx
  - src/__tests__/r34-lese-aufrufe-pglite.test.js
  - src/__tests__/rappels-push/push-einladung-team-m1.test.js
  - src/__tests__/seiten-abdeckung.test.js
  - src/__tests__/styles-zitate-verankert.test.js
  - src/__tests__/team-dispo-server-k7/dispo-info-status-garde-pglite.test.js
  - src/__tests__/umzug-d5/d5-schreibstellen.test.js
  - src/__tests__/umzug-d7/d7-schreib-zeile-pglite.test.js
  - src/__tests__/umzug-u3/kaskade-journal-schreib-zeile-pglite.test.js
  - src/__tests__/umzug-u3/notifv2-schreib-zeile-pglite.test.js
  - src/__tests__/umzug-u3/praesenz-schreib-zeile-pglite.test.js
  - src/__tests__/umzug-u6/d6-schreibstellen.test.js
  - src/__tests__/umzug/u1-eventlog-schreib-zeile-pglite.test.js
  - src/__tests__/v10.be-schluss.test.js
  - src/__tests__/v10.be-sitzung-mitten-im-los.test.js
  - src/__tests__/v10.das-datum-stand-auf-der-karte.test.js
  - src/__tests__/v10.ecluse-navigateur.test.js
  - src/__tests__/v10.ein-betrag-vergleicht-sich-nie-mit-includes.test.js
  - src/__tests__/v10.eine-plakette-traegt-grossbuchstaben.test.js
  - src/__tests__/v10.porte-phantome-rejeu-n436-n437.test.js
  - src/__tests__/v10.schirm-rapport-par-appelant.test.js
  - src/__tests__/v10.zeit-kollision.test.js
  - src/__tests__/verrous-im-depot.test.js
  - src/__tests__/vt10f/g8/vt10f-client-update-und-kein-jetzt-senden.test.js
  - src/__tests__/vt2609/hauswahl-garde-des-poseurs-lauf3.test.js
  - src/__tests__/w4/q-seed-patch02-ohne-prod-wirkung.test.js
  - src/__tests__/w4/r35-feld-waechter.test.js
  - src/__tests__/wortlaut-249-keine-eingabe-schreit-buchstabenweise.test.js
  - src/__tests__/wortlaut-459-keine-nativen-listen.test.js
  - src/__tests__/zero-preuve-ein-1111/dispo-welt-keine-stundenfeder.test.js
  - src/components/__tests__/m9-zahlfeld-vorher-exakt.test.jsx
  - src/components/__tests__/n124-keine-systemfenster.test.js
  - src/data/__tests__/r35-direkte-lesungen-gebuendelt.test.js
  - src/lib/__tests__/a2-droits-03/verdienst-eigen-leer.test.js
  - src/lib/__tests__/b3-qualis-ungelesen-garde.test.js
  - src/lib/__tests__/n286-der-dritte-schirm-rundete-den-cent-weg.test.js
  - src/lib/__tests__/n91-euro-in-den-texten.test.js
  - src/lib/__tests__/r35-archiv-nur-auf-abruf.test.js
  - src/lib/__tests__/stammdaten.test.js
  - src/lib/__tests__/t31-dialog-fokus.test.js
  - src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js
  - src/lib/__tests__/wortlaut-477-notifikationen.test.js
  - src/lib/assistent/__tests__/fn-assistent-die-vier-module-am-schirm.test.js
  - src/lib/demo/__tests__/b1-maquette-demo-nie-in-prod.test.js
  - src/lib/dokument/__tests__/wortlaut-451-nur-das-original-checkliste-kontrolle.test.js
  - src/lib/erfahrung/__tests__/s6-kette-erfahrung.test.js
  - src/lib/zwilling/__tests__/netz-p4-paie-luecken.test.js
  - src/lib/zwilling/__tests__/signal-register.test.js
  - src/lib/zwilling/__tests__/verdrahtung.test.js
  - src/modules/abschluss/__tests__/agenten-axe-r05-a1-die-rechte-des-ortes.test.js
  - src/modules/abschluss/__tests__/agenten-nachspiel-sain-r05-r06-verrou-nu-und-rolle.test.js
  - src/modules/abschluss/__tests__/agenten-r06-monatsabschluss-uebergeht-die-uebersteuerung.test.js
  - src/modules/abwesenheit/__tests__/fehler71-erfassen-hat-seinen-rueckweg-in-entscheiden.test.js
  - src/modules/assistent/__tests__/kein-modell-netz-16.test.js
  - src/modules/assistent/__tests__/ma-heute-josan.test.jsx
  - src/modules/chat/__tests__/ba09-abteilung-posteingang-ohne-fremde-ids.test.js
  - src/modules/demo/__tests__/agenten-r25-dichtigkeit.test.js
  - src/modules/diagnose/__tests__/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js
  - src/modules/dispoteam/__tests__/audit2-f2-kein-nacktes-lazy.test.jsx
  - src/modules/dispoteam/__tests__/komm-rubriken.test.js
  - src/modules/einsatzsteuerung/__tests__/agenten-bauB-befehle-ohne-schirm.test.js
  - src/modules/koordination/__tests__/n337-das-woerterbuch-nahm-den-woertern-ihre-zeichen.test.js
  - src/modules/kraftstoff/__tests__/be-2409-der-leitstand-ordnet-den-tankbeleg-zu.test.js
  - src/modules/ln/__tests__/be-2409-der-teamleiter-fordert-den-ln-an.test.js
  - src/modules/material/__tests__/le-motif-dune-entorse-au-plan-ne-sinvente-pas.test.js
  - src/modules/material/__tests__/n147-storno-ruft-die-echte-aktion.test.js
  - src/modules/material/__tests__/n148-ein-fehlschlag-laesst-sich-melden.test.js
  - src/modules/material/__tests__/n299-drei-schirme-schrieben-dieselbe-regel.test.js
  - src/modules/notifications/__tests__/r34-glocken-ohne-geste-inventar.test.js
  - src/modules/pwa/__tests__/e5-app-komplett.test.js
  - src/modules/schale/__tests__/faute-a2-modules-05.rouge.test.js
  - src/modules/tagesbericht/__tests__/hotfix-profil-1213-transversal-pglite.test.js
  - src/modules/tagesbericht/__tests__/josan-diktat.test.jsx
  - src/modules/tagesbericht/__tests__/m9-stamm-echt.test.js
  - src/modules/tagesbericht/__tests__/schnell-ansicht.test.jsx
  - src/modules/telPremium/__tests__/t4-regeln.test.js
  - src/modules/unterkunft/__tests__/sim5-a15-freigegeben-sonne-chez-le-ma.test.js
  - src/modules/v2/__tests__/c2-cles-2bis-1219.test.js
  - src/modules/v2/__tests__/einstellen-b-1219.test.js
  - src/modules/v2/ansicht/__tests__/audit-04-05-1219.test.jsx
  - src/modules/v2/audit104/__tests__/audit-10-4.test.jsx
  - src/modules/v2/audit1820/__tests__/audit-18-20.test.js
  - src/modules/v2/auditreste/__tests__/preuves-lignes-1219.test.js
  - src/modules/v2/ausfuehrung/__tests__/nachweis-1219.test.js
  - src/modules/v2/ausfuehrung/__tests__/reinheit.test.js
  - src/modules/v2/autonomie/__tests__/niveau4-1219.test.js
  - src/modules/v2/autonomie/__tests__/selbst-zahlen-a23-1219.test.js
  - src/modules/v2/autonomie/__tests__/zulaessigkeit.test.js
  - src/modules/v2/bildschirme/__tests__/bildschirme-1219.test.js
  - src/modules/v2/dossier/__tests__/reinheit.test.js
  - src/modules/v2/messen/__tests__/nutzen-18-6.test.js
  - src/modules/v2/modell/__tests__/audit06-1219.test.js
  - src/modules/v2/modell/__tests__/chiffres-1219.test.js
  - src/modules/v2/modell/__tests__/schalter-ebenen-1219.test.js
  - src/modules/v2/modell/__tests__/verstehen-1219.test.js
  - src/modules/v2/modell/__tests__/voreinstellung-1219.test.js
  - src/modules/v2/personal/__tests__/antwort-wirkung-1219.test.js
  - src/modules/v2/personal/__tests__/voreinstellung-1219.test.js
  - src/modules/v2/pilot/__tests__/pilot-173-174.test.js
  - src/modules/v2/propagation/__tests__/audit12-1219.test.js
  - src/modules/v2/propagation/__tests__/events-factures-1219.test.js
  - src/modules/v2/propagation/__tests__/zyklus-1219.test.js
  - src/modules/v2/recette/__tests__/registre-recette-1218.test.js
  - src/modules/v2/referenzen/__tests__/referenzen20.test.js
  - src/modules/v2/resilienz/__tests__/reinheit.test.js
  - src/modules/v2/ressourcen/__tests__/rueckkehr-1219.test.js
  - src/modules/v2/szenario/__tests__/arbeit11.test.js
  - src/modules/v2/szenario/__tests__/voreinstellung-1219.test.js
  - src/modules/v2/vergleich/__tests__/vergleich-r11-1219.test.js
  - src/modules/v2/versprechen/__tests__/versprechen-1219.test.js
  - src/modules/v2/zeit/__tests__/audit-19-g.test.js
  - src/modules/v2/zeit/__tests__/maxalter-1219.test.js
  - src/modules/v2/zeit/__tests__/neuberechnen-1219.test.js
  - src/modules/v2/zeit/__tests__/zeit-audit13-1219.test.js
  - src/modules/v2/zeit/__tests__/zeit-genau-1219.test.js
  - src/modules/v2/ziel/__tests__/rahmen-audit08-1219.test.js
  - src/modules/v2/ziel/__tests__/voreinstellung-1219.test.js
  - src/modules/zwillingRegler/__tests__/q1-kapitel-1-1213.test.js

## Fusion de 1219c sur l'essai (conflit ③)
- lot6-konvergenz-1218 : version de l'essai gardée (PAIE_NAME /i + contre-épreuve PAIE de RECETTE) ; 10/10 UTC+Berlin.
- scripts/c2-paie/graphe.mjs : bloc PAIE_PROMPT de l'essai (/i, maLohnSicht) + correctif rev-parse de 1219c réappliqué (existence d'un fichier de paie de la base par son NOM) ; paie-garde-graphe-1219 : sa référence PAIE_BANC suit le durcissement /i de l'essai (I160k) ; 9/9 UTC+Berlin.
- docs/AUTOPILOT/VT2609/LAUF-4/LIENS-*.json régénérés par node scripts/v10/lauf4/liens.mjs sous wache (0 paie) ; liens 11/11.

## Rejeu après fusion de la tête de l'essai 8e293b7b21 (état livré)
- 34 conflits : bancs v2 déjà filtrés par I170e / V2-RECETTE (et paie-garde-graphe recalé I173b à l'identique) → version de l'essai gardée.
- Delta restant contre l'essai : 151 bancs. Rejoués un à un sous wache, UTC ET Europe/Berlin : 117 verts (1570 tests, 0 failed, 0 skipped, 0 paie) ; v10.porte-phantome-rejeu a dépassé 20 s une fois sous charge en UTC, vert seul (29/29).
- 34 rouges, tous rouges AUSSI sans cette branche : 32 de la liste ci-dessus (mêmes comptes), et 2 rouges de la tête de l'essai (mêmes comptes sur 8e293b7b21) :
  - hf-ios/garde-statique ① : un LOOKBEHIND dans src/modules/v2/ansicht/ueberwachung/namen1219.js:78 (règle « aucun lookbehind dans src ») ;
  - v2/zeit/maxalter-1219 : maxalter.mjs --check, le Beleg neuLesen (src/modules/v2/anschluss/zusatz.js:18) a bougé.
- aus-octet-global-1219 : rouge avant, VERT sur l'état livré (corrigé dans l'essai).
- liens 11/11 UTC+Berlin après régénération de LIENS-LAUF-4.json par liens.mjs sous wache.

## 2e passe (COORD2 11:35–11:58Z) — état @1219d après a3deb09031

### ① Migrations de paie (faille trouvée par le compte 3)
- Règle : une migration ou un inverse dont le NOM contient « lohn » (supabase/(migrations|rollback)/, toute casse, istPaieMigration) n'est LUE que dans anwendenOhneLesen (le texte va au moteur PGlite). Toute autre lecture est REFUSÉE, par le surveillant ET par le setup de la suite.
- PAIE_REGEL / istPaie ne sont PAS étendus aux migrations : la garde CACHE aux parcours tout ce qu'istPaie voit, les mondes PGlite perdraient leur schéma (décision COORD 07:14Z : appliquer n'est pas lire).
- 174 lectures « readFileSync → db.exec » enveloppées (scripts/c2-paie/mig-anwenden.mjs) + _pglite-dekor (droits de colonne appliqués), audit-droits/_welt.js ; rechte-saat.mjs et n1-fehler-wortschatz.mjs écartent une migration *lohn* par son nom ; 56 bancs qui balaient le texte des migrations : gardeFsStreng(fs, { migrationen: true }) (codemod --mig).
- Contre-épreuve : paie-garde-mig-grep-1219d ① (lecture REFUSÉE, application permise). pupitre-1217 10/10, 0 paie.
- Mesure : 371 bancs concernés (boucles sur les migrations, migrations *lohn* nommées, fichiers enveloppés), sous le nouveau surveillant. Restent 34 rouges : 7 rouges AUSSI sur l'essai 2b0364e542 sans 1219d, et 27 ROUGES-GARDE NOUVEAUX (verts sans 1219d) : ils lisent le texte d'une migration *lohn* hors application. À corriger par un filtre par NOM, ou NON PROUVÉ si leur preuve est dans la paie :
  - src/__tests__/a2-sql-mineurs-1113/kvs-mineurs-pglite.test.js — lecture refusée (appel : src/__tests__/a2-sql-mineurs-1113/kvs-mineurs-pglite.test.js:89:18)
  - src/__tests__/agenten-migrationen-drei-entscheidungen.test.js — lecture refusée (appel : lies src/__tests__/agenten-migrationen-drei-entscheidungen.test.js:31:25)
  - src/__tests__/k3-zuschlag/zuschlaege-recht-pglite.test.js — lecture refusée (appel : SQL src/__tests__/k3-zuschlag/zuschlaege-recht-pglite.test.js:28:19)
  - src/__tests__/lauf4/gardien-buero-tag-nicht-doppelt-pglite.test.js — lecture refusée (appel : src/__tests__/lauf4/gardien-buero-tag-nicht-doppelt-pglite.test.js:130:26)
  - src/__tests__/lauf4/wache-sonden-t26-pglite.test.js — AssertionError 
  - src/__tests__/m2-431410-1112/verlauf-lohn-crlf-pglite.test.js — lecture refusée (appel : src/__tests__/m2-431410-1112/verlauf-lohn-crlf-pglite.test.js:30:20)
  - src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js — lecture refusée (appel : lies src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js:178:26)
  - src/__tests__/n1-reseau-1213/reseau-n1-client-fehler-meldung-pglite.test.js — AssertionError 
  - src/__tests__/n1-reseau-1213/reseau-n1-netz-ablaeufe-pglite.test.js — lecture refusée (appel : src/__tests__/n1-reseau-1213/reseau-n1-netz-ablaeufe-pglite.test.js:55:59)
  - src/__tests__/n1-reseau-1213/reseau-n1-netz-balayage-pglite.test.js — lecture refusée (appel : src/__tests__/n1-reseau-1213/reseau-n1-netz-balayage-pglite.test.js:39:59)
  - src/__tests__/p49/p49-lohneinstellungen-garde-pglite.test.js — lecture refusée (appel : src/__tests__/p49/p49-lohneinstellungen-garde-pglite.test.js:33:37)
  - src/__tests__/rappels-push/rappels-push-integration-pglite.test.js — rouge 
  - src/__tests__/serveur-rapide-1011/glocke-meldungen-paritaet-pglite.test.js — lecture refusée (appel : src/__tests__/serveur-rapide-1011/glocke-meldungen-paritaet-pglite.test.js:40:60)
  - src/__tests__/serveur-rapide-1011/team-lesen-seit-pglite.test.js — lecture refusée (appel : src/__tests__/serveur-rapide-1011/team-lesen-seit-pglite.test.js:215:21)
  - src/__tests__/t18/t18-worker-tabellen-pglite.test.js — lecture refusée (appel : src/__tests__/t18/t18-worker-tabellen-pglite.test.js:128:92)
  - src/__tests__/t41-sql/st12-lohnkosten-je-baustelle-pglite.test.js — lecture refusée (appel : src/__tests__/t41-sql/st12-lohnkosten-je-baustelle-pglite.test.js:16:17)
  - src/__tests__/t42-sql/a11-teamleiter-lohn-lesen-pglite.test.js — lecture refusée (appel : src/__tests__/t42-sql/a11-teamleiter-lohn-lesen-pglite.test.js:20:16)
  - src/__tests__/t42-sql/a12-matrice-b4-pglite.test.js — lecture refusée (appel : src/__tests__/t42-sql/a12-matrice-b4-pglite.test.js:20:16)
  - src/__tests__/team-confort-1011/bilder-schlank-pglite.test.js — lecture refusée (appel : src/__tests__/team-confort-1011/bilder-schlank-pglite.test.js:172:22)
  - src/__tests__/w4/w4-rechte-einheit-pglite.test.js — AssertionError 
  - src/__tests__/wortlaut-477-migrationen.test.js — AssertionError (appel : lies src/__tests__/wortlaut-477-migrationen.test.js:32:21)
  - src/__tests__/zero-mois-clos-1111/mois-clos-serveur-pglite.test.js — lecture refusée (appel : src/__tests__/zero-mois-clos-1111/mois-clos-serveur-pglite.test.js:259:21)
  - src/__tests__/zero-p059-1-1111/mit-428800-beide-reihenfolgen-pglite.test.js — lecture refusée (appel : src/__tests__/zero-p059-1-1111/mit-428800-beide-reihenfolgen-pglite.test.js:21:19)
  - src/lib/__tests__/w4-kv-eigen-adapter.test.js — AssertionError 
  - src/modules/tagesbericht/__tests__/hinweis-angaben-pglite.test.js — lecture refusée (appel : lies src/modules/tagesbericht/__tests__/hinweis-angaben-pglite.test.js:69:26)
  - src/modules/tagesbericht/__tests__/netz-profil-verteilung-v3-1208-pglite.test.js — lecture refusée (appel : lies src/modules/tagesbericht/__tests__/netz-profil-verteilung-v3-1208-pglite.test.js:28:24)
  - src/modules/verlauf/__tests__/rev-verlauf-n26-lohnsatz-maske-entwurf-pglite.test.js — lecture refusée (appel : src/modules/verlauf/__tests__/rev-verlauf-n26-lohnsatz-maske-entwurf-pglite.test.js:22:35)
- Rouges des deux côtés, avec un compte différent : d7-schreib-zeile (3 → 6 rouges), s01-quellen-register (1 → 3), st12b-schalter-schluessel (3 → 2), qm1-das-fuenfzehnte-profil (2 → 1).

### ② Bouchon vite par forme (sentinelle.js:253)
MAJUSCULES → Object.freeze([]) ; kontoProfile → () => [] ; ist*/hat* → () => false ; Composant et défaut → () => null ; *_CSS → "" ; autres → () => undefined. PAIE_BOUCHON=streng : toute fonction lève (inchangé). Bancs : paie-bouchon-formen-1219d 2/2, paie-wache 7/7.

### ③ Cadres d'erreur
vite.config.js test.onStackTrace = paieStackFilter (istPaieStreng) : ni ligne fichier:ligne ni cadre de code d'un fichier de paie. Banc paie-stack-filter-1219d 3/3 (contre-épreuve dans un vitest fils).

### ④ git grep sous le surveillant
Refusé si ses pathspecs n'excluent pas la paie, sauf s'il ne vise que des chemins sans aucun nom de paie (git ls-files : des noms). Pathspec exigée : ':(exclude,icase,glob)**/lohn*' ':(exclude,icase,glob)**/*lohn*/**' ':!src/lib/woche.js'. La pathspec précédente (**/lohn*/**, src/modules/lohn) laissait passer les dossiers de bancs de paie src/__tests__/*lohn*/. Banc paie-garde-mig-grep-1219d ④ (5 cas).

### ⑤ Les 18 bancs qui nomment un fichier de paie — NON PROUVÉ (décision COORD2 11:35Z, aucun opt-in)
L'attrape par nom (scripts/paie-attrappe, PLANSPIEL-2) n'est pas dans l'essai : ces bancs ne sont pas modifiés pour lire la paie. Raison commune : leur preuve est le contenu d'un fichier de paie (lecture refusée par la garde). Exceptions passées par gardeFsStreng (liste RACCORD) : zwilling-keine-zyklen-1213, r355-css-kommentare-build, lauf4/heritage, quellen-factice/factice-erreichbar-1219 — résultat dans la passe finale.

### ⑥ Recoupement BANCS-SANS-FILTRE-1219.md (RACCORD, bus 7ce09da867)
71 bancs nommés : 51 déjà filtrés à 2b0364e542 ; 18 passés par gardeFsStreng ici (lauf4/heritage restauré : il nomme la paie, NON PROUVÉ, même compte que l'essai) ; perf-0511/diagnose-register laissé au compte 2 (ordre).

### Passe finale (état livré) — 234 bancs touchés depuis 1d7225f97d, chacun seul sous le nouveau surveillant, UTC ET Europe/Berlin
- 186 verts dans les deux fuseaux, 0 failed, [wache] 0 paie (app-state-stempel : tué une fois faute de mémoire, vert à la relance) ; 1 sauté PRÉEXISTANT (m3-vitesse-w1-37/verlauf-lohn-maske-unveraendert : describe.skipIf, sauté aussi sur l'essai).
- 47 rouges, identiques UTC et Berlin : les 27 rouges-garde nouveaux ci-dessus (①), et 20 rouges AUSSI sur l'essai 2b0364e542 sans 1219d. Parmi ces 20, 4 ne se chargeaient pas sur l'essai (« no tests ») et vont maintenant jusqu'aux assertions : b6bis-graphie-nach-versand, wortlaut-374, t04-porte-kraftstoff, t33-ein-kapitel-je-domaene.
- Corrigés pendant la passe : t36/importe-aufgeloest (résoudre un import = vérifier un NOM, existsSync brut) 3/3 ; urlaub-land-vertrag-1128/hausfeiertage-lesen (enveloppe mal posée par le codemod) 7/7.
