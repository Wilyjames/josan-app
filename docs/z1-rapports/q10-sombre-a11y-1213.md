# Rapport Q10 — mode sombre et accessibilité, bureau et MA (13.12.2026)

Branche `z1/q10-sombre-1213`, partie de `z1/zwilling-fusion-1213` @ `c3ffc1012b`.
Commits : `87fa8b6a35`, `c7a85cb55b`, `e99e4f00ed`, `6a9ee72866` (+ rapport et captures ; `1d8443e201`/`724a90a185` remplacés, voir § 2).
Écrans du Zwilling exclus comme demandé (Kette der Stunde, Regler, Digitaler Zwilling, Mein digitaler Zwilling,
Lage, carte MA « Dein Stand ») : aucun fichier de `zwillingRegler/**`, `MeinZwilling*`, `LageMitarbeiter`,
`MeinZwillingPlatz` touché. Ni paie (`src/modules/lohn/**`, `AbwesenheitenView.jsx`), ni App.jsx, ni
`ui:responsive_gesamt`, ni le bloc « WORTLAUT 489 » de `styles.js`.

> Mise à jour : la phase 2 (§ 4, demande Z1) a touché App.jsx par couche déclarée (Q10A11Y) ; la phase 3 (§ 7, demande
> Z1 de 12:10) relit les écrans NEUFS de la fusion `095a96c556`, de HF2, HF5 et MESURE — Zwilling compris — et en corrige
> cinq, sans App.jsx. Paie, `ui:responsive_gesamt` et WORTLAUT 489 : toujours intouchés.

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

## 4. Phase 2 (demande Z1 : « les RESTE faisables »)

