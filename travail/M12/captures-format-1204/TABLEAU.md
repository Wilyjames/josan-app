# Hotfix format Projekte / LN-Versand — M12, 04.12
Branche **m12/projekt-format-1204 @47c11e5213** (base m3/train14-1204, merge m3/hotfix-pjband-1204). Présentation seule.

## Captures — carte des clés de PROD (règle M3 13:17Z)
- `prod-*.png` : banc Chromium `src/modules/projekte/__tests__/projekt-detail-lnversand-browser.test.js` (18 cas), scène sous
  ui:entete_modell_1123, ui:entete_alle_1123, ln:struktur_1203, ui:zentrale_kopf = an ; cadre de App (.shell > aside.side > main.main > .content),
  ZentraleBand montée comme App, police Inter et jetons :root d'index.html, schriftAnwenden (100 %, marche Telefon en 390).
  Banc « Clés de PROD » : aucun header.mod-kopf / .mod-kopf-ring / .mod-bereiche dans la liste, le détail et LN-Versand ; la bande porte les Bereiche.
- AVANT = captures de la revue M3 int15 (clés de prod) : travail/M3/revue-int15-1204/ (04-projekt-kl-*, 06-lnv-*).
- Les anciennes séries vorher/nachher/nachher2 (sans les clés de prod) sont RETIRÉES : elles montraient un entête qui n'existe pas en prod.
- Fichiers : prod-projekt-format-{390,1280}-{light,dark}[-ohne-budget] ; prod-ln-versand-{absender,empfaenger,standardnachricht,zeitplan,verlauf,fehler}-{390,1280}-{light,dark}.

## Revue int15 (M3, 13:40Z) — mes numéros
| # | Défaut | Corrigé | Preuve (banc) | Capture |
|---|---|---|---|---|
| 4 | emoji / flèche-texte dans l'en-tête | icônes au trait (doc, kreuz, box, zurueck, haus, liste, link, beleg, plan) | aucun pictogramme dans .sec-h / .uk-fakten | prod-projekt-format-1280-light |
| 5 | 390 : 4 boutons qui passent à la ligne | PDF · « … » (Löschen, Archivieren) · Alle Projekte sur UNE ligne ; « … » ouvre le menu | même top ; menu = [Löschen, Archivieren] | prod-projekt-format-390-* |
| 6 | puce « Marge nicht messbar » + note 11 px | une seule forme d'aide : pa2-hinweis (la note du Planungsassistant) ; puces gardées pour les montants | formes d'aide = pa2-hinweis | prod-projekt-format-* |
| 7 | champs 38 / 44 px | tous à 44 px (y c. sous .shell .rf-qm-projekte) | hauteurs = 44 | prod-projekt-format-1280-* |
| 8 | « ➕ Funktion » 28 px emoji ; 🧭 ; 5 graisses | + au trait, 44 px, sur la ligne des champs ; icône au trait ; 2 graisses (400/600) | graisses ≤ 2 ; cibles ≥ 44 | idem |
| 9 | carte dans la carte | cadre intérieur retiré | border = 0 | idem |
| 13 | « Nur die Leitung… » 11 px ; libellé 10 px | aide pa2-hinweis ; libellés = .lbl de la feuille Projekte (11,5 px, 12 en 390) | taille = .pj-mz .lbl | prod-projekt-format-390-dark (LN-MODUS) |
| 23 | erreur rouge brute « (PGRST301) » | boîte de la maison (cadre, liseré), texte métier + « Bitte später erneut öffnen… », code en title seulement | texte sans code ; title contient PGRST301 | prod-ln-versand-fehler-* |
| 24 | 390 : onglets sur 3 rangées | une ligne défilante, l'onglet actif ramené dans la vue | tops égaux ; actif visible | prod-ln-versand-*-390-* |

Aussi corrigé en passant (vu sous le vrai cadre) : barre « 0 % · Rest » qui sortait de la carte (marge −22 px de .kf-liste) → bornes des tuiles ; cibles 44 px forcées dans mon périmètre (règle prod .shell .rf-qm-projekte .btn-ghost.sm = 28 px).
Non à moi (renvoyé à M3) : #17 btn-prim sombre pâle (jetons), #3 bande défilante en 390, SOLL / LV / Verlauf / Nachträge / liste / Register / Katalog.

## Relecture M3 13:10Z
| R1 | emoji en-tête | voir #4 | | |
| R2 | LN-Buchstabe | libellé .lbl (label htmlFor), champ 44, bouton sur la ligne de base, Vorschlag en aide | uppercase, h ≥ 44, Δbas ≤ 2 | prod-projekt-format-390-dark |
| R3 | barre et ligne de marge collées | --sp-3 | écart ≥ 8 | prod-projekt-format-1280-light |
| R4 | placeholder 22:00-06:00 | voulu, antérieur, texte métier : non touché | | |

## Premier passage (défauts A–D)
A (LN-Modus), B (tuiles, Kein Budget dans la tuile), C (Funktion je Schicht), D (LN-Versand carte, Geltungsbereich, onglets pa2, champs, aide, débordement) : bancs du même fichier, captures prod-*.
Tests touchés hors de mes fichiers : aud-formate-d14-009 (regex sans l'emoji 📆, garde du format gardée) ; nachtrag-modell-1203-ecrans (la recherche du forecast lit kf-chip OU pa2-hinweis).
