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

Langage commun : `src/modules/zwillingRegler/premium/` (`Lage.jsx`, `ton.js`, `schalter.js`), fait des classes `zvh-*`
**existantes** (jetons de l'app, clair et sombre). D1 n'avait rien poussé : D1 peut le reprendre tel quel.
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

Captures (dans `docs/z1-rapports/hotfix-digzw-1213/`) : `<écran>-avant-1440-hell.jpg`, `<écran>-nachher-1440-hell.jpg`,
`<écran>-nachher-390-dunkel.jpg` (réduites, haut de page) ; jeu complet 390/1440 × clair/sombre régénérable par la scène.

## 4. Rouges trouvés et corrigés en route

- Boucle de rendu (« Maximum update depth ») dans Lernen sous la clé : `LernVorschlaege` recrée sa liste à chaque rendu
  (`weitereNamen = []`) → `onLage` compare le contenu. Trouvée par la capture, corrigée avant tout commit de l'écran.
- `audit-schirm-rendu` : `DigZwLage.jsx` sans export par défaut → `UebersichtLage` par défaut (peint « nicht gemessen »).

## 5. Ce qui reste rouge (préexistant, hors périmètre, non touché)

- `src/__tests__/design.klassen-existieren.test.js` : 37 classes `.z36-*` de `zwillingRegler/r36/` sans feuille ;
- `src/__tests__/design.schrift-einheitlich.test.js` : tailles hors échelle dans `zwillingRegler/r36`, `raccord7`,
  `etape5`, `verhalten/stil.js`, `projekte/…`.
- Les deux sont **déjà rouges sur la base** `z1/zwilling-fusion-1213` (vérifié dans une copie de travail de la base).
  Aucun fichier neuf de ce hotfix n'y figure. `verhalten/stil.js` (ZVH_CSS, réutilisé ici sans modification) y figure
  déjà : le corriger appartient à son lot (fix 5).

## 6. Bancs (chiffres)

- `hotfix-digzw-1213.test.jsx` (37) + tous les bancs qui citent les fichiers touchés (88 fichiers, dont `app-kopplung`,
  `erfassungs-stand`, `tb-ersatz-bericht-tag`, `audit-schirm-rendu`) + bancs design :
  - **UTC** : 101 fichiers, 2 252 verts, 2 rouges (les deux préexistants ci-dessus), 1 sauté (préexistant) ;
  - **Europe/Berlin** : 100 fichiers, 2 224 verts, 2 rouges (mêmes) ; `tb-ersatz-bericht-tag` à part : 28/28 verts.
- `hotfix-digzw-1213-browser.test.js` (Chromium, 31 cas) : **Europe/Berlin : 31/31 verts** (passe complète, code final). UTC : 28/31 à la première passe — les 3 cas Abläufe rouges (cible « Nein » au lieu de « Ja, machen », filtre d'erreurs trop large) corrigés, puis 3/3 verts en UTC.

## 7. Commits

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
- (ce rapport et ses captures : commit suivant)