| Point | Correction | Mesure | Commit |
|---|---|---|---|
| **App.jsx, 9 boutons muets** (↻, 2× Senden, 2× ✎, 2× 🗑, ✕ Abbrechen, ✕ Datei entfernen) | couche **Q10A11Y** : 8 lignes **modifiées**, 0 ajoutée (22520 lignes), `aria-label`/`title` allemands ; déclarée dans `_patchStand.js` (SCHICHTEN + GENANNT `[15349, 15385, 15898, 21441, 21444, 21445, 21459, 21768]`) et `docs/tagesbericht/Q10A11Y-APP-PATCH.md` (avant/après par ligne) ; `app-kopplung`, `erfassungs-stand`, `tb-ersatz-bericht-tag` étendus et verts | — | `5c741b725b` |
| **Mein Konto à 2560** | sans App.jsx : `verwaltung.js`, bloc `@media (min-width:1800px)` en fin de feuille, `column-width:640px`, en-tête `column-span:all`, sections `break-inside:avoid` | 2560 : 3 colonnes, hauteur 1949 → **1080** (plus de grand vide) ; 1920 : 2 colonnes ; 1440 inchangé | `6e3377820b` |
| **MA « 4 überfällig »** (clair) | `team-kontrast-1111.css` : `color-mix(--st-gefahr 82 %, --tinte)` → `#C5073A`, même teinte (écart < 6°), image gardée | 3,87 → **5,1:1** | `28883990b8` |
| **Team, mini-avatars « Jetzt online »** (clair) | `kommRahmen.css` `.km-on-p .av` : dégradé `--ab` mêlé à `--tm-nacht` (90 → 76 %) ; texte reste blanc ; sombre inchangé | 4,0 → **≥ 5,46:1** (texte, donc seuil 4,5 et non 3) | `267952bc6d` |
| **MsgsView** (✕, Senden) | `aria-label` ; épingles T36·E1 (RUECKBAU) et E2 (`replace` sur le HTML) retirent **exactement** ces attributs avant hachage : le hash reste celui d'origine, preuve que rien d'autre ne bouge | E1/E2 verts | `d8c74c7876` |
| **DispoChatFaeden** (Senden) | `aria-label`/`title` ; `dispoNurEntwurf` (`_audioGarde.js`) retire exactement cet attribut | 76 fichiers chat verts | `f3fde479fd` |
| Banc-garde | mini-avatars (L réels de `--km-av-i`, témoin ancien mélange ≥ 8/12 en échec), überfällig (témoin #EB003A < 4,5), Konto 2560, cliquet : App.jsx et MsgsView sortis du relevé | 26 cas verts | `3cec561db2` |

Captures avant/après : `captures-q10-sombre-1213/konto-2560-dunkel-*`, `konto-1920-hell-nachher`,
`ma-team-ueberfaellig-*`, `team-online-{hell,dunkel}-*`. Les valeurs pâles des champs de Mein Konto en sombre
sont des **placeholders**, identiques avant/après.

## 5. Ce qui reste, et pourquoi

- **LohnBereich.jsx (3)** : **hors portée, garde de paie** (Z1 12:11 : rien sous `src/modules/lohn/**`, `src/lib/lohn*.js`, `lohn.js`, `lohnsaetze.js`, `AbwesenheitenView.jsx`). **WochePruefen.jsx (1, ✕)** : Zwilling, exclu. Seuls restes du cliquet.
- **Stammdaten › Pausenregel** (6 champs, `fieldset disabled` en lecture seule) et **`DatumFeld` sans nom**
  (Finanzen, Wochenplan) : épinglés ; non repris dans cette phase (Z1 : facultatif). À faire appelant par appelant.
- **Cartes cliquables contenant des boutons** (axe `nested-interactive`) : choix de la propriétaire du 04.09. Non touché.
- Écrans à peu de données (Fuhrpark › ADAC, Postfach, Versicherung…) : vide dû aux données de recette.
- Faux positifs écartés : puces sélectionnées inversées en sombre, héros vert MA (dégradé), sous-titres masqués,
  focus des recherches (`.fsearch-bar:focus-within`).
- Le focus est visible partout où je l'ai essayé (`:focus-visible` commun, anneau or).

## 6. Bancs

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

## 7. Phase 3 — écrans neufs de la fusion `095a96c556`, HF2 `62dc952f76`, HF5 `3242832968`, MESURE `c6c82792fd`

**Fusion sur la branche** : `095a96c556` puis `c6c82792fd` (qui contient HF2) fusionnés (`8cd5bd05b8`, `3729256a93`).
Conflits résolus : les 4 bancs de couplage App.jsx (couches Z1AUDIT, Z1MACHAT, Z1KLARTEXT, N2ECRANS de la fusion +
Q10A11Y, lignes disjointes ; App.jsx s'est fusionné seul, 22520 lignes) et `kommRahmen.css` (taille `--fs-md` de la
fusion + mon dégradé des mini-avatars). **HF5 n'est pas fusionné** : il entre en conflit avec MESURE dans
`vertretung-pglite.test.js` (deux branches de Z1, pas à moi de trancher) ; son écran (Konten prüfen) a été relu sur sa
propre tête — rien à corriger.

**Relecture** : 36 scènes navigateur des bancs (données inventées, aucun réseau), clés premium allumées comme dans les
fiches `docs/schalter/*-1213.md` : Regler (9 onglets), Leitstand (+ maillon ouvert), D1 (MA, Kompass, Mein Zwilling,
Bilanz), raccord 7 (Lage, Stimme, MA), raccord 36 (Planungs-Assistent), Regelkreis, Concept-Reste, Verteilung, Impakt,
Q4-Profile, Vorausblick, Josan voll, Brett Q2, Client-Fehler, Digitaler Zwilling (6 onglets), HF-Profil, Messung,
MA HF5 (Heute, Kette), Q8 (Krank-Kachel, Team-Push), Konten (HF5). **Sombre et clair, à 2560×1080, 1920×1080, 1440 et
390** : captures relues + axe (contraste, noms accessibles, ARIA), débordement horizontal mesuré.

| Écran | Défaut | Correction | Mesure | Commit |
|---|---|---|---|---|
| Regler / Leitstand premium, marque « Engpass » (sombre) | blanc sur le rouge clair du sombre | encre `--tbd-card` (blanc en clair, nuit en sombre) | 2,25 → **6,7:1** | `67c7505017` |
| Planungs-Assistent, onglet actif (sombre) — **préexistant**, le panneau ne s'ouvre qu'au clic | encre sombre de `.chip-pick.on` sur le `--navy` de `.seg button.on` | `--nacht-elfenbein` ; `styles.js` : 1 ligne modifiée, 0 ajoutée | 1,1 → **13:1** | `7eb635dc20` |
| Tagesberichte Team › Aufträge, « Auftrag senden » (sombre) — **préexistant** | `--tbd-ink` (clair en sombre) sur l'or | `--akzent-tinte` dans la refonte (`tagesbericht.js` est figé à l'octet avant son bloc premium, banc `mein-zwilling-premium-aus-1205`) | 1,53 → **≥ 4,5:1** | `c784eca95c` |
| Regler › Fristen à 1440 | colonne de droite : 12rem au chiffre, 90 px au titre (« eingesteIlt », « Standa rd ») | le héros s'empile, comme Autonomie/Übersicht | titre 90 → **314 px** (1920 : 460, 2560 : 675) | `3832c5981c` |
| MA Anträge & Belege à 1440 | « Krankmeldung » déborde de sa tuile | `Krank&shy;meldung`, comme `Leistungs&shy;nachweis` | coupé proprement | `a15f969438` |

