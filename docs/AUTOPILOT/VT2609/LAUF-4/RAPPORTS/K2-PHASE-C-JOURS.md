# LAUF 4 · K2 · le jeu des jours au banc (phase C, première tentative)

Tête `77c7f4acf`, thermomètre d'entrée `JOUBAR-TABELLE.json` (mesuré le 12.10 à 11 h 15 sur `048ddd50e`). Un jour par processus (clause 285), horloge posée à l'heure de chaque geste (leçon R17), aucune base, aucun navigateur, aucun déploiement. Preuves par jour sous `LAUF-4/` (`BEWEIS-BANC-<jour>.jsonl`, `SCHNAPPSCHUSS-BANC-<jour>.json`, `VERGLEICH-<jour>.json`) ; tableau par jour sous `RAPPORTS/JOURS-BANC/<jour>.json` ; joueur appelé par `src/__tests__/lauf4/banc-jourjeu.test.js`.

Les classes sont celles du comparateur. Sans témoin d'écran un écart ne peut valoir que **A** (la logique) ou **M** (le monde) ; mon joueur y ajoute ses propres verdicts quand le geste n'arrive pas jusqu'à l'oracle (FAIL, MONDE, NICHT_SPIELBAR, FEHLER), et c'est ce mot-là que le tableau porte.

## Les 28 jours, joués dans l'ordre du calendrier

Modèle : **Opus 5** (clause 548 : le joueur du banc, le comparateur et le classement de chaque rouge). La chaîne entière a été rejouée une fois mon joueur arrêté, pour que les 28 preuves soient d'un seul tenant.

| jour | joués | verts | écarts | injouables | ms |
|---|---|---|---|---|---|
| 2026-11-26 | 113 | 83 | 30 | 870 | 3787 |
| 2026-11-27 | 82 | 41 | 41 | 458 | 876 |
| 2026-11-28 | 97 | 55 | 42 | 718 | 1152 |
| 2026-11-29 | 120 | 63 | 57 | 693 | 998 |
| 2026-11-30 | 82 | 46 | 36 | 645 | 801 |
| 2026-12-01 | 54 | 22 | 32 | 158 | 2435 |
| 2026-12-02 | 56 | 23 | 33 | 149 | 488 |
| 2026-12-03 | 194 | 69 | 125 | 249 | 25678 |
| 2026-12-04 | 120 | 61 | 59 | 452 | 23645 |
| 2026-12-05 | 59 | 44 | 15 | 149 | 457 |
| 2026-12-06 | 66 | 40 | 26 | 198 | 6175 |
| 2026-12-07 | 50 | 28 | 22 | 183 | 568 |
| 2026-12-08 | 61 | 39 | 22 | 158 | 5212 |
| 2026-12-09 | 75 | 55 | 20 | 158 | 3969 |
| 2026-12-10 | 105 | 28 | 77 | 20 | 11252 |
| 2026-12-11 | 106 | 19 | 87 | 20 | 7972 |
| 2026-12-12 | 59 | 19 | 40 | 19 | 2562 |
| 2026-12-13 | 53 | 19 | 34 | 17 | 1783 |
| 2026-12-14 | 109 | 23 | 86 | 18 | 12102 |
| 2026-12-15 | 102 | 19 | 83 | 27 | 13886 |
| 2026-12-16 | 121 | 19 | 102 | 22 | 11409 |
| 2026-12-24 | 1 | 0 | 1 | 0 | 40 |
| 2026-12-25 | 1 | 0 | 1 | 0 | 61 |
| 2026-12-26 | 1 | 0 | 1 | 0 | 64 |
| 2026-12-31 | 1 | 0 | 1 | 0 | 43 |
| 2027-01-04 | 2 | 0 | 2 | 0 | 587 |
| 2027-01-06 | 3 | 0 | 3 | 0 | 4310 |
| 2027-01-07 | 1 | 0 | 1 | 0 | 2778 |
| **total** | **1 894** | **815** | **1 079** | **9 731** | **145 090** |

Les 1 894 joués sont exactement les 1 894 jouables du thermomètre : aucun geste jouable n'a été sauté, aucun non jouable n'a été joué. Écarts par classe : FAIL 362, FEHLER 335, MONDE 284, NICHT_SPIELBAR 98, en 333 causes distinctes. Causes JOUBAR des 9 731 injouables : aucune recette 2 085, essai interdit sans ancre 1 843, basis fautif 897, WRONG ACTOR sans basis 881, schirm illisible 607, lecteur sans konto 1, pas de sorte inconnue 5.

## Les écarts, par propriétaire

**À MOI (433 écarts, 40 %), et c'est le plus gros levier du banc.** 585 lectures de 72 écrans n'ont pas de lecteur au banc : rentab 61, `lage › lage` 35, `ma:profil` 26, diagnose 22, projekte 22, gfcockpit 21, `ma:chat` 17, ln 15, loehne 14, `lohnauto › Büro` 14, abwesenheiten 14, et 61 écrans de moins de 14 lectures. Elles rendent 335 FEHLER et empêchent 98 gestes d'aller jusqu'à leur oracle. Trois adaptateurs me manquent aussi : `fahrgemeinschaftenRepository.empfangBestaetigen` (10), `koordinationRepository.todoStatus` (12), et le fil que le geste du chat ne nomme pas (11).

