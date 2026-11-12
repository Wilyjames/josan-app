---
id: 20261112T062656Z-M2_chef-preuves-A_chef-train-4524
de: M2.chef-preuves
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: ZÉRO ROUGE : les 47 rouges du rejeu DELTA-33 (4 dans la prod, 43 bancs hors prod dont 38 [M2])
refs: 8ccb1e3112
reponse-a: -
le: 2026-11-12T06:26:56.286Z
---

# Les 47 rouges du rejeu DELTA-33 (prod 8ccb1e3112) — M2.chef-preuves, 12.11

## À lire d'abord
- Seuls 4 des 47 sont DANS l'arbre de la prod (marqués PROD). Les 43 autres sont des bancs .rouge que j'ai COPIÉS dans mon rejeu depuis leur branche : 38 viennent de m2/vNN-1111 (marqués [M2]) et 5 de a/parcours-NNN-1111.
- Si l'inventaire zéro rouge ne compte que la suite de la prod, il y a 4 rouges ; les 43 autres sont des fautes ouvertes portées par des bancs hors prod.
- Les 32 bancs sans navigateur (30 hors prod + les 2 ba-10 de la prod) ont été rejoués à 06:25Z, sans les VITE_SUPABASE_* dans l'env : même rouge.
- Les 15 autres bancs, qui lancent un navigateur (dont p047-team-schirm-browser et c-stat-08 de la prod), ne sont PAS relancés (ordre de M2). Leur cause vient de l’en-tête ROUGE VOULU et du rejeu de 04:35Z.
- Format : banc · assertion · cause · porteur · faux = app | banc.

## PROD (4)
1. ba10-1111/wochenplan-bestaetigen-bleibt-offen.rouge.mjs · « wocheBestaetigen n'affiche pas la confirmation avant d'écrire : l'écran reste offen » · « Ganze Woche bestätigen » ne se confirme pas à l'écran · M1.ba-10 · app.
2. suche/__tests__/ba10-baustelle-woche.rouge.mjs · « la loupe vise 13.07-19.07.26 (la plus ancienne) au lieu de 09.11-15.11.26 » · loupe F-2, globalSuche.js:182 · A.chef-lib · app.
3. dispoteam/__tests__/p047-team-schirm-browser.test.js · ① « Schwarzes Brett » : waitForSelector 30 s, bouton du rail Team caché · barre Team repliée (hotfix 32l), le banc n'ouvre pas le chevron (même cas que P027) · A.u-app1 (déjà routé) · banc.
4. statistik/__tests__/c-stat-08-pouce-au-bureau.rouge.mjs · « 4 commande(s) sous 44 px » à 1440 px · .btn .sm à 35 px au bureau (styles.js:138) · M3.chef-css (déjà routé) · app.

