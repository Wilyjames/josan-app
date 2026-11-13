# T51 · W5 — NT-Antrag : plan d'exécution (M1.ba-01, 12.11.2026)

Sources lues : `docs/NACHTRAG-TRACKER-SPEC.md` §5 et §9.8 ; `docs/T51-TABLEUR-VERS-APP.md` §15 (lignes 190–210), §A, §B (E10, E11, et E3, E4, E6, E14, qui touchent W5), §C W5.
Branche : `m1/t51-nachtrag-1112`. **Aucun code dans ce lot** : ce document seulement. Démarrage au feu vert d'A.
Abréviations du fichier T51 : `pj/` = `src/modules/projekte/`, `pj/c/` = `src/modules/projekte/components/`.

---

## 0. Ce que W5 trouve en place (mesuré sur la branche)

| Fait | Où | Conséquence pour W5 |
|---|---|---|
| Le bouton « Nachtrag beantragen » existe, par Los, et n'apparaît **qu'en alarme**. | `pj/c/LvLosePanel.jsx:147` | Il reste tel quel sous AUS. Sous AN, il ouvre le formulaire NT-Antrag. |
| La proposition actuelle est `nachtragMindestMenge` : le plus petit m qui sort du seuil. | `pj/lvLose.js:205` | W5 **ne la change pas** (E6 : elle reste pour AUS). La formule du tableur vient du Tracker (§2). |
| `nachtragVorschlagAusLos` préremplit les positions en alarme. | `pj/lvLose.js:216` | Elle reste intacte (chemin AUS). |
| Le PDF actuel est `nachtragDokument`. | `pj/export.js:19` | Il reste **intact**. W5 ajoute `ntAntragDokument` à côté. |
| `neuesDokument({ …, querformat })` sait faire le paysage. | `src/lib/export/dokument.js:27` (lecture seule) | Le paysage est disponible : **aucune FAUTE d'hôte** pour la mise en page. |
| Il n'y a pas de bloc « signatures » dans `src/lib/export/`. | — | Les signatures se font avec un `tabelleBlock` à 3 colonnes vides, existant. **Aucune FAUTE d'hôte.** |
| Le nom de l'Auftragnehmer est déjà la marque des documents. | `FIRMA.name`, `src/lib/export/brand.js:55` | Import en lecture, jamais écrit en dur. |
| `nachtragErfassen` a des paramètres **fixes** (sans `antragDatum` ni `nrKunde`). | `pj/repository.js:624` | À **étendre** (§4) : deux paramètres facultatifs. |
| `nachtragAendern` n'accepte que betreff, menge, einheit, betrag et begruendung (`NACHTRAG_FELDER`), et seulement en `erfasst` ou `pruefung`. | `pj/repository.js:765`, `:777` | `nrKunde` est ajouté à `NACHTRAG_FELDER`. `antragDatum` ne passe **pas** par là (voir §4, E11). |
| `vertrag.{auftraggeber, vergabeNr, massnahme}` et `los.{projektNr, titel, bestellNr, zeitraum}` existent déjà. | `pj/lvImport.js:91-94` | En-tête C6–C12 : on lit seulement, rien à importer. |

**Dépendances amont** (ordre de T51 §C : W6 → W2 → W3 → W4 → W5). W5 **lit**, sans les réécrire :
- W6 : `trackerParameter(projekt)` → `alarm`, `warn`, `mwst`, `ziel`, `beginn`, `ende`. Défauts 0,25 / 0,40 / 0,19 / 0,50 / `projekt.zeitraum`.
- W2 : la vue Los du Tracker, % **Rest** (E14) et Budget-Status avec Achtung. Lu par `trackerLos(los, ctx)` : G4 à G7.
- W4 : par position, R « NT-Vorschlag Menge » et W « NT-Bedarf bis Projektende » (spec §3.3, T51 lignes 80 et 85).
Si W5 démarre avant l'un d'eux, `ntAntrag` reçoit ces valeurs **en paramètres**. Les bancs W5 les fournissent depuis le jeu fictif, et le câblage écran attend le wagon amont. Aucun calcul de R ou W n'est dupliqué dans W5.

