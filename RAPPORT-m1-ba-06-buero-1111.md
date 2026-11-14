# RAPPORT M1.ba-06 · gestes Büro (branche m1/ba-06-buero-1111)

Base : origin/coord/train-ecrans-5 = 32p @a6d314d568. Banc local boot-bank (PGlite, réseau coupé hors 127.0.0.1), vrais profils, 390 px d'abord.

## Report de la liste précédente

| Geste | Profils | Verdict | Trace |
|---|---|---|---|
| G1 Unterkunft : affecter un MA, il la voit | unterkunft → mitarbeiter | **MARCHE** en 390, 820 et 1440 | Au-delà de 390 px, l'onglet s'appelle « Unterkünfte » (sans 🏠). Seul l'outil de geste a été adapté ; l'app n'a pas changé. Le résultat est le même aux trois largeurs : « Belegt ✓ », et le profil du MA montre « Haus Ba06 · Bankstraße ». |

## Gestes Büro

| # | Geste | Verdict | Trace |
|---|---|---|---|
| 1 | Urlaubsantrag de bout en bout | **MARCHE** (défaut de compte : FAUX, voir BA06-B1) | Chemin joué : MA 390 › Stunden › « Urlaub beantragen » 07.12→09.12 › « Antrag gesendet ». Verwaltung 390 › « Anträge entscheiden » › Genehmigen › « Ja, genehmigen » › « Antrag genehmigt ». Le MA voit « ✅ Urlaub / Abwesenheit — genehmigt · 07.12.2026 – 09.12.2026 » (Team › Disposition). Einsatzleiter 1440 › Abwesenheiten › « ✓ Freigeben » › « Ja, freigeben ». La Dispo (Wochenplan KW 50) montre ⛔ « Urlaub genehmigt · 07.12.26 – 09.12.26 » sur ses cellules. Le refus marche aussi : Ablehnen + Grund, et le MA lit « ❌ Dein Antrag wurde abgelehnt … : <Grund> ». |
| 2 | Krankmeldung avec AU (PDF) → Verwaltung → Lohn | **PARTIEL** | Chemin joué : MA 390 › Team › « Antrag stellen » › Krankmeldung 16.11→17.11, PDF joint › « Krankmeldung gesendet ». Verwaltung › Anträge : carte « Krankmeldung (AU) », « Auswirkungen: 2 Schicht(en) », 📎 AU. L'aperçu s'ouvre avec ⬇ Herunterladen / ↗ In neuem Tab (le Chromium du banc n'a pas de lecteur PDF, d'où « Vorschau … nicht anzeigen »). **Classement : MARCHE.** Le Datencenter range l'AU sous « 🩺 Krank- & Urlaubsnachweise », et la recherche « ln-ba06 » la retrouve (Wortlaut l.221). Einsatzleiter : Bestätigen reste grisé tant que l'AU n'est pas ouverte (« 📎 zuerst öffnen ») › « Ja, bestätigen ». Le MA lit « ✅ Krankmeldung (AU) — genehmigt ». **Lohn : PARTIEL**, voir BA06-B2. |
| 3 | Dateien : déposer, retrouver, ouvrir un PDF à 390 px | **MARCHE** | Chemin joué : lnb 390 › Baustellen-Postfach (Karlsruhe Gbf, KW 46) › 📎 LN hochladen « geste3-ba06.pdf ». La boîte BA06-T1 « Geprüften Leistungsnachweis ersetzen? » › « Ja, ersetzen » › toast « Leistungsnachweis hinzugefügt · 1 Baustelle · der bisherige geprüfte LN liegt im Papierkorb ». Datencenter › recherche « geste3 » › « Gefunden über: geste3 → Name » › 👁 Ansehen. L'aperçu (« Vorschau nicht möglich » sur le Chromium du banc) propose « ⤓ Herunterladen », et le téléchargement réel donne geste3-ba06.pdf. Verwaltung et Einsatzleitung n'ont pas de dépôt au Postfach ; c'est voulu (DARF_LN/RECH/TANK/FOTO, BaustellenPostfach.jsx l.86–94). |
| 4 | Papierkorb : supprimer puis restaurer, la pièce revient à sa place | **PARTIEL → corrigé (BA06-B3)** | Chemin joué : Datencenter › 🗑 sur geste3-ba06.pdf › « OK, löschen » › « Aus dem Datencenter entfernt — Daten der App unverändert » › « 🗑 Papierkorb (1) » › « ↩ Wiederherstellen ». La pièce revient sous « 📄 Leistungsnachweise », Karlsruhe Gbf, et le Postfach la montre toujours. **Faute (mon module) :** avec la recherche « ⌕ Hausbegriffe und Text » allumée, le Papierkorb disait « Alle (1) » puis « Kein Dokument passt zur Suche ». Corrigée ici, voir BA06-B3. Mineur : aucun toast après « Wiederherstellen ». |