**À L'APP (97 écarts, 5 causes), tous mesurés, aucun corrigé.**
1. 36 × la cloche de la confirmation part sans identité stable (`notifications/ereignisse.js:328-338`, contre `:341-353` qui en frappe une) : un double clic ou un rejeu pose un second avis identique chez l'Einsatzleitung, l'état ne doublant pas. Registre : DOUBLE CLICK et IDEMPOTENCE verts.
2. 28 × `sonstigeAntraegeRepository.checkinBuchen` double son Check-in au second appel en vol (`state:sonstige_antraege.checkins`). Registre : DOUBLE CLICK vert. **Constat neuf de cette phase.**
3. 20 × `planungRepository.writeWeekZusammengefuehrt` ne porte aucune ligne d'acte au journal : la trace « schicht_zugewiesen » est écrite par l'écran (`App.jsx:9518`), et l'AUDIT vert du registre repose sur la trace de fusion. Mesuré ici sur des poses RÉELLES, 20 fois, du 03.12 au 16.12.
4. 13 × `bueroRepository.eintragen` sans garde de doublon (`lohn/buero.js:227`) : la matinée devient payable deux fois, mesure jusqu'à la paie dans `banc-doublon.test.js`.
5. **Constat neuf, et net** : `fahrgemeinschaftRepository.empfangBestaetigen(id, { maId, name }, akteur)` (`src/modules/fahrgemeinschaft/repository.js:1141`) déstructure son second argument SANS objet par défaut. Un appelant qui ne le passe pas (rejeu d'outbox, appel tronqué, autre écran) obtient un `TypeError` AVANT la garde « Wer bestätigt? » de la ligne 1146, qui devient inatteignable. Ce n'est pas une préférence de style : 135 portes des repositories écrivent `} = {})`, et celle-ci est la seule du module à ne pas le faire. La doctrine de la maison veut qu'une porte REFUSE une demande invalide même quand l'interface est contournée ; ici elle casse.

**AU GESTE (549 écarts).** Le fait qui commande les cinq premiers jours : du 26.11 au 30.11, **aucun des 115 gestes qui posent le plan n'est jouable** (71 écartés à l'écran, 24 fautifs au juge) ; rien ne pose les Schichten du jour et 38 MONDE par jour en découlent (« aucune Schicht de X le Z au plan », « la semaine n'existe pas au plan »). **Le sous-ensemble jouable n'est pas clos par la causalité du monde** : un jour ne se joue au banc que si les gestes qui bâtissent son monde sont jouables avec lui. Aux lots de conversion (K5 pour les déclarations `ecran.spielbar: false`, K6B/K6C et les recettes pour les fautifs), et à l'état du test pour arbitrer : soit ces poses deviennent jouables, soit le banc les joue en avant-plan sans les compter, ce que je ne décide pas seul. Dès le 03.12 la pose redevient jouable (14 sur 15) et le jour rend 194 gestes joués, son meilleur chiffre. S'y ajoutent 12 `abwesenheitTor.entscheiden` qui rendent `ok: false` sur un eingabe de recensement sans demande nommée, et 64 NICHT_SPIELBAR légitimes que le banc nomme : 48 gestes de MISE EN PAGE (largeur en pixels, mode sombre, cran de zoom) et 16 chapitres du Tutorial, qui vivent dans le navigateur.

## Deux faits d'instrument, réglés
1. **Les preuves du 11.10 étaient périmées et leur J0 mentait.** Le `SCHNAPPSCHUSS-BANC-2026-11-25.json` du dépôt ne portait aucune clef `plan:week:` : tout geste de confirmation y lisait « la semaine 23.11-29.11.26 n'existe pas au plan », 44 écarts fantômes sur le seul 26.11. Le J0 est rebâti et réécrit ; le joueur jette l'instantané de la veille sur demande (`K2_J0=1`), parce qu'un instantané qu'on ne sait pas daté du jour ne se croit pas.
2. **Les sept jours d'hiver n'ont pas de veille écrite** (le 23.12 n'a pas de Drehbuch). Chacun part de l'instantané du jour écrit le plus proche, nommé dans son tableau (`herkunft`) pour que le saut se relise : le 24.12 part du 16.12, puis la chaîne reprend jour à jour jusqu'au 07.01.

Trois réglages du joueur, mesurés sans qu'aucun vert ne tombe : la Schicht se reconnaît quand le geste l'écrit avec sa date devant (« 26.11.2026 13:00-19:00 »), « ma-tab:heute » est un alias de l'écran « heute », et les quatre champs de SESSION (`akteur`, `drole`, `rolle`, `schreibRechte`) s'ajoutent à l'objet qu'une porte reçoit quand le geste ne les dit pas. Ce dernier point rend le banc plus SÉVÈRE et non plus laxiste : plusieurs gardes de droit se taisent quand le rôle est absent (`kraftstoff/repository.js:262`), si bien qu'un banc muet jouait sous une règle plus large que l'app.
