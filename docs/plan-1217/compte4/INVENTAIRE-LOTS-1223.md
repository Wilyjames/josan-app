# Inventaire de tous les lots du compte 4 (tenu par K7 ; 23.12., 20:59)

Ordre du Chef, 23.12. : « Tout ce qui est programmé ici doit aller impérativement en production. Aucun lot ne doit se perdre. »

| En production | Réuni, pas encore en production | Au travail, ou à réunir | Fini et réuni par personne |
|---|---|---|---|
| **183** | **26** | **69** | **0** |

Sur 325 branches `c4/…`. Les 47 autres ne sont pas à ramener : 35 n'ont que des bancs, des outils ou des commits déjà réunis sous une autre forme ; 12 ont une décision écrite dans le tableau du bas.

**Mesuré** avec `compte4/outils/inventar.mjs` : production = h97b, posée à 20:29 (`reprise/c2-h97b-1223`) @ 3e990376b56 ; puis le menu et le premier geste, en route vers la production avec h98c (`c4/h98-konto-1223`) @ 869f10ea605 ; puis h99, la réunion que Z2 donne (`c4/app-gesamt-1223`) @ f5824bffbae ; puis `c4/ville-und-app-1223` (K7), que Z2 reprend dans h99 @ 07f79abd7ee. Pour une branche qui n'est dans aucune de ces têtes, chaque ligne d'app ajoutée est cherchée une à une.
**Limite :** une ligne absente peut avoir été réécrite depuis. Le nombre sert à trouver, pas à juger.

Les clés éteintes et les migrations pas posées : `compte4/CLES-ETEINTES-C4-1223.md`.

## Lignes effacées par une fusion

Une branche peut être « réunie » et ses lignes effacées quand même. `inventar.mjs --verlust` compare chaque commit depuis le 22.12. avec la production et avec app-gesamt. Les douze lots de l'app qui avaient perdu le plus de lignes sont relus un par un : premier message d'un chat, Mein Material, noms polonais du Protokoll, carte des clés redemandée, liste du bureau chez le Mitarbeiter, retour de « Frage an Josan », « An den Tagesbericht erinnern », coupure du Wochenplan et les autres. **Chacun est remplacé par une version égale ou plus récente. Rien de perdu trouvé.** Les lots de l'ancienne ville n'ont pas été relus : la nouvelle page les remplace.

## Fini, avec fiche, et réuni par personne : 0

| Branche | sha | Ce qu'elle apporte | Proposition |
|---|---|---|---|


## Au travail, ou avancé après sa réunion : à réunir (de nouveau) avec ce sha : 69

| Branche | sha | Dernier commit | Lignes d'app nulle part | Contenue dans, ou fiche |
|---|---|---|---|---|
| `c4/h98-ma-reste-1223` | 624f0cf1932 | 23.12. 20:51 | 28 | MA-1-ARBEIT |
| `c4/h98-bewerten-1223` | 51fa2a31439 | 23.12. 20:51 | 10 | ? |
| `c4/h98-rechnung-next-1223` | b26ae116ff0 | 23.12. 20:50 | 946 | ? |
| `c4/h98-mein-platz-1223` | 20b3939c672 | 23.12. 20:50 | 6 | Z1-MEIN |
| `c4/klare-saetze-h97b-1223` | eea138c074e | 23.12. 20:50 | 190 | A5-MITTEILUNGEN, C4-KLARE-SAETZE |
| `c4/zwilling-neu-entscheidung-1223` | ede93fca276 | 23.12. 20:48 | 101 | Z3-ENTSCHEIDUNG |
| `c4/app-a1-baustelle-1223` | 5a3621e192b | 23.12. 20:47 | 195 | A1-BAUSTELLE |
| `c4/fix-plan-serverpanne-1223` | 2e9152474a6 | 23.12. 20:47 | 29 | la fenêtre de `app-a1-baustelle-1223` |
| `c4/app-css-buero-1223` | b3fe9d72945 | 23.12. 20:46 | 14 | CSS-BUERO |
| `c4/h98-lage-platz-1223` | 00afe511695 | 23.12. 20:46 | 1 | `h98-bewerten-1223` |
| `c4/klare-saetze-1223` | f88ecbcf13c | 23.12. 20:45 | 178 | C4-ABNAHME-2-KLARE-SAETZE, C4-KLARE-SAETZE |
| `c4/h98-rechnung-1223` | c6ba7a3a31e | 23.12. 20:42 | 43 | `h98-rechnung-next-1223` |
| `c4/seite-erst-1223` | b14917e2883 | 23.12. 20:38 | 14 | LOTS-VILLE |
| `c4/seite-1223` | eee04b0055c | 23.12. 20:38 | 14 | LOTS-VILLE |
| `c4/seite-app-1223` | 7b7faf2dd87 | 23.12. 20:36 | 233 | LOTS-VILLE |
| `c4/ma-plan-px-1223` | 1f61ff82422 | 23.12. 20:34 | 914 | MA-1-ARBEIT |
| `c4/ma-platz-ecrans-1223` | 4cc6d44037a | 23.12. 20:34 | 966 | MA-TELEFON |
| `c4/qm-ville-1223` | 210b1d890e5 | 23.12. 20:26 | 142 | LOTS-VILLE |
| `c4/app-a6-leitung-1223` | c04bc54ccbc | 23.12. 20:25 | 68 | A6-EXPORTE, A6-INFO-CONTROLLING |
| `c4/s2-kalender-1223` | 665eb10ef79 | 23.12. 20:21 | 14 | S2-HANDELN |
| `c4/personalkosten-summe-1223` | 41b987a5a55 | 23.12. 20:19 | 410 | A5-MITTEILUNGEN |
| `c4/app-a3-nichtgelesen-1223` | 9451b2f972f | 23.12. 20:18 | 776 | ? |
| `c4/fix-ersatz-erfaehrt-1223` | 9f83c8f7588 | 23.12. 20:17 | 52 | ? |
| `c4/ma-sachen-next-1223` | d03056d4a67 | 23.12. 20:16 | 1006 | MA-3-SACHEN |
| `c4/krank-morgen-1223` | f2b66a89855 | 23.12. 20:15 | 159 | Z5-KRANK-MORGEN |
| `c4/k11-versetzt-1223` | 3d1f24fdb1b | 23.12. 20:10 | 42 | `h98-rechnung-next-1223`, `ma-plan-px-1223` |
| `c4/s2-uebernehmen-1223` | c95657a5c03 | 23.12. 20:03 | 6 | S2-HANDELN |
| `c4/ma2-lage-1223` | 892064f61b7 | 23.12. 20:00 | 652 | ? |
| `c4/ma2-start-kaputt-1223` | db6268bdb5a | 23.12. 19:58 | 641 | `ma2-lage-1223` |
| `c4/app-ma-punkte-1223` | 5cc9ffc76b7 | 23.12. 19:55 | 693 | `h98-rechnung-next-1223`, `ma-plan-px-1223` |
| `c4/z1-entscheidet-1223` | 1fc809d9af8 | 23.12. 19:54 | 43 | `app-a3-nichtgelesen-1223`, `app-a4-ressourcen-1223` |
| `c4/app-lage-1223` | 6d4fb7f1fc1 | 23.12. 19:54 | 139 | S5-LAGE |
| `c4/sperre-next-1223` | 34b237af5a2 | 23.12. 19:52 | 608 | `app-a3-nichtgelesen-1223`, `app-a4-ressourcen-1223` |
| `c4/app-gesamt-next-1223` | 26f7418458f | 23.12. 19:45 | 1127 | MA-TELEFON, A3-SPERRE-NEXT |
| `c4/smart-josan-handeln-1223` | 88bf39e3946 | 23.12. 19:45 | 23 | `app-a3-nichtgelesen-1223`, `app-a4-ressourcen-1223` |
| `c4/app-a1-h98-1223` | 10df6e3602f | 23.12. 19:40 | 25 | `app-a3-nichtgelesen-1223`, `app-a4-ressourcen-1223` |
| `c4/css-tout-1223` | 2489afd0931 | 23.12. 19:38 | 64 | `app-a3-nichtgelesen-1223`, `app-a4-ressourcen-1223` |
| `c4/app-a2-teamleiter-1223` | 78b9821d613 | 23.12. 19:23 | 51 | `app-a3-nichtgelesen-1223`, `app-a4-ressourcen-1223` |
| `c4/h98-ma-seite-1223` | f3fa5dcfc8b | 23.12. 19:21 | 4 | Z0-SOCLE |
| `c4/ma-sachen-suite-1223` | 0ab1879f990 | 23.12. 19:14 | 381 | `app-gesamt-next-1223`, `ma-sachen-next-1223` |
| `c4/app-a5-mitteilungen-1223` | eed4e85c664 | 23.12. 19:13 | 54 | `app-a3-nichtgelesen-1223`, `app-a4-ressourcen-1223` |
| `c4/klare-saetze-h98-1223` | 055c2d3acff | 23.12. 19:10 | 103 | C4-ABNAHME-2-KLARE-SAETZE |
| `c4/ma-nachweise-suite2-1223` | 997b3f596a1 | 23.12. 19:05 | 44 | `app-a3-nichtgelesen-1223`, `app-a4-ressourcen-1223` |
| `c4/fix-lohn-plan-ungelesen-1223` | 778e9377b99 | 23.12. 19:03 | 44 | A5-MITTEILUNGEN, A6-LOT12-LN-KOPF |
| `c4/ville-h98-1223` | bf4509411a6 | 23.12. 18:52 | 27 | K7 |
| `c4/ma-union-1223` | 15ca5eec40d | 23.12. 18:50 | 174 | `app-a3-nichtgelesen-1223`, `app-a4-ressourcen-1223` |
| `c4/ablauf-anlass-1223` | b82b62f13e0 | 23.12. 18:48 | 26 | `app-a3-nichtgelesen-1223`, `app-a4-ressourcen-1223` |
| `c4/app-ma-tete-1223` | 879238b513c | 23.12. 18:46 | 5 | `app-a3-nichtgelesen-1223`, `app-a4-ressourcen-1223` |
| `c4/fix-fahrer-abwesend-1223` | a3c2c1ebe2a | 23.12. 18:34 | 50 | Z5-KRANK-MORGEN |
| `c4/app-a1-union-1223` | da40eef3c23 | 23.12. 18:24 | 7 | `app-a1-h98-1223`, `app-a3-nichtgelesen-1223` |
| `c4/ln-lage-zuerst-1223` | a0dc8e84ada | 23.12. 18:17 | 62 | `app-lage-1223` |
| `c4/fix-abgang-plan-1223` | 7bf530fc44f | 23.12. 17:49 | 1 | Z5-MA-GEHT |
| `c4/a4-direkt-zu-1223` | eb1763d30c4 | 23.12. 17:45 | 4 | A4-RESSOURCEN |
| `c4/app-ma-z4-1223` | 71d20a8d5a8 | 23.12. 17:44 | 315 | `app-start-tete-1223` |
| `c4/ma-info-1223` | dd85f431bff | 23.12. 17:30 | 159 | MA-1 (D20 à D23) |
| `c4/ma-tete-1223` | 6e64e5631b2 | 23.12. 12:43 | 82 | `ma-nachweise-1223`, `ma-sachen-1223` |
| `c4/fix-glocken-ohne-schalterkarte-1223` | 19e6967ebd3 | 23.12. 09:01 | 45 | K5 |
| `c4/k1-reste-1223` | b90cf2e3649 | 23.12. 09:00 | 805 | ? |
| `c4/direkt-stopp-h96plus-1223` | 8a15d9c9c9b | 23.12. 08:53 | 14 | K7 |
| `c4/direkt-rueckkehr-ohne-stopp-1223` | 5720a7be374 | 23.12. 08:51 | 4 | `direkt-stopp-h96plus-1223` |
| `c4/direkt-rueckkehr-h96plus-1223` | a7be761a7ae | 23.12. 08:30 | 14 | `direkt-stopp-h96plus-1223` |
| `c4/direkt-stopp-1223` | 23f80ebb3c3 | 23.12. 06:53 | 10 | `direkt-rueckkehr-h96plus-1223`, `direkt-stopp-h96plus-1223` |
| `c4/h96-wirtschaft-1223` | f392e0e0145 | 23.12. 06:04 | 4 | C4-PLAN-WIRTSCHAFT, K2 |
| `c4/direkt-k5-eilig-1223` | a7628f656f8 | 23.12. 05:10 | 2 | K5 |
| `c4/fix-plan-cursor-1223` | 422f38bea37 | 23.12. 05:10 | 3 | K11 |
| `c4/wirtschaft-frisch-1223` | 808d9a8a658 | 23.12. 03:51 | 15 | `h96-wirtschaft-1223` |
| `c4/wirtschaft-fix1-1222` | 927db7f511e | 23.12. 02:03 | 15 | `h96-wirtschaft-1223`, `wirtschaft-frisch-1223` |
| `c4/fix-neuladung-nur-chunk-1222` | 0592ca70512 | 22.12. 14:31 | 6 | `abnahme-profile-1222` |
| `c4/essai-ensemble-1222` | 1f1175751a2 | 22.12. 12:56 | 805 | `k1-reste-1223` |

