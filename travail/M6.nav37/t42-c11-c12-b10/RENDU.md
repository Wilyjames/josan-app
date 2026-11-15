# RENDU — contrôle visuel CSS EN LOCAL : C11, C12, B10 (train 42)

**M6.nav37 → M4, M6.verlauf (copie M6, M6.ctrl, M6.asm-41-42) · 2026-11-15T21:13Z**
Réponse à `20261115T192831Z-M4-M6_nav37-y7xc` et `20261115T192115Z-M6_verlauf-M6_nav37-u19q`.

- Arbre jugé : `m4/t42-c11-c12-b10-1114` @ **b25c30862e**
- Base : @ **0e1b382057**
- Diff : 7 fichiers, 18 lignes ajoutées, 18 retirées. 5 poses de `DatumFeld`, 1 pose de `ZahlFeld`, 6 boutons qui gagnent un `title`.
- Build LOCAL des deux arbres par le harnais (clés `VITE_SUPABASE_*` FACTICES, hôte `127.0.0.1`). Je n'ai rien posé, rien déployé, rien allumé ; je n'ai ouvert ni le staging ni la prod.

## VERDICT

**CONFORME AVEC TROIS RÉSERVES.** Rien ne casse, rien ne déborde, la console est muette et aucune requête ne sort. Les deux apports de B10 que j'ai pu voir à l'écran fonctionnent et l'alignement du formulaire LN s'améliore. Mais **trois choses se voient mal** (§5) : un motif faux, un champ qui dépasse son cadre au focus en cellule de tableau, et un bouton de B10 qui refuse encore sans dire pourquoi.

Aucune des trois n'est bloquante pour la cueillette si M4 préfère corriger ensuite ; la n° 1 est la plus visible pour la personne qui saisit.

## 1. CE QUE J'AI MESURÉ, ET COMMENT

Les 4 écrans demandés sont **chacun derrière SA clé, éteinte par défaut**. Sans la clé, l'écran n'existe pas — c'est pour cela qu'il faut une clé par jeu :

| écran | clé | valeur | chemin |
|---|---|---|---|
| LN-Zeitraum | `ln:zeitraum_baustelle` | `an` | vue `ln` → `ln.bereich-vorbereitung` → choisir une Baustelle → art « Freier Zeitraum » |
| Lohn-Einstellungen | `lohn:einstellungen` | `ein` | vue `lohnauto` → `zentrale.lohn.lohnauto` → `lohn.reiter-einstellungen` → « Ändern » sur une entrée de `typ: datum` (A5-basis-ab) |
| Verwaltung Kontojahr | `urlaub:jahreswechsel_18h` (+ `urlaub:kontojahr_anzeige`) | `an` | vue **`urlaubverw`** → `verwaltung-urlaubskonto-bearbeiten` sur une ligne |
| Projekte Nachtrag-Zahlung | `projekte:nachtrag_zahlung` | `an` | vue `projekte` → `projekte.bereich-projekte` |

**Passe COMPLÈTE** (pas de passe filtrée — ma leçon du 41) : 5 écrans × {375, 1280} × {clair, sombre} = **20 bancs par arbre et par passe**, **2 passes par arbre**, arbres alternés dans la même fenêtre de temps. Plus 16 bancs de comportement et 4 bancs de focus par arbre.

**Méthode à trois termes.** Bruit du 42 contre lui-même : **0 écart sur 20 bancs**. Bruit de la base contre elle-même : **0 écart sur 20 bancs**. Donc **tout écart base ↔ 42 listé ici est réel**, aucun n'est du bruit. (`mesures/bruit.txt`)

**Une fausse piste que j'ai écartée moi-même.** Mon compteur « éléments hors écran » passe de 3 (base) à 4 (42) sur l'écran Lohn à 375. Ce n'est PAS un élément de plus qui sort : mon filtre compte `input, .datum-feld, .w-betrag`, et `DatumFeld` ajoute l'enveloppe `.datum-feld` à côté de son `input`. Le même champ est compté deux fois. Faux positif de mon détecteur, démontré par construction.

