# M12 — Audit des CLOCHES serveur et des écrans FUHRPARK (relance M3 du 05.12, 07:55Z)

> **05.12, 19:24Z — LOT 5 « emoji des composants communs » PRÊT** : `m12/lot5-emoji-gemeinsam-1205` @ **329bfd98bb** (base m3/train25-1205 @9a974c34a3). Clé client `ui:emoji_gemeinsam_1205` AUS. AUS = prod au caractère près (banc au composant, empreinte écrite sur la prod). Suite 1812 UTC puis Berlin verte (p015 sous lanceur). D70 : 140 assets, 0/0/0/0. Captures lot5-gemeinsam (180). Rapport : inbox/M3/20261205T192424Z-M12-lot5-pret.md. Relectrice NZ.

> **05.12, 15:13Z — LOT 4 « emoji Fuhrpark » PRÊT** : `m12/lot4-emoji-1205` @ **37202e723b** (base prod 8de73ed3ef, lot 3 en prod au train23). Clé client `fuhrpark:emoji_lot4_1205` AUS, aucune migration. 8 bancs épinglés adaptés (commit 18282dd059). UTC 824/824, Berlin 822/824 (2 bornes de temps, vertes seules tête et base). Captures lot4-emoji (48). Rapport : inbox/M3/20261205T151355Z-M12-lot4-emoji-pret.md. Relecteur NZ (M3 15:14Z) ; branche gelée pendant la relecture.

> **05.12, 13:05Z — LOT 3 PRÊT** : `m12/lot3-1205` @ **d75fc304b6** (base prod 2a6dfe85c4, train21 fusionné). D10 30/7 (100930), D9 (100940 + App.jsx l.4735, GO M3, réépinglé _patchStand 9cb1d056…), F5, F4. Clé `fuhrpark:glocke_lot3_1205` AUS. Bancs UTC puis Berlin, build 140 assets (= base), manifest 0, captures lot3-ui (48). Rapport : inbox/M3/20261205T130534Z-M12-lot3-pret.md. Relecteur RC. En attente M3.

Base : prod afd5b1e51c. Branche : `m12/audit-glocke-1205`. Pose GELÉE par la propriétaire : les corrections restent sur la branche.

Les cinq clés auditées sont `fuhrpark:tuev_60_server_1204`, `fuhrpark:fuehrerschein_60_server_1204`, `fuhrpark:adac_frist_1204`, `material:miete_ende_server_1204` et `material:bestand_niedrig_server_1204`.

Méthode :
- lecture du code serveur et du code navigateur ;
- bancs PGlite, avec les droits de prod ;
- scènes Chromium sous la carte EXACTE de prod : `travail/M4/controle/carte-prod-afd5b1e51c-0801.json` (1370 clés, md5 ef46ff04285f), avec `netz:qe_saisie_1202` → « aus » (07:58Z) selon M3, ce qui donne le md5 02ad8a47d76c. Le banc l'injecte telle quelle, aucune clé inventée, et vérifie 1370 clés chargées à chaque capture.

## Corrigé sur la branche

| # | Défaut | Gravité | Fichier | Correction | Banc |
|---|---|---|---|---|---|
| C1 | Mindestbestand : une cloche retirée ne revient JAMAIS sous n°1064, même quand le fait revient avec un autre contenu (autre stock). La règle 1064 ne bloque que le renvoi IDENTIQUE ; c'est la clause de glocke_senden et des meneurs G4. | haute | supabase/migrations/20261204200140_material_bestand_niedrig_server.sql:294 | Nouvelle migration `20261205100000_material_bestand_1064_inhalt.sql` : la fonction est reprise à l'identique, seule la clause « where » change (retirée ET (1064 AUS OU contenu changé)). Inverse dans supabase/rollback. | `src/__tests__/m12-audit-glocke-1205/bestand-1064-inhalt-pglite.test.js` : ROUGE sans la migration (la cloche ne revient pas), VERT avec. Un renvoi identique reste retiré. Le banc M10 t45 reste vert. |
| C2 | Mindestbestand : sous la clé, le geste `meldeNiedrigenBestand` continue de sonner `dispo:material`, à côté du porteur serveur (`konto:<porteur>`). Deux populations pour un seul fait. | moyenne | src/modules/material/repository.js:145 | Sous `material:bestand_niedrig_server_1204`, le geste se tait. La famille est portée par le serveur, ou par MaterialWaechter quand l'horloge est arrêtée. Clé AUS : comportement d'hier. | `src/__tests__/m12-audit-glocke-1205/bestand-geste-unter-schalter.test.js` : ROUGE avant (clé AN, 1 cloche), VERT après. |