Rien d'autre : 0 nœud axe restant sur les 36 scènes × 2 thèmes × 4 largeurs ; aucun débordement horizontal ; à 2560
les grilles remplissent la largeur (2100-2190 px utiles). Banc-garde ④ (`4a3882d579`) : une garde par correction,
avec témoin (l'ancienne valeur échoue) ; mutation faite (retour du blanc sur « Engpass » → le banc rougit).
Captures avant/après : `captures-q10-sombre-1213/neu-1213/`.

**Reste** : `client-fehler` à 2560 (carte de 1100 px centrée, scène en chargement) — choix de la fiche, pas un défaut.


## 8. Phase 4 — bancs « AUS » à empreinte, écrans de N3, t2, HF4, J2, F5b, HF3, t7, MESURE

**Bancs AUS à empreinte** (demande Z1 14:07) : les 702 fichiers de bancs qui gèlent un rendu (md5, `createHash`,
« empreinte ») rejoués sur ma tête. **Un seul est changé par Q10** : `nachtrag-modell-1203-aus-md5` (mon
`c7a85cb55b`, `aria-label « Schließen »` sur le ✕ de `TrackerAntrag.jsx:80`) — regelé par sa procédure
(`M11_MD5_AUSGABE`) en `bade41e589`, note dans le banc avec le diff exact ; preuve : le même rendu sans l'attribut redonne
les 36 empreintes de BASE à l'octet. Tous les autres rouges sont identiques sans mes phases 2-3 (`c6c82792fd`) ou sur la
fusion seule, ou verts relancés seuls : les 19 `tagesbericht/*-aus` (verts sur ma tête de phase 1 `efe84d42b0`, rouges
dès la fusion), les `zwilling/*-pglite`, `n5-serveur`, `hotfix-profil-1213-pglite` (arrivent avec MESURE), etc. — non regelés,
ils ne sont pas à moi.

**Écrans** : 81 scènes × clair/sombre × 2560/1920/1440/390 (N3 `34ffa6d5e7` + `024e00cf71`, t2 `a94fbba731`, HF4
`480a85dfb8`, J2 `52a8d31794`, F5b `e533ffd3be` — 53 vues du « Modul-Verhalten », HF3 `d472088fef`, t7 `12b5c2567c`,
MESURE `7d1e98ea7c`), axe + captures relues.

| Écran | Défaut | Correction | Mesure | Commit |
|---|---|---|---|---|
| Team › Anforderungen (clair) — préexistant, vu sur la scène J2 | puces de filtre et gris de la liste en `--wa-meta` #667781 sur #f6f4ee | `--w1-leise` (l'encre déjà posée pour la liste des chats) ; puce active, rouge, Frist urgente exclues | 4,22 → **5,09:1** | `f270dc383a` |
| Leitstand sans premium, marque « Engpass » (sombre) — vu sur la scène t7 | blanc sur le rouge clair | `--tbd-card`, comme la marque premium (`67c7505017`) | 2,25 → **6,7:1** | `516ea727db` |

HF4 : « Engpass » déjà corrigé chez moi (`67c7505017`). N3, t2, F5b, HF3, MESURE : rien.

**Ouverts, non corrigés** : `TeamKopf.jsx` l.34-35 `role="tab"` + `aria-pressed` (axe `aria-allowed-attr`) — les feuilles MA
figées stylent `[aria-pressed]` ; `StundenKette.jsx:49`, même « Engpass » blanc — sa feuille en ligne est figée par
`concept-reste-1213-aus` et `hotfix-kette-1213` ; la scène J2 `checkliste-vor-schicht` déborde de 14 px des deux côtés à
toute largeur (le volet Team monté sans sa colonne : artefact de scène probable) ; WochePruefen, DatumFeld, Pausenregel
(modification refusée par le contrôle de permissions de ma session, notés ouverts par Z1).

## 9. Phase 5 — ordres Z1 15:18 et 15:52

**Fermés depuis le § 8** :
- `StundenKette.jsx:49` « Engpass » → `31c119703b`, **sous la clé `fix:stundenkette_wahrheit_1213`** (AUS figé : `concept-reste-1213-aus`, `hotfix-kette-1213` verts) ; AN sombre `rgb(27,34,45)` sur `rgb(227,154,150)`.
- `TeamKopf.jsx` seg2 « Offen / Gesendet » → `10910f9e38` : `role="group"` + boutons `aria-pressed` (plus de `role="tab"`/`aria-selected`) ; **rendu identique au pixel** (390, clair et sombre, avant `31c119703b` / après).
- Pages HF3 rejouées : 40 pages, rien.

**Übungswelt (l.136/143/211 ; audit konzept-A : organe simulation « Übungswelt », M4.7 « entraînement sans modification »)**
— **rebâtie sur la fusion `72c9ca29b9`** (ordre Z1 16:44 : la première version `0d0a618641`, écrite sur l'ancien ReglerVoll,
ne se versait pas ; fusion reprise dans ma branche en `772a82b2dc`, ses fichiers à la version de la fusion). Clé existante
`zwilling:leitstand_voll_1213`, aucune clé neuve ; **un seul moteur** : le simulateur de HF3 et son marqueur d'Übung
(`simulator.js#mitModus`, `UEBUNG_SATZ`, déjà utilisé par simulierenQ6 / simulierenGemischt / einstellungZeilen) :
- `simulator.js` : `simulieren` passe par `mitModus` (donc `simulierenGemeinsam` aussi) ; `vorschauZeilen(art, r, modus)` ;
  `mitModus` exporté. Sans `ctx.modus` : le résultat d'hier, au caractère près.
- `leitstand/uebungswelt.js` (neuf) : `uebungswelt()` = clé allumée **et** ordre de mission du tutoriel (`josan_tutorial`)
  dans l'onglet ; `simModus()`, `alsUebung(r)` ; `uebungsPorten(P)` : enregistrer = Übung ; `annehmen`, `uebernehmen`,
  `angewendet`, Frist, Soll, Autonomie refusés (0A000, « eine Übung ändert nichts ») sans appel au serveur ; lecture sans
  droit de régler. Hors de l'Übungswelt : `P` lui-même.
- Branché : `ReglerPanel` (`ReglerSeite.jsx`, aussi `start` / `autonomieStart`), l'assistant (`vollHandelnTueren.js`), le
  Vergleich F2B (`ReglerF2b.jsx#VergleichVoll` : `ctx.modus` + `alsUebung`) et le Vergleich premium (`VergleichPremium.jsx`) ;
  les deux disent « Übung: mit Beispieldaten gerechnet, lässt sich nie übernehmen. »
- Banc `leitstand/__tests__/uebungswelt-1213.test.js` (6) : AUS × 3 (clé absente, éteinte, hors tutoriel ; simulieren et
  simulierenGemeinsam inchangés), AN, témoins ; mutation (« uebernehmen » rendu au serveur) → rouge.
- Captures : scène HF3 `hotfix-regler.html` (`?uebung=1` ajouté), Szenarien / Ziel / Vergleich / Autonomie × premium et non
  × 390/1440 × clair/sombre (96 rendus) : sans `uebung`, identiques au pixel à la fusion `72c9ca29b9` ; avec, plus de
  « Als Entwurf speichern », « A/B als Entwurf speichern » ni « Übernehmen », la phrase d'Übung affichée, aucun débordement,
  aucune erreur.

**Nachtrag md5** : `bade41e589` et `c7a85cb55b` sont dans `e89ee6efe5` et dans `72c9ca29b9` ; le banc
`nachtrag-modell-1203-aus-md5` est vert sur `72c9ca29b9` en UTC et en Berlin.
