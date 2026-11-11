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

## R3 — TRANCHÉ par Wilfrid (décision n° 13, DECISIONS-1111) : INCHANGÉ, rien n'est caché à aucun profil (non livré, voulu) — `src/modules/datencenter/lesungHook.js:80`
La Deckungslage (« Pflicht offen / nicht gedeckt ») est calculée et montrée à tout profil qui ouvre le centre.
La cacher à un profil = retirer ce qu'il voit aujourd'hui : décision réservée au propriétaire. Aucun voile n'est livré
(rien n'est caché ; pas d'interrupteur ajouté). Si Wilfrid tranche : filtrer `lage.faelle` par `sichtbareKategorien(drole)`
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
