# HOTFIX 4 · « Digitaler Zwilling » ultra premium (13.12.2026)

Branche `z1/hotfix-digzw-1213`, partie de `z1/zwilling-fusion-1213`. Clé neuve **`zwilling:digzw_premium_1213`**, éteinte
par défaut. Fiche : `docs/schalter/zwilling-digzw-premium-1213.md`. Clé éteinte : l'écran d'aujourd'hui, à l'identique.
`App.jsx` : aucune ligne touchée. Paie : rien touché. Aucune migration. Aucune clé allumée.

## 1. Inventaire

- **Qui voit le module** : la vue `tagesberichte_team` (« Digitaler Zwilling ») n'est montée que pour la Leitung
  (`sonder.vollzugriff`) : **Administrator** et **Geschäftsführung**. Les 13 autres profils de `roles.js` n'y ont pas
  accès ; rien ne change pour eux.
- **Onglets** (ordre de la bande, clés de prod) : Übersicht · Kalender · Berichte · Offene Berichte · Abläufe (avec le
  Netz-Cockpit, Leitstand, Steuerung, « Das Netz lernt », « Was wäre, wenn ») · Aufträge · Vertretung (+ Übergabe-Notizen)
  · Ziele (+ Zielgespräche) · Lernen · Einstellungen (Stamm, Signale, Hinweis-Angaben).
- **États** : chargement, vide, échec de lecture, démo (Abläufe), Administrator « Nur lesen » (Übersicht, Berichte).
- **Scène** : `src/modules/tagesbericht/__tests__/browser/hotfix-digzw-1213.html` — démo de la maison au 10.12.2026
  (4 personnes, 3 Funktionen) ; `?ablauf=1` : données du banc jumeau (50 Vorlagen, Netz, 5 décisions, 1 problème).
  Captures AVANT et APRÈS : 10 onglets × 390/1440 × clair/sombre (80 captures), relues une à une.

## 2. Ce qui était faible (AVANT, relu sans complaisance)

- Aucun écran ne disait d'abord **le fait** : il fallait lire une page de 3 769 px (Übersicht) pour savoir si tout allait bien.
- Pas d'action principale évidente (Übersicht, Kalender, Berichte, Offene Berichte, Vertretung, Einstellungen).
- Tuiles creuses : « Ungedeckte Funktionen 0 / 0 », « Fristen der Woche : keine » toujours dépliées.
- **Einstellungen : 5 520 px**, dont ~40 lignes « Vorschlag … — Funktion wählen — » (Signale) : liste interminable.
- Abläufe : la bannière « Das Netz arbeitet automatisch » au-dessus d'« 1 Problem » (contradiction).
- Offene Berichte : titre en double ; Vertretung : chiffres en double.
- Abläufe en démo : un bandeau rouge d'erreur au lieu d'un état élégant.

## 3. Ce qui est fait (APRÈS, clé allumée)

Langage commun : le **kit de D1** (`z1/d1-premium-zwilling-1213` fusionnée, `zwillingRegler/premium/Teile.jsx`, feuille `zp-`).
Mes pièces `Zw*` (`premium/Lage.jsx`, `ton.js`) sont bâties dessus (Zp, ZpKarte, ZpKopf, ZpZahlen/ZpZahl, ZpStatus,
ZpAktion) : un seul langage pour Digitaler Zwilling, Mein digitaler Zwilling et Regler. Conflit de fusion résolu dans
`premium/schalter.js` (les deux clés, D1 et HF4, côte à côte).

**Moniteur du bureau 2560 × 1080 (WORTLAUT 489)** — `src/modules/tagesbericht/digzwStil.js`, sous la clé seulement,
sélecteurs d'attribut (aucune classe neuve), jetons existants, sans `ui:responsive_gesamt` ni le bloc WORTLAUT 489 :
- la borne de 1 200 px du module tombe (toute la largeur, modules imbriqués compris : Offene Berichte, Stamm, Lernen) ;
- ≥ 1 800 px : la Lage devient une colonne latérale **collante** — le fait, les chiffres et l'action restent à l'écran ;
  le contenu prend le reste ;
- ≥ 2 200 px : Übersicht en trois colonnes (Lage · Heute · Offene Punkte, puis le Team-Cockpit sur deux colonnes) ;
  Einstellungen en trois colonnes (Lage · Stamm · Signale dépliés d'office) ;
- à 2560 × 1080 : Kalender, Berichte, Offene Berichte, Aufträge et Einstellungen (sans les Signale) tiennent sans
  défilement ; Lernen 1 108 px ; pour Übersicht, Vertretung, Ziele et Abläufe, l'essentiel (Lage, Heute, Offene Punkte,
  Team-Cockpit / plan / décisions) est dans les 1 080 premiers pixels.