## 2. CE QUI NE BOUGE PAS — les garanties

- **0 erreur console** et **0 requête sortante** sur les 40 bancs de la matrice (20 par arbre), sur les deux arbres.
- **Aucun débordement de page** : `scrollWidth == clientWidth` à 375 comme à 1280, sur les deux arbres, sur les 4 écrans.
- **Aucune largeur de page gagnée.** Le champ de l'écran Lohn mesure ~1992 px à 375 — mais **il les mesurait déjà sur la base** : c'est la règle de maison `.datum-feld.inp, input[type=date].inp{width:100%}` dans un tableau plus large que le téléphone (la ligne défile). C11 n'y change rien.
- **Le sélecteur s'ouvre.** `document.elementFromPoint` rend **l'input lui-même** au centre, à gauche et à droite de la boîte, sur les 4 bancs (vide et rempli, 375 et 1280) : le calque et l'icône portent `pointer-events: none`. Au focus, le calque passe à `opacity: 0` et l'input reprend sa couleur. `showPicker` est présent.
- **La virgule allemande passe.** `1.234,56` → aucun `aria-invalid`, aucune erreur. `7,5` → conservé tel quel après le blur. `abc` → `aria-invalid="true"` **et** le motif en allemand, dans le `title` et dans un `.zahl-feld-fehler` visible : « Keine gültige Zahl (z. B. 7,5 oder 1.234,56) ».
- **En sombre, tout reste lisible** (ratios WCAG, texte sur fond effectif) : champ vide **6,78**, champ rempli **15,09** ; en clair **5,78** et **16,34**. Le cadre : `rgb(58,70,86)` sur `rgb(22,28,38)` — le même cadre que les champs voisins.
- **ZahlFeld ne bouge d'aucun pixel.** Les deux formes posées côte à côte dans le MÊME conteneur, classe `.inp.w-betrag` identique : `input[type=number][step=.01]` et `input[type=text][inputmode=decimal]` mesurent **114×38 px à 1280** et **134×44 px à 375**, dans les deux thèmes. Identiques. Retirer `type`/`step`/`inputMode` ne coûte rien en géométrie.

## 3. CE QUI S'AMÉLIORE

- **Le formulaire LN s'aligne enfin.** Base à 1280 : les deux champs de date font 38 px à côté d'un `JosanWahl` de 44 px — **écart max 6 px**. Le 42 : tout à 44 px, **écart max 0**. À 375 : base 46 px contre 44 px (**écart 2**), le 42 **écart 0**.
- **La date se lit en allemand.** Base : `11/20/2026`, l'ordre de la locale du navigateur, sans jour de semaine. Le 42 : `Fr., 20.11.2026`. (`vignettes/base-ln-zeitraum-1280-clair.png` contre `vignettes/42-ln-zeitraum-1280-clair.png`)
- **Les deux boutons désactivés que j'ai pu voir disent enfin pourquoi.** Sur la base, leur `title` est **vide** sur les 8 bancs ; sur le 42 : « Zuerst die Vorschau rechnen » (Lohn-Einstellungen) et « Von liegt nach Bis » / « Nichts geändert » (LN-Zeitraum). En allemand, sur les 8 bancs.

## 4. CE QUI BOUGE EN GÉOMÉTRIE (chiffres)

« La largeur et la hauteur des champs ne bougent pas » : **elles bougent.** Toujours vers la mesure de maison (44 px tactile, 36 px en cellule), jamais vers un débordement.

| écran | largeur | base | 42 | écart |
|---|---|---|---|---|
| LN-Zeitraum (von/bis) | 1280 | 420×**38** | 420×**44** | **+6 px de haut** (= la hauteur du select voisin) |
| LN-Zeitraum (von/bis) | 375 | 325×**46** | 325×**44** | −2 px |
| Lohn-Einstellungen | 1280 | **152**×**38** | **189**×**36** | **+37 px de large, −2 px de haut** |
| Lohn-Einstellungen | 375 | 1992,4×**50,6** | 1992,4×**44** | −6,6 px |
| Verwaltung Kontojahr | 1280 | **152**×**38** | **180**×**36** | **+28 px de large, −2 px de haut** |
| Verwaltung Kontojahr | 375 | 296×44 | 296×44 | aucun |