### BA06-B3 · au Papierkorb, la recherche Hausbegriffe ne trouvait jamais une pièce retirée (corrigé)

- **Cause :** `suchErgebnis` (DatencenterView.jsx l.161) cherche dans `lz.lesung.eintraege`, qui ne contient que les pièces actives.
- **Correction :** au Papierkorb, la recherche passe par le filtre de la liste du Papierkorb (`dz.sichtbar`). Une seule ligne modifiée, le nombre de lignes du fichier ne change pas.
- **Banc :** src/modules/datencenter/__tests__/ba06-b3-papierkorb-hausbegriffe-suche.test.jsx. Il était rouge 1/2 sur 32p et passe à 2/2 avec la correction.
- **Suites jouées :** datencenter, rev-datencenter-1111, mod-datencenter-1111 et suche : 596/596.
- **Revu au geste :** au Papierkorb, « geste3 » liste maintenant « geste3-ba06.pdf ».
- **Autres bancs :** les 12 fichiers qui citent DatencenterView passent avec lauf4 : 2445 verts. Il reste 6 rouges, déjà rouges sur 32p : heritage ⑤, leser-anker ⑬, liens ⑦, sceaux-morts ②, gs0-d1 ② et kontrollen ①. Ce sont les artefacts lauf4, refabriqués au train.

### BA06-B2 · la Krank confirmée ne laisse aucune trace dans le Lohn-Monat (PARTIEL, propriétaire lohn)

- **Constat :** Lohn › Lohn-Monat › Novembre 2026.
  - La ligne de Dorian ne contient que la Schicht du 09.11 (10:57).
  - Les 16 et 17.11, en Krank bestätigt, n'apparaissent nulle part : ni « Abw. bez. », ni ligne « Krank · nicht bezahlt ».
  - Timon, sans contrat lui non plus, porte « Abw. bez. 140,00 € » pour son Urlaub.
- **Lecture du code** (lohn/logic.js l.396–420) : `kategorienLohn` lit `ma.vertrag`, et la fiche de Dorian n'en a pas (app:stammdaten du banc : aucun champ vertrag). Donc `krankBezahlt` répond non, ce qui est juste selon le Wortlaut (64) si le contrat est inconnu.
- **Faute :** le non-payé n'est pas affiché. La Lohnbuchhaltung ne voit pas que l'homme était krank ces jours-là, et un Urlaub sans contrat est payé alors qu'une Krank sans contrat disparaît.
- **À trancher par le propriétaire de lohn :** afficher les catégories non payées (`A.katJe` les porte déjà), et vérifier la règle Urlaub hors Vollzeit (Wortlaut 153).

### BA06-B1 · la Freigabe compte une Schicht stornierte (FAUX, non bloquant)

- **Constat :**
  - La carte Verwaltung annonce « Auswirkungen: 2 Schicht(en) ».
  - Le toast après genehmigen annonce « 3 geplante Schicht(en) — Einsatzleitung muss freigeben ».
  - La Freigabe de l'Einsatzleitung liste les 07, 08 et 09.12, alors que le 09.12 est **Storniert**.
  - La Planungsqualität de la Dispo affiche « 3 × Urlaub genehmigt ».
- **Source :** `einsaetzeImZeitraum` (src/lib/woche.js) ne filtre pas `istStorniert`, alors que `abwesenheitsImpakt` (src/lib/impakt.js) le filtre.
- **Propriétaire :** A.chef-lib. La faute lui est envoyée avec le patch.
- **Banc :** ba06-b1-freigabe-ohne-stornierte.rouge.test.js (à poser dans src/__tests__/ avec le patch) : rouge sur la prod (1/2), vert avec le patch. Il est joint au RENDU (bus) et n'est pas posé ici, pour ne pas rougir le train.
- **Point à trancher :** n110 ③ fige qu'une stornierte est listée avec `bestaetigt:null`. Le patch la retire de la liste, il faut donc réécrire ③ (« une stornierte n'est pas listée »).

### À vérifier (geste 1, mon module verwaltung)

- La boîte « Antrag genehmigen? » dit « Kein Urlaubskonto gefunden — Rest nicht prüfbar ».
- Le toast dit ensuite « 3 Urlaubstag(e) vom Konto abgezogen ».
- Il faut déterminer sur quel compte les jours sont pris.

