# PROJEKT-FORMAT-1204 · tour 2 (réponse au « PAS POSABLE » de M3) — M11, 04.12

**SHA FINAL : 99e044ecfd** (tour 2b, ci-dessous). Avant le tour 2b : 428ae9eeea. C'est f855c957b7 fusionné avec m3/hotfix-pjband-1204 @ecb654f141 (le correctif de la barre Ressort, prod). La fusion s'est faite sans conflit : la ligne 431 de ProjekteBereich est celle de M3, telle quelle, le fichier fait toujours 1197 lignes et LvLosePanel est toujours ligne 786.

Les captures `nachher/` ont été **refaites sur 428ae9eeea** : 54 images, 0 débordement, 0 erreur. Elles couvrent la liste, le registre, les Nachträge avec le bloc de décision, Los 011, LV & Lose et les autres vues du modèle, en 390/1280, clair et sombre. J'ai relu la liste, Los 011 et LV.

Bancs liés après fusion (dossier projekte + entete-modell-1123 de M3 + design.schrift-einheitlich + ext08) : **960/960 en UTC, 960/960 en Europe/Berlin**.

Branche `m11/projekt-format-1204`, tête **f855c957b7**. La base est m3/train14-1204 @5a569445de. Trois commits depuis 9e1c2988e6/f22a460bcf :

- **bb0816939a** : liste et emoji ;
- **bc307cb069** : registre et décision ;
- **f855c957b7** : vue Los.

Ce tour ne touche que la présentation : aucun calcul, aucune donnée, aucun droit ne change. MAX_ASSETS n'est pas relevé et il n'y a pas de lookbehind.

Captures : `vorher/` = 5a569445de, `nachher/` = f855c957b7, toutes en 390 et 1280, clair et sombre. Les scènes sont inventées (aucune donnée réelle) et le réseau est coupé.

- `*-liste-*` : la section Projekte & Nachträge ;
- `*-nachtraege-*` : la section Nachträge d'un projet ouvert ;
- `*-nm-*` : les 7 vues du modèle.

J'ai regardé chaque image citée ci-dessous.

## Barre de menu / bande translucide (priorité)

Diagnostic CLOS par M3 : la cause était l'onWahl périmé de la bande (ProjekteBereich l.431), corrigé par ecb654f141, désormais fusionné. Ma sonde ne testait que le recouvrement, pas l'effet du clic sur la bande : elle ne pouvait pas le voir. Ce que j'avais mesuré (bus da6e5f7579) : J'ai vérifié avec `elementFromPoint` au centre de chaque entrée, à 1536 et 1920, dans la liste et dans un projet, avant et après défilement :

- **0 entrée recouverte**, sur la branche comme sur la base ;
- les clics réels naviguent ;
- **aucune tâche longue** au défilement.

La bande translucide vient de `.app-bg::after` (styles.js l.20917), la vignette « écran incurvé » de la maison. Elle est fixed, avec `pointer-events:none` et z-index 40, et elle ne s'applique qu'au-dessus de 1021 px. Les captures d'élément la composent : on la voit en bande horizontale sur les grandes images à 1280. Ce n'est pas un calque de Projekte.

## Défaut → corrigé → capture