---

## 1. Fichiers touchés

Seulement `src/modules/projekte/`. **Lecture seule** : `App.jsx`, `styles.js`, `roles.js`, `src/lib/` (`dokument.js`, `brand.js`) et `src/data/backendFlag.js`.

| Fichier | Nature | Contenu |
|---|---|---|
| `pj/tracker.js` | ajout | `export function ntAntrag(…)`, fonction **pure** (§2), et `NT_ANTRAG_HINWEIS` (le texte de la note B34). |
| `pj/export.js` | ajout | `export function ntAntragDokument({ projekt, antrag, ohneNamen })` (§3). `nachtragDokument` n'est pas touché. |
| `pj/repository.js` | extension (portes existantes) | `nachtragErfassen` accepte `nrKunde`, facultatif. `NACHTRAG_FELDER` reçoit `nrKunde`. `nachtragStatus` écrit `antragDatum` à la transition vers `eingereicht`, une seule fois (§8-3). Nouvelle méthode `antragDatumFestschreiben(id, tag)` sous la même `torWache` (§4). |
| `pj/c/TrackerAntrag.jsx` | **neuf** | Choix du Los (C4), saisie K par position, vidée au changement de Los (aide D4), aperçu des totaux, « PDF », « Ins Register übernehmen ». |
| `pj/c/LvLosePanel.jsx` | 1 ligne remplacée | Sous AN, `onNachtrag(s)` ouvre `TrackerAntrag` (Los présélectionné). Sous AUS, le chemin actuel. Pas d'insertion de ligne. |
| `pj/anker.js` (ou le registre d'ancres du module) + `src/diagnose/schirme-nach-abbildung.json` | ajouts en fin de ligne | Les ancres neuves : `projekte.nt-antrag`, `.los`, `.zeile`, `.menge-eingabe`, `.summe`, `.pdf`, `.register`. Leçon de T42 : le banc K311 (« toute ancre peinte est déclarée ») rougit sinon. |
| `pj/__tests__/t51-w5-*.test.js(x)` | **neufs** | §6. |
| `pj/__tests__/fixtures/t51-vier-lose.js` | lecture | Le jeu fictif commun (4 Lose × 17 positions). W5 n'y ajoute qu'un `projekt.vertrag` fictif s'il manque. |

**Aucune migration SQL.** Les champs neufs sont facultatifs, avec un défaut à la lecture : `antragDatum`, `nrKunde`, `quelle: "nt-antrag"`. Les clés KV existantes sont `state:projekte` et `state:nachtraege`, déjà dans BACKUP_KEYS.

---

## 2. La fonction pure `ntAntrag`

```
ntAntrag({ projekt, los, stand, tracker, eingaben = {}, nrKunde = "", antragDatum = null })
  → { kopf, zeilen, summen, budget, hinweis, fertig }
```
Entrées :
- `stand` : `losStand(los, ctx)`, pour les positions et le budget.
- `tracker` : les paramètres W6 et, par position, `vorschlag` (R) et `bedarf` (W), venus de W4.
- `eingaben` : `{ [posNr]: Menge K saisie }`.
Aucune lecture de stockage, aucune date courante, aucun `Date.now()` : `antragDatum` est **fourni**.

| Sortie | Règle (spec §5, §9.8) |
|---|---|
| `kopf.los` | `los.projektNr` · `los.titel`. C'est le C4 et l'index N4 du tableur ; dans l'app, le Los est un objet, sans index. |
| `kopf.auftraggeber / vergabeNr / massnahme` | `projekt.vertrag.*` (C6–C8) ; « — » si vide. |
| `kopf.projektNr / projekt / bestellNr / zeitraum` | **ceux du Los** (C9–C12, T51 ligne 193 : le PDF actuel imprime le Zeitraum du projet, à corriger ici). |
| `kopf.nachtragNr` | numéro de l'app `N-0xx` (E10 : unique, tiré par le serveur), plus `nrKunde` s'il est saisi (« Nr. beim Auftraggeber »). |
| `kopf.datum` | `antragDatum` s'il est figé ; sinon la date **du jour fournie** par l'appelant, marquée `datumVorlaeufig: true` (le TODAY() du brouillon, §8-3). |
| `budget.bisher` | G4 = budget netto du Los, tel que W2 et W6 le fixent (`los.budgetNetto` s'il est saisi, sinon Σ prix × soll). |
| `budget.rest`, `budget.restAnteil`, `budget.status` | G5, G6 (part **restante**, E14) et G7 (OK / Achtung / Alarm / Erschöpft / « – » si budget ≤ 0). |
| `budget.neu` | M12 = `budget.bisher + summen.netto`. |
| `zeilen[]` | Une ligne par position du LV du Los, **dans l'ordre du LV** (B16:B32 suit LV B8…). |
| Colonnes B–I | `nr`, `kurztext`, `preis` (D, prix du Los), `soll` (E = LV + NT), `ist` (F, bezahlt), `rest` (G), `restAnteil` (H), `status` (I). |
| `vorschlag` (J) | **max(R, W)** ; R et W viennent du Tracker ; entiers ≥ 0. |
| `eingabe` (K) | `eingaben[nr]` si c'est un nombre > 0 (la virgule est lue par `zahlAusDe`) ; vide = `null`. **K = 0 : la position est REFUSÉE** (décision M1 10:04Z, §8-1) : `zeile.refus = "Menge 0 – kein Nachtrag"`, la ligne garde L = 0 et M = 0, elle n'entre pas au registre. K négatif ou texte : rejeté (`null` + message). |
| `antrag` (L) | K si K > 0 ; 0 si K = 0 (refus) ; sinon J. |
| `betrag` (M) | `R2(preis × antrag)`. |
| `summen.netto` | Σ M (M33). |
| `summen.mwst` | `R2(netto × tracker.mwst)` (M34 ; MwSt de W6, défaut 0,19 ; E3 : la MwSt ne sert qu'ici et à l'affichage brutto). |
| `summen.brutto` | `netto + mwst` (M35). |
| `hinweis` | `NT_ANTRAG_HINWEIS` = la note B34, en allemand, mot pour mot de la spec. |
| `fertig` | au moins une ligne avec `antrag > 0`. |

Ce qui ne change pas : `ntAntrag` n'écrit rien. Le formulaire du tableur « n'écrit rien dans le registre » (§5) ; dans l'app, l'écriture est le geste explicite « Ins Register übernehmen » (§4).

---

## 3. `export.js` — `ntAntragDokument`

- Construit par `neuesDokument({ querformat: true, … })` : paysage, comme la feuille imprimable du tableur (§1.4, T51 ligne 209). Le gabarit maison est inchangé.
- `titel` : « Nachtrags-Antrag » ; `untertitel` : « Mengenermittlung Nachtrag · Los <projektNr> » (B1, B2, B14).
- `meta` : Auftraggeber, Vergabe-Nr., Maßnahme, Projekt-Nr. (Los), Projekt (Los), Bestell-Nr., Zeitraum (Los), Nachtrag-Nr. (et « Nr. beim Auftraggeber » si saisi), Datum = `antragDatum` en TT.MM.JJJJ (`tagDe`, R34).
- `kpiBlock` : Budget bisher netto, Rest Budget netto, % Rest Budget, Budget-Status, Budget neu (mit NT) netto (M8–M12).
- `tabelleBlock` « MENGENERMITTLUNG » :
  - colonnes B–M du §2 (Position, Kurztext, Preis €, Menge gesamt, bezahlt, Rest, % Rest, Status, Vorschlag, Menge NT, Betrag NT netto) ;
  - la colonne K « Eingabe » n'est **pas imprimée** : le document montre L, la Menge du Antrag ;
  - `summe` = NACHTRAG NETTO ;
  - puis deux lignes de pied, MwSt (avec le taux) et NACHTRAG BRUTTO.
- **Les 17 lignes du LV du Los sont toutes imprimées**, comme la feuille (§8-2). Une ligne demandée (L > 0) est marquée « ▶ » en tête de colonne Position. Le classeur la colore en ocre (§7.2) ; `tabelleBlock` n'a pas de couleur par ligne (`akzent` = l'en-tête seulement, `dokument.js:48`), et la marque texte évite toute FAUTE d'hôte. Une ligne refusée (K = 0) montre « Menge 0 – kein Nachtrag » en Status.
- `textBlock(hinweis, "hinweis")` : la note B34.
- Signatures (ligne 40) : un `tabelleBlock` sans titre, avec `kopf: ["Ort, Datum", "Auftragnehmer (" + FIRMA.name + ")", "Auftraggeber"]` et une ligne de zones vides. Pas de nom en dur.
- `ohneNamen` (P-16, `projekte:pdf-ohne-namen`) : même règle que `nachtragDokument`. Le Kurztext du LV n'est pas un nom de personne ; aucune donnée de personne n'entre dans ce document.
- `dateiname` : `dateiName("Nachtragsantrag", "pdf", [projekt, los.projektNr, nachtragNr])`.
- Montants par `exEuro`, quantités par `mengeDe`. Aucune monnaie composée à la main (leçon T10 : banc n91).

---

## 4. Portes, date figée (E11), n° maître d'ouvrage (E10), « Ins Register übernehmen »

1. **Saisie et aperçu** (dans `TrackerAntrag.jsx`, en état local) :
   - Los choisi (C4) ;
   - `eingaben` par position ; elles sont **vidées au changement de Los** (aide D4, T51 ligne 191 : automatique, pas un conseil) ;
   - `nrKunde`, facultatif.
2. **« Ins Register übernehmen »** :
   - Il fait un seul `nachtragErfassen` (porte existante, `torWache` du module) avec :
     - `positionen` = les lignes dont `antrag > 0` (`{ nr, kurztext, einheit, preis, menge: antrag }`) ;
     - `ref: "lv:<losId>"`, `typ: "budget"`, `betrag = summen.netto`, `nrKunde` ;
     - `quelle: "nt-antrag"`.
   - Statut de départ : **`erfasst`** (T51 §A : « le formulaire crée le Nachtrag en `erfasst` » ; `erfasst → eingereicht` n'existe pas dans `NACHTRAG_UEBERGANG`).
   - Le circuit continue par les pas existants : `pruefung`, puis `eingereicht`.
   - Protection contre le double clic : `clientRequestId` par ouverture du formulaire, comme la porte de bail de T10 et le Gate Sweep ①.
3. **PDF et date** (décision M1 10:04Z, §8-3) :
   - **Brouillon** (pas encore `eingereicht`) : le PDF porte la **date du jour** (le TODAY() du tableur) et la mention « Entwurf ». Le Nachtrag peut être en `erfasst` ou `pruefung`, ou pas encore enregistré.
   - **Au passage à `eingereicht`** (envoi au maître d'ouvrage, porte existante `nachtragStatus`) : la porte écrit `antragDatum = jour du passage`, une fois. Dès lors, tout PDF porte cette date, aujourd'hui ou dans un mois, et sans mention « Entwurf ».
   - `antragDatum` n'est donc **pas** posé par « Ins Register übernehmen » ; il naît dans `nachtragStatus`, à la transition vers `eingereicht`.
4. **Ancien Nachtrag déjà `eingereicht` sans `antragDatum`** (passé avant W5), quand on demande son NT-Antrag :
   - `antragDatumFestschreiben(id)` prend la date de **son passage à `eingereicht` dans l'historique** (`verlauf[]` : la première entrée `nach: "eingereicht"`, sinon `eingereichtTs`), jamais la date du jour. Il l'écrit **une seule fois** (idempotent : déjà présente, rien ne change). Un Nachtrag jamais eingereicht n'a pas de date figée : c'est un brouillon.
   - Statut quelconque, même `eingereicht` : on fige la date, pas le contenu. `NACHTRAG_AENDERBAR` reste inchangé pour tous les autres champs.
   - Porte déclarée sous la même `torWache` (domaine projekte), avec un Verlauf `antrag_datum`. Le banc `josan-v2-001 ⑥` ne bouge pas, car c'est la même clé, le même domaine et le même repository (leçon de T10).
5. **E10** :
   - Le numéro reste celui de l'app (`N-0xx`, `pj/nachtragNummer.js:27`).
   - `nrKunde` est un champ libre en plus : modifiable par `nachtragAendern` en `erfasst` ou `pruefung`, comme les autres champs, et imprimé à côté.
   - Plusieurs Nachträge peuvent porter le même `nrKunde` (le tableur le permet) : aucun contrôle d'unicité.

---

## 5. Interrupteur

- `read_from["projekte:nachtrag_tracker"]` (`TRACKER_SCHALTER`, `pj/tracker.js`), lu par `schalterAn`. C'est le même interrupteur pour tout T51 : W5 n'en ajoute pas.
- **AUS** (absent ou autre valeur) : le bouton « Nachtrag beantragen » garde son geste actuel (`nachtragVorschlagAusLos`, puis `nachtragErfassen`, sans formulaire). `nachtragDokument` est inchangé. Aucun nœud ni `data-anker` neuf n'est peint. Les cloches sont inchangées.
- **AN** : le formulaire NT-Antrag, `ntAntragDokument`, et `antragDatum` et `nrKunde` sont écrits et lus.
- Retour arrière : éteindre. Les champs neufs restent sur les Nachträge, ignorés ; rien n'est perdu.
- Fiche : `docs/schalter/projekte-nachtrag-tracker.md`. Elle est partagée par T51, et W5 y ajoute sa section.

---

## 6. Bancs (rouges sans W5, verts avec)

Lancement : vitest, garde `6dfaaf9adb`, `env -u VITE_SUPABASE_*`, liste filtrée par imports transitifs (`sans-navigateur.mjs`, règle M1 09:32Z), lanceur-piège avec N = 0 exigé. Données fictives seulement.

| Banc | Ce qu'il prouve |
|---|---|
| `t51-w5-vorschlag.test.js` | J = max(R, W) par position, sur le jeu fictif ; une position OK sans bedarf donne J = 0 ; R et W ne sont pas recalculés dans `ntAntrag` (ils sont fournis : changer R change J). |
| `t51-w5-eingabe.test.js` | L = K si K > 0 ; **K = 0 → position refusée « Menge 0 – kein Nachtrag »**, L = M = 0, absente du registre ; K vide donne L = J ; « 2,5 » est lu 2,5 ; K négatif ou texte est rejeté (`null` + message). |
| `t51-w5-summen.test.js` | M = prix × L par ligne ; netto = Σ M ; MwSt = netto × 0,19 (puis 0,07 si W6 le règle) ; brutto ; Budget neu = bisher + netto ; % Rest et status du Los (OK / Achtung / Alarm / Erschöpft / « – »). |
| `t51-w5-kopf.test.js` | C6–C8 viennent du Vertrag, C9–C12 **du Los** (pas du projet) ; Nachtrag-Nr. app + `nrKunde` ; « — » pour un champ vide. |
| `t51-w5-datum-fest.test.js` | Brouillon : deux PDF à deux jours d'écart (horloge simulée) portent chacun **la date du jour** et « Entwurf » ; passage à `eingereicht` le jour J → `antragDatum = J` ; deux PDF ensuite, à J+2 et J+30 → **J** les deux fois, sans « Entwurf » ; ancien Nachtrag eingereicht sans date → `antragDatumFestschreiben` prend la date du `verlauf`, une seule fois ; aucun autre champ ne change en `eingereicht`. |
| `t51-w5-ins-register.test.js` | Une position par ligne L > 0 (les refusées K = 0 n'y sont pas), `ref lv:<losId>`, statut **`erfasst`**, `betrag = netto`, `nrKunde`, **sans** `antragDatum` ; un double clic (même `clientRequestId`) crée UN seul Nachtrag ; un profil sans droit projekte est refusé par `torWache`. |
| `t51-w5-dokument.test.js` | `ntAntragDokument` : paysage ; en-tête, KPI, tableau des **17 lignes** (lignes à L = 0 comprises), « ▶ » sur les seules lignes demandées, « Menge 0 – kein Nachtrag » sur les refusées ; MwSt et brutto ; note B34 ; trois signatures avec `FIRMA.name` ; « Entwurf » seulement avant `eingereicht` ; aucun montant composé à la main ; dates TT.MM.JJJJ. |
| `t51-w5-los-wechsel.test.jsx` | Changer de Los vide les saisies K (rendu, puis re-rendu). |
| `t51-w5-aus.test.jsx` | **AUS** : le rendu de `LvLosePanel` est identique à aujourd'hui (mêmes nœuds et `data-anker`) ; le clic « Nachtrag beantragen » prend le chemin actuel ; `nachtragDokument` donne le même document. |

Bancs du dépôt à rejouer (leçons de T10 et T42), parce que W5 les touche : `josan-v2-001` ⑥ (matrice), `interaktion.repository-methodes` (méthodes écrites en ligne), K311 et le registre des écrans (ancres), F2 « loi du pouce » (cibles ≥ 44 px à 375 px), `wortlaut-459` (pas de `<select>` natif : `JosanWahl`), `agenten-datumfeld` (pas d'`<input type=date>` nu), `n91-euro`, `audit-schirm-rendu` (rendu à vide sans poison).

---

## 7. Taille, risques, points à trancher

- **Taille** : M, comme T51 §C.
- **Risque principal** : W5 dépend de W2, W4 et W6. Démarré seul, il livre la fonction pure, le document et les portes avec des bancs nourris à la main ; le câblage écran attend W4.
- Les trois points ouverts sont tranchés par M1 (§8), et seront revus si le propriétaire dit autrement.
- Aucune FAUTE d'hôte prévue : paysage et tableau existent dans `src/lib/export/`.

---

## 8. Décisions de M1 (10:04Z, PROTOCOLE §5), revues si le propriétaire dit autrement

1. **K = 0 : la position est REFUSÉE** dans le NT-Antrag, avec le message « Menge 0 – kein Nachtrag ». Un Nachtrag à zéro n'a pas de sens ; la saisie à 0 reste possible ailleurs. → §2 (K, L), §6 `eingabe`, `ins-register`.
2. **PDF = la feuille NT-Antrag du tableur.** Lu dans la SPEC :
   - §1.4 : « tableau Mengenermittlung lignes 14–32 (17 positions) », zone d'impression **fixe** A1:M41, paysage ;
   - §9.8 : chaque ligne B16…B32 tire LV!B8… par formule, sans condition, et L16 = `IF(K16<>"",K16,J16)` ;
   - §7.2 : la seule mise en forme est L16:L32 > 0 → **ocre** (« ligne demandée ») ;
   - aucune ligne n'est masquée ni filtrée.
   - Donc le PDF montre **les 17 lignes**, demandées ou non, et marque les demandées par « ▶ » (pas de couleur par ligne dans `tabelleBlock`, donc pas de FAUTE d'hôte). → §3, §6 `dokument`.
3. **`antragDatum` = date du passage à `eingereicht`**, l'envoi au maître d'ouvrage.
   - Avant, le brouillon affiche la date du jour (le TODAY() du tableur) et la mention « Entwurf ».
   - La date est figée par la porte `nachtragStatus` à la transition.
   - Ancien Nachtrag déjà `eingereicht` : `antragDatumFestschreiben` prend la date de son passage à `eingereicht` dans l'historique (`verlauf`).
   - → §2 (`kopf.datum`), §4 (points 2 à 4), §6 `datum-fest`.

Conséquence de 3 sur les fichiers : `pj/repository.js` `nachtragStatus` écrit `antragDatum` à la transition `pruefung → eingereicht`, une seule fois ; `nachtragErfassen` ne prend plus `antragDatum` (seulement `nrKunde`). Aucune migration.