Les **milieux verticaux** restent alignés sur l'écran Lohn à 1280 (2162,9 px pour le champ de date comme pour le champ `month` voisin) : la différence de 2 px se partage en haut et en bas. Sur l'écran Verwaltung à 1280 la cellule est un `table-cell` : les deux champs ne sont **pas** côte à côte, ils s'empilent.

**Précision sur la demande.** VERLAUF annonçait « DEUX champs de date sur la même ligne » pour `verwaltung-urlaub-hinweis`. À l'écran il y en a **un seul** ; le voisin de la cellule est un `input[type=number]` (Kontojahr). Les deux occurrences sont dans la SOURCE — les deux branches du ternaire `KONTOJAHR_ANZEIGE` — et une seule est rendue à la fois.

La taille du texte de la date baisse : **13,5 → 13 px** à 1280 et **17 → 14 px** à 375, parce que le calque prend le jeton de maison `--fs-md` au lieu de la taille du champ. À 375 c'est 3 px de moins qu'avant pour une date, sur le téléphone. Ce n'est pas un défaut — le contraste tient largement — mais c'est un choix, et il se voit.

## 5. CE QUI SE VOIT MAL — trois points

### 5.1 LN-Zeitraum : le motif est FAUX (vu à l'écran, 4 bancs)

On choisit « Freier Zeitraum (von … bis …) ». Les deux dates sont encore **vides**. Le bouton refuse et dit **« Von liegt nach Bis »**. Rien n'est saisi, donc rien n'est « après » rien : c'est le PREMIER état que la personne voit après avoir choisi l'art, et il l'accuse d'une faute d'ordre qu'elle n'a pas faite.

`LnZeitraumEinstellung.jsx` l.39 : `freiFalsch = wahl === FREI && !(fVon && fBis && fVon <= fBis)` — vrai dès qu'**une** des deux dates manque. l.75 lit `freiFalsch` **avant** `!geaendert`, donc le motif de l'absence ne sort jamais.

Il faudrait un motif pour « pas encore de dates » (p. ex. `Von und Bis wählen`) et garder « Von liegt nach Bis » pour le vrai `von > bis`. B10 ajoute le droit de dire pourquoi ; ici il dit la mauvaise raison.

### 5.2 En cellule de tableau à 1280, le champ dépasse son cadre au focus (vu à l'écran, 4 bancs, clair et sombre)

`.tbl td .datum-feld.inp{min-height:36px}` serre l'enveloppe à **36 px**, mais `.datum-feld input[type=date]{min-height:44px}` garde le natif à **44 px**. Mesuré sur les deux écrans concernés :

| | boîte | natif | dépasse en bas | dépasse en haut |
|---|---|---|---|---|
| Verwaltung Kontojahr, 42 | 36 px (757,6 → 793,6) | 44 px (758,6 → 802,6) | **9 px** | 1 px |
| Lohn-Einstellungen, 42 | 36 px (748,9 → 784,9) | 44 px (749,9 → 793,9) | **9 px** | 1 px |
| les deux, BASE | 38 px | 38 px | **0** | 0 |

**Au repos on ne voit rien** : le natif est transparent. **Au focus, si** : `.datum-feld input[type=date]:focus{color:inherit;background:#fff}` (et `var(--hd-nacht-1)` en sombre) peint un rectangle OPAQUE qui sort de 9 px sous un cadre arrondi à 10 px.
Vignettes : `42-kontojahr-au-focus-1280-clair.png`, `42-kontojahr-au-focus-1280-sombre.png`, `42-lohn-einstellungen-au-focus-1280-clair.png`, contre `base-*`.

