# T9 · L'expérience premium par rôle (Tagesbericht, pour le concept v7)

Agent T9 · lecture seule de `/home/user/tb-wt` (tête `20d67e1975`) · aucune pose, aucun fichier du dépôt touché, serveur vite non lancé.
Maquettes jetables : `/tmp/claude-0/-home-user-josan-app/a70c5aff-34f3-5dfd-a40f-0f67f9264c81/scratchpad/t9/` (5 pages HTML autonomes, 20 PNG, `messungen.json`, sources et script dans `t9/src/`). Données inventées (« Person A–F »), libellés allemands.

---

## 1. Ce qui existe dans le code (preuves)

**Gabarit maison**
- Jetons clair/sombre : `src/styles.js:9399-9467` (`--grund`, `--flaeche`, `--tinte`, `--akzent`/`--akzent-tx`, 5 statuts `--st-*` + `-fl`), sombre sous `[data-theme=dark]` (`src/styles.js:9468-9497`). Palette : `src/styles/tokens.js:6-25`. L'or de marque ne porte jamais de texte sur fond pâle (`src/styles.js:9409-9419` : 2,73:1) ; le texte or = `--akzent-tx`.
- Échelle typo `FS_SKALA` (`src/styles/tokens.js`), espacements `--sp-1…7`, rayons `--r-s/m/l` (10/14/20), cible `--tap:44px` (grep `src/styles.js`).
- La bande du Ressort : `ZentraleBand` + `src/modules/gemeinsam/enteteModell.js:40-58` (`modulBandMelden`, `useModulBandMelden`) ; habillage `src/styles/kopfPremium.js:40-75` (bande nuit, pastilles, active en or `--gold`). Pastilles à 44 px : `src/styles/bueroEcrans.js:49`, `src/styles/breiteFein.js:108`.

**Stufe A (lots livrés dans la branche)**
- `MeinTagesbericht.jsx:150-155` annonce Jahr/Monat/KW/Tag à la bande ; repli = petit titre + onglets (`:183-201`). `TagesberichteTeam.jsx:42-46,139-140` annonce Cockpit/Kalender/Lesen/Stamm.
- Saisie : `TagEditor.jsx` — statut en `<select>` (`:276-287`), Von/Bis en champ texte + datalist (`ZeitWahl.jsx:4`), une `ThemaKarte` par tâche avec **trois textareas ouverts** (`ThemaKarte.jsx:46-49`, `rows={3}`), enregistrement auto après 1,5 s (`TagEditor.jsx:41`), Strg+S, 40001 « Ein anderes Gerät war schneller » (`:340-344`), un seul bouton « Speichern » en bas (`:347-354`).
- Remplacement : bloc `tb-funktion--vertretung` + mot « Vertretung » (`TagEditor.jsx:319-323`). Le serveur rend `vertretung_aktiv` = jours où le titulaire a le statut urlaub/krank/frei, **sans le statut** (`supabase/migrations/20261124210000_tagesbericht_basis.sql:380-391`, commentaire `:52-55`). `STATUS_PRIVAT=["krank"]` (`konstanten.js:30-31`).

**Constats bloquants pour l'expérience (à remonter à M8.ctrl / T10)**
1. **Aucune feuille `tb-*` dans la tête** : `src/styles/tagesbericht.js` (lot A9, contrat `docs/tagesbericht/VERTRAG-STUFE-A.md:73-93,110`) n'existe pas ; grep `tb-` dans `src/styles*` = 0. Tel quel, le module s'affiche en HTML brut.
2. **La bande ne portera jamais les onglets** : `ENTETE_ALLE_VIEWS` (`enteteModell.js:25`) ne contient ni `tagesbericht` ni `tagesberichte_team` → `enteteVueAn()` rend toujours `false` → toujours le repli (titre + onglets propres), contraire à la règle « pas de gros en-tête ». Une ligne à ajouter (fichier commun, jeton de coordinateur).
3. **`vertretung_aktiv` arrive trop tard** : il naît du statut que le titulaire **écrit lui-même** ce jour-là ; or une date future est refusée (`migration:432`, `p_datum > v_heute`) et une personne malade n'écrit pas son rapport. En pratique le remplaçant ne voit presque jamais « à vertreten » le jour même. Il faut une autre source (§2.3).
4. App non câblée dans le worktree (`src/App.jsx` absent de la tête ; `schalter.js` prêt).

