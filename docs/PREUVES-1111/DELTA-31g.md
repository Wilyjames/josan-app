# DELTA EXPRESS 31g (prod @90577fdbdc, HOTFIX-FLOTTE + migrations 308000, 400500) — M2.chef-preuves, 11.11 14:40–15:10Z

Fautes des modules Fuhrpark, Kraftstoff, Unterkunft, Material, Team (dispoteam/komm) qui ont un banc : chaque banc joué seul, `TMPDIR=/tmp/b3g BANK_TMP=/tmp/b3g TZ=Europe/Berlin npx vitest run <banc>` sur un worktree détaché de 90577fdbdc.

| fenêtre | parcours | faute | état avant | codes nus | verdict 31g | bancs |
|---|---|---|---|---|---|---|
| v02 | 009 | P009-02 | PDCT | 1 | reste PAS DANS CE TRAIN | p009-profil-fg-unterkunft.rouge.test.jsx |
| v02 | 009 | P009-07 | PDCT | 0 | **PROUVÉE au 31g** | p009-protokoll-fuehrerschein-selbst.rouge.test.jsx |
| v03 | 013 | P013-F1 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p013-f1-menue-abzeichen-ohne-recht.rouge.test.jsx |
| v03 | 013 | P013-F2 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p013-f2-belege-erinnern-ohne-recht.rouge.test.jsx |
| v03 | 013 | P013-F3 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p013-f3-rueckzahlung-anfordern-ohne-recht.rouge.test.jsx |
| v03 | 013 | P013-F4 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p013-f4-suche-datum-utc.rouge.test.js |
| v03 | 013 | P013-F5 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p013-f5-beleg-fehlt-seit-0-tagen.rouge.test.jsx |
| v03 | 014 | P014-1 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p014-teamleiter-qr-zentrale-schreibgesten.rouge.test.jsx |
| v04 | 017 | P017-1 | PDCT | 1 | reste PAS DANS CE TRAIN | p017-team-liste-liest-mit.rouge.test.js |
| v04 | 017 | P017-2 | PDCT | 1 | reste PAS DANS CE TRAIN | p017-team-antraege-teamleiter.rouge.test.jsx |
| v04 | 017 | P017-3 | PDCT | 1 | reste PAS DANS CE TRAIN | p017-team-zu-langer-text.rouge.test.js |
| v04 | 017 | P017-4 | PDCT | 1 | reste PAS DANS CE TRAIN | p017-team-gruppe-zu-lang-stumm.rouge.test.js |
| v04 | 019 | P019-F3 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p019-uk-entscheidung-vergangener-einsatz.rouge.test.js |
| v04 | 019 | P019-F4 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p019-uk-zuordnung-anlegen-nur-lesen.rouge.test.jsx |
| v05 | 023 | F1 (= P083-F3) | PDCT | 0 | **PROUVÉE au 31g** | p023-f1-kraftstoff-kasten-jede-woche.rouge.test.js |
| v06 | 027 | P027-1 | PDCT | 1 | reste PAS DANS CE TRAIN | p027-team-einsatzleiter-browser.rouge.test.js |
| v06 | 027 | P027-2 | PROUVEE | 0,0 | PROUVÉE (non-régression verte) | d1-glocken-datum-deutsch.test.js p027-2-avis-datum-de.test.js |
| v06 | 027 | P027-4 | PDCT | 1 | reste PAS DANS CE TRAIN | p027-gruppe-dringend.rouge.test.js |
| v06 | 029 | P029-1 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p029-uk-vertrag-ende-vor-beginn.rouge.test.js |
| v06 | 029 | P029-2 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p029-uk-miete-vor-vertragsbeginn.rouge.test.js |
| v06 | 029 | P029-4 | PDCT | 0 | **PROUVÉE au 31g** | p029-fz-adac-abgelaufen.rouge.test.js |
| v06 | 029 | P029-5 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p029-uk-karte-format.rouge.test.js |
| v07 | 033 | F5 | PDCT | 0 | **PROUVÉE au 31g** | p033-abweichungen-satz.rouge.test.js |
| v07 | 034 | P034-01 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p034-01-teamleiter-gesten-browser.rouge.test.js |
| v10 | 047 | F1 | PDCT | 1 | reste PAS DANS CE TRAIN | p047-team-schirm.rouge.test.js |
| v10 | 047 | F2 | PDCT | 1 | reste PAS DANS CE TRAIN | p047-team-schirm.rouge.test.js |
| v10 | 049 | F1 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p049-f1-maison-sans-bail-impossible.rouge.test.js |
| v10 | 049 | F3 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p049-f3-vertrag-datum-deutsch.rouge.test.js |
| v11 | 053 | P053-1 | PDCT | 0,0 | **PROUVÉE au 31g** | abzug-vorschlag-vor-monatsschluss-schirm.test.js p053-abzug-vorschlag-vor-monatsschluss.rouge.test.js |
| v11 | 053 | P053-2 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p053-erinnern-ohne-schreibrecht.rouge.test.jsx |
| v12 | 057 | P057-4 | PDCT | 1 | reste PAS DANS CE TRAIN | p057-lohn-kommunikation.rouge.test.js |
| v13 | 063 | F1 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p063-1-konflikt-laesst-karte-stehen.rouge.test.js |
| v13 | 063 | F2 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p063-2-abweichung-zeigt-alte-notiz.rouge.test.js |
| v13 | 063 | F3 (= P013-F5) | PDCT | 0 | **PROUVÉE au 31g** | p063-3-beleg-fehlt-seit-0-tagen.rouge.test.js |
| v13 | 063 | F4 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p063-4-pruefung-ohne-beleg-geoeffnet.rouge.test.js |
| v13 | 064 | P064-01 | PDCT | 1 | reste PAS DANS CE TRAIN | p064-gf-material-browser.rouge.test.js |
| v13 | 064 | P064-02 | PDCT | 1 | reste PAS DANS CE TRAIN | p064-02-miete-zweites-fenster-ueberschreibt.rouge.test.js |
| v13 | 064 | P064-03 | PDCT | 1 | reste PAS DANS CE TRAIN | p064-03-buchhaltung-ohne-menge.rouge.test.js |
| v13 | 064 | P064-07 | PDCT | 1 | reste PAS DANS CE TRAIN | p064-07-inventar-bestand.rouge.test.js |
| v14 | 067 | P067-1 | PDCT | 1 | reste PAS DANS CE TRAIN | p067-gf-team-browser.rouge.test.js |
| v14 | 067 | P067-5 | PDCT | 1 | reste PAS DANS CE TRAIN | p067-gf-team-browser.rouge.test.js |
| v14 | 069 | P069-01 | PDCT | 0 | **PROUVÉE au 31g** | p069-effizienz-bestand-berlin.rouge.test.js |
| v14 | 069 | P069-02 | PDCT | 0 | **PROUVÉE au 31g** | p069-fuehrerschein-gf-recht.rouge.test.js |
| v14 | 069 | P069-03 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p069-unterkunft-vertrag-verkehrt.rouge.test.js |
| v14 | 069 | P069-09 | PDCT | 0 | **PROUVÉE au 31g** | p069-fahrzeug-zwei-tabs.rouge.test.js |
| v14 | 069 | P069-10 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p069-unterkunft-km-komma.rouge.test.jsx |
| v15 | 073 | P073-F1 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p073-2-qm-saldo-verborgen-nicht-null.rouge.test.js |
| v15 | 073 | P073-F2 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p073-1-qm-freigabe-betrag-eingabe.rouge.test.jsx |
| v15 | 073 | P073-F3 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p073-3-qm-transaktionschat-nur-lesen.rouge.test.jsx |
| v15 | 073 | P073-F4 | ROUVERTE | 1,0 | reste ROUVERTE | p073-4-qm-beleg-erinnern-inert.rouge.test.jsx p073-4-qm-beleg-erinnern-inert.test.jsx |
| v15 | 074 | P074-F1 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p074-1-qm-qr-zentrale-schreibgesten.rouge.test.js |
| v15 | 074 | P074-F2 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p074-2-zustand-ohne-umlaut.rouge.test.js |
| v16 | 079 | P079-03 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p079-uk-entscheidung-alte-tage.rouge.test.js |
| v16 | 079 | P079-04 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p079-uk-zuordnung-nur-lesen.rouge.test.jsx |
| v17 | 081 | P081-1 | PDCT | 1 | reste PAS DANS CE TRAIN | p081-material-selbstmeldung.rouge.test.js |
| v17 | 083 | P083-F3 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p083-3-postfach-kraftstoff-fremde-woche.rouge.test.js |
| v17 | 084 | P084-02 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p084-02-storno-nach-rueckgabe.rouge.test.js |
| v17 | 084 | P084-03 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p084-03-entscheidung-veraltet.rouge.test.js |
| v17 | 084 | P084-04 | PROUVEE | 0 | PROUVÉE (non-régression verte) | p084-04-zahl-erster-treffer.rouge.test.js |
| v17 | 085 | P085-1 (= P087-F1) | PDCT | 1 | reste PAS DANS CE TRAIN | p085-komm-antraege-ohne-recht.rouge.test.jsx |
| v17 | 085 | P085-4 (= P087-F5) | PDCT | 1 | reste PAS DANS CE TRAIN | p085-komm-push-hinweis-leerzeichen.rouge.test.jsx |
| v17 | 085 | P085-5 | PDCT | 1 | reste PAS DANS CE TRAIN | p085-komm-antrag-abwesend-label.rouge.test.js |
| v18 | 087 | P087-F1 | PROUVEE | 1 | **PAS DANS CE TRAIN (verdict du 31 corrigé, voir note)** | team-material-gesten.rouge.test.js |
| v18 | 087 | P087-F3 | PDCT | 1 | reste PAS DANS CE TRAIN | alle-zu-lang.rouge.test.js |
| v18 | 087 | P087-F5 | PROUVEE | 1 | **PAS DANS CE TRAIN (verdict du 31 corrigé, voir note)** | team-push-banner-zeile.rouge.test.js |
| v18 | 093 | P093-F3 | PROUVEE | 0 | PROUVÉE (non-régression verte) | einstellungen-dezimalkomma.rouge.test.js |
| v18 | 093 | P093-F4 | PROUVEE | 0 | PROUVÉE (non-régression verte) | einzahl-mehrzahl.rouge.test.js |
| v18 | 093 | P093-F5 | PROUVEE | 0 | PROUVÉE (non-régression verte) | einsatz-einzahl.rouge.test.js |
| v18 | 094 | P094-03 | PDCT | 1 | reste PAS DANS CE TRAIN | p094-03-transfer-komma-browser.rouge.test.js |
| v18 | 094 | P094-04 | PDCT | 1 | reste PAS DANS CE TRAIN | p094-04-geloeschter-artikel-kehrt-zurueck.rouge.test.js |
| v18 | 094 | P094-05 | PDCT | 1 | reste PAS DANS CE TRAIN | p094-05-rueckgabe-baustelle-komma-browser.rouge.test.js |
| v18 | 097 | P097-1 | PDCT | 1 | reste PAS DANS CE TRAIN | team-chat-geste.rouge.test.js |
| v18 | 097 | P097-2 | PDCT | 1 | reste PAS DANS CE TRAIN | team-chat-geste.rouge.test.js |
| v18 | 097 | P097-4 | PROUVEE | 0 | PROUVÉE (non-régression verte) | glocke-master-doppelt.rouge.test.js |
| v18 | 097 | P097-5 | PDCT | 1 | reste PAS DANS CE TRAIN | team-chat-geste.rouge.test.js |
| v18 | 099 | P099-02 | PDCT | 0 | **PROUVÉE au 31g** | fuehrerschein-formular-telefon.rouge.test.js |
| v18 | 099 | P099-05 | PDCT | 0 | **PROUVÉE au 31g** | kennzeichen-doppelt.rouge.test.js |
| v18 | 099 | P099-06 | PROUVEE | 0 | PROUVÉE (non-régression verte) | unterkunft-fahrtregel-komma.rouge.test.js |
| v18 | 099 | P099-08 | PDCT | 0 | **PROUVÉE au 31g** | fuehrerschein-geprueft-von.rouge.test.js |