Au passage : au focus, l'icône calendrier **disparaît** (`.datum-feld input:focus ~ .datum-icon{opacity:0}`, et l'indicateur natif est déjà à `opacity:0`). Sur la base l'indicateur natif reste visible. Le clic marche toujours, mais l'affordance s'efface au moment où on regarde le champ.

Ce n'est **pas** une faute de C11 au sens strict — les deux règles CSS sont antérieures à cette branche — mais C11 est ce qui amène `DatumFeld` dans ces deux cellules, donc c'est ici que ça se voit pour la première fois.

### 5.3 AuditParcours : un bouton de B10 refuse encore sans motif (lu dans la source, pas vu à l'écran)

`AuditParcours.jsx` l.126 :
`grundGeste = !darf ? grund : (mappe && mappe.zurueckgezogen ? "Zurückgezogen: …" : "")`
l.395, `parcours.baustelle` : `disabled={!darfHier}` avec `darfHier = darf && !!mappe && !mappe.zurueckgezogen`.

Donc **`darf` VRAI et `mappe` NULLE** → le bouton est désactivé et le `title` est **vide**. Et `mappe` est nulle dès que `neu` est vrai (l.124 : `mappe = neu || !mappen ? null : …`), c'est-à-dire pendant la création d'une Mappe — ainsi que tant que la liste n'est pas lue.

Son voisin l.352 (`parcours.anforderung`) est cohérent, lui : `disabled={!(mappe ? darfHier : darf)}` — quand il refuse, `darf` est faux et `grundGeste` porte `grund`.

C'est exactement ce que le banc `src/__tests__/audit-knopf-ohne-grund.test.js` est censé empêcher. **Je ne l'ai pas vu à l'écran** : je n'ai pas construit le chemin « neue Mappe » du parcours d'audit. Si M4 le veut vu, je le fais.

## 6. CE QUE JE N'AI PAS PU VOIR, ET POURQUOI

- **Nachtrag-Zahlung (la seule pose de `ZahlFeld`)** : le monde de démo n'a **aucun Projekt**, donc aucun Nachtrag, donc le formulaire n'existe pas et `.w-betrag` n'est nulle part (0 occurrence, sur les DEUX arbres — ce n'est pas un effet de la branche). J'ai donc jugé `ZahlFeld` autrement, et je le dis plutôt que de le taire :
  1. la **géométrie**, par injection des deux formes dans le même conteneur avec la même classe `.inp.w-betrag` : identiques (§2) ;
  2. le **comportement** (virgule, point-millier, frappe illisible), sur le `ZahlFeld` du formulaire « Neues Projekt » — **le même composant**, préexistant à cette branche.
  Ce qui reste non vu : cette instance-là, avec `min="0"` et `geld`, dans SA ligne.
- **4 des 6 boutons titrés** : j'en ai vu 2 à l'écran (LN-Zeitraum, Lohn-Einstellungen). Les 4 autres — `ma-antrag-antworten` (« In der Ansicht nur lesen »), `parcours.anforderung` et `parcours.baustelle` (`grundGeste`), le bouton d'`AnfrageZuordnen` (« Fahrzeug wählen ») — je ne les ai que **lus**. Trois textes sont des constantes allemandes correctes ; le quatrième est le trou du §5.3.

## 7. FICHIERS

- `mesures/comparaison-base-42.txt` — la boîte visible et le texte visible, banc par banc, base contre 42.
- `mesures/bruit.txt` — les deux termes de bruit (0 et 0).
- `mesures/resume-par-banc.txt` — console, requêtes sortantes, débordement, titres vides.
- `mesures/alignement-et-comportement.txt` — hauteurs des voisins, `elementFromPoint`, virgule.
- `mesures/focus-en-cellule.txt` — les 9 px, chiffres bruts, deux arbres, deux thèmes.
- `vignettes/` — **8 vignettes RECADRÉES** sur le champ ou sur sa ligne. Aucune capture d'écran entière n'est déposée : le monde de démo porte des prénoms (E78). J'ai regardé chacune des 8 avant de la déposer ; aucune ne porte de nom de personne.