- **Lage** en tête de chaque onglet : sur-titre (onglet · période), UN titre qui dit le fait, statut par **forme** et
  couleur (● in Ordnung · ▲ Achtung · ■ Handeln · ○ nicht gemessen), 4 chiffres clés au plus (2 × 2 au téléphone),
  UNE action principale.
- **« nicht gemessen » jamais 0** : une valeur non lue s'affiche « — · nicht gemessen ».
- **Repli** « n Prüfungen ohne Befund · anzeigen » (Übersicht) ; « Signale aus dem Cockpit zuordnen · anzeigen »
  (Einstellungen ; ouvert d'office quand on vient de « Signale im Stamm bearbeiten »).
- Échec de lecture : Lage « Konnte nicht geladen werden » (■, aucun texte technique) ; démo : ○ « nicht gemessen ».
- Les chiffres sont ceux de l'écran (même cache de requêtes ou `onLage` de l'onglet : même liste, même période).

| Écran | AVANT | APRÈS | Action principale (exécutée au banc) | Captures |
|---|---|---|---|---|
| Übersicht | 3 769 px, pas de fait en tête, tuiles 0/0 dépliées | « 4 von 4 Berichten … », ▲ 6 Tage offen, 4 chiffres ; tuiles sans Befund repliées | « Nächsten Bericht lesen · Anna Arndt » → ouvre ce Bericht | `hotfix-digzw-1213/cockpit-*` |
| Kalender | grille seule | « 81 % der Soll-Tage erfasst », ▲ 6 Lücken | « Offene Berichte ansehen » → onglet Offene Berichte | `kalender-*` |
| Berichte | « Wessen Bericht lesen? » vide | « n Berichte warten auf dich » | « Lesen · <Name> » → ouvre le Bericht | `lesen-*` |
| Offene Berichte | titre en double | « 2 Personen sind nicht auf dem Laufenden », 3 Tage | « David Dietz erinnern » → focus sur « Erinnern », Entrée → aperçu « Über Team senden » | `stand-*` |
| Abläufe | bannière « arbeitet automatisch » + 1 Problem | « 5 Entscheidungen warten auf dich », ■ 1 Problem, bannière en double retirée | « Zu den Entscheidungen » → focus « Ja, machen » | `ablauf-*` |
| Aufträge | formulaire sans fait | « Noch kein Auftrag an eine Funktion » ○ | « Neuen Auftrag schreiben » → focus + saisie dans « Titel » | `auftraege-*` |
| Vertretung | 3 tuiles en double | « Jede Funktion ist gedeckt » ●, chiffres une fois | « Vertretung eintragen » → focus sur le formulaire | `vertretung-*` |
| Ziele | pas de synthèse | « Jede Funktion hat ein Ziel » ● (sinon « n Funktionen haben noch kein Ziel ») | « Funktionsziel anlegen » seulement s'il manque un Ziel | `ziele-*` |
| Lernen | 12 cartes sans synthèse | « 12 Vorschläge warten auf deine Entscheidung », 6 / 3 / 3 par Funktion | « Ersten Vorschlag prüfen » → focus « Als Aufgabe übernehmen » | `vorschlaege-*` |
| Einstellungen | **5 520 px**, ~40 lignes Signale | **1 159 px** : « 3 Funktionen, alle besetzt », Signale repliés | « Neue Funktion anlegen » → focus dans « Neue Funktion » | `stamm-*` |

Captures (dans `docs/z1-rapports/hotfix-digzw-1213/`, réduites) : `<écran>-avant-1440-hell.jpg`, et après :
`<écran>-nachher-2560x1080-hell.jpg`, `-1920x1080-dunkel.jpg`, `-1440-hell.jpg`, `-390-dunkel.jpg`. Jeu complet relu :
10 onglets × 2560/1920/1440/390 × clair/sombre = 80 captures, aucun débordement (régénérable par la scène).

## 4. Rouges trouvés et corrigés en route

- Boucle de rendu (« Maximum update depth ») dans Lernen sous la clé : `LernVorschlaege` recrée sa liste à chaque rendu
  (`weitereNamen = []`) → `onLage` compare le contenu. Trouvée par la capture, corrigée avant tout commit de l'écran.
