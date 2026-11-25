# k97p · TB.2 · relecture r3 (M8.ersatz-m3)

Worktrees : /home/user/k97p-r3-{g2,f34,g1} (retirés à la fin). Tests sous flock, `--maxWorkers=1`.
Aucun commit, aucun push, aucune pose.

---

## 1. G2 r3 @10a70d5632 (vs d34f1ba1d2) : **NON**

Diff : AblaufVerwaltung.jsx (+ état `lesefehler`) et un test. Côté écran, la cible est atteinte : sur `{fehler}`,
« werden geladen » disparaît et seul le message reste. Mais deux attendus du lot côté serveur manquent, et il reste un mensonge à l'écran.

Tests : ablauf-ansicht, ablauf-pglite, ablauf-logic, ablauf-kette : **4 fichiers, 74/74 verts**.

Constats :

- **B1 (bloquant) · supabase/migrations/20261125270000_tagesbericht_ablauf.sql:129-151** : `tagesbericht_ablauf_traeger`
  est toujours le stub de la Stufe A. Il n'est **pas branché sur D1 `tagesbericht_traeger_am`**, et le fichier n'a **aucune garde
  P0001** (`to_regprocedure('public.tagesbericht_traeger_am(text,date)')`), alors que G1 l'a (20261125260000:94-96).
  L'en-tête (l. 27-28, 128, 153) dit encore « à l'intégration de D1 ».
  Scénario : Tank est porté par A (haupt), qui est en fenêtre d'absence D1 sans ligne `tagesbericht_tage` urlaub/krank/frei ce jour-là.
  D1 désigne la Vertretung B (rang 1), mais le stub rend A. L'étape n+1 part chez A, et B ne peut pas inscrire le relais (⑦ l.447 : 42501).
  Le « Kann nicht » et le rang ne sont pas pris en compte non plus.
- **B2 (bloquant) · …_ablauf.sql:358-359 (et en-tête l.44)** : la fenêtre de `tagesbericht_ablauf_empfaenger` est
  **J−7..J+30**, pas J−7..J+7. Scénario : la leitung appelle `empfaenger('tank', heute+25)` et obtient la liste des porteurs
  (donc, en creux, les absences) trois semaines à l'avance. Il faut `p_datum > v_heute + 7`, le texte du message et le banc pglite à J+8 (22023).
- **R1 · src/modules/tagesbericht/components/AblaufVerwaltung.jsx:55** : une erreur de `gesten.liste()` (`{fehler}`,
  ablaufRepository.js:210-217) est ignorée sans rien dire, et l'écran affiche **« Kein Ablauf läuft. »** (l.164).
  Scénario : `state:ketten` illisible (réseau), deux chaînes tournent, la GF lit « Kein Ablauf läuft » et en relance une.
  Même schéma que le bug corrigé : il faut un `lesefehler` pour les dossiers et le message.
- **R2 · AblaufVerwaltung.jsx:59** : `() => {}` avale un rejet de `Promise.all`. Si un dépôt injecté lève, « werden geladen » reste affiché
  pour toujours. C'est théorique avec les dépôts de la maison, qui ne lèvent pas, mais la garde serait gratuite :
  `() => { if (lebt) setLesefehler(true) }` plus un message.
- **R3 · AblaufVerwaltung.jsx:52-53** : après une erreur de lecture, il n'y a aucun « Erneut laden ». Le seul moyen de relire est un geste
  d'écriture (`nach` → `laden`). Ce n'est pas bloquant.

---

## 2. F3/F4 r3 @f535ba5949 (vs c90275dd58) : **OUI sous réserve**

Les trois attendus sont tenus :

- La sonde ne part plus au montage. `TagEditor.jsx:463-474` sonde au premier focus d'un TEXTAREA ou INPUT (ThemaKarte.jsx:53,100),
  une fois par écran (ref), et `diktat.lokalBereitEinmal` la garde aussi pour la page (WeakMap par classe).
- `diktatSchalter` exclut déjà nurLesen et imVoraus (TagEditor.jsx:289).
- Aucun `.focus()` programmatique sur un champ au montage (grep du module), donc pas de sonde déguisée au montage.
- JosanAbendKarte.jsx:83 rend le motif visible (`tb-hinweis`, couleur `--tx-muted` déjà en usage) sous chaque bouton fermé.
  Il disparaît pour la ligne choisie.

Tests : josan-diktat, tag-editor, schnell-ansicht, styles : **4 fichiers, 201/201 verts**.

Réserves :