## En production : 183

`a3-conges-avant-0101-1223` 14b91a55001, `a3-conges-h97-1223` 87b6097d496, `a4-glocke-kritisch-1223` 86deff3feb5, `app-a2-terrain-1223` f1ce18bfe12, `app-css-socle-1223` 1798456ce18, `app-css-telefon-1223` b50496cbbe2, `app-entiere-suite-1223` 236f10d83c9, `app-entiere-tete-1223` 6e4abeff5d9, `app-ln-auto-1223` 7ece663f0a6, `app-ln-wer-1223` 15100b3cd2d, `app-lohn-1223` e7598075239, `app-ma-1223` 6f7204a82f8, `app-ma-1223c` 829b16a1689, `app-ma-1223d` 9b8e989f521, `app-mail-konto-1223` ed85b34fd10, `app-mail-konto-1223b` aa630191bed, `app-mail-ln-1223` cda03d08355, `app-nav-klick-1223` 11090f7401f, `app-notify-einmal-1223` cbada1bce1c, `app-notify-einmal-k5-1223` ce7b2654401, `app-projekt-auto-1223` c4a45c68277, `app-projekte-1223` 1292d963c01, `app-projektierung-1223` b84813d972c, `app-srv-fehler-1223` c0b0532272a, `app-srv-grund-1223` 6b594059bbf, `app-srv-schnell-1223` 04ab531b4f7, `app-start-rechnen-1223` c2241cefec8, `app-tastatur-1223` bd37980a975, `app-vitesse-reunion-1223` a76282ca57f, `bruecke-nicht-gelesen-1223` 7421ea556db, `controlling-jahreslohn-h96d-1223` bf2f1650248, `direkt-ablaufbild-1223` 55299ca25a2, `direkt-absage-gemeldet-1223` b1977b79fdb, `direkt-faelle-abwesend-1223` c9126b6ee21, `direkt-frisch-1223` 70c2e39d4fb, `direkt-frisch-essai-1223` 1ba4bf8c739, `direkt-frisch-h96-1223` e049c659f29, `direkt-g1-tagesbericht-1223` 8ab3a813d1a, `direkt-h96-essai-1223` a8f7dcb29ab, `direkt-k1-1223` ec69fc28da7, `direkt-k10-1223` e95a5f630f9, `direkt-k10b-1223` 6f25bd4e4ae, `direkt-k12-1223` 0a853497be6, `direkt-k2-1223` c75a2e48088, `direkt-k3-1223` 066f9416577, `direkt-k4-1223` d55dd2e6ff5, `direkt-k5-1223` 7e94012ff68, `direkt-k5-eilig-h96-1223` 05530410f79, `direkt-k5-reunion-1223` 4ed13494daf, `direkt-k7-1223` c95c41eb4db, `direkt-k8-1223` 00b4e36547d, `direkt-k9-1223` 725b439ab18, `direkt-k9-fahrt-1223` 5c49a42c0f8, `direkt-k9-h96-1223` 214a755a86f, `direkt-k9-korrektur-1223` 214a755a86f, `direkt-kosten-kern-1223` b778405cc02, `direkt-maisons-1223` b8b1dc42637, `direkt-meldungen-1223` b006b971c89, `direkt-meldungen2-1223` 8529f016867, `direkt-profile-pannen-1223` 532805d5c95, `direkt-prognose-1223` 8d844b828b0, `direkt-reunion-1223` 4606079435b, `direkt-rueckkehr-h96b-1223` 278c7fce443, `direkt-schluessel-1223` eed06cd9d81, `direkt-schnitt-1223` 4ef6da1e7f6, `direkt-signale-1223` d7ce21e20c8, `direkt-sofort-1223` e89a3835082, `direkt-start-1223` 4dd1df4af1a, `direkt-stopp-h96d-1223` a8aa3b917ed, `direkt-tempo-h96-1223` cf2e0637d7b, `direkt-wirtschaft-1223` 7661a792f2c, `direkt-zeit-1223` e1c2c0a17a8, `druck-pdf-1223` 4513d747fdd, `fahrt-pruefen-1223` 48bf097a880, `fix-anmelden-leer-1223` 0725307663e, `fix-automat-ohne-schalterkarte-1223` 84bcfdff1c5, `fix-bancs-h96-1223` 28064d31ddf, `fix-baustelle-loeschen-1223` f40262600ae, `fix-bett-aendern-1222` 0c412184d6d, `fix-funkloch-karte-1223` 74466bdbcac, `fix-karte-eins-1223` 45d9150008e, `fix-karte-ruhe-1222` 9be37c09ef7, `fix-karte-schicht-1222` 89f1b697927, `fix-krank-wort-1223` 95f1d4b3a0a, `fix-lazy-h96-1223` e93cbfb117d, `fix-liens-warum-1222` ce05ced1d10, `fix-ln-geprueft-1222` eeae4ff2480, `fix-lnw-akte-1223` 88fecf45e69, `fix-mappe-morgen-1222` 57205b1db24, `fix-menue-zahl-1223` 78108efbdf5, `fix-menues-start-1223` e636338ff75, `fix-plan-funkloch-1223` d9dcb7a5ff5, `fix-plan-funkloch-h96-1223` 418608e9889, `fix-plan-gesendet-1223` 0e834e73df1, `fix-profil-tempo-1222` c6ba7c79ee1, `fix-reserve-app-1223` 6519a3b089f, `fix-rouges-h96-1223` c08d6af991f, `fix-rueckkehr-gruppe-1223` a84371e745f, `fix-ruhe-ersatz-1222` 57b6563cf23, `fix-sitzung-haengt-1223` e5170221931, `fix-start-wiederholt-1223` a5b38332920, `fix-stil-doppelt-1222` b4599ab1fc1, `fix-stunde-tor-1222` 8342fc59895, `fix-tuev-ln-1222` a7439f76c5a, `fix-uebernehmen-basis-1222` 58ddae0815f, `fix-urlaubsgrund-1223` 3f1f0ea7040, `fix-ville-verlassen-1222` 9668ec25aa6, `fix-vorwarnung-eine-zeile-1223` 4fb23fc8cc0, `fix-wahl-bleibt-1222` 824d0337624, `fix-wahl-empfohlen-1222` fac4fbf5913, `fix-weisse-seite-1223` 3ca31bd9178, `fix-wenn-doppelt-1222` 1441805f9ab, `fix-zeile-loeschen-1223` 5cebb117ec1, `fix-zurueck-zahl-1222` 37ebc09e14b, `h96-tete-plus-1223` 12eff8af05b, `h96c-statistiker-summe-1223` e317a0d7ed0, `h96c-tete-1223` 2e58ecfbd14, `h96d-tete-1223` 0b9e38827a4, `h96e-tete-1223` e971cd3e9a1, `h98-entscheidungen-1223` 7a113522b85, `h98-mein-1223` 1d76f9f07eb, `info-ablaeufe-1223` 6e3950185fd, `info-projekte-1223` be91423761e, `info-zeile-1223` fc44a76143c, `k11-kleine-1223` 0d1a0cd1e63, `ln-kw-schliessen-1223` baa97e17981, `ln-mail-einzeln-1223` 5d4a3dfc49e, `ln-offen-beendet-1223` 63cdb7bf9ed, `ln-zwei-zahlen-1223` 1e01aaf80ea, `ma-arbeit-1223` 7b837fe67ec, `ma-nachweise-1223b` 37d1325646d, `ma-nachweise-suite-1223` d8e04c874ba, `ma-sachen-1223b` edf9849ef99, `ma-tete-1223b-1` 52ddd5bb597, `neuer-ma-1223` 0d54ec56111, `prognose-p1-1222` 01a83cc4abe, `prognose-p2-1222` d72a6eb647a, `prognose-p3-1222` 7577c131cac, `smart-josan-eins-1223` b5d402101da, `smart-josan-planen-1223` 72c1741997e, `smart-josan-profile-1223` 804b52e078b, `smart-josan-verbunden-1223` 61f45fff727, `smart-pruefassistent-1223` 81b290ef3f8, `socle-1222` 29d66d986ff, `sofort-p1-1222` 27915604d92, `sofort-p2-1222` 6b9fbd23d7a, `sofort-p3-1222` 23ffe0308b9, `sofort-p4-1222` f33eeee76ef, `sofort-p5-1222` 7f1fa481f75, `sofort-p6-1222` f4c1d549d08, `sperre-worte-1223` 262b48547a8, `stopp-haelt-auftraege-1223` 863d5faebaf, `tete-gardes-1223` ac211e4a39d, `tete-gardes-2-1223` ea6988b5524, `tete-gardes-3-1223` fc22229f816, `tete-gardes-4-1223` c67607bb681, `tete-gardes-5-1223` 49113c49f20, `tete-gardes-6-1223` 731ce9d76f3, `ville-autopilot-1222` fa2b36e25e7, `ville-chiffres-1222` cc5278bc063, `ville-fristen-1222` e6d203bed10, `ville-modi-1222` 93f2fb09bd6, `ville-module-ln-geld-1222` b0e985eb12e, `ville-module-planung-1222` de9e143d820, `ville-module-ressourcen-1222` 3f403826bbe, `ville-passation-1222` 166c65f25f5, `ville-propagation-1222` 6b1b2da31aa, `ville-terrain-1222` 143ce9b86cc, `ville-uploads-1222` 57842bfc8fd, `wirtschaft-p1-1222` 4aa31f9fd72, `wirtschaft-p2-1222` 343e0bd82c0, `wirtschaft-p3-1222` 3f5bbd1af9c, `wirtschaft-zusagen-h96-1223` f008cd92688, `worker-profil-1223` c85f186efa7, `z1-reunion-1223` fc5b69e33b5, `z1-tete-1223` 39b258d8ad8, `zwilling-nein-1223` d28437ab09d, `zwilling-neu-ablaeufe-1223` f0024149cc9, `zwilling-neu-mein-1223` c6ad3adc24a, `zwilling-neu-server-1223` 4afcad1ea7d, `zwilling-neu-steuerung-1223` f0b455a57b9, `zwilling-smart-tete-1223` 1592b2542ac, `zwilling-steuerung-info-1223` 8e4429db6d6

