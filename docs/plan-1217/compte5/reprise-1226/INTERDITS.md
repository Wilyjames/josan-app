# Ce qui ne se fait pas, ce qui reste éteint, ce qui ne se pose pas

Tenu par COORD, 26.12.2026, 12:00. La raison d'un refus est là quand je la connais. Rien ici n'est une règle inventée : ce sont les mots du Chef, des lots remplacés par un meilleur, ou des lots qui cassent quelque chose.

## 1. Ses interdictions, mot pour mot
- « INTERDIT de te créer des règles, des limites ou des prudences, pour toi, pour tes fenêtres et dans l'app. C'est moi seul qui donne les règles. »
- « Ne touche ni à l'entête, ni au menu, ni à la navigation, ni aux droits. » Les droits ont été rouverts par « enleve la regle de limitation sur les droits » (24.12., 18:48) et « tu as mn autorisation » (25.12., 09:22). Mais 25.12., 14:56 : « U es normal?????? Pk u le leur enöeve ces droit alors que x est leur travail? » → on n'enlève à personne les droits de son travail.
- « Je ne veux plus de sauvegarde » : la sauvegarde est éteinte. Personne ne la rallume. Rien ne s'efface sans son mot.
- « Lexoffice jamais automatique » : `autopilot:geld_1214` ne s'allume JAMAIS. Ne jamais appuyer sur « An Lexoffice senden » pour essayer. Ne jamais lire ni écrire la clé Lexoffice.
- Planning et salaire : tout sur commande ou en proposition, rien d'automatique d'origine ; mais la possibilité de régler un mode automatique reste ouverte (25.12., 14:52).
- « Deine Schritte nach Profil » ne revient pas.
- Import d'une semaine : aucun nouveau Mitarbeiter sans son mot, noms et matériel rattachés à ceux de l'app, rien d'inventé, aucune cloche avant « Plan senden ».
- Cinq gestes sur les droits (W7, W1, W3, C3, C8) : ne plus lui en reparler.
- Il change lui-même les modèles. Aucune fenêtre n'est ouverte ni archivée sans son mot.
- Aucun bouton ni onglet renommé sans un mot exact de lui.

## 2. Protection des personnes et des accès
- Jamais de clé, jeton, mot de passe, vrai nom, plaque ou montant réel dans un commit, le bus ou un message. Jamais demander une valeur dans le chat.
- `state:conf`, `conf2`, `verf`, `notifstatus`, `chat:konv:…`, les identifiants de `zwilling_fakten`, `planspiel_fassung`, les destinataires `ma:<nom>` contiennent des noms : compter, jamais lister.
- Les essais n'écrivent jamais dans la vraie base. Aucun mail ni message à une vraie personne. Les gardes `garde-p015`, `verw-c-sondes`, les bancs PGlite/serveur exclus et la garde des serveurs de banc restent. Chromium passe par `scripts/lib/playwright-garde.mjs`.
- Lire la production : SELECT, des nombres, sans noms, au moins 5 cas. COORD ne se fait pas passer pour un compte. Exception ordonnée : l'outil d'import de semaine ou de fiches demande `--akteur` = profil Administrator 31a7c115-5c98-4306-90f3-af3ca1e9ebfb.
- Ne plus lancer `supabase secrets list`. `supabase secrets set` demande l'accord du Chef. La clé service ne sort pas de son coffre.
- Voix : seul le SON va chez Cloudflare, rien n'y est gardé, aucune liste de noms n'est transmise.
- Un refus de sécurité ne se contourne pas et ne se donne pas à une autre fenêtre : le dire au Chef en une phrase.
- Git : jamais `add -A` à la racine, `stash`, `--no-verify`, contournement des hooks, force-push, rebase, pull request.
- Ne pas effacer avec un joker ; `mktemp -d`. N'arrêter que ses propres programmes.

## 3. Clés qui restent éteintes
- **Les 14 du Chef** : netz:testmodus_1201, netz:qe_saisie_1202, verlauf:kv, notifications:kv, tagesbericht:datenschutz, tagesbericht:aufbewahrung_loeschen, autopilot:geld_1214, planung:arbzg_streng, josan.arbzg_tor, ln_ma_digital, ui:responsive_gesamt, hotfix:entlasten_1215, plan:treffpunkt_nur_uk_kraft, planung:woche_archivieren.
- **Écrans qui cachaient ou déplaçaient** : perf:ma_start_karte_1225, planung:kasten_fluss_1121, seite:ein_block_1224, css:info_unten_1223, ma:platz_1223, ressourcen:platz_1223, concept:v2_erstes_bild_1219, nav:mitte_je_profil_1223, nav:audit_probe_1223.
- **Droits** : stamm:rechte_zu, planspiel:rechte_pult_1223, zwilling:entscheidungen_einsatzleitung_1223, zwilling:ja_nur_zustaendige_1223, fix:rollen_recht_1219, rechte:gesundheit_lesen_katalog_1122, planung:hand_nur_einsatzleitung_1225 (abandonnée), ln:sakra_aendern (jamais).
- **Remplacées, sans effet ou qui abîment** : fix:nur_hauptprofil_1213, concept:v2_events_factures_1219, perf:huelle_leitstand_1123, perf:css_kritisch_1221, planung:vertrag_kontingent_sperre_1119, zwilling:ersatz_server_schreibt_1225 (définitivement), ln:box_datei_zuerst_1223 (retirée sur son mot), feld_merge.koordination, feld_merge.plan_week.
- **Verrouillées ou secours** : zeit:zf_mineurs, gf:profil_v2, auth:ma_sitzung_id, kvs:lohnsaetze, planspiel:direkt_vorrat_aus_1223, fix:ma_suche_ersatz_1218, smart.kein_modell.
- **Refusées par lui (« Nn », 26.12., 03:18)** : notifications:purge_gelesen_1216, verlauf:personendaten_ohne_wert_1223.
- `lohn:austritt_abwesenheit_1223` jamais sans `lohn:nach_austritt_unbezahlt_1223`.
- **À NE PAS éteindre** : planung:nur_einsatzleitung_1225 (allumée test + production). Les cartes du Zwilling en bas (css:neu_unten_1221) restent en bas.

