# Q4 — Contre-audit du concept, chapitres 9 à 11 (13.12.2026)

Référence : `docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md` (branche `m3/zwilling-konzept-1213`), l'Auftrag fait foi.
Chaque ligne a une preuve **exécutée** : un banc lancé (UTC puis Europe/Berlin) ou une capture relue. Rien n'est prouvé par la seule lecture du code.

Banc principal (neuf) : `src/modules/zwillingRegler/__tests__/q4-kapitel-9-11-1213.test.js` — 41 tests, verts en UTC et en Berlin.
Captures : scène `src/modules/zwillingRegler/__tests__/browser/q4-profile.html?p=<profil>` (profil principal seul, catalogue réel, vraie file), script `scripts/zwilling/q4-captures.mjs`. 120 captures des 15 profils (2560×1080, 1920, 1440, 390 ; clair et sombre) + 8 du Mitarbeiter, relues. Planches dans `docs/z1-rapports/q4-captures/`.

## Ce que le contre-audit a trouvé et corrigé

| # | Manque | Correction | Clé | Preuve |
|---|---|---|---|---|
| 1 | Ch. 11, « Leviers (actions réelles) » : sur l'écran complet du profil, **25 leviers** étaient affichés « Im Katalog ohne eigene Zeile » alors que le catalogue a leur ligne, et **25** pointaient vers une ligne voisine (ex. « Aufgabe zuweisen » → « Aufgabe hinzufügen », « Ziel anlegen » → « Ziel: Erledigt melden ») ; deux allaient même vers une ligne d'un autre profil (« Urlaubskonto prüfen » → ligne Verwaltung seule ; « Rücklauf prüfen » → ligne du Sakra). | Chaque levier relié à la ligne du catalogue qui le nomme ET qui va à ce profil. Aucune ligne du catalogue modifiée, aucune ligne `eig` touchée. `src/modules/zwillingRegler/leitstand/ziele.js` (HEBEL). | `zwilling:leitstand_voll_1213` (celle du lot) | banc Q4 ③, 15 tests « chaque levier a SA ligne, qui va à ce profil » ; rejoué contre l'ancienne version : 15 rouges. |
| 2 | Ch. 11, « Tous se mesurent avec les données que l'app possède déjà » : avec l'écran complet allumé, 5 objectifs restaient « nicht gemessen » **pour toujours** parce que le catalogue donne leur règle à un autre profil : Geschäftsführung « LV-Hüllen im Takt » et « Alle Regelkreise grün », Teamleiter « Kein Ablaufschritt verspätet », Verwaltung « Stammdaten vollständig », Kraftstoff « Keine Anfrage beim Büro blockiert ». L'écran de l'étape 4 les mesurait déjà sur la file entière ; l'écran complet ne recevait pas cette lecture. | `profilZieleVoll` mesure une règle donnée à un autre profil sur la file entière (`regelkreisLesen`, droits compris, un compte seulement), marquée `gesamt` ; jamais « erreicht » si cette lecture est muette ; sans elle, l'écran d'hier. La Lage la passe à l'écran complet. `leitstand/ziele.js`, `leitstand/ProfilZieleVoll.jsx`, `smart/components/Lage.jsx` (1 ligne modifiée), `lib/smart/lage.js` (la lecture existe aussi quand seule la clé du Leitstand est allumée). | `zwilling:leitstand_voll_1213` | banc Q4 ③ « profil principal, catalogue réel : aucun objectif à règle nicht gemessen faute de file » ; rejoué contre l'ancienne version : rouge. Capture GF : « Alle Regelkreise grün … 3 Fälle ». |

Commit : `5eeb9f8617` (corrections + banc), puis la scène, le script et ce rapport.

## Chapitre 9 — L'app telle qu'elle est

| Ligne du concept | Preuve exécutée | Statut |
|---|---|---|
| 1535 lignes, une ligne = décision, action ou alerte | banc Q4 ① « 1535 lignes, 91 choix de la propriétaire, identifiants uniques » | ✅ |
| Tableau des 9 domaines (lignes / décisions / actions / alertes), ligne par ligne : Planung 180/64/71/45 · Terrain 161/31/63/67 · Abläufe 215/71/130/14 · LN & Projekte 163/49/83/31 · Geld 132/71/41/20 · Ressourcen 162/43/72/47 · Verwaltung 178/57/94/27 · Kommunikation 231/47/162/22 · Wochenplan & Zentrale 113/56/49/8 | banc Q4 ① « le tableau des neuf domaines » (recompté sur le catalogue) | ✅ au chiffre près |
| Rien hors de l'app ; seul lien Lexoffice = Tankbelege dans Kraftstoff | banc Q4 ① : toutes les lignes qui nomment Lexoffice sont du module kraftstoff ; aucune relance client | ✅ (les exports DATEV sont des fichiers produits dans l'app, pas une comptabilité tenue par le Zwilling) |

