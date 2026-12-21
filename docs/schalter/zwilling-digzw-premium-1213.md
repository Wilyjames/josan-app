# zwilling:digzw_premium_1213

**Clé** : `read_from["zwilling:digzw_premium_1213"] = "an"` (AUS par défaut). Z1, HOTFIX 4 (13.12.2026), demande de la
propriétaire : « tous les écrans de ces 3 modules doivent être rendus 1000 fois premium » — ici le module
« Digitaler Zwilling » (vue `tagesberichte_team`). Lue par `digzwPremiumAn()` (`src/modules/zwillingRegler/premium/schalter.js`,
via `lib/schalterKarte.js`, la même carte que `tagesbericht/schalter.js`).

**Qui voit l'écran** : la vue `tagesberichte_team` n'est montée que pour la Leitung (`sonder.vollzugriff`) :
Administrator (`master`) et Geschäftsführung (`chefin`). Les 13 autres profils de `roles.js` (Teamleiter,
Einsatzleitung, Unterkunft, Fahrgemeinschaft, Statistiker, Projektmanager, Lohnbuchhaltung, Kraftstoff, Fuhrpark,
Verwaltung, Materialwirtschaft, LN-Management, Qualitätsmanagement) n'y ont pas accès : rien ne change pour eux.

**AN — ce qui change** (chaque onglet, dans l'ordre de la bande) :
- en tête de chaque onglet, la **Lage** (langage commun `zwillingRegler/premium/Lage.jsx`, classes `zvh-*` existantes,
  jetons de l'app, clair et sombre) : un sur-titre (onglet · période), UN titre qui dit le fait, le statut par **forme**
  et couleur (● in Ordnung · ▲ Achtung · ■ Handeln · ○ nicht gemessen), 4 chiffres clés au plus (2 × 2 au téléphone),
  UNE action principale ;
- ce qui n'est pas lu (clé de l'onglet éteinte, lecture en échec, en cours) s'affiche « — · nicht gemessen », jamais 0 ;
- échec de lecture : une Lage « Konnte nicht geladen werden » sobre (aucun message technique brut) ;
- Übersicht : la barre de période passe sous la Lage ; les tuiles « Ungedeckte Funktionen » et « Fristen der Woche »
  SANS Befund sont repliées sous « n Prüfungen ohne Befund · anzeigen » (une tuile non lue reste visible) ;
- les chiffres sont ceux de l'écran : mêmes lectures (même cache de requêtes) ou `onLage` de l'onglet (Offene Berichte,
  Aufträge, Vertretung, Ziele, Lernen, Abläufe), qui rend la liste exacte affichée dessous (même période).

| Onglet | Titre (fait) | Chiffres clés | Action principale |
|---|---|---|---|
| Übersicht | « x von n Berichten von heute sind da » / « n Funktionen heute ungedeckt » | heute abgegeben, Erfassungsquote, offene Tage, heute ungedeckt | Vertretung regeln › Nächsten Bericht lesen › Offene Berichte ansehen › Kalender |
| Kalender | « 81 % der Soll-Tage erfasst » | erfasste Tage, offene Tage, ohne Zeit, Stunden | Offene Berichte ansehen / Zu heute |
| Berichte | « n Berichte warten auf dich » | heute abgegeben, ungelesen, Personen | Lesen · <Name> |
| Offene Berichte | « n Personen sind nicht auf dem Laufenden » | nicht auf dem Laufenden, offene Tage, auf dem Laufenden, heute noch erinnerbar | <Name> erinnern (ouvre l'aperçu existant) |
| Abläufe | « n Abläufe laufen » | Vorlagen, laufende Abläufe | Neuer Ablauf |
| Aufträge | « n Aufträge sind überfällig » | überfällig, offen, ohne Quittung, übernommen | Neuen Auftrag schreiben (focus du titre) |
| Vertretung | « n Tage sind ungedeckt » / « Jede Funktion ist gedeckt » | Tage ungedeckt, Tage in Vertretung, ohne Ende | Vertretung eintragen |
| Ziele | « n Funktionen haben noch kein Ziel » | Funktionsziele, Funktionen ohne Ziel, Entwicklungsziele | Funktionsziel anlegen |
| Lernen | « n Vorschläge warten auf deine Entscheidung » | Vorschläge offen | Ersten Vorschlag prüfen |
| Einstellungen | « n Funktionen haben heute keinen Inhaber » | Funktionen, Aufgaben, Personen zugeordnet, ohne Inhaber | Funktion bearbeiten |

**AUS** : `premium` faux → aucun nœud de plus, aucune requête de plus, l'arbre et les `useId` d'hier (le panneau d'hier
est rendu tel quel, la barre de période à sa place). `onLage` absent → les effets ne font rien.

**Fichiers** : `src/modules/zwillingRegler/premium/{schalter.js,Lage.jsx,ton.js}` (commun, repris par D1),
`src/modules/tagesbericht/{digzwLage.js,digzwBefund.js}`, `components/DigZwLage.jsx`, `components/TagesberichteTeam.jsx`
(panneau premium), `onLage` dans `ErfassungsStand`, `AuftraegeLeitung`, `Vertretungsplan`, `LernVorschlaege`, `ZieleTeam`,
`AblaufVerwaltung`. `App.jsx` : aucune ligne touchée. Paie : rien.

**Bancs** : `src/modules/tagesbericht/__tests__/hotfix-digzw-1213.test.jsx` (AUS = hier ; Lagen ; « nicht gemessen » ;
boutons), `hotfix-digzw-1213-browser.test.js` (scène `__tests__/browser/hotfix-digzw-1213.html` : 10 onglets ×
390/1440 × clair/sombre, aucun débordement, actions exécutées). Rapport : `docs/z1-rapports/hotfix-digzw-1213.md`.

**Retour arrière** : retirer la valeur (aucune migration, rien d'écrit).

**Profil** : Geschäftsführung und Administrator (Recht „sonder.vollzugriff“) — Ansicht „tagesberichte_team“; Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6127` (`view==="tagesberichte_team"`), `src/legacy/App.jsx:4037` (`istLeitung:istAdmin`), `src/modules/tagesbericht/schalter.js:335`, `src/lib/roles.js:833`.