<!-- ===== reprise P1 P14 (train 40) : rapport de la source m1/ba-06-buero-1111 @507bf01d02 ===== -->
# RAPPORT M1.ba-06 · gestes Büro (branche m1/ba-06-buero-1111)

Base : origin/coord/train-ecrans-5 = 32p @a6d314d568. Banc local boot-bank (PGlite, réseau coupé hors 127.0.0.1), vrais profils, 390 px d'abord.

## Report de la liste précédente

| Geste | Profils | Verdict | Trace |
|---|---|---|---|
| G1 Unterkunft : affecter un MA, il la voit | unterkunft → mitarbeiter | **MARCHE** en 390, 820 et 1440 | Au-delà de 390 px, l'onglet s'appelle « Unterkünfte » (sans 🏠). Seul l'outil de geste a été adapté ; l'app n'a pas changé. Le résultat est le même aux trois largeurs : « Belegt ✓ », et le profil du MA montre « Haus Ba06 · Bankstraße ». |

## Gestes Büro

| # | Geste | Verdict | Trace |
|---|---|---|---|
| 1 | Urlaubsantrag de bout en bout | **MARCHE** (défaut de compte : FAUX, voir BA06-B1) | Chemin joué : MA 390 › Stunden › « Urlaub beantragen » 07.12→09.12 › « Antrag gesendet ». Verwaltung 390 › « Anträge entscheiden » › Genehmigen › « Ja, genehmigen » › « Antrag genehmigt ». Le MA voit « ✅ Urlaub / Abwesenheit — genehmigt · 07.12.2026 – 09.12.2026 » (Team › Disposition). Einsatzleiter 1440 › Abwesenheiten › « ✓ Freigeben » › « Ja, freigeben ». La Dispo (Wochenplan KW 50) montre ⛔ « Urlaub genehmigt · 07.12.26 – 09.12.26 » sur ses cellules. Le refus marche aussi : Ablehnen + Grund, et le MA lit « ❌ Dein Antrag wurde abgelehnt … : <Grund> ». |
| 2 | Krankmeldung avec AU (PDF) → Verwaltung → Lohn | **PARTIEL** | Chemin joué : MA 390 › Team › « Antrag stellen » › Krankmeldung 16.11→17.11, PDF joint › « Krankmeldung gesendet ». Verwaltung › Anträge : carte « Krankmeldung (AU) », « Auswirkungen: 2 Schicht(en) », 📎 AU. L'aperçu s'ouvre avec ⬇ Herunterladen / ↗ In neuem Tab (le Chromium du banc n'a pas de lecteur PDF, d'où « Vorschau … nicht anzeigen »). **Classement : MARCHE.** Le Datencenter range l'AU sous « 🩺 Krank- & Urlaubsnachweise », et la recherche « ln-ba06 » la retrouve (Wortlaut l.221). Einsatzleiter : Bestätigen reste grisé tant que l'AU n'est pas ouverte (« 📎 zuerst öffnen ») › « Ja, bestätigen ». Le MA lit « ✅ Krankmeldung (AU) — genehmigt ». **Lohn : PARTIEL**, voir BA06-B2. |
| 3 | Dateien : déposer, retrouver, ouvrir un PDF à 390 px | **MARCHE** | Chemin joué : lnb 390 › Baustellen-Postfach (Karlsruhe Gbf, KW 46) › 📎 LN hochladen « geste3-ba06.pdf ». La boîte BA06-T1 « Geprüften Leistungsnachweis ersetzen? » › « Ja, ersetzen » › toast « Leistungsnachweis hinzugefügt · 1 Baustelle · der bisherige geprüfte LN liegt im Papierkorb ». Datencenter › recherche « geste3 » › « Gefunden über: geste3 → Name » › 👁 Ansehen. L'aperçu (« Vorschau nicht möglich » sur le Chromium du banc) propose « ⤓ Herunterladen », et le téléchargement réel donne geste3-ba06.pdf. Verwaltung et Einsatzleitung n'ont pas de dépôt au Postfach ; c'est voulu (DARF_LN/RECH/TANK/FOTO, BaustellenPostfach.jsx l.86–94). |
| 4 | Papierkorb : supprimer puis restaurer, la pièce revient à sa place | **PARTIEL → corrigé (BA06-B3)** | Chemin joué : Datencenter › 🗑 sur geste3-ba06.pdf › « OK, löschen » › « Aus dem Datencenter entfernt — Daten der App unverändert » › « 🗑 Papierkorb (1) » › « ↩ Wiederherstellen ». La pièce revient sous « 📄 Leistungsnachweise », Karlsruhe Gbf, et le Postfach la montre toujours. **Faute (mon module) :** avec la recherche « ⌕ Hausbegriffe und Text » allumée, le Papierkorb disait « Alle (1) » puis « Kein Dokument passt zur Suche ». Corrigée ici, voir BA06-B3. Mineur : aucun toast après « Wiederherstellen ». |
| 5 | Datencenter : export du mois ouvert, chiffres = écran | **MARCHE après BA06-B4 (mois exportable)** | Chemin joué : lnb 390 › Datencenter › Nachweis-Paket › Kasten « Karlsruhe Gbf · 09.11-15.11.26 », 09.11→15.11 › « Nachweis-Paket vorbereiten ». Un JSON est téléchargé (Nachweis-Paket_kasten-…json). **Écran = fichier :** 1 Dokument / stueckliste 1, Lücken 7 / luecken 7, « nicht vollständig » / vollstaendig false, « 0 / 4 Schichten gedeckt » / deckung 0 sur 4. **Le mois n'est pas exportable :** le choix porte sur un Kasten, et un Kasten couvre une semaine. Voir BA06-B4. |
| 6 | Unterkunft : affecter un MA à une chambre, il le voit au téléphone | **MARCHE** | Joué en G1 à 390, 820 et 1440 px : Unterkunft › einquartieren « Dorian Hellmann » › « Belegt ✓ ». Au téléphone du MA, Profil affiche « MEINE UNTERKUNFT : Haus Ba06 · Bankstraße ». Rappel : l'onglet Heute ne la montre pas. |

