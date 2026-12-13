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

## 5. Ce qui reste rouge (préexistant, hors périmètre, non touché)

- `src/__tests__/design.schrift-einheitlich.test.js` : tailles hors échelle dans `projekte/LnStandKarte`, `SollLvMatrix`,
  `LnVersandVorschauVoll`, `zwillingRegler/components/StundenKette` (HF1), `etape5/ZwillingModulBand`,
  `verhalten/stil.js` (fix 5). Déjà rouge sur la base `z1/zwilling-fusion-1213` ; aucun fichier de ce hotfix n'y figure.
- `design.klassen-existieren` (rouge sur la base : `.z36-*`) est **vert** depuis la fusion de D1.

## 6. Bancs (chiffres, code final après fusion D1 et 2560)

- `hotfix-digzw-1213.test.jsx` (37) + 88 bancs qui citent les fichiers touchés (dont `app-kopplung`, `erfassungs-stand`,
  `tb-ersatz-bericht-tag`, `audit-schirm-rendu`) + bancs design, 101 fichiers :
  - **UTC** : 2 253 verts, 1 rouge (préexistant ci-dessus), 1 sauté (préexistant) ;
  - **Europe/Berlin** : 2 253 verts, 1 rouge (le même), 1 sauté.
- `hotfix-digzw-1213-browser.test.js` (Chromium, 31 cas : 10 onglets × 2560×1080/1920×1080/1440/390 × clair/sombre,
  largeur prise, Lage en colonne et entière dans 1080 px, actions exécutées) : **UTC 31/31, Europe/Berlin 31/31**.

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