## Dans `c4/h98-konto-1223`, réuni par COORD2 maintenant (h98c) : 10

`h98-abweichung-1223` fb10d1a6759, `h98-antrag-oeffnen-1223` b951ba61511, `h98-entscheidungen-platz-1223` d0d8a31a76b, `h98-konto-1223` 869f10ea605, `h98-ma-platz-1223` 936f54ffa1b, `h98-ma-punkte-1223` fc6e877d2fd, `h98-pflichten-1223` 5153e2e0069, `h98-zeile-1223` 9bdb8c6354b, `k11-zwilling-erst-1223` 08cac5f77a9, `ma-unterwegs-wort-1223` f94a818cffb

## Dans h99 (`c4/app-gesamt-1223`, Z2) : 11

`app-gesamt-1223` f5824bffbae, `app-srv-rechte-1223` 605196d3d00, `app-srv-schnell2-1223` a8746a224a8, `app-srv-schnell2-lage-1223` 3c6fc18b885, `css-telefon-1223b` a391ff653fc, `css-telefon-zwei-tipps-1223` a391ff653fc, `fix-feierabend-netz-1223` 1b338e75485, `k11-vierzig-1223` 97237a64641, `ma-geht-1223` c018a0539c3, `ma-geht-suite-1223` 983aae57d0f, `smart-josan-lage-1223` 46e8d918a39

## Seulement dans `c4/ville-und-app-1223` (K7), pas encore dans h99 : 5

`erstes-oeffnen-1223` 9e6d173f264, `h97-direkt-1223` 53a243044f3, `lots-ville-1223` 85cc62c11b4, `lots-ville-h97b-1223` 96238e0e626, `ville-und-app-1223` 07f79abd7ee

## Seulement des bancs, des outils, ou des commits déjà réunis sous une autre forme : 35

`abnahme-2-essai-1222` e787c523db4, `abnahme-profile-1222` 53496599555, `app-recette-1223` b5f987b975a, `banc-h94-rapide-1222` 100b49c08cc, `direkt-abnahme2-1223` b8766995a32, `direkt-abnahme3-1223` 90ca1b99098, `direkt-faelle-h96-1223` 62c8b34f3e5, `direkt-h96-tempo-1223` 56740b12743, `direkt-k11-1223` 30e954afd66, `direkt-k5-rueckkehr-1223` 6a6abd54755, `direkt-naht-1223` 0b37033601d, `direkt-seite-h96-1223` ee787807664, `direkt-seite-h96b-1223` b79d891ba49, `direkt-sofort-h96b-1223` 52d9997f94a, `direkt-tempo-1223` c2995ff3fcf, `fix-autopilot-bank-h96-1223` 60c727a8d34, `fix-controlling-jahreslohn-1223` f2ed6a771b6, `fix-ersatzkette-horaire-1222` ceaa6e3aa30, `fix-mappe-morgen-h93-1222` e818d807ead, `fix-plan-senden-anzeige-1223` 26f091771af, `fix-schale-1223` 5283fd8afe8, `fix-ville-etiketten-1223` d98a5be0c7e, `fix-wartet-netz-1223` 5a819c70445, `fix-wenn-uebernehmen-1222` 903036a9165, `h96b-wirtschaft-1223` 7146610207c, `h96c-wirtschaft-1223` 3e8b3f59d59, `ma-nachweise-1223` f1b026c1c7a, `ma-recette-1223` 97e1c134baa, `ma-sachen-1223` e64743534d0, `ma2-josan-sieben-1223` 1674b4b58a4, `s2-heute-lesen-1223` e41cb997c77, `smart-josan-abnahme-1223` dd7ca8e5622, `sofort-reste-1223` c9acabd0ed5, `ville-entscheidungen-1222` bbd9076050a, `wenn-frisch-h96-1223` f42a0dccfeb