---

## 2. Le concept : une expérience premium par rôle

### 2.1 Principes communs (tous rôles)
- **Une bande, pas d'en-tête** : la bande compacte du Ressort porte titre + pastilles ; l'écran commence directement par le travail. Le Leitsatz descend en bas de page (une ligne en italique), pas en tête.
- **Le téléphone d'abord pour écrire, le bureau d'abord pour lire.** À 390 px : une colonne, barre basse collante (état d'enregistrement + action principale). À ≥ 980 px : deux colonnes (travail | contexte), largeur max 1240 px.
- **Mesures obligatoires de chaque écran** (banc visuel T10) : `scrollWidth ≤ innerWidth`, toute cible ≥ 44×44, tout texte ≥ 4,5:1 (placeholders compris), clair ET sombre, 390 et 1500.
- **Jetons seulement** ; l'or plein (`--gold`) n'est qu'un fond de bouton/pastille active avec encre `#221A08` ; le bleu `--st-info` = la couleur de la **Vertretung** partout (bandeau, bloc, souligné dans la KW, pastille cockpit).
- `font-size:16px` dans tout champ (pas de zoom iOS).

### 2.2 Personne de bureau — « le jour en 30 secondes » (maquette 1)
Ordre de l'écran Tag, de haut en bas :
1. Navigation du jour ◀ « Dienstag, 24. November · KW 48 · Heute » ▶ (44 px).
2. **Bande KW de 7 jours** (pastille verte = erfasst, rouge = offen, souligné bleu = vertretung, bord or = aujourd'hui) : un tap ouvre le jour. Au bureau elle passe dans la colonne droite.
3. **1 · Status** en puces radio (Büro, Homeoffice, Außendienst, Urlaub, « Mehr … » pour les 6 autres) au lieu du `<select>` : un tap.
4. **2 · Zeit** : Von/Bis en gros boutons + heures calculées + « Wie immer » (heure standard de la personne, réglage existant du lot 1) — un tap.
5. **3 · Themen** : barre de progression « 2 von 4 » ; chaque tâche est **une ligne repliée** (numéro, titre, aperçu de « Erledigt ») ; un tap déplie les trois champs. Une tâche saisie a son numéro en vert. Repliées par défaut = l'écran tient sur 1,5 hauteur de téléphone au lieu de 4.
6. Sous Geplant/Zielbezug, des **puces de complément** (« Bis Freitag », « Kein Hindernis ») : du texte inséré, jamais une écriture cachée.
7. **Barre basse** : « ✓ Gespeichert · 09:41 · 2 von 4 Themen » + « Tag fertig » (pas « Speichern » : l'enregistrement est automatique ; « fertig » enregistre tout de suite et passe au jour ouvert suivant).
- Au bureau : colonne droite = KW, aide clavier (Strg+S, Tab), et la carte « Gestern geplant » (étape F, T5 : reprendre d'un geste ce qui était prévu hier).
- Refus/limites : jour futur = lecture seule (règle existante) ; 40001 = bandeau dans la barre basse + « Neu laden » ; aucun texte n'est jamais rempli sans geste.

### 2.3 Remplaçant — « Funktion zu vertreten », sans motif (maquette 2)
- Bandeau bleu en tête : **« Funktion zu vertreten: Disposition Süd »** + période (« Heute und morgen (25.–26.11.) »). Jamais Urlaub/Krank/Frei, jamais le rapport ni l'heure du titulaire.
- Ses propres fonctions d'abord, puis le bloc de la fonction remplacée, **bord pointillé bleu** + pastille « Vertretung ». La barre de progression compte les deux.
- Bande KW : les jours à vertreten soulignés en bleu (on voit demain d'avance).
- Colonne contexte : « Hinweis zur Funktion » (note de passation du référentiel, étape D/T3) et « Was Sie hier nicht sehen » (transparence DSGVO en une phrase).
- **Source du signal** (constat 3) : la v7 doit choisir. Options : (a) la leitung pose « zu vertreten von–bis » dans le référentiel (une affectation `vertretung` datée existe déjà : la rendre active **sans** dépendre du statut du titulaire) — sans paie, sans OUI M3, proposé ; (b) absences validées en lecture seule — **soumis au OUI M3** (lien (a) du §2 du concept v6) ; (c) laisser le titulaire déclarer à l'avance son absence (« Abwesend von–bis », sans motif) — exige d'accepter une date future pour ce seul champ.
- Cas limites : deux remplaçants le même jour → chacun voit la fonction, la GF voit les deux ; le remplaçant est lui-même absent → la GF voit « nicht vertreten » (cockpit) ; une tâche remplacée écrite reste dans le rapport du remplaçant (déjà : `themenAmTag`, `logic.js:12-14`).

### 2.4 Geschäftsführung — cockpit au bureau + fil de Rückmeldung (maquette 3, étape B)
- Bande : Cockpit · Kalender · Lesen · Stamm · **Rückmeldung (3)** (pastille compteur, étape B).
- 4 tuiles cliquables (filtre) : Quote KW, Offene Tage, Ø Stunden, **Braucht GF** (B).
- Cartes personnes 2 colonnes : monogramme, fonctions (« (V) » pour vertretung), pastille d'état du jour (heute erfasst / gestern offen / vertritt / abwesend / braucht GF), quote et heures à droite. Mini-matrice de la KW dessous.
- **Colonne droite = le fil** : la citation du champ (« Zielbezug & Hindernisse » de la personne, en encadré or), les messages GF ↔ personne, réponse, puis « Erledigt », « Zielgespräch planen » (Termin, étape B), « Bericht öffnen ». Au téléphone : le fil s'ouvre en plein écran (feuille), la liste au-dessous.
- Règles : un fil = **une entrée** (personne, jour, tâche, champ) ; seule la personne et la leitung le lisent ; « braucht GF » est posé par la personne (case sur le champ Zielbezug), retiré par « Erledigt » ; jamais de note/score sur la personne.

### 2.5 GF — réserve de la KW (maquette 4, étape C)
- Pastille « Reserve KW » dans la bande. Liste des **signaux des modules** (Material, Unterkunft, Fuhrpark, Projekte…) proposés comme tâches de la KW suivante. Chaque signal porte **son unique responsable**, dérivé de la fonction (« Funktion Material · Lager → Person E (abwesend) → Vertretung Person A ») : la chaîne titulaire → remplaçant est visible.
- Actions : « Person X übernimmt » (or), « Andere Person », « Verwerfen » ; « Alle zuständigen übernehmen » en masse ; signal sans fonction → « Person wählen … ».
- Colonne droite : **Last je Person** (tâches fixes + réserve), rouge au-delà d'un seuil (proposé : 10), avec suggestion de répartir.
- Effet : lundi, la tâche apparaît dans le rapport de la personne avec sa source ; les autres ne reçoivent pas de cloche (moins de bruit, T2).

### 2.6 Administrator — référentiel et passation (maquette 5)
- Même espace que la GF (même droit `sonder.vollzugriff`), pastille Stamm active. Liste des fonctions à droite (couleur, titulaire, nb de tâches, alerte « Vertretung fehlt ») ; à gauche la **frise de la fonction** (titulaire depuis, vertretung en cours, passation planifiée) et le formulaire **« Übergabe planen »** : nouvelle personne, « gültig ab », ce que devient l'ancienne (Vertretung bis …), tâches reprises, note de passation (D). « Nichts wird gelöscht : die alte Zuordnung endet am Vortag » (règle `archiviert_am`, jamais de DELETE).
- Carte « Prüfung » : fonction sans remplaçant, fonction sans titulaire aujourd'hui.
- L'admin écrit aussi son propre rapport s'il est compte bureau (profil principal) : même écran que 2.2.

---

## 3. Ce que voit chaque rôle

| Rôle | Voit | Ne voit jamais |
|---|---|---|
| Personne de bureau | son rapport (Jahr/Monat/KW/Tag), ses fonctions du jour, ses fils de Rückmeldung (B), ses tâches de réserve (C) | le rapport d'un collègue, le cockpit |
| Remplaçant | en plus : « Funktion zu vertreten » + période, les tâches de la fonction, la note de passation | statut, motif, texte, heures du titulaire |
| GF | tout : cockpit, calendrier, lecteur, fils, réserve, référentiel ; vertretungs en cours | données de paie (aucune) |
| Admin | idem GF ; accent sur le référentiel et la Prüfung | idem |
| Mitarbeiter | **rien** : aucun menu, RPC refusée (42501) | tout |

---

## 4. Données et serveur
- Stufe A suffit pour 2.2 (aucune donnée neuve : « Wie immer » = heure standard existante ; puces de complément = texte côté client).
- 2.3 option (a) : `tagesbericht_lesen` rendrait `vertretung_aktiv` aussi pour les jours d'une affectation `vertretung` **marquée active par la leitung** (colonne booléenne ou art `vertretung_fest`) — migration, lot D.
- 2.4 (B) : table `tagesbericht_rueckmeldungen` (entrée, auteur, texte, erledigt_am, archiviert_am), RPC lire/écrire limitées à la personne + leitung ; drapeau `braucht_gf` sur l'entrée. T8 pour DSGVO.
- 2.5 (C) : `tagesbericht_reserve` (signal_ref, quelle_modul, funktion_id, zustaendig, kw, entscheidung) ; lecture des signaux des modules en lecture seule (T2/T7).
- Aucun lien paie. Absences validées = soumis au OUI M3.

## 5. Clé et découpage
- **Lot T9-0 (Stufe A, immédiat)** : feuille `src/styles/tagesbericht.js` (A9) sur ces maquettes ; 2 vues ajoutées à `ENTETE_ALLE_VIEWS` ; statut en puces, tâches repliables, barre basse — sous la clé existante `tagesbericht:modul` (pas de clé neuve : c'est la finition de la Stufe A).
- B : clé `tagesbericht:rueckmeldung` · C : `tagesbericht:reserve` · D (vertretung active, passation) : `tagesbericht:funktionen` · F (« Gestern geplant ») : `tagesbericht:entwurf`. Chaque clé absente = l'écran de la Stufe A, la pastille de bande disparaît.

## 6. Risques ; soumis au OUI M3
- Le module sort sans styles (constat 1) — risque visible n°1.
- Le remplaçant ne voit rien le jour même (constat 3) — promesse du concept non tenue sans 2.3 (a/b/c).
- `vertretung_aktiv` laisse deviner au remplaçant que le titulaire a un statut d'absence (pas lequel) : accepté par le concept, à écrire dans l'information DSGVO.
- « Braucht GF » et la charge par personne ne doivent pas devenir une note de performance (Betriebsrat, T8).
- **Soumis au OUI M3** : option 2.3 (b) (absences validées, lecture seule) ; tout préremplissage Urlaub/Krank.

## 7. Liens avec les autres axes
T1 : le fil B vit dans Team Dispo (même fil, deux portes). T2 : maquette 4 = forme écran de la réserve, un responsable par signal. T3 : frise + Übergabe + note de passation (maquettes 2 et 5). T4 : le champ Zielbezug alimente « braucht GF » et l'Zielgespräch. T5 : « Gestern geplant », puces de complément, « Wie immer ». T6 : chaîne titulaire → remplaçant affichée dans la réserve. T7 : codes source MAT/UNT/FZG/PRJ = carte d'intégration. T8 : tables B/C, « Was Sie hier nicht sehen ». T10 : les 3 mesures ci-dessous à mettre au banc visuel ; constats 1–2 à vérifier dans sa relecture.

## 8. Questions au propriétaire (≤ 5)
1. Remplaçant : qui déclenche « zu vertreten » — la GF dans le référentiel (a, sans paie), les absences validées (b, OUI M3) ou le titulaire à l'avance (c) ?
2. Le statut en puces (5 visibles + « Mehr ») : quels 4 statuts en premier ? (proposé : Büro, Homeoffice, Außendienst, Urlaub)
3. « Braucht GF » : posé par la personne seulement, ou aussi par la GF ?
4. Réserve KW : seuil de surcharge par personne (proposé 10 tâches) et jour de publication (proposé vendredi 14 h) ?
5. Le Leitsatz : en bas de page (proposé) ou dans la bande ?

---

## Annexe · captures et mesures
Script : `t9/src/bauen-und-messen.js` (Playwright `chromium.launch()`, deviceScaleFactor 2, `colorScheme` light/dark, page pleine ; la barre basse collante est mise en position relative pour la seule capture, mesures prises avant). Contraste : chaque nœud texte contre son fond réel (alpha mélangé ; dégradé = toutes ses couleurs, le pire retenu) + placeholders. Cibles : button, input, select, textarea, [role=radio|tab] visibles. Détail : `t9/messungen.json`.
Correctifs faits pendant la mesure : débordement à 390 px (pages 1–2, 511 px puis 392 px : cellule de grille sans `min-width:0` + texte tronqué) ; placeholder sombre 3,47:1 → `--tx-muted` (≥ 4,8:1).

Dossier : `/tmp/claude-0/-home-user-josan-app/a70c5aff-34f3-5dfd-a40f-0f67f9264c81/scratchpad/t9/`

| Capture | scrollWidth / innerWidth | Cibles (< 44 px) | Contraste min (où) | < 4,5:1 |
|---|---|---|---|---|
| 1-buero-tag-390-hell.png | 390 / 390 ✓ | 32 (0) | 4,82 (pastille neutre « 0/1 ») | 0 |
| 1-buero-tag-390-dunkel.png | 390 / 390 ✓ | 32 (0) | 5,52 (idem) | 0 |
| 1-buero-tag-1500-hell.png | 1500 / 1500 ✓ | 34 (0) | 4,82 (idem) | 0 |
| 1-buero-tag-1500-dunkel.png | 1500 / 1500 ✓ | 34 (0) | 5,52 (idem) | 0 |
| 2-vertretung-390-hell.png | 390 / 390 ✓ | 22 (0) | 5,26 (« KW 48 · Heute ») | 0 |
| 2-vertretung-390-dunkel.png | 390 / 390 ✓ | 22 (0) | 5,87 (pastille active « Tag ») | 0 |
| 2-vertretung-1500-hell.png | 1500 / 1500 ✓ | 22 (0) | 5,26 | 0 |
| 2-vertretung-1500-dunkel.png | 1500 / 1500 ✓ | 22 (0) | 5,87 | 0 |
| 3-gf-cockpit-390-hell.png | 390 / 390 ✓ | 22 (0) | 4,82 (pastille « abwesend ») | 0 |
| 3-gf-cockpit-390-dunkel.png | 390 / 390 ✓ | 22 (0) | 5,52 | 0 |
| 3-gf-cockpit-1500-hell.png | 1500 / 1500 ✓ | 22 (0) | 4,82 | 0 |
| 3-gf-cockpit-1500-dunkel.png | 1500 / 1500 ✓ | 22 (0) | 5,52 | 0 |
| 4-kw-reserve-390-hell.png | 390 / 390 ✓ | 17 (0) | 5,26 (texte d'intro) | 0 |
| 4-kw-reserve-390-dunkel.png | 390 / 390 ✓ | 17 (0) | 5,87 (pastille active) | 0 |
| 4-kw-reserve-1500-hell.png | 1500 / 1500 ✓ | 17 (0) | 5,26 | 0 |
| 4-kw-reserve-1500-dunkel.png | 1500 / 1500 ✓ | 17 (0) | 5,87 | 0 |
| 5-admin-stamm-390-hell.png | 390 / 390 ✓ | 15 (0) | 5,05 (sous-ligne de liste) | 0 |
| 5-admin-stamm-390-dunkel.png | 390 / 390 ✓ | 15 (0) | 5,87 | 0 |
| 5-admin-stamm-1500-hell.png | 1500 / 1500 ✓ | 15 (0) | 5,05 | 0 |
| 5-admin-stamm-1500-dunkel.png | 1500 / 1500 ✓ | 15 (0) | 5,87 | 0 |

Limites des maquettes : polices système (Inter non chargée, pas de réseau) ; sombre via `prefers-color-scheme` (dans l'app : `[data-theme=dark]`) ; la bande nuit est plus sombre en thème sombre (`#10151D`, valeur de maquette, à prendre dans `kopfPremium.js` au moment de la feuille) ; à 390 px, la pastille « Reserve KW » passe sur deux lignes → libellé court « Reserve » au téléphone.
