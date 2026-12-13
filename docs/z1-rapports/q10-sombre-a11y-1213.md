# Rapport Q10 — mode sombre et accessibilité, bureau et MA (13.12.2026)

Branche `z1/q10-sombre-1213`, partie de `z1/zwilling-fusion-1213` @ `c3ffc1012b`.
Commits : `87fa8b6a35`, `c7a85cb55b`, `e99e4f00ed`, `6a9ee72866` (+ rapport et captures ; `1d8443e201`/`724a90a185` remplacés, voir § 2).
Écrans du Zwilling exclus comme demandé (Kette der Stunde, Regler, Digitaler Zwilling, Mein digitaler Zwilling,
Lage, carte MA « Dein Stand ») : aucun fichier de `zwillingRegler/**`, `MeinZwilling*`, `LageMitarbeiter`,
`MeinZwillingPlatz` touché. Ni paie (`src/modules/lohn/**`, `AbwesenheitenView.jsx`), ni App.jsx, ni
`ui:responsive_gesamt`, ni le bloc « WORTLAUT 489 » de `styles.js`.

## 1. Comment j'ai mesuré

- La vraie app en recette (`?dev=dispo`, profil Administrator ; MA : `?dev=ma&welt=palette&mid=ma-13`), Chromium.
- **62 vues du bureau** (tout le menu de l'Administrator sauf `lage`) et **8 onglets de la MA**, en **clair et en
  sombre**, à **2560×1080, 1920×1080, 1440 et 390** : 560 captures « avant » (base `c3ffc1012b`, serveur à part)
  et autant « après ».
- Sur chaque rendu 1440 et 2560 : axe-core 4.10 (contraste, nom des boutons et liens, étiquettes, ARIA),
  plus une sonde maison (texte contre le fond réel, y compris les dégradés que axe ignore), une recherche de
  fonds clairs oubliés en sombre, un essai de focus sur les 25 premières cibles, et la largeur utile à 2560.
- Chaque signal a été **vérifié à l'œil** (capture rognée) et à la règle CSS gagnante (CDP) avant correction :
  beaucoup étaient des faux positifs (texte masqué pour lecteur d'écran, dégradés), écartés.

## 2. Ce qui était rouge, et ce que j'ai corrigé

| Écran | Défaut mesuré | Cause | Correction |
|---|---|---|---|
| Barre latérale (toutes les vues, **clair**) | « Nach Nutzung ordnen » (non pressé) et « nicht gemessen » à **2,6:1** | la barre est navy dans les deux thèmes, le texte lisait `--tx-muted` (encre du thème clair) | `--coque-tinte-2` (jeton de la coque) : ≥ 7:1 — `styles.js` 12657, 12662 (`87fa8b6a35`) |
| Leistungsnachweise (**clair**) | titre de la tuile active « Zuordnung » **invisible, 1,07:1** (noir sur navy) | une règle `.ln-card:not(.mod-bereich) .ln-card-t{color:var(--tinte)}` de très forte spécificité écrasait celle de la tuile active | règle `.ln-bereich.an` de même préfixe, `--nacht-elfenbein` — `lnModul.js` 152 (`87fa8b6a35`) |
| Team (bureau), liste des chats, **clair et sombre** | initiales blanches sur disque pastel **2,0 à 3,3:1** | disque = couleur + 22 % de blanc, lettre blanche | encre de nuit `--kp-nuit` (≥ 4,9:1 au centre du disque, 12 couleurs) — `kommRahmen.css` 685-686 (`87fa8b6a35`) |
| MA › Team, fil (`MaChatSchichten`) | bouton d'envoi « ➤ » sans nom | — | `aria-label`/`title` « Senden » (`87fa8b6a35`) |
| Datencenter, GF-Cockpit, Teamleiter, Teilbelege, Sakra-Kanal, Zahlungseingang, Tracker, Statistik, Verwaltung | **17 boutons à icône seule sans nom** (🗑 ✎ ✕ ↩) | — | `aria-label` « Löschen / Bearbeiten / Entfernen / Schließen / Zurücksetzen / Abbrechen » (`c7a85cb55b`) |
| Personal › Kosten, **2560** | « Verpflegung je Baustelle » dans une colonne de **360 px**, le reste de l'écran vide | la liste parente passe en 3 colonnes et ce bloc n'en prenait qu'une ; puis `.kf-liste>:not(.kf-item){grid-column:1/-1}` remettait chaque chantier sur toute la ligne | le bloc prend la ligne, chantiers en grille `auto-fill minmax(340px)` → **5 colonnes à 2560**, 1 à 390 — `refonte/personal.js` (`87fa8b6a35`, `e99e4f00ed`) |
| MA › Team (clair, ≥ 1024 px) | pastille « ⤢ Vollbild » (en-tête du fil et colonne de gauche) à **3,7 à 4,2:1** | `--mx-gold-tief` sur un fond or à 16-30 % | `color-mix(--mx-gold-tief 70 %, --tinte)` (jetons MA seuls) : **5,1 à 5,9:1**, dans `maTeamB1/team-kontrast-1111.css` (6a9ee72866). Premier essai dans `ma-app.js` retiré : cette coque est **générée** (banc `mq2-generator-regen`, octet pour octet) |
| MA › Anträge, **2560 / 1920** | colonne de **1180 px centrée**, deux grands vides | `.macontent{max-width:1180px}` | dès 1800 px : toute la largeur, tuiles **3 × 3** à gauche, liste des demandes à droite ; sous 1800 px rien ne change — `maPremium.js` (`c7a85cb55b`) |

Captures avant/après (relues) : `docs/z1-rapports/captures-q10-sombre-1213/` —
`seitenleiste-ordnung`, `ln-kachel-aktiv`, `team-avatare-hell`, `team-avatare-dunkel`,
`kosten-verpflegung-2560` (+ `-390-hell-nachher`), `ma-antraege-2560`, `ma-antraege-2560-dunkel`, `ma-team-vollbild` (+ `-nachher-an`).

### Avant / après, mesuré sur les 62 vues du bureau (audit complet, mêmes réglages)

| Rendu | contraste insuffisant (sonde, faux positifs écartés) | boutons sans nom (axe) | étiquettes (axe) | cartes cliquables imbriquées (axe) |
|---|---|---|---|---|
| clair 2560 | **72 → 0** | 12 → 12 (App.jsx) | 27 → 27 | 46 → 46 |
| sombre 2560 | **6 → 1** (squelette « Wird geladen … », texte masqué voulu) | 12 → 12 | 27 → 27 | 46 → 46 |
| sombre 1440 | **6 → 1** (idem) | 12 → 12 | 27 → 27 | 46 → 46 |
| MA, 8 onglets, clair et sombre | 3 → 2 (« Vollbild » corrigé ; restent « 4 überfällig », décision d'image, et « Disposition » 4,17 estimé sur un dégradé, non confirmé à l'œil) | 0 | 0 | 0 |

Les 17 boutons nommés dans les modules (§ 2) n'apparaissaient pas dans le compte d'axe de la recette (listes vides
ou dialogues fermés en démo) : ils sont tenus par le cliquet du banc (§ 3).

## 3. Le banc-garde (avec témoins)

`src/__tests__/q10-sombre-a11y-1213.test.js` (19 cas) et `q10-sombre-a11y-1213.bekannt.json` :
- **jauge WCAG** écrite dans le banc (vérifiée sur 21:1 et #767676 = 4,54:1), appliquée aux jetons réellement posés
  contre les trois arrêts du `--navy` lus dans la feuille ; **témoins** : l'ancienne encre de chaque cas
  (`C.slate` sur navy, `C.ink` sur la tuile, blanc sur 9 des 12 disques) **doit échouer** ;
- **cliquet ARIA** : tout bouton dont le contenu est une icône ou un glyphe, sans `aria-label`/`title`, compté fichier
  par fichier contre un relevé figé ; un bouton muet de plus → rouge ; un bouton réparé → baisser le relevé.
  Témoins : le détecteur trouve `{I.send}`, `×`, `{"➤"}` muets et laisse passer les boutons nommés ;
- **garde 2560** : les deux règles de largeur présentes, celle de la MA bornée à `min-width:1800px`, aucune lecture de
  `responsive_gesamt` ;
- **mutation réelle** faite : remettre `--tx-muted` sur `.side-ordnung-h` → le banc rougit (1 échec), remis.

## 4. Ce qui reste, et pourquoi

- **App.jsx (7 boutons muets, dont l'envoi « Material-Mitteilung » ×12 à l'écran Material et l'envoi Disposition)**,
  **MsgsView.jsx (2)** et **DispoChatFaeden** : je les avais nommés, puis **retirés** — App.jsx demande une couche
  déclarée (4 bancs de couplage à étendre, conflit quasi sûr avec les couches Z1 en cours) et MsgsView /
  DispoChatFaeden sont **épinglés octet pour octet** (T36·E1, `ma-chat-sprache-ui` ⑥). Ils sont au relevé du cliquet.
- **LohnBereich.jsx (3)** : paie intouchable. **WochePruefen.jsx (1, ✕)** : écran du Zwilling, exclu.
- **Stammdaten › Pausenregel** : 6 champs sans étiquette (axe), mais le bloc est un `fieldset disabled` en lecture
  seule ; la correction cassait T36·E1/E2 (DOM épinglé) → retirée.
- **`DatumFeld` sans nom** (Finanzen, Wochenplan) : un `title` par défaut changeait le HTML de dizaines d'écrans
  épinglés → retiré ; à faire appelant par appelant.
- **Cartes entièrement cliquables contenant des boutons** (axe `nested-interactive` : Koordination, Berichte,
  Überwachung, Wochenplan ×21, Dokumente) : choix explicite de la propriétaire du 04.09 (« la carte entière est la
  porte »), au clavier par Enter/Espace (`koordination/logic.js` `klickbar`). Non touché.
- **Mein Konto à 2560** : formulaire tassé à gauche d'une carte de 2200 px — il vit dans App.jsx, non touché.
- Écrans à peu de données (Fuhrpark › ADAC, Postfach, Versicherung…) : le vide sous le contenu vient des données de
  recette, pas de la mise en page.
- Faux positifs écartés : les puces « sélectionnées » claires en sombre (`--tinte` en fond, état inversé voulu,
  ≥ 12:1), le héros vert de la MA (dégradé), les sous-titres `.zentrale-glied-u` / `.mod-bereich-unter` (masqués,
  lecteur d'écran), le focus des champs de recherche (porté par `.fsearch-bar:focus-within`).
- **MA › Team (clair)** : « 4 überfällig » (#EB003A sur rose, 3,87:1) suit la décision d'image tracée « Team en
  clair (A 10:03Z, team.png) : … « überfällig » en rouge vif » (`ma-app.js` 1460-1465, coque générée, banc
  `team-thema`). Je ne l'ai pas renversée : à arbitrer par la propriétaire.
- **Team (bureau, clair)** : les trois mini-avatars « en ligne » du bandeau (`.km-on-p .av`, blanc, 4,0 à 4,1:1),
  juste sous le seuil ; l'encre de nuit y ferait moins bien (fond plus sombre que la liste). À reprendre avec la
  palette d'avatars (`--km-av-*`), pas un jeton de plus.
- Le focus est visible partout où je l'ai essayé (`:focus-visible` commun, anneau or).

## 5. Bancs

Passage final sur la tête de branche, **727 fichiers de bancs** : tous ceux qui citent un fichier touché, les
**44 bancs design** (`git ls-files | grep -E 'design[^/]*\.test\.'`), les 60 bancs de la coque MA (`ma-app.js`),
tout `maTeamB1/__tests__` et le banc Q10 :

| Fuseau | Fichiers | Cas |
|---|---|---|
| `TZ=UTC` | 723 verts, **2 rouges**, 2 sautés | **7695 verts**, 1 rouge, 38 sautés |
| `TZ=Europe/Berlin` | 723 verts, **2 rouges**, 2 sautés | **7695 verts**, 1 rouge, 38 sautés |

Pendant le travail, mes premières versions ont fait rougir 32 cas (HTML et texte de fonction épinglés : DatumFeld,
MsgsView, Stammdaten, DispoChatFaeden ; `style={{}}` interdits dans Kosten ; focus `--fokus` exigé par D5 ;
coque MA générée) : chaque fois **le code a été corrigé ou retiré, jamais le banc**.

Rouges **préexistants**, identiques sur la base `c3ffc1012b`, hors de mon périmètre :
`design.schrift-einheitlich` (tailles en px dans `zwillingRegler/**`, écrans du Zwilling refaits par d'autres sessions)
et `tagesbericht/vertretung-pglite` (migrations). Aucun rouge neuf.
