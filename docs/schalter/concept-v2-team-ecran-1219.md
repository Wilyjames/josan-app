# concept:v2_team_ecran_1219

**Profil** : Büro — alle Profile mit dem Recht „Plan“ (Disposition, Teamleiter, Einsatzleiter, Chefin …). Jedes der 15 Büroprofile sieht die echten Namen; ohne Recht „Plan“ erscheint nichts. Ein Mitarbeiter sieht die Karte nicht (kein Planspiel); im Motor heißt er für sich selbst « Du ». Abwesenheiten nur mit dem Recht „Anträge“ (sonst „nicht gelesen“), Unterkünfte nur mit dem Recht „Unterkunft“ (sonst „nicht gelesen“).

**Clé** : `read_from["concept:v2_team_ecran_1219"]` = "an" (AUS par défaut), client seulement. La carte exige AUSSI `concept:v2_echte_daten_1217` = "an" ET la clé du moteur `concept:v2_team_unterkunft_1219` = "an" (sa porte, `teamUnterkunftPruefen`). Les trois AN, sinon rien.
**Rückweg** : clé absente ou ≠ "an" (ou une des deux autres AUS) → `NeueBaustelleKarte` (`src/modules/v2/ansicht/teamEcran1219/NeueBaustelleKarte.jsx`) rend `null` : rien n'est lu, calculé ni rendu ; le Wochenplan V2 réel (`anschluss/EchtAnsicht.jsx`, `EchtWochenplan`) est identique à l'octet (banc : HTML AUS = HTML d'un montage sans la carte ; contre-épreuve AN). Aucune donnée, aucun stockage, aucune migration, aucune écriture. Retrait complet : supprimer `src/modules/v2/ansicht/teamEcran1219/` et les ajouts en fin de 2 lignes existantes de `EchtAnsicht.jsx` (import + `<NeueBaustelleKarte … />` ; règle des hôtes : même nombre de lignes).

**Empfehlung: an** (lecture seule, simulation sur une copie ; à allumer par la coordination après la pose, avec echte_daten et la clé du moteur).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit ni ne touche la paie ; aucun projet, Auftrag ou Angebot n'est créé ; aucun prix n'est inventé.

**Ce que fait la clé** (lot K-TEAM-ECRAN du compte 3 ; concept V2 7.7 l.542-545, 7.8 l.553 ; recette R40-R43) :
- Carte « Neue Baustelle · Simulation, der Wochenplan bleibt unverändert » sous le Wochenplan V2 réel.
- **Team** : choisi par boutons (aucun `<select>`) dans les Stammdaten lues ; non lues → « Stammdaten: nicht gelesen ».
- **Termin** : « verhandelbar » = une colonne par jour de la semaine lue ; « fest » = le jour choisi (et les suivants si plusieurs jours indissociables). Tage am Stück et Std. je Person und Tag par boutons − / +.
- **Par colonne** : « Ganzes Team frei » ja/nein (texte, jamais la seule couleur), « Personen frei » n / Team, « Erster Mangel » (Abwesend · schon eingeplant · nicht gelesen ; jamais un motif).
- **En clair** : « 0 von 16 Std. bereit » (R40), Personentage séparés, « nicht gelesen » au lieu de 0.
- **Nuits** : nuitées-personnes nuit par nuit (nachgewiesen / soll), une ligne par personne (nachgewiesen · doppelt · fehlt · nicht gelesen) ; du premier jour commun trouvé, sinon du premier jour, pour « Tage am Stück » nuits.
- **Prix** : décision D3 du Chef absente → « Preis je Nacht: nicht festgelegt » ; aucun €.
- Aucun nom de maison, aucune ville, aucun id technique ; dates TT.MM.JJJJ ; « Std. » ; tailles var(--fs-*) (classes V2 existantes, aucun CSS nouveau).

**Standardwerte** :
| Wert | Standard | Quelle |
|---|---|---|
| Termin | verhandelbar (jeder Tag der gelesenen Woche) | concept 7.7 « Date négociable » |
| Tage am Stück | 1 (1–7) | concept 7.7 (séjour entier si indissociable) |
| Std. je Person und Tag | 8 Std. (1–12) | concept R40 (« deux SI ensemble sur 8 h ») |
| Team | leer (Auswahl durch das Büro) | — |
| Preis je Nacht | nicht festgelegt | Entscheidung D3 des Chefs offen |

**Bancs** : `src/modules/v2/ansicht/teamEcran1219/__tests__/team-ecran-1219.test.jsx` (R40-R43 par l'écran, droits, noms, octet AUS) et `team-ecran-1219-chromium.test.js` (390 et 1280, clair et sombre) — TZ=UTC et Europe/Berlin, sous surveillant de paie.
