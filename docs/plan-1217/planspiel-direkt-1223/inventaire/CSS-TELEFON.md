# CSS-TELEFON : défauts vus à 360 et 390 (23.12.)

Branche `c4/app-css-telefon-1223` @ 6a72eb6c4d7. Preuve commune : `css-1223/telefon-360-avant-apres-lots-1-2.jpg`. « vu » = image regardée après correction.

| Écran | Défaut | Correction | État |
|---|---|---|---|
| Tous (bande des modules) | voile du bord posé 10 trop à l'intérieur : le mot réapparaît derrière | gemeinsam/zentraleBand.css, et arrêt au début d'un onglet | FAIT, vu |
| Mein Konto | carré bleu nuit sur la bande claire | même feuille | FAIT, vu |
| Toutes les cartes du bureau | boutons et pastilles collés au bord ou en escalier | telPremium/komponenten.css | FAIT, vu sur 14 écrans |
| Fenêtres | croix blanche sur crème ; libellés collés au bord | telPremium/komponenten.css | FAIT, vu (Passwort, Urlaub) |
| Bilanz, Tagesübersicht, Verlauf | libellé écrasé à côté du chiffre | telPremium/komponenten.css | FAIT, vu |
| Kosten, Wirtschaft, Monat | montant qui sort de sa case | verhalten/stil.js | FAIT, vu (Kosten) |
| Lage | nom de la Baustelle cassé en deux | refonte/assistenz.js | FAIT, vu |
| Steuerung (Fuhrpark, Überwachung…) | phrase cassée en colonnes, quatre boutons empilés | GfAbteilungLeiste.jsx, refonte/koordination.js | FAIT, vu |
| Überwachung | ‹ Zeitraum › sur deux lignes | refonte/koordination.js | FAIT, vu |
| Auto-Mitarbeiter, Datencenter, Aufgaben | en-têtes et icônes décalés | refonte/fuhrpark.js, dispo.js, koordination.js | FAIT, vu |
| Schichten der Baustelle | étiquettes plus hautes que leur case | wochenplan.js | FAIT, vu |
| Stammdaten, Planung nach Vertrag | dépasse la carte | planungNachVertragStil.js | FAIT, pas revu |
| MA Team | en-tête sur cinq lignes | EntlastenFalte.jsx | FAIT, vu |
| MA Plan | « Treffpunkt M… » | maPlanFein.js | FAIT, vu |
| MA Heute | « Mus… » cinq fois : un point doré | telPremium/t2-mitarbeiter.css | FAIT, pas revu |
| MA Stunden | Soll qui barre les chiffres ; date et gabarit superposés dans « Tag nachmelden » | stunden-zeile.css, ma-b3.css | FAIT, vu |
| MA Tank, Anträge, Profil | cartes qui se touchent, compteur illisible, icône décalée | ma-b3.css, t2-mitarbeiter.css, maPremium.js, profilStil.js | FAIT, vu sauf le compteur |
| Chat | heure et compteur non lus en vert trop pâle | teamPremium.css | FAIT, mesuré |
| En-tête | « KW 52 · 21.12-27.1… » et « Leistungsnachweis|e » coupés à 360 | feuille commune, demandé à CSS-SOCLE | MANQUE |
| Wochen-Übersicht | « Archiv » sort de l'écran à 360 | zentraleV2.js, demandé à CSS-SOCLE | MANQUE |
| Benachrichtigungen | la croix seule sur sa ligne | styles.js, à demander à CSS-SOCLE | MANQUE |
| Tableaux | gris trop pâle sur ligne beige | attend l'avis du Chef | MANQUE |
| Datencenter, Stammdaten | page très longue (292 000 et 63 000 de haut avec les données inventées) | à voir avec le domaine | MANQUE |
| Wochenplan | quatre rangées de boutons par Baustelle avant le premier nom | à voir avec A1 | MANQUE |
| « trois gros boutons collés en bas » | l'écran exact n'est pas nommé ; supposé : « Wirkung dieser Änderung » | telPremium/t3-zentrale.css | FAIT, vu ; le Chef doit confirmer que c'est bien cet écran |

**Ce soir provisoire : 25 lignes, 19 corrigées (dont 1 à confirmer), 6 restantes.** Pas encore regardé : les fenêtres au-delà des 6 premières par écran, tous les écrans chez tous les profils.
