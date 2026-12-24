# S5-LAGE : lots prêts (branche `c4/smart-josan-lage-1223`, base c8df5beecde + e783488af57 de S7)

## 24.12. · La Lage plus tôt, un seul compte sur /koord : `c4/h98-eine-zahl-1224` @ 29a8c25df9f410d63f63bdb60d090743afed8bf4
Base : production e693a0bb127. Contient aussi c4/h98-zahl-fertig-1224 de Z0 (626af639c0c). Aucune migration, aucune clé nouvelle.

- **Ouverture au bureau** (`josan:zwilling_eins_1223`, éteinte : l'écran d'hier) : pendant « wird geladen », les trois premières choses de « Bei dir », dès que le serveur les a dites ; sans nombre, il n'est pas encore sûr. Une seule image jusqu'à la Lage : l'écran « Lädt … » ne s'intercale plus. Aucune lecture de plus. Jamais dans le monde de démonstration.
- La Kette se lit pendant que l'app se construit ; la bande du haut ne pousse plus la Lage hors de la vue.
- **/koord** : seul le menu mesure pour le serveur ; Koordination et GF-Cockpit n'ajoutent que ce que le menu ne mesure pas. Le Radar suit la file du serveur, comme le bouton J.
- « 38 Zeilen, 18 dringend · 178 Fälle », et « · 2 auf später » quand des cas sont reportés (Kompass, Koordination, GF-Cockpit, Lage, Mein Überblick).

| 360, processeur ×4, 60 ms par requête, médiane de 7 | avant | après |
|---|---|---|
| premier contenu utile, chefin | 3,8 à 4,3 s | **1,6 à 1,7 s** |
| premier contenu utile, einsatzleiter | pas mesuré | **1,3 s** |
| la Kette avec ses chiffres | 5,2 à 6,0 s | 2,7 à 3,1 s |

La Lage ENTIÈRE n'est donc pas sous 2 s. Reste : arrivée du code 1,2 s, attente des données 1,0 s, premier dessin de toute l'app 0,9 à 1,1 s. SRV2 a mesuré la production : les petites lectures de la Kette y prennent 16 ms ensemble, le serveur n'est pas la cause.

Tests : 1 415 fichiers voisins avant la dernière réunion, 15 180 verts, 10 rouges ; les miens réparés. Sur la dernière tête, 2 416 verts et trois rouges pas à moi : la taille 14px (maSchrift1224.js), le registre v10, la fusion 6691e343501 pas nommée. g2-gruppe-zaehlt attend encore la ligne d'avant Z0. Tests de navigateur, grande série, vrai téléphone : pas joués.
Mesures à rejouer : `scripts/smart-lage-1223/start-lage.mjs`, `sichtbar.mjs`, `koord-gleich.mjs`. Image (noms inventés) : `S5-LAGE-START-360.jpg`.

## 24.12. · Un seul nombre partout : `c4/h98-eine-zahl-1224` @ 9500f41b87eb403ade1f317d232616e7e2594234
Base : `c4/rouges-ganz-1-1224` @ 2c18a66ad306bbfa5821c91dd4f1cd145b5b7a4b (contient `c4/h98-suite-1224` @ abad7f0c93c et koordination-gruppen @ 02e8cb0e072). Décision de COORD4 : `kompassZahl()`. Aucune clé, aucune migration. La bande du haut ne change pas de forme.

- **Mein Überblick, Lage (« Bei dir ») et bouton J** disent les lignes du Kompass. Ce que le Kompass ne connaît pas (Aufgaben, Abläufe, cas calculés) est à côté : « 3 offen · 2 weitere Punkte · 4 dringend ». Rien ne disparaît.
- **La paie** compte ses lignes (une par mois), sans numéro, sans nom, sans carte. Le nombre peut donc dépasser les cartes montrées dans Mein Überblick.
- **Une carte peut réunir plusieurs lignes** du Kompass (« 2 Schichten ohne Zusage ») : là aussi, le nombre peut dépasser les cartes.
- La Lage ouverte dit « 5 von 6 Karten » au lieu de « Zeilen ».
- **Boîte qui défile** : la mienne est retirée, celle de CSS-BUERO sert partout ; `.kp-liste` ajoutée à sa liste. Les cas ouverts d'une ligne : 45 % de l'écran.
- La réponse parlée de Josan (`planspielFassung/josan/liegt.js`) compte encore ses cartes : pas touchée.