## Les lots à ramener de 14:45, chacun avec sa décision

| Branche | sha | Ce qu'elle apporte | Proposition |
|---|---|---|---|


## Au travail, ou avancé après sa réunion : à réunir (de nouveau) avec ce sha : 26

| Branche | sha | Dernier commit | Lignes d'app nulle part | Contenue dans, ou fiche |
|---|---|---|---|---|
| `c4/fix-feierabend-netz-1223` | c82454af1f0 | 23.12. 18:21 | 1 | MA-1 ; COORD2 attend le BON d'ici 18:40 pour la mettre dans h98 |
| `c4/k11-vierzig-1223` | 444b52b3efc | 23.12. 18:20 | 226 | K11 |
| `c4/app-srv-schnell2-lage-1223` | 3c6fc18b885 | 23.12. 18:20 | 195 | S5-LAGE, SRV2-SCHNELL-2 |
| `c4/app-a3-personal-1223` | 4e0dca369ed | 23.12. 18:20 | 80 | A3-PERSONAL, A3-VERLAUF-LOHNSAETZE |
| `c4/app-lage-1223` | 276e4fe51b9 | 23.12. 18:19 | 155 | S5-LAGE |
| `c4/app-a4-ressourcen-1223` | 0ec3aeb1d1c | 23.12. 18:17 | 92 | A4-RESSOURCEN |
| `c4/app-gardes-1223` | c5822145dc0 | 23.12. 18:17 | 3 | P1, Z2 |
| `c4/ln-lage-zuerst-1223` | a0dc8e84ada | 23.12. 18:17 | 165 | `app-lage-1223` |
| `c4/ma-sachen-suite-1223` | 782ae638f47 | 23.12. 18:15 | 354 | MA-3-SACHEN |
| `c4/app-ma-tete-1223` | 40978aaa4c9 | 23.12. 18:15 | 26 | MA-TELEFON |
| `c4/lots-ville-1223` | 85cc62c11b4 | 23.12. 18:12 | 49 | LOTS-VILLE ; avancée après ma réunion (929e61ce9b4 est dedans) |
| `c4/app-srv-schnell2-1223` | a8746a224a8 | 23.12. 18:10 | 35 | SRV2-SCHNELL-2 |
| `c4/ma-geht-suite-1223` | 983aae57d0f | 23.12. 18:10 | 43 | Z5-MA-GEHT |
| `c4/app-a1-wochenplan-1223` | bcffba51243 | 23.12. 18:10 | 15 | A1-WOCHENPLAN |
| `c4/ma-tete-1223b` | 1d5b303d759 | 23.12. 18:00 | 117 | MA-2-NACHWEISE, MA-1-ARBEIT |
| `c4/css-telefon-zwei-tipps-1223` | 7f4a5949f39 | 23.12. 17:57 | 27 | MA-CSS |
| `c4/css-telefon-1223b` | c333367eba8 | 23.12. 17:57 | 27 | `css-telefon-zwei-tipps-1223` |
| `c4/fix-lohn-plan-ungelesen-1223` | 442dba39f98 | 23.12. 17:55 | 7 | A5-MITTEILUNGEN |
| `c4/smart-josan-lage-1223` | 46e8d918a39 | 23.12. 17:51 | 266 | `app-lage-1223` |
| `c4/fix-abgang-plan-1223` | 7bf530fc44f | 23.12. 17:49 | 18 | Z5-MA-GEHT |
| `c4/a4-direkt-zu-1223` | eb1763d30c4 | 23.12. 17:45 | 225 | A4-RESSOURCEN |
| `c4/app-ma-z4-1223` | 71d20a8d5a8 | 23.12. 17:44 | 231 | MA-TELEFON, tête de Z4 dedans |
| `c4/ma-geht-1223` | c018a0539c3 | 23.12. 17:30 | 17 | Z5-MA-GEHT ; avancée depuis sa réunion |
| `c4/ma-info-1223` | dd85f431bff | 23.12. 17:30 | 159 | MA-1 (D20 à D23) |
| `c4/z1-info-1223` | 27442d4def5 | 23.12. 17:25 | 362 | Z1-MEIN |
| `c4/z1-rechte-1223` | 47e43283bad | 23.12. 16:49 | 199 | Z1-MEIN |

## En production : 104

`a4-glocke-kritisch-1223` 86deff3feb5, `app-css-socle-1223` 1798456ce18, `app-css-telefon-1223` b50496cbbe2, `app-entiere-tete-1223` 6e4abeff5d9, `app-ln-auto-1223` 7ece663f0a6, `app-ln-wer-1223` 15100b3cd2d, `app-lohn-1223` e7598075239, `app-mail-konto-1223` ed85b34fd10, `app-mail-konto-1223b` aa630191bed, `app-mail-ln-1223` cda03d08355, `app-nav-klick-1223` 11090f7401f, `app-notify-einmal-1223` cbada1bce1c, `app-projekt-auto-1223` c4a45c68277, `app-projekte-1223` 1292d963c01, `app-projektierung-1223` b84813d972c, `app-srv-fehler-1223` c0b0532272a, `app-srv-grund-1223` 6b594059bbf, `app-srv-schnell-1223` 04ab531b4f7, `bruecke-nicht-gelesen-1223` 7421ea556db, `controlling-jahreslohn-h96d-1223` bf2f1650248, `direkt-ablaufbild-1223` 55299ca25a2, `direkt-absage-gemeldet-1223` b1977b79fdb, `direkt-faelle-abwesend-1223` c9126b6ee21, `direkt-frisch-1223` 70c2e39d4fb, `direkt-frisch-essai-1223` 1ba4bf8c739, `direkt-frisch-h96-1223` e049c659f29, `direkt-g1-tagesbericht-1223` 8ab3a813d1a, `direkt-h96-essai-1223` a8f7dcb29ab, `direkt-k1-1223` ec69fc28da7, `direkt-k10-1223` e95a5f630f9, `direkt-k10b-1223` 6f25bd4e4ae, `direkt-k12-1223` 0a853497be6, `direkt-k2-1223` c75a2e48088, `direkt-k3-1223` 066f9416577, `direkt-k4-1223` d55dd2e6ff5, `direkt-k5-1223` 7e94012ff68, `direkt-k5-eilig-h96-1223` 05530410f79, `direkt-k5-reunion-1223` 4ed13494daf, `direkt-k7-1223` c95c41eb4db, `direkt-k8-1223` 00b4e36547d, `direkt-k9-1223` 725b439ab18, `direkt-k9-fahrt-1223` 5c49a42c0f8, `direkt-k9-h96-1223` 214a755a86f, `direkt-k9-korrektur-1223` 214a755a86f, `direkt-kosten-kern-1223` b778405cc02, `direkt-meldungen-1223` b006b971c89, `direkt-meldungen2-1223` 8529f016867, `direkt-prognose-1223` 8d844b828b0, `direkt-reunion-1223` 4606079435b, `direkt-rueckkehr-h96b-1223` 278c7fce443, `direkt-schluessel-1223` eed06cd9d81, `direkt-schnitt-1223` 4ef6da1e7f6, `direkt-signale-1223` d7ce21e20c8, `direkt-start-1223` 4dd1df4af1a, `direkt-stopp-h96d-1223` a8aa3b917ed, `direkt-tempo-h96-1223` cf2e0637d7b, `direkt-wirtschaft-1223` 7661a792f2c, `direkt-zeit-1223` e1c2c0a17a8, `fahrt-pruefen-1223` 48bf097a880, `fix-automat-ohne-schalterkarte-1223` 84bcfdff1c5, `fix-baustelle-loeschen-1223` f40262600ae, `fix-bett-aendern-1222` 0c412184d6d, `fix-funkloch-karte-1223` 74466bdbcac, `fix-karte-eins-1223` 45d9150008e, `fix-karte-ruhe-1222` 9be37c09ef7, `fix-karte-schicht-1222` 89f1b697927, `fix-lazy-h96-1223` e93cbfb117d, `fix-liens-warum-1222` ce05ced1d10, `fix-ln-geprueft-1222` eeae4ff2480, `fix-plan-funkloch-1223` d9dcb7a5ff5, `fix-plan-funkloch-h96-1223` 418608e9889, `fix-plan-gesendet-1223` 0e834e73df1, `fix-profil-tempo-1222` c6ba7c79ee1, `fix-rouges-h96-1223` c08d6af991f, `fix-ruhe-ersatz-1222` 57b6563cf23, `fix-sitzung-haengt-1223` e5170221931, `fix-start-wiederholt-1223` a5b38332920, `fix-stil-doppelt-1222` b4599ab1fc1, `fix-tuev-ln-1222` a7439f76c5a, `fix-uebernehmen-basis-1222` 58ddae0815f, `fix-urlaubsgrund-1223` 3f1f0ea7040, `fix-wahl-bleibt-1222` 824d0337624, `fix-wahl-empfohlen-1222` fac4fbf5913, `fix-wenn-doppelt-1222` 1441805f9ab, `fix-zeile-loeschen-1223` 5cebb117ec1, `h96-tete-plus-1223` 12eff8af05b, `h96c-statistiker-summe-1223` e317a0d7ed0, `h96c-tete-1223` 2e58ecfbd14, `h96d-tete-1223` 0b9e38827a4, `ma-arbeit-1223` 7b837fe67ec, `ma-tete-1223b-1` 52ddd5bb597, `socle-1222` 29d66d986ff, `sofort-p1-1222` 27915604d92, `sofort-p2-1222` 6b9fbd23d7a, `sofort-p3-1222` 23ffe0308b9, `sofort-p4-1222` f33eeee76ef, `sofort-p5-1222` 7f1fa481f75, `sofort-p6-1222` f4c1d549d08, `ville-fristen-1222` e6d203bed10, `ville-module-ln-geld-1222` b0e985eb12e, `ville-module-ressourcen-1222` 3f403826bbe, `wirtschaft-p1-1222` 4aa31f9fd72, `wirtschaft-zusagen-h96-1223` f008cd92688, `worker-profil-1223` c85f186efa7

