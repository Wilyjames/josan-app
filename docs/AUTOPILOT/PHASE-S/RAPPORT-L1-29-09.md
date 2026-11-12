# Rapport L1 — worktree-wf_ed2436b2-185-10 — commit eed212d93a47587c4405b34bbc1a4f44f7abef48

Extrait du journal du workflow wf_ed2436b2-185 (29.09.2026) : le rapport structuré rendu par l agent, tel quel. Il NOMME les structures JSX de src/legacy/App.jsx à changer, les ancres et les recettes de chaque écran : c est la feuille de route de l intégrateur.

## Fichiers
- src/lib/lnwMaterial.js (NEUF — le moteur pur du matériel)
- src/lib/lnw.js (réécrit : un Nachweis par Baustelle)
- src/lib/lnwVordruck.js (les trois gabarits corrigés)
- src/lib/nachweis.js (S1 : ses vorschau* délèguent au moteur)
- src/lib/kunden.js (FSG = 3e type à gabarit)
- src/lib/dokument/pdf.js (la 3e case : blanche par règle)
- src/modules/ln/components/LnwVorbereitung.jsx
- src/modules/einsatzsteuerung/components/NachweisPanel.jsx
- src/modules/einsatzsteuerung/nachweisAnker.js
- src/i18n.auto.js (12 libellés neufs × 5 langues)
- src/lib/__tests__/l1-der-materialmotor-folgt-den-handbuechern.test.js (NEUF)
- src/modules/ln/__tests__/l1-ein-nachweis-je-baustelle-im-pdf.test.js (NEUF)
- src/lib/__tests__/u5-die-periodisierung-und-die-matrix.test.js
- src/modules/ln/__tests__/u5-fwd-und-infrago-werden-zurueckgelesen.test.js
- src/modules/ln/__tests__/u5-die-zwei-schirme-charte-und-sprachen.test.js
- src/__tests__/s1.nachweis-modell.test.js
- src/__tests__/s1.nachweis-schirm.test.js

## Bancs
TOUS VERTS, lint à zéro sur les 17 fichiers.

BANCS NEUFS (deux étages) :
- UNIT `src/lib/__tests__/l1-der-materialmotor-folgt-den-handbuechern.test.js` — 36 cas. Chaque exemple IMPRIMÉ dans les trois manuels, recopié à la lettre : séjour 15→20 (Aufbau/Vorhaltung/Abbau), mode quotidien (« Aufbau und Abbau » chaque jour), jour unique en séjour = « Aufbau und Abbau », 6 commandés/8 déclarés → « 8 x Sh2 (6 bestellt, 2 zusätzlich) », 4 commandés/3 utilisés → « 4 x Sh2 », les deux écritures de la remarque, GSM-R muet là où il a une colonne, pause 30/60, catalogue cohérent avec les colonnes.
- KETTE `src/modules/ln/__tests__/l1-ein-nachweis-je-baustelle-im-pdf.test.js` — 11 cas, 3 PDF relus par pdfjs-dist. En-tête répété sur les deux feuilles, remarque exacte aux trois jours, colonnes du bureau sans une valeur, « GSM-R » présent et « GS/SR » absent, aucun « Bündelmaßnahme », aucun numéro de carnet, aucune signature, aucun « OK », `messeDokumentPdf.ueberlaeufe === []`.

