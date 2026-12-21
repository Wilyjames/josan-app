# T51 · W3 — PLAN DÉTAILLÉ : la liste des Nachträge (registre Tracker) et les statuts

Auteur : M1.ba-15 · 12.11.2026 · branche `m1/t51-nachtrag-1112`.
**Documentation seulement, aucun code.** On code au feu vert d'A.
Lus d'abord : `docs/NACHTRAG-TRACKER-SPEC.md` §2.5 (registre, colonnes B–O, « Übersicht je Los »), §4.3 (statuts et effets), §9.6 (formules) ; `docs/T51-TABLEUR-VERS-APP.md` §A « Rapprochement des circuits », §C W3, écarts E4, E5, E16 ; `docs/T51-BANCS.md` §0.4 (registre R1–R6) et §8 (B-REG-*) ; `docs/T51-W1-PLAN.md` §4 (interrupteur).
Tous les `file:line` ont été relus sur cette branche (`pj/` = `src/modules/projekte/`, `pj/c/` = `pj/components/`). Aucun nom réel, aucun montant réel.

---

## 0. Ce que W3 livre, et ce qu'il ne livre pas

| Livré par W3 (derrière l'interrupteur AN) | Pas dans W3 (déclaré) |
|---|---|
| la table de correspondance des statuts app → mot du tableur, **déclarée**, sans rien écraser | une seconde table de transitions (il n'y en a qu'une : `NACHTRAG_UEBERGANG`) |
| `TrackerRegister` : une ligne = un Nachtrag × une position (colonnes §2.5), filtres, groupe « ohne Los », « Übersicht je Los » | « NT beantragt (offen) » dans la position et « NT läuft – nachfassen » (§4.3 Beantragt, lignes 168–169 : **W4**) |
| la **Menge genehmigt** distincte (E4) : saisie à la décision, pré-remplie = Menge demandée, lue par le LV | somme au lieu du maximum entre NT manuelle et registre (E5 : **W6**, et décision du propriétaire) |
| les compteurs et montants **par Los** (B-REG-010…013) | le formulaire NT-Antrag (W5), le Budget-Wirkung en euros du Los (W6, ligne 171) |

---

## 1. La table de correspondance des statuts (§A.1), déclarée sans rien écraser

**Fichier NEUF** `pj/tracker.js`. Il **importe** `NACHTRAG_UEBERGANG` et `NACHTRAG_STATUS_WORT` de `pj/nachtrag.js:138-150` et ne les **redéfinit pas**. Il n'exporte aucune transition.

```js
// app → mot du tableur (§4.3) ; `unter` = le sous-mot affiché en petit ; `zeigen:false` = hors registre par défaut
export const TRACKER_STATUS_AUS_APP = Object.freeze({
  erfasst:     { wort: "Entwurf",    unter: "",              wirkung: "keine" },
  pruefung:    { wort: "Entwurf",    unter: "in Prüfung",    wirkung: "keine" },
  eingereicht: { wort: "Beantragt",  unter: "",              wirkung: "beantragt" },
  genehmigt:   { wort: "Genehmigt",  unter: "",              wirkung: "genehmigt" },
  abgerechnet: { wort: "Genehmigt",  unter: "abgerechnet",   wirkung: "genehmigt" },
  abgelehnt:   { wort: "Abgelehnt",  unter: "",              wirkung: "abgelehnt" },
  storniert:   { wort: "",           unter: "storniert",     wirkung: "keine", zeigen: false },
});
export const TRACKER_WOERTER = Object.freeze(["Entwurf", "Beantragt", "Genehmigt", "Abgelehnt"]);   // le filtre « Status » (§9.6 J14)
export const trackerStatus = (appStatus) => TRACKER_STATUS_AUS_APP[appStatus] || null;   // inconnu → null : ligne ignorée (§4.3 « vide »)
```

**Sens inverse** (geste depuis le registre) : **pas de table**. Le bouton propose **seulement** les pas de `NACHTRAG_UEBERGANG[n.status]`, filtrés comme aujourd'hui par le droit (`pj/c/ProjekteBereich.jsx:1077-1078`), et affichés sous le mot du tableur de la cible (`→ Beantragt` pour `pruefung → eingereicht`). « Beantragt » depuis `erfasst` = deux pas, `pruefung` d'abord (on ne saute pas la relecture, §A.1). Les retours arrière libres du tableur (§4.3) ne sont pas repris.

**Ce qui n'est PAS écrasé** :
- `NACHTRAG_STATUS_WORT` reste le mot de l'écran actuel (AUS : sept mots, inchangés) ;
- le statut stocké reste celui de l'app (`state:nachtraege`, jamais « Beantragt » écrit en base) ;
- `nachtragUebersicht` (`pj/nachtrag.js:266`) n'est pas modifiée : la liste actuelle et ses compteurs par projet restent ; W3 ajoute `uebersichtJeLos` à côté.

`uebersichtJeLos(nachtraege, lose)` (pur, `pj/tracker.js`), une ligne par Los, comme §2.5 / §9.6 C6:N6 :
- lignes = **positions** des Nachträge (le tableur compte des lignes, ligne 164) ; on affiche aussi « n Nachträge · m Positionen » ;
- `beantragtOffen` = lignes `wirkung = beantragt` (seulement `eingereicht` ; pas erfasst/pruefung — c'est l'écart de `offenCt`, ligne 162) ; `beantragtOffenNetto` = Σ preis × menge de ces lignes ;
- `genehmigt` = lignes `wirkung = genehmigt` (genehmigt + abgerechnet), **y compris** sans Menge genehmigt (B-REG-011 : R5 compte) ; `genehmigtNetto` = Σ preis × mengeGenehmigt ;
- `abgelehnt` = lignes `abgelehnt` ; aucun compteur « Entwurf » (§2.5) ;
- `genehmigtBrutto` : **seulement si** un taux de MwSt existe dans le projet (Parameter, W6). Sans taux : colonne absente, jamais un 19 % inventé (ligne 154 MANQUE reste MANQUE jusqu'à W6).

**E16 — Nachträge sans Los** : un Nachtrag dont `ref` n'est pas `lv:<losId>` d'un Los du projet (saisi à la main, détecté par les heures) va dans le groupe **« ohne Los »**, visible, en dernier, avec ses compteurs à part. Il n'entre dans aucun total de Los. W3 n'ajoute pas de saisie manuelle dans le registre (la saisie reste « Nachtrag erfassen » de l'écran actuel et le bouton du Los) ; la règle « Los obligatoire à la saisie manuelle du Tracker » s'appliquera au formulaire NT-Antrag (W5).

---

## 2. `TrackerRegister` — `pj/c/TrackerRegister.jsx` (NEUF)

Props : `{ projekt, nachtraege, lose, darfEntscheiden, darfBearbeiten, onStatus, nurLesen }`. Aucune lecture réseau propre : il reçoit ce que `ProjekteBereich` a déjà (`projektNachtraege`, les Lose du projet).

| Colonne (§2.5) | Source | Note |
|---|---|---|
| B Los | `ref = "lv:<losId>"` → nom du Los | pastille de couleur du Los (ligne 158) ; « ohne Los » sinon |
| C NT-Nr. | `n.nr` (« N-001 », `pj/nachtragNummer.js:27`) | + `n.nrKunde` s'il existe (E10, champ facultatif, **non saisi dans W3**) |
| D Position | `p.nr` | une ligne par `positionen[]` ; un Nachtrag sans `positionen` = **une** ligne, position « — », Menge = `n.menge` |
| E Kurztext | `p.kurztext` (figé à la création) | « ? » si vide |
| F Preis € | `p.preis` | |
| G Menge beantragt | `p.menge` | |
| H Betrag beantragt netto | `p.preis × p.menge` (calculé, jamais stocké) | |
| I beantragt am | `n.eingereichtTs` (`pj/repository.js:691`) | vide tant que pas eingereicht |
| J Status | `trackerStatus(n.status)` : mot + sous-mot | le mot du tableur ; le titre (`title`) donne le mot de l'app |
| K Menge genehmigt | `p.mengeGenehmigt ?? p.menge` si `wirkung = genehmigt`, sinon vide | **rouge** (classe existante d'alerte) si genehmigt et `mengeGenehmigt` absent **et** `menge` = 0 (B-REG-E2) |
| L genehmigt am | `n.genehmigtTs` | |
| M Betrag genehmigt netto | `p.preis × K` si genehmigt, sinon 0 | |
| N Budget-Wirkung brutto | M × (1 + MwSt) **si** taux connu (§1) | sinon colonne absente |
| O Bemerkung | `n.begruendung` | |

- **Filtres** (ligne 156) : Los, Status (les 4 mots), Position ; case « stornierte zeigen » (storniert masqué par défaut, §A.1).
- **Ligne d'aide** sous le tableau (ligne 157), mot pour mot de §2.5 B11, adaptée aux mots de l'app pour le circuit (« Beantragt = beim Kunden eingereicht »).
- **Bloc « Übersicht je Los »** au-dessus (§2.5 lignes 6–9) : `uebersichtJeLos`.
- **Le geste de statut** reste celui d'aujourd'hui (`statusSetzen`, `pj/c/ProjekteBereich.jsx:355`, avec « Bist du sicher ? », motif obligatoire au refus/storno, Rechnungs-Nr. à « abgerechnet ») : `TrackerRegister` appelle `onStatus(n, status, { mengenGenehmigt })`. Au pas `genehmigt`, il ouvre la saisie des Mengen genehmigt (une case par position, **pré-remplie = Menge demandée**, décimal ≥ 0, ≤ demandée n'est PAS imposé : le tableur ne le borne pas).
- **Classes** : seulement des classes existantes (`design.klassen-existieren.test.js` le vérifie) ; aucun `data-anker` neuf sans passer par le registre des ancres (`lauf4/leser-anker-poser` compte les `data-anker` littéraux : le fichier d'artefact devra être régénéré par son propriétaire, ou les ancres posées sous la forme cuite) — à confirmer par A au feu vert.

**Montage** (`pj/c/ProjekteBereich.jsx`, section « NACHTRÄGE », l.1025) : AN → `<TrackerRegister …/>` **à la place** de la `kf-liste` (`l.1072`) ; AUS → la section d'aujourd'hui, nœud pour nœud. Le montage tient sur des **lignes existantes** (registres `lauf4/kontrollen` et `liens` à numéros de ligne : leçon de T48).

---

## 3. `mengeGenehmigt` — dans `repository.js` et dans `lvLose.js:106`

### 3.1 La donnée
`positionen[].mengeGenehmigt` : nombre ≥ 0, **facultatif**. Absent = Menge demandée (`menge`). Aucune migration (clé KV `state:nachtraege`, comme le reste de T51). Un Nachtrag ancien se lit exactement comme aujourd'hui.

### 3.2 `pj/repository.js#nachtragStatus` (l.678)
Signature étendue, **compatible** : `nachtragStatus(id, status, akteur, notiz = "", { istGf, rechnungNr, mengenGenehmigt = null })`.
- `mengenGenehmigt` = `{ [positionNr]: menge }` ; lu **seulement** au pas `* → genehmigt`, ignoré ailleurs.
- Au pas `genehmigt` : chaque `positionen[i]` reçoit `mengeGenehmigt = +mengenGenehmigt[nr]` si la clé est donnée (≥ 0, sinon refus « Menge genehmigt: eine Zahl ≥ 0 ») ; une position non donnée reste sans le champ (= demandée).
- **Sous AN seulement**, refus si une position genehmigt n'a ni `mengeGenehmigt` ni `menge > 0` : « Menge genehmigt fehlt für Position <nr> » (§4.3 « obligatoire si Genehmigt »). Sous AUS : aucun refus neuf (banc AUS).
- Le `verlauf` du Nachtrag porte `mengenGenehmigt` du pas (`{ von, nach, …, mengen }`) ; `logEreignis(nachtrag_genehmigt)` aussi (`ref.mengen`). Rien d'autre ne change (même `sSeriell`, même cloche).
- Le second clic (`alt === status`, l.685) reste un no-op : il ne réécrit pas les Mengen.
- **Lignes** : `repository.js` est cité par numéro de ligne (`zero-ouv-1111/projekt-preis-negativ`, `gs0-d3`, `t10-gs-rueckweg`, `scripts/v10/lauf4/kontrollen.mjs`, `aufrufer.mjs` : l.58, 117, 155, 164, 255, 383) ; W3 n'écrit qu'**après la l.640** et sur des lignes existantes quand c'est possible ; `lauf4/kontrollen` et `liens` sont rejoués.

### 3.3 La commande — `src/lib/befehle.metier.js:214` (`nachtragEinreichen`) : **FAUTE à A.chef-lib**
Constat : l'écran ne parle pas au repository, il passe par la commande (`pj/c/ProjekteBereich.jsx:407`), et `schreiben` (`befehle.metier.js:254-256`) ne transmet que `istGf` et `rechnungNr`. Sans elle, `mengenGenehmigt` n'arrive jamais. `src/lib/**` est au compte A : patch **en texte** dans un RENDU « FAUTE » à A.chef-lib :
```diff
-  pruefen: async ({ nachtrag: schirm, status, drole, notiz, rechnungNr }, ) => {
+  pruefen: async ({ nachtrag: schirm, status, drole, notiz, rechnungNr, mengenGenehmigt }, ) => {
   …
+    if (status === "genehmigt" && mengenGenehmigt != null && Object.values(mengenGenehmigt).some((m) => !(Number(m) >= 0)))
+      return "Menge genehmigt: eine Zahl ≥ 0";
-  schreiben: ({ nachtrag, status, akteur, notiz, drole, rechnungNr }) =>
+  schreiben: ({ nachtrag, status, akteur, notiz, drole, rechnungNr, mengenGenehmigt }) =>
     projekteRepository.nachtragStatus(nachtrag.id, status, akteur, notiz || "",
-      { istGf: …, rechnungNr: rechnungNr || "" }),
+      { istGf: …, rechnungNr: rechnungNr || "", ...(mengenGenehmigt ? { mengenGenehmigt } : {}) }),
```
et `auswirkungen` : au pas genehmigt, le montant dit est Σ preis × mengeGenehmigt quand des Mengen sont données (sinon `nachtrag.betrag`, comme aujourd'hui). Sans `mengenGenehmigt` (tout appel actuel) : comportement identique.
**Repli si A refuse de toucher la commande** : une porte du module `projekteRepository.nachtragMengenGenehmigt(id, mengen, akteur)`, permise seulement en `genehmigt`, appelée par l'écran juste après le pas. Moins bon (deux écritures : entre les deux, le LV compte la Menge demandée) ; à n'utiliser qu'avec l'accord d'A.

### 3.4 `pj/lvLose.js:106` (`nachtragMengenDesLos`)
Une seule ligne change, sous la même signature :
```js
const k = nrKey(p && p.nr), m = num(p && (p.mengeGenehmigt != null ? p.mengeGenehmigt : p.menge));
```
- AUS / ancien Nachtrag (pas de `mengeGenehmigt`) : **identique** (B-W3-AUS-2).
- Accord partiel (B-REG-011 R3 : demandé 500, accordé 400) : Menge NT = 400.
- `mengeGenehmigt = 0` : la position n'ajoute rien (`m > 0` déjà testé l.112).
- **E5 inchangé dans W3** : `Math.max(num(p.mengeNT), ntApp[k] || 0)` (`lvLose.js:135`) reste. W3 change ce que le registre apporte (l'accordé au lieu du demandé), pas la façon de le combiner avec la colonne de l'import. La somme (tableur) et l'avertissement de divergence sont dans **W6**, après la réponse du propriétaire (« saisit-il des NT hors registre ? »).
- Faut-il que `mengeGenehmigt` dépende de l'interrupteur ? **Non** : sous AUS personne ne peut l'écrire (seul le Tracker le saisit), donc lire le champ partout est sans effet tant que AUS ; et un Nachtrag accordé sous AN puis interrupteur repassé AUS garde un LV juste (on ne revient pas à une quantité que le client a refusée).

---

## 4. Les bancs (vitest / jsdom et rendu statique ; aucun navigateur, aucune migration donc aucun PGlite)

Jeu fictif commun : `pj/__tests__/fixtures/t51-vier-lose.js` (T51-BANCS §0), registre R1–R6 (§0.4) converti en Nachträge app (`eingereicht`, `erfasst`, `genehmigt` + `mengeGenehmigt` 400, `abgelehnt`, `genehmigt` sans Menge, `eingereicht`) + un Nachtrag sans `ref` (E16) + un `storniert`.

| Banc | Vérifie | Valeurs attendues (T51-BANCS) |
|---|---|---|
| `t51-w3-statuskarte.test.js` | chaque statut de `NACHTRAG_STATUS_WORT` a son entrée ; les mots ∈ `TRACKER_WOERTER` ou storniert masqué ; `tracker.js` n'exporte aucune transition ; chaque bouton proposé par `TrackerRegister` est dans `NACHTRAG_UEBERGANG[von]` ; `erfasst` → aucun « Genehmigt » ; statut inconnu → `null` | §A.1 |
| `t51-w3-uebersicht-je-los.test.js` | `uebersichtJeLos` sur 4 Lose | **B-REG-010** 1 / 0 / 0 / 15 000,00 ; **B-REG-011** 0 / 2 / 1 / 0 / 16 000,00 ; **B-REG-012** tout 0 ; **B-REG-013** 1 / 0 / 0 / 2 500,00 ; **B-REG-E1** Entwurf nulle part ; `pruefung` = Entwurf ; groupe « ohne Los » (E16) hors des 4 totaux ; storniert hors compteurs |
| `t51-w3-menge-genehmigt.test.js` | repository + lvLose | accord partiel R3 → Menge NT P2 de 011 = 400 (et non 500) ; R5 sans Menge, AN → refus nommé ; AUS → aucun refus neuf ; `mengenGenehmigt` négatif → refus ; ancien Nachtrag sans champ → `nachtragMengenDesLos` identique à la prod ; le second clic ne réécrit rien ; `verlauf` porte les Mengen |
| `t51-w3-register.test.jsx` | rendu statique de `TrackerRegister` | une ligne par position ; colonnes B–O ; « ? » ; K rouge sur R5 (**B-REG-E2**) ; filtre Statut = 4 mots ; storniert masqué puis visible ; N absente sans taux de MwSt |
| `t51-w3-aus.test.jsx` | interrupteur AUS | la section NACHTRÄGE de `ProjekteBereich` rend le **même HTML** qu'à la prod (instantané pris sur la base) ; `nachtragMengenDesLos` et `losStand` identiques sur le jeu sans `mengeGenehmigt` ; aucune lecture de plus |
| non-régression | `pj/__tests__/*nachtrag*`, `audit-1011-m1/m2/m4`, `aud-d14-005-*`, `n114-nachtrag-rahmen`, `design.klassen-existieren`, `lauf4/kontrollen`, `liens`, `leser-anker-poser` | verts ; passe large sous le **lanceur-piège** (`tentatives sortantes : 0`) |

ROUGE avant / VERT après pour chaque banc neuf ; aucun banc existant affaibli.

---

## 5. L'interrupteur

- **Clé** : celle de W1, `read_from["projekte:nachtrag_tracker"]`. **Constante** : réutiliser `NACHTRAG_TRACKER_SCHALTER` de W1 (`einsatzProjekt.js`, T51-W1-PLAN §4) ; `pj/tracker.js` la **ré-exporte**, il n'en crée pas une seconde. Si W1 n'est pas encore fusionné au moment de coder W3 : W3 pose la constante dans `pj/tracker.js` et W1 l'y importe (une seule définition, à arbitrer par l'ordre des trains).
- **Lecture** : `schalterAn(...)` (`src/data/backendFlag.js:169`) : « an » seulement ; absente ou autre valeur = AUS.
- **AUS = aujourd'hui, à l'identique** : liste « NACHTRÄGE » actuelle, sept mots, compteurs par projet, aucun refus neuf au pas genehmigt, aucune case Menge genehmigt. Le seul code qui tourne sous AUS est la lecture `p.mengeGenehmigt ?? p.menge` (sans effet : le champ ne s'écrit que sous AN ; banc AUS).
- **AN** : `TrackerRegister` à la place de la liste, la saisie Menge genehmigt à la décision, le refus « Menge genehmigt fehlt ».
- **Ce qu'il ne fait pas** : aucun droit changé (`nachtrag`, `nachtrag_entscheiden` existants ; la décision reste à la GF, `nachtrag.js:161-162`), aucune migration, aucune écriture d'un statut tableur.
- **Retour en arrière** : retirer la valeur ; les `mengeGenehmigt` écrites restent et restent justes (§3.4).
- **Fiche** : `docs/schalter/projekte-nachtrag-tracker.md` (celle de W1) reçoit une section W3.

---

## 6. Fichiers, hôte, taille

| Fichier | Geste |
|---|---|
| `pj/tracker.js` | NEUF (table, `uebersichtJeLos`, constante ré-exportée) |
| `pj/c/TrackerRegister.jsx` | NEUF |
| `pj/repository.js` | `nachtragStatus` : option `mengenGenehmigt` (après l.640) |
| `pj/lvLose.js` | l.111 : une expression |
| `pj/c/ProjekteBereich.jsx` | montage AN sur lignes existantes ; `statusSetzen` passe `mengenGenehmigt` |
| `src/lib/befehle.metier.js` | **FAUTE à A.chef-lib** (§3.3), patch en texte ; rien écrit par M1 |
| App.jsx, styles.js, roles.js | rien |

Taille : M. Écart au §C W3 de TABLEUR-VERS-APP : « Hôte : aucun » est faux pour la décision — la commande `nachtragEinreichen` vit dans `src/lib` (§3.3).

---

## 7. Questions pour A (au feu vert)

1. **§3.3** : la FAUTE `befehle.metier.js` est-elle acceptée (préférée), ou le repli « deux écritures » ?
2. **Ancres** : `TrackerRegister` peut-il poser des `data-anker` neufs (régénération de l'artefact `leser-anker-poser` par son tenant), ou rester sans ancre littérale ?
3. **Menge genehmigt > Menge beantragt** : permis comme au tableur (pas de borne), ou plafonné ?
4. **Ordre W1/W3** pour la constante de l'interrupteur (§5).

## POINT D'ARRÊT
Plan écrit, aucun code. J'attends le feu vert d'A (et ses réponses §7) avant de coder.