- `audit-schirm-rendu` : `DigZwLage.jsx` sans export par défaut → `UebersichtLage` par défaut (peint « nicht gemessen »).

## 5. Suite de Z1 (13.12, après 77a2c104a6) et ce qui reste rouge

- Base fusionnée : `z1/zwilling-fusion-1213` @ `b38bee7dac` (conflit `premium/schalter.js` : version de la base).
- **Abläufe** : le contenu expert du Netz (« Das Netz lernt », « Was wäre, wenn? », Entlastung, Einstellung testen,
  Verteilung, Kette-Fusion, Signal-Kanal …) est replié sous la Lage, derrière UN bouton
  « Das Netz lernt, Was wäre, wenn? und weitere Werkzeuge · anzeigen » (`NetzCockpit.jsx`, prop `expertenFalte` posée par
  `AblaufVerwaltung` sous la clé seulement). AUS : aucun emplacement ajouté (le bouton prend la place de la carte « Das Netz
  lernt » ; les 10 autres lignes reçoivent `!expertenZu &&`, toujours vrai hors clé). 2560 × 1080 : 3 656 → 2 030 px.
- **design.schrift-einheitlich** : `projekte/*`, `StundenKette`, `ZwillingModulBand` et `verhalten/stil.js` sont déjà
  corrigés dans la base fusionnée (rien à faire de mon côté). Restent `VerteilungRegler` et `leitstand/*`, que Z1 confie à D1 :
  non touchés.
- **Rouges « à l'octet » préexistants**, déjà rouges sur la base `b38bee7dac` : 20 cas dans 6 fichiers, vérifiés dans une
  copie de travail de la base. `netz-vorschlag-eindeutig-1208`, `zwilling-rejeu-global-1204-aus`,
  `zwilling-rejeu-reglage-1203-aus`, `zwilling-verantwortung-1204-aus`, `zwilling-verteilung-1204-aus`,
  `lib/zwilling/zwilling-kette-fusion-1204-aus` : empreintes md5 figées sur des bases anciennes (de68a37eea, 3ae450df14,
  4138fecc75, ecb654f141, b65216a37e). Leur cause n'est pas dans HF4 ; pas re-rendus à l'aveugle — à attribuer.

## 6. Bancs (code final 52523a6e8e)