| # | Défaut (M3) | Corrigé | Capture |
|---|---|---|---|
| c | Liste : cartes hautes, 4 cases sous le titre, emoji 📁📋⚖✎⏳ | Une ligne par projet : titre + méta (Kunde · Projekt-Nr. · Schichten, korrigiert / Plan lädt en texte) ; jetons Nachträge à côté du titre ; budget en barre fine (montant · von Budget · %) ou jeton « Budget fehlt » ; Soll · Ist · Abweichung tabulaires à droite ; chevron | nachher/nach-liste-1280-hell vs vorher/vor-liste-1280-hell |
| c | Cadre défilant dans la page, aide permanente | Borne `--h-lange-liste` levée pour cette section (.kf-liste et .sec-b) ; aide repliée « So funktioniert's » (details) | idem ; banc ⑤ `rollend=[]`, `hilfeZu` |
| c | Pas de tri ni de filtre | Barre « Sortieren » (Standard, Name, Budgetverbrauch, Abweichung, Offene Nachträge) + « Kunde » (JosanWahl, 44 px) ; tri sur les chiffres déjà calculés ; Standard = ordre d'hier | nach-liste-390-dunkel |
| 1 | ➕📋 dans les jetons, emoji des boutons | Icônes au trait de la maison (LinienIcon + `plus`, `chevron`, `info`) : Neues Projekt, Archiv, Vorschläge, zuordnen, PDF, Postfach, Erfassen, Bearbeiten, Begründung ; emoji décoratifs supprimés. **Hors périmètre, laissé tel quel** : en-tête/KPI du détail (M12), Machbarkeit, LN-Modus | nach-liste-*, nach-nachtraege-* |
| 2 | Übersicht : en-têtes sur 3 lignes, en MAJUSCULES | En-têtes courts sur une ligne, en casse normale (Offen · Genehmigt · Abgelehnt · Offen netto · Genehmigt netto · NT · Pos.) ; libellé entier en infobulle et en data-lbl | nach-nachtraege-1280-hell (haut) |
| 3 | Einzelne Positionen en cartes à 1280 | Tableau compact de 9 colonnes + bouton ⌄ ; Preis, Daten, brutto et Bemerkung se déplient sous la ligne ; cartes seulement à ≤ 620 px ; 0 défilement horizontal (1280, 1024, 390) | nach-nachtraege-1280-* |
| 4 | Décision : montant flottant, Grund énorme, boutons flèche empilés | En-tête en grille (Nr · Status · Betreff · montant à droite) ; Grund compact (≤ 560 px) ; une action principale (btn-dark) + secondaires sur une ligne, avec icônes au lieu de « → » ; à 390 : principale + « … » (secondaires et Bearbeiten derrière) | nach-nachtraege-1280-hell (bas), nach-nachtraege-390-* |
| 4 | Menge genehmigt coupée à 390 | Cartes étiquetées à 390 (Position, Kurztext, beantragt, champ genehmigt 44 px) | nach-nachtraege-390-hell |
| 6 | Nachträge à 390 > 5 600 px | Übersicht = une ligne par Los (nom ; n offen · n gen. · n abgel. ; genehmigt €) ; Einzelne Positionen replié derrière un bouton ; **5 446 → 2 392 px** | nach-nachtraege-390-* vs vor-nachtraege-390-* |
| a | Vue Los : ■ + MAJUSCULES | Titre en casse normale, précédé du point de couleur du Los | nach-nm-cockpit-1280-*, nach-nm-los-los_011-* |
| a | Montants d'axe gros (« 138.000,00 € ») | Axe en « 138 T€ » ; valeur exacte dans la Tabelle ; marge gauche 92 → 64 | idem |
| a | Handlungsbedarf : états OK énormes | Lignes OK en ton discret (poids 400, gris, liseré 2 px) | idem |
| a | « ▸ Tabelle » minuscule | Bouton de 44 px avec chevron | idem |
| a | « Statusfarben… » hors carte | Dans un cadre `.hint` | nach-nm-cockpit-1280-* (bas) |
| a | Gros bouton d'import, case Modell géante | Import à taille normale (CSS) ; case de 18 px dans un libellé de 44 px | nach-nm-lv-*, nach-nm-parameter-* |

## Bancs

Chromium `projekt-format-1204-browser.test.js` : **26/26**. Les nouveaux cas ⑤⑥ couvrent :

- la liste : une ligne, pas de cadre borné, aide repliée, outils 44 px, 0 emoji ;
- la décision : une ligne d'actions à 1280, « … » 44 px à 390, montant dans l'en-tête ;
- le registre : tableau dépliable à 1280, replié et < 3 000 px à 390.

Autres bancs :

- dossier projekte + design.schrift-einheitlich + ext08 : **953/953 en UTC et en Europe/Berlin** ;
- nachtrag-modell-format-1204-browser : 28/28.

Bancs mis à jour, chacun avec une note dans le fichier :

- emoji → icône : bauD, w1577, mod-projekte, t51-w3-los-pflicht, ba04-f11 ;
- format de la liste : agenten-format ;
- filtre Kunde : audit-archivieren ;
- registre : t51-w3-register ;
- Katalog (oublié au tour 1) : ext08 ;
- vue Los : t51-f6.

Empreintes md5 :

- les 4 empreintes `register` sont regelées ;
- les 4 empreintes Tracker **allumé** `cockpit`/`antrag` sont regelées ;
- Tracker éteint et clé du modèle éteinte : inchangés à l'octet.

