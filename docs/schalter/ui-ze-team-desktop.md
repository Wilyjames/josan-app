# ui:ze_team_desktop

- **Clé** : `app_config.read_from["ui:ze_team_desktop"]` — allumée : `"an"`. Absente ou autre valeur : AUS.
- **Lecteur** : `src/modules/zeitbefund/zeTeamDesktop.js` (`schalterAn`, `src/data/backendFlag.js`). Client seul, aucune écriture.
- **Où** : MA › Plan › fiche de la Schicht du jour, vue du Sakra — la carte « Zeiterfassung — mein Team »
  (`[data-anker="ma-sakra-zeit"]`, posée par `src/modules/ma/MaPlan.jsx`).
- **État** : absente partout (clé neuve, 18.11.2026).

## AUS (défaut)
L'écran d'aujourd'hui, à l'octet. En desktop, la carte reste dans la colonne étroite du Plan (≈ 390 px à 1280) :
tout en une seule pile, chaque personne sur ≈ 1 000 px de haut.

## AN
La carte reçoit l'attribut `data-zed` ; la feuille `src/modules/zeitbefund/zeTeamDesktop.css` s'applique
**seulement en desktop** (≥ 1024 px, barre latérale présente). Téléphone : rien ne change.
- la colonne de la fiche s'élargit (≤ 880 px), la liste de la semaine garde ≥ 380 px ;
- dès 520 px de carte : deux colonnes — titre, actions et aide à gauche ; compteurs et filtres (Baustelle…) à droite ;
- dès 760 px de carte : les quatre compteurs en grille 2 × 2 ;
- chaque personne sur deux colonnes (Plan | Ist, Abweichung, Präsenz | Durchführung), « Mehr » sur une ligne ;
- boutons compacts (cible 44 px gardée, texte 13 px), survol et focus visibles.
Aucun texte, aucun ordre, aucun droit, aucune paie : la mise en page seule.

## Captures (hors dépôt)
Aucun PNG dans le dépôt. Script : `node scripts/captures-ze-team-desktop-1118/r9.mjs <dossier hors dépôt>`
(127.0.0.1 seulement, démo `/ma/plan?dev=ma&welt=palette&mid=ma-13`, horloge 09.11.2026 07:30, MA-13 = Sakra fictif ;
la clé est émulée par son attribut `data-zed`, posé avant la première peinture). Il écrit les PNG, `r9.json`
(mesures, md5) et refuse un dossier de sortie dans le dépôt.

Relevé local du 19.11.2026 (base b0932ff497), md5 :

| largeur | mode du jour | AUS page | AN page | AUS carte | AN carte |
|---|---|---|---|---|---|
| 390 | feuille | a780f25b0f65f4a2b110958d0ec3b059 | a780f25b0f65f4a2b110958d0ec3b059 | 401526365bcf49a2fc6515d7ab2d6dca | 401526365bcf49a2fc6515d7ab2d6dca |
| 1024 | feuille | 33872cf69e0eea39ff0d82d0bb76790b | 33872cf69e0eea39ff0d82d0bb76790b | 9deca9c144e2ed2bb692025be23b0188 | 9deca9c144e2ed2bb692025be23b0188 |
| 1280 | colonne | fd32d3c986c84cac93bfd219c4116f92 | ce8b4354c769bb1ebafe40e9a8da49d1 | f935005f0121c2ac798e8d6bc2fbd288 | 5a588cb6d7a62e2a28d7112a9e80d952 |
| 1440 | colonne | 2cc8b284f8916a40cc6019c513836a92 | 4bae99ac875f500968b6ac3a963687eb | 0e63a6333b3a9b95ca3fcfdf50e244a0 | 373f2dd4922fa7649101283ceaa03544 |
| 1920 | colonne | 1d9c539d8028cbc0c487c64c46cd9f5e | 60028f130b26095bdeaa424a3e552fa8 | f3f46e002082e83735302aa7c89f123a | 8859a8ef34fd362600bcbc357eac66f5 |