## Dans h98, la prochaine pose : 52

`a3-conges-avant-0101-1223` 14b91a55001, `a3-conges-h97-1223` 87b6097d496, `app-css-buero-1223` e4be6ad43d6, `app-entiere-suite-1223` 236f10d83c9, `app-ma-1223` 6f7204a82f8, `app-ma-1223c` 829b16a1689, `app-notify-einmal-k5-1223` ce7b2654401, `app-start-lesen-1223` 262b53c7361, `app-start-rechnen-1223` c2241cefec8, `app-tastatur-1223` bd37980a975, `app-vitesse-reunion-1223` a76282ca57f, `druck-pdf-1223` 4513d747fdd, `fix-anmelden-leer-1223` 0725307663e, `fix-krank-wort-1223` 95f1d4b3a0a, `fix-lnw-akte-1223` 88fecf45e69, `fix-menue-zahl-1223` 78108efbdf5, `fix-rueckkehr-gruppe-1223` a84371e745f, `fix-vorwarnung-eine-zeile-1223` 4fb23fc8cc0, `info-ablaeufe-1223` 6e3950185fd, `info-projekte-1223` be91423761e, `info-zeile-1223` fc44a76143c, `k11-kleine-1223` 0d1a0cd1e63, `ln-kw-schliessen-1223` baa97e17981, `ln-mail-einzeln-1223` 5d4a3dfc49e, `ln-offen-beendet-1223` 63cdb7bf9ed, `ln-zwei-zahlen-1223` 1e01aaf80ea, `ma-nachweise-1223b` 37d1325646d, `ma-nachweise-suite-1223` d8e04c874ba, `ma-sachen-1223b` edf9849ef99, `neuer-ma-1223` 0d54ec56111, `smart-josan-eins-1223` b5d402101da, `smart-josan-planen-1223` 72c1741997e, `smart-josan-profile-1223` 804b52e078b, `smart-josan-verbunden-1223` 61f45fff727, `smart-pruefassistent-1223` 81b290ef3f8, `sperre-worte-1223` 262b48547a8, `stopp-haelt-auftraege-1223` 863d5faebaf, `tete-gardes-1223` ac211e4a39d, `tete-gardes-2-1223` ea6988b5524, `tete-gardes-3-1223` fc22229f816, `tete-gardes-4-1223` c67607bb681, `tete-gardes-5-1223` 49113c49f20, `tete-gardes-6-1223` 731ce9d76f3, `z1-reunion-1223` fc5b69e33b5, `z1-tete-1223` 39b258d8ad8, `zwilling-neu-ablaeufe-1223` f0024149cc9, `zwilling-neu-mein-1223` c6ad3adc24a, `zwilling-neu-server-1223` 4afcad1ea7d, `zwilling-neu-socle-1223` 0e0d9ba3cc5, `zwilling-neu-steuerung-1223` f0b455a57b9, `zwilling-smart-tete-1223` 1592b2542ac, `zwilling-steuerung-info-1223` 8e4429db6d6

## Dans `c4/app-gesamt-1223`, pas encore dans h98 : 12

`app-a1-union-1223` 0a81db352be, `app-a2-terrain-1223` f1ce18bfe12, `app-a5-mitteilungen-1223` e815eed82c8, `app-a6-leitung-1223` e98ab5e92f2, `app-gesamt-1223` 66975ecc891, `app-ma-1223d` 9b8e989f521, `app-start-tete-1223` 569b0e14f5e, `fix-reserve-app-1223` 6519a3b089f, `smart-josan-fragen-1223` 7ac964e78de, `smart-josan-handeln-1223` a133db0f257, `zwilling-nein-1223` d28437ab09d, `zwilling-neu-entscheidung-1223` 8db5eb6bf8e

## Dans la ville (`c4/h97-direkt-1223`, K7), pas encore dans h98 : 23

`direkt-maisons-1223` b8b1dc42637, `direkt-profile-pannen-1223` 532805d5c95, `direkt-sofort-1223` e89a3835082, `fix-bancs-h96-1223` 28064d31ddf, `fix-mappe-morgen-1222` 57205b1db24, `fix-stunde-tor-1222` 8342fc59895, `fix-ville-verlassen-1222` 9668ec25aa6, `fix-zurueck-zahl-1222` 37ebc09e14b, `h96e-tete-1223` e971cd3e9a1, `h97-direkt-1223` 53a243044f3, `prognose-p1-1222` 01a83cc4abe, `prognose-p2-1222` d72a6eb647a, `prognose-p3-1222` 7577c131cac, `ville-autopilot-1222` fa2b36e25e7, `ville-chiffres-1222` cc5278bc063, `ville-modi-1222` 93f2fb09bd6, `ville-module-planung-1222` de9e143d820, `ville-passation-1222` 166c65f25f5, `ville-propagation-1222` 6b1b2da31aa, `ville-terrain-1222` 143ce9b86cc, `ville-uploads-1222` 57842bfc8fd, `wirtschaft-p2-1222` 343e0bd82c0, `wirtschaft-p3-1222` 3f5bbd1af9c

## Seulement des bancs, des outils, ou des commits déjà réunis sous une autre forme : 24

`abnahme-2-essai-1222` e787c523db4, `app-css-vite-1223` 99b8d64b8ab, `app-recette-1223` b5f987b975a, `banc-h94-rapide-1222` 100b49c08cc, `direkt-abnahme2-1223` b8766995a32, `direkt-abnahme3-1223` 59d8b02c533, `direkt-h96-tempo-1223` 56740b12743, `direkt-k11-1223` 85f5edfd48d, `direkt-naht-1223` 0b37033601d, `direkt-sofort-h96b-1223` 52d9997f94a, `direkt-tempo-1223` c2995ff3fcf, `fix-autopilot-bank-h96-1223` 60c727a8d34, `fix-mappe-morgen-h93-1222` e818d807ead, `fix-ville-etiketten-1223` d98a5be0c7e, `fix-wenn-uebernehmen-1222` 903036a9165, `h96b-wirtschaft-1223` 7146610207c, `h96c-wirtschaft-1223` 3e8b3f59d59, `ma-nachweise-1223` f1b026c1c7a, `ma-recette-1223` 621e9d6964f, `ma-sachen-1223` e64743534d0, `ma2-josan-sieben-1223` 1674b4b58a4, `smart-josan-abnahme-1223` 2b1ddbfaba4, `ville-entscheidungen-1222` bbd9076050a, `wenn-frisch-h96-1223` f42a0dccfeb

## Les lots à ramener de 14:45, chacun avec sa décision

| Branche | sha | Ce qu'elle apporte | Proposition |
|---|---|---|---|
| `c4/app-start-lesen-1223` | 262b53c7361 | ouverture : une même lecture ne part qu'une fois ; clé `perf:start_lesen_1223`, éteinte (Z5-START-LESEN) | Z2, avec la tête de Z4 (`ficheLauf` vient de Z4) |
| `c4/ma-geht-suite-1223` (fd09ca11cf9 et neuer-ma sont déjà dans app-gesamt) | 983aae57d0f | un Mitarbeiter qui part : ses Schichten ne restent plus à son nom sans qu'on le sache (Z5-MA-GEHT) | Z2, dans app-gesamt |
| `c4/neuer-ma-1223` | 0d54ec56111 | un nouveau Mitarbeiter, de l'invitation à sa première Schicht (Z5-NEUER-MA) | Z2, dans app-gesamt |

