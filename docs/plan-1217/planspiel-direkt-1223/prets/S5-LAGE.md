# S5-LAGE : lots prêts (branche `c4/smart-josan-lage-1223`, base c8df5beecde + e783488af57 de S7)

## Lot 1 · une lecture du compte à l'ouverture · d00591f3693
- Avant : `josan_gedaechtnis_lesen` 3 fois et `smart_konto_lesen` 2 fois à l'ouverture, puis autant chaque minute (9 et 6 en un peu plus de deux minutes).
- Après, clé `josan:zwilling_eins_1223` allumée : `josan_konto_lesen` UNE fois ; relue au retour sur l'app, sinon toutes les 10 minutes, et toujours après un conflit d'écriture.
- Migration `20261223360000_josan_konto_lesen_1223.sql`, avec son retour, pas posée. Sans elle, l'app garde les cinq lectures d'hier.
- Vu dans l'app montée (base inventée, clés de la prod, Einsatzleitung, 360) : 1 lecture, 0 des anciennes.
- Tests joués : 57 (client, 12 fichiers) et 3 (PGlite, gardes et contenu égal aux fonctions d'hier). Non joués : la grande série ; la liste `docs/c3/garde-pglite-1219-bancs.txt` est à régénérer à la réunion (un banc PGlite de plus).
- Fichiers touchés hors de mon lot : `smart/speicher.js` (S2-HANDELN prévenue par ce fichier) ; `auftragRepository.js` pas touché.

## Lot 2 · la Lage, la bande et le bouton J sur la liste de Z0 · 440648f453c (avec le socle 4c7e87b72e8)
- **Lage** (`smart/components/LageNeu.jsx`, `lage-neu.css`) : « Was jetzt bei dir liegt » (cinq au plus, un bouton chacune), les sujets, Heute / Diese Woche / Dieser Monat, les sept dimensions avec leur compte, les ordres à Josan. L'ancienne Lage entière sous « Alle Zahlen und Ansichten », calculée seulement quand on l'ouvre.
- Hauteur à 360 : direction 33 280 → 2 503 px, Einsatzleitung 14 178 → 2 223. Première chose et son bouton visibles sans défiler, 10 profils à 360 et 4 à 1440. Aucun débordement.
- **Bande** : ce qui se règle ici, dans l'ordre de la liste ; sinon « Am dringendsten: … » avec son bouton. Toujours en fin de page, repliée (ordre 556).
- **Un seul chiffre** : tête de la Lage = bouton J sur la Lage = liste de Z0. Sur un autre écran, le bouton J compte ce qui se règle là.
- **« Später »** : la chose quitte la bande, la Lage et le bouton J, et reste partie après un rechargement (`scripts/smart-lage-1223/wege.mjs`, 8 sur 8, vrais clics).
- Clé éteinte : l'écran d'hier.
- Tests : 13 nouveaux, 484 voisins verts (44 fichiers). La grande série des fichiers qui lisent App.jsx tourne encore, son résultat suit ici.
- Pas encore : Projektmanager et le Mitarbeiter, 768, le sombre, la mesure du §12. « Laufende Abläufe, Aufgaben, Berechnete Fälle » se disent « nicht gelesen » : demandé à Z0, avec l'ordre (une facture passe devant une Schicht sans personne).
- Captures : `compte4/captures/zwilling-1223/S5-*.jpg` (noms inventés).

## Lots 3 et 4 · la mesure du §12, les cas calculés, « Dein Tag », le Mitarbeiter · b4229ef3425
Base : c8df5beecde, puis 3ad4ba9ac80 ; socle Z0 5671be67b37 ; S3 c59d7ea2cd2 ; S7 e783488af57.
- **Mesure** : phrases vues à l'écran, ouvertes, réglées ensuite, remises, refusées ; écrans où Josan se tait. Un paquet 15 s après l'ouverture puis toutes les 5 minutes, gardé sur l'appareil jusqu'à l'envoi. Ni compte, ni profil, ni nom, ni sujet. Lu par la direction et l'Administrator, seulement à l'ouverture du bloc « Hilft Josan? » ; « Was hat Josan verhindert? » est dessous.
- « Réglée » = ouverte depuis Josan, puis partie de la liste dans les 14 jours. Cela ne dit pas qui l'a réglée. Pas suivis : les cas que seul le Planspiel calcule.
- Migration `20261223361000_josan_band_messung_1223.sql` avec son retour, pas posée. Sans elle : « nicht gelesen », et rien n'est envoyé.
- **Une source pour toute la coque** (`smart/lageQuelle.js`) : le calcul de `useListe`, mais l'app n'est redessinée que si la liste change.
- **Bouton J** : le nombre de la liste, le même sur chaque écran (corrige la phrase du lot 2). Les phrases propres au Wochenplan ne gonflent plus aucun nombre.
- **« Dein Tag » (S3)** sous la liste, sans redire ce qu'elle dit. **Mitarbeiter** : sa bande lit la liste de Z0.
- **App.jsx est figé par une quinzaine de gardes** : les ajouts sont nommés mot pour mot dans `src/__tests__/smart-lage-1223/_komplemente.js`. Aucune garde retirée. Deux bancs suivent le nouveau texte (perf-0311, perf-0511).
- Vu dans l'app montée : direction, Einsatzleitung, Teamleiter, Projektmanager à 360 ; Einsatzleitung et Projektmanager à 768 ; le sombre à 360. Vrais clics chez la direction : 10 sur 10.

### §12, chiffres 1 à 4 (1 mesuré dans l'app montée, 2 à 4 lus dans le code)
| Chiffre | Aujourd'hui |
|---|---|
| 1 écrans avec bande et bouton | bouton J : 68 sur 68 (Administrator), 36 sur 36 (Einsatzleitung) ; bande visible : 33 sur 36 chez l'Einsatzleitung, cachée exprès dans les deux écrans du chat et muette sur la Lage, qui porte déjà la liste |
| 2 profils avec Lage | 15 sur 15 au bureau ; Mitarbeiter : « Deine Lage » dans Heute |
| 3 objets avec « Verbunden » | 8 sur 8 dans le code, clé `smart.verbunden_alle` allumée ; pas vus un par un à l'écran |
| 4 phrases du catalogue | 197, dont 10 marquées « lesbar » et 187 « geplant » |
| 5 et 6 | « Hilft Josan? » et « Was hat Josan verhindert? », dans la Lage |
| 7 captures | 360, 768, 1440 ; pas 375 ni 2560 |

## Lot 5 · les derniers défauts vus à l'écran · f3696feb95c (avec S3 lots 4 et 5)
- « Dein Tag » ne dit plus « nicht gelesen » sur une chose que la liste montre juste au-dessus.
- Bande du Mitarbeiter vue avec trois choses à dire (« Deine Zusage fehlt ») : le bouton mène au Plan. Il était coupé à droite à 360, corrigé.
- **Grande série** (1 107 fichiers donnés, 1 081 joués) sur b4229ef3425 : 11 978 essais verts, 8 rouges, tous corrigés depuis et rejoués verts ; 4 fichiers ne démarrent pas ici (navigateur du banc absent), pareil sur la base 3ad4ba9ac80. Après ces corrections : les gardes, `smart` et `zwillingNeu`, 1 508 verts. La grande série entière n'a pas été rejouée sur la dernière version.
- Dans le monde inventé, la liste grandit quand on ouvre les modules : chacun mesure ses faits et les donne au serveur. Le bouton J et la Lage montrent alors le même nouveau nombre.
- À réunir : régénérer `docs/c3/garde-pglite-1219-bancs.txt` (deux bancs PGlite de plus).
- Reste ailleurs : une même Schicht peut tenir deux lignes, l'événement du serveur et le cas calculé (Z0) ; 187 phrases du catalogue sont « geplant ».

## Lot 6 · socle 6b de Z0 (e96d44d20c4) · 50386153a2d
- La Lage partage le calcul des autres écrans : jamais deux à la fois. Ce qui arrive encore se dit « Wird geladen … ».
- Tests : 1 991 verts (smart, zwillingNeu, planspielFassung/direkt, rendu des écrans, carte du direct) ; vrais clics chez la direction, 10 sur 10. La grande série entière n'a pas été rejouée.

## Lot 7 · la lecture unique de Z5 · e3b84333fc6 (contient 79e65420632)
- `smart/lageErste.js` : `schirmLesen("lage")` part une fois par compte, **dès que le code de l'app est chargé**, et non quand la Lage se dessine. La file, les listes du compte et les derniers cas calculés viennent de cette seule réponse.
- Sans la migration 20261223212000, clé éteinte, refus ou part vide : les lectures d'avant. Les cas gardés sont montrés avec leur heure, jamais après 24 heures. Deux clés nécessaires : `josan:zwilling_eins_1223` et `zwilling:nach_planspiel_1223`.
- **Mesuré dans l'app montée** (`scripts/smart-lage-1223/start.mjs` ; 360, processeur ×4, 60 ms ajoutées à chaque demande, monde inventé, appareil déjà utilisé, rechargement sur `/lage`, avant et après en alternance) : temps jusqu'à la première chose de la liste.

| | Avant (50386153a2d) | Après | Essais |
|---|---|---|---|
| Einsatzleitung | 5,4 s (4,6 à 6,1) | **3,1 s** (3,0 à 3,8) | 8 et 8 |
| Direction | 4,3 s (4,1 à 6,1) | **3,1 s** (2,9 à 3,7) | 8 et 8 |
| Einsatzleitung, migration absente | | 5,1 s (4,5 à 5,8), comme avant | 4 |

- La liste est maintenant dans la première image de l'écran. **Les 2 secondes ne sont pas tenues à processeur ×4** : les 3 secondes qui restent sont le démarrage de la coque (code et premier dessin), pas la Lage.
- Le nombre total de demandes ne baisse presque pas (59 ou 60, contre 60) : une lecture en remplace deux. Le reste vient des anciens moteurs de l'app.
- Branchée seulement au dessin de la Lage, comme d'abord essayé, cette lecture ne faisait rien gagner.
- `lage-neu.css` : tailles de texte de l'échelle `--fs-*` (11 écarts corrigés).
- Tests : 294 fichiers voisins joués, 3 548 essais verts. Trois fichiers rouges, aucun ne vient de ce geste : 1) `q9-textes-garde-1213`, il reste 13 tailles dans `zwillingNeu/kern/stil.css` (Z0) ; 2) `ueberwachung-r8`, un numéro de ligne cité a bougé dans l'écran des ordres ; 3) `heute-buero-1219-chromium`, navigateur du banc absent ici. 1) et 2) étaient déjà rouges sur 50386153a2d. Vrais clics chez la direction : 10 sur 10. La grande série entière n'a pas été rejouée.