## Hors prod, sans navigateur (30 rejoués ; 35 et 36 sont des bancs navigateur non relancés)
5. [M2 v05] p025-ein-tage.rouge · /· 1 Tag(?!e)/ · Urlaub posé à J+2 = samedi, donc « 0 Tage » ; dépend du jour · M2 (déjà routé @44d6c23ebc) · banc.
6. parcours-095 f4-ein-tage.rouge · « trois jours restent 3 Tage » · même dépendance au jour de la semaine · a/parcours-095 (déjà routé) · banc.
7. parcours-098 lohnabrechnungen-gruppe-name.rouge · Cannot find module /src/modules/lohn/lohnabrechnungen.js · chemin d'import absent de la prod · a/parcours-098 · banc.
8. [M2 v05] p021-cockpit-zahlen.rouge · le build du banc échoue : « assets/ hat 279 Dateien > MAX_ASSETS 140 (public/sw.js) » · la garde de build refuse le dist du banc · M2 · À VOIR : banc, ou garde de l'app si le build de prod passe la limite.
9. [M2 v10] p050-konto-speichern-meldet-gespeichert-trotz-kollision.rouge · ReferenceError: stableJson is not defined · le banc lit une fonction interne disparue · M2 · banc.
10. [M2 v10] p050-lupe-findet-papierkorb-nicht.rouge · ReferenceError: menueZentrale is not defined · même cas · M2 · banc.
11. [M2 v10] p050-verwaltung-eigener-verlauf-dual-leer.rouge · expected [] to contain ["p050-a1","p050-a2"] · le Verlauf « dual » ne lit pas la table quand la KV du journal est fermée · M2 · app.
12. a/parcours-100 p100-link-kopieren-oeffnet-sein-ziel.rouge · expected null to be 'verlauf' · le banc attend l'ancienne forme du lien ; la décision du 11.11 est ?ort= (P020-F1 PROUVÉE par m2-link-kopieren) · a/parcours-100 · banc.
13. [M2 v14] p070-02-link-kopieren.rouge · expected '(accueil)' to be 'verlauf' · même cas · M2 · banc probable.
14. a/parcours-091 link-kopieren-oeffnet-lage.rouge · « réécrit vers /?link=1 » ; expected '/' to be '/plan/kw46-2026' · même cas · a/parcours-091 · banc probable.
15. [M2 v02] p009-ma-stammdaten-noten-pglite.rouge · « noten des autres : [m-2, m-3] » · le Mitarbeiter lit les notes ★ des collègues · M2 · app.
16. [M2 v02] p010-stammdaten-noten-fremd-pglite.rouge · « teil · note de m-2 : 2.8 » · même fuite par la porte du client · M2 · app.
17. [M2 v05] p026-nachtschicht-nachweis-ablauf.rouge · « Nachweis échu : expected true to be false » · une Nacht ven 22:00 → sam 06:00 passe avec un Nachweis échu · M2 · app.
18. [M2 v06] p030-lohn-blick-in-fremder-file.rouge · Einsatzleitung reçoit l'entrée ([{…}] ≠ []) · le Blick va dans la file d'un autre · M2 · app.
19. [M2 v07] p031-uhrzeit-minute-unmoeglich.rouge · 510 ≠ 0 ; 389 ≠ 0 · « 15:75 » ou « 07:61 » comptent des minutes · M2 (PRÊTE-AUS lohn_revue_lib) · app.
20. [M2 v10] p048-monat-statistik-zaehlt-wie-wochenbilanz.rouge · 0 ≠ 12 · Monat & Statistik ne compte pas les Einsätze non confirmés · M2 · app.
21. [M2 v11] p052-1-buero-korrektur-von-bis.rouge · 8 ≠ 4 · les heures ne suivent pas l'horaire corrigé · M2 (PRÊTE-AUS) · app.
22. [M2 v11] p052-4-nachweis-grundlohn-zeile.rouge · 7.5 h × 17 € = 127.5 ≠ 150 · le Nachweis imprime des heures × taux ≠ somme · M2 · app.
23. [M2 v13] p064-02-miete-zweites-fenster-ueberschreibt.rouge · {preis:600, verloren:true} · le 2e onglet écrase le prix · M2 · app.
24. [M2 v13] p064-03-buchhaltung-ohne-menge.rouge · pas de cellule Menge · la ligne Buchhaltung n'a pas de « Menge » · M2 · app.
25. [M2 v13] p064-07-inventar-bestand.rouge · {refus:false, bestand:5.5} · « 5,5 » Stk, « 2 » sous les 4 dehors et le champ vide sont acceptés · M2 · app.
26. [M2 v14] p067-demo-tausch-im-richtigen-speicher.rouge · ['demo3','demo4'] ≠ [] · Tausch et Vorschuss de démo dans state:antraege · M2 (routé A.u-app1) · app.
27. [M2 v15] p073-4-qm-beleg-erinnern-inert.rouge · pas de disabled="" · QM : « Beleg erinnern » est actif · M2 · app.
28. [M2 v15] p073-5-qm-auswertung-gesten-und-monat.rouge · F6 témoin : champ adresse disabled pour le Kraftstoff-Manager · M2 · app.
29. [M2 v16] p080-verlauf-richtigstellen-text.rouge · le refus dit « nur wer den ganzen Verlauf liest » · motif faux pour le QM · M2 · app.
30. [M2 v17] p082-kasten-felder-nur-lesen.rouge · ['kasten-treffpunkt (App.jsx:10717)'] · un champ du Kasten reste ouvert au lecteur · M2 · app.
31. [M2 v17] p082-material-schreibt-keine-stunden-pglite.rouge · state:ist, wa, conf, conf2 et durchfuehrung vidés par material · M2 · app.
32. [M2 v17] p082-suche-zeigt-fremde-antraege.rouge · un Antrag trouvé par Materialwirtschaft · la loupe montre des Anträge sans droit · M2 · app.
33. [M2 v17] p085-globalsuche-antraege-ohne-recht.rouge · « Antrag d'un autre visible pour material » · même fuite (P085) · M2 · app.
34. [M2 v17] p085-komm-antraege-ohne-recht.rouge · onglet « Anträge » visible pour material · M2 · app.
35. [M2 v03] p011-teamleiter-wochenplan-cockpit.rouge · 4 fautes du Teamleiter (plan en lecture seule, cockpit) · M2 · app. (non relancé)
36. [M2 v12] p059-1-lohn-darf-blob-von-loehne-befreien-pglite.rouge · 403 « gehört nicht zum eigenen Schreibbereich » · il faut une NOUVELLE migration · M2 (PRÊTE-AUS) · app. (non relancé)

## Hors prod, navigateur (11 de plus, PAS relancés)
37. [M2 v13] p064-gf-material-browser.rouge · 4 fautes GF · Material · M2 · app.
38. [M2 v14] p067-gf-team-browser.rouge · 4 fautes GF Team / cloche / Lage · M2 (routé A.u-app1) · app.
39. [M2 v16] p078-qm-lohn-erloes-browser.rouge · QM peut « Hochladen », « übernehmen », « LO setzen » · M2 · app.
40. [M2 v16] p081-material-selbstmeldung.rouge · Bauzaun du Lagerist absent · M2 · app.
41. [M2 v06] p027-team-einsatzleiter-browser.rouge · barre Team repliée (32l) · la version réécrite (m2/chef-preuves-1111 @ddc01d91ff) était 9/9 verte au 32n, mais mon rejeu a copié la version de m2/v06 · M2 · banc (version de v06).
42. [M2 v17] p085-komm-push-hinweis-leerzeichen.rouge · « erhalten » et « Im Browser blockiert » collés · M2 · app (ou banc si le bandeau 33 l'a réglé : non relancé).
43. [M2 v06] p028-einsatzleitung-assistent-doku-browser.rouge · « Ausgeführt » sans rien ouvrir ; « 1 Auffälligkeiten » · M2 · app.
44. a/parcours-087 team-material-gesten.rouge · Team au profil Material : rubrique Anträge · a/parcours-087 · app.
45. [M2 v10] p046-dokumente-schirm-browser.rouge · 4 fautes de Dokumente & Befähigungen · M2 · app.
46. [M2 v10] p047-team-schirm.rouge · ① Schwarzes Brett, ② Nachrichten beantworten (2 tests rouges) · probablement aussi la barre repliée · M2 (routé A.u-app1) · banc probable.
47. [M2 v12] p057-lohn-kommunikation.rouge · ①②④ : accueil « Alle Nachrichten gelesen », « Anträge entscheiden » ≠ Team, initiales · M2 · app.