Preuve 390 dans la MÊME page (capture AUS, attribut posé, capture AN) : page 9119b4381a25c09e5bd5fc80be547c0e des
deux côtés (0 pixel différent) ; carte 401526365bcf49a2fc6515d7ab2d6dca / 20204993ecd4253d9a91ac073350d9b0 :
8 pixels à ± 1 de valeur (x 33–37, y 2141–2195, lissage d'un coin arrondi dans la capture recollée d'un élément
haut de 4 176 px) — entre deux passes séparées, la carte est identique au md5 près (ligne 390 ci-dessus).

Mesures (carte : largeur × hauteur en px) : 1280 AUS 391 × 3980 → AN 556 × 2784 ; 1440 461 × 3974 → 716 × 2590 ;
1920 669 × 3241 → 852 × 2570 ; 1024 476 × 3867 des deux côtés ; 390 354 × 4176 des deux côtés. Aucun défilement
horizontal, aucune requête hors 127.0.0.1.

Vitesse (clic sur le jour du Sakra → carte posée et peinte, 2 rAF ; 5 mesures, contexte neuf chacune ; médiane) :
1280 AUS 78 ms (86, 71, 78, 74, 81) · AN 74 ms (74, 70, 78, 74, 75) ; 390 AUS 83 ms (83, 71, 83, 90, 76) ·
AN 75 ms (77, 75, 68, 68, 87). Écart dans le bruit : la clé ne coûte rien de mesurable.

**Limite connue** : à 1024 px le jour s'ouvre encore en FEUILLE (barre latérale présente) et la carte n'y fait que
476 px ; le seuil de deux colonnes (520 px de carte) n'est pas atteint → AN = AUS à 1024, au pixel. La clé agit
à partir de ≈ 1180 px (colonne du Plan).

## R9 au staging (à faire par M6 ; aucune donnée réelle dans un relevé)
Préalable : la branche dans le candidat, `read_from["ui:ze_team_desktop"]` absente (AUS), un compte MA dont la
Schicht du jour le fait Sakra. MA › Plan › le jour du Sakra → carte « Zeiterfassung — mein Team ».
1. **AUS, 390 / 1024 / 1280 / 1440 / 1920** : l'écran d'hier (carte en une pile, colonne étroite à ≥ 1280).
   Aucun attribut `data-zed` sur `[data-anker="ma-sakra-zeit"]`.
2. **AN** (poser `"an"`, recharger) :
   - **390** : rien ne change (même pile, mêmes boutons, même feuille) ; capture AUS / AN identiques ;
   - **1024** : rien ne change (feuille, une pile) — limite connue ci-dessus, pas un défaut du R9 ;
   - **1280 / 1440 / 1920** : la colonne de la fiche s'élargit (≤ 880 px), la semaine reste lisible à gauche ;
     dans la carte, deux colonnes : titre + « An den Nachweis » / « An die LNW-Vorbereitung » / « Monat abschließen »
     + l'aide à gauche, les quatre compteurs + filtres à droite ; à 1440 et 1920 les compteurs en grille 2 × 2 ;
     chaque personne sur deux colonnes (Plan | Ist, Abweichung sous Plan ; Präsenz | Durchführung ; « Mehr » sur une ligne) ;
   - **critères** : aucun texte coupé ni chevauché, aucun défilement horizontal, chaque bouton ≥ 44 px de haut,
     survol visible (souris) et contour de focus or au clavier (Tab) ; textes et ordre identiques à AUS ;
     carte nettement moins haute qu'en AUS (≈ − 30 % à 1280) ;
   - **gestes** : Speichern / Freigeben / Klärung / filtres se comportent comme sous AUS (la clé ne touche aucune
     logique) ; les refus du rôle restent ceux d'hier.
3. **Retour** : retirer la valeur, recharger → l'écran d'hier.
Verdict attendu : vert si 1 à 3 tiennent ; tout écart de texte, de geste ou de téléphone = rouge.

## Banc
`src/__tests__/ze-team-desktop-1118/ze-team-desktop.test.js`.

## Retour arrière
Retirer la valeur : l'attribut disparaît, la feuille ne s'applique plus.

**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20005` (`MaPlan`).