### Une même Schicht sur deux lignes : l'exemple exact (Z0)
Einsatzleitung, après avoir ouvert Plan, Monat et Cockpit. Schicht : semaine `21.12-27.12.26`, bloc 1, jour 3 (24.12.2026, Beispielhausen Bf).
- événement du serveur : `ereignis:ausfall:schicht:3895565cde04a9d0`, `objekt_ref` `3895565cde04a9d0`, aucun lieu, « Eine Schicht hat keine Besetzung » ;
- cas calculé : `abwesend-beispielhausenbf`, sorte « Stelle unbesetzt », `objekte: ["schicht:1-3"]`, `fristIso: 2026-12-24T07:00`.
- La preuve : `kurzHash("schicht:21.12-27.12.26|1|3")` = `3895565cde04a9d0` (`schichtKette`, `zwillingZustand/objektSchluessel1213.js`).
- **Pas un doublon** : le 25.12.2026, l'événement `379554c9e504b4d5` est le bloc 1 (Beispielhausen Bf), le cas `posten-testdorfbue` est le bloc 3 (Testdorf BÜ).

## Lot 8 · les trois désaccords laissés par S1 · 55a2751b420 (contient S1 f77980307fe)
Tout est derrière `josan:zwilling_eins_1223` ; clé éteinte, rien ne change.
1. **« J » et « Fragen » à 360** : le bouton se pose au-dessus de la ligne de saisie, avec son nombre. À 768 et 1440 il ne couvrait rien, rien n'est changé.
2. **Leistungsnachweise : deux choses, deux mots.** L'alarme (`lnOffen`, App.jsx) compte toute la semaine : jours à venir et refusés compris (jusqu'à 16 dans le monde inventé). Le LN-Management et la ville comptent les Schichten finies sans rien (2). La Lage et « Dein Tag » disent « Offene Leistungsnachweise der Woche » ; Josan dit « 2 Leistungsnachweise fehlen diese Woche für beendete Schichten ».
3. **Anträge** : la ville ne lit jamais une demande d'argent. Josan dit « 3 Anträge warten auf eine Antwort, ohne Vorschuss », pour tous les profils ; le module garde 4.
- Corrigé en passant, défaut de S1 : une réponse sur le Lohn ouvrait la vue « antraege », qui n'existe pas (c'est `antr`).
- **Pas fait** : l'écran d'hier (Kompass, menu) dit toujours « LN fehlt » pour l'alarme. Une alarme rouge pour des jours à venir reste discutable : ne compter que les Schichten finies demande de toucher `lnOffen`, donc App.jsx, pour tout le monde. À décider. La maison « Anträge » de la ville ne dit pas « ohne Vorschuss » : ce texte se verrait aussi clé éteinte (COORD2).
- Tests : 896 fichiers (les modules touchés et les gardes qui lisent App.jsx, AssistentFrage ou le découpage), 10 160 essais verts sur 7529b6bf569. Le seul essai rouge était cette vue ; corrigé et rejoué vert avec ses voisins. Quatre fichiers ne démarrent pas ici (navigateur du banc absent). Vu dans l'app montée chez la direction, 360, 768 et 1440. La grande série entière n'a pas été rejouée.