REJOUÉS APRÈS CORRECTION (23 cas rouges au départ, tous dus à des bancs figés sur les manuels d'avant) :
- `u5-die-periodisierung-und-die-matrix` 39 · `s1.nachweis-modell` 71 · `s1.nachweis-schirm` 45 · `u5-fwd-und-infrago-werden-zurueckgelesen` 13 · `u5-die-zwei-schirme-charte-und-sprachen` 25 · `i18n.logik` 7 · `p0.design-premium` 63 · `b2-die-zwei-schirme-des-zusatzes` · `b4-der-schirm-ruft-die-drei-tueren` · `c5-die-kette-der-integration` · `u3-die-checkliste` · `u4-die-kette-der-baustellenkontrolle` · `u5-der-kunde-wird-geregelt`.
Deux lots : 326 cas verts (9 fichiers) puis 151 cas verts (6 fichiers).

GATE SWEEP : `node scripts/v10/gardes/gate-sweep.mjs --rot` rend VIDE ; le balayage complet donne 499 portes, 3018 verts, 0 ROUGE. Je n'écris aucune porte de repository (mon travail est pur lib + bancs), et je n'en casse aucune.

MÉMOIRE : mesurée avant chaque lot ; une attente de ~8 min à 128 Mo avant le lot des PDF, repris à 1055 Mo.

## API, structures JSX à changer, ancres et recettes
PORTES NOMMÉES — `src/lib/lnwMaterial.js` (PUR, aucun import, source unique de la règle du matériel) :
- `materialStatusAmTag({von,bis,modus}, tag)` → "Aufbau" | "Vorhaltung" | "Abbau" | "Aufbau und Abbau" | null
- `mengeAmTag(bestellt, gemeldet)` → `{menge, bestellt, gemeldet, zusatz}` | null
- `bemerkungLnw({vorlage, material, tag, gemeldet, freitext})` → la remarque telle qu'elle s'imprime
- `bemerkungBefund(idem)` → `{text, posten, statusse, ausgelassen, offen}` (pour un écran : ce qui manque et ce qui est tu volontairement)
- `spaltenFuer(vorlage)` → colonnes du gabarit ; `spaltenAmTag({vorlage,material,tag,gemeldet})` → `{spalten:[{id,kopf,einheit,quelle,wert,artikel}], nurBemerkung:[{artikel,grund,spalte,text}]}` avec `grund` ∈ ohne_spalte | spalte_belegt | unbekannter_artikel
- `pauseMinuten(von,bis)` → 30 | 60 | null · `postenText`, `faMengen`, `bestellungLesen`, `zahlSchreiben`, `artikelVon`, `spaltenGabarit`
- Constantes : `VORLAGE/VORLAGEN`, `AUFTRAGNEHMER`, `AUFTRAGGEBER_INFRAGO`, `MATERIAL_MODUS/STATUS`, `SPALTEN`, `ARTIKEL_KATALOG`, `NUR_SPALTE`, `ZEILEN_PRO_BLATT = 10`

`src/lib/lnw.js` : `lnwVorbereiten({kunde, einsaetze, ist, personalnummern, material, gemeldetProTag, bemerkungProTag, sakraProTag, akte, baustelleKey, kopf, von, bis})` → `{vorbereitungen:[UNE seule], perioden, periodizitaet:{wert,herkunft,wirkt:false,hinweis}, refus}`. Aussi `lnwPerioden`, `lnwZeilen` (rend `{zeilen, offen, blockiert, sakren}`), `lnwZeile`, `sakraDesTages`, `lnwEntwurf`, `lnwEmpfaenger`, `lnwDarfZumKunden`, `infragoTagSchreibweise`, `PERIODIZITAET_OHNE_WIRKUNG`.

`src/lib/kunden.js` : `LNW_FSG`, `VORDRUCK_VON`, `vordruckVon(typ)`. `LNW_TYPEN` passe de 4 à 5 valeurs ; `ROLLEN_MAPPING[FSG]` et `ROLLEN_VERBOTEN["FSG|300"]` sont ceux du FWD.

STRUCTURES JSX À CHANGER (aucune dans App.jsx) — j'ai touché deux composants, pas la porte :
1. `NachweisPanel.jsx` (S1) : le champ « Bündelmaßnahme zu » est RETIRÉ (clause 239). L'ancre `nw-kopf-buendel` disparaît de `nachweisAnker.js`. `buendelSetzen` et la relecture de `kopf.buendel` restent (données déjà saisies).
2. `LnwVorbereitung.jsx` : le paragraphe `lnwv-periodizitaet` change de texte.
À L'INTÉGRATEUR : si App.jsx ou un autre écran affiche `LNW_TYP_LABEL`, il doit désormais proposer CINQ entrées (FSG en plus) ; si un écran lisait `zeile.bemerkungen` de la matrice pour montrer « geplant », il doit lire `zeile.marke` (le champ `bemerkungen` porte maintenant la remarque du formulaire) ; si un écran lisait `zeile.name` en capitales, il doit lire `zeile.nameGross`.

ANCRES ET RECETTES (F7) :
A) Écran « LNW-Vorbereitung » (`lnwv`, `data-testid`) — ancre NEUVE `lnwv-periodizitaet-ohne-wirkung` dans `lnwv-periodizitaet`. Recette : ouvrir la préparation d'un chantier de trois semaines chez un Kunde dont les Stammdaten portent « Monatlich ». SE LIT : une seule carte `lnwv-periode-<von>`, son titre = « 01.09.2026 – 30.09.2026 », et au-dessus « Ein Nachweis je Baustelle, für den gesamten Leistungszeitraum · Hinterlegte Periodizität: Monatlich — teilt den Nachweis nicht mehr auf » en ambre, le motif complet au survol. Ancres inchangées : `lnw-vorbereitung`, `lnwv-refus`, `lnwv-empfaenger`, `lnwv-periode-*`, `lnwv-anlegen-*`, `lnwv-oeffnen-*`, `lnwv-senden-*`, `lnwv-pflicht`, `lnwv-geplant`.
B) Panneau « Nachweis dieser Schicht » (`nw`, `data-anker`) — RETIRÉE : `nw-kopf-buendel`. CHANGÉE : la colonne d'aperçu `nw-vorschau-sp-gsr` devient `nw-vorschau-sp-gsmr`, et `nw-vorschau-sp-wgh` / `nw-vorschau-sp-eb` n'existent plus. Recette : un Kasten InfraGO, commande Sh2 ×2, EG ×2, FA 1 ×350 m, GSM-R ×1 du 15 au 20 en séjour, Sakra du jour posée. SE LIT dans `nw-vorschau-tbl` : en-têtes « GSM-R | EG | Sh2 », `nw-vorschau-sp-gsmr` = 1, `nw-vorschau-sp-eg` = 2, `nw-vorschau-sp-sh2` = 2, et `nw-vorschau-bemerkung` = « 2 x Sh2, 2 x EG, 1 x FA 350 m, Vorhaltung » (sans GSM-R). Aucune section ne montre « Bündelmaßnahme ».