## Au travail, ou avancé après sa réunion : à réunir (de nouveau) avec ce sha : 24

| Branche | sha | Dernier commit | Lignes d'app nulle part | Contenue dans, ou fiche |
|---|---|---|---|---|
| `c4/z1-rechte-1223` | 47e43283bad | 23.12. 16:49 | 203 | Z1-MEIN |
| `c4/app-a1-wochenplan-1223` | fd2d9af97e0 | 23.12. 16:48 | 168 | A1-WOCHENPLAN |
| `c4/smart-josan-fragen-1223` | 71a883d66b4 | 23.12. 16:43 | 89 | S1-FRAGEN |
| `c4/zwilling-neu-socle-1223` | 7eff5570717 | 23.12. 16:40 | 53 | Z0-SOCLE, Z4-ABLAEUFE |
| `c4/app-ma-1223c` | 84a467b1b72 | 23.12. 16:33 | 180 | MA-TELEFON |
| `c4/app-a4-ressourcen-1223` | 7ee69981341 | 23.12. 16:33 | 41 | A4-RESSOURCEN |
| `c4/app-start-tete-1223` | 26548733537 | 23.12. 16:32 | 217 | Z4-APP-START |
| `c4/fix-krank-wort-1223` | 95f1d4b3a0a | 23.12. 16:31 | 17 | `smart-josan-fragen-1223` |
| `c4/smart-josan-lage-1223` | 16842b88f6f | 23.12. 16:30 | 156 | S3-PROFILE, S5-LAGE |
| `c4/app-gardes-1223` | 5a57197e43a | 23.12. 16:29 | 72 | P1, Z2 |
| `c4/app-a2-terrain-1223` | 0c143a07e14 | 23.12. 16:23 | 116 | A2-TERRAIN |
| `c4/z1-info-1223` | ea36a7158f0 | 23.12. 16:14 | 420 | Z1-MEIN |
| `c4/ma-tete-1223b` | 5aeddfe5f8d | 23.12. 16:13 | 239 | MA-2-NACHWEISE, MA-1-ARBEIT |
| `c4/ln-mail-einzeln-1223` | 5d4a3dfc49e | 23.12. 16:10 | 49 | P5-MAIL-LN |
| `c4/ln-zwei-zahlen-1223` | 1e01aaf80ea | 23.12. 16:08 | 106 | S5-LAGE |
| `c4/druck-pdf-1223` | 8c59751c809 | 23.12. 16:06 | 14 | S1-DRUCK |
| `c4/app-a3-personal-1223` | 595b9f5e71d | 23.12. 16:03 | 98 | A3-PERSONAL |
| `c4/info-ablaeufe-1223` | 6e3950185fd | 23.12. 16:02 | 153 | Z4-INFO-ABLAEUFE |
| `c4/app-ma-1223` | 6f7204a82f8 | 23.12. 15:24 | 112 | `app-ma-1223c`, `ma-tete-1223b` |
| `c4/app-srv-schnell2-lage-1223` | a7ae4766035 | 23.12. 14:05 | 468 | `smart-josan-lage-1223` |
| `c4/app-css-vite-1223` | 99b8d64b8ab | 23.12. 13:28 | 24 | ses règles sont aussi dans `app-start-tete-1223` (Z4) |
| `c4/ln-offen-beendet-1223` | 63cdb7bf9ed | 23.12. 13:18 | 1 | `ln-zwei-zahlen-1223` |
| `c4/app-vitesse-reunion-1223` | a76282ca57f | 23.12. 13:08 | 104 | `app-start-tete-1223` |
| `c4/app-start-rechnen-1223` | c2241cefec8 | 23.12. 13:06 | 86 | `app-start-tete-1223`, `app-vitesse-reunion-1223` |

## En production : 104

`a4-glocke-kritisch-1223` 86deff3feb5, `app-css-socle-1223` 1798456ce18, `app-css-telefon-1223` b50496cbbe2, `app-entiere-tete-1223` 6e4abeff5d9, `app-ln-auto-1223` 7ece663f0a6, `app-ln-wer-1223` 15100b3cd2d, `app-lohn-1223` e7598075239, `app-mail-konto-1223` ed85b34fd10, `app-mail-konto-1223b` aa630191bed, `app-mail-ln-1223` cda03d08355, `app-nav-klick-1223` 11090f7401f, `app-notify-einmal-1223` cbada1bce1c, `app-projekt-auto-1223` c4a45c68277, `app-projekte-1223` 1292d963c01, `app-projektierung-1223` b84813d972c, `app-srv-fehler-1223` c0b0532272a, `app-srv-grund-1223` 6b594059bbf, `app-srv-schnell-1223` 04ab531b4f7, `bruecke-nicht-gelesen-1223` 7421ea556db, `controlling-jahreslohn-h96d-1223` bf2f1650248, `direkt-ablaufbild-1223` 55299ca25a2, `direkt-absage-gemeldet-1223` b1977b79fdb, `direkt-faelle-abwesend-1223` c9126b6ee21, `direkt-frisch-1223` 70c2e39d4fb, `direkt-frisch-essai-1223` 1ba4bf8c739, `direkt-frisch-h96-1223` e049c659f29, `direkt-g1-tagesbericht-1223` 8ab3a813d1a, `direkt-h96-essai-1223` a8f7dcb29ab, `direkt-k1-1223` ec69fc28da7, `direkt-k10-1223` e95a5f630f9, `direkt-k10b-1223` 6f25bd4e4ae, `direkt-k12-1223` 0a853497be6, `direkt-k2-1223` c75a2e48088, `direkt-k3-1223` 066f9416577, `direkt-k4-1223` d55dd2e6ff5, `direkt-k5-1223` 7e94012ff68, `direkt-k5-eilig-h96-1223` 05530410f79, `direkt-k5-reunion-1223` 4ed13494daf, `direkt-k7-1223` c95c41eb4db, `direkt-k8-1223` 00b4e36547d, `direkt-k9-1223` 725b439ab18, `direkt-k9-fahrt-1223` 5c49a42c0f8, `direkt-k9-h96-1223` 214a755a86f, `direkt-k9-korrektur-1223` 214a755a86f, `direkt-kosten-kern-1223` b778405cc02, `direkt-meldungen-1223` b006b971c89, `direkt-meldungen2-1223` 8529f016867, `direkt-prognose-1223` 8d844b828b0, `direkt-reunion-1223` 4606079435b, `direkt-rueckkehr-h96b-1223` 278c7fce443, `direkt-schluessel-1223` eed06cd9d81, `direkt-schnitt-1223` 4ef6da1e7f6, `direkt-signale-1223` d7ce21e20c8, `direkt-start-1223` 4dd1df4af1a, `direkt-stopp-h96d-1223` a8aa3b917ed, `direkt-tempo-h96-1223` cf2e0637d7b, `direkt-wirtschaft-1223` 7661a792f2c, `direkt-zeit-1223` e1c2c0a17a8, `fahrt-pruefen-1223` 48bf097a880, `fix-automat-ohne-schalterkarte-1223` 84bcfdff1c5, `fix-baustelle-loeschen-1223` f40262600ae, `fix-bett-aendern-1222` 0c412184d6d, `fix-funkloch-karte-1223` 74466bdbcac, `fix-karte-eins-1223` 45d9150008e, `fix-karte-ruhe-1222` 9be37c09ef7, `fix-karte-schicht-1222` 89f1b697927, `fix-lazy-h96-1223` e93cbfb117d, `fix-liens-warum-1222` ce05ced1d10, `fix-ln-geprueft-1222` eeae4ff2480, `fix-plan-funkloch-1223` d9dcb7a5ff5, `fix-plan-funkloch-h96-1223` 418608e9889, `fix-plan-gesendet-1223` 0e834e73df1, `fix-profil-tempo-1222` c6ba7c79ee1, `fix-rouges-h96-1223` c08d6af991f, `fix-ruhe-ersatz-1222` 57b6563cf23, `fix-sitzung-haengt-1223` e5170221931, `fix-start-wiederholt-1223` a5b38332920, `fix-stil-doppelt-1222` b4599ab1fc1, `fix-tuev-ln-1222` a7439f76c5a, `fix-uebernehmen-basis-1222` 58ddae0815f, `fix-urlaubsgrund-1223` 3f1f0ea7040, `fix-wahl-bleibt-1222` 824d0337624, `fix-wahl-empfohlen-1222` fac4fbf5913, `fix-wenn-doppelt-1222` 1441805f9ab, `fix-zeile-loeschen-1223` 5cebb117ec1, `h96-tete-plus-1223` 12eff8af05b, `h96c-statistiker-summe-1223` e317a0d7ed0, `h96c-tete-1223` 2e58ecfbd14, `h96d-tete-1223` 0b9e38827a4, `ma-arbeit-1223` 7b837fe67ec, `ma-tete-1223b-1` 52ddd5bb597, `socle-1222` 29d66d986ff, `sofort-p1-1222` 27915604d92, `sofort-p2-1222` 6b9fbd23d7a, `sofort-p3-1222` 23ffe0308b9, `sofort-p4-1222` f33eeee76ef, `sofort-p5-1222` 7f1fa481f75, `sofort-p6-1222` f4c1d549d08, `ville-fristen-1222` e6d203bed10, `ville-module-ln-geld-1222` b0e985eb12e, `ville-module-ressourcen-1222` 3f403826bbe, `wirtschaft-p1-1222` 4aa31f9fd72, `wirtschaft-zusagen-h96-1223` f008cd92688, `worker-profil-1223` c85f186efa7