## Chapitre 10 — Qui reçoit quoi

| Ligne du concept | Preuve exécutée | Statut |
|---|---|---|
| Charge par profil : Administrator 141, GF 275, Teamleiter 170, Einsatzleitung 264, Statistiker 22, Kraftstoff 100, Fuhrpark 101, Verwaltung 148, Lohn 190, Material 132, LN 111, Projektmanager 70, Unterkunft 82, Fahrgemeinschaft 56, QM 114, Mitarbeiter 186, Sakra 22 ; 76 lignes « alle Profile im Cockpit » | banc Q4 ② « la charge par profil, au chiffre près » | ✅ |
| Destinataires = les 15 profils de l'app (+ l'employé, le Sakra, le Cockpit), jamais les 17 Funktionen | banc Q4 ② « les destinataires sont les 15 profils … » | ✅ |
| Règle 1 (profil métier) : Kraftstoff, LN, Fuhrpark, Fahrgemeinschaft, Audit | banc Q4 ② : 100 % | ✅ |
| Règle 1 : Planung → Einsatzleitung | banc Q4 ② : 34/35 ; écart nommé `a061339bca` (« Eigene Gewichte speichern », réglage GF/Admin) | ✅ écart justifié |
| Règle 2 (profils touchés ailleurs) | vue dans les écarts des autres règles (chaque écart va à un autre profil métier) | ✅ |
| Règle 3 : Zeitbefund, Abwesenheit, Anträge → Lohn | banc Q4 ② : 58/61 ; 3 écarts, tous `eig = true` (choix de la propriétaire, intouchables) | ✅ |
| Règle 5 : Koordination → Teamleiter | banc Q4 ② : 28/28 | ✅ |
| Règle 6 : Rechte, Konto, Datencenter, Papierkorb → Administrator | banc Q4 ② : 19/19 (hors ligne destinée au seul Mitarbeiter) | ✅ |
| Règle 7 : Nichtkonformität, Maßnahme, Wirksamkeit → QM | banc Q4 ② : 16/16 | ✅ |
| Règle 8 : Arbeitsunfall → Fuhrpark et Verwaltung | banc Q4 ② : Fuhrpark 6/6 ; Verwaltung 4/6, 2 écarts `eig = true` | ✅ |
| Règle 9 : Dispo-Team, Chat, Mitteilungen, Anforderungen → Cockpit | banc Q4 ② : 48/52 ; 4 écarts `eig = true` | ✅ |
| Règle 10 (terrain) : ce que l'employé fait reste à lui | charge Mitarbeiter 186 / Sakra 22 (banc Q4 ②) ; `zwillingMa` 54 tests (UTC, Berlin) ; captures « Mein Stand » 8/8 | ✅ |
| Règle 11 (Vertretung) : la Vertretung reçoit, puis rend | banc Q4 ② « Vertretung (règle 11) » ; `katalog-verteilung-1213` ⑤ et `-pglite` ⑥ (titulaire absent, sans Vertretung : `ohne_vertretung`) | ✅ |
| Un seul moteur de distribution (le catalogue, lu par tous) | banc Q4 ② « profil par profil (15), catalogue lu, retrait de l'ancien allumé : la file = ce que le catalogue donne » — la vraie fonction de file, un profil principal à la fois ; chaque fait reçu est donné par le catalogue ; chaque fait donné et non reçu est un refus de droit mesuré | ✅ |
| Les étapes d'argent ne sont plus masquées à leur titulaire ; droits inchangés | `katalog-verteilung-1213-pglite` ⑦ (titre seul, aucun montant) et ⑥ de `katalog-verteilung-1213` (droits) | ✅ |

## Chapitre 11 — Les boucles, profil par profil

