# mod-tutorial-1111 · FAUTES HORS PÉRIMÈTRE (à corriger par la fenêtre propriétaire)

Audit du 11.11.2026, branche `a/mod-tutorial-1111`. Mon périmètre écrit : `src/modules/tutorial/`,
`src/modules/tutorial-integriert/` et ce dossier de bancs. Tout ce qui suit vit AILLEURS : je le décris,
je ne l'ai pas touché.

**Comment c'est mesuré.** Chaque chapitre est rejoué à l'écran, dans le monde d'exercice local
(`vite` + Playwright, harnais `?dev=dispo`, 1280 × 800), avec l'hôte CORRIGÉ de cette branche : l'hôte ouvre
la vue, puis « Weiter » à chaque étape. Une étape est fautive quand le lecteur n'a pas trouvé son élément et
a affiché « Dieses Element ist gerade nicht auf dem Bildschirm ». Outil : `rejouer-les-chapitres.mjs`
(même dossier). Limite : le monde d'exercice local (données de démonstration) ; une étape qui dépend d'une
donnée absente de la démonstration est fautive DANS LE TUTORIAL aussi, puisqu'il se joue dans ce monde.

**Résultat : 59 chapitres sur 82 ont au moins une étape qui ne montre rien — 127 étapes distinctes (203 en
comptant chaque profil pour les deux chapitres communs, Kompass et Assistent).**
Le banc `src/lib/tutorial/__tests__/tutorial-moteur-monde-chapitres.test.js` (« chaque ancre EXISTE encore
dans la source ») reste vert : il lit la source, pas l'écran. C'est pourquoi le Tutorial a vieilli en silence.

## 1. Les causes, par groupe, et la correction proposée

