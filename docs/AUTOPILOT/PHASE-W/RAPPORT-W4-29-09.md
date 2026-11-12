# Rapport W4 — worktree-wf_ed2436b2-185-14 — commit c22f45713f5e33693bd93a770bbf7f8d9b2363d9

Extrait du journal du workflow wf_ed2436b2-185 (29.09.2026) : le rapport structuré rendu par l agent, tel quel. Il NOMME les structures JSX de src/legacy/App.jsx à changer, les ancres et les recettes de chaque écran : c est la feuille de route de l intégrateur.

## Fichiers
- src/lib/planungsErklaerung.js (NEUF — kandidatErklaerung, erklaerungSumme, erklaerungText, gewichtsUebersicht, gewichtsBasis, spanneVon, RICHTUNG, EINHEIT)
- src/lib/planungsstil.js (NEUF — planungsstil, stilFenster, stilFuer, stilText, SCHWELLE_WOCHEN=3, SCHWELLE_ANTEIL=0.5, FENSTER_WOCHEN=12)
- src/lib/planungsVorschlaege.js (NEUF — vorschlaege, vorschlagSchluessel, ablehnungMerken, abgelehnteFuer, ablehnungZuruecknehmen, vorschlagUebernommen, VORSCHLAG_ART, HINDERNIS)
- src/modules/einsatzsteuerung/components/AssistentPanel.jsx (NEUF — le panneau premium, trois sections, filtre, ancres)
- src/styles.js (bloc == ANKER-W4-ASSISTENT == ajouté en fin de gabarit ; aucun jeton de P0 touché)
- src/i18n.auto.js (48 clés neuves × 5 langues : fr, en, tr, pl, ro)
- src/modules/verlauf/aktionen.js (AKTION_LABEL.plan_vorschlag_uebernommen)
- src/lib/__tests__/w4-erklaerung-jede-zahl-hat-ihre-phrase.test.js (NEUF, UNIT, 19 cas)
- src/lib/__tests__/w4-planungsstil-was-sich-wiederholt.test.js (NEUF, UNIT, 18 cas)
- src/lib/__tests__/w4-vorschlaege-nie-ohne-stil.test.js (NEUF, UNIT, 21 cas)
- src/modules/einsatzsteuerung/__tests__/w4-kette-sechs-wochen-und-der-assistent.test.jsx (NEUF, KETTE, 20 cas)

## Bancs
BANCS DE W4 (78 cas, tous verts) — UNIT : w4-erklaerung-jede-zahl-hat-ihre-phrase (19), w4-planungsstil-was-sich-wiederholt (18), w4-vorschlaege-nie-ohne-stil (21) ; KETTE : w4-kette-sechs-wochen-und-der-assistent (20).

BANCS DES FICHIERS TOUCHÉS (tous verts) : p0.design-premium, design.klassen-existieren, design.kein-backtick-in-styles, charte4b.sweep-29-09, i18n.coverage, i18n.doublons, i18n.logik, audit-sprache-schluessel, k1676-aktionen-sprechen-sechs-sprachen, audit-knopf-ohne-grund, interaktion.status-pastille, interaktion.assistent-dokumente, u2-1-beitraege, e7-branchement-barem. Dernier lot complet : 213 cas verts sur 13 fichiers.

LINT : npx eslint sur les onze fichiers touchés — 0 erreur, 0 avertissement.
GATE SWEEP : node scripts/v10/gardes/gate-sweep.mjs --rot → vide ; compte : 499 portes, 3018 verts, 0 ROUGE. (W4 n'écrit aucune porte de repository : les quatre pièces sont pures ou composant, et l'écriture reste `setP` d'App.jsx. Clause 232 tenue par l'absence de porte neuve, vérifiée par le sweep.)