Chaque profil : vu avec un compte de **ce profil principal seul** (la file calculée par `entscheidungenFuer(<profil>)`, jamais l'addition des droles), catalogue réel, mesure sur la file entière. Objectifs : nombre du concept (les deux paires fusionnées Material et Fahrgemeinschaft sont séparées). Leviers : chacun relié à sa ligne, qui va au profil. Preuve commune : banc Q4 ③ (un test par profil + « profil principal, catalogue réel ») et la capture du profil relue aux 4 largeurs, clair et sombre.

| Profil | Objectifs (concept = écran) | Leviers reliés | Ce que montre la capture (monde inventé) | Statut |
|---|---|---|---|---|
| Geschäftsführung | 3 = 3 | 5/5 | « Alle Regelkreise grün » en écart (3 Fälle, mesuré sur la file entière) — c'était « nicht gemessen » à vie avant Q4 | ✅ corrigé |
| Teamleiter | 3 = 3 | 5/5 | « Kein Ablaufschritt verspätet » mesuré (erreicht) — « nicht gemessen » à vie avant Q4 ; « blockiert » 3 Fälle | ✅ corrigé |
| Administrator | 3 = 3 | 4/4 | 2 objectifs « noch nicht messbar », avec la raison (Diagnose, Fiches hors de l'app) | ✅ (limite dite) |
| Einsatzleitung | 4 = 4 | 5/5 | 3 écarts en heures « geschätzt », 3 actions triées par heures | ✅ |
| Lohnbuchhaltung | 4 = 4 | 4/4 | « Keine fehlende AU » : « noch nicht messbar — Gesundheitsdaten werden nicht gelesen » (voulu) | ✅ |
| Verwaltung | 3 = 3 | 4/4 | « Stammdaten vollständig » mesuré — « nicht gemessen » à vie avant Q4 | ✅ corrigé |
| LN-Management | 3 = 3 | 4/4 | « Alles erledigt — dein Glied hält » seulement quand tout est « erreicht » | ✅ |
| Projektmanager | 3 = 3 | 4/4 | « außerhalb des LV » : « noch nicht messbar » avec raison | ✅ (limite dite) |
| Kraftstoff | 3 = 3 | 4/4 | « Keine Anfrage blockiert » mesuré — « nicht gemessen » à vie avant Q4 | ✅ corrigé |
| Fuhrpark | 3 = 3 | 4/4 | « Schaden / Arbeitsunfall » : « noch nicht messbar » (aucun état de traitement dans l'app) | ✅ (limite dite) |
| Materialwirtschaft | 3 = 3 | 4/4 | « Mietmaterial » : « noch nicht messbar » (pas de date de retour) | ✅ (limite dite) |
| Unterkunft | 3 = 3 | 4/4 | 2 objectifs « noch nicht messbar » avec raison | ✅ (limite dite) |
| Fahrgemeinschaft | 2 = 2 | 3/3 | « jede Person mit bestätigter Fahrt » : « noch nicht messbar » (réponses MA non lues) | ✅ (limite dite) |
| Qualitätsmanagement | 4 = 4 | 5/5 | « Keine Schicht ohne Einweisung » en écart ≈ 8 h | ✅ |
| Statistiker | 2 = 2 | 3/3 | « Wirtschaftlichkeit » : « noch nicht messbar » avec raison | ✅ (limite dite) |
| Mitarbeiter (hors ch. 11 ; ch. 10, 186 lignes) | — | — | « Mein Stand » : wer dran ist, seit wann, nächster Schritt ; « nicht lesbar » dit, jamais vide | ✅ |

Captures : 0 défilement horizontal, 0 `<select>`, 0 champ date natif, 0 texte technique brut, 0 erreur console, sur les 128.

## Ce qui reste, et pourquoi

- Les objectifs « noch nicht messbar » ci-dessus n'ont **aucune source** dans l'app (le concept interdit d'inventer une fonction) ou touchent la santé (jamais lue). Ils le disent à l'écran, avec la raison, et ne sont jamais comptés « erreicht ».
- Les écarts aux règles 3, 8 et 9 sont des choix `eig = true` de la propriétaire : intouchables. L'écart de la règle 1 (Planung) va à la GF et à l'Admin (réglage). Ils sont figés par leur identifiant dans le banc : tout nouvel écart rougit.
- Vérification en staging/prod : non faite ici (aucun accès aux bases, aucune clé posée, par règle).

## Bancs rejoués (UTC puis Europe/Berlin)

- Banc Q4 : 41/41 et 41/41.
- Bancs qui citent les fichiers modifiés (ziele.js, ProfilZieleVoll, Lage, lib/smart/lage) : 75 fichiers, 846/846 dans chaque fuseau.
- Preuves existantes : katalog-verteilung (×3), katalog-ueberall, profil-regelkreis (×2), leitstand-voll (×3), Q4 : 154/154 dans chaque fuseau ; zwillingMa : 54/54 dans chaque fuseau.
