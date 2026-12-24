# AUDIT JUMEAU-2 · Abläufe, signaux, Entscheidungen, Leitwerk, Ketten, Regelkreis

Fenêtre JUMEAU-2, ouverte le 24.12. à 11:35. Départ : production h176, 2cb1d990d49.
Une ligne = un point. « Ouvert » = pas encore regardé ou pas encore corrigé. Mis à jour à chaque étape.

## 1. Les clés « le serveur s'en charge »

Méthode : les 46 clés allumées en production dont le nom dit « server », plus les familles de l'horloge des gardiens
(`waechter_uhr`), comparées à `passation-coord2/listes/cron-prod.tsv`, `edge-prod.txt` et `migrations.tsv`.
Pour chaque clé : où l'écran se tait, qui porte la chose au serveur, est-ce que ce porteur tourne en production.

| Point | Ce qu'on voit aujourd'hui | Défaut | Corrigé par | En production |
|---|---|---|---|---|
| `kraftstoff:alarm_server` | l'écran se taisait ; la fonction `ks-schaetz-waechter` n'est pas en ligne et aucune tâche ne l'appelle | cloche morte | COORD a retiré la clé | 11:36 |
| `koordination:eskalation_server_1130` (Aufgabe sans réponse 24 h) | l'écran se tait sur la clé seule ; le serveur ne pose l'escalade que si l'horloge des gardiens tourne. Elle tourne en production (relevé du 30.11.), donc aucune cloche perdue aujourd'hui | horloge arrêtée = plus personne ne pose l'escalade, sans essai rouge | 717516214f1 (`c4/jumeau2-serveur-cles-1224`) : l'écran ne se tait que si la clé ET l'horloge tiennent | à poser |
| `concept:v2_praeferenzen_1220` + `planspiel:v2_praeferenzen_1221` (« Vorlieben (nur bei Gleichstand) », Digitaler Zwilling › Simulation › Der beste Plan) | **en production, ça marche** : les trois fonctions y sont depuis le 21.12. (posées à la main sous 20261221002200, `compte3/ORDRES-C3.md:984` et `:1107`). Dans mon banc elles manquaient, parce que le banc se construit depuis `supabase/migrations` et que ce fichier n'y est pas | **mon erreur de 12:00, corrigée à 12:10** : j'avais annoncé une fonction morte et un lot 187186bb64e. Lot **retiré** de la file ; la branche `c4/jumeau2-vorlieben-server-1224` ne se pose pas (elle ferait double emploi avec `c4/h98-prod-gleich-1224`, qui range déjà ces fichiers). Le geste lui-même est prouvé bon de bout en bout (images `bilder-JUMEAU-2/vorlieben-*.jpg`) | — | rien à poser |
| `fuhrpark:tuev_60_server_1204`, `fuhrpark:fuehrerschein_60_server_1204` | tâches `fuhrpark-tuev-60` et `fuhrpark-fs-60` absentes de la production, mais fondues dans `signale-v2-fuhrpark` (20261216300000), qui tourne. L'écran demande la clé ET l'horloge | aucun dans le code. À relire dans la base par COORD : la commande de `signale-v2-fuhrpark` contient-elle les six appels (glocken, tuev60, n3_fz_tuev_aufraeumen, fristen, fs60, adac) | — | — |
| `ln-offenbach-ln-fehlt`, `n3-ln-kw-fehlt-alle` | fondues dans `signale-v2-ln-woche`, qui tourne | aucun dans le code ; même relecture de la commande | — | — |
| `material:bestand_niedrig_server_1204` | tâche `material-bestand` en ligne ; l'écran demande la clé ET l'horloge | aucun | — | — |
| `material:miete_ende_server_1204` | tâche `material-miete-ende` en ligne | aucun | — | — |
| `material:miete_glocke_server_1130` | portée par `l2-fristen-glocken`, en ligne | aucun | — | — |
| `material:rueckgabe_server_1130` | portée par l'horloge (`waechter-uhr`), seulement si la famille est dans `uebernommen` ; l'écran lit la même condition | aucun | — | — |
| Tankbeleg-Mahnung, Unterkunft-Bedarf (familles de l'horloge) | même condition des deux côtés (`serverFuehrt`) | aucun | — | — |
| `bestaetigung:erinnerung_server` | tâche `bestaetigung-ep-erinnern` en ligne | aucun | — | — |
| `abwesenheit:au_fehlt_server_1130`, `abwesenheit:abgleich_server_1223` | tâches `au-fehlt-server`, `abwesenheit-abgleich-server` en ligne | aucun | — | — |
| `business:lv_alarm_server_1213` | tâche `n3-lv-verbrauch` en ligne | aucun | — | — |
| `concept:v2_ueberwachung_server_1219` (+ `_ansicht`) | tâche `v2-ueberwachung-waechter` en ligne | aucun | — | — |
| `smart.dauerauftrag_server` | tâche `smart-dauerauftraege` en ligne | aucun | — | — |
| `vernetzung:server_lauf_1223`, `zuordnung:suchen_server_1223`, `zwilling:fenster_server_1223` | tâches `stufe4-server-lauf`, `zuordnung-suchen`, `zwilling-fenster-lauf` en ligne | aucun | — | — |
| `netz:regel_server_1204`, `netz:signale_server_plan_1204` | fonction `netz-vorschlaege` en ligne (14.12., 20:15) ; aucun des 11 fichiers qu'elle embarque n'a changé depuis | aucun | — | — |
| Fonction `ln-mail` | en ligne le 23.12., 19:38 ; aucun des 9 fichiers embarqués n'a changé depuis | aucun | — | — |
| Fonctions `backfill` (en ligne 11.11., code du 12.11.) et `assistent-ki` (en ligne 11.11., code du 13.11.) | `assistent-ki` : un commentaire seulement. `backfill` : limite d'appels et version, après la mise en ligne | pas un signal ; dit à COORD pour JUMEAU-3 | — | — |
| Tâche `dokumente-ablauf` (juillet) | jamais lancée, exprès ; remplacée par `ma-fristen-glocken` (05.11.), en ligne | aucun | — | — |
| Les autres clés « server » (droits et contrôles faits par une fonction de la base au moment du geste : `fuhrpark:tuev_sperre`, `fs_sperre`, `tuev_periode`, `lohn:*`, `notation:*`, `projekte:*`, `projektierung:*`, `planung:monat_zu_server`, `plan.sperre_serveur`, `nummern_server`, `paie_spiegel_nur_server`, `statistik:lohnkosten_server`, `kraftstoff:server_eingang`, `ui:abgelehnt_grund_server_1119`, `sync:*`, `fix:*`, `smart.auftragsbuch_server`, `concept:v2_server_uhr_echt_1219`) | pas de tâche à attendre : la migration est posée (1 861 sur 1 872 en production ; les 11 autres ne portent aucune de ces clés) | **ouvert** : geste à faire à l'écran pour chacune | | |
| Les autres endroits où une clé fait taire l'écran (cherché dans tout `src` : `schalterAn(…)) return`, `…Fuehrt(…)`) | aucun autre cas « l'écran se tait pour le serveur » que ceux de ce tableau | aucun | — | — |
| Les fonctions de la base que l'écran appelle et qu'aucun fichier de migration ne porte | 315 appels directs : tous dans les migrations. Par un nom de constante : sept besoins de `compte3/besoins/` sans fichier (praeferenzen, sicht-audit, dossier-statistik, dossier-phasen, dossier-mehrere-auftraege, fix-v2-ja-veraltet, pilot-passage). Tous posés en production à la main les 20 et 21.12. (`passation-coord2/QUESTIONS.md`, tableau « Posée ») | aucun en production. Piège du banc : sans ces fichiers, le banc montre « nicht gelesen » là où la production lit. Avant de dire « mort », regarder `listes/migrations.tsv` (« fichier absent de h108 ») | — | — |

## 2. Les Abläufe, version 1 et version 2

**Ouvert** : pas commencé.

## 3. Les signaux

Banc : app de production construite ici, monde inventé (`welt-faelle`), clés de production de `listes/cles.tsv` moins les six éteintes, plus les sept besoins posés à la main. Profil direction d'abord.

| Point | Ce qu'on voit aujourd'hui | Défaut | Corrigé par | En production |
|---|---|---|---|---|
| Mein digitaler Zwilling › « Alle Funktionen und Abläufe » › « Im Blick behalten » | 21 lignes ; plusieurs Schichten de la même Baustelle donnent des lignes identiques (« Baustelle Beispielhausen Bf · Bestätigung durch die Einsatzleitung offen », cinq fois) | le même signal semble là cinq fois ; le jour de la Schicht est connu mais pas écrit (les lignes « Meine Aufgaben heute » juste au-dessus le disent) | a98a955695b (`c4/jumeau2-blick-tag-1224`) : chaque ligne dit le jour et l'heure (« · Mo 21.12., 7–15 Uhr »). Images `bilder-JUMEAU-2/blick-vorher-1440.jpg`, `-nachher-1440.jpg`, et `-390` | à poser |
| Même page › « Signale », l'escalade à la Geschäftsführung : « Frist erreicht, Ergebnis nicht geprüft · Musterstadt Gbf · Mo…Do » | la même ligne trois fois, seule la fin change (« seit Mo 21.12. », « seit Di », « seit Mi ») ; une quatrième sans rien, « seit Mo 21.12., 0 Uhr ». Ce sont des faits différents (ici trois « Unterkunft fehlt » et un « Funktion ungedeckt ») sur les mêmes Schichten | la ligne ne disait pas quel fait n'est pas vérifié | ce8baad9fca (`c4/jumeau2-eskalation-was-1224`) : la ligne nomme le fait, « · Unterkunft fehlt · », « · Funktion ungedeckt » ; santé : toujours sans contenu. Essai neuf 3 sur 3, 22 fichiers des signaux V2 verts (452). Images `bilder-JUMEAU-2/eskalation-vorher-1440.jpg`, `-nachher-1440.jpg`. **Reste ouvert** : trois « Unterkunft fehlt » au même endroit se ressemblent encore, la ligne ne dit pas pour qui | à poser |
| Mein Überblick › « Fehlende Rechte: 5 · p-rolle-teamleiter und 3 weitere Stellen » | « p-rolle-teamleiter » est le nom inventé d'un compte du banc (`scripts/r33/boot-bank/welt.mjs`) ; en production c'est le nom de la personne | aucun | — | — |
| Mein Überblick › « Nachweis ungültig · Öffnen », « Abwesenheit ungeklärt · Öffnen » | lignes sans lieu, sans date, sans personne | à vérifier dans `zwillingNeu/kern` (fichiers de Z0) | — | **ouvert** |
| Mein Überblick › « Vorschläge des Zwillings » › « Alle ausführen » (12 ordres « Unbenutzten Dokumenttyp in den Papierkorb legen ») | geste joué : la question « Alle auf einmal ausführen? » s'ouvre, « Ja, 12 Aufträge ausführen » exécute les 12 (écritures vues : réservation, Verwaltung, Verlauf, clôture), le compte passe de « 13 warten auf ein Ja » à « 1 wartet », réponse « 12 Aufträge ausgeführt. » | le geste va au bout. **Défaut** : dans la liste, les 12 ordres s'appellent « Auftrag 1 » … « Auftrag 12 · Der Zwilling hat dazu nichts weiter notiert » ; on dit Ja sans lire quel Dokumenttyp part à la corbeille. L'ordre porte l'identifiant du type, pas son nom | fichier de Z1 (`zwillingNeu/mein/Auftraege.jsx`, son point « pas commencé » : vrai nom de l'ordre). **Dit à COORD pour Z1** | ouvert chez Z1 |
| Cockpit › Entscheidungen, carte « Rechnung zur Woche fehlt » : « Übernehmen » | geste joué : une Aufgabe naît (écriture vue), la carte dit « Bereits übernommen — die Aufgabe trägt diesen Fakt. » | va au bout. À vérifier : le compteur « Meine » reste à 0 après « Übernehmen » (il compte le profil responsable, pas celui qui a pris) | — | **ouvert** |
| Même carte : « Schließen » | une boîte « Warum wird dieser Fakt geschlossen? » ; « Mit Grund schließen » reste gris tant que le motif est vide | un motif obligatoire. Le Chef a fait retirer le motif obligatoire des réglages du Zwilling (règle 5 de K7) ; celui-ci vient d'une charte d'octobre (« Charte 4B point 5 »), pas d'une fenêtre de décembre. **Pas retiré ; dit à COORD, qui tranche** | — | ouvert chez COORD |
| Cockpit › Entscheidungen : « Delegieren », « Öffnen », « Dossier öffnen » ; les onglets Kritisch, Qualität, nicht gemessen | pas encore joués | **ouvert** | | |
| La cloche, « Aufgabe eskaliert — keine Rückmeldung » (10 messages chez la direction) | « Material bestellen — material hat seit über 24 Stunden nicht reagiert », « … — lnb hat … », « … — einsatzleiter hat … », « … — qm hat … » | un mot de machine : le code du profil au lieu de son nom (le champ `besitzerRolle` part tel quel dans le texte, à l'écran comme au serveur) | 84918e2af29 (`c4/jumeau2-glocke-profilname-1224`) : la cloche lit « Materialwirtschaft », « LN-Management », « Einsatzleitung », « Qualitätsmanagement ». Le texte en base ne change pas (sinon toutes les escalades ouvertes sonneraient de nouveau). Essai neuf 4 sur 4 ; 100 fichiers de la cloche, 903 verts. Images `bilder-JUMEAU-2/glocke-vorher-1440.jpg`, `-nachher-1440.jpg`, et `-390`. **Reste** : la notification poussée sur le téléphone garde le code (elle part du serveur) | à poser |
| Lot 1 (escalade de la Koordination), vu à l'écran | dans le banc, les cloches vivent dans le magasin et aucune horloge ne tourne : avec la production seule, 0 cloche d'escalade (2 messages) ; avec le lot 1, les 10 escalades sont là (12 messages) | c'est exactement le cas « la clé dit que le serveur mène, le serveur ne le fait pas » ; le lot 1 le ferme | 717516214f1 | à poser |
| Piège de mon banc | mes images « avant » du 24.12. avant 13:00 viennent d'une app construite avec le lot 1 dedans (pas la production seule). Sans effet sur « Im Blick behalten » et « Signale » (autres fichiers) ; pour la cloche, « avant » et « après » ont tous deux le lot 1 | dit pour que personne ne compare de travers | — | — |
| Les mêmes écrans pour les 15 autres profils, à 390, en sombre | pas commencé (Einsatzleitung : signaux lus, 30 lignes, « 14 Hinweise gebündelt », rien à dire) | **ouvert** | | |

## 4. Entscheidungen, Leitwerk, Ketten, Regelkreis

| Point | Ce qu'on voit aujourd'hui | Défaut | Corrigé par | En production |
|---|---|---|---|---|
| Lage › Kette « TÜV-Erneuerung » | geste joué jusqu'au bout : « Kette vorbereiten » → « Ja geben » deux fois → « Ausführen » deux fois → « TÜV-Erneuerung erledigt », deux Aufgaben créées (écritures vues) | va au bout | — | — |
| Même Kette, après « Ja geben » | le pas dit encore « noch zu genehmigen » à côté de « Freigegeben von: … », avec le bouton « Ausführen » ; le résumé compte « noch zu genehmigen 1 » | le mot ment : le Ja est donné, il reste à exécuter. Le mot vient de `src/modules/ketten/wortlaut.js` (`STAND_WORT.zu_genehmigen`), rendu dans `ketten/components/ErsatzVorbereiten.jsx` (lignes 197 et 321). Ce fichier a été ouvert le 23.12. (commits 127e0e8d719, dbd41b9b2b8 : Ersatzkette) : **dit à COORD pour la fenêtre qui l'a ouvert** | — | **ouvert chez l'autre fenêtre** |
| Leitwerk › « Optionen, die bald verfallen » | plus de cent lignes identiques ; « (nachweis_laeuft_ab) » écrit en code | déjà corrigé par le lot prêt de Z1 (af59a75ea23, h140, dans la file) | Z1 | dans la file |
| Leitwerk › « Offener Punkt ohne Katalogzeile » | ligne sans nom | vient du serveur (`zwilling_buero_offen_lesen`) pour un fait sans `katalog_id` ; dans le banc ce sont des faits inventés sans catalogue. À vérifier en production (lecture seule, par COORD) s'il en existe | — | **ouvert** |
| Leitwerk › « Einzelne Ausfallpunkte » | des identifiants à la place des noms (« pa-fz-1 », un identifiant de personne) | repli sur l'identifiant quand le nom n'est pas lu ; à suivre jusqu'à la lecture | — | **ouvert** |
| Regelkreis | pas encore joué | **ouvert** | | |