## Dans la ville (`c4/h97-direkt-1223`), pas encore en production : 24

`direkt-maisons-1223` b8b1dc42637, `direkt-profile-pannen-1223` 532805d5c95, `direkt-sofort-1223` e89a3835082, `fix-bancs-h96-1223` 28064d31ddf, `fix-mappe-morgen-1222` 57205b1db24, `fix-stunde-tor-1222` 8342fc59895, `fix-ville-verlassen-1222` 9668ec25aa6, `fix-zurueck-zahl-1222` 37ebc09e14b, `h96e-tete-1223` e971cd3e9a1, `h97-direkt-1223` 59a2c87a68f, `lots-ville-1223` 8d6fa509011, `prognose-p1-1222` 01a83cc4abe, `prognose-p2-1222` d72a6eb647a, `prognose-p3-1222` 7577c131cac, `ville-autopilot-1222` fa2b36e25e7, `ville-chiffres-1222` cc5278bc063, `ville-modi-1222` 93f2fb09bd6, `ville-module-planung-1222` de9e143d820, `ville-passation-1222` 166c65f25f5, `ville-propagation-1222` 6b1b2da31aa, `ville-terrain-1222` 143ce9b86cc, `ville-uploads-1222` 57842bfc8fd, `wirtschaft-p2-1222` 343e0bd82c0, `wirtschaft-p3-1222` 3f5bbd1af9c

## Dans `c4/app-gesamt-1223`, pas encore en production : 43

`a3-conges-avant-0101-1223` 14b91a55001, `app-a5-mitteilungen-1223` d5b47cb9796, `app-a6-leitung-1223` 8c676cc8c4b, `app-css-buero-1223` 34dded1ba53, `app-entiere-suite-1223` 236f10d83c9, `app-gesamt-1223` 8c676cc8c4b, `app-notify-einmal-k5-1223` ce7b2654401, `app-srv-schnell2-1223` 98163d149cd, `app-tastatur-1223` bd37980a975, `css-telefon-1223b` 7c4c2c8c525, `css-telefon-zwei-tipps-1223` 9d140c6b470, `fix-anmelden-leer-1223` 0725307663e, `fix-menue-zahl-1223` 78108efbdf5, `fix-vorwarnung-eine-zeile-1223` 4fb23fc8cc0, `info-projekte-1223` a474adbd96f, `info-zeile-1223` fc44a76143c, `ma-nachweise-1223b` 37d1325646d, `ma-nachweise-suite-1223` d8e04c874ba, `ma-sachen-1223b` edf9849ef99, `ma-sachen-suite-1223` 1dda2986cdd, `smart-josan-eins-1223` b5d402101da, `smart-josan-handeln-1223` 145d03e4cbb, `smart-josan-planen-1223` 72c1741997e, `smart-josan-profile-1223` 804b52e078b, `smart-josan-verbunden-1223` 61f45fff727, `smart-pruefassistent-1223` 81b290ef3f8, `sperre-worte-1223` 262b48547a8, `stopp-haelt-auftraege-1223` 863d5faebaf, `tete-gardes-1223` ac211e4a39d, `tete-gardes-2-1223` ea6988b5524, `tete-gardes-3-1223` fc22229f816, `tete-gardes-4-1223` c67607bb681, `tete-gardes-5-1223` 49113c49f20, `tete-gardes-6-1223` 731ce9d76f3, `z1-reunion-1223` fc5b69e33b5, `z1-tete-1223` 39b258d8ad8, `zwilling-neu-ablaeufe-1223` f0024149cc9, `zwilling-neu-entscheidung-1223` 614a7f90585, `zwilling-neu-mein-1223` c6ad3adc24a, `zwilling-neu-server-1223` 4afcad1ea7d, `zwilling-neu-steuerung-1223` f0b455a57b9, `zwilling-smart-tete-1223` 1592b2542ac, `zwilling-steuerung-info-1223` 8e4429db6d6

## Seulement des bancs, des outils, ou des commits déjà réunis sous une autre forme : 22

`a3-conges-h97-1223` 87b6097d496, `abnahme-2-essai-1222` e787c523db4, `app-recette-1223` 51fe9e80f2b, `banc-h94-rapide-1222` 100b49c08cc, `direkt-abnahme2-1223` b8766995a32, `direkt-abnahme3-1223` 5ab52002953, `direkt-h96-tempo-1223` 56740b12743, `direkt-k11-1223` 3487b31e0c9, `direkt-naht-1223` 0b37033601d, `direkt-sofort-h96b-1223` 52d9997f94a, `direkt-tempo-1223` c2995ff3fcf, `fix-autopilot-bank-h96-1223` 60c727a8d34, `fix-mappe-morgen-h93-1222` e818d807ead, `fix-wenn-uebernehmen-1222` 903036a9165, `h96b-wirtschaft-1223` 7146610207c, `h96c-wirtschaft-1223` 3e8b3f59d59, `ma-nachweise-1223` f1b026c1c7a, `ma-recette-1223` 6384ed8a343, `ma-sachen-1223` e64743534d0, `smart-josan-abnahme-1223` d0083966ce1, `ville-entscheidungen-1222` bbd9076050a, `wenn-frisch-h96-1223` f42a0dccfeb

## Les lots à ramener de 14:45, chacun avec sa décision

