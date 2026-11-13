# RENDU M2.nav37 — VISUEL DU GEL 38 (13.11, 22:21Z)
Tête : 75be2f82b7 (= 4d2b6100ca + banc sicht-38-gel) ; sicht-38-ui sur b33a6a75e8 (sans 4d2b). Toutes les passes : tentatives sortantes : 0.
Planches : travail/M2.nav37/visuel-38/ (*.png = 390 clair | 390 sombre | 1440 clair | 1440 sombre).

## Bancs
1. sicht-38-gel @75be : 26/28. Rouges : a2droits03-stamm-master à 390 (clair + sombre) : 20 textes collés.
2. sicht-38-ui @b33a : 12/44. Partie ui:zentrale_kopf : 0/24. La plupart des rouges existent déjà sous AUS (textes collés Controlling/Personal, focus « Schwellen speichern »). Neuf sous EIN : kopf-ln n'a pas l'élément de la clé (zeichen 0) ; kopf-lohn ne s'ouvre ni sous AUS ni sous EIN (banc).
3. glocke-cibles @75be : 8/8.
4. notiz-rendu EIN @75be : 9/11. Rouges : notiz-ma-anfrage et notiz-fuhrpark ont 1 erreur console NEUVE sous EIN (403 Forbidden). L'écran lit encore notiz en REST direct.
5. vorwarnung-rendu (josan.vorwarnen, copie non commise de 5c021c21c5) @75be : 25/25.
En plus, mes captures : cloche ouverte (chefin) et Wochenplan AUS/EIN (chefin, master), 4 vues chacune.

## Une ligne par écran
| écran | rôle | AUS/EIN | 4 captures | défauts vus |
|---|---|---|---|---|
| uk-06/07 Unterkunft | chefin, verwaltung | sans clé | oui | 1 : à 390, l'onglet actif « Entscheidung & Bedarf » est caché à gauche (on lit « ng ») ; le badge « 1 » est coupé à droite |
| A2-droits-03 Stammdaten | master | sans clé | oui | 2 : toast « Dieser Bereich konnte nicht geladen werden (HTTP 404) » à toutes les largeurs ; à 390 il couvre « Baustelle → Büro umstellen ». 20 textes collés à 390 (Funktionen « Nachweis (fest) », Doppelfunktionen SA/BAE…) |
| A2-ma-07 MA › Material | mitarbeiter | sans clé | oui | 1 : à 390, le badge « STAGING · TEST » couvre « Tank / Material » dans la barre du bas (staging seulement ; idem sur Tank) |
| A2-sql Plan | chefin | AUS + EIN | oui | 0. Le banc ouvre le Baustellen-Postfach, pas le Wochenplan. Mes captures du Wochenplan : AUS = EIN au pixel près à 390 et en 1440 sombre (la semaine courante n'est pas archivée) |
| ArbZG GF Plan | chefin, master | AUS + EIN | oui | 0 (même remarque ; 1440 clair : le toast « Aus dem Wochenplan abgeleitet… » couvre « Entwurf zeigen », comme sous AUS) |
| Cloche (glocke) | chefin | sans clé | oui (mes captures) | 0 |
| A3-01 notiz | mitarbeiter, fuhrpark, kraftstoff | AUS + EIN, 390 | 390 seulement (banc) | 1 : 403 neuf en console sous EIN (MA Anfrage, Fuhrpark). Rien de visible. Les captures « fuhrpark » et « kraftstoff » du banc montrent Lage, pas l'écran |
| josan.vorwarnen | chefin, MA | AUS/EIN/ohne, 390 | 390 seulement (banc) | 1 : panneaux « Entwurf — so nicht möglich » et « Zwilling » sans style (texte collé au bord gauche, liste brute) |
| ui:zentrale_kopf | chefin | AUS + EIN | oui | 1 GROS : à 1440, sous EIN, le bandeau « RESSORT » se lit à peine : Controlling (clair : blanc sur gris clair ; sombre : gris sur nuit), Personal (clair : blanc sur gris clair). Dokumentation est bon. À 390 : pas de bandeau |

**défauts vus : 8** (Unterkunft onglet, Stammdaten 404, Stammdaten collés, badge STAGING, notiz 403, vorwarnen sans style, bandeau zentrale_kopf, toast Wochenplan 1440).
Défauts de banc (pas l'app) : Plan → Postfach ; captures notiz fuhrpark/kraftstoff = Lage ; kopf-lohn ne s'ouvre pas.

## Planungsassistent (M4 …cucx) : AVANT sur la prod 46b5f01613
Même réglage que 95a8 (einsatzleiter, 390 clair/sombre + 1000). Le vide d'environ 200 px sous « Zu tun » existe AUSSI sur 46b5 : défaut ancien. La bulle J sur « 12 h » n'apparaît pas dans cette vue, ni sur 79da ni sur 46b5. Elle venait de la vue Einstellungen : non rejouée.
Planches : visuel-38/pa46b5/ et pa-avant.png.