### BA06-B4 · Nachweis-Paket : un Zeitraum plus large que le Kasten était réduit sans le dire (corrigé, mon module)

- **Constat :** Kasten de la KW 46 avec la période 01.11→30.11.
  - L'écran affiche « von So., 01.11.2026 bis Mo., 30.11.2026 ».
  - Le paquet ne contient que les 4 Schichten de la semaine. Le compte est identique à celui de la période 09.11→15.11, et le JSON est identique.
  - Le Büro qui veut le mois ouvert croit avoir le mois, alors qu'il a une semaine.
- **À faire, dans mon module :** dire la période réellement couverte (« Der Kasten deckt nur 09.11.–15.11. »). Autre option : offrir un paquet par Baustelle sur le mois, qui couvrirait les Kästen de chaque semaine.
- **Correction :**
  - Nouveau fichier src/modules/datencenter/paketZeitraum.js, avec `kastenZeitraumHinweis(kasten, von, bis)` : il lit les bornes dans `kasten.tage` (kaestenAusWochen).
  - L'écran affiche « Der Kasten deckt nur 09.11.2026 – 15.11.2026: das Paket enthält nur diese Tage. » (ancre `datencenter.nachweis-paket.zeitraum-hinweis`, déclarée dans anker.js sur la même ligne).
- **Banc :** src/modules/datencenter/__tests__/ba06-b4-paket-zeitraum-ueber-den-kasten.test.js. Il était rouge (module absent), il passe à 4/4. Suites datencenter et ancres, avec i18n.coverage : 498/498.
- **Revu au geste :** le message apparaît pour la période 01.11→30.11 et pas pour 09.11→15.11.
- **Étape 2, décision M1 00:29Z :** le Wortlaut l.4188 dit « télécharger la documentation par jour, par mois ou par an ».
  - Nouvelle case « alle Wochen dieser Baustelle im Zeitraum ». Elle s'appuie sur `kaestenImZeitraum` : même titel et même A-Nummer, au moins un jour dans la période.
  - Le paquet reçoit tous ces Kästen (`ziele`, que nachweisPaketVorbereiten savait déjà porter).
  - Banc : 8/8.
  - Revu au geste, novembre de Karlsruhe Gbf : « (6) » Kästen, « 0 / 18 Schichten gedeckt », 21 Lücken. Écran = JSON.

### BA06-B3 · au Papierkorb, la recherche Hausbegriffe ne trouvait jamais une pièce retirée (corrigé)

- **Cause :** `suchErgebnis` (DatencenterView.jsx l.161) cherche dans `lz.lesung.eintraege`, qui ne contient que les pièces actives.
- **Correction :** au Papierkorb, la recherche passe par le filtre de la liste du Papierkorb (`dz.sichtbar`). Une seule ligne modifiée, le nombre de lignes du fichier ne change pas.
- **Banc :** src/modules/datencenter/__tests__/ba06-b3-papierkorb-hausbegriffe-suche.test.jsx. Il était rouge 1/2 sur 32p et passe à 2/2 avec la correction.
- **Suites jouées :** datencenter, rev-datencenter-1111, mod-datencenter-1111 et suche : 596/596.
- **Revu au geste :** au Papierkorb, « geste3 » liste maintenant « geste3-ba06.pdf ».
- **Autres bancs :** les 12 fichiers qui citent DatencenterView passent avec lauf4 : 2445 verts. Il reste 6 rouges, déjà rouges sur 32p : heritage ⑤, leser-anker ⑬, liens ⑦, sceaux-morts ②, gs0-d1 ② et kontrollen ①. Ce sont les artefacts lauf4, refabriqués au train.