- **R1 · src/modules/tagesbericht/josan.js:48-51,71-75** (inchangé en r3, mais attendu « filtre par racines ») : les racines ne couvrent pas
  les pluriels et dérivés à Umlaut ni les abréviations. Vérifié avec node sur `nenntLohn`, chacun rend **false** : « Löhne überweisen »,
  « Gehälter prüfen », « Abwesend: Müller », « Au-Schein abholen », « Überstd. eintragen », « Ü-Stunden ».
  Scénario : l'ordre « Löhne für November freigeben » (offen) est proposé par Josan dans la ligne « Geplant » du Tagesbericht.
  À corriger : ajouter les racines `löhn`, `gehält`, `abwesend`, `überstd`/`ueberstd`, `ü-stunden` ; rendre AU_RE insensible à la casse
  quand il est suivi de `-` ; normaliser en NFC avant le test.
- **R2 · TagEditor.jsx:470-474** : la sonde n'a pas disparu, elle a été déplacée au premier focus. Dans chrome-headless (motif r3 : l'onglet tombe),
  un e2e Playwright qui fait `fill()` sur un champ, clé `tagesbericht:diktat` AN, déclenche la même sonde.
  Il faut le confirmer sur le banc navigateur, ou garder la clé AUS en e2e.
- **R3 · JosanAbendKarte.jsx:80-83** : le motif visible n'est pas relié au bouton (`aria-describedby` absent). Le lecteur d'écran lit le `title`
  et le texte, donc deux fois. Mineur.
- **R4 · diktat.js:56-62** : la réponse est mémorisée pour la vie de la page, y compris un « downloadable » ou une erreur passagère.
  Après l'installation du paquet de langue, aucun micro n'apparaît avant un rechargement. Mineur et assumé.

---

## 3. G1 r3 @fe248c0206 (vs b60512939e) : **OUI sous réserve**

Deux commits : 5ea46bdad7, puis fe248c0206.

- `AuftraegeLeitung.jsx:82` valide sur `rolle`, c'est-à-dire la saisie en cours. C'est l'attendu.
- l.86-90 enregistre l'Abteilung choisie avant l'envoi. Un refus arrête tout avec son message, et `laeuft` est posé avant, donc un double tap ne fait rien.

Tests : auftrag-bloecke, auftrag-ansichten, auftrag : 3 fichiers, 74/74 verts.

Constat :

- **B1 (à corriger) · AuftraegeLeitung.jsx:89 et 93-96** : après un `abteilungSetzen` réussi, `setRolleWahl("")` vide la saisie sans
  relire `daten.abteilungen` (`setRunde` n'a lieu qu'en cas de succès, l.101, ou de `schritt:"aufgabe"`, l.95).
  Si `auftragSenden` échoue côté serveur (`schritt:"server"` : 42501, 22023, réseau), la Wahl « Abteilung » revient à « — Abteilung wählen — »,
  alors que l'Abteilung est bien enregistrée au serveur. Le geste suivant, « Auftrag senden », est refusé à l'écran avec
  **« Funktion ohne Abteilung — bitte zuerst eine Abteilung zuordnen »**, et le bouton « Abteilung speichern » n'apparaît plus.
  Reproduit par un banc jetable (zz-k97p-g1-repro, hors commit) : value === "" puis alerte « ohne Abteilung ».
  Scénario : la GF choisit LN, puis Verwaltung, saisit « Kasse » et envoie. Le serveur refuse (Frist hors fenêtre).
  Elle corrige la Frist et renvoie : « Funktion ohne Abteilung ». C'est exactement le message que la r3 devait faire disparaître.
  Correctif : `setRunde((n) => n + 1)` juste après l'enregistrement réussi, ou ne vider `rolleWahl` qu'en cas de succès de l'envoi.
- **R1 · AuftraegeLeitung.jsx:134** : « Abteilung speichern » n'est pas désactivé pendant `laeuft`, ce qui permet deux `abteilungSetzen` concurrents
  pendant un envoi. Mineur.
- **R2 · AuftraegeLeitung.jsx:86** : si une Abteilung est déjà posée et qu'on en choisit une autre, « Auftrag senden » change l'Abteilung
  de la fonction pour tous les Aufträge à venir, sans geste explicite. C'est un choix de produit, à confirmer.

---

Bancs : G2 74/74 · F3/F4 201/201 · G1 74/74 (auftrag-bloecke, auftrag-ansichten, auftrag) + banc jetable de reproduction du B1 de G1 : vert (le défaut est confirmé).
