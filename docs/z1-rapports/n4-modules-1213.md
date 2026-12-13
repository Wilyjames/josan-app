# Rapport N4 — modules (audits app-A-1213 et app-B-1213, MOYEN et BAS)

Branche : `z1/n4-modules-1213` (partie de `z1/zwilling-fusion-1213` @ 43fec33572).
Chaque point corrigé a son banc dans `src/__tests__/n4-modules-1213/`. Chaque banc a été lancé **contre l'ancien code** (fichiers de la base remis le temps du lancement) : il est **rouge avant** et **vert après**.

## 1. Constats corrigés

| audit | sévérité | constat | correction (fichier:ligne) | sha | banc (rouge avant → vert après) |
|---|---|---|---|---|---|
| A | MOYEN | useUrlaubVorschau : Rest calculé sans les jours de bureau (`sGet(..., [])`, catch muet) | `src/modules/abwesenheit/useUrlaubVorschau.js:28-38` (`buero` = `null` tant que non lu, `sGetStand`, « ungelesen » si la lecture tombe → `art: "nichtGelesen"`) ; `urlaubGenehmigung.js:63` (« Rest nicht gelesen — die Bürotage konnten nicht geladen werden ») ; `UrlaubGenehmigungZeile.jsx:9` (en orange) | a5ed5a680b | `a-urlaub-vorschau-buero.test.js` (2 rouges → 4 verts) |
| A | MOYEN | cloches Urlaub/Krank tombées en silence (wirkung.js:101, 127, 145, 163) | `src/modules/abwesenheit/wirkung.js:38-52` (`glockeGesendet` : console.warn + `sage("⚠ Benachrichtigung an <die Einsatzleitung / die Verwaltung / das Lohnbüro> nicht gesendet — bitte direkt Bescheid geben", "warn")`), branché aux 4 cloches | 7bb710d592 | `a-glocken-krank-urlaub.test.js` (6 rouges → 7 verts) |
| A | MOYEN | Krankmeldung aus Durchführung : cloche Verwaltung tombée en silence (ausDurchfuehrung.js:45) | `ausDurchfuehrung.js:39-46` (`benachrichtigt: false`) → `durchfuehrung/repository.js:352` (remonte) → `DurchfuehrungBoard.jsx:243` et `Zeiterfassung.jsx:406` (avertissement à l'écran) ; texte dans `abwesenheit/krankDfTexte.js` (sans dépendance) | 7bb710d592 | idem |
| A | MOYEN | champs natifs datetime-local / time (Gespräch ×2, Sonstige, Arbeitsunfall, Zeiterfassung vue bureau) | nouveau `src/components/DatumZeitFeld.jsx` (DatumFeld + ZeitFeld, même contrat `JJJJ-MM-TTTHH:MM`, moitié manquante en erreur) ; `GespraechTerminDialog.jsx:48,51`, `GespraechTermin2Dialog.jsx:66,69`, `SonstigeAntraegeBereich.jsx:427`, `ArbeitsunfallMelden.jsx:98`, `Zeiterfassung.jsx:1131` (`IstFeld = ZeitFeld` dans toutes les vues) | f4eedbc0ef | `ab-champs-natifs-date-heure.test.jsx`, `ab-datum-zeit-feld-wert.test.jsx` |
| A | BAS | carte Profil « Aufgaben zuweisen » lue dans `DISPO_ALLOW` au lieu de la matrice | `src/modules/dispoteam/komm/KommRubriken.jsx:282` (`ansichtenVon(d).includes("todosall")`) | 65b61a972a | `a-komm-profil-todosall.test.js` (rouge → vert) |
| A | remarque | GfLeitlinien : champs éteints sans motif | `src/modules/koordination/components/GfLeitlinien.jsx:57,61` (title « Nur die Geschäftsführung kann das ändern ») | 5a082c6bd5 | `b-bas-texte-bruts.test.jsx` |
| B | MOYEN | Kraftstoff : Durchführung non lue → remboursements disparus sans message | `src/modules/kraftstoff/components/KraftstoffLeitstand.jsx:17,91,155,163,170` (lecture tombée : badge « — » nommé + « Durchführung nicht gelesen — Rückzahlungsfälle unvollständig », Postfach `rueckFaelle = null` = « nicht geladen » ; en cours de lecture : aucun chiffre incomplet). Même nombre de lignes (des docs générés citent ce fichier). | b9c99e3bc8 | `b-kraftstoff-durchfuehrung-ungelesen.test.jsx` (3 rouges → 5 verts) |
| B | MOYEN | TeamFahrzeuge : message brut + équipe vide au chargement | `src/modules/fuhrpark/components/TeamFahrzeugeAnsicht.jsx:23-28` (`LeseFehlerHinweis` « Fahrzeuge des Teams konnten nicht geladen werden … » + « Erneut laden » ; « Wird geladen … ») | ade9adccb2 | `b-team-fahrzeuge-zustand.test.jsx` (2 rouges → 3 verts) |
| B | MOYEN | veilleur Unterkunft agit sans les Fahrgemeinschaften lues | `src/modules/unterkunft/pruefung.js:281-285, 840` (prémisses `fahrgemeinschaften` / `fg-vorschlaege`, `fgGelesen`) ; `UnterkunftWaechter.jsx:134-137` (`null` si pas `isSuccess` ou Lesefehler-Stand), `:154` (**rien** : ni inscription, ni retrait, ni cloche, ni balayage tant que les deux ne sont pas lues) | ea468596dc | `b-unterkunft-waechter-fg.test.js` (2 rouges → 4 verts) |
| B | MOYEN | Postfach « Lohn » : montant + nom visibles au profil qm | **pas sous `src/modules/lohn/**`** → masque d'affichage : `src/modules/postfachDomaenen/quellen.js` (`lohnSichtMaskieren`), `DomaenenPostfach.jsx:48-50` (sans `siehtLohnJePerson` : titre sans montant, pas de nom). Aucun calcul, aucune lecture changés. | ed6c88c6b4 | `b-postfach-domaenen.test.jsx` (rouge → vert) |
| B | MOYEN | Postfach : `err.message` brut d'une source | `postfachDomaenen/logik.js:90` (`fehlerKlartext`) | ed6c88c6b4 | idem |
| B | BAS | Postfach : codes de statut bruts dans les titres | `postfachDomaenen/quellen.js` (`KS_STATUS_WORT`, `BELEG_STATUS_WORT`, `LOHNABZUG_STATUS_WORT`) | ed6c88c6b4 | idem |
| B | BAS | Fuhrpark : datetime-local / time natifs | `fuhrpark/josanSheet.jsx:154,157`, `FahrzeugProtokollSheet.jsx:191`, `SchadenMelden.jsx:71` (DatumZeitFeld), `BussgeldTeil.jsx:57` (ZeitFeld — la note « le paquet refuse le css » ne tient plus : les paquets des bancs p099 rendent les .css vides) | f4eedbc0ef | `ab-champs-natifs-date-heure.test.jsx` |
| B | BAS | Unterkunft : `type="month"` natif | `UnterkunftHaeuser.jsx:825`, `UnterkunftBuchhaltung.jsx:53` (MonatFeld) | f4eedbc0ef | idem |
| B | BAS | Projekte / Projektierung : `type="time"` natif | `projekte/lnVersand/LnVersandSchirm.jsx:283`, `projektierung/components/BetraAbschnitt.jsx:86,112,114` (ZeitFeld) | f4eedbc0ef | idem |
| B | BAS | LexofficeAbgleich : `e.message` brut à l'écran | `kraftstoff/components/LexofficeAbgleich.jsx:40` (`fehlerKlartext`) | 5b3b837985 | `b-bas-texte-bruts.test.jsx` (3 rouges → verts) |
| B | BAS | KennzahlenSchirm : uuid montré | `kennzahlenSchirm/KennzahlenSchirm.jsx:46` (« benannt (Name fehlt) ») | 5b3b837985 | idem |
| B | BAS | SpeicherView : `catch{}` vide puis « vidé » | `dateien/SpeicherView.jsx:116-117` (échecs comptés, dits, pas de rechargement trompeur ; même nombre de lignes) | 5b3b837985 | idem (contrôle de source : l'écran importe `legacy/App.jsx`, trop lourd pour un rendu de banc) |

## 2. Ce qui reste, et pourquoi

| constat | raison |
|---|---|
| A MOYEN — `AbwesenheitenView.jsx:548` (`type="month"`) | fichier intouchable (règles absolues). Signalé seulement. |
| B BAS — Lohn : `LohnBereich.jsx:2333`, `AzkAuszahlungFelder.jsx:79`, `LohnEinstellungen.jsx:135` | `src/modules/lohn/**` intouchable. Signalé seulement. |
| B HAUT Kraftstoff `useLeitstand`, HAUT Stammdaten, MOYEN Material, MOYEN Projektierung anneau, `<select>` MaterialVerfolgung / RechnungAbgleich ; A HAUT Stunden.jsx | pris par un autre agent (consigne). Non touchés — sauf `KraftstoffLeitstand.jsx`, où mon point (Durchführung) vit dans le même fichier : lignes distinctes (17, 91, 155, 163, 170), pas de `useLeitstand`. |
| Remarque A — `todo/teamAufgabenAnsicht.js` (code mort, clé de rôle brute) | importé par personne : rien à l'écran. Laissé tel quel. |
| Remarque A — `SaatPanel.jsx` (jargon) | outil `?saat=1` du master, pas un écran de travail (l'audit ne le compte pas). |
| Cloche `antrag_entschieden` vers le MA (`wirkung.js:320`, `.catch(() => {})`) | hors tableau d'audit ; voulue « best-effort » : le message chat est déjà posé. |

## 3. Bancs modifiés (comportement voulu par l'audit, justifié dans chaque commit)

- `mod-rev-abwesenheit-1111/r7-vorschau-maid.test.js` : son mock gelait `useState` à la valeur initiale (simulait « buero lu = [] ») ; l'état part maintenant de `null`, le banc pose explicitement `[]`.
- `maDesign2/__tests__/mq2-sakra-zeitfeld.test.jsx` : la garde exige maintenant ZeitFeld dans toutes les vues (l'audit le demande), le mutant « bureau natif » est rouge.
- `l5/gespraech-termin-ma-client.test.jsx`, `l5/gespraech-termin-2-client.test.jsx` : plus de `datetime-local` ; la même valeur se lit coupée en deux (date + heure).
- `kraftstoff/__tests__/lexoffice-tab-1212.test.jsx` : mes 5 paires déclarées comme ajoutées (le md5 attendu ne change pas).
- `t36/_1208-speicher.js` : le delta N4 nommé, comme B06/B07 ; la fixture n'est pas régénérée.

Aucun banc sauté, désactivé ni affaibli. Aucune clé allumée. `src/App.jsx`, `styles.js`, `roles.js`, lohn, AbwesenheitenView : non touchés.

## 4. Compteurs

Passe finale sur la tête de branche : **637 fichiers de bancs** = tous ceux qui citent un fichier touché (chemin ou nom de composant) + les 10 bancs N4 + 118 bancs « design » ; navigateur exclus (`*-browser*`, `browser/`), par paquets de 300.

| fuseau | fichiers | tests |
|---|---|---|
| UTC | 632 verts, 4 rouges, 1 sauté (déjà marqué) | **7 218 verts, 2 rouges**, 7 sautés (déjà marqués) — 7 227 |
| Europe/Berlin | 633 verts, 3 rouges, 1 sauté | **7 220 verts, 2 rouges**, 5 sautés — 7 227 |

Les rouges, aucun n'est à moi :
- `design.schrift-einheitlich.test.js` (tailles de police hors échelle) : **rouge sur la base 43fec33572** aussi (vérifié dans un worktree de la base) ; aucun de mes fichiers dans sa liste. C'est le point Q9 de la file (« 47 cas »).
- `lauf4/kontrollen.test.js` ① : **rouge sur la base** aussi (ligne citée de `LeitstandBelege.jsx:376` devenue 375 — fichier que je ne touche pas).
- `parcours-015-1111/tl-antraege-schirm.test.js` : garde-fou de lancement (« ne tourne que sous lanceur-sur.sh, sans VITE_SUPABASE_* ») — refus d'environnement, pas un échec de code ; non contourné.
- `rev-dispoteam-1111/parcours/p057-lohn-kommunikation.test.js` : tombé en UTC dans le paquet (charge, navigateur lancé dans un banc node) ; **relancé seul : 2/2 verts** ; vert en Berlin dans le paquet.

Bancs N4 seuls (`src/__tests__/n4-modules-1213/`, 10 fichiers, 47 tests) : verts en UTC et en Berlin (inclus ci-dessus).

## 5. Captures (relues)

Harnais navigateur (Chromium/Playwright préinstallés, paquet rolldown des écrans réels + CSS de la maison), 390 et 1440 px, clair et sombre, 72 captures relues : Urlaub-Vorschau, Gespräch ×2, Arbeitsunfall, Schaden, Bußgeld, Unterkunft-Buchhaltung, fzteam (erreur et chargement), Postfach (qm masqué / chefin complet / source tombée), Lexoffice (échec), Kennzahlen, Kraftstoff (Rückzahlungen non lues), Komm Profil, DatumZeitFeld (complet et moitié manquante), Betra.
Résultat : textes en allemand, aucun message technique, **aucun débordement de page** à 390 ni à 1440. Observations : dans les boîtes Gespräch, le champ date a le focus automatique, et DatumFeld montre alors volontairement la saisie native (comportement de la maison, inchangé) ; hors focus il affiche « So., 13.12.2026 ». Le tableau de la Buchhaltung Unterkunft défile dans son propre cadre à 390 (déjà le cas avant).
Les captures ne sont pas versées au dépôt (taille) ; elles sont dans le scratchpad de la session.

## 6. Passe « ultra premium » et moniteur 21:9 (consignes du 13.12, 08:20Z et 08:47Z) — sha 3452e44bf1

Les écrans touchés ont été recapturés à **2560×1080, 1920×1080, 1440 et 390**, en clair et en sombre, puis relus. J'ai trouvé et corrigé quatre défauts sur ce que j'avais touché :
- **DatumZeitFeld** : les deux champs s'étiraient chacun sur ~1 270 px à 2560. C'est maintenant une grille de deux colonnes égales plafonnée à 34rem, empilée pleine largeur à 390 ; l'heure n'est plus tronquée.
- **fzteam** : la bande grise d'échec traversait l'écran. Elle est remplacée par l'état de la maison (`.empty` : icône, titre, motif sous `--lese`, « Erneut laden »), aussi pour le chargement.
- **Kraftstoff Rückzahlungen** : la phrase « Durchführung nicht gelesen » est maintenant un `LeseFehlerHinweis` avec « Erneut laden ». Le nombre de lignes du fichier ne change pas ; les paires du banc lexoffice-tab sont régénérées et le md5 attendu reste le même.
- **Postfach Domänen** : la liste à puces sur une colonne étroite est remplacée par une grille qui suit la largeur (une colonne à 390, plusieurs à 1920/2560). Chez qm, les retenues masquées identiques forment une seule ligne « n × Lohnabzug prüfen », au lieu de n tuiles creuses. Banc ajouté dans `b-postfach-domaenen.test.jsx`.

Bancs repassés après cette passe (fichiers touchés + design + N4, 252 fichiers) :

| fuseau | tests verts | rouges | sautés |
|---|---|---|---|
| UTC | 2 871 | 1 | 4 |
| Europe/Berlin | 2 871 | 1 | 4 |

Le rouge est `design.schrift-einheitlich` : sa liste compte toujours 75 entrées, aucune ne vient d'un de mes fichiers, et il est déjà rouge sur la base. Il faut y ajouter `p015`, toujours bloqué par sa garde de lancement.
La clé `ui:responsive_gesamt` n'est ni lue ni allumée ; l'adaptation est faite dans les composants, avec les jetons existants.

## 7. Rouges préexistants (après fusion c3ffc1012b)

Chaque rouge est corrigé à sa cause. Aucun banc n'est sauté ni assoupli.
- **lauf4/kontrollen** : le commit d11db2ab7f (lexoffice_tab_1212) a modifié `LeitstandBelege.jsx` sans relancer `kontrollen.mjs`. Les 5 fiches de jour citaient donc des lignes décalées d'une. Je les ai régénérées ; seules ces références changent.
- **lauf4/liens ⑦⑧⑨ et leser-anker-poser ⑬** : le code a bougé avec les fusions, mais les registres n'ont pas été régénérés. J'ai relancé `liens.mjs`, `liens.mjs --plan` et `leser-anker-poser.mjs`. Le diff ne contient que des numéros de ligne, 3 gestes neufs et des comptes d'ancres mesurés.
- **lauf4/heritage ⑤** : ici, c'est le banc qui était faux pour le dépôt d'aujourd'hui.
  - Il prenait tout fichier `n<chiffre>-*.test.js` pour un banc de défaut du relevé du 11.10.2026. Or le lot N1 du 13.12 range ses bancs dans `n1-reseau-1213/n1-*`, où le préfixe désigne le lot.
  - Le banc ignore désormais seulement les dossiers `n<k>-<nom>-MMJJ` datés après le relevé. Les 337 bancs hérités restent tous exigés.
- **design.schrift-einheitlich** : 8 tailles en px étaient écrites en dur dans zwillingRegler. Je les ai remplacées par l'échelle `--fs-*`.

Bancs lauf4 et design (265 fichiers) :
- **UTC** : 2 360 verts, 0 rouge réel. Les 4 fichiers banc-befunde, banc-doublon, banc-last et banc-spielen refusent de tourner hors Berlin : c'est leur garde de fuseau, voulue.
- **Europe/Berlin** : 265 fichiers verts sur 265, 2 539 tests verts, 5 sautés, 0 rouge.

## 8. Faux zéros : Material-QR et Kraftstoff Leitstand (rapport N2)

Règle appliquée : un chiffre n'est jamais inventé. Si la donnée n'est pas lue, ou pas encore chargée, l'écran le dit ; si elle est lue, il montre le vrai chiffre.

La correction est sous la clé `fix:kein_falscher_null_1213` (AUS par défaut ; AUS = l'écran d'hier à l'octet). Doc : `docs/schalter/fix-kein-falscher-null-1213.md`.

- **Material-QR** : sur une lecture tombée ou en cours, l'écran affichait « 0 Artikelarten draußen · 0 Stück · 0 Baustellen », un anneau à 0, quatre tuiles à 0, « Rückgaben offen (0) » et « Alles zurück im Lager — nichts offen ». Avec la clé AN :
  - l'en-tête dit « Inventar nicht gelesen » (ou « Wird geladen … ») et l'anneau « — » ;
  - le corps est remplacé par un seul état de la maison, « Material-Inventar nicht gelesen » avec « Erneut laden ».
- **Kraftstoff Leitstand** : sur une lecture tombée, l'écran affichait encore « Neu von Mitarbeitern (0) », « Anfragen — Freigabe (0 offen) » et « Keine Kraftstoff-Anfragen ». Avec la clé AN :
  - l'en-tête dit « Kraftstoff-Anfragen nicht gelesen » (ou « Wird geladen … ») ;
  - les onglets qui comptent des anfragen sont remplacés par un seul état avec « Erneut laden » ;
  - l'onglet Einstellungen reste ouvrable.
  La tête « — / 0 offen » avait déjà été corrigée par un audit-fix d'un autre lot ; ses phrases sont gardées à la lettre.
- **Nouveaux fichiers** : `src/lib/keinFalscherNull.js` (lecteur de la clé) et `src/components/NichtGelesenZustand.jsx` (l'état). Le nombre de lignes de `KraftstoffLeitstand.jsx` et de `MaterialVerfolgung.jsx` ne change pas. Les paires du banc lexoffice-tab sont déclarées et le md5 attendu reste le même.
- **Banc** `c-kein-falscher-null.test.jsx` (9 tests) : rouge sur le code d'avant (les 5 cas AN), vert après.
- **Registres lauf4 régénérés** (kontrollen, liens, ancres) : les lignes de DiagnoseView ont bougé avec la fusion, et le code de ce lot a changé.
- **Captures** : 390, 1440, 1920 et 2560, en clair et en sombre, lecture tombée et chargement, plus AUS pour comparer. Aucun débordement, aucun chiffre.

## 9. Lignes « en partie » du tableau final, sans propriétaire (attribuées par C)

Chaque ligne est sous sa clé, AUS par défaut ; AUS, l'écran et le calcul sont ceux d'hier. La doc est dans `docs/schalter/<clé>.md` et le banc dans `src/__tests__/n4-modules-1213/d-konzept-zeilen.test.jsx`.

| ligne | clé | ce qui est fait | reste |
|---|---|---|---|
| 134 | — | **Retirée** (commit neuf) : doublon de la Wochenprognose Kraftstoff de t3 (`q3_konzept_1213`), que Z1 garde. | — |
| 130 | `zwilling:material_lehren_1213` | Les leçons d'Erfahrung reviennent au moment de l'Ausgabe vers un chantier : la carte « Aus der Erfahrung » de r36 (même juge, même lecture), pour le client lu dans le plan. | Kraftstoff et Fuhrpark n'ont pas de domaine de leçon. |
| 135 | `zwilling:material_klassement_1213` | Les Vorschläge du radar Material sont rangés par effet : heures des Schichten planifiées des 14 prochains jours, même tri que le Zwilling. Chaque carte porte la phrase « Betrifft … ». | Le mélange avec les propositions de personnel du Planungsassistent est fait par t3 sur `vorschlagEffekt.js`, sous `q3_konzept_1213` (une seule clé). |
| 189 | `zwilling:material_objekt_1213` | Migration additive 20261213730000 : le journal admet « material » comme objet. Le radar et la règle `bestand_niedrig` nomment l'article par une référence hachée. L'inverse n'efface rien. | La part logement est faite par HF4 (480a85dfb8, `zwilling:objekt_unterkunft_1213`). |
| 203 | `zwilling:ort_im_rang_1213` | Dans le brouillon de la semaine, un logement manquant ou du matériel pas prêt au lieu pèse dans le rang, et la raison le dit. Suite (raccordements 3 et 7) : une leçon d'Erfahrung qui vaut pour le chantier pèse aussi (2 par leçon, au plus 2), et la raison la cite. | — |
| 135 | `zwilling:material_klassement_1213` → **`zwilling:q3_konzept_1213`** (13.12, t3 : une seule clé ; l'ancienne retirée de la pose) | Les Vorschläge du radar Material sont rangés par effet : heures des Schichten planifiées des 14 prochains jours, même tri que le Zwilling. Chaque carte porte la phrase « Betrifft … ». | Le classement commun avec les propositions de personnel du Planungsassistent : ce panneau ne lit pas le Material. |
| 189 | `zwilling:material_objekt_1213` | Migration additive 20261213730000 : le journal admet « material » comme objet. Le radar et la règle `bestand_niedrig` nomment l'article par une référence hachée. L'inverse n'efface rien. | La part logement attend F5b (ligne 120, « lit payé vide »). |
| 203 | `zwilling:ort_im_rang_1213` | Dans le brouillon de la semaine, un logement manquant ou du matériel pas prêt au lieu pèse dans le rang, et la raison le dit. | — |
| 208 | `zwilling:material_warum_1213` | Chaque Vorschlag Material a son « Warum? » vivant : mouvements réels datés, premier événement marqué, rien d'inventé. | — |
| 208 (suite) | `zwilling:warum_erstes_1213` | Bande Josan : « Warum? » remonte au premier événement de la file du serveur (même juge que le Zwilling). Herkunft : section « Seit wann », heures des sources et plus ancienne tâche de la file, marquée. Rien de daté : on le dit. | — |

| 141 | — | **Limite paie**, rien codé : le seul assistant non relié est le Lohn-Prüfassistent (`src/modules/lohn/**`, intouchable). | — |

Captures 390, 1440, 1920 et 2560, clair et sombre, relues pour le radar Material (effet et Warum ouvert). J'ai corrigé deux défauts vus sur les captures :
- la chaîne Warum répétait le motif du radar, déjà écrit sur la carte ;
- à 390 px, ses deux colonnes étaient serrées.

Rouge préexistant de la fusion, corrigé : `lauf4/kontrollen` ⑦. Deux citations de `bestaetigung/repository.js` étaient périmées (:576 → :601, :444 → :463) après 9b74cff4ba.

## 10. Les commits, ligne par ligne

| ligne | sha | ce que c'est |
|---|---|---|
| 135, 203, 208 (Material) | 60dcdf114d | classement par effet, poids du lieu dans le rang, « Warum? » vivant du radar |
| 189 (matériel) | 905198087a | migration additive 20261213730000 (et son inverse), clé `zwilling:material_objekt_1213` |
| 189 (correctif t6) | 40bf46ebee | migration neuve 20261213730700 : le corps de N3 661000 (démarrage d'Ablauf) + la clause « material » ; 730000 l'aurait effacé |
| 134 | 8c61ee1567 | retirée : doublon de t3 |
| 208 (JosanBand, Herkunft) | b297ee15db | clé `zwilling:warum_erstes_1213` ; retirée par 34580a6642, puis rendue par 7182bf373f (décision finale de Z1) |
| 130 | f67951657e | leçons rappelées à l'Ausgabe d'un chantier, clé `zwilling:material_lehren_1213` |
| — | 11fd520429 | registres lauf4 régénérés après la 130 |
| 208, 135 | 0e77a283c6 | `.mv-warum` et `.mv-wirkung` définies dans la feuille Material (design.klassen-existieren) |
| 203 (suite : raccordements 3 et 7) | 48fb7ee436 | Erfahrung dans le brouillon de la semaine, clé existante `zwilling:ort_im_rang_1213` |

Rouges que je n'ai pas corrigés parce qu'ils ne viennent pas de mes commits ; tous deux sont déjà corrigés sur
`z1/zwilling-fusion-1213` :
- `s6-kette-erfahrung` ⑥ : r36/gedaechtnis.js et LehrenNebenan.jsx, corrigé par rouge-t4 dfde10f1d9 ;
- `audit-knopf-ohne-grund` : 12 boutons de zwillingRegler, corrigé par `fix:zwilling_knopf_grund_1213`.

**Verdict final (tête 48fb7ee436, UTC et Europe/Berlin).**
- Bancs N4, lauf4, raccord-36 : 158/158 dans les deux fuseaux.
- Les 8 bancs PlanungsPanel et raccord-36 : verts dans les deux fuseaux.
- Bancs voisins de la 208 et de la 130 (79 fichiers) : verts, sauf `s6-kette-erfahrung` (rouge de fusion ci-dessus ; sa
  version de fusion passe sur cet arbre, 26/26).
- Gardes de migration (46 fichiers) : 677/680. Les 3 rouges (`ausfall-1213` ③ ×2, `ein-zustand-1213` ⑥) viennent de
  730700, qui appelle `n3_ereignis_start` de N3 661000, absente de cette branche. Avec 661000 dans l'arbre : 31/31.
  Décision de Z1 : (a), la fusion verse N3 avant ou avec N4 ; rien n'est changé ici.