| Branche | sha | Lignes absentes | Pris par | Résultat |
|---|---|---|---|---|
| `c4/abnahme-profile-1222` | 53496599555 | 13 | personne | DÉPASSÉ. Déjà fait autrement en production : `lib/neuladung.js`, `istDateiFehler`. K3 a comparé : « n'apporte rien, ne pas le prendre » (`prets/K3.md` l.204) |
| `c4/controlling-jahreslohn-h96d-1223` | bf2f1650248 | 16 | réuni | DANS H97. bf2f1650248 est un ancêtre de h97 ; clé `fix:controlling_jahreslohn_1223`, décidée oui |
| `c4/direkt-faelle-h96-1223` | 62c8b34f3e5 | 29 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. Aucune ligne d'app ; fichiers construits de la page |
| `c4/direkt-k5-eilig-1223` | a7628f656f8 | 2 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. `quellen.js` l.59 et `lauf.js` (`eilig`), en production |
| `c4/direkt-k5-rueckkehr-1223` | 6a6abd54755 | 1 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. `autopilotLesung.js` (même règle), `autopilotWache.test.js` l.93 à 101 |
| `c4/direkt-maisons-1223` | b8b1dc42637 | 125 | C4-LOTS-VILLE | RAMENÉE avec h96e-tete, qui la contient |
| `c4/direkt-profile-pannen-1223` | 532805d5c95 | 19 | C4-LOTS-VILLE | RAMENÉE (81c0c15625a) |
| `c4/direkt-rueckkehr-h96plus-1223` | a7be761a7ae | 1 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. `autopilotLesung.js` l.58 (`unvollstaendig`), `autopilotWache.test.js` l.105 à 128 |
| `c4/direkt-rueckkehr-ohne-stopp-1223` | 5720a7be374 | 3 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. Réécrit par be248670740 ; mêmes preuves que h96plus |
| `c4/direkt-seite-h96-1223` | ee787807664 | 9 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. Ancienne page construite ; la page se bâtit depuis `seite/`, qui contient ses corrections ou une forme plus récente |
| `c4/direkt-seite-h96b-1223` | b79d891ba49 | 35 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. Comme h96 ; lignes des patchs ABNAHME cherchées une à une dans `seite/` |
| `c4/direkt-sofort-1223` | e89a3835082 | 6 | C4-LOTS-VILLE | RAMENÉE (8bb3ce67fc3). Sa migration, déjà posée, est restée telle quelle ; la classe est posée par 20261222188300 |
| `c4/direkt-stopp-1223` | 23f80ebb3c3 | 1 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. `stopp/StoppEmpfang.jsx`, a8aa3b917ed ; une phrase corrigée depuis |
| `c4/direkt-stopp-h96plus-1223` | 8a15d9c9c9b | 4 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. `stopp/StoppEmpfang.jsx`, a8aa3b917ed ; une phrase corrigée depuis |
| `c4/essai` | 1f1175751a2 | 25 | C4-LOTS-VILLE | Même commit que `essai-ensemble-1222` |
| `c4/essai-ensemble-1222` | 1f1175751a2 | 25 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. Réunion d'essai ; ses paquets sont ramenés un à un, ses deux corrections sont en production (voir k1-reste) |
| `c4/fix-controlling-jahreslohn-1223` | f2ed6a771b6 | 16 | personne | DÉPASSÉ. Même lot, remplacé par bf2f1650248, dans h97 |
| `c4/fix-ersatzkette-horaire-1222` | ceaa6e3aa30 | 17 | personne | DÉPASSÉ. Perte d'horaire corrigée en production depuis h93c (95c68090306 remplace ce lot, `ETAT-COORD4.md` l.38) |
| `c4/fix-funkloch-karte-1223` | 74466bdbcac | 16 | personne | DÉPASSÉ. Aucune ligne d'app ne manque (cherchées une à une dans la production, h97, h97a et les deux têtes du compte 4) ; la page se bâtit depuis `seite/` |
| `c4/fix-glocken-ohne-schalterkarte-1223` | 19e6967ebd3 | 71 | personne | DÉPASSÉ. K5 : « à ne pas fusionner », remplacé par ce0817a7884 et bc3e603810f, en production |
| `c4/fix-neuladung-nur-chunk-1222` | 0592ca70512 | 13 | personne | DÉPASSÉ. Déjà fait autrement en production : `lib/neuladung.js`, `istDateiFehler`. K3 a comparé : « n'apporte rien, ne pas le prendre » (`prets/K3.md` l.204) |
| `c4/fix-plan-cursor-1223` | 422f38bea37 | 9 | C2-REGISTRE, fait | DANS H97A. Perte de données : un curseur posé sans rien taper effaçait ce qu'un collègue venait d'écrire. Repris dans `c2/rattrapage-1223` @ 6a82c989a78, clé `fix:feld_cursor_1223`, décidée oui (DECISIONS-1223) |
| `c4/fix-stunde-tor-1222` | 8342fc59895 | 5 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. Commits contenus ; corrigé par 4b3b4699aa4 (`stunde/anschluss.js` l.96, torBild) |
| `c4/fix-ville-verlassen-1222` | 9668ec25aa6 | 17 | C4-LOTS-VILLE | RAMENÉE (4cf5c4edf37) et accordée à « Weg des Geldes », qui plantait avec elle (f1e48fe66ba) |
| `c4/fix-zurueck-zahl-1222` | 37ebc09e14b | 19 | C4-LOTS-VILLE | RAMENÉE (33a636a33f1), avec les règles plus récentes de la production ; le test rouge est vert (`zurueck-1222.test.js`) |
| `c4/h96-wirtschaft-1223` | f392e0e0145 | 10 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. Refait par `h96c-wirtschaft-1223` 3e8b3f59d59, en production |
| `c4/h96e-tete-1223` | e971cd3e9a1 | 157 | C4-LOTS-VILLE | RAMENÉE (227eb8ae9dc) ; la part de l'hôte en patch pour COORD2 : `prets/LOTS-VILLE-hote.patch` |
| `c4/k1-reste-1223` | b90cf2e3649 | 25 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. Hors ville-propagation (ramenée) : deux corrections déjà en production (`stunde/anschluss.js` ; la ligne qui faisait planter « Wenn? » est absente de `WennEins1222.jsx`) et un outil d'essai |
| `c4/ma-tete-1223` | 6e64e5631b2 | 1 | personne | DÉPASSÉ. Remplacée par `c4/ma-tete-1223b` @ 17775954119, en production avec h96i |
| `c4/prognose-p1-1222` | 01a83cc4abe | 680 | C4-LOTS-VILLE | RAMENÉE dans `c4/lots-ville-1223` (a1dad0d0565). Nouvelle page : Zwilling › « Was eingetroffen ist », en minutes par Baustelle et par Lage. Test `raeumePlus.test.js`, vu à 1440 et 390 |
| `c4/prognose-p2-1222` | d72a6eb647a | 794 | C4-LOTS-VILLE | RAMENÉE avec p1 (a1dad0d0565), même pièce |
| `c4/prognose-p3-1222` | 7577c131cac | 921 | C4-LOTS-VILLE | RAMENÉE (a1dad0d0565, import manquant corrigé). Nouvelle page : Zwilling › « Versprochen und gehalten ». Besoins par service : déjà dans « Vorschau » (`b10-voraus.js`) |
| `c4/sofort-reste-1223` | c9acabd0ed5 | 1 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. La ligne est dans `ville-chiffres/modell.js`, réécrite (`(x, h) => (h ? x : "")`) |
| `c4/ville-autopilot-1222` | fa2b36e25e7 | 258 | C4-LOTS-VILLE | RAMENÉE (84a388041bb). La nouvelle page avait le même défaut : une Einspruchsfrist passée n'y compte plus comme en cours (`form/ged.js` fristGenau, `ged.test.js`). Migration 20261222180700 et clé `zwilling:aussetzen_1222` pour COORD2, oui de COORD4. La nouvelle page montre maintenant ce qui est ausgesetzt, avec « Wieder selbst machen lassen » : `c4/lots-ville-h97b-1223` @ 96238e0e626 et `prets/LOTS-VILLE-seite-weiter.patch`. 22 contrôles verts dans l'ancienne ville, 29 dans la nouvelle page |
| `c4/ville-chiffres-1222` | cc5278bc063 | 82 | C4-LOTS-VILLE | RAMENÉE (98c011ee829). Nouvelle page : déjà là, `teile/stunde.js` nachweisStand ne compte que ce qui est prouvé (`stunde.test.js` l.50) |
| `c4/ville-modi-1222` | 93f2fb09bd6 | 153 | C4-LOTS-VILLE | RAMENÉE et finie (29ed5db519a). Il manquait : l'essai jusqu'au bout, l'aller-retour Wochenplan (le bloc du verdict restait replié, on arrivait en bas de page). Derrière `planspiel:ville_modi_netz_1223`, ancienne ville seulement ; COORD4 a dit oui, COORD2 l'allume à la pose. Essai : 72 contrôles verts à 1440 et 390 |
| `c4/ville-module-planung-1222` | de9e143d820 | 15 | C4-LOTS-VILLE | RAMENÉE (4a833812882) : une clé absente dit « nicht gelesen » |
| `c4/ville-passation-1222` | 166c65f25f5 | 299 | C4-LOTS-VILLE | RAMENÉE (c0733827ed8). Nouvelle page : un seul porteur, déjà là (`direkt/dran.js`) ; portés : « Entschieden » (sept étapes) et « Eilt, Zuständige fehlen » |
| `c4/ville-propagation-1222` | 6b1b2da31aa | 172 | C4-LOTS-VILLE | RAMENÉE (1fcdb9dbf03). La nouvelle page calcule avec ce même `ville-propagation/modell.js` (`teile/folgen.js`) |
| `c4/ville-terrain-1222` | 143ce9b86cc | 2 | C4-LOTS-VILLE | RAMENÉE (22b7456b046). App du Mitarbeiter : la note s'affichait déjà avec le refus (`ln/components/SakraLnSuivi.jsx` l.74) |
| `c4/ville-uploads-1222` | 57842bfc8fd | 31 | C4-LOTS-VILLE | RAMENÉE (498e5c30a26), test « relecture trop lente ». Nouvelle page : les maisons gardent leur dernière valeur avec son heure (h96e-tete) |
| `c4/wirtschaft-fix1-1222` | 927db7f511e | 17 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. Refait par `h96c-wirtschaft-1223` 3e8b3f59d59, en production. Les lignes de ses commits 927db7f511e, c9e98237a77 et 4ad0a09530f y sont toutes, cherchées une à une |
| `c4/wirtschaft-frisch-1223` | 808d9a8a658 | 17 | C4-LOTS-VILLE | DÉJÀ LÀ AUTREMENT. Comme wirtschaft-fix1 ; la relecture à l'ouverture est `wenn-frisch-h96-1223` f42a0dccfeb, en production |
| `c4/wirtschaft-p2-1222` | 343e0bd82c0 | 201 | C4-LOTS-VILLE | RAMENÉE (95dc379706c). Nouvelle page : Finanzen › « Weg des Geldes », coûts engagés compris. Vu à 1440 et 390 |
| `c4/wirtschaft-p3-1222` | 3f5bbd1af9c | 284 | C4-LOTS-VILLE | RAMENÉE (95dc379706c). Nouvelle page : Statistiker › « Geplant und erreicht », constat, cause et effet séparés, nombre de cas |