TROIS DÉFAUTS TROUVÉS AU BANC ET CORRIGÉS À LA SOURCE :
① une pose sur ligne NEUVE portait deux écritures avec `pi: null` → l'intégrateur créait DEUX lignes (la fonction sur l'une, le nom sur l'autre) et personne n'était planifié. Chaque changement porte désormais `zeileRef`, le nom de sa ligne, stable dans la proposition.
② « Stammteam übernehmen » rendait deux noms sur trois : il écartait celui qu'une autre carte proposait déjà. Le geste groupé se mesure sur le PLAN (`belegt`), les cartes individuelles ne doublent personne.
③ un terme du score à zéro rendait `-0` (`0 * -0.6`), qui se sérialise et se lit comme un moins qui n'existe pas.
Plus deux pièges de la maison repayés une fois : un accent grave dans un commentaire de styles.js refermait le literal (re-import vérifié après chaque écriture) ; le signe « × » était du texte JSX hors tt() (i18n.coverage) — remplacé par une clé en cinq langues.

## API, structures JSX à changer, ancres et recettes
═══ 1. L'EXPLICATION — src/lib/planungsErklaerung.js ═══
· `kandidatErklaerung(kandidat, ctx, tt, opt)` → `[{code, schluessel, text (traduit), wert, wertText, einheit, gewicht, punkte, richtung, grund, unbekannt, rang}]`. `kandidat` = un nom, ou `{name, datum, tag, funktion, adresse, gewichte, bereitsGeplant, gruende}` (`gruende` = ce que `darfEingeplantWerden` a rendu, jamais rejugé ici). `opt.dateLabel` = le formateur de date de `sperrText`. ORDRE : les ⛔ de la porte d'abord, puis les termes qui pèsent (|points| décroissant, ordre de `scoreBeitraege` à égalité), puis ceux qui ne pèsent pas — présents, jamais retirés.
· `RICHTUNG = {PLUS:"+", MINUS:"-", SPERRE:"⛔", NULL:"0"}` — « 0 » n'est pas au Wortlaut et il est nécessaire : un terme MESURÉ qui ne pèse pas n'est ni un plus ni un moins.
· `erklaerungSumme(gruende)` — retombe sur `kandidatScore` au point près (banc, 7 formes d'options × 4 personnes). `erklaerungText(gruende, tt)` — une ligne pour un `title`.
· `gewichtsUebersicht(gewichte, tt)` → une ligne par critère avec `anteil` SEULEMENT sur les critères bornés (schein, willArbeiten, naehe, note, wochenLast) ; satz/monatsLast/zertifikat/arbzg portent `anteil: null`, `grund: "nicht begrenzt"` et leur poids PAR UNITÉ. `gewichtsBasis(gewichte)` dit sur quoi la part est calculée. `spanneVon(code, G)`.

═══ 2. LE STYLE — src/lib/planungsstil.js ═══
· `planungsstil(wochen, {bis, fenster, verlauf})` → `{schwelle, stichprobe:{wochen, tage, einsaetze, ohneDatum, fenster}, erkannt, baustellen:{}, kunden:{}, autor}` — SÉRIALISABLE (banc : aller-retour JSON identique). Chaque entrée porte `{titel, wochen, tage[7], einsaetze, personen[], stammteam:{namen, groesse, wochen, vonWochen, vertrauen}, sakra, jeFunktion{code:[]}, uhrzeiten[], paare[]}`. La personne d'une ligne est l'EFFECTIVE (`abgerechnet || gemeldet`).
· `stilFenster(wochen, {bis, fenster})` → `{wochen, ohneDatum}` — PASSÉES seulement, les `fenster` plus récentes. NE S'APPELLE PAS `wochenFenster` : ce nom existe déjà dans `lib/ladeplan.js` et App.jsx l'importe (l.996).
· `stilFuer(stil, titel, {kunde})` → le profil ou `null` (jamais un objet vide). `stilText(stil, tt)` → « Kein Stil erkennbar (2 Wochen) » ou « Stil aus 6 Wochen ».
· `verlauf` : OUI, l'auteur EST lisible — `logEreignis` pose `akteur`/`rolle` depuis `verlaufAkteur()`, mais la lecture (`verlaufListe("plan")`) est ASYNCHRONE. `planungsstil` reste pure : elle prend les entrées déjà lues et rend `autor: null` si on ne lui en donne pas (`null` ≠ `[]`).

═══ 3. LES PROPOSITIONS — src/lib/planungsVorschlaege.js ═══
· `vorschlaege(week, tag, stil, ctx)` → `[{art, weekTag, bi, d, schluessel, titelSchluessel, erklaerungSchluessel, daten:{baustelle, kunde, namen[], funktion, funktionKurz, wochen, vonWochen, quelle}, aenderungen:[{bi, pi, d, feld, wert, maId, neueZeile, zeileRef}], vertrauen, basis:{wochen, vonWochen, art}, gruende[], hindernis, anwendbar}]`.
  `ctx = {sd|stammdaten, tuerKontext, monatGesperrt(d, datum)→bool, abgelehnt:[clés], nurLesen, nurBlock}`.
  `art ∈ {stammteam, sakra_wie_sonst, luecke_funktion, person_wie_sonst, warnung}` ; `HINDERNIS ∈ {monat_abgeschlossen, keine_zeile, nur_lesen}`.
  CONTRAT `zeileRef` : deux écritures qui portent le même `zeileRef` vont sur LA MÊME ligne, même quand elle n'existe pas encore (`pi: null`, `neueZeile: true`). L'intégrateur le résout UNE fois, en créant la ligne au premier passage.
· `vorschlagSchluessel(v)` — stable, sans horloge, insensible à l'ordre des noms.
· `ablehnungMerken(zustand, v, weekTag)` / `abgelehnteFuer(zustand, weekTag)` / `ablehnungZuruecknehmen(zustand, v, weekTag)` — la mémoire des refus, PAR SEMAINE, pure. Où elle vit est une décision d'intégration : une clé de magasin ici ferait de ce module un écrivain, avec porte et trace. Recommandation pour W5 : `useState` + `localStorage` par lecteur (une préférence d'affichage, pas un fait partagé).
· `vorschlagUebernommen(v, {wer, weekTag})` — écrit `logEreignis({domaene:"einsatzsteuerung", aktion:"plan_vorschlag_uebernommen", ref:"<weekTag>:<bi>:<d>", details:{art, schluessel, namen, funktion, baustelle, vertrauen, basis, wer}})`. Best-effort, appelée AU CLIC, jamais à la lecture. Libellé déjà posé dans `AKTION_LABEL` + cinq langues (k1676 vert).