| # | gravité | fichier:ligne | obtenu → attendu | correction proposée |
|---|---|---|---|---|
| H1 | haute | `src/lib/tutorial/kapitel/gemeinsam.js:21` (`const sicht = KOMPASS_HEIMAT[profil]`) | chapitre « Dein Kompass » de 10 profils (einsatzleiter, fahrgemeinschaft, fuhrpark, lnb, lohn, material, qm, teamleiter, unterkunft, verwaltung) : 7 étapes sur 7 sans élément. Le Kompass a quitté l'écran de métier le 07.10 (`App.jsx:220-221`) ; il vit dans la Lage, replié dans `<details data-anker="start.alle">` (`src/modules/smart/components/Lage.jsx:292-299`). → le chapitre se joue là où le Kompass est. | `sicht: "lage"` pour ces profils (chefin/master gardent `gfcockpit`, où il est visible) ; première étape `geste: "tippen"` sur `start.alle.oeffnen` avec `beweis: { art: "anker_da", anker: "kompass" }` ; le texte « Der Kompass steht oben auf deinem ersten Bildschirm » (ligne 26) devient faux et se réécrit ; 7 étapes au plus : une étape de lecture cède sa place. |
| H2 | moyenne | `src/lib/tutorial/kapitel/gemeinsam.js:66` | chapitre « Den Josan-Assistent fragen » des 15 profils du bureau : étape 3 `assistent.ergebnis` absente du DOM après le toucher d'un exemple (les étapes 4 à 6, `assistent.quelle`, `.gesten`, `.rueckmeldung`, sont là). La ligne n'est rendue que sous condition (`src/modules/assistent/components/AssistentFrage.jsx:765-766`). → l'étape montre la réponse. | ancrer l'étape 3 (et la preuve de l'étape 2, ligne 64) sur un élément toujours rendu avec la réponse (`assistent.faden`), ou rendre `assistent.ergebnis` dans tous les cas de réponse. |
| H3 | haute | `src/lib/tutorial/kapitel/mitarbeiter.js:18-24`, `:115-123`, `:138-146` | « Meine Schicht heute » 7/7, « Material vor der Schicht » 5/5, « Einweisung und Nachweis » 5/5 : les ancres `sakra-mappe-*` de l'ancien écran Heute ne sont plus rendues ; l'écran Heute est celui de la palette (`src/modules/ma-design/MaHeute.jsx`, par défaut en production). → chaque étape montre un élément de l'écran d'aujourd'hui. | réécrire sur les ancres du jour, relevées à l'écran : `heute.held` (heure, lieu, Treffpunkt, fonction), `heute.checkin`, `heute.route`, `heute.schicht-chat` (remplace `sakra-mappe-chat-oeffnen`), `start.ma.heute` / `start.ma.tun` (« Vor deiner Schicht »), `sakra-mappe-zur-unterschrift`, `heute.alles-zur-schicht` (+ `.zeile`). Matériel et Einweisung : dans « Alles zur Schicht » (une étape `tippen` pour l'ouvrir). |
| H4 | haute | `src/lib/tutorial/kapitel/mitarbeiter.js:34-36` | « Mein Plan » 3/3 : `ma-plan-naechste`, `bestaetigung.zeile`, `bestaetigung.nein` absents de l'écran Plan d'aujourd'hui. | ancres du jour : `ma-plan-karte` (une Schicht), `ma-plan-detail` / `ma-plan-schicht` (après un toucher sur la carte), `ma-plan.wecker`, `ma-plan.push`. Le refus d'une Schicht se montre là où il vit aujourd'hui (dans le détail de la carte). |
| H5 | haute | `src/lib/tutorial/kapitel/mitarbeiter.js:64` (`sicht: "antr"`) et `src/lib/tutorial/welt.js` (`sichtAnker`) | « Anträge » ne démarre pas : `ma-tab-antr` n'existe plus (la barre : Heute, Plan, Stunden, Team, Tank, Material). L'hôte attend 15 s puis rouvre la liste, sans un mot. → le chapitre s'ouvre. | `sicht: "chat"` (Team) et première étape `tippen` sur `ma-team-b1.antraege` (« Anträge & Belege · Antrag stellen », dans la tête de Team) ; ou `sicht: "tank"` pour la partie Kraftstoff. |
| H6 | moyenne | `src/lib/tutorial/kapitel/mitarbeiter.js:79` ; `:99` | « Material » : `ma-material-scan` absent (l'écran Material du Mitarbeiter ne porte aujourd'hui aucune ancre visible). « Benachrichtigungen » : `push.aktivieren` absent (l'étape 1, `ma-profil.benachrichtigungen`, est de nouveau trouvée depuis le correctif 5 de cette branche). | poser une ancre sur le bouton de scan de l'écran Material d'aujourd'hui, ou ancrer l'étape sur ce qui y est ; `push.aktivieren` : l'étape devient `lesen` sur `ma-profil.benachrichtigungen` quand le bouton n'est pas rendu (push déjà actif ou non disponible). |
| H7 | haute | `src/lib/tutorial/kapitel/lnb.js:22`, `:51`, `:80` ; `material.js:49`, `:71` ; `kraftstoff.js:54`, `:81`, `:88` ; `fahrgemeinschaft.js:77` | la première étape touche un volet (`ln-volet-postfach`, `mat-volet-bestand`, `mat-volet-verbrauch`, `kraftstoff.reiter-belege`, `kraftstoff.reiter-rueck`, `fg.reiter-probleme`) qui est dans le DOM mais INVISIBLE : il appartient à un « Bereich » du module qui n'est pas celui ouvert par défaut (`ln.bereiche`, `material.bereiche`, `kraftstoff.bereiche`, `fg.bereiche`). Tout le chapitre tombe ensuite (7/7 pour les trois chapitres LN-Postfach). | une étape `tippen` de plus en tête, sur le Bereich qui porte le volet : `ln.bereich-eingang` / `-zuordnung` / `-vorbereitung` selon le chapitre ; `material.bereich-lager` (Bestand) et `material.bereich-analyse` (Verbrauch) ; `kraftstoff.bereich-belege` ; `fg.bereich-probleme`. À vérifier à l'écran avec l'outil. |
| H8 | moyenne | `src/lib/tutorial/kapitel/unterkunft.js:58-69` | « Entscheiden und begründen » : les six ancres `unterkunft-entscheidung.fall.*` sont dans le DOM (18 à 20 fois) mais invisibles : le cas est replié. | première étape `tippen` sur ce qui ouvre un cas (« Fakten und Entscheidung » de `unterkunft-entscheidung.fall`). |
| H9 | moyenne | voir le tableau 2 | étapes dont l'élément dépend d'une donnée que le monde d'exercice ne contient pas, ou d'un geste qu'aucune étape ne fait : `fg.vorschlag*`, `fg.entschieden`, `gf.berichte` / `bericht-leser-*`, `kompass-aufgabe-vertagen` / `-ablehnen`, `verwaltung.dokument*`, `machbarkeit.*`, `df.*`, `ln.lnw-vorbereitung` / `lnw*`, `fp.unnoetig`, `fp.anfragen`, `fp.protokoll*`, `ze-chip-abweichung`, `ze-abr-minuten`, `wirtschaft.*`, `kraftstoff.anfrage.unterkunft-pruefung`. | par étape : soit la donnée entre dans la démonstration (`src/lib/demoData.js`), soit l'étape précédente devient un `tippen` qui fait apparaître l'élément, soit l'étape s'ancre sur ce que l'écran montre toujours. |

## 2. Autres fautes hors périmètre

| # | gravité | fichier:ligne | obtenu → attendu | correction proposée |
|---|---|---|---|---|
| H10 | haute | `src/modules/ma-design/MaKopfTor.jsx:57` | Mitarbeiter, menu de l'avatar → « Diese Seite erklären » : la visite s'ouvre PAR-DESSUS le menu resté ouvert (les autres lignes appellent `zu()`, celle-ci rend l'amorce telle quelle) ; le menu cache l'écran expliqué et ses lignes entrent dans le relevé. → le menu se ferme. | `<div key={"t" + i} className="mx-row" data-anker="ma-kopf-tutorial-anstoss" onClick={zu}>` (le clic de l'amorce remonte jusqu'à la ligne). |
| H11 | basse | `src/modules/ma-design/MaKopfTor.jsx` (lignes du menu) et `src/styles/tutorialSeite.js:33` | le même menu montre DEUX lignes pour le même geste : « Tutorial » (`ma-tutorial`) et « Diese Seite erklären » (l'amorce) ; les deux appellent `onTutorial(tab)`. La règle qui retirait le 🎓 d'avant (`.mahead-r:has(.tut-anstoss) [data-anker="ma-tutorial"]{display:none}`) ne vaut que pour l'ancienne tête. → une seule ligne d'aide. | écarter `ma-tutorial` du menu quand l'amorce y est (filtre dans `KopfGesten`, comme `istDekoAvatar`). |
| H12 | moyenne | `src/lib/tutorial/seiten.js:65-70` | visite écrite « ma:plan » : 6 ancres sur 6 absentes de l'écran Plan d'aujourd'hui (`ma-woche`, `ma-woche-aktion`, `ma-plan-naechste`, `ma-plan-erinnerungen`, `ma-plan-karte-details`, `mitarbeiter-notfall`) ; la visite retombe sur le relevé généré. | réécrire sur `ma-plan-karte`, `ma-plan.wecker`, `ma-plan.push` (ancres du jour). |
| H13 | basse | `src/lib/tutorial/seiten.js:74`, `:90-91`, `:93`, `:106-109` | étapes écrites sautées (sans un mot, c'est le comportement voulu) parce que l'ancre n'est pas visible : `start.ma.naechste` (ma:heute) ; `ln.kopf`, `ln.kopf-anmahnen`, `ln.womit-anfangen` (ln, Administrator) ; `ze-filter`, `ze-gitter`, `ze-klaerung`, `ze-abschluss` (lohnmonat : dans le volet Zeiterfassung fermé). `lage.kompass` (`:52`) est dans le `<details>` fermé. | retirer ou remplacer les étapes qui ne se montrent jamais ; pour lohnmonat, garder `lm-volet-zeit` et dire dans sa phrase que le reste s'ouvre là. |
| H14 | décision | `src/styles.js:17295-17296` | à 360 px le bandeau du monde d'exercice affiche « 🎓 Übungsmodus: Bei… » : la promesse « nichts wird gespeichert », que le concept veut dite EN PERMANENCE (4.2), est coupée. La ligne unique est une décision écrite (commentaire au-dessus : « il tient sur une ligne »). | décision du propriétaire : deux lignes au téléphone, ou une phrase courte. |
| H15 | moyenne | `src/lib/tutorial/__tests__/tutorial-moteur-monde-chapitres.test.js` | le banc garde la présence de l'ancre dans la source, pas sur l'écran du chapitre : 127 étapes distinctes mortes, banc vert. | rejouer les chapitres dans la recette d'écran (outil de ce dossier), au moins avant chaque train. |

## 3. Le relevé complet (127 étapes distinctes, mesure du 11.11.2026, 1280 × 800)

| chapitre | profil / vue | fichier:ligne | étape → ancre | obtenu (attendu : l'élément montré à l'écran) |
|---|---|---|---|---|
| *-assistent | tous les profils du bureau / assistent | src/lib/tutorial/kapitel/gemeinsam.js:66 | étape 3 « ergebnis » (lesen) → `assistent.ergebnis` | absente du DOM |
| *-kompass | tous les profils du bureau / unbest | src/lib/tutorial/kapitel/gemeinsam.js:29 | étape 1 « kompass » (lesen) → `kompass` | absente du DOM |
| *-kompass | tous les profils du bureau / unbest | src/lib/tutorial/kapitel/gemeinsam.js:31 | étape 2 « anzahl » (lesen) → `kompass-anzahl` | absente du DOM |
| *-kompass | tous les profils du bureau / unbest | src/lib/tutorial/kapitel/gemeinsam.js:33 | étape 3 « aufgabe » (lesen) → `kompass-aufgabe` | absente du DOM |
| *-kompass | tous les profils du bureau / unbest | src/lib/tutorial/kapitel/gemeinsam.js:35 | étape 4 « verantwortlich » (lesen) → `kompass-aufgabe-verantwortlich` | absente du DOM |
| *-kompass | tous les profils du bureau / unbest | src/lib/tutorial/kapitel/gemeinsam.js:37 | étape 5 « frist » (lesen) → `kompass-aufgabe-frist` | absente du DOM |
| *-kompass | tous les profils du bureau / unbest | src/lib/tutorial/kapitel/gemeinsam.js:39 | étape 6 « abschluss » (lesen) → `kompass-aufgabe-abschluss` | absente du DOM |
| *-kompass | tous les profils du bureau / unbest | src/lib/tutorial/kapitel/gemeinsam.js:41 | étape 7 « oeffnen » (lesen) → `kompass-aufgabe-oeffnen` | absente du DOM |
| fg-abfahrten | fahrgemeinschaft / fahrgemeinschaft | src/lib/tutorial/kapitel/fahrgemeinschaft.js:31 | étape 4 « vorschlag » (lesen) → `fg.vorschlag` | absente du DOM |
| fg-abfahrten | fahrgemeinschaft / fahrgemeinschaft | src/lib/tutorial/kapitel/fahrgemeinschaft.js:33 | étape 5 « entschieden » (lesen) → `fg.entschieden` | absente du DOM |
| fg-auto-bestaetigen | fahrgemeinschaft / fahrgemeinschaft | src/lib/tutorial/kapitel/fahrgemeinschaft.js:51 | étape 2 « vorschlag » (lesen) → `fg.vorschlag` | absente du DOM |
| fg-auto-bestaetigen | fahrgemeinschaft / fahrgemeinschaft | src/lib/tutorial/kapitel/fahrgemeinschaft.js:53 | étape 3 « auswahl » (tippen) → `fg.vorschlag-bestaetigen` | absente du DOM |
| fg-auto-bestaetigen | fahrgemeinschaft / fahrgemeinschaft | src/lib/tutorial/kapitel/fahrgemeinschaft.js:56 | étape 4 « bestaetigen » (lesen) → `fg.bestaetigen` | absente du DOM |
| fg-auto-bestaetigen | fahrgemeinschaft / fahrgemeinschaft | src/lib/tutorial/kapitel/fahrgemeinschaft.js:58 | étape 5 « ablehnen » (lesen) → `fg.vorschlag-ablehnen` | absente du DOM |
| fg-nach-planaenderung | fahrgemeinschaft / fahrgemeinschaft | src/lib/tutorial/kapitel/fahrgemeinschaft.js:73 | étape 1 « entschieden » (lesen) → `fg.entschieden` | absente du DOM |
| fg-nach-planaenderung | fahrgemeinschaft / fahrgemeinschaft | src/lib/tutorial/kapitel/fahrgemeinschaft.js:75 | étape 2 « treffpunkt » (lesen) → `fg.treffpunkt-aendern` | absente du DOM |
| fg-nach-planaenderung | fahrgemeinschaft / fahrgemeinschaft | src/lib/tutorial/kapitel/fahrgemeinschaft.js:77 | étape 3 « probleme » (lesen) → `fg.reiter-probleme` | dans le DOM mais invisible (1×, replié ou taille nulle) |
| fp-fahrzeuge | fuhrpark / fzliste | src/lib/tutorial/kapitel/fuhrpark.js:30 | étape 4 « unnoetig » (lesen) → `fp.unnoetig` | absente du DOM |
| fp-protokolle | fuhrpark / fzprotokoll | src/lib/tutorial/kapitel/fuhrpark.js:45 | étape 1 « anfragen » (lesen) → `fp.anfragen` | absente du DOM |
| fp-protokolle | fuhrpark / fzprotokoll | src/lib/tutorial/kapitel/fuhrpark.js:49 | étape 3 « protokolle » (lesen) → `fp.protokolle` | absente du DOM |
| fp-protokolle | fuhrpark / fzprotokoll | src/lib/tutorial/kapitel/fuhrpark.js:51 | étape 4 « unterschrift » (lesen) → `fp.protokoll-unterschrift` | absente du DOM |
| gf-bericht-lesen | chefin / gfcockpit | src/lib/tutorial/kapitel/chefin.js:78 | étape 1 « berichte » (lesen) → `gf.berichte` | absente du DOM |
| gf-bericht-lesen | chefin / gfcockpit | src/lib/tutorial/kapitel/chefin.js:80 | étape 2 « lesen » (tippen) → `gf.bericht-lesen` | absente du DOM |
| gf-bericht-lesen | chefin / gfcockpit | src/lib/tutorial/kapitel/chefin.js:83 | étape 3 « kopf » (lesen) → `bericht-leser-kopf` | absente du DOM |
| gf-bericht-lesen | chefin / gfcockpit | src/lib/tutorial/kapitel/chefin.js:85 | étape 4 « fakten » (lesen) → `bericht-leser-fakten` | absente du DOM |
| gf-bericht-lesen | chefin / gfcockpit | src/lib/tutorial/kapitel/chefin.js:87 | étape 5 « aufgabe » (lesen) → `bericht-leser-aufgabe` | absente du DOM |
| gf-bericht-lesen | chefin / gfcockpit | src/lib/tutorial/kapitel/chefin.js:89 | étape 6 « gelesen » (lesen) → `bericht-leser-gelesen` | absente du DOM |
| gf-bericht-lesen | chefin / gfcockpit | src/lib/tutorial/kapitel/chefin.js:91 | étape 7 « schliessen » (lesen) → `bericht-leser-schliessen` | absente du DOM |
| gf-entscheiden | chefin / gfcockpit | src/lib/tutorial/kapitel/chefin.js:55 | étape 4 « vertagen » (lesen) → `kompass-aufgabe-vertagen` | absente du DOM |
| gf-entscheiden | chefin / gfcockpit | src/lib/tutorial/kapitel/chefin.js:57 | étape 5 « ablehnen » (lesen) → `kompass-aufgabe-ablehnen` | absente du DOM |
| gf-stand-des-hauses | chefin / gfcockpit | src/lib/tutorial/kapitel/chefin.js:34 | étape 5 « berichte » (lesen) → `gf.berichte` | absente du DOM |
| kf-anfrage-entscheiden | kraftstoff / fuel | src/lib/tutorial/kapitel/kraftstoff.js:32 | étape 5 « pruefung » (lesen) → `kraftstoff.anfrage.unterkunft-pruefung` | absente du DOM |
| kf-belege | kraftstoff / fuel | src/lib/tutorial/kapitel/kraftstoff.js:54 | étape 2 « reiter » (tippen) → `kraftstoff.reiter-belege` | dans le DOM mais invisible (1×, replié ou taille nulle) |
| kf-belege | kraftstoff / fuel | src/lib/tutorial/kapitel/kraftstoff.js:57 | étape 3 « phase » (lesen) → `kraftstoff.belege-phase` | absente du DOM |
| kf-belege | kraftstoff / fuel | src/lib/tutorial/kapitel/kraftstoff.js:59 | étape 4 « beleg » (lesen) → `kraftstoff.beleg` | absente du DOM |
| kf-belege | kraftstoff / fuel | src/lib/tutorial/kapitel/kraftstoff.js:61 | étape 5 « uebernehmen » (lesen) → `kraftstoff.beleg-uebernehmen` | absente du DOM |
| kf-belege | kraftstoff / fuel | src/lib/tutorial/kapitel/kraftstoff.js:63 | étape 6 « erinnern » (lesen) → `kraftstoff.beleg-erinnern` | absente du DOM |
| kf-salden | kraftstoff / fuel | src/lib/tutorial/kapitel/kraftstoff.js:81 | étape 2 « reiter » (tippen) → `kraftstoff.reiter-belege` | dans le DOM mais invisible (1×, replié ou taille nulle) |
| kf-salden | kraftstoff / fuel | src/lib/tutorial/kapitel/kraftstoff.js:84 | étape 3 « salden » (lesen) → `kraftstoff.salden` | absente du DOM |
| kf-salden | kraftstoff / fuel | src/lib/tutorial/kapitel/kraftstoff.js:86 | étape 4 « saldo » (lesen) → `kraftstoff.saldo` | absente du DOM |
| kf-salden | kraftstoff / fuel | src/lib/tutorial/kapitel/kraftstoff.js:88 | étape 5 « rueck » (lesen) → `kraftstoff.reiter-rueck` | dans le DOM mais invisible (1×, replié ou taille nulle) |
| lnb-postfach-lesen | lnb / ln | src/lib/tutorial/kapitel/lnb.js:22 | étape 1 « volet » (tippen) → `ln-volet-postfach` | dans le DOM mais invisible (1×, replié ou taille nulle) |
| lnb-postfach-lesen | lnb / ln | src/lib/tutorial/kapitel/lnb.js:25 | étape 2 « zahlen » (lesen) → `ln-postfach.zahlen` | absente du DOM |
| lnb-postfach-lesen | lnb / ln | src/lib/tutorial/kapitel/lnb.js:27 | étape 3 « sichten » (lesen) → `ln-postfach.sichten` | absente du DOM |
| lnb-postfach-lesen | lnb / ln | src/lib/tutorial/kapitel/lnb.js:29 | étape 4 « zutun » (tippen) → `ln-postfach.sicht-zutun` | absente du DOM |
| lnb-postfach-lesen | lnb / ln | src/lib/tutorial/kapitel/lnb.js:31 | étape 5 « zeile » (lesen) → `ln-postfach.zeile` | absente du DOM |
| lnb-postfach-lesen | lnb / ln | src/lib/tutorial/kapitel/lnb.js:33 | étape 6 « lage » (lesen) → `ln-postfach.lage` | absente du DOM |
| lnb-postfach-lesen | lnb / ln | src/lib/tutorial/kapitel/lnb.js:35 | étape 7 « filter » (lesen) → `ln-postfach.filter` | absente du DOM |
| lnb-scan-zuordnen | lnb / ln | src/lib/tutorial/kapitel/lnb.js:80 | étape 1 « volet » (tippen) → `ln-volet-postfach` | dans le DOM mais invisible (1×, replié ou taille nulle) |
| lnb-scan-zuordnen | lnb / ln | src/lib/tutorial/kapitel/lnb.js:83 | étape 2 « filter » (tippen) → `ln-postfach.filter-nicht-zugeordnet` | absente du DOM |
| lnb-scan-zuordnen | lnb / ln | src/lib/tutorial/kapitel/lnb.js:85 | étape 3 « zeile » (lesen) → `ln-postfach.zeile` | absente du DOM |
| lnb-scan-zuordnen | lnb / ln | src/lib/tutorial/kapitel/lnb.js:87 | étape 4 « zuordnen » (tippen) → `ln-postfach.zuordnen` | absente du DOM |
| lnb-scan-zuordnen | lnb / ln | src/lib/tutorial/kapitel/lnb.js:90 | étape 5 « baustelle » (lesen) → `ln-postfach.zu-baustelle` | absente du DOM |
| lnb-scan-zuordnen | lnb / ln | src/lib/tutorial/kapitel/lnb.js:92 | étape 6 « zeitraum » (lesen) → `ln-postfach.zu-von` | absente du DOM |
| lnb-scan-zuordnen | lnb / ln | src/lib/tutorial/kapitel/lnb.js:94 | étape 7 « speichern » (lesen) → `ln-postfach.zu-speichern` | absente du DOM |
| lnb-vorbereiten-freigeben | lnb / ln | src/lib/tutorial/kapitel/lnb.js:51 | étape 1 « volet » (tippen) → `ln-volet-postfach` | dans le DOM mais invisible (1×, replié ou taille nulle) |
| lnb-vorbereiten-freigeben | lnb / ln | src/lib/tutorial/kapitel/lnb.js:54 | étape 2 « zeile » (lesen) → `ln-postfach.zeile` | absente du DOM |
| lnb-vorbereiten-freigeben | lnb / ln | src/lib/tutorial/kapitel/lnb.js:56 | étape 3 « oeffnen » (lesen) → `ln-postfach.oeffnen` | absente du DOM |
| lnb-vorbereiten-freigeben | lnb / ln | src/lib/tutorial/kapitel/lnb.js:58 | étape 4 « freigeben » (lesen) → `ln-postfach.freigeben` | absente du DOM |
| lnb-vorbereiten-freigeben | lnb / ln | src/lib/tutorial/kapitel/lnb.js:60 | étape 5 « korrektur » (lesen) → `ln-postfach.korrektur` | absente du DOM |
| lnb-vorbereiten-freigeben | lnb / ln | src/lib/tutorial/kapitel/lnb.js:62 | étape 6 « annehmen » (lesen) → `ln-postfach.annehmen` | absente du DOM |
| lnb-vorbereiten-freigeben | lnb / ln | src/lib/tutorial/kapitel/lnb.js:64 | étape 7 « archivieren » (lesen) → `ln-postfach.archivieren` | absente du DOM |
| lohn-abweichung-klaeren | lohn / lohnmonat | src/lib/tutorial/kapitel/lohn.js:54 | étape 2 « abweichung » (lesen) → `ze-chip-abweichung` | absente du DOM |
| lohn-abweichung-klaeren | lohn / lohnmonat | src/lib/tutorial/kapitel/lohn.js:61 | étape 5 « minuten » (lesen) → `ze-abr-minuten` | absente du DOM |
| lohn-stunden-pruefen | lohn / lohnmonat | src/lib/tutorial/kapitel/lohn.js:33 | étape 6 « abweichung » (lesen) → `ze-chip-abweichung` | absente du DOM |
| ma-antraege | mitarbeiter / antr | — | (le chapitre ne démarre pas) | l'entrée `ma-tab-antr` n'existe pas à l'écran : 15 s d'attente, puis la liste des chapitres |
| ma-benachrichtigungen | mitarbeiter / profil | src/lib/tutorial/kapitel/mitarbeiter.js:99 | étape 2 « aktivieren » (lesen) → `push.aktivieren` | absente du DOM |
| ma-einweisung-nachweis | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:138 | étape 1 « einweisung » (lesen) → `sakra-mappe-einweisung-stand` | absente du DOM |
| ma-einweisung-nachweis | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:140 | étape 2 « nachweis » (lesen) → `sakra-mappe-nachweis-stand` | absente du DOM |
| ma-einweisung-nachweis | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:142 | étape 3 « oeffnen » (lesen) → `sakra-mappe-nachweis-oeffnen` | absente du DOM |
| ma-einweisung-nachweis | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:144 | étape 4 « kontakt » (lesen) → `sakra-mappe-kontakt` | absente du DOM |
| ma-einweisung-nachweis | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:146 | étape 5 « kunde » (lesen) → `sakra-mappe-kunde` | absente du DOM |
| ma-heute | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:18 | étape 1 « mappe » (lesen) → `sakra-mappe-kopf` | absente du DOM |
| ma-heute | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:19 | étape 2 « zeit » (lesen) → `sakra-mappe-zeit` | absente du DOM |
| ma-heute | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:20 | étape 3 « treffpunkt » (lesen) → `sakra-mappe-treffpunkt` | absente du DOM |
| ma-heute | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:21 | étape 4 « funktion » (lesen) → `sakra-mappe-funktion` | absente du DOM |
| ma-heute | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:22 | étape 5 « offen » (lesen) → `sakra-mappe-kopfpunkte` | absente du DOM |
| ma-heute | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:23 | étape 6 « dokumente » (lesen) → `sakra-mappe-dokumente` | absente du DOM |
| ma-heute | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:24 | étape 7 « chat » (tippen) → `sakra-mappe-chat-oeffnen` | absente du DOM |
| ma-material | mitarbeiter / material | src/lib/tutorial/kapitel/mitarbeiter.js:79 | étape 1 « scan » (lesen) → `ma-material-scan` | absente du DOM |
| ma-material-vor-der-schicht | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:115 | étape 1 « erwartet » (lesen) → `sakra-mappe-material-erwartet` | absente du DOM |
| ma-material-vor-der-schicht | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:117 | étape 2 « posten » (lesen) → `sakra-mappe-material-posten` | absente du DOM |
| ma-material-vor-der-schicht | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:119 | étape 3 « beimir » (lesen) → `sakra-mappe-material-beimir` | absente du DOM |
| ma-material-vor-der-schicht | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:121 | étape 4 « eigentum » (lesen) → `sakra-mappe-material-eigentum` | absente du DOM |
| ma-material-vor-der-schicht | mitarbeiter / heute | src/lib/tutorial/kapitel/mitarbeiter.js:123 | étape 5 « nicht » (lesen) → `sakra-mappe-material-nicht-erhalten` | absente du DOM |
| ma-plan | mitarbeiter / plan | src/lib/tutorial/kapitel/mitarbeiter.js:34 | étape 1 « naechste » (lesen) → `ma-plan-naechste` | absente du DOM |
| ma-plan | mitarbeiter / plan | src/lib/tutorial/kapitel/mitarbeiter.js:35 | étape 2 « stand » (lesen) → `bestaetigung.zeile` | absente du DOM |
| ma-plan | mitarbeiter / plan | src/lib/tutorial/kapitel/mitarbeiter.js:36 | étape 3 « nein » (lesen) → `bestaetigung.nein` | absente du DOM |
| mat-bestand-radar | material / material | src/lib/tutorial/kapitel/material.js:49 | étape 1 « volet » (tippen) → `mat-volet-bestand` | dans le DOM mais invisible (1×, replié ou taille nulle) |
| mat-bestand-radar | material / material | src/lib/tutorial/kapitel/material.js:52 | étape 2 « inventar » (lesen) → `mat.inventar` | absente du DOM |
| mat-bestand-radar | material / material | src/lib/tutorial/kapitel/material.js:54 | étape 3 « nachbestellen » (lesen) → `mat.nachbestellen` | absente du DOM |
| mat-bestand-radar | material / material | src/lib/tutorial/kapitel/material.js:56 | étape 4 « rueckgabe » (lesen) → `mat.rueckgabe-radar` | absente du DOM |
| mat-verbrauch | material / material | src/lib/tutorial/kapitel/material.js:71 | étape 1 « volet » (tippen) → `mat-volet-verbrauch` | dans le DOM mais invisible (1×, replié ou taille nulle) |
| mat-verbrauch | material / material | src/lib/tutorial/kapitel/material.js:74 | étape 2 « schicht » (lesen) → `mlv-schicht-wahl` | absente du DOM |
| mat-verbrauch | material / material | src/lib/tutorial/kapitel/material.js:76 | étape 3 « kopf » (lesen) → `mlv-kopf` | absente du DOM |
| mat-verbrauch | material / material | src/lib/tutorial/kapitel/material.js:78 | étape 4 « tabelle » (lesen) → `mlv-tbl` | absente du DOM |
| mat-verbrauch | material / material | src/lib/tutorial/kapitel/material.js:80 | étape 5 « verbrauch » (lesen) → `mlv-verbrauch-tbl` | absente du DOM |
| mat-verbrauch | material / material | src/lib/tutorial/kapitel/material.js:82 | étape 6 « neu » (lesen) → `mlv-neu` | absente du DOM |
| mat-verbrauch | material / material | src/lib/tutorial/kapitel/material.js:84 | étape 7 « storno » (lesen) → `mlv-storno-vorschau` | absente du DOM |
| pm-machbarkeit | projektmanager / projekte | src/lib/tutorial/kapitel/projektmanager.js:57 | étape 4 « tabelle » (lesen) → `machbarkeit.tabelle` | absente du DOM |
| pm-machbarkeit | projektmanager / projekte | src/lib/tutorial/kapitel/projektmanager.js:59 | étape 5 « optionen » (lesen) → `machbarkeit.optionen` | absente du DOM |
| pm-machbarkeit | projektmanager / projekte | src/lib/tutorial/kapitel/projektmanager.js:61 | étape 6 « wirtschaft » (lesen) → `machbarkeit.wirtschaft` | absente du DOM |
| pm-machbarkeit | projektmanager / projekte | src/lib/tutorial/kapitel/projektmanager.js:63 | étape 7 « variante » (lesen) → `machbarkeit.variante.speichern` | absente du DOM |
| st-beitraege | statistiker / defizit | src/lib/tutorial/kapitel/statistiker.js:62 | étape 3 « ungedeckt » (lesen) → `wirtschaft.beitraege.ungedeckt` | absente du DOM |
| st-reihen | statistiker / defizit | src/lib/tutorial/kapitel/statistiker.js:85 | étape 3 « kein » (lesen) → `wirtschaft.vergleich.kein` | absente du DOM |
| st-reihen | statistiker / defizit | src/lib/tutorial/kapitel/statistiker.js:92 | étape 6 « ohne-datum » (lesen) → `wirtschaft.reihen.ohne-datum` | absente du DOM |
| tl-abweichungen-lesen | teamleiter / durchfuehrung | src/lib/tutorial/kapitel/teamleiter.js:62 | étape 2 « abschluss » (lesen) → `df.abschluss` | absente du DOM |
| tl-abweichungen-lesen | teamleiter / durchfuehrung | src/lib/tutorial/kapitel/teamleiter.js:64 | étape 3 « anders » (lesen) → `df.abweichungen` | absente du DOM |
| tl-abweichungen-lesen | teamleiter / durchfuehrung | src/lib/tutorial/kapitel/teamleiter.js:66 | étape 4 « widersprueche » (lesen) → `df.widersprueche` | absente du DOM |
| tl-durchfuehrung-pruefen | teamleiter / durchfuehrung | src/lib/tutorial/kapitel/teamleiter.js:43 | étape 7 « zurueck » (lesen) → `df.zuruecknehmen` | absente du DOM |
| tl-lnw-vorbereiten | teamleiter / ln | src/lib/tutorial/kapitel/teamleiter.js:81 | étape 1 « vorbereitung » (lesen) → `ln.lnw-vorbereitung` | absente du DOM |
| tl-lnw-vorbereiten | teamleiter / ln | src/lib/tutorial/kapitel/teamleiter.js:83 | étape 2 « wahl » (lesen) → `lnw.wahl` | absente du DOM |
| tl-lnw-vorbereiten | teamleiter / ln | src/lib/tutorial/kapitel/teamleiter.js:85 | étape 3 « baustelle » (lesen) → `lnw.baustelle-waehlen` | absente du DOM |
| tl-lnw-vorbereiten | teamleiter / ln | src/lib/tutorial/kapitel/teamleiter.js:87 | étape 4 « vorlage » (lesen) → `lnwv.vorlage` | absente du DOM |
| tl-lnw-vorbereiten | teamleiter / ln | src/lib/tutorial/kapitel/teamleiter.js:89 | étape 5 « unterschreitung » (lesen) → `lnwv.unterschreitung` | absente du DOM |
| uk-entscheiden-und-begruenden | unterkunft / unterkunft | src/lib/tutorial/kapitel/unterkunft.js:58 | étape 1 « angebot » (lesen) → `unterkunft-entscheidung.fall.angebot.name` | dans le DOM mais invisible (18×, replié ou taille nulle) |
| uk-entscheiden-und-begruenden | unterkunft / unterkunft | src/lib/tutorial/kapitel/unterkunft.js:60 | étape 2 « ersparnis » (lesen) → `unterkunft-entscheidung.fall.ersparnis` | dans le DOM mais invisible (20×, replié ou taille nulle) |
| uk-entscheiden-und-begruenden | unterkunft / unterkunft | src/lib/tutorial/kapitel/unterkunft.js:62 | étape 3 « suche » (lesen) → `unterkunft-entscheidung.fall.suche.fiche` | dans le DOM mais invisible (20×, replié ou taille nulle) |
| uk-entscheiden-und-begruenden | unterkunft / unterkunft | src/lib/tutorial/kapitel/unterkunft.js:64 | étape 4 « wahl » (tippen) → `unterkunft-entscheidung.fall.wahl.unterkunft` | dans le DOM mais invisible (18×, replié ou taille nulle) |
| uk-entscheiden-und-begruenden | unterkunft / unterkunft | src/lib/tutorial/kapitel/unterkunft.js:67 | étape 5 « grund » (schreiben) → `unterkunft-entscheidung.fall.grund` | dans le DOM mais invisible (2×, replié ou taille nulle) |
| uk-entscheiden-und-begruenden | unterkunft / unterkunft | src/lib/tutorial/kapitel/unterkunft.js:69 | étape 6 « festhalten » (tippen) → `unterkunft-entscheidung.fall.festhalten` | dans le DOM mais invisible (18×, replié ou taille nulle) |
| vw-nachweis-erfassen | verwaltung / dokumente | src/lib/tutorial/kapitel/verwaltung.js:53 | étape 3 « neu » (tippen) → `verwaltung.dokument-neu` | absente du DOM |
| vw-nachweis-erfassen | verwaltung / dokumente | src/lib/tutorial/kapitel/verwaltung.js:56 | étape 4 « form » (lesen) → `verwaltung.dokument-form` | absente du DOM |
| vw-nachweis-erfassen | verwaltung / dokumente | src/lib/tutorial/kapitel/verwaltung.js:58 | étape 5 « speichern » (lesen) → `verwaltung.dokument-speichern` | absente du DOM |
| vw-nachweis-pruefen | verwaltung / dokumente | src/lib/tutorial/kapitel/verwaltung.js:73 | étape 1 « dokument » (lesen) → `verwaltung.dokument` | absente du DOM |
| vw-nachweis-pruefen | verwaltung / dokumente | src/lib/tutorial/kapitel/verwaltung.js:75 | étape 2 « geprueft » (lesen) → `verwaltung.dokument-geprueft` | absente du DOM |
| vw-nachweis-pruefen | verwaltung / dokumente | src/lib/tutorial/kapitel/verwaltung.js:77 | étape 3 « unklar » (lesen) → `verwaltung.dokument-unklar` | absente du DOM |

## 4. Au téléphone (360 × 740) : ce qui diffère du relevé ci-dessus

Même mesure, même jour : 57 chapitres sur 82 fautifs. Aucun chapitre n'échoue à cause de l'hôte (tous
démarrent, sauf « ma-antraege », H5). Les écarts avec le grand écran sont des écarts de mise en page :

| chapitre | grand écran | téléphone | lecture |
|---|---|---|---|
| lnb-postfach-lesen, lnb-vorbereiten-freigeben | 7/7 sans élément | tout est montré | à 360 px les volets du module LN sont tous visibles ; sur grand écran `ln-volet-postfach` est derrière un « Bereich » (H7) |
| lnb-scan-zuordnen | 7/7 sans élément | étapes 3 à 7 sans élément (`ln-postfach.zeile`, `.zuordnen`, `.zu-baustelle`, `.zu-von`, `.zu-speichern`) | pas de ligne « nicht zugeordnet » dans la démonstration (H9) |
| kf-belege, kf-salden | étapes 2 à la fin sans élément | tout est montré | `kraftstoff.reiter-belege` visible à 360 px, caché derrière un « Bereich » sur grand écran (H7) |
| el-planungsassistent | tout est montré | étapes 2 à 4 sans élément (`planung.woche-vorschlagen`, `planung.vorschlag`) | `src/lib/tutorial/kapitel/einsatzleiter.js` : au téléphone le panneau du Planungsassistent ne montre pas ces éléments |
| uk-wer-braucht-ein-bett | tout est montré | étape 7 sans élément (`unterkunft-entscheidung.fall.naechte`) | `src/lib/tutorial/kapitel/unterkunft.js` : élément absent de la carte du cas à 360 px |
| fg-nach-planaenderung | 3/3 sans élément | étape 3 montrée (`fg.reiter-probleme`) | même cause que H7 |
