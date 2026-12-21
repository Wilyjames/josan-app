# Planspiel · lot L4 P-V2-DOSSIER-INNEN — résultat par partie (K-PS-DOSSIER, compte 3, 21.12.2026)

Ordre n°138 (Chef) : « tout le concept en production avec le Planspiel fonctionnel ». Carte : `PLANSPIEL-CARTE-CONCEPT-1221.md`
(branche c3/planspiel-carte-1221 @4db629b9e0), lot L4, 9 parties classées MANQUE.

**Branche** : `c3/planspiel-dossier-innen-1221`, partie de `c3/concept-dossier-mehrere2-1221` @fbccae2351 (= prod 173df27d63 + lots 13
et 14, PRÊTS, pas encore en prod) : le lot 13 (`concept:v2_dossier_phasen_1220`) porte la ligne « Lebenszyklus » de §14.2.
**Clé** : `planspiel:v2_dossier_innen_1221`, livrée **AUS** (1 ligne `src/modules/v2/pilot/plan.js`, fiche
`docs/schalter/planspiel-v2-dossier-innen-1221.md`).

## Où, dans le Planspiel

Planspiel › Karte › lieu **« Netz der Abläufe »** (ou un autre lieu du Zwilling, ou un Ablauf ouvert depuis la ville / la Liste) ›
bouton **« Dossier »** dans la barre (à côté de « Einstellen ») › niveau **« Stadt › Netz der Abläufe › Dossier »**. En tête du niveau,
six boutons mènent à chaque partie ; « Zurück » rend « Netz der Abläufe ».

Le niveau MONTE les écrans V2 existants, sans les réécrire et sans toucher un fichier épinglé : point d'accroche = le moteur des
intérieurs (`host/innenMotor.jsx`, la barre `aktionen` de la vue et la pile de niveaux) et le chargement à la demande de la vue
(`host/innenMotor.jsx#DOSSIER_ANSICHT`, hors du registre `host/innenAnsichten.js`, laissé tel qu'en prod). Chaque écran garde sa clé, ses droits, ses lectures et ses portes de gestes ; une partie dont une clé de
lecture est AUS dit « Ausgeschaltet … nichts gelesen ».

## Résultat par partie

| § | Partie | Résultat | Chemin dans le Planspiel | Écran monté (clés exigées) | Capture 390 (après) |
|---|---|---|---|---|---|
| 5.4 | Identité et continuité (copie distincte avec origine) | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « Ansicht nicht verfügbar » ; ancien chemin ci-après) | Netz der Abläufe › Dossier › « Ein Fall, zwei Baustellen » | `V2Dossier` (concept:v2_ecran_dossier_1217) | 03-dossier.jpg |
| 9.5 | Chronologie d'une décision | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « Ansicht nicht verfügbar » ; ancien chemin ci-après) | Netz der Abläufe › Dossier › « Chronik und Verantwortliche » | `V2Krise` (concept:v2_ecran_krise_1217 ; + v2_bestaetigung_verantwortlich_1219, v2_inverse_1219) | 06-krise.jpg |
| 11.1 | Une responsabilité par résultat | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « Ansicht nicht verfügbar » ; ancien chemin ci-après) | Netz der Abläufe › Dossier › « Chronik und Verantwortliche » | `V2Krise` (idem) | 06-krise.jpg |
| 12.2 | Un dossier par incident, « Zuordnung bestätigen » | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « Ansicht nicht verfügbar » ; ancien chemin ci-après) | Netz der Abläufe › Dossier › « Ein Dossier je Vorfall » | `EchtWochenplan` (concept:v2_echte_daten_1217 ; + v2_zuordnung_bestaetigen_1220, v2_dossier_akte_1220, v2_dossier_vier_sichten_1220) | 07-signale.jpg |
| 14.1 | Dossier de décision | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « Ansicht nicht verfügbar » ; ancien chemin ci-après) | Netz der Abläufe › Dossier › « Entscheidung anlegen » | `entscheidungDazu()` (concept:v2_entscheidung_anlegen_1219, concept:v2_dossier_1218 ; droit « ansicht.entscheidungen », profil du bureau) | 04-entscheidung.jpg |
| 14.2 | Cycle de vie | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « Ansicht nicht verfügbar » ; ancien chemin ci-après) (avec le lot 13) | Netz der Abläufe › Dossier › « Ausführung und Lebenszyklus » | `ausfuehrungDazu()` (concept:v2_ausfuehrung_1218, concept:v2_dossier_1218 ; + v2_dossier_phasen_1220) | 05-ausfuehrung.jpg |
| 14.4 | Reprise d'une opération partielle | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « Ansicht nicht verfügbar » ; ancien chemin ci-après) | Netz der Abläufe › Dossier › « Ausführung und Lebenszyklus » | `ausfuehrungDazu()` (idem ; + v2_wiederaufnahme_1220, v2_storno_bedingungen_1220, v2_ausfuehrung_bleibt_1220) | 05-ausfuehrung.jpg |
| 14.7 | Action ≠ résultat (Selbst-Fälle) | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « Ansicht nicht verfügbar » ; ancien chemin ci-après) | Netz der Abläufe › Dossier › « Selbst-Fälle » | `V2Selbst` (concept:v2_ecran_selbst_1217 ; + v2_selbst_faelle_liste_1220, v2_geste_nachweis_1220) | 08-selbst.jpg |
| 19.3 | Décision de lancement | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « Ansicht nicht verfügbar » ; ancien chemin ci-après) | Netz der Abläufe › Dossier › « Ein Fall, zwei Baustellen » + « Ausführung und Lebenszyklus » | `V2Dossier` + `ausfuehrungDazu()` | 03-dossier.jpg, 05-ausfuehrung.jpg |

