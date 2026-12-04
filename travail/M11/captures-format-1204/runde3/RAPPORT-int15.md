# PROJEKT-FORMAT-1204 — tour 3 (défauts int15 de M11) — SHA final : voir bas de page

Captures : réelle app (`?demo=dispo` → Projektmanager → Projekte), carte des clés de PROD
(`ui:entete_alle_1123`, `ui:entete_modell_1123`, `ln:struktur_1203`, `ui:zentrale_kopf` = an).
16 captures `int15-{liste,register,katalog,projekt}-{1280,390}-{hell,dunkel}.png` (app réelle) + 8 `int15-nm-{nachtraege,lv}-*` (banc du modèle, Tracker et modèle allumés).
Sonde sur chaque capture : `header.mod-kopf` = 0, débordement horizontal = 0, erreurs console = 0.

| # | Défaut | Corrigé | Capture |
|---|---|---|---|
| 1 | Carte « PROJEKTE & NACHTRÄGE » sur Register/Katalog, carte dans la carte | Titre de carte = Bereich ; « Neues Projekt » et Archiv seulement sur la liste ; contenu aplati (une seule carte) | int15-register-*, int15-katalog-* |
| 11 | Jeton A-Nr 52 px, boîte pointillée, « zuordnen » seul en bas à droite | Jetons 32 px de la maison ; texte d'aide en ligne ; « zuordnen » sur la ligne de son champ (44 px), grisé seulement quand le champ est vide (désactivé réel) | int15-projekt-* |
| 12 | Boîte pointillée, Material 38 px, 13 cartes à 390 | Aide en ligne ; tous les champs du projet à 44 px (règle maison 38 px surpassée) ; à 390, seules les fonctions renseignées + bouton « + Funktion » | int15-projekt-390-* |
| 14 | Titre mixte, 3 boutons, 1re cellule d'en-tête à part, « ▸ » | Chiffres en casse normale à côté du titre ; commande segmentée KW/Monat/Jahr ; fond d'en-tête uniforme (`--grund`) ; chevron dessiné | int15-projekt-* |
| 15 | Titres de rangée 16 px, 4 boutons or empilés, double trait | Titres fs-sm ; « Als Nachtrag erfassen » secondaire ; plus de double trait sous l'en-tête | int15-projekt-* |
| 16 | Hauteurs de boutons mêlées, puces grises, « Grund » en casse phrase, bulle seule sur sa ligne | Boutons 44 px ; « Erfasst » teinté ; « Grund der Entscheidung » en `.lbl` capitales discrètes (saisie inchangée) ; bulle sur la ligne de son texte | int15-projekt-* |
| 17 | Boutons principaux pâles en sombre | Or plein de la maison `--akzent` (#D4BC85), texte `--grund`, opacité 1 — même rendu que « Machbarkeit prüfen » | int15-projekt-*-dunkel |
| 18 | Étiquettes à gauche, aide flottante, 🔍, 10 px | Étiquettes au-dessus (12 px capitales), aide sur la ligne des champs, loupe dessinée, Soll/Ist/Abw 12 px | int15-liste-1280-* |
| 19 | 390 : « Neues Projekt » seul, chevron perdu | Bouton-icône 44 px dans l'en-tête (aria-label), chevron centré | int15-liste-390-* |
| 20 | Phrase 16 px, icône seule, 2 recherches, 8 boutons empilés à 390 | Phrase 14 px muette avec son icône ; recherche globale masquée sur le registre ; numéros en jetons qui se suivent (2 par ligne à 390, ≈260 px au lieu de ≈420) | int15-register-* |
| 21 | A-Nr à droite et coupée, colonnes vides, Wochen sur 2 lignes, 1re cellule | A-Nr à gauche, jamais coupée dans un numéro ; colonnes toutes vides masquées ; Wochen sur une ligne ; fond d'en-tête uniforme | int15-register-1280-* (InfraGo déplié non capturé ici) |
| 22 | « Kunde » noir gras, champ 38 px, pas d'état vide | `.lbl` capitales discrètes, champ 44 px, état vide « Kunde wählen — … » | int15-katalog-* |
| 25 | Indications pâles en sombre | `::placeholder` en `--tx-muted`, opacité 1 | int15-projekt-*-dunkel, int15-katalog-*-dunkel |
| 2 | Titre de la barre et fil restent « Projekte & Nachträge » | Titre = Bereich ; fil « Projekte › Baustellen-Register » (2 pièces) ; « Projekte & Nachträge » sur la liste seulement. App.jsx : l.637 (import), l.4635 (abonnement, la ligne `const label=…` d'hier intacte mot pour mot), l.4983 (fil), l.5524 (titre). Vue `projekte` sous AN seulement ; abonnement par sélecteur primitif (`useModulBandWahl`, pas de boucle de rendu). M9 (≈5935) non touché. Banc témoin `pj-kopf-int15` : plan / material / fuel avant = après | int15-{register,katalog}-* (en-tête) |
| 10 | « LV & Lose » sans tuile, bouton collé | Tuile d'icône + capitales ; un pas entre « Noch kein LV » et l'import. 32 empreintes AUS de LvLosePanel regelées avec note (3336b157… → aed5a10d… ; Tracker allumé : 8 vues), rendu figé `t51-w2-aus-prod.html` : seul l'en-tête change. Aucune borne relevée | int15-projekt-* |
| 13:38 (a) | Kurztext « ? » dans la carte de décision | La carte lit Kurztext au LV du Los, comme le registre du dessus | int15-nm-nachtraege-* |
| 13:38 (b) | « Betrag genehmigt netto: 0,00 € » avec Menge 300 | Aperçu = Menge × prix (Entwurf : prix du LV ; Beantragt : prix figé, sinon LV) → 15.000,00 € | int15-nm-nachtraege-* |
| 13:38 (c) | « Menge genehmigt » / « Grund der Entscheidung » hors `.lbl` | Étiquettes de champ (capitales discrètes) | int15-nm-nachtraege-* |

## Trouvé en route (à moi, corrigé)
- Une accolade orpheline dans projektFormat.js (depuis mon tour 2) : le navigateur avalait la règle suivante (`.pj-notiz`), deux bancs CSS tombaient à l'analyse. Retirée.
- Charte : chevron et loupe peints avec un jeton de texte → `currentColor`.
- Plafond de dégradés (175) dépassé de 4 par mes ombres de défilement du modèle → retirées, barre de défilement visible.
- ProjekteBereich était passé de 1202 à 1197 lignes (banc de parité T51 W1 rouge depuis mon 1er commit) → 1202 rétabli par une note de fin de fichier, `<LvLosePanel` reste l.786.

Pas à moi : #3 (M9), #4–9, #13, #23, #24 (M12).

Bancs regelés, chacun avec sa note : `ext08-tarif-matrix` (classe `alle` sur `.pj-sm`), `mod-projekte-1111-schirme` (texte du bouton dans `pj-knopf-t`), `nachtrag-modell-1203-aus-md5` (#10), `nachtrag-modell-1203-ecrans` (#10, rendu figé), `projekt-format-1204-browser` (mesures : carte unique, fonctions vides repliées). Nouveau : `pj-kopf-int15` (#2).
md5 AUS : 32 empreintes LvLosePanel regelées (#10, accord M3) ; les 4 « register » inchangées.

## SHA et bancs
Branche `m11/projekt-format-1204`, **cbca15ec74** (commits du tour : fc2647d239, dc8a92ac36, f7017c2b5b, e41ba20ee7, cbca15ec74).
- Dossier projekte (188 fichiers, un par un) : vert en UTC et en Europe/Berlin (passe finale Berlin sur la tête).
- Les 949 bancs qui lisent App.jsx (24 lots de 40, Berlin, sur cbca15ec74) : verts, sauf `p057` dans son lot — deux bancs du même lot (`p057`, `p028`) lancent chacun un `vite build` en parallèle ; seuls, les deux sont verts (4/4, 4/4).
- `vite build` : OK, 140 fichiers d'assets (MAX_ASSETS 140 non relevé).
- Captures : 0 ModulKopf, 0 débordement, 0 erreur console sur les 16 écrans de l'app réelle (clés de PROD).
