# Hotfix Schrift (04.12) — captures avant / après

Montage réel, avec la feuille entière de la maison et la police Inter :
- `.app-bg > .shell > main.main > .content > .dispo-plan` ;
- la bannière « Unterkunft-Fälle » de PlanEdit et le Planungsassistent ;
- au pouce (390), le tiroir du Planungsassistent est ouvert.

Données inventées. `vorher-*` = prod train14 @5a569445de ; `nachher-*` = m9/hotfix-schrift-1204.

1. **Encadré beige « An diesem Tag lässt die Planungsregel … »** (PlanungsPanel.jsx:551, bloc « Frei geworden ») — corrigé, capture `nachher-1280-hell.png` et `nachher-390-dunkel.png`.
   - Avant : texte encre de 15 px sur un beige franc.
   - Après : une note du Planungsassistent, comme « Die Planungsregeln wurden hier nicht gelesen ». Taille --t-klein (celle de .pa2-chip), graisse 400, gris --tx-muted, fond adouci.
   - L'autre encadré du Planungsassistent (« Der Ersatz ließ sich nicht berechnen. ») est le témoin : il n'est pas changé.
2. **Puces de la bannière Unterkunft** — corrigé, capture `nachher-1280-hell.png` et `nachher-390-hell.png`.
   - Taille et graisse de .pa2-chip, sans majuscules.
   - « Antworten » et le 💬 prennent la couleur et la graisse de LEUR puce (lien souligné). Il n'y a plus de second brun gras dans la puce.
   - La puce « 3× ohne Sakra » de la bannière Planungsqualität est le témoin : elle n'est pas changée.
3. **Date** — corrigé, capture `nachher-1280-hell.png`.
   - « 2026-11-30 » devient « Mo., 30.11. », écrit comme le tagText du Planungsassistent (toLocaleDateString, jour court, jour.mois).
   - Dans la capture « avant », la date ISO de la ligne du Planungsassistent vient de la scène du banc : dans l'app, cette ligne écrit déjà « Mo., 30.11. ».
4. **Bande sombre du module LN** (« Zu prüfen / Fehlend 9 / Abrechnung 8 / Woche / Archiv », ZentraleBand, data-anker `zentrale.leistungsnachweise`) — corrigé, capture `nachher-ln-band-1280-dunkel.png` et `nachher-ln-band-390-hell.png` (avant : `vorher-ln-band-*`).
   - Avant : l'onglet ouvert est une pilule moutarde pleine. Le compteur n'a pas de style dans la bande : il prend la taille du titre (16 px) et se colle au texte (« Fehlend 9 »).
   - Après : l'onglet ouvert est marqué discrètement, avec un voile clair, un filet d'or et un trait d'or en bas. Le compteur devient un petit badge rond, dans sa propre colonne et centré. Il a la même taille partout (--t-mikro, chiffres tabulaires) et devient or quand l'onglet est ouvert.
   - La bande d'un autre module (« Personal ») est le témoin : sa pilule pleine n'est pas changée.
   - **Captures sur la carte des clés de PROD** (règle M3 13:17Z) : ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203 et ui:zentrale_kopf = an. Les zones LN vivent dans la bande, et les captures `ln-band-*` ne montrent que la bande : le bloc-titre ModulKopf n'existe pas en prod et n'apparaît nulle part.
   - Dans la bande (prod), le banc mesure que les titres des onglets inactifs ont un contraste AA ≥ 4,5:1 sur leur fond, en clair ET en sombre, et que les cinq onglets tiennent sur une ligne en 1280.
   - Le mode sans bande (inexistant en prod) est seulement mesuré dans une page à part, jamais photographié : une ligne en 1280, actif discret, inactifs AA.
   - **Onglets inactifs illisibles (capture M13)** : ce défaut n'est PAS sur la base 5a569445de, où les titres sont crème. Il vient de la branche m13/ln-format-1204, src/styles/lnModul.js, règle `….ln-mgmt…[data-anker="ln"] .ln-card .ln-card-t{…color:var(--tinte)}`. Les onglets ModulBereiche portent la classe `ln-card mod-bereich`, donc cette règle (spécificité très haute) leur donne l'encre sombre sur le fond nuit. Correction côté M13 : `.ln-card:not(.mod-bereich) .ln-card-t`. Hors prod (mode sans bande) ; mon banc ⑤ le mesure et rougira dans le train tant que ce n'est pas corrigé.
5. **Carte « Plan geändert — Dokumente warten auf Aktualisierung »** (PlanVeraltetLeiste.jsx, ordre de la propriétaire « déplace cet écran en bas de la page ») — corrigé, capture `nachher-plan-veraltet-1280-hell.png` et `nachher-plan-veraltet-390-dunkel.png` (avant : `vorher-plan-veraltet-*`).
   - Place : la carte est maintenant montée APRÈS le Baustellen-Postfach (App.jsx), en bas de la page. Elle n'est plus en tête.
   - Liste : avant, 10 lignes hautes sur deux étages, une pastille « Plan geändert » sur chaque ligne et 10 boutons blancs. Après, une ligne par pièce (nom · méta en --t-klein gris). La pastille disparaît, puisque le titre de la carte le dit déjà. Le bouton secondaire est de taille normale (fond transparent, texte --t-klein). Au pouce, la méta passe sous le nom, de la même façon sur toutes les lignes.
   - Repli : les 3 premières pièces sont visibles, puis un lien « Alle 10 anzeigen » (aria-expanded). Rien n'est caché sans le dire : le compte « 10 Dokumente » reste en tête.
   - « Surlignage beige partiel du titre » : aucune règle de la feuille ne pose de fond sur ce titre (fond vérifié transparent dans le banc, clair et sombre). Le beige de la capture est la SÉLECTION de texte du navigateur (`::selection`, or à 28 %) : quelqu'un avait sélectionné « Plan geändert — Doku… ». Ce n'est pas un défaut de CSS, donc rien à corriger.