**Avant** (clé AUS) : `00-netz-vorher.jpg` — « Netz der Abläufe » sans bouton « Dossier » : la partie n'a aucun lieu dans le
Planspiel (vaut pour les 9 parties, classées MANQUE par la carte). **Après** : `01-netz-nachher.jpg` (le bouton), `02-dossier-oben.jpg`
(le niveau), `03…08` (une capture par écran monté), `09-zurueck` (retour). Texte visible de chaque vue et état de chaque partie
(Berlin et UTC) : `captures-planspiel-dossier-innen-1221/texte.json`.

## Banc

- `src/modules/planspiel1215/host/__tests__/planspiel-v2-dossier-innen-1221.test.jsx` (UTC et Europe/Berlin) :
  AUS = la vue d'hier (même composant, même enveloppe « MitAblaufZiel », aucune porte), « v2dossier » suit le chemin d'hier ;
  AN = la porte dans Netz/Zwilling et chaque Ablauf (pas ailleurs), le niveau lu (6 écrans, 9 parties), l'état des clés lu sur la carte,
  la vue (monté / « Ausgeschaltet » ; ni ✓, ni `<select>`, ni px sauf 1px).
- Capture : `scripts/planspiel-dossier-innen-1221/dossier-390.mjs` = le banc de la carte et sa scène (seul ajout à la scène : une
  session SIMULÉE du profil et, pour la Geschäftsführung, le droit « ansicht.entscheidungen » simulé ; aucune requête hors 127.0.0.1,
  données inventées). Chaque vue relève l'état de chaque partie, en Europe/Berlin et en UTC.

## Données

Rien n'est inventé : les écrans montés lisent par leurs propres portes ; dans le banc (sans serveur), ils disent « nicht gelesen »
(« Entscheidungen nicht gelesen », « Rechte nicht gelesen »…). L'état « eingeschaltet / nicht eingeschaltet » de chaque partie est lu
sur la carte des clés à l'ouverture du niveau.

## Fusion, voisins, écarts