NOTE — P087-F1 et P087-F5 : DELTA-31.md (v18) les donnait PROUVÉES au 31 avec code 0, mais leur correctif d57a246b18 (a/rev-dispoteam-1111, wagon a8927acd0e) n'est dans l'histoire d'AUCUNE tête de prod (31, 32a, 31g). Rejoués ici avec un BANK_TMP neuf par tête : team-material-gesten code 1 (4 rouges / 5) et team-push-banner-zeile code 1 (2 rouges / 3) sur d39850566 (31), 3ec56f562 (32a) et 90577fdbdc (31g). Ce n'est PAS une régression : le code vert venait de la branche du correctif (a/rev-dispoteam-1111 @9101e07cd). Verdict corrigé : PAS DANS CE TRAIN (rev-dispoteam retiré).
Contrôle des autres « PROUVÉE au 31 » dont le hash n'est pas ancêtre : P095-F5 (f4-ein-tage, code 0) et P100-07 BLOQUANT (p100-offline-start-loescht-sitzung-nicht, code 0, 4/4) sont VERTES sur 90577fdbdc : la faute est absente de la prod (correction équivalente, pour P100-07 le double f0d9616f06 de a/l-horsligne-1111) → restent PROUVÉES.
Sans banc dans ces modules : 13 « pas dans ce train » et 3 PROUVÉES non rejouées ; 6 bancs introuvables.