## Ouvert
CE QUE MON MOTEUR EXPOSE À LA CHECKLISTE (235) ET À LA KONTROLLE (236) — les deux sont UNE par Baustelle, comme le Nachweis :
- `lnwPerioden({von,bis})` rend LE Leistungszeitraum d'une Baustelle : `{von, bis, tage, monate, label, art:"leistungszeitraum"}`. C'est exactement la date que la clause 236 demande à la Kontrolle (« du … au … », Einsatzzeitraum) : qu'elles l'appellent plutôt que de recalculer un min/max, sinon les deux documents dateront différemment le même chantier.
- `lnwVorbereiten(...).vorbereitungen[0].sakren` rend `{ "AAAA-MM-JJ": nom|null }` — la Sakra de chaque jour, déjà tranchée (nom posé par le jour, sinon première fonction 150/300, sinon `null`). La Checkliste B.4 et la Sakra-Mappe peuvent la lire sans refaire le choix. `sakraDesTages(einsaetzeDesTages, benannt)` est la porte pure si elles n'ont qu'un jour.
- `spaltenAmTag({vorlage, material, tag, gemeldet})` et `bemerkungBefund(...)` donnent, pour un jour, le matériel PRÉSENT avec sa quantité retenue et son statut — c'est ce que la Kontrolle doit préremplir en « mesures et installations planifiées ». `nurBemerkung[].grund` nomme pourquoi un article n'a pas de colonne.
- `lnwEntwurf(...).ueberlauf` liste les jours qui ne tiennent pas sur une feuille ; `blockiert` et `entwurf.zuErgaenzen` portent les manques avec leur `pflicht`.

DÉCISIONS QUE J'AI PRISES ET QUI MÉRITENT L'ŒIL DE LE PROPRIÉTAIRE :
1. GSM-R SEUL UN JOUR → remarque VIDE. La clause 238 ④ interdit le GSM-R dans la remarque. S'il est le seul matériel du jour, j'écris une remarque vide plutôt qu'un « Vorhaltung » orphelin, et je le nomme dans `ausgelassen`. Si le propriétaire veut le statut seul, c'est une ligne à changer.
2. GSM-R REPARAÎT DANS LA REMARQUE DU FWD/FSG, parce que ce gabarit n'a pas sa colonne : l'y taire aussi ferait disparaître du document un matériel réellement commandé. La clause 238 parle du LN InfraGO ; j'ai lu son ④ comme « inutile de le répéter là où sa colonne le porte déjà ».
3. UN JOUR DE PLUS DE DIX LIGNES. « Jamais coupé » est physiquement impossible au-delà de dix rangs (vingt salariés = 21 rangs avec la ligne vide). Le jour commence sur une feuille neuve, déborde sur la suivante, et un `hinweis` IMPRIMÉ le dit. Il n'y a pas de silence, mais il n'y a pas non plus de solution : si le propriétaire veut un autre arbitrage (deux colonnes, feuille A3), c'est une décision de conception.
4. LA FA PORTE DEUX QUANTITÉS. J'ai ajouté `meter` à côté de `menge` sur la ligne de commande (modèle S1). Une commande ancienne saisie « menge: 350, einheit: m » se lit toujours comme 350 MÈTRES, jamais comme 350 barrières. Sans mètres saisis, l'engin écrit ce qu'il sait et RÉCLAME les mètres ; il n'invente pas « 1 x FA ».
5. LA SAKRA MANQUANTE ne bloque la feuille que s'il y a du matériel à poser. Sans matériel, aucune colonne ne reste vide à tort, et exiger une Sakra serait un faux manque qui retient une feuille pour rien.