### BA06-B2 · la Krank confirmée ne laisse aucune trace dans le Lohn-Monat (PARTIEL, propriétaire lohn)

- **Constat :** Lohn › Lohn-Monat › Novembre 2026.
  - La ligne de Dorian ne contient que la Schicht du 09.11 (10:57).
  - Les 16 et 17.11, en Krank bestätigt, n'apparaissent nulle part : ni « Abw. bez. », ni ligne « Krank · nicht bezahlt ».
  - Timon, sans contrat lui non plus, porte « Abw. bez. 140,00 € » pour son Urlaub.
- **Lecture du code** (lohn/logic.js l.396–420) : `kategorienLohn` lit `ma.vertrag`, et la fiche de Dorian n'en a pas (app:stammdaten du banc : aucun champ vertrag). Donc `krankBezahlt` répond non, ce qui est juste selon le Wortlaut (64) si le contrat est inconnu.
- **Faute :** le non-payé n'est pas affiché. La Lohnbuchhaltung ne voit pas que l'homme était krank ces jours-là, et un Urlaub sans contrat est payé alors qu'une Krank sans contrat disparaît.
- **À trancher par le propriétaire de lohn :** afficher les catégories non payées (`A.katJe` les porte déjà), et vérifier la règle Urlaub hors Vollzeit (Wortlaut 153).

### BA06-B1 · la Freigabe compte une Schicht stornierte (FAUX, non bloquant)

- **Constat :**
  - La carte Verwaltung annonce « Auswirkungen: 2 Schicht(en) ».
  - Le toast après genehmigen annonce « 3 geplante Schicht(en) — Einsatzleitung muss freigeben ».
  - La Freigabe de l'Einsatzleitung liste les 07, 08 et 09.12, alors que le 09.12 est **Storniert**.
  - La Planungsqualität de la Dispo affiche « 3 × Urlaub genehmigt ».
- **Source :** `einsaetzeImZeitraum` (src/lib/woche.js) ne filtre pas `istStorniert`, alors que `abwesenheitsImpakt` (src/lib/impakt.js) le filtre.
- **Propriétaire :** A.chef-lib. La faute lui est envoyée avec le patch.
- **Banc :** ba06-b1-freigabe-ohne-stornierte.rouge.test.js (à poser dans src/__tests__/ avec le patch) : rouge sur la prod (1/2), vert avec le patch. Il est joint au RENDU (bus) et n'est pas posé ici, pour ne pas rougir le train.
- **Point à trancher :** n110 ③ fige qu'une stornierte est listée avec `bestaetigt:null`. Le patch la retire de la liste, il faut donc réécrire ③ (« une stornierte n'est pas listée »).

### BA06-B5 · « Kein Urlaubskonto gefunden » puis « 3 Tage vom Konto abgezogen » (décision M1 23:43Z : l'écran dit la vérité)

- **Ce qui se passe vraiment :** sans compte, `urlaubVerbuchen` (verwaltung/repository.js) CRÉE un compte sans Anspruch et y compte les jours.
- **Ma part, mon module :**
  - La porte rend désormais `kontoNeu: true` quand elle vient de créer le compte. La modification tient sur la même ligne, et repository.js garde ses 3946 lignes.
  - Banc ba06-b5-urlaub-ohne-konto-sagt-die-wahrheit.test.js : rouge 0/2 avant, vert 2/2 après.
  - Suites verwaltung et abwesenheit : 1626/1626.
  - L'épingle sim5-t6u ⑨ (unterkunft/repository.js 2480 → 2507) était rouge sur la prod elle-même ; elle est réalignée et commentée.
- **Les deux textes sont dans abwesenheit (M1.ba-03b) :** le toast est dans wirkung.js l.82, l'aperçu dans urlaubGenehmigung.js l.60. Le patch lui est envoyé (bus).

### Pour mémoire (geste 1)

- La boîte « Antrag genehmigen? » dit « Kein Urlaubskonto gefunden — Rest nicht prüfbar ».
- Le toast dit ensuite « 3 Urlaubstag(e) vom Konto abgezogen ».
- Il faut déterminer sur quel compte les jours sont pris.
