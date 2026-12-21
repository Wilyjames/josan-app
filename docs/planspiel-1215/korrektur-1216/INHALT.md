# Planspiel 1215 · ce que la ville affiche dans l'app (inventaire du contenu, 16.12)

Branche `reprise/planspiel-korrektur-1216`. Lecture seule ; paie non ouverte ; `planspiel.gen.js` non lu (ses sources
`docs/planspiel-1215/plan/p1*-p6*.js`, `adapter.js`, `daten.json` le sont). Chaque « branché » a été suivi dans le code :
hôte (`PlanspielTor.jsx` → `appDaten.jsx` → `quellen.js`/`quellenLeser.js` → `leser.js` → `lesen/*.js`) → `window.PL_APP`
→ `p1b-app.js` (le pont) → dessin (`p3-karte.js`, `p4-blatt.js`, `p5-spiel.js`, `p6-seite.js`).

Rappel du chemin, en une ligne par étage :
- `PlanspielTor.jsx:37-60` monte la ville, puis `appDatenLaden` (`appDaten.jsx:29-60`) remplit `app.lesen` (6 lecteurs), `app.werte`,
  `app.meineSchritte`, `app.fiche` (O7), `app.einstellenMontieren` (O5).
- `quellen.js:30-49` (LESER : soll, regler, selbst, meinZwilling, dossiers, modelle) + `quellenLeser.js:65-74` (LESER_PLUS : leitstand,
  eskalation, draehte, netzVerlauf, verteilung, ereignisStarts, katalog, verteilungLesung) ; `quellenLeser.js:115-153` donne à chaque
  lecteur sa forme. La chaîne vient de `ketteAus` (`quellenLeser.js:83-91`) = `leitstandRechnen(daten, [], heute, zeitraumHotfix("woche"))`
  (`zwillingRegler/leitstandPremium/modell.js:19-34`), la même fonction que `LeitstandPremium.jsx:108`.
- `p1b-app.js` : dans l'app, la fiche (`blatt`, l.143-149), les questions Überblick / Was läuft? / Mein Platz / Was wäre, wenn?
  (`frage`, l.188-195) et les étiquettes (`chip`, l.96-110) ne montrent que `PL_APP` ; tout le reste du dessin vient encore de la maquette.
  Filtres posés sur ce qui reste de la maquette : `chip` retire toute ligne chiffrée hors Bahnhof (l.106-109), `textOhneZahl`/`ohneZahl`
  (l.86-93) sur les panneaux maquette et les histoires, `wortSauber` (l.38-45) sur TOUT texte peint (vocabulaire et identifiants
  seulement : il ne retire **aucun chiffre**).

Légende des colonnes : **branché ?** oui = lu dans l'app à chaque ouverture ; « statique app » = constante ou fichier du code de l'app
(juste par construction, pas une mesure) ; non = encore maquette ; NG = « nicht gelesen / nicht gemessen » affiché.

---

## 1. Regelkreis / Bahnhöfe (carte et Überblick)