## Reste

- Les 3 lignes d'information sous la vue Los (Nachträge / Bezahlt / Budget DB) sont encore hors cadre. Elles viennent d'un autre bloc du panneau ; c'est la prochaine passe avec LV & Lose.
- À 390, le Cockpit fait encore ≈ 6 300 px (4 blocs Los dépliés). Je propose de replier chaque Los au téléphone ; j'attends ton accord.


## Tour 2b — retours de M3 (13:14Z) sur la vue Nachträge du modèle et sur Los 011

Commits f771c74510 et 99e044ecfd, sur 428ae9eeea qui contient déjà ecb654f141. Toutes les captures `nachher/` ont été **refaites sur 99e044ecfd** : 54 images, 0 débordement, 0 erreur.

| # | Défaut (M3) | Corrigé | Capture |
|---|---|---|---|
| 1 | 1280 : la colonne « Menge genehmigt » du registre NT est coupée, la synthèse coupée après « brutto » | En-têtes courts (libellé entier en infobulle) ; Preis, beantragt am, brutto et Bemerkung passent dans le dépliant ⌄ de la ligne. Défilement mesuré dans Chromium : **0 px** pour les deux tableaux (banc) | nach-nm-nachtraege-1280-* |
| 2 | 390 : les deux tableaux sont coupés | Synthèse : une ligne par Los (comptes + genehmigt €). Registre : une carte par NT (NT-Nr + statut en tête, Los · Position, Kurztext, montant à droite, ⌄). **0 px** de défilement | nach-nm-nachtraege-390-* |
| 3 | Bloc de décision : « Menge genehmigt » orphelin, Grund pleine largeur, flèches-texte, boutons empilés | Une carte par NT à décider. En-tête : NT-Nr, statut, Betreff, montant à droite. Ligne de champs : Menge genehmigt (table compacte, champ 44 px) **à côté de** Grund (≤ 480 px, mention « Pflicht bei Ablehnung und Storno » en petit). Actions : principale btn-dark (genehmigt / beantragen), secondaire « abgelehnt » discrète, le reste (storno + gestes d'aujourd'hui) derrière « … ». Icônes, plus de « → » ; sur une seule ligne aussi à 390 (banc) | nach-nm-nachtraege-* |
| 4 | Liste NT-011-001… en doublon sous le bloc | Supprimée. Les gestes d'aujourd'hui (« … », modellExtras) d'un NT sans décision en cours vivent dans le ⌄ de sa ligne du registre (une fois par NT) | idem |
| 5 | Aide « Status Genehmigt + Menge… » permanente | Repliée dans « So funktioniert's » | idem |
| 6 | Monate ab Start 1,3142 | 1 décimale, à l'affichage seulement (1,3) | nach-nm-los-los_011-1280-* |
| 7 | Rechnung brutto trop étroit | Champ de 100 px, chiffres alignés à droite. Ombres de bord sur les tableaux du modèle qui restent plus larges que leur cadre (le tableur de 22 colonnes, l'Erfassung au téléphone) : le défilement se voit | idem |
| 8 | « Leistungsnachweis erfassen » en lien perdu | Bouton standard (44 px, cadre) | idem |
| 9 | 14 tuiles | 6 tuiles clés (Budget, Bezahlt, Rest, % Rest + statut, RE offen, NT-Vorschlag) ; le reste en une ligne de méta discrète | idem |
| + | Cockpit au téléphone ≈ 6 300 px (accord M3) | Chaque Los est replié, avec un bouton « Los anzeigen · % Rest · Alarme » : **6 276 → 3 136 px** | nach-nm-cockpit-390-* |

Bancs :

- dossier projekte + entete-modell-1123 + design.schrift-einheitlich + ext08 : **966/966 en UTC, 966/966 en Europe/Berlin** ;
- Chromium du modèle : 34/34 (+6 cas : tableaux entiers, cartes, décision, pas de doublon, aide repliée, Los 6 tuiles / Monate) ;
- Chromium projekt-format : 26/26.

Empreintes md5 regelées avec note : Tracker **allumé** seulement (los_010/013, cockpit, antrag). Tracker éteint et clé du modèle éteinte : inchangés à l'octet.

Banc t51-f6 « lecture seule » : seul le bouton de repli (`trk-los-zeigen`, qui n'écrit rien) est admis, avec une note.