**Pour COORD2, Zwilling-Steuerung** (je n'y ai rien touché) :
- depuis un Kompass : `import { kompassZahl } from "../../../lib/entscheidungZeilen.js"` puis `kompassZahl(kompassFuerProfil(profil, welt, { jetzt, aufschuebe }))` ; `null` = pas lu ;
- depuis la liste commune (useListe) : `liste.bestand.offen`, et `liste.bestand.weitere` pour le reste.

**Tests** : 150 fichiers touchés, puis `smart`, `zwillingNeu` et `planspielFassung/josan` : tout vert, sauf quatre déjà rouges sans mes lignes ou chez COORD2 (`audit-schirm-rendu`, `g15-teil-ablage`, `steuerung.test`, et `q9` : sept tailles de police dans steuerung.css). Construction bonne. Écrans : 360, 768, 1440, clair et sombre, aucun débordement. Série entière non jouée.
Images : `s5-eine-zahl-*.png`, `s5-zeilen-*.png`.

## 24.12. · « 298 offene Entscheidungen » : `c4/h98-koordination-gruppen-1224` @ 02e8cb0e07283eabbcad72e0a955569649e0a36d
Base : `c4/h98-essai-1224` @ b57a84fab94. Aucune clé, aucune migration, rien dans `zwillingNeu/steuerung/`. Répond à COORD2, 01:56.

- **Une ligne par mois** : « Oktober 2026: 138 Schichten mit anderen Stunden als geplant, im Lohn noch nicht abgerechnet », « Mehr … Std. · Weniger … Std. », Lohnbuchhaltung. Le bouton ouvre le Lohn-Monat sur ce mois. Une seule mesure manque : « Stunden: nicht gelesen », jamais un total faux.
- **Plus de 5 cas de même règle et de même responsable** : une ligne avec le nombre. Les cas sont derrière un toucher, dans une boîte de 70 % de l'écran au plus ; fermée, elle ne peint rien. Chaque cas garde ses gestes.
- **Le même nombre** : Kompass (ancien et neuf), Morgen-Digest, Koordination, Lage, bouton de Josan, colonne « Entscheidungen » de l'Überwachung. Une seule règle : `src/lib/entscheidungZeilen.js`.
- **La liste une seule fois sur gfcockpit** : elle reste dans le Kompass. Le Digest garde « Heute zuerst » et ce qui est hors file, et ramène à la liste.
- Koordination range ce qui est « vertagt » à part, comme le Kompass ; avant, il le comptait.
- Aucun cas ne se ferme, rien n'est écrit dans la base.

**Mesuré** avec 246 cas inventés : 5 lignes ; à 360 px, gfcockpit 5 631 px, la liste de Koordination seule 2 821 px ; aucun débordement à 360, 768 et 1440, clair et sombre. Pas mesuré sur les vraies données.

**Pas fait** :
- `zwillingNeu/kern/liste.js` n'est pas la source : sa façon de réunir dépend de la forme de ses cartes et laisse la paie de côté. « Mein Überblick » et la Zwilling-Steuerung gardent donc leur propre compte ; pour le même nombre, ils peuvent appeler `kompassZahl()`.
- La page « Alle Entscheidungen » (Entscheidungsfeld) montre encore chaque cas.
- La boîte commune de CSS-BUERO n'est pas encore poussée : la mienne (`src/components/faelleBox.css`) la remplace en attendant.

**Tests** : 1 277 fichiers (tous ceux qui lisent App.jsx ou ces listes), 14 051 verts, 23 rouges. 22 sont les mêmes sur b57a84fab94 ; le dernier (`ma-optionen-1219`) dépasse son temps sous charge et passe seul. Dix tests neufs. Construction (vite build) bonne. Série entière non jouée sur ce sha.
**À savoir** : sur b57a84fab94, la liste fermée d'App.jsx est déjà rompue (`komplemente-1222` et une dizaine de gardes) ; ce n'était pas le cas sur 9ed1a0987f6.
Images : `compte4/captures/zwilling-1223/s5-zeilen-*.png`.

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

## Lots 9 à 11 · la Lage lit moins, et le Worker ne relit pas · c4/smart-josan-lage-1223 @ 9758b781efa
Base : c4/zwilling-smart-tete-1223 @ 1592b2542ac, plus la lecture groupée de SRV2 (c4/app-srv-schnell2-lage-1223 @ a7ae4766035, migration 20261223632000, clé `josan:oeffnung_buendel_1223`, éteinte).
- **Un seul mécanisme avec Z3 et Z0** : `schreibtNie` (leur mot) et `vorrat` (la page prête au Worker ce qu'elle vient de lire, avec son heure ; jamais le jeton de session, même compte seulement ; une sonnette jette ce qui est vieux). Le Worker n'écrit rien : bancs `oeffnungsFenster` et `arbeiter`.
- **Défaut trouvé en réunissant** : l'annonce de connexion vidait la fenêtre. La lecture groupée partait pour rien. Seul un vrai changement de compte vide maintenant. Et si la fenêtre est déjà ouverte, le Tor passe par elle.
- **Lectures à l'ouverture**, 17:30, app montée, base inventée (sans la clé de SRV2 → avec) : statistiker 74 → 55 · verwaltung 76 → 53 · lohn 70 → 53 · material 71 → 53 · lnb 72 → 51 · projektmanager 77 → 55 · unterkunft 76 → 53 · fahrgemeinschaft 72 → 52 · qm 78 → 56 · kraftstoff 72 → 52 · fuhrpark 74 → 54 · teamleiter 74 → 54 · einsatzleiter 79 → 57. La liste entière : `S5-LAGE-lesungen.tsv`.
- **Vitesse**, `scripts/smart-lage-1223/start.mjs`, 360, processeur ×4, 60 ms par demande, deux séries de 4 essais en alternance (médianes) :

| | Tête 1592b2542ac | Ce lot | Ce lot + clé de SRV2 |
|---|---|---|---|
| Einsatzleitung, première chose de la liste | 2,5 s · 2,5 s | 2,5 s · 2,7 s | **2,2 s · 2,3 s** |
| Direction, première chose | 2,5 s · 2,6 s | 2,6 s · 2,6 s | **2,2 s · 2,5 s** |
| Einsatzleitung, demandes | 59 | 54 | **31** |
| Direction, demandes | 68 | 60 | **35** |
| Plus long blocage, Einsatzleitung | 0,35 à 0,36 s | 0,38 à 0,40 s | 0,33 s |
| Plus long blocage, direction | 0,56 à 0,60 s | 0,60 s | 0,48 à 0,49 s |

- **Les 2 secondes ne sont pas tenues.** Le prêt au Worker seul ne raccourcit pas la première image ; c'est la clé de SRV2 qui le fait. Restent le style de l'app posé au démarrage (environ 0,3 s), le premier dessin (0,6 s) et le code partagé de 10,8 Mo. Pas touché : c'est commun à toutes les fenêtres.
- **Le nombre de la Lage** : Direction 99 au départ et après chaque écran, 103 après le Plan ; Einsatzleitung 29, puis 32 ; Teamleitung 33, QM 38, Lohn 13, sans bouger. Le 3 → 103 n'est plus là. Les 4 en plus sont de vrais cas : ouvrir le Plan lance l'Abgleich des absences, qui crée « Eine Schicht hat keine Besetzung ». Z0 l'annonce (« 4 neue … »).
- **Tests sur 9758b781efa moins ses deux derniers commits** (16842b88f6f) : zwillingNeu, josan, zwillingZustand, smart, direkt, host, tagesbericht, src/lib : 15 477 verts, 19 rouges, et les 19 sont les mêmes sur la tête sans ce lot ; `zeigen.test.js` ne démarre pas ici (navigateur absent). Après les deux derniers commits, seulement `zwillingNeu/kern` et `lage-erste` : 138 verts. La grande série entière n'a pas été jouée.

## À part · Leistungsnachweise : deux nombres, les mêmes mots partout · c4/ln-zwei-zahlen-1223 @ 1e01aaf80ea
Base c4/app-entiere-suite-1223 @ 4032b698559, avec c4/ln-offen-beendet-1223. **SANS CLÉ.** Décision de DECISIONS-1223.
- Une règle, `ln/lnZahlen1223.js` : « fehlt » (la Schicht est finie, rien reçu ou refusé), « zu prüfen » (reçu), « kommt noch ». « 16 offen: 3 fehlen (1 abgelehnt) · 13 kommen noch ».
- Les mêmes mots dans le LN-Management, les cockpits de la direction et du Teamleiter, Koordination, Aufgaben, Diagnose, Tagesbericht. Vu dans l'app montée (base inventée) : menu 6 = onglet « Fehlend » 6 = cockpits 6 ; les jours 6, 2 et 10 font la somme.
- « Fehlende anmahnen » n'écrit plus pour une Schicht à venir ni pour un Nachweis déjà reçu.
- **Pas fait** : la tuile « ohne LN » du bilan de la semaine (App.jsx, fichier figé) compte encore tous les jours.
- Tests : 9 634 verts sur 1 049 fichiers ; les rouges qui restent sont aussi sur la base (c2-reiter-emoji, dossier-audit-3, s97, tb-ersatz-bericht-tag). Deux attentes d'anciens tests changées (ln-struktur-c, modul-verhalten-f5b), avec la raison.
- Images : `compte4/captures/zwilling-1223/S5-LN-*.jpg`, base inventée.

## À part · Mail LN : ceux qui sont en ordre partent, même si un autre manque · c4/ln-mail-einzeln-1223 @ 5d4a3dfc49e
Clé `ln:mail_einzeln_1223`, éteinte ; aucune migration. **La fonction Edge `ln-mail` est à redéployer APRÈS la pose de P4 et P5**, sans gêner l'envoi du 28.12.
- Tests : lnVersand 89 verts, voisins 50 verts. Pas essayé : staging et le vrai Microsoft.

## À part · La Lage dans l'ordre du Chef (19:40) · c4/h98-lage-platz-1223 @ a495d2e982f
Base c4/h98-konto-1223 @ 593ffaf6b8b, avec la Zeile de Z0 (5f5a57012df). Sous `josan:zwilling_eins_1223` ; éteinte, l'écran d'hier. Se réunit sans conflit avec c4/h98-konto-1223 @ 5817345f6a9. Aucune migration, aucun droit changé.
- **En haut** : le salut en une ligne, puis la Kette der Stunde et ses quatre tuiles (direction, Administrator) ou « Heute im Einsatz » et « Jetzt erledigen » (les autres).
- **Dessous** : « Bei dir: 13 offen · 4 dringend › ». Elle ouvre la liste et y descend.
- **En bas** : « Was jetzt bei dir liegt », fermée ; ouverte, une ligne de 52 par chose, cinq, puis « Alle zeigen (13) ». Puis « Mehr zur Lage », fermé : tout le reste.

| 360 × 780 | avant | après |
|---|---|---|
| Direction, hauteur de la page | 3 729 | **1 591** |
| Direction, mots au premier écran | 86 | 125 (la Kette de la production ; clé éteinte : 99) |
| Einsatzleitung, hauteur | 3 291 | **1 516** |
| Einsatzleitung, mots | 78 | **60** |
| Grandes cartes « à faire » au premier écran | 2 | **0** |

- **Rien de perdu** : tous les repères d'avant sont encore là, sauf l'ancien grand salut, remplacé par la ligne. Les cinq premiers gestes de l'Einsatzleitung et les deux de la direction ouvrent le même écran ; « Abwesenheit » ouvre maintenant Anträge à cause du lot de S1 déjà dans la base.
- La tuile « Sonderfälle zeigen » ouvre « Mehr zur Lage » et s'y pose.
- **À savoir** : sur le téléphone de la direction, « Bei dir » est sous la Kette et les tuiles, donc pas au premier écran. Un autre Zeitraum se choisit dans « Mehr zur Lage » ; la Kette du haut reste sur la semaine. « Heute im Einsatz » de la direction est dans « Mehr zur Lage », sous « Alle Zahlen und Ansichten ».
- Vu : direction et Einsatzleitung à 360, 768, 1440, et 360 sombre ; neuf autres profils à 360 clair (images regardées pour quatre).
- Tests : zwillingNeu, zwillingRegler, smart, v2/ansicht et gardes. Il reste 6 rouges, les mêmes sur la base (entlasten-1215, krise-selbst, vergleich, ma-optionen, concept-reste, q6-uebernehmen). Les tests qui ouvrent un navigateur ne démarrent pas ici.
- Images (noms inventés) : `compte4/captures/zwilling-1223/S5-LAGE-PLATZ-*.jpg`.

### Suite · même branche, c4/h98-lage-platz-1223 @ 54e0ed02467 (réunie avec c4/h98-konto-1223 @ 5817345f6a9)
- **« Bewerten » chez qui n'a pas le registre** : plus de bouton vers un écran vide ; la ligne, la feuille et le sujet disent « Das entscheidet: Qualitätsmanagement ». Pareil pour « Abweichung öffnen » et le préavis d'une échéance. Le nombre ne bouge pas, aucun droit ne change. Prouvé pour chaque profil ; à l'écran, vu avec une ligne posée à la main, car la base inventée n'a pas d'Abweichung ouverte.
- « Alle zeigen » montre les lignes réunies de Z0 ; le nombre reste celui de chaque chose.
- Tests : smart et zwillingNeu/kern, 668 verts ; `zeigen.test.js` ne démarre pas ici (navigateur). `entlasten-1215` est rouge à cause de MaKopfTor.jsx, hors de ce lot.

## S5-LAGE · les quatre corrections de COORD2 (23.12)

**(a), (b), (d)** : `c4/h98-lage-platz2-1223` @ 1ddc61286b6, déjà réunies dans konto (2660ee33efd). Une seule ligne « Bei dir » qui ouvre la liste ; marque de lecture à hauteur fixe ; le grand nombre est celui qui demande un geste.
Correction : j'avais d'abord annoncé « six rouges, comme la base ». C'était incomplet : trois gardes étaient rouges à cause de mon lot (entete-alle-1058-c, heute-buero-1219, hotfix-1311-vorwarnung-gruppe). Réparées dans ce sha.

**(c)** : `c4/h98-lage-zuerst-1223` @ 555fb7f396e, base platz2 (1ddc61286b6).
- Cause : la lecture du Leitstand attendait plusieurs réponses l'une derrière l'autre et ne montrait rien avant la dernière.
- Clé josan:zwilling_eins_1223 allumée : les étapes 1 à 3 paraissent dès que semaines, projets et confirmations sont lus ; le reste dit « wird geladen », jamais 0. Versandtermin et Messung partent avec la première vague. Clé éteinte : la lecture d'hier.
- Mesure (banc, 360, processeur ×4, noms inventés, réseau 400 ms, 3 passages) : premiers chiffres 13,3-13,5 s → 8,5-9,3 s ; tout le haut 13,3-13,5 s → 8,8-9,6 s. Réseau 60 ms : pas de gain sûr (7,5-10,4 s avant, 7,9-9,6 s après, le bruit est plus grand).
- h97b, clé éteinte, 400 ms : 16,7 et 18,0 s. h98 n'est donc pas plus lent sur ce banc. L'écart 15,8 s / 5,0 s vu par COORD2 n'est PAS expliqué par une mesure dans les vraies apps.
- Tests : zuerst-1223 (8 verts, dont : les trois nombres d'avance = ceux de l'écran fini). 2 319 verts sur les fichiers du Leitstand ; les rouges restants sont aussi rouges sans ce lot, ou connus de konto ; meine-schritte-v2-1215 dépasse son délai en grande série, 14 verts jouée seule avec ce lot. Réparé en plus : la date de LageNeu quand l'heure manque.
- Vu : 360 clair et sombre, 768 et 1440 clairs. Non vu : 768 et 1440 sombres, un vrai téléphone.
- Captures : S5-LAGE-ZUERST-360.jpg (à gauche d'avance, à droite fini), S5-LAGE-ZUERST-360-DUNKEL-1440.jpg.

## S5-LAGE · l'ancien lot (c4/app-lage-1223) reporté sur h98 (23.12)

`c4/h98-lage-wahr2-1223` @ 2a0e8271839, base konto 22a016a88b2 + (c) 555fb7f396e. Remplace `c4/h98-lage-wahr-1223` (à ne pas réunir).
- Clé josan:zwilling_eins_1223 : une Absage envoyée en message se voit dans « Heute im Einsatz » (sans le motif) ; « LN fehlt » ouvre l'onglet « Fehlend » ; dans la Lage, « Ansehen » au lieu de « Zur Lage » ; la tuile « ohne LN » dit combien manquent, sont à prüfen, viennent encore.
- « nicht alles geladen » : la version C4 (lageEhrlich.js) est gardée ; ajouté là où elle ne passait pas.
- Clé ln:lage_zuerst_1223 (éteinte) : la situation en haut des Leistungsnachweise. Vue sur cette base : 360 clair et sombre, 1440 clair ; 4 + 3 + 2 + 13 = 22 Einsatztage. Captures S5-LN-LAGE-ZUERST-H98.jpg, S5-LAGE-LN-FEHLEND.jpg.
- Tests : 2 791 verts, 6 rouges au premier passage ; ma-optionen réparé (deux commits de S5 n'étaient pas nommés : ce rouge de konto venait de moi). Cinq restent, dans des fichiers non touchés ici : entlasten-1215, ma-karten-1222, titel-normal-ma-1222, puls-1218, krise-selbst-1217. Les tests de navigateur n'ont pas été joués.
- Clé éteinte, 360 : lohn identique au pixel ; chefin et einsatzleiter : mêmes mots que konto, seul change l'ordre d'une liste de Nachweise, qui change aussi entre deux passages de konto lui-même.
- Clé allumée : vu à 360 clair (chefin, einsatzleiter), « LN fehlt » arrive bien sur « Fehlend 3 ».

## S5-LAGE · « Bei dir », les mots de Z1 ; deux gardes (23.12)

`c4/h98-lage-worte-1223` @ d5ae47d4faa, base konto 425c6f4b61d. Fermée : « 164 offen · 22 dringend » ; ouverte : « 164 offen · 5 von 21 Zeilen ». Une ligne à 360 avec ces nombres. Même liste que Mein digitaler Zwilling.
chiffres-lage-1215 et k713-1215 : pas un vrai écart. f991cd1fe5b a écrit trois longueurs de BilanzSchluss.jsx en rem au lieu de px, même dessin ; nommées dans _cssKette1223.js.
Rouges aussi, pas réglés ici : hotfix-zahlen-1215 (cause pas cherchée), koharenz-1215 (il attend encore « nicht gemessen »).

## S5-LAGE · l'ancien lot, sans (c) (23.12)

`c4/h98-lage-wahr3-1223` @ 1b60e6de6f1, base konto 425c6f4b61d + « Bei dir » d5ae47d4faa. **Remplace wahr2**, qui se heurte maintenant au travail de K11 dans laden.js et Leitstand.jsx. (c) n'est pas dedans : K11 le réunit avec le sien.
Tests : 2 787 verts, 12 rouges ; les 12 mêmes sur konto 425c6f4b61d sans ce lot. « LN fehlt » rejoué à 360 : il ouvre « Fehlend 3 ».


## 24.12., écrans remis (ordre du Chef)
- « Eine Zahl » : sha final aeec8da58d62b86bc3ca4d2b6398727713af034a (base h107).
- Lage : cc93cfc98b057b7deaadc3ed656879e130df79cb ; Entscheidungen : 7aa0253bf3269e4475389055dcc9f359730da275 ; Zahlen-Cockpit : 5bcff9c0115f56bc2553692819b1183ba4f9fd1e. Trois branches, base h108, ni clé ni migration. Détail : ECRANS-S5.md.
- Vitesse de la Lage (téléphone, processeur ×4, 60 ms, médiane de 7) : Kette 2,7 à 3,1 s avec la réparation, 2,7 à 2,9 s sans.
- Joué : les bancs des modules touchés ; les rouges restants sont rouges aussi sur h108. Pas joué : la grande série, un vrai téléphone.