### Suite du lot 8 · 4f9936bd4ad
- Le point 1 (« J ») est retiré d'ici : CSS-TELEFON l'a réglé dans sa feuille (4b58fb45439). Sans sa branche, « J » couvre encore « Fragen » à 360. La capture S5-L8 montre ma version, retirée.
- « Schön, dass du da bist. » : rien de changé. Le contraste mesuré sur les pixels de l'app montée est de 5,3 au plus bas, au-dessus de 4,5.
- `q9-textes-garde-1213` reste rouge sur cette branche seule ; Z0 l'a corrigé chez lui (521aafc1f88). Les deux branches se réunissent sans conflit avec celle-ci (essayé avec git, pas testé).
- « J », vu dans l'app montée avec 4f9936bd4ad et 4b58fb45439 réunis, à 360 : dans la barre du bas, avec son nombre ; « Fragen » et la ligne de saisie sont libres.

## À part · l'alarme « LN fehlt » ne compte que les Schichten finies · c4/ln-offen-beendet-1223 @ e80f86c92b1
Base c66425ea737. **SANS CLÉ : dès la mise en ligne, tout le monde voit un nombre plus petit.**
- **Avant et après, même base inventée, app montée (direction et LN-Manager)** : menu, Lage et file du Zwilling disaient 16 ; ils disent **3** (2 manquants, 1 refusé).
- `lnOffen` (App.jsx) passe par `lnSchichtBeendet` (`ln/logic.js`) : la fin de la Schicht, nuit comprise, celle qui sert déjà à demander le Nachweis au Sakra. Un banc tient qu'elle répond comme la ville (`schichtZeit1223.js`), minute par minute.
- Refusé : reste compté. Accepté ou déposé : non, comme avant. Ausfall : reste compté, comme avant.
- Lecteurs qui suivent tout seuls : menu, badge, Tagesstart, `lnFehlt` de la file, fait publié au Zwilling.
- App.jsx garde ses lignes ; les deux ajouts sont nommés mot pour mot dans `c2-parcours-1222/_komplemente.js` (`LN_APP`).
- Tests : banc rouge puis vert. 1 948 fichiers joués sur le premier commit : 20 rouges, dont 2 de ma faute (la ligne d'import figée), corrigés et rejoués verts sur e80f86c92b1 ; les 18 autres sont rouges aussi sur la base sans mon commit. `coquille-app-lnoffen` prend maintenant la semaine passée : ses trois jours étaient ceux de la semaine en cours.

### À DÉCIDER PAR LE CHEF avant de poser
**Le LN-Management compte lui aussi les jours à venir** (`mgmtBilanz`, « Ohne LN »), et les cockpits de la direction et du Teamleiter avec lui. Ce n'est pas un oubli : décision du 07.11.2026 (m-L1 (i), `ln/logic.js`), « ne pas aligner sans décision du propriétaire ». Je n'y ai pas touché. Si l'on pose seulement l'alarme, le menu dira 3 et ces écrans un nombre plus grand.
- Ma proposition : dans ces écrans, deux nombres (« 3 fehlen · 13 kommen noch »), sans changer la liste ni la facturation.

### Vu, pas touché
Quand le Postfach est lu, son radar remplace ce nombre par une ligne par Schicht confirmée : 4 ici, toutes passées. La quatrième est Probeheim Strecke, 21.12., dont le Nachweis est pourtant accepté dans la base inventée. Cause pas cherchée.