## 4. Migrations à ne pas poser
20261223150700, 20261223520400, 20261223540100, 20261223540200, 20261223550000 (refusées par le Chef) · 20261223637000, 664000, 674000, 684000 · 20261223030000 (remplacée par 030100) · 20261222181000 · 20261224000100, 001800, 017200, 023100 · 20261224999900 jamais.
- **Corrigé le 26.12., 12:50** : 20261224001700, 003200 et 004100 sont en production depuis le 24.12., 18:44, avec le oui du Chef. Il manque seulement leurs fichiers dans le code (e3a244494f6, e2158bba1a0, a50d3eeb1c0) : ramener ces trois fichiers, rien d'autre, et ne pas les rejouer.
- 20261226011200 (LOTS-RESTES) : retire une ligne technique du catalogue du Zwilling (« Files: Lauf », aucune donnée d'une personne). Pas sans le mot du Chef ; le fichier reste dans le code.
- 20261220700100 à 700600 : déjà en production sous un autre nom.
- Si 652000 est défaite : rejouer 149100. Toute migration qui récrit `verlauf_seite` rejoue 633000. L'inverse de 20261207070500 : rejouer 003900 après.
- Une migration qui écrit dans notifications, zwilling_auftraege, papierkorb_verfallen ou sicherungen puis change la table : `set constraints all immediate` entre les deux.

## 5. Commits à ne pas poser
Une branche de **page** ne se fusionne jamais directement dans l'app : elle passe par LOTS-VILLE. Jamais de retour à la version Cloudflare `ad019fdc-7a81-4e73-8183-7b3f79b45ee7`.

44058a2ead1, dc7258ff8f9, 91dc750c0a2, 5a2db27fc63, bbe13972203, f3540e01d61, 308c2b829d3, a2b0fcc6d09, 0435e57e58a, af9da22b783, 28b9c00d672, 740abb6dc00, c2e043351c1, ae1525c4698, e312c99f89b, e35d3479aac, b9e6c305d6d, 5d2131c95bf, 6a2d617c2dd, 43cfedead4b, 488ada20abf, 76c8901e6cc, ff7b273f9fa, 506e683255f, c3787b5c4f4, 4db4ce33b8c, ef5bead0580, e71aaeb83e5, 1589e9bfa6f, 4ce353dee39, 187186bb64e, 576d29c5e80, 0090f6153ba, 64b8b2af3c1, f73635e0ce2, be91c3880f6, 8cba47decc3, 9a5105c20ba, 777c47a43d2, a1265b3457b, 61a1b0dba1d, 05436c62443, 3e5fc2d066a, 462d1d3f5ae, 85b01834586, b642d7e73cf, 8b423267cec, f765e46e508, 0d8b4971aa5, 3c4fb23a9, c2be3e20ad6, 3dfa35612c0, 51c6b6022bd, 615789de29c, 5675c54b789, 2397b6f2293, e6f222ac8ee, f0644b896b4, 68224b677a4, c4f4ac83dab, ebcca01952a, 7811f08c3e2, fcab2bfd0525, 8cac6dbe4ac, 305cfb76e9b, cec5ec32a5d, fdb6e45068a, 93fd86e1876, 62153c0c3a4, 25e8cd7b973, 312b16f08f9, fdaf4d4cfd3, 1eb7709a93e, c11fdd298b3, 484d895a67c, 45afa0662bb, a832c7fe343, 3336e872f5d, 98b46a72eb6, e3a244494f6, e2158bba1a0, a50d3eeb1c0 (droits), e2c3b2b7ec4, 0df1bd74922, a564414c0b3, e3ad14890d8, c0cc6104970, 40eb45504fd (conflit laissé dedans).

**Jamais seuls** : 95417eed533, 670c2d7b365, 84fa8d910b7, 864c947a5fa, 2882dddff3c, 7794e5be884f, a362adc3238, fe492f251c14, a59566c210f, 8de1c29f8ce, 240c3ce1f36, c69aeee6e46 (tel quel), 40b17ccf22c (lookbehind ; réparé dans 3cb4b551cd9), 056b9262312 (2 rouges Material/PSA ; prendre la réparation de SMART-4).

**Pages** : 89b7b40d651, 4d7bf9578f0 seule, 95dcb308db4, 1e809e8616f, e90000e4622, 6751fb07530 et 587de23b528 (`hat.js` n'y marche pas).

**Branches** : c4/zug-01 à zug-07, c4/zug34-stand-2040, c4/z5-sicherung-1223.
**Plus tard seulement** : 377762ec4d7 (`c4/a5-worker-brotli-NICHT-POSER`), pas avant l'offre payante Cloudflare. Grande oreille de 142 Mo, 6c7919b430b : non.