| contenu (à l'écran) | où | lecteur | source réelle | branché ? | juste ? |
|---|---|---|---|---|---|
| Nom du Bahnhof « Beauftragt », « Geplant », « Bestätigt », « Durchgeführt », « Nachgewiesen », « Freigegeben », « Bilanz » | étiquette (chip) des 7 gares | `p3-karte.js:355` (`name = g.label`, `A.glied(n)`) | maquette `daten.json` `kette.glieder[].label` (copie de `GLIEDER`) | non (maquette) | oui : identique à `zwillingRegler/stundenKette.js:33-39` |
| Numéro de gare « 1 » … « 7 » (pastille) | chip | `p3-karte.js:355` | structure | statique | oui |
| « Ist 211,5 Std. » (valeur réelle) | chip Bahnhof 1-5, 7 | `p1b-app.js:99-103` `chip` ← `regelkreis.js:186-199` (`rk.ist.glied.N`) | `leitstandLesen` + `leitstandRechnen(...).kette` (`quellenLeser.js:88,130`) | oui | oui : même règle que `leitstand/kette.js:281-284 gliedAnzeige` (g.ist si offen, sinon g.wirksam), même fenêtre que le Leitstand (`zeitraumHotfix`) |
| « Ist nicht gelesen » | chip Bahnhof si Kette non lue | `p1b-app.js:103` | — | NG | oui |
| « + 12 Std. offen » | chip Bahnhof | `p1b-app.js:103` ← `regelkreis.js:194-196` (`offen`) | `leitstandRechnen` g.offen | oui | oui |
| « Ziel 85 % » | chip Bahnhof | `p1b-app.js:101` ← `werte.js:18-24 werteAus` (`soll.glied.N`) | RPC `zwilling_soll_lesen` (`sollLesen`, `quellen.js:31`) | oui | partiel : seul un Ziel **réglé par la Leitung** s'affiche ; le Ziel dérivé que le Leitstand montre (`sollJeGliederVoll` : Vertrag, Fristen, Historie, `modell.js:28`) n'apparaît pas (absent, pas faux) |
| « Lohn · nur sichtbar » | chip Bahnhof 6 | `p1b-app.js:104` | fixe | statique | oui |
| Couleur de la gare (rouge / jaune / vert / gris) | sol des 7 gares + couleur du chip | `p3-karte.js:305-307 bahnhofStr` (`A.glied(n).gemessen/verlust`, `PL.kette().engpass`) | maquette `daten.json` (g1-g3 mesurés, g3 verlust 69) via `p2-motor.js:104-123` (WELT = Übungswelt) | **non** | **non** : dans l'app « Bestätigt » est toujours rouge, g1-g2 verts, g4/g5/g7 gris, quel que soit le Leitstand |
| Anneau pulsant « hier hakt es » | autour de « Bestätigt » | `p3-karte.js:306` (`eng = PL.kette().engpass`) | maquette (`daten.json kette.engpass = 3`) | **non** | **non** (le vrai goulot est `rk.engpass`, `regelkreis.js:185`) |
| Lumière qui fait le tour du Kreislauf (part de la gare du goulot, passe par le profil qui la tient) | anneau du Zwilling | `p3-karte.js:557-558 kreisBauen` | maquette (`PL.kette().engpass`, `A.glied(eng).profil`) | **non** | **non** |
| « Gesamt-Ziel » + valeur et origine (« von der Leitung eingestellt ») | Überblick › « Der Kreislauf » | `p1b-app.js:181-182` ← `regelkreis.js:139-157` | `zwilling_soll_lesen` | oui | oui |
| Ziel de chaque Bahnhof 2-7 (« Ziel „Geplant“: 90 % … ») | Überblick › « Der Kreislauf » | idem `regelkreis.js:155-156` | `zwilling_soll_lesen` | oui | oui |
| « Bedingung „Fahrt“ » + « Für die Bedingung … setzt die App kein Ziel » | Überblick › « Der Kreislauf » | `regelkreis.js:159-170` | `zwilling_soll_lesen` + `BEDINGUNGEN` + clé Q1 (karte) | oui | oui |
| « Σ · offene Stelle der Kette » (= « Lücke der Kette », renommée par `wortSauber`) + « X Std. » | Überblick | `regelkreis.js:172-181` | `leitstandRechnen(...).kette.luecke` | oui | valeur oui ; libellé ≠ Leitstand (« Stunden zu prüfen », `hotfixPruefenStattVerlust1215.js`) — non vérifié à l'écran |
| « knappste Stelle » (= « Engpass ») : nom de la gare | Überblick | `regelkreis.js:182-187` | `leitstandRechnen` (goulot par le Soll, `ketteMitSollEngpass`, `modell.js:29`) | oui | oui |
| « Ist · Bestätigt » … par gare | Überblick | `regelkreis.js:188-199` | `leitstandRechnen` | oui | oui |
| Fiche Bahnhof › bloc Kreislauf « Ziel » | fiche « Was ist das? » | `p1b-app.js:118` ← `fiche.js:196-200 bahnhofKreis` | `zwilling_soll_lesen` (sans glied:6, `quellenLeser.js:137`) | oui | oui (« noch keins eingestellt » si pas de ligne) |
| Fiche Bahnhof › « Gemessen » / « Abstand » | fiche « Was ist das? » | `fiche.js` bahnhofKreis | chaîne du Leitstand (`ketteAus` → `leitstandRechnen`, Ist = `gliedAnzeige`) | **oui depuis bab6b8269b** | oui : même Ist que le chip et le Leitstand ; « nicht gemessen » seulement si la gare n'est pas mesurée |
| Fiche Bahnhof › faits « Ist / Fehlt hier / Ziel / Stand der Messung : nicht gelesen » | fiche | `p1b-app.js:121` ← `fiche.gen.json` (relevé figé) | relevé maquette nettoyé | NG | contradictoire avec le chip (même raison) |
| Fiche Bahnhof › « Wer handelt » / « Wer diesen Bahnhof hält » | fiche | `fiche.js:205, 366` (`BAHNHOF[n].halter`, `DROLE_LABEL`) | constantes du lecteur | statique | non vérifié contre `GLIEDER[].profil` |
| Fiche Bahnhof › phrase « Hier bestätigt der Mitarbeiter seine Schicht … » | fiche | `fiche.js:345` ← `fiche.gen.json` | texte de la maquette (`p1-daten.js:151 BAHNHOF_SATZ`) | statique (texte) | oui (description) |

## 2. Fiches (O7) et panneaux des questions

| contenu (à l'écran) | où | lecteur | source réelle | branché ? | juste ? |
|---|---|---|---|---|---|
| Titre, famille, ligne courte, pille de la fiche | en-tête de la fiche | `p4-blatt.js:278-279` → `p1b-app.js:143-149 blatt` ← `fiche.js:333-381 elementFiche` | noms : `signalTexte` (entscheidungen.js), `DROLE_LABEL`, modèles d'Abläufe ; sinon `fiche.gen.json` | partiel | oui pour les noms lus ; sans fiche : nom passé au crible ou « nicht gelesen » (`p1b-app.js:145`) |
| Phrase « Was ist das? » d'un élément (organe, Ablauf, signal, …) | fiche | `fiche.js:345` | `fiche.gen.json` = relevé figé V23 (corrigé par `p1a-korrektur.js`, nettoyé par `hilfe/ficheSaeubern.js`) | statique (maquette relevée) | non vérifié élément par élément |
| « Stand » : « Gebaut und in der App » / « Noch nicht in der App » | fiche | `fiche.js:171, 346 GEBAUT` | relevé (`programmiert`) | statique | non vérifié |
| Faits du relevé ; tout fait chiffré → « nicht gelesen » | fiche | `p1b-app.js:121` | relevé | NG si chiffre | oui (règle) |
| « Nicht gelesen: … » (ce qui manque) | bas de fiche / panneau | `p1b-app.js:67 quelleZeile` | `nichtGemessen` des lecteurs | oui | oui |
| Profil › « Meine Ziele », « Deine Hebel », « Deine eigenen Fenster », « Oben in deiner Liste (Kompass) » | fiche profil « Was passiert hier? » | `fiche.js:220-229 profilEigenes` | `PROFIL_REGELKREISE`, `HEBEL`, `KOMPASS_SCHWERPUNKT` (`quellenLeser.js:138`) | statique app | oui |
| Profil › « Vertretung » (réglée / proposée) | fiche profil | `fiche.js:234-239` | `zwilling_regler_lesen.matrix` (`quellenLeser.js:113,139`) + `VERTRETUNG_VORSCHLAG` | oui | oui |
| Profil › « Meine Schritte in den Abläufen : N Schritte in M Abläufen » | fiche profil | `fiche.js:259-263 passiertProfil` | `modelleFuerFiche` (`quellenLeser.js:104-108`) : V2 JSON + `tagesbericht_ablaeufe_lesen` (Leitung) ; seulement si `netz:profil_verteilung_1207` et `netz:profil_empfang_1206` an | oui (conditionnel), sinon NG | oui |
| Profil › « Was bei mir ankommt (Katalog) : N Zeilen », « Meine Signale » | fiche profil | `fiche.js:270-272` | `katalogLesen` (RPC `zwilling_katalog_lesen`, `quellenLeser.js:72,136`) | oui | oui |
| Ablauf › « Die Schritte » | fiche Ablauf | `fiche.js:276-280` | modèles (idem) | oui (conditionnel) | oui |
| Signal › « Wer es bekommt » | fiche signal | `fiche.js:294-306` | catalogue lu + `ZWILLING_GESCHUETZT`/`ansichtenVon` | oui | oui |
| Dossier (clic sur un petit train) › « Vorgang · Arbeitsunfall eines Mitarbeiters », « Stand (Code): wartet », « Grund: wartet auf einen Menschen » | fiche | `fiche.js:333` ← `fiche.gen.json` `dossier.*` (8 éléments) | maquette (dossiers d'exemple inventés) | **non** | **non** : présenté comme un dossier réel |
| Baustelle (clic) › « Baustelle A », faits « nicht gelesen » | fiche | `fiche.gen.json bs.A/B/C` | maquette | **non** | **non** (chantier fictif) |
| Bedingung › « Offen: nicht gelesen », « Stunden: nicht gemessen », règles, « Gibt frei: Bahnhof 2 » | fiche | `fiche.gen.json bed.*` | relevé | NG / statique | oui, mais contredit la couleur du pont (§6) |
| Zeile du catalogue (maison du catalogue, ou « Alles finden ») : titre, pille Art, « Fenster der App », « Kommt über », « Ausgelöst durch », « Heute zuständig », « Wer es bekommt », « Eine von 1535 Zeilen des Katalogs » | fiche | `p4-blatt.js:254-268 zeileMalen` (n'utilise **pas** `PL.app.blatt`) | maquette `katalog-1213.json` embarqué (`app-bauen.mjs` `dateien`) | **non** | non vérifié : copie du seed du 13.12, pas la lecture `zwilling_katalog_lesen` ; « 1535 » non filtré |
| Zeile › « Selbstständigkeit : Bereich … · Stufe N · … » | fiche Zeile | `p4-blatt.js:256 M.domStand` (`p2-motor.js:140-150`) | Stufe : `zwilling_selbststaendigkeit_lesen` (`p2-motor.js:52`) ; autopilote : `PL.schluessel` sur `PL_APP.karte` | partiel | non vérifié (« art » calculé par `motor-echt.gen.js`, copie du moteur) |
| Onglet « Einstellen » d'un bâtiment | fiche | `p4-blatt.js:276,288` → `appDaten.jsx:47-60` (`<Einstellen/>`, O5) | `zwilling_soll_lesen`, historie, `zwilling_selbststaendigkeit_lesen`, `zwilling_regler_lesen` (fristen, matrix), `netz_zwilling_verlauf` | oui | non vérifié (composant `einstellen/Einstellen.jsx` non lu) |
| Onglet « Einstellen » d'un élément non-bâtiment : réglages du relevé, valeurs | fiche | `p4-blatt.js:277,290` + `textOhneZahl` | liste `ZS_STELL` (relevé du code) ; valeurs `PL_APP.werte` sinon « nicht gelesen » (`p2-motor.js:51-52`) | partiel | valeurs oui ; liste non vérifiée |
| « Was läuft? » › « Läuft gerade » (nombre), « Vorgänge insgesamt », liste « X von Y Schritten » | panneau | `p1b-app.js:151-160` ← `laeuft.js:134, 262` | `ablaufGesten.liste()` (`quellen.js:35`) | oui | oui (même tri que « Läuft gerade » du Netz-Cockpit, `laeuft.js` en-tête) |
| « Was läuft? » › « Zusehen » (pas des dossiers en cours, 30 max) | panneau | `p1b-app.js:156` ← `laeuft.js:305` | idem | oui | oui |
| « Mein Platz » › Profil, « Kette der Stunde », « Bedingungen », « Schritte », « Abläufe » | panneau | `p1b-app.js:162-167` ← `laeuft.js:175-221` | `PROFIL_REGELKREISE`, V2 JSON / modèles lus | statique app + oui | oui |
| « Deine offenen Schritte · aus der App » (N, titres, « Schritt n von m », « Frist ») | panneau Mein Platz | `p1b-app.js:168-172` ← `appDaten.jsx:20-26,37` | lecteur O1 (`lesenAblaeufe`, dossiers) sinon `meinZwillingLesen` (la lecture de « Mein Zwilling ») | oui | oui |
| « Einstellen » (5e question) : Gesamt-Ziel, Ziel je Bahnhof, Stufe, « Alle … Einstellungen, nach Ort », « Von dir eingestellt » | panneau | `p6-seite.js:212-227 stellenF` (maquette) + `p1b-app.js:88-93 textOhneZahl` | valeurs `PL_APP.werte` ; liste `ZS_STELL` ; historique `MOTOR.v` (localStorage `app:planspiel-1215:motor`) | partiel | valeurs oui ; « Von dir eingestellt » = mémoire locale de l'appareil, pas le Verlauf de l'app |
| En-tête « Du bist Qualitätsmanagement / QM · aus deiner Anmeldung » | en-tête | `p6-seite.js:42 kopfMalen` (`PL.pname`) | profil : `verlaufAkteur().drole` (`PlanspielTor.jsx:152`) ; libellé : `adapter.js:30` | oui (profil) | libellé : non pour `qm` (« QM » vs `DROLE_LABEL` « Qualitätsmanagement », `lib/roles.js:42`) ; autres identiques |

## 3. Geschichten

| contenu (à l'écran) | où | lecteur | source réelle | branché ? | juste ? |
|---|---|---|---|---|---|
| « Geschichten, die zu dir führen » : titre + déclencheur (12 max) | Was läuft? | `p1b-app.js:157-158` ← `geschichten.js:213 lesenGeschichten` | V2 JSON, `drahtVorschlaege`, karte, `tagesbericht_draehte_lesen`, `zwilling_selbststaendigkeit_lesen`, `zwilling_regler_lesen`, `zwilling_katalog_stand` (`quellenLeser.js:150-151`) | oui | non vérifié en détail ; ces histoires ne sont **pas jouées** dans l'app (liste seulement) |
| Carte de départ : boutons « Rundgang » et « Der Regelkreis » | carte « Planspiel · So geht's » | `p6-seite.js:330` → `p5-spiel.js:273-280` | histoires de la maquette (`p5-spiel.js`) | **non** | voir lignes suivantes |
| « So liest du die Stadt » › « Hier hakt es: Bestätigt », « Der rote Bahnhof pulsiert: vor „Bestätigt“ warten gerade die meisten Stunden » | lecteur d'histoire | `p5-spiel.js:257-262 tourGeschichte` (+ `stOhneZahl`) | maquette (`M.ketteJetzt().engpass` sur l'Übungswelt) | **non** | **non** : goulot inventé, dit comme un fait |
| « Der Regelkreis » › « 2 · Messen » (« Bestätigt nicht gelesen · … »), « 3 · Vergleichen » (« Bei „Bestätigt“ … hier hakt es am stärksten »), « 4 · Vorschlagen » (Hebel + profil destinataire) | lecteur d'histoire | `p5-spiel.js:186-203 kreisGeschichte` | maquette : `M.ketteJetzt()` et `M.schleife()` (`p2-motor.js:160-166`, WELT = Übungswelt, horloge fixée au 14.12.) ; quantités → NG | **non** | **non** : la gare et le Hebel proposés viennent de l'Übungswelt |
| Pilules sur la carte pendant une histoire (« braucht dich », « dein Teil », « rot ») ; celles qui portent un chiffre sont masquées | carte | `p3-karte.js:386` (`ZST`, chiffre masqué en app) | maquette | **non** | non (posées sur des lieux choisis par la maquette) |
| Lumières, cartes, mains, éclairs animés (signes) | carte | `p3-karte.js:544-553 fx*` | maquette | non (décor animé) | sans valeur (signes) |

## 4. Signale

| contenu (à l'écran) | où | lecteur | source réelle | branché ? | juste ? |
|---|---|---|---|---|---|
| « Signale an dich » : nom du signal | Überblick | `p1b-app.js:178-180` ← `signale.js:371 lesenSignale` | 46 signaux `REGEL_ANKER` (`anker.js`) ; destinataires : `zwilling_katalog_stand` (`quellenLeser.js:70,128`) + karte + `rechtOderStandard` ; sous `concept:signale_v2_1216` : `planspielPlan()` | oui | non vérifié contre l'écran Entscheidungen |
| « Lohn · nur sichtbar » (signal protégé) | Überblick | `p1b-app.js:180` | `ZWILLING_GESCHUETZT` | statique app | oui |
| « Wer welches Signal bekommt: nicht gelesen. » / « Heute geht kein Signal an dich. » | Überblick | `p1b-app.js:180` | — | NG / oui | oui |
| « Meine Signale » d'un profil | fiche profil | `fiche.js:270` | catalogue lu | oui | oui |

## 5. Was-wäre

| contenu (à l'écran) | où | lecteur | source réelle | branché ? | juste ? |
|---|---|---|---|---|---|
| « Vertretung · <Profil> » : « vorher → nachher » (proposition) | onglet « Was wäre, wenn? » de toute fiche + question « Was wäre, wenn? » | `p1b-app.js:136-141 wennListe` ← `wasWaere.js:282-288` | `zwilling_regler_lesen.matrix` + `VERTRETUNG_VORSCHLAG` | oui | oui |
| « Hebel · <Ziel> » : effet « nicht gemessen » | idem | `wasWaere.js:289` (`hebelEintraege`) | `HEBEL`, `zieleDefinition` (+6 si `zwilling_messung_lesen`) | statique app | oui (l'app ne calcule pas l'effet d'un levier) |
| « Lohn » / « Machbarkeit » : « Bleibt grau. » | idem | `wasWaere.js:58-59, 290` | fixe | statique | oui |
| Effet d'un essai Soll / Frist / Stufe / Netz | — | `wasWaere.js:268-281` | `versuche` | jamais affiché | `leser.js:38` n'est appelé sans `versuche` (`appDaten.jsx:33`) → ces lignes n'existent pas dans l'app ; et la liste est la même pour chaque bâtiment (pas filtrée par élément) |

## 6. Étiquettes et décor de la carte

| contenu (à l'écran) | où | lecteur | source réelle | branché ? | juste ? |
|---|---|---|---|---|---|
| Noms des bâtiments-profils (« Einsatzleitung », « QM », …) | chips profils | `p1-daten.js:313` (`pname`, `adapter.js:30`) | maquette (table de noms) | non (copie) | oui sauf `qm` : « QM » ≠ `DROLE_LABEL` « Qualitätsmanagement » |
| Lignes courtes des profils (« plant und besetzt », « Projekte und ihr Ziel », « rechnet ab », …) | chips profils | `p1-daten.js:130-136,150` + `p1b-app.js:72-75 WORTE` | maquette (texte) | non | non vérifié (description) |
| « bleibt außen · ohne Link » + cadenas | chip Lohnbuchhaltung | `p3-karte.js:360` | fixe | statique | oui |
| Organes : « Sinne / misst, was ist », « Vorausschau », « Vorschläge », « Probe », « Hände », « Stimme », « Gedächtnis » | chips de l'anneau | `p1-daten.js:122-129` | maquette (concept) | non (texte) | description |
| « Stufe N von 5 » | chip Hände | `p3-karte.js:361` | — | masqué en app (`p1b-app.js:106`) | — |
| « Der Zwilling / Regler · vergleicht mit dem Ziel » | chip de la tour | `p3-karte.js:362` | fixe | statique | oui |
| « Kommunikation / Glocke · Chat · Josan · Entscheidungen » | chip | `p1-daten.js:137` | maquette (texte) | non | oui (description) |
| « Der Mitarbeiter / macht die Stunde », « SAKRA der Schicht / meldet das Team » | chips | `p1-daten.js:138-139`, `p1b-app.js:74` | maquette (texte) | non | description |
| **« Baustelle A », « Baustelle B », « Baustelle C » / « Baustellen A · B · C »** (+ grue, chantier dessiné) | trois chantiers sur l'île | `p1-daten.js:140,316` ; `p3-karte.js:365` | maquette (« erfunden ») | **non** | **non** : chantiers fictifs ; « (erfunden) » retiré du chip (`p1b-app.js:107`) mais **affiché dans l'infobulle** (`p6-seite.js:311-314`, `i.kurz`) |
| Noms des 8 ponts (« Person in Regel », « Person eingewiesen », « Fahrzeug und Fahrer », « Fahrt », « Unterkunft », « Material », « Kraftstoff », « System ») | chips Bedingung | `p1-daten.js:315` (`A.bedingungen()`) | maquette `daten.json` | non (copie) | oui : identiques à `stundenKette.js:44-51` |
| **Couleur des ponts, lampe, barrière fermée (jaune « offen » / vert « in Ordnung »)** et couleur du chip | 8 ponts | `p3-karte.js:95,325-326 brueckeStr` (`o.offen`) | maquette `daten.json` (offen 2,1,1,3,0,2,7,0) | **non** | **non** : 6 ponts jaunes en permanence ; le nombre est masqué (`p1b-app.js:108`), pas la couleur |
| « Die 8 Bedingungen » + « 8 » dessiné | rond-point des conditions | `p3-karte.js:346,369` | structure | statique | oui (`BEDINGUNGEN.length` = 8) |
| Sol : « Netz der Abläufe », « Katalog », « Fenster der App », « Zeit », « Werkstatt » (lignes chiffrées masquées) | chips | `p1-daten.js:143-147,320` | maquette (texte) | non | description |
| **Petits trains (8 « Dossiers unterwegs »)**, leur couleur rouge/jaune/vert, leur libellé d'accessibilité « Dossier: … · … » | devant les bâtiments | `p6-seite.js:39` → `p3-karte.js:529-534` ← `p5-spiel.js:349-358 dossiers` | maquette (relevé `dossier.*`) | **non** | **non** : dossiers inventés montrés comme des dossiers en route |
| **Libellés des arcs** au clic d'un bâtiment et dans « Mein Platz » : « liefert · 2 offen », « 7 offen », « 69 Std. fehlen », « gemessen · 211,5 Std. », « Ziel 85 % », « gibt weiter · 4 », « 12 Meldungen », « hält „Geplant“ », « Stufe 2 von 5 » | arcs sur la carte | `p6-seite.js:57-108 bezuegeVon` (+ `fragenKarte` l.109-113) → `p3-karte.js:508-519 bezuege` | maquette : `A.bedingungen().offen`, `M.ketteJetzt()` (Übungswelt ; Ziel = valeurs de départ ou essais locaux `MOTOR.w`, `p2-motor.js:109-116`), `A.ablaeufe()`, `PL.austausch` (copie du catalogue) ; seule « Stufe » est lue | **non** (sauf Stufe) | **non** : aucun filtre de chiffres sur les arcs (`wortSauber` ne retire pas les nombres) |
| Hauteur des bâtiments-profils, maisons (une par élément / ligne de catalogue), infobulle « Zeile des Katalogs · Viertel … » | carte | `p3-karte.js:86,89,150-158` ; `p6-seite.js:311-314` | maquette (`katalog-1213.json`, relevé) | non (copie) | non vérifié (copie du 13.12) |
| Titre « Mein Zwilling · Planspiel / Dein Betrieb als Stadt », 5 questions, boutons « Alles finden », « Ganze Stadt », « Vollbild » | en-tête / barre | `p6-seite.js:15-18, 49-50` | fixe | statique | oui |

## 7. Hilfe

| contenu (à l'écran) | où | lecteur | source réelle | branché ? | juste ? |
|---|---|---|---|---|---|
| « Planspiel · So geht's » : « Tippe ein Gebäude an … » | carte de départ (première visite) | `p6-seite.js:330` | fixe ; mémoire `app:planspiel-1215:seite` | statique | oui (mais ses deux boutons lancent des histoires maquette, §3) |
| « Zeichen » : « Pulsierender Bahnhof · hier hakt es », « Brücke mit Schranke · grün in Ordnung, gelb offen », « Kleiner Zug · ein Dossier », … (13 signes) | légende repliable | `p6-seite.js:43-48` | fixe | statique | le texte est juste, mais **les signes qu'il explique sont pilotés par la maquette** (§1, §6) |
| Infobulle « Dossier unterwegs · antippen », « Baustein im Viertel … », « Lohn · bleibt außen » | survol | `p6-seite.js:311-315` | relevé / maquette | non | cf. trains et chantiers |
| « In der App: nicht gelesen. », « Für dein Profil: nichts gelesen. », « Gerade läuft nichts, oder es wurde nicht gelesen. » | fiches / panneaux | `p1b-app.js:65, 140, 159` | — | NG | oui |
| Le vocabulaire de la ville (« Kreislauf », « knappste Stelle », « offene Stelle », « Wartezeit », « Herkunft »…) | tout texte | `p1b-app.js:14-17 VOKAB`, `p1b-app.js:38-45 wortSauber` | — | appliqué | oui, mais ne touche ni les chiffres ni les noms de lieux |
| Nettoyage du relevé (chiffres de l'Übungswelt → « nicht gelesen ») | fiches | `lesen/hilfe/ficheSaeubern.js:21-48` (à la génération et à la lecture, `fiche.js:52-54`) | — | appliqué | oui pour les fiches ; ne couvre ni la carte, ni les arcs, ni la fiche Zeile de la maquette |

---

## Encore maquette (à brancher ou retirer)

Données inventées (Übungswelt `daten.json`, relevé `dossier.*`, copie `katalog-1213.json`) qui **atteignent encore l'écran dans l'app** :

1. **Couleur des 7 gares, anneau pulsant sur « Bestätigt », lumière du Kreislauf** — `p3-karte.js:305-307, 557-558` ; source `daten.json`
   (`kette.engpass = 3`, g3 verlust 69, g4-g7 non mesurés) via `p2-motor.js:104-123`.
   **Lecture existante** : `PL_APP.lesen.regelkreis` — `rk.engpass` (`regelkreis.js:185`) et `rk.ist.glied.N.gemessen` (`regelkreis.js:195`),
   déjà lus et déjà utilisés par le chip de la même gare. À brancher dans `bahnhofStr` et `kreisBauen` (ou gris si non lu).
2. **Couleur / barrière des 8 ponts et des chips de Bedingung** — `p3-karte.js:95, 325-326` ; `daten.json` offen = 2,1,1,3,0,2,7,0.
   **Lecture existante** : `leitstandRechnen(...).bed` (`bedingungenMessen`, `stundenKette.js:291-310`), déjà calculé dans `ketteAus`
   (`quellenLeser.js:88`) mais **avec `faelle = []`** : il faut les Fälle que le Leitstand reçoit (prop `faelle` de `LeitstandPremiumAnsicht`,
   `LeitstandPremium.jsx:104,123`). Sans elles : pont gris « nicht gemessen ».
3. **Les 8 petits trains + leurs fiches « Vorgang · … / Stand (Code): wartet / Grund: … »** — `p6-seite.js:39`, `p3-karte.js:529-534`,
   `p5-spiel.js:349-358`, `fiche.gen.json dossier.*`.
   **Lecture existante** : `PL_APP.lesen.laeuft` entrées `art: "laeuft"` (`laeuft.js:134`, sur `ablaufGesten.liste()`), ou
   `PL_APP.lesen.ablaeufe` (`ablaeufe.js:183`). Sinon : retirer les trains dans l'app.
4. **Trois chantiers « Baustelle A / B / C »** (dessin, chips, fiche, infobulle « (erfunden) ») — `p1-daten.js:140, 316`, `p3-karte.js:365`,
   `p6-seite.js:313`. **Lecture existante** : `leitstandRechnen(...).kette.glieder[].jeProjekt` (projets réels, affichés par
   `LeitstandPremium.jsx:71`) — mais nommer un projet réel sur la carte est une décision ; sinon retirer les trois chantiers.
5. **Libellés des arcs** (« liefert · N offen », « N offen », « N Std. fehlen », « gemessen · X Std. », « Ziel X % », « gibt weiter · N »,
   « N Meldungen ») — `p6-seite.js:57-108`, `p3-karte.js:508-519`. **Lectures existantes** : Ist → `rk.ist.glied.N` ; Ziel →
   `PL_APP.werte["soll.glied.N"]` ; offen → point 2 ; « gibt weiter » → modèles lus (`fiche.js:259 passiertProfil`) ; « Meldungen » → catalogue
   lu (`zwilling_katalog_lesen`). Au minimum : passer `z.text` par `PL.app.ohneZahl` dans l'app.
6. **Histoires « So liest du die Stadt » et « Der Regelkreis »** (carte de départ) : goulot « Bestätigt », Hebel et profil destinataire,
   pilules — `p5-spiel.js:186-203, 257-270`, `p2-motor.js:160-166`. **Lectures existantes** : `rk.engpass` + leviers `wasWaere.js`
   (`hebelEintraege`, `HEBEL`/`zielHebel`). Sinon : retirer « Der Regelkreis » de la carte de départ et l'étape « Hier hakt es » du Rundgang.
7. **Fiche d'une ligne du catalogue** (maison du catalogue, « Alles finden ») : rendu maquette `p4-blatt.js:254-268` sur la copie
   `katalog-1213.json`, « Eine von 1535 Zeilen » non filtré. **Lecture existante** : la fiche O7 `fiche.js:149-166 zeileFiche`, qui lit
   `zwilling_katalog_lesen` — faire passer `zeileMalen` par `PL.app.blatt("kat:<id>")`.
8. **Libellé « QM »** (bâtiment, en-tête, panneaux maquette) — `adapter.js:30`. **Lecture existante** : `DROLE_LABEL` (`lib/roles.js:42`),
   déjà transmis (`quellen.profilNamen`).
9. **Liste « Einstellen » et « Von dir eingestellt »** (5e question) — `p6-seite.js:212-227` : liste du relevé `ZS_STELL`, historique en
   localStorage. **Lecture existante** : le composant O5 (`appDaten.jsx:47-60`) et le Verlauf de la Steuerung ; sinon retirer « Von dir
   eingestellt » dans l'app.
10. **Maisons / hauteur des profils / infobulles** sur la copie `katalog-1213.json` — `p3-karte.js:86,150-158`. **Lecture existante** :
    `katalogLesen()` (déjà dans `q.katalog`). Décor, priorité basse.

Non maquette mais faux à l'écran (même lot de corrections) :
- ~~Fiche Bahnhof « Gemessen » toujours « nicht gemessen »~~ : **corrigé en bab6b8269b** (la fiche reçoit la chaîne du Leitstand).
- **« Was wäre, wenn? »** identique pour tous les bâtiments et sans les essais (`versuche` jamais passé, `leser.js:38`).
- **Chip « Ziel »** : seul le Ziel réglé par la Leitung ; le Ziel dérivé du Leitstand (`modell.js:28`) manque.

Pas de source dans l'app → retirer ou « nicht gemessen » : aucune des données ci-dessus n'est sans lecture possible ; seuls les chantiers
(point 4) demandent une décision (projet réel nommé sur la carte, ou rien).
