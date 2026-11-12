# rev-datencenter 1111 — fautes hors périmètre et décision réservée

## H1 — `src/lib/pflichten/deckung.js:676-677` (domaine pflichten) — même défaut que 066 F2
Le second producteur de la source `pflichtVorEinsatz` met la personne/l'objet dans `name` et la pièce dans `titel`.
`objektLesen` (`src/lib/entscheidungen.js:918`, NAMENS_FELDER = title, baustelle, name, titel) prend le premier champ rempli :
deux cartes « Pflicht nicht gedeckt » de la même personne restent identiques.
Obtenu : carte « <Baustelle/Person> » ×2 → attendu : chaque carte nomme sa pièce.
Correction : l.676 `name: …` → ajouter devant `title: (<titel calculé>) || <name calculé>,` (garder `name`, `titel`, `person` tels quels),
comme `deckungLage.js:274` (rev-datencenter 4).

## H2 — `src/lib/dates.js:471` `berlinDatum` (lib) — « 05.10.2026 » devient « 10.05.2026 »
`revDate` passe la chaîne à `new Date()`, qui lit JJ.MM.AAAA comme MM.JJ.AAAA.
Obtenu : `berlinDatum("05.10.2026")` = « 10.05.2026 » ; `berlinDatum("13.10.2026")` = « — » → attendu « 05.10.2026 » / « 13.10.2026 ».
Correction : dans `berlinDatum`, si `/^\d{1,2}\.\d{1,2}\.\d{4}$/` → rendre la chaîne normalisée (jour et mois sur deux chiffres) sans passer par `Date`.
(Le centre ne lui passe plus que de l'ISO : `gueltigTag` normalise depuis rev-datencenter 9.)

## H3 — `src/modules/verwaltung/components/VerwaltungBereich.jsx:1324` (verwaltung) — cause racine de 066 F1
« ＋ Dokument hinzufügen » n'a pas de champ fichier : toute pièce saisie là vit sans `dateiId`/`fname`.
Le centre la compte désormais dans la couverture (rev-datencenter 5 et 6) mais ne la LISTE pas (décision du parcours : ne pas toucher `sammleDokumente`).
Proposition : un champ fichier facultatif dans ce formulaire — décision de la Verwaltung, pas une faute à corriger d'office.

## R3 — TRANCHÉ par le propriétaire (décision n° 13, DECISIONS-1111) : INCHANGÉ, rien n'est caché à aucun profil (non livré, voulu) — `src/modules/datencenter/lesungHook.js:80`
La Deckungslage (« Pflicht offen / nicht gedeckt ») est calculée et montrée à tout profil qui ouvre le centre.
La cacher à un profil = retirer ce qu'il voit aujourd'hui : décision réservée au propriétaire. Aucun voile n'est livré
(rien n'est caché ; pas d'interrupteur ajouté). Si le propriétaire tranche : filtrer `lage.faelle` par `sichtbareKategorien(drole)`
(catégorie `ma_dokument`) dans `DatencenterView.jsx` derrière un interrupteur AUS (`app_config.read_from`, runbook docs/schalter/).

## H4 — `src/modules/dokumentation/__tests__/buecher.test.js:633-636` (dokumentation) — rouge DÉJÀ sur la base
Rouge identique sur `claude/coord-trains-27-28-pamhni` (vérifié dans un arbre propre, TZ=Europe/Berlin) : sans lien avec ce lot.
Obtenu : Wirtschaftsbuch 2026 « Kosten 175.885,22 € » → attendu (oracle de la campagne) « 130.830,00 € » ; Erlös juste.
Le banc appelle `zusammenstellen({ …, art: "jahr", datum: "2026", jetzt: new Date() })` : l'oracle dépend de l'horloge
(au 11.11.2026 l'année contient 45 055,22 € de coûts de plus que lors de l'écriture du banc).
Correction à trancher par la fenêtre dokumentation : soit `jetzt` fixé à la fin de la campagne dans le banc (si les coûts
courants jusqu'à « aujourd'hui » sont voulus), soit la somme Kosten bornée aux Schichten/Belege de la période (si non).

## H5 — `src/legacy/App.jsx` `menueWeltBau` (l.4524-4574) — part App.jsx de 086 P086-1 (lot C)
La coque ne pose jamais la source `dokumentAuffaelligkeiten` : la Lage de tout profil autre que la GF dit
« Auffälligkeit in den Dokumenten des Datencenters — nicht gemessen » pour toujours.
Part datencenter livrée (rev-datencenter 17) : `useDokumentAuffaelligkeiten(weeks, { aktiv })`.
Correction App.jsx (remplacement ligne pour ligne) : près de `pflichtMenue` (l.4493), ajouter sur la même ligne
`const dokVeilleMenue = useDokumentAuffaelligkeiten(data.weeks || [], { aktiv: brauchtQuelle(drole, ["dokumentAuffaelligkeiten"]) });`
(+ son import sur la ligne d'import l.431), et dans l'objet du monde (l.4559) `dokumentAuffaelligkeiten: dokVeilleMenue,`.
Le banc navigateur `src/__tests__/parcours-086-1111/lage-dokument-auffaelligkeit-browser.rouge.test.js` ne verdit qu'avec cette part :
il n'est pas repris ici (il resterait rouge).

## H7 — `src/styles.js` (A.u-styles) — Datencenter à la tablette : deux pièces visibles sur 29 (ENVOYÉ à A.u-styles, bus 20261111T094032Z-M1_r30a-A_u-styles-45yb)
Relevé Playwright (vite local, ?dev=dispo, profil Administrator, tactile, réseau coupé hors 127.0.0.1), onglet « Dokumente », 29 pièces démo :
| fenêtre | colonne Aktionen | ligne max / moyenne | pièces visibles dans la boîte | tableau / boîte |
|---|---|---|---|---|
| 820×1180 | 81 px | 335 / 268 px | 2,1 | 904 / 750 px |
| 768×1024 | 81 px | 335 / 268 px | 2,1 | 904 / 698 px |
| 1024×768 | 81 px | 237 / 173 px | 2,7 | 934 / 650 px |
Cause : au doigt chaque `.linkbtn` de `td:last-child > .kf-lt-akt` prend 44 px de haut ; la colonne, réduite à son mot le plus long, empile les six gestes.
Correction proposée (mesurée par `addStyleTag` : ligne 171 / 121 px, 4,6 pièces à 820 ; 91 / 68 px, 6,8 pièces à 1024 ; le tableau passe de 904 à 1071 px, il défilait déjà en largeur) :
`@media(min-width:621px){[data-anker=datencenter] .dz-tabelle td:last-child>.kf-lt-akt{min-width:232px}}` — ou, au choix de A.u-styles, les cartes `tbl-karten` jusqu'à 1100 px.
Banc rouge : `src/__tests__/rev-datencenter-1111/fautes/h7-tablette-aktionen-spalte.rouge.js` (sans suffixe .test.js ; joué copié en .test.js : 2 rouges « ligne de 335 px », EXIT=1).
Sans faute : 390×844 (pas de défilement en largeur, 0 cible < 44 px ; la liste défile dans sa boîte de 62vh, voulu), 1440×900 (pas de défilement en largeur).

### H7 — FERMÉE 11.11 (hotfix écrans, express 31b, EN PROD)
A a pris la correction mot pour mot dans `src/styles/bueroEcrans.js` l.60-61 :
`@media (min-width:621px){ [data-anker=datencenter] .dz-tabelle td:last-child>.kf-lt-akt{min-width:232px} }`.
Banc de A : `src/__tests__/hotfix-ecrans-bureau-1111/h7-datencenter-tablette.test.js` (joué dans le banc entier).
`fautes/h7-tablette-aktionen-spalte.rouge.js` est donc PÉRIMÉ : gardé comme trace du relevé, toujours sans suffixe
`.test.js`, et il ne doit PAS être repris — la faute n'existe plus. Rien à refaire ici.

## H6 — `src/lib/dokument/leser.js:249-258` `rohEintrag` (lib, jeton A) — PAS une faute : AUCUNE fuite vivante, NON envoyée à A
Constat : `leseDatencenter` (l.530-536) applique bien `wendeOverlayAn`, donc les documents portent `kategorie` (la
catégorie RE-CLASSÉE) ET `quellKategorie` (celle de la SOURCE, posée par `logic.js:882`, P056-2) ; mais `rohEintrag`
ne recopie que `kategorie: dok.kategorie` (l.258) et laisse tomber `quellKategorie`. Les ENTRÉES du lecteur ne
portent donc pas la catégorie de la source.
Pourquoi ce n'est pas une faute à corriger dans `lib` aujourd'hui — les deux seuls chemins qui voilent par catégorie
sont couverts :
1. `DatencenterView.jsx:129` : contourné dans la vue par `mitQuellKategorie(…, dz.quellKategorien)` (logic.js:994,
   hooks.js:214), et ce contournement est BANQUÉ ligne pour ligne par
   `src/modules/datencenter/__tests__/r33-regards-tragen-den-schleier.test.js:24`.
2. `nachweisPaketVorbereiten.js:73` `kastenDeckungLesen` appelle `leseDatencenter({ quellen, weeks, register, zeiger })`
   SANS `einstellungen` : l'overlay n'est donc pas appliqué du tout sur ce chemin, les entrées portent déjà la
   catégorie d'origine, et `zugriff` (l.83) juge la couverture LN, pas les entrées une à une. Pas de Lohnabrechnung
   re-classée « Sonstiges » qui sortirait dans un Nachweis-Paket préparé par un profil Material.
Aucun autre lecteur de `leseDatencenter` (`lesungHook`, `vorschlagLauf`, `veilleQuelle`, `blicke`, `deckungLage`,
`registerSaat`) ne filtre par `sichtbareKategorien`.
Donc : aucun banc `.rouge` ne peut prouver un défaut VU par quelqu'un ; le §3 du protocole demande pour un RENDU
« FAUTE » un banc rouge qui la prouve. TRANCHÉ par la fenêtre (§5) : rien n'est envoyé à A, pour ne pas lui faire
porter un jeton sur une dette de forme. Si A touche un jour `rohEintrag`, la dette tient en une ligne :
l.258 ajouter `...(dok.quellKategorie ? { quellKategorie: dok.quellKategorie } : {}),` — et le contournement de la
vue devient alors inutile (mais `mitQuellKategorie` reste sans effet, il ne pose que si le champ manque, l.1000).