## Relevé, NON corrigé : décision de M3 ou de la propriétaire

| # | Défaut | Gravité | Fichier:ligne | Proposition |
|---|---|---|---|---|
| D1 | ADAC et Miete n'ont aucune SORTIE. Ni le serveur ni le navigateur ne retirent `fz-adac:*` ni `mat-miete:*`. Un ADAC renouvelé ou une location rendue garde « ABGELAUFEN » ou « überfällig » (wichtig) pour toujours. Chaque palier ajoute aussi une cloche sans retirer la précédente. | moyenne | 20261204200120:162-181 ; 20261204200130:154-173 | Balayage `zurueckgezogen_am` des faits hors soll dans le tick, comme le Mindestbestand (200140:303-308). Migration à décider. |
| D2 | ADAC et Miete n'ont pas de borne basse : au premier passage, tous les ADAC expirés depuis des années et toutes les locations oubliées sonnent. Le fait Netz, lui, est borné à 30 jours. | basse | 20261204200120:88 ; 20261204200130:80 | Borner à −30 jours. |
| D3 | Führerschein 60 : la date apparaît en ISO dans le texte (« … ab (2027-01-15) »). C'est le même texte au navigateur (fuehrerscheinWaechter.js:36) et aux paliers 30/7. | basse | 20261204200110:65 | `DD.MM.YYYY` des deux côtés ENSEMBLE. Attention : sous 1064, changer le texte fait revenir les cloches retirées, puisque le contenu change. |
| D4 | Mindestbestand : destinataire changé. Le navigateur visait `dispo:material` ; le serveur ne vise que le porteur du jour. Les autres profils Material ne reçoivent plus rien. | moyenne (conception) | 20261204200140:249-256 | Confirmer ce choix. |
| D5 | Mindestbestand : la mise à jour se fait en place (prio, texte) sans remettre `gelesen_am` à zéro. Le passage de « wichtig » à « kritisch, Bestand 0 » ne renotifie pas. | basse | 20261204200140:271-274 | Rouvrir la cloche quand la prio monte. |
| D6 | Mindestbestand : cron horaire `47 * * * *`, sans plage horaire. Cloches et pushs peuvent partir la nuit. | basse, à vérifier (politique push) | 20261204200140:324 | Heures de bureau, ou `sichtbar_ab`. |
| D7 | Tous : un `ma:<id>` sans compte compte comme `ohne_empfaenger`, sans renvoi. glocke_senden, lui, renvoie vers `dispo:verwaltung`. | basse | 200100:155-166 ; 200110:147-158 | Reprendre le renvoi de glocke_senden. |
| D8 | TÜV 60 : le texte devient « undefined — … » si la Kennzeichen manque. C'est la parité voulue avec le navigateur. La saisie l'interdit aujourd'hui (fahrzeugFehler), le cas ne vient donc que des données anciennes. | basse | 20261204200100:85 ; FuhrparkWaechter.jsx:72 | Repli « Fahrzeug » des deux côtés, comme l'ADAC (:90). |
| D9 | Miete : `ziel {"view":"material"}` ouvre le module Material, pas le Bereich Mietmaterial. | basse, à vérifier | 20261204200130:93 | Deep-link si le module le permet. |
| D10 | FS 60 : si `state:verwaltung.maDokumente` manque, réponse `ohne_verwaltung`, et l'ancienne fiche `state:fuhrpark.fuehrerscheine` n'est pas lue. | basse | 20261204200110:139 | Lire l'ancienne fiche. |
| F1 | FUHRPARK 1280 : cibles de 28 px (Bearbeiten, Löschen, ADAC-Ausweis hochladen, Fahrzeug speichern/Abbrechen) et de 36 px (Fahrzeug hinzufügen, Verbrauch, champs). Elles sont VOULUES par la refonte (styles/refonte/fuhrpark.js:20 « Hauteurs réduites (28/36 px) seulement au-dessus de 640 px »), mais contraires à la règle « cibles ≥ 44 px, 390/1280 ». À 390 : 44 px partout. | moyenne (règle contre planche) | src/styles/refonte/fuhrpark.js:124-127 | Décision M3 : relever à 44 px au bureau, ou garder la planche. |
| F2 | FUHRPARK : les pastilles TÜV/ADAC (Hinweis, cliquables pour l'info-bulle) font 24 px aux deux largeurs. | basse | refonte/fuhrpark.js:72 ; FuhrparkBereich.jsx:214 | Idem F1. |
| F3 | FUHRPARK : sous `ui:zentrale_kopf` = an, FuhrparkSuche rend la ZentraleKopf, un ModulKopf « Ressort · Fuhrpark » avec son anneau (T32, FuhrparkSuche.jsx:44). C'est donc ce que montre la prod, contraire à la règle des captures « aucun ModulKopf ni anneau ». | à décider | src/modules/fuhrpark/suche/FuhrparkSuche.jsx:44 ; gemeinsam/ZentraleKopf.jsx | Décision M3 : comportement voulu (on garde) ou bande ZentraleBand comme Projekte. |
| F4 | FUHRPARK : boutons et pastilles préfixés d'emoji (✎ 🗑 📮 ＋ 🛟 🔍), alors que la maison a des icônes au trait (même défaut que V-C2-3). | basse | FuhrparkBereich.jsx (liste, ADAC, formulaire) | Lot dédié, comme V-C2-3. |
| F5 | FUHRPARK liste : la pastille ADAC ne dit rien de l'échéance (« 🛟 ADAC », vert ou rouge). La date n'est que dans l'info-bulle, et « bientôt » ne se distingue pas de « valide ». L'onglet ADAC, lui, dit « bis JJ.MM.AAAA · abgelaufen ». | basse | FuhrparkBereich.jsx:214 | Pastille comme dans l'onglet ADAC (:1445). |

## Vérifié sans défaut

- Les ids TÜV 60 et FS 60 sont identiques au navigateur au caractère près ; `left(…,160)` est le même que glocke_senden. L'index unique (empfaenger_id, quelle_id) déduplique.
- La bascule navigateur/serveur se fait sous la même condition (clé ET `waechter_uhr.aktiv`). Il n'y a pas de fenêtre où les deux émettent, ni aucun. Seul effet : sous la clé, le palier 60 sonne au passage de 06:xx, jusqu'à ~24 h après la saisie.
- Priorités : « normal » du navigateur → « info », comme glocke_senden. Titres et liens (`fzwartung`, `fzfuehrerschein`, `fzadac`, `{tab:"profil"}`) existent pour les destinataires.
- Cron : passage unique à 06:xx heure de Berlin, été comme hiver. Plafond de 500 respecté.
- Écrans : liste, Wartung, ADAC, formulaire véhicule (dont le bloc ADAC de M9) et panneau Glocke, en 390 et 1280, clair et sombre. 0 débordement, 0 « undefined/null/NaN », 0 erreur de page.

## Captures

Dossier `captures/` (24 fichiers, carte md5 02ad8a47d76c) : `vorher-{fzliste,fzwartung,fzadac,fz-form,adac-form,glocke}-{390,1280}-{light,dark}.png`. État de prod, puisque les corrections C1/C2 ne changent aucun écran.

## D6-M11 · LN-Modus verrouillé (relance M3 08:46Z) — CORRIGÉ
| Défaut | Fichier | Correctif |
|---|---|---|
| Le choix « LN-Modus » verrouillé (sans sonder.vollzugriff, ex. lnb) restait blanc à l'encre pleine, identique au champ ouvert (mesuré : fond 255,255,255 / bord solid en clair ; 22,28,38 en sombre) | src/modules/projekte/projektDetailStil.js (règle sous .pj-check) ; rendu par ProjektLnModus.jsx via JosanWahl (div.jw > button.jw-knopf:disabled) | Aspect lecture seule de M11 : fond --grund, encre --tx-muted, bord en tirets, curseur not-allowed. Portée : `.shell .rf-qm-projekte .pj-ln-form .pj-ln-feld>.jw>.jw-knopf:disabled` seulement |

Banc `src/__tests__/m12-audit-glocke-1205/ln-modus-gesperrt-browser.test.js` : 4 cas lnb (clair/sombre × 390/1280 : fond = grund, ≠ carte, tirets, not-allowed, contraste ≥ 4,5, ≥ 44 px, 0 débordement, autres choix de l'écran solid) rouges avant, verts après ; contre-épreuve master (clair/sombre) verte avant et après.
Captures `captures/ln-modus/{vorher,nachher}-{lnb,master}-{light,dark}-{390,1280}.png`, carte EXACTE de prod (1370 clés, md5 02ad8a47d76c). Master : identique avant/après.
Hors portée, signalé : le champ « LN-Buchstabe » (input.inp disabled, seulement en mode Büro) n'est pas couvert ; les champs SOLL de lnb relèvent de la règle de M11 (m11/audit-projekte-1205).

## Lot 2 (décisions M3 08:47Z ; correction M3 : D9 NE SE FAIT PAS) — branche à poser `m12/lot2-final-1205`

| # | État | Migration / fichier | Garde |
|---|---|---|---|
| D1 | CORRIGÉ | 20261205100100 (fuhrpark_adac_ticken, material_miete_ende_ticken) | clé NEUVE `fuhrpark:glocke_lot2_1205`, AUS |
| D2 | NON demandé | — | — |
| D3 | CORRIGÉ | 20261205100200 (_fz_fs_soll, _fz_fs60_soll) + glockeLot2.js#fsDatum | même clé, AUS |
| D4 | CORRIGÉ | 20261205100300 (material_bestand_ticken) | même clé, AUS |
| D5 | CORRIGÉ | 20261205100400 | même clé, AUS |
| D6 | CORRIGÉ | 20261205100500 | même clé, AUS |
| D7 | CORRIGÉ | 20261205100900 (fuhrpark_tuev60_ticken, fuhrpark_fs60_ticken) : ma: sans compte → dispo:verwaltung comme glocke_senden | clé NEUVE `fuhrpark:glocke_lot2_1205`, AUS |
| D8 | CORRIGÉ | 20261205100910 (_fz_tuev_soll, _fz_tuev60_soll) + src/modules/fuhrpark/glockeLot2.js (FuhrparkWaechter, nombre de lignes inchangé) : « Fahrzeug » sans Kennzeichen, serveur ET navigateur | même clé, AUS |
| D9 | NON FAIT (ordre M3) : toucherait src/legacy/App.jsx (intouchable). Reste documenté tel quel ci-dessus. | — | — |
| D10 | CORRIGÉ | 20261205100920 (fuhrpark_fs60_ticken, corps de 100900) : sans maDokumente, l'ancienne fiche lue seule (comme fuehrerscheineSicht) | même clé, AUS. Sous clé AUS, le banc M10 t45 ④ (« ohne_verwaltung ») reste vrai et INCHANGÉ |
| F1/F2 | CORRIGÉ | src/styles/refonte/fuhrpark.js (≥ 44 px à 390 et 1280 ; pastilles : zone tactile ::after 44 px) | — |
| F3 | NON demandé. La bande ZentraleKopf « RESSORT · Fuhrpark » (mod-kopf) reste visible sur TOUTES les captures, avant comme après : c'est la prod (ui:zentrale_kopf = an). Le D3 de M11 la retire. | — | — |
| F4 | CORRIGÉ sur les écrans audités (liste, Wartung, ADAC, formulaires) : icônes LinienIcon. Restent hors portée : « Verbunden » commun, loupe du filtre commun, autres onglets du module (≈ 70 emoji, lot à part). | FuhrparkBereich.jsx | — |
| F5 | CORRIGÉ : la pastille de la liste dit « bis JJ.MM.AAAA », « in N Tagen » (≤ 30, orange) ou « abgelaufen » (rouge). Écart signalé : l'onglet ADAC garde vert à J-20 (adacGilt), la liste dit orange. | FuhrparkBereich.jsx:214 | — |
| LN-Modus | CORRIGÉ (fenêtre précédente) | projektDetailStil.js | — |

Bancs neufs : `lot2-d7-d8-d10-pglite.test.js` (8 : rouge sur la base aux 4 correctifs, vert après ; corps posés et inverses vérifiés par md5(prosrc) ; inverses 55000 sous clé AN), `lot2-d8-navigateur.test.js` (3 : rouge sur la base).
Captures : `captures/lot2-ui/{vorher,nachher}-{fzliste,fzwartung,fzadac,fz-form,adac-form}-{390,1280}-{light,dark}.png` (40) + protocoles JSON. vorher = arbre afd5b1e51c, nachher = m12/lot2-final-1205. Carte : fichier brut md5 ef46ff04285f (1370 clés) + netz:qe_saisie_1202 = aus + netz:zurueck_garde_1205 = an → 1371 clés vérifiées à chaque capture ; 0 erreur de page, 0 débordement.

### Reprise (relance M12, 05.12) — D1, D3–D6 remis SOUS clé
La fenêtre précédente avait posé D1, D3–D6 SANS clé neuve (sous des clés AN en prod) et changé les attentes de bancs M10 (T4a, T4b) et L6. Repris : corps de base à l'octet + blocs gardés par `fuhrpark:glocke_lot2_1205` (AUS) ; bancs M10/L6 revenus à leur état d'origine (verts : AUS = hier). Gardes de forme cassées par F4/F5 (n°406, K4, REP.5, OF-1) : corrigées dans le CODE (ik(), FUHRPARK_WARN_STUFEN[1], commentaire CSS), aucun banc touché.
Suite voisine (460 fichiers, liste = modules fuhrpark/material/notifications + bancs citant les fonctions et écrans touchés) : UTC 460/460 (5226), puis Berlin 460/460 (5226).