RESTE OUVERT CHEZ LE PROPRIÉTAIRE (inchangé, la clause 230 le dit déjà) : la forme de l'« interne Nr. / Objektnr. » du gabarit FWD. Le champ existe, son explication dit qu'il attend le propriétaire, et il ne s'invente pas. En revanche la question « que recouvre GS/SR » est CLOSE par la clause 233 : l'article `gsr` et son `offen` ont disparu du catalogue.

CE QUE JE N'AI PAS TOUCHÉ : le chemin de la cloche « abgerechnet als » (clause 241, phase W en parallèle) — je ne l'ai pas croisé, `lnwEmpfaenger` ne concerne que le destinataire du brouillon à signer, pas la notification d'une Schicht. `src/legacy/App.jsx` intact. Aucune migration SQL. Aucun push.

CE QUE LA PHASE SUIVANTE DEVRA FAIRE : câbler `gemeldetProTag`, `bemerkungProTag` et `sakraProTag` de `lnwVorbereiten` sur le modèle S1 (`day.z.lnw.gemeldet`, `.bemerkung`, `.sakra`) et `material` sur `block.nachweis.material` — aujourd'hui l'appelant (App.jsx / LnwTab) ne les passe pas encore, et le moteur rend alors des colonnes vides plutôt que fausses.

## Résumé
Le moteur du Leistungsnachweis suit maintenant les trois manuels Cockpit CORRIGÉS (commit 3fd8085b), et plus leur version d'avant.

`src/lib/lnwMaterial.js` naît : pur, sans aucun import, il tient SEUL la règle du matériel — statut du jour, quantité commandée contre déclarée, remarque de la ligne de la Sakra, colonnes par gabarit, pause 30/60. `src/lib/nachweis.js` (S1) cesse de porter sa propre copie : ses `vorschau*` délèguent, comme son en-tête l'annonçait. Une seule règle, lue des deux côtés : l'aperçu du Schicht-Detail montre exactement ce que la feuille imprimera.

`lnw.js` est réécrit là où il contredisait les manuels : UN Nachweis par Baustelle pour tout son Leistungszeitraum (clause 237 — fini « une feuille par jour » côté FWD, fini la semaine ISO, fini la périodicité du Kunde), dix lignes par feuille des trois côtés, la Sakra d'abord dans chaque jour, une ligne VIDE après chaque jour, un jour jamais coupé tant qu'il tient, l'en-tête répété, la pause du document et non celle de la paie, FSG comme troisième gabarit (« FSG GmbH »), et les deux cases que le propriétaire a fait retirer — le `Nr.` du FWD (240) et « Bündelmaßnahme zu » (239) — qui ne s'écrivent plus et ne se réclament plus.

Les deux exemples IMPRIMÉS dans les manuels se reproduisent ligne pour ligne depuis le moteur, et les PDF le confirment après relecture par pdfjs-dist.

QUATRE DÉFAUTS TROUVÉS EN CHEMIN, TOUS CORRIGÉS :
① une commande de FA saisie en mètres s'écrivait « 350 x FA » — trois cent cinquante barrières au lieu de trois cent cinquante mètres, sur un document facturé ;
② le moteur PDF ne connaissait que deux états de cellule, une valeur ou un inconnu ambre. Les colonnes du bureau de l'InfraGO, les colonnes matériel des salariés qui ne sont pas la Sakra et la ligne vide de chaque jour sortaient donc couvertes de « zu ergänzen » — un faux manque, qui bloque un envoi pour rien. Une troisième case NOMMÉE dit « la maison n'a rien à écrire ici, par règle » ; rien n'est blanchi qui ne soit nommé ;
③ le GSM-R se taisait sur TOUS les gabarits, y compris le FWD où il n'a pas de colonne — un matériel réellement commandé disparaissait du document ;
④ la Sakra manquante bloquait toute feuille, même sans un gramme de matériel à poser.

Et un cinquième, à l'écran : la préparation annonçait encore « Periodizität : mensuelle · aus dem Vertrag » alors que ce réglage ne découpe plus rien. Il est maintenant montré comme sans effet, avec son motif — un réglage qu'on ignore en silence est pire qu'un réglage qu'on refuse.

Deux bancs neufs à deux étages (47 cas, dont 3 PDF relus), cinq bancs existants remis d'aplomb sur les clauses du 29.09, 477 cas verts au total sur les seize fichiers de bancs concernés, lint à zéro, Gate Sweep sans un rouge. Rien n'est poussé.