- 104 fichiers (`hotfix-digzw-1213` + 92 bancs citant les fichiers touchés, dont NetzCockpit/AblaufVerwaltung, + design +
  audit) : **UTC** 2 254 verts, 21 rouges (les 20 préexistants ci-dessus + `schrift-einheitlich` : VerteilungRegler,
  leitstand/*, chez D1) ; **Europe/Berlin** : identique.
- `hotfix-digzw-1213-browser.test.js` (32 cas, dont le repli expert ; 10 onglets × 2560×1080/1920×1080/1440/390 × clair/sombre) :
  **UTC 32/32, Europe/Berlin 32/32** (passes complètes sur le code final).

## 7. Commits

- `160db8d91d` HF4 digzw : moniteur du bureau 2560×1080 (WORTLAUT 489) — toute la largeur, Lage en colonne latérale collante, Übersicht et Einstellungen en trois colonnes ; banc navigateur à 2560/1920/1440/390
- `4fdb7808b2` HF4 digzw : la Lage bâtie sur le kit commun de D1 (Zp, ZpKarte, ZpKopf, ZpZahlen, ZpStatus, ZpAktion) — un seul langage pour les trois modules
- `1e38e7390e` HF4 digzw : rapport écran par écran (avant, après, captures 1440 clair / 390 sombre), bancs UTC et Berlin
- `9c7d942710` HF4 digzw · Abläufe : « Zu den Entscheidungen » vise « Ja, machen » ; banc navigateur : filtre d'erreurs React précis (apikey n'est pas une clé React)
- `08f5db8252` HF4 digzw : export par défaut de DigZwLage (audit-schirm-rendu) + banc navigateur hotfix-digzw-1213-browser
- `ca0b93bae6` HF4 digzw · Einstellungen (Signale repliés), Ziele, Aufträge : Lagen et actions ; scène ?ablauf=1
- `e1022c38cf` HF4 digzw · Abläufe : la Lage lit les chiffres du Netz-Cockpit (Entscheidungen, Probleme), bannière en double retirée sous onZahlen
- `110150e7a4` HF4 digzw · Lernen : onLage compare le contenu (corrige la boucle de rendu) ; chiffres par Funktion
- `20c96969c3` HF4 digzw · Vertretung : les trois chiffres dans la Lage seulement (ohneKacheln sous onLage)
- `1fe6a6e7d8` HF4 digzw · Offene Berichte : la Lage porte le titre (plus de doublon « Tagesbericht · Stand »)
- `52afcdb2e6` HF4 digzw : langage commun — statut gris sur fond, 4 chiffres au plus (2×2 téléphone), repli avec libellé et ouverture
- `e7ea59bb78` HF4 digzw : fiche de la clé zwilling:digzw_premium_1213 + banc hotfix-digzw-1213 (AUS = hier, Lagen, nicht gemessen ≠ 0, actions)
- `8a79d52147` HF4 digzw : onLage des onglets (Offene Berichte, Aufträge, Vertretung, Lernen, Ziele, Abläufe) — la Lage premium lit ce que l'écran montre ; absent : rien
- `300c3979ba` HF4 digzw : langage commun du Zwilling (zwillingRegler/premium) + Übersicht premium sous zwilling:digzw_premium_1213 (AUS : l'écran d'hier)
- fusion de `z1/d1-premium-zwilling-1213` (conflit `premium/schalter.js` résolu)
- (ce rapport : commit suivant)

## 8. Les 20 rouges « à l'octet » (demande de Z1, 13.12 après 146442a5c1)

Méthode : `git bisect --first-parent` par banc (6 bancs, 20 cas) depuis le dernier commit vert de chaque banc ; tous tombent sur la fusion
`bfeb89ce8e` (base `b38bee7dac`), puis, dans la base, sur `ca68260bbb` (fusion Z1 de HF3 Regler premium avec **Q9 de HF1**). Rendus vidés
avant (`9580369d96`) et après (`ca68260bbb`, puis HEAD), comparés jeton par jeton.

| banc | cas | cause | écart exact | clé AUS changée ? |
|---|---|---|---|---|
| netz-vorschlag-eindeutig-1208 | 1 | Q9 `2c14212052` | `NetzCockpit` style `ic` : `fontSize "1.5rem"` → `"var(--fs-3xl)"` (144 occurrences dans l'arbre) | non |
| zwilling-rejeu-global-1204-aus | 1 | idem | idem (4 rendus) | non |
| zwilling-rejeu-reglage-1203-aus | 3 | idem | idem (4 rendus) | non |
| zwilling-verantwortung-1204-aus | 2 | idem | idem (2 rendus) | non |
| zwilling-verteilung-1204-aus | 2 | idem | idem (2 rendus) | non |
| lib/zwilling/zwilling-kette-fusion-1204-aus | 11 | idem | idem (12 rendus) | non |

Preuve : après avoir ramené cette seule valeur à `1.5rem`, **chaque** rendu actuel redonne l'empreinte de référence (md5 identique) — l'écart
est voulu (police au palier `--fs-*`, lot Q9) et aucun comportement AUS n'a bougé.

Trouvé en route : mon commit `52523a6e8e` ajoutait un nœud texte « 3 espaces » (deux commentaires JSX séparés par des blancs) dans le Cockpit,
clé éteinte. **Corrigé dans le code** (`c096792ae7`), pas dans le banc.

Re-rendu des 6 références (md5 et longueurs, seul écart : `--fs-3xl` de Q9) : préparé, **non poussé** — la réécriture des empreintes a été
bloquée par la garde de cette session ; à faire sur accord (ou par Z1).

Bancs après fusion `761aef9d64` (t0 + t3) et correctifs (`c096792ae7`, `b0a9c2e94a`) : 94 fichiers, UTC et Berlin identiques —
2156 verts / 20 rouges (les seuls 20 ci-dessus, écart Q9) / 1 sauté ; design.schrift-einheitlich et design.klassen-existieren **verts** ;
banc navigateur hotfix-digzw-1213-browser 32/32 UTC et Berlin.

## 9. Übersicht à 2560×1080 (défaut vu par HF3)

Le héros restait seul dans une colonne gauche étroite, vide sur toute la hauteur. Désormais (≥ 1800 px, Übersicht seulement) la Lage
est un bandeau pleine largeur en tête ; ≥ 2200 px, « Heute » et « Offene Punkte » côte à côte dessous, le Team-Cockpit pleine largeur.
Héros + Heute + Offene Punkte tiennent dans 1080. 1440 et 390 inchangés. Captures `cockpit-nachher-2560x1080-hell.jpg`,
`cockpit-nachher-1920x1080-dunkel.jpg` ; banc navigateur : bandeau ≥ 98 % de la largeur, contenu dessous et commençant dans 1080.