═══ 4. L'ÉCRAN — src/modules/einsatzsteuerung/components/AssistentPanel.jsx ═══
Props : `{tag, baustelle, kunde, datumLabel, vorschlaege, kandidaten, gesperrt, nachgereiht, ctx, erklaerungOpt, gewichte, funktionen, funktion, onFunktion, stilText, onUebernehmen, onAblehnen, onEinplanen, onSchliessen, pruefe(name)→{erlaubt, grund}, pastillen(name)→ReactNode, nurLesen, sektionStart, offenStart, kopfExtra, barem}`.
Il n'écrit rien et n'interroge aucune porte : `onUebernehmen` et `onEinplanen` sortent vers App.jsx, qui passe par `setP` / « 1-Klick einplanen ». `kopfExtra` et `barem` sont deux EMPLACEMENTS pour ce qui existe déjà (la bande de faits du jour calculée par App.jsx ; `BaremEditor` de E7) — pas une seconde implémentation.

═══ 5. LES STRUCTURES JSX D'App.jsx À CHANGER (pour W5) ═══
· l. 4499 `const[freiOpen,setFreiOpen]=useState({});` — garder, plus deux états neufs : la section ouverte (`sektionStart`) et la mémoire des refus par semaine.
· l. 6753–6764 — le bouton `🧠 {tt("Assistent")}: {bf.kandidaten.length}` : garder tel quel (il ouvre le panneau), ajouter le compte des propositions à côté du compte des candidats.
· l. 6816–7200 — LE PANNEAU REPLIÉ ENTIER (`{freiOpen[d]&&(()=>{ … })()}`, ~385 lignes) : remplacé par `<AssistentPanel …/>`. Ce qui doit VOYAGER en props et non disparaître : la bande de faits du jour (l. 6976–7048 : Sakra ok, coût de l'équipe, `tagesKosten`, `fahrtKostenTeilen`, `streckenSumme`, autos, véhicules libres) → `kopfExtra` ; les pastilles par candidat (l. 6880–6975 : `naeheVon`, `distanzAnzeige`/`planungsDistanz`, `kandidatSatz`/`euro`, `weekH`/`monthH`, `noteStufe`, `expiredCerts`, `arbzgHinweise`, `fuehrerscheinStatus`, `autoInfoVon`, Sakra-fähig) → `pastillen(n)` ; le comparatif de stratégie (l. 7056+) → `barem` ou `kopfExtra`.
· l. 6912 `scoreBeitraege(n, assistCtx(dd), {…})` et son dépliant `warumOffen` (l. 6905–6930) : remplacés par `kandidatErklaerung` rendue dans le panneau — supprimer `warumOffen`/`setWarumOffen` s'il n'a plus d'autre lecteur.
· l. 6243 `befundFor(bi,d,bAddr)` : reste la source de `kandidaten`, `gesperrt`, `nachgereiht` ; la recalculer quand `onFunktion` change (passer la fonction choisie à `kandidatenBefund` au lieu de `offeneFunktion(bi,d)` seule).
· l. 5190–5217 `einplanen(bi,d,n)` : reste la porte de « ＋ einplanen » (`onEinplanen`). Pour `onUebernehmen(v)`, appliquer `v.aenderungen` par `setP` en groupant sur `zeileRef` (créer la ligne au premier `zeileRef` inconnu, comme `einplanen` le fait déjà), puis `vorschlagUebernommen(v, {wer: drole, weekTag: week.tag})`.
· `pruefe` = `(n) => { const r = tuerFurName(n, dayDate(week.monday,d), zielFn); return {erlaubt: r.erlaubt, grund: sperrText(r.gruende, tt, dateLabel)}; }` ; `monatGesperrt` = `monatSperrt` (l. 4899) ; `stilText` = `stilText(planungsstil(data.weeks, {bis: dayDate(week.monday,0), verlauf}))` — mémoïsé, le calcul est O(semaines × lignes).

═══ 6. ANCRES DE L'ÉCRAN « Planungs-Assistent » (registre F7) ═══
Zones : `w4-assistent` (racine), `w4-assistent-kopf`, `w4-assistent-stil`, `w4-assistent-fakten`, `w4-assistent-filter`, `w4-assistent-sektionen`, `w4-vorschlaege`, `w4-kandidaten`, `w4-warum`.
Gestes : `w4-assistent-schliessen` · `w4-filter-alle`, `w4-filter-<code>` (ex. `w4-filter-150`) · `w4-sektion-vorschlaege`, `w4-sektion-kandidaten`, `w4-sektion-warum` · `w4-vorschlag-<clé>` et ses `-namen-`, `-basis-`, `-refus-`, `-uebernehmen-`, `-ablehnen-` · `w4-kandidat-<nom>`, `w4-kandidat-warum-<nom>`, `w4-kandidat-einplanen-<nom>`, `w4-kandidat-gruende-<nom>`, `w4-kandidat-grund-<nom>-<i>` · `w4-kandidaten-gesperrt`, `w4-kandidat-gesperrt-<nom>`, `w4-kandidaten-ohne-grund` · `w4-vorschlaege-leer`, `w4-kandidaten-leer` · `w4-warum-<code>` (`w4-warum-schein`, `w4-warum-satz`…), `w4-warum-barem`.

═══ 7. TROIS RECETTES (à enregistrer au registre des 191 pages) ═══
R1 « L'assistant explique un rang » — ouvrir un Kasten sur un jour planifié, cliquer le bouton 🧠, puis `w4-sektion-kandidaten`, puis `w4-kandidat-warum-<nom>`. SE LIT : `w4-kandidat-gruende-<nom>` s'ouvre ; une ligne par critère (`w4-kandidat-grund-<nom>-0…n`), les ⛔ de la porte EN TÊTE avec leur motif daté ; « Gesamt » égal au score du classement ; toute valeur absente écrite « nicht bekannt » et chiffrée 0, jamais « 0 EUR ».
R2 « L'assistant propose selon le style » — même bouton, onglet `w4-sektion-vorschlaege`. SE LIT : chaque carte porte sa pastille de type, son titre, son explication, et `w4-vorschlag-basis-<clé>` avec « x von y Wochen » plus la confiance en %. Cliquer `w4-vorschlag-uebernehmen-<clé>` : les lignes du Kasten portent les noms ET leurs identifiants, et le Verlauf porte `plan_vorschlag_uebernommen` avec sa base. Sur un chantier de moins de 3 semaines d'historique : UNE seule carte « Kein Stil erkennbar » avec son compte, aucun bouton Übernehmen.
R3 « Le barème s'explique, le refus se dit, le pouce tient » — onglet `w4-sektion-warum` : une ligne par critère (`w4-warum-<code>`), un pourcentage SEULEMENT sur les bornés, « nicht begrenzt » sur les autres. Poser un congé approuvé sur une personne proposée : sa carte reste VISIBLE, `w4-vorschlag-refus-<clé>` porte « Urlaub genehmigt · <dates> » et `w4-vorschlag-uebernehmen-<clé>` est désactivé avec ce motif dans son `title`. Sous 430 px : une colonne, aucun défilement horizontal, chaque bouton pleine largeur et ≥ 44 px, le panneau prend toute la largeur (`w4a-telefon`).

## Ouvert
① PHASE W1 — LA CLOCHE À L'« abgerechnet als » : je n'ai touché AUCUN chemin de notification. Croisés et laissés intacts, comme demandé : App.jsx `zuweisNotifiziert` (l. 4522), `melde`/`schichtZuweisungNotif` (l. 5177, 6379–6391), `zuweisNotifFreigeben` (l. 6300), `meldeStorno`, `delP`, `src/modules/notifications/ereignisse.js` (l. 265), `src/lib/planNachricht.js` (`planEmpfaenger`). W4 applique la MÊME convention de personne effective (`abgerechnet || gemeldet`, woche.js l.966) dans `planungsstil` et `vorschlaege`, donc les deux phases sont d'accord sans se toucher.

② DOUBLON À RÉUNIR EN W5 : W1 pose `effektivePerson(pd, sd)` dans woche.js. Mes `zeilenPerson` (planungsstil.js) et `zeilenName` (planungsVorschlaege.js) sont des résolutions PRIVÉES de la même convention, volontairement non exportées pour ne pas se battre à la fusion. W5 les remplace par l'export de W1 — c'est une substitution, pas une réécriture.

③ LE STYLE NE VOIT QUE LES SEMAINES CHARGÉES. `data.weeks` ne porte pas tout l'historique : App.jsx charge une FENÊTRE (`wochenFenster` de lib/ladeplan.js, 240 jours en arrière) puis hydrate par vagues (l. 1113). Pendant l'hydratation, `planungsstil` voit moins de semaines ; `stichprobe.wochen` le dit honnêtement et le seuil protège. À décider par le propriétaire : faut-il lire les semaines ARCHIVÉES pour le style, ou la fenêtre de 12 semaines suffit-elle ?

④ LE COÛT DU STYLE N'EST PAS MESURÉ EN PRODUCTION. `planungsstil` parcourt semaines × Kästen × 7 jours × lignes. Sur mes fixtures c'est instantané ; sur 34 semaines réelles c'est à mémoïser dans App.jsx (une fois par semaine affichée, pas par rendu) et à MESURER. Un banc n'est pas un navigateur : je n'ai aucune mesure d'écran à donner.

⑤ UNE BAUSTELLE RENOMMÉE COMPTE POUR DEUX. Le profil est clé par le titre normalisé ; un chantier dont le libellé change en cours d'historique se scinde en deux profils, chacun sous le seuil. Aucune valeur inventée en conséquence (on dit « kein Stil erkennbar »), mais l'habitude est perdue. Une clé de chantier stable (la clé d'AKTE `${week.tag}|${bi}` n'y suffit pas, elle change de semaine en semaine) serait la vraie réponse — décision de conception, pas de correction.

⑥ ZWEITFUNKTION IGNORÉE PAR LE STYLE. `planungsstil` ne compte que `funktion` ; la seconde fonction d'une personne (paires « SA/BE ») n'entre ni dans `jeFunktion` ni dans le Sakra du site. Volontaire pour ce tour — la paie ne lit que la première non plus — mais à trancher si l'assistant doit proposer une Zweitfunktion.

⑦ LE FILTRE PAR FONCTION NE RECLASSE PAS LES CANDIDATS DEPUIS LE PANNEAU. Le classement dépend de la fonction visée et se calcule chez l'appelant (`befundFor` → `kandidatenBefund`). Le panneau réduit les CARTES sur place et remonte le choix par `onFunktion` ; W5 doit recalculer le Befund avec la fonction choisie, sinon le filtre n'aurait d'effet que sur une des deux listes.

⑧ LA MÉMOIRE DES REFUS N'A PAS DE LOGEMENT. Les trois fonctions pures sont livrées ; le choix du stockage (mémoire de session, `localStorage`, clé de magasin) reste à l'intégration — une clé de magasin exigerait une porte, sa garde de droit, sa trace et son chemin de retour (clause 232).

⑨ AUCUNE MESURE D'ÉCRAN. Tout ce qui est affirmé ici vient de bancs (rendu statique + feuille résolue hors ligne). Le rendu premium à 375 px et à 1280 px, le focus visible, les contrastes sur le thème sombre : mesurés par la feuille, jamais par un navigateur. Aucun PASS d'écran n'est dû par W4.

## Résumé
W4 est livrée : la Planungsassistenz explique son classement et propose selon le style de la maison, sans qu'une ligne d'App.jsx ait été touchée.

QUATRE PIÈCES NOMMÉES. `kandidatErklaerung` ouvre le score : chaque critère devient une raison avec sa valeur, son poids et son produit, les refus de la porte EN TÊTE avec leur motif daté, et la somme des raisons retombe sur `kandidatScore` au point près (vérifié sur sept formes d'options et quatre personnes). `planungsstil` lit ce qui SE RÉPÈTE dans les semaines passées — équipe habituelle, Sakra du site, personne habituelle par fonction, jours, horaires, paires — par Baustelle et par Kunde ; sous trois semaines il n'y a pas de style, il y a un échantillon maigre, et la fonction le DIT avec son compte. `vorschlaege` transforme ce profil en propositions prêtes à passer par la MÊME porte que la saisie, chacune avec sa confiance ET SON FONDEMENT (« 6 von 9 Wochen »), jamais posée sans le clic, jamais cachée quand la porte refuse. `AssistentPanel` remplace le panneau replié de 385 lignes par trois sections premium — Vorschläge, Kandidaten, Warum — avec un filtre par fonction qui a un effet mesurable, des ancres partout et une colonne sous 430 px.

LA RÈGLE QUI COMMANDE LES QUATRE : aucune valeur inventée. Un tarif horaire absent s'écrit « nicht bekannt » et pèse zéro, jamais « 0 EUR » qui se lirait « le moins cher ». Un critère sans amplitude bornée dit « nicht begrenzt » au lieu de recevoir un pourcentage calculé sur une somme qui mélangerait le borné et le non borné. Une habitude sous le seuil ne devient pas une proposition. Un terme qui ne pèse pas garde sa ligne — le retirer rendrait le total inexplicable.

TROIS DÉFAUTS TROUVÉS PAR LES BANCS ET CORRIGÉS À LA SOURCE : une pose sur ligne neuve créait deux lignes et ne planifiait personne (contrat `zeileRef`) ; « Stammteam übernehmen » livrait deux noms sur trois, un geste qui promet un tout et livre une partie ; un terme à zéro rendait `-0`, un moins qui n'existe pas.

78 cas verts sur les quatre bancs de W4, 213 avec les gardes des fichiers touchés. Gate Sweep : 499 portes, 0 rouge. Lint à zéro. Rien n'est poussé ; le worktree est propre sur c22f4571.