- **Prod fusionnée en avant** : c4640bbdd1 (merge b0d7c3a8da, pas de rebase). Conflits : imports et registre L6 + L4 (les deux
  gardés), générés refaits par leurs scripts (fichenIndex, schalterManifest : `--pruefen` 0 ; garde-pglite `--pruefen` 0).
- **Voisins** (planspiel1215, v2/pilot, v2/ansicht/entscheidung · ausfuehrung · selbst, v2/dossier, zwillingRegler/leitstand ·
  messung), UTC et Europe/Berlin, branche contre prod c4640bbdd1 : **0 nouveau rouge**. Les 52 rouges de ce découpage sont les
  mêmes sur la prod (dont garde-ecran sur `host/innenQuellen…` et speicher-r6, pas touchés par ce lot).
- **Écart 1** : la vue du niveau est chargée par `innenMotor.jsx#DOSSIER_ANSICHT` et non par le registre `ANSICHTEN` : le banc L6
  (`gedaechtnis-ort-1221`) fixe la liste exacte du registre (règle repli : le code s'adapte).
- **Écart 2** : `pilot-173-174.test.js` : ma fiche ajoutée à la liste `HORS_V2` (comme le lot L6 pour la sienne), car l'ordre exige
  1 ligne plan.js + 1 fiche pour une clé `planspiel:` ; aucune assertion affaiblie.
- **Écart 3** : la branche part du lot 14 (`c3/concept-dossier-mehrere2-1221`, PRÊT, pas en prod) : §14.2 (ligne
  « Lebenszyklus ») n'a d'effet qu'avec le lot 13 ; elle entraîne donc les lots 13 et 14 avec elle.
- **Écart 4** : dans la scène de capture, sans serveur, les écrans disent « nicht gelesen » / « Rechte nicht gelesen » : c'est la
  forme de l'écran, pas des données. Session et droit « ansicht.entscheidungen » SIMULÉS pour la Geschäftsführung (scène seulement).

## Reprise K-PS-REPRISE (21.12.2026) — prod ebbec784f9 fusionnée, V2_HOSTS inchangé (n°146)

- `zeit.test.js` et `recette.test.js` : identiques à la prod ebbec784f9.
- Fusion : `innenMotor.jsx` = union L5 (prod) + L4 (lignes du lot, aucun import de la V2) ; HORS_V2 = union (L11, L1, L4) ; `plan.js` : les lignes
  des deux côtés ; fichenIndex et schalterManifest régénérés (`--pruefen` 0) ; garde PGlite `--pruefen` 0 (graphe et liste, sans lancer PGlite).
- Lots 13 et 14 (dans `src/modules/v2/`, clés AUS) : inchangés.
- **§5.4, §9.5, §11.1, §12.2, §14.1, §14.2, §14.4, §14.7, §19.3 : BLOQUÉ** — cause : les six écrans montés (`V2Dossier.jsx`,
  `entscheidung/EntscheidungAnlegen.jsx`, `ausfuehrung/V2Ausfuehrung.jsx`, `V2Krise.jsx`, `anschluss/EchtAnsicht.jsx` EchtWochenplan,
  `V2Selbst.jsx`) ne sont donnés SEULS par aucun hôte inscrit (ReglerSeite.jsx, MeinZwillingD1.jsx, tagesbericht/index.js les gardent
  dans leurs propres écrans) ; le registre est gelé. Le niveau « Dossier », ses parties, leurs clés lues restent ; une partie prête dit
  « Ansicht nicht verfügbar », une partie dont une clé est AUS dit « Ausgeschaltet … » comme avant.
- Banc planspiel-v2-dossier-innen-1221 : 12 tests verts UTC et Berlin (+ montage par défaut vide → 6 « nicht verfügbar » ; + aucun import de la V2 hors v2).
- Treffer V2_HOSTS du lot : vide ; R33 vert (UTC, Berlin). Captures 390 refaites (Berlin + UTC).
