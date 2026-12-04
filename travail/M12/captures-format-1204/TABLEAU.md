# Hotfix format Projekte / LN-Versand — M12, 04.12
Branche m12/projekt-format-1204 (base m3/train14-1204 @5a569445de). Présentation seule : aucun calcul, donnée, droit ou texte métier changé.
Captures : `vorher-*` = 5a569445de, `nachher-*` = branche ; 390/1280 × light/dark.
Banc Chromium : src/modules/projekte/__tests__/projekt-format-browser.test.js (12 cas).

| # | Défaut (M3) | Corrigé | Capture |
|---|---|---|---|
| A1 | LN-Modus : select « Standard » très large | champ ≤ 320 px (.pj-ln-feld), banc mesure | nachher-projekt-{1280,390}-{light,dark} |
| A2 | libellé collé en bas | libellé au-dessus du champ (label .lbl standard) | idem |
| A3 | case flottante à droite | case SUR la ligne de son libellé, libellé cliquable (banc : centre ±4 px, écart ≤ 16 px, clic sur libellé) | idem |
| B1 | chiffres clés serrés, mal alignés | 6 tuiles égales (3 cols < 1020 px, 2 cols < 560 px), même haut par rangée (banc) | nachher-projekt-1280-light vs vorher-projekt-1280-light |
| B2 | « Kein Budget gesetzt » hors grille | dans la tuile Budget (banc : inclus dans ses bornes) | nachher-projekt-* (scène ?budget=0 dans le banc) |
| B3 | puce « Marge nicht messbar » mal placée | sous la barre de budget, marge pj-abstand, style tb-hinweis | nachher-projekt-1280-* |
| C1 | « Funktion je Schicht » : select / nombre / « + Funktion » désalignés | grille minmax(0,1fr) auto, bouton sur la ligne de base des champs (banc ≥ 1024 px) | nachher-projekt-1280-* |
| C2 | hauteurs de champs inégales | une hauteur : var(--tap) 44 px (banc : égales) | idem ; 390 : bouton pleine largeur |
| D1 | contenu collé au bord gauche, titre/libellés coupés | LN-Versand devient sa propre carte .sec / .sec-b (était montée hors sec-b) ; banc : rien à < 12 px du bord | nachher-lnversand-*-1280-* |
| D2 | select de portée pleine largeur à côté du titre | « Geltungsbereich » champ libellé ≤ 340 px sous l'en-tête | nachher-lnversand-empfaenger-1280-light |
| D3 | onglets en pilule grise | onglets du système (.pa2-reiter / .pa2-reit-an) ; 390 : grille 2 colonnes | nachher-lnversand-*-{1280,390}-* |
| D4 | champ d'adresse énorme, « Hinzufügen » beige pâle | champ ≤ 720 px, bouton btn-prim sur la ligne de base ; pâle = état désactivé tant que l'adresse est invalide (title donne la raison) | nachher-lnversand-absender-1280-* |
| D5 | aide sans marge | <p class="tb-hinweis"> (miroir local du style) | nachher-lnversand-*-1280-* |
| D6 | carte déborde à droite | 0 débordement (banc 390 et 1280, 5 onglets) | nachher-lnversand-*-390-* |
| T | 5 onglets Absender, Empfänger, Standardnachricht, Zeitplan, Verlauf | même gabarit : lnv-feld, lnv-liste, lnv-akt, lnv-fuss ; ≤ 2 graisses par carte (400/600, banc) | nachher-lnversand-{absender,empfaenger,standardnachricht,zeitplan,verlauf}-* |

Notes :
- Crochet de banc `lnMailLadenErsetzen` (lnVersandDaten.js) : null en production, utilisé seulement par la scène navigateur (la garde ohneSitzungWache bloque REST sans JWT).
- ProjektLnModus.jsx était un fichier de M9 ; M3 me l'a confié pour ce hotfix.
- styles.js intact (21 440 lignes) ; CSS dans src/modules/projekte/projektDetailStil.js et dans LnVersandSchirm ; aucune ligne de ProjekteBereich décalée ; pas de !important ni de lookbehind.

## Relecture M3 (13:10Z) — commit 986c33caa8 ; captures `nachher2-*` (1280/390 × light/dark × avec/sans budget)
| # | Point M3 | Corrigé | Capture |
|---|---|---|---|
| R1 | emoji dans l'en-tête (📄 🗑 🗄 💼 📋 📆, 🔗 🗂) | icônes au trait de la maison (LinienIcon ré-exporté par projektDetailStil.js sous `PjLinie` : pas de double import avec la l.36 de M11) ; aussi 🧭 de « Machbarkeit prüfen » (secIkone). Banc : aucun pictogramme dans .sec-h / .uk-fakten | nachher2-1280-light, nachher2-390-dark |
| R2 | LN-Buchstabe en texte courant | libellé .lbl en capitales (label htmlFor), champ 44 px, bouton sur sa ligne de base, « Vorschlag » et motifs en tb-hinweis. Banc : uppercase, h ≥ 44, |Δbas| ≤ 2 | nachher2-1280-light (bas), nachher2-390-dark |
| R3 | barre « 0 % · Rest » et ligne de marge collées | --sp-3 entre tuiles, barre et ligne de marge. Banc : écart ≥ 8 px | nachher2-1280-light |
| R4 | placeholder « 22:00-06:00 » | voulu et antérieur (exemple de format, comme « ATWS: 1 » et « aus dem Angebot ») : texte métier, non touché | — |
Note : le banc AUD-D14-009 épinglait « 📆 {projekt.zeitraum.von ? berlinDatum… » ; regex ramenée au format seul (la garde TT.MM.JJJJ reste).
