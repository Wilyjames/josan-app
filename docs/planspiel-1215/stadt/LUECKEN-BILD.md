# LUECKEN-BILD — ce que l'app montre, et ce que le dessin ne montre pas

Ce document compare deux choses.

- **L'app** : ce qu'une personne voit sur les vrais écrans du Zwilling.
- **La maquette** : ce qu'on voit **sur le dessin** de la ville 2D (`stadt/schicht-essenz.js`).

Rien n'a été modifié ailleurs. Ce document est une lecture.

## Comment lire

Abréviations des chemins :

- `ZR/` = `src/modules/zwillingRegler/`
- `TB/` = `src/modules/tagesbericht/`
- `ES` = `docs/planspiel-1215/stadt/schicht-essenz.js`
- `STELL` = le catalogue des réglages de la maquette (`stadt/schicht-stell.js`, 1270 entrées, fait à partir de `stadt/einstellungen-1/2/3.json`). On l'ouvre par l'angle « Einstellen ».
- `E-xxxx` = un élément de `inventar/inventar.json`.

Les trois notes de la colonne « Dans la maquette » :

- **A dessiné** : on le voit sur l'image, sans ouvrir une liste (nœud, ligne, jauge, pastille).
- **B liste** : il existe, mais seulement dans une liste du panneau de côté (« Einstellen », « Alles ») ou dans le schéma d'un élément.
- **C absent** : il n'est nulle part dans le dessin 2D.
- **A (de passage)** : il apparaît sur l'image seulement pendant une lecture ou pendant qu'un réglage est ouvert. Il disparaît ensuite.

## Ce que le dessin montre aujourd'hui (tout, en une fois)

Dessiné en permanence (`ES:131-212`) :

| Sur l'image | Ligne |
|---|---|
| Les 7 haltes de la Kette, avec le nom et les Std. mesurées | `ES:183-186` |
| La halte qui pulse en rouge, avec « hier hakt es » | `ES:184-186` |
| Couleurs : vert = mesuré, jaune = perte, gris = non mesuré | `ES:183` |
| La halte 6 en gris : « Lohn außen » | `ES:185` |
| 12 Abteilungen (bâtiments). La hauteur suit la charge du catalogue | `ES:187-189` |
| Le bâtiment Lohn : gris, « ohne Link » | `ES:119-120`, `ES:188` |
| « Der Zwilling » (deux tours) et « Baustelle B (erfunden) » | `ES:159-179`, `ES:190-191` |
| La pastille « … Std. zu prüfen » avant la halte qui bloque | `ES:193-194` |
| Les lumières dorées (les heures) qui roulent | `ES:198-207` |
| Angle « Regelkreis » : 9 nœuds (Ziel, Vergleich, Hebel, Kette der Stunde, Messung, Störung, Vorsteuerung, Lernen, Alarm an die Geschäftsführung) | `ES:218-237` |
| Angle « Alles » : 8 domaines autour de la tour, avec le nombre d'éléments et de liens | `ES:667-691`, `ES:704-710` |

Dessiné seulement de passage :

| Sur l'image | Quand | Ligne |
|---|---|---|
| Train + étiquette « Frist · n Werktage » | lecture d'un Ablauf | `ES:283-294`, `ES:318-330` |
| Éclair, signal, carte, main dorée, trait d'alarme | lecture d'une Störung, d'un Signal, d'une Kette | `ES:252-296` |
| Pastilles d'état : « jetzt », « erledigt », « wartet auf dein Ja », « ausgeführt » | pendant une lecture | `ES:305-306`, `ES:421-428` |
| Une pastille de valeur sous le lieu d'UN réglage | quand ce réglage est ouvert dans « Einstellen » | `ES:541-548` |

Tout le reste est dans des listes : le panneau « Einstellen » (`ES:556-593`), le panneau « Alles » (`ES:640-654`), le schéma d'un élément (`ES:729-757`).

**Point important.** La roue de la Selbstständigkeit 1–5 a existé dans la 3D (`stadt/schicht-kern.js:805-828`, « Rad der Selbstständigkeit 1–5 », avec les éléments `auto.1` … `auto.5` et `auto.verlauf`). La 3D a été écartée. Dans le dessin 2D, cette roue n'a pas été redessinée. C'est pour cela que les 5 niveaux ne se voient plus.

---

## 1. Zwilling-Steuerung — le cadre de la page

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Titre « Regler & Simulation » (dans le menu : « Zwilling-Steuerung ») | `ZR/etape7/ReglerSeite.jsx:29`, `:184` | B liste (élément `zw.regler`, « Regler · 10 Reiter ») | `inventar.json` E-0592 ; `stadt/schicht-kern.js:274` | Une couronne sur la tour du Zwilling, avec le nom. |
| Phrase « Ein Ziel, alle Stellschrauben — vorher auf den letzten vier Wochen durchgespielt. » | `ZR/etape7/ReglerSeite.jsx:30` | C absent | E-0592 | Une ligne de texte sous la couronne. |
| Les 10 onglets : « Ziele », « Glieder », « Fristen », « Szenarien », « Vergleich », « Selbstständigkeit », « Übersicht », « Verlauf » (ou « Dossier »), « Einstellen », « Schwellen » | `ZR/etape7/ReglerSeite.jsx:177`, `:189-190` | B liste (`STELL` : `regler.reiter.*` ; éléments `regler.<onglet>`) | E-0593 … E-0602 ; `STELL` groupe « Regler-Reiter » (15) ; `stadt/schicht-kern.js:277` | La tour a 10 fenêtres allumées, une par onglet. Un clic sur une fenêtre met la ville dans cet angle. |
| Carte d'entrée « Regler öffnen » dans Mein Zwilling | `ZR/etape7/ReglerSeite.jsx:143-153` | B liste (`regler.oeffnen`) | E-0603 | Une porte au pied de la tour. |
| Refus en clair, par exemple « Der Regler ist gerade ausgeschaltet. », « Noch zu wenig gemessener Verlauf für diese Stufe. » | `ZR/etape7/stand.js:14-22` | A (de passage) : « Der Motor lehnt ab: … » dans le panneau | E-0607 ; `STELL` champ `abl` | Un panneau rouge qui sort du bâtiment touché. |

## 2. Onglet « Ziele »

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Carte « Gesamtziel » : « Jede beauftragte Stunde bis zur Bilanz bringen. » avec Ist, Soll, « Engpass ist … » | `ZR/reglerPremium/ZielePremium.jsx:93-102` | B liste (`soll.gesamt`) ; le nœud « Ziel » du Regelkreis ne porte pas de valeur | `STELL` `soll.gesamt` ; E-0001 ; `A.kette()` | Un grand cadran doré en haut de la tour : aiguille = Ist, cran = Soll. |
| Bande « Kette der Stunde · Ist gegen Soll, Glied für Glied » (légende Ist / Verlust / Soll) | `ZR/reglerPremium/ZielePremium.jsx:114-120` ; `ZR/reglerPremium/KettenZielBand.jsx:72-107` | A dessiné en partie : l'Ist en Std. par halte. Le Soll et la perte par halte ne sont pas dessinés | `A.glied(n)` (stunden, verlust, gemessen) ; `STELL` `soll.glied.1…7` | Une jauge à côté de chaque halte : barre = Ist, cran = Soll, partie rouge = Verlust. |
| Liste « Abläufe · Schritte in ihrer Frist — die größte Lücke zuerst », une tuile par Ablauf avec barre, « Ist n % · Soll n % » | `ZR/reglerPremium/ZielePremium.jsx:124-129` ; `ZR/etape7/ReglerSeite.jsx:221-235` | B liste (angle « Abläufe » : nom et nombre de Schritte ; pas d'Ist, pas de Soll) | `A.ablaeufe()` ; `STELL` groupe « Ziele (Ablauf-Ziele) » (7) | Sur le ring, un petit drapeau par Ablauf : vert = im Soll, orange = unter Soll. Pointillé si pas de mesure. |
| « Abläufe ohne Schritte » (replié) | `ZR/reglerPremium/ZielePremium.jsx:133` | C absent | E-0593 | Un dépôt gris au bord du ring, avec le nombre. |
| Détail d'un Ziel : 4 tuiles « Ist », « Soll » (avec l'origine), « Erreichbar », « Stellschrauben » | `ZR/etape7/ReglerSeite.jsx:277-282` ; `ZR/reglerPremium/ZielDetailPremium.jsx:82-91` | B liste (`ziel.soll`, `ziel.waehlen`) | `STELL` `ziel.*` ; E-0593 | Jauge à trois crans sur le train : Ist, Soll, Erreichbar (transparent si « zu wenig Verlauf »). |
| « 12 Wochen · Fristgerecht je Woche » (12 colonnes, « im Soll » / « unter Soll ») | `ZR/reglerPremium/ZielDetailPremium.jsx:94-95` ; `ZR/etape7/ReglerSeite.jsx:283-288` | C absent | Aucune donnée par semaine dans la maquette | 12 petites lampes sous le train. Grises tant que la donnée manque. |
| « Stellschrauben » : chaque Schritt avec sa Frist et ses variantes, « n zu spät · n % » | `ZR/etape7/ReglerSeite.jsx:297-311` ; `ZR/reglerPremium/ZielDetailPremium.jsx:109-126` | A (de passage) : étiquette « Frist · n Werktage » pendant la lecture. Les variantes : B liste | `A.ablaeufe()[i].schritte[j].frist` ; `STELL` `netz.schritt.<ablauf>.<nr>.frist` (259) ; `ziel.variante` | Une horloge à 3 crans à chaque arrêt du train. |
| « Durchspielen » : « Heute » / « Mit der Auswahl », puis « Als Übung speichern », « Übernehmen » | `ZR/etape7/ReglerSeite.jsx:313-327` | B liste : bouton « Durchspielen im Bild » du panneau | `STELL` `ziel.durchspielen`, `ziel.uebung`, `ziel.uebernehmen` ; E-0078 | Des trains fantômes (transparents) refont le trajet. Le compteur « heute / simuliert » s'affiche au-dessus. |
| « Was hilft? » | `ZR/reglerPremium/ZielePremium.jsx:43` ; `ZR/reglerPremium/KettenZielBand.jsx:38` | C absent | `A.stadt().profile[p].ziele[].hebel` | Une flèche de la halte vers le levier qui aide. |

## 3. Onglet « Glieder »

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Phrase de tête « „X“ bremst die Kette am stärksten. » ou « Alle gemessenen Glieder halten ihr Soll. » | `ZR/reglerPremium/GliederPremium.jsx:141-147` | A dessiné : la halte qui pulse, « hier hakt es » | `A.kette().engpass` | Déjà là. Ajouter la phrase exacte en bannière. |
| Carte « Gesamtziel » avec « Ist », « Soll », « Erreichbar » et le champ pour le Gesamt-Soll ; « Nur die Leitung setzt das Gesamt-Soll. » | `ZR/reglerPremium/GliederPremium.jsx:106-120` | B liste (`soll.gesamt`, `soll.gesamt.setzen`) | `STELL` groupe « Soll » (4) ; E-0001 | Le cadran doré de la tour, avec un cadenas ouvert seulement pour la Leitung. |
| Chaque Glied : « Ist », « Soll », « Erreichbar », état « im Soll » / « knapp unter Soll » / « unter Soll » | `ZR/reglerPremium/GliederPremium.jsx:30`, `:45-54` | A dessiné en partie (Ist, couleur). Soll et Erreichbar : B liste | `A.glied(n)` ; `STELL` `soll.glied.n` ; E-0002… | Jauge à crans à chaque halte (Ist, Soll, Erreichbar). |
| L'origine du Soll : « von der Leitung », « aus dem Vertrag », « aus Fristen », « aus dem Gesamt-Soll », « bester gehaltener Wert », « Startwert » | `ZR/reglerPremium/GliederPremium.jsx:27` | B liste (`soll.rang`, cadenas) | `A.stadt().konzept.sollRang` ; `STELL` groupe « Soll-Rang » (3) | Une petite plaque sur le cran du Soll, avec le rang 1 à 6. |
| « Soll seit 8 Wochen nie erreicht » | `ZR/reglerPremium/GliederPremium.jsx:57` | C absent | Pas de donnée par semaine dans la maquette | Le cran du Soll clignote en orange. |
| « Stellschrauben · Was auf dieses Glied wirkt — und auf welche Glieder danach », avec « Frist einstellen » | `ZR/reglerPremium/GliederPremium.jsx:60-78` ; `ZR/leitstand/ReglerVoll.jsx:42-55` | B liste (`schraube.g2.abfahrt` …) ; A (de passage) : « wirkt hier · angenommen » sous les haltes touchées quand le réglage est ouvert | `STELL` groupe « Stellschrauben je Glied » (14), champ `wg` | Une molette à chaque halte. Un câble part vers les haltes touchées. |
| « wirkt auf (gemessen) » / « wirkt auf (angenommen) » ; « Hängt zusammen mit (gemessen) » | `ZR/reglerPremium/GliederPremium.jsx:26` ; `ZR/q6/WirktAufDatiert.jsx:20-58` | A (de passage), seulement « angenommen » | `STELL` champ `wg` ; E-0609 | Câble plein = gemessen. Câble transparent = angenommen. |
| « Effekt auf die Kette · +1 Pkt. hier bringt … » | `ZR/reglerPremium/GliederPremium.jsx:63-65` | C absent | E-0610 (pas de valeur dans la maquette) | Un chiffre sur le câble. Gris si non mesuré. |
| « Jetzt zuerst · Stärkster Hebel auf „X“ » | `ZR/reglerPremium/GliederPremium.jsx:155-158` | C absent | `A.kette().engpass` + `STELL` `schraube.*` | La molette la plus forte de la halte qui bloque brille en doré. |
| « Beauftragt und Bedingungen — ihre Stellschrauben » | `ZR/leitstand/WeitereStellschrauben.jsx:60-66` | B liste (`bed.*.vorlauf`, `bed.*.abfahrt`) | `STELL` groupe « Bedingungen » (21) | Sous la voie : 8 sous-stations, une par Bedingung, chacune avec sa molette. |
| Carte « Fünfte Schleife · lernt jeden Monat · Prognose gegen Wirklichkeit » | `ZR/leitstand/ReglerF2b.jsx:70-76` | A dessiné comme nœud « Lernen · einmal im Monat » (angle Regelkreis), sans valeur | `STELL` `soll.gesamt.lernen` ; nœud `rk.lernen` | Garder le nœud. Ajouter le dernier écart « Prognose / Ist » quand il est lu. |

## 4. Onglet « Fristen »

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Tête « Fristen » : « Fünf Sorten, drei Reichweiten. Die genaueste gewinnt: Profil vor Projekt vor Firma. » | `ZR/reglerPremium/FristenPremium.jsx:86-88` | B liste (éléments `frist.portee`, `frist.schritt`, `frist.relance`) | E-0072 ; `stadt/schicht-kette.js:642-645` ; `A.stadt().konzept.fristen` | Trois anneaux autour d'une horloge : Firma, Projekt, Profil. L'anneau le plus petit gagne. |
| « Bekannte Fristen · Wo jede Frist wirkt und was gilt » (liste, filtre « Sorte ») | `ZR/reglerPremium/FristenPremium.jsx:90-92` | B liste (`STELL` thème « Fristen », 31 + 11 + 3) | `STELL` `frist.objektiv.*`, `frist.vorwarnung.*`, `frist.relance.*` ; E-0073 … E-0077 | Une horloge posée à la halte ou à l'Abteilung où la Frist agit. La valeur est écrite dessous. |
| La marque « eigene Frist » (une Frist réglée) contre « Standard » | `ZR/reglerPremium/FristenPremium.jsx:37`, `:89` | B liste (point doré = « geändert ») | `Z.MOTOR.w` ; `STELL` champ `s` | Horloge dorée = réglée. Horloge blanche = Standard. |
| Formulaire « Frist einstellen » : « Sorte », « Element », « Reichweite », « Profil », « Projekt », « Wert », « Einheit » | `ZR/reglerPremium/FristenPremium.jsx:95-108` | B liste (`frist.form.*`) | `STELL` groupe « Fristen-Formular » (11) | Un clic sur l'horloge ouvre la molette à crans. |
| « Speichern wirkt sofort und steht im Verlauf. » | `ZR/reglerPremium/FristenPremium.jsx:114` | B liste (Verlauf de l'exercice) | `Z.MOTOR.v` | Après « Speichern », une lumière part de l'horloge vers la tour. |
| Fristen fixes venant des documents (non réglables) | — (règle : `inventar.json` E-0079) | B liste (cadenas) | `A.stadt().konzept.schloss` | Horloge vissée, avec cadenas. |
| Exemples du concept (AU fehlt, Ablauf veraltet, Ersatz bestätigen) | — (E-0080) | B liste, marqué « Konzept » | `STELL` groupe « Fristen (Konzept) » (3) | Horloge en pointillé = noch nicht programmiert. |

## 5. Onglet « Szenarien »

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| « Ersatz-Simulation · Wer fehlt? » : un bouton par profil du bureau (« Abwesend ») | `ZR/reglerPremium/SzenarienPremium.jsx:139-141` ; `ZR/etape7/ReglerSeite.jsx:352-357` | B liste (`sim.vertretung`, `sim.eingabe.abwesend`) | `STELL` groupes « Simulation » (17) et « Simulation · Eingaben » (16) | On clique un bâtiment d'Abteilung : il s'éteint. Les cartes volent vers sa Vertretung. |
| « Vertretung wählen » pour chaque profil absent (« eingestellte Vertretung » / « Keine ») | `ZR/etape7/ReglerSeite.jsx:358-369` | B liste (`sim.eingabe.vertretung`) | `STELL` `profil.<p>.vertretung` | Une voie de déviation entre deux bâtiments. Pointillée = seulement simulée. |
| Résultat « Zeilen ohne Empfänger » avant → après, et les lignes par profil | `ZR/etape7/ReglerSeite.jsx:372-377` ; `ZR/reglerPremium/SzenarienPremium.jsx:30-51` | C absent | `A.stadt().profile[p].last` (charge d'aujourd'hui seulement) | La hauteur des bâtiments change en fantôme. Les cartes sans destinataire tombent dans une case rouge. |
| Boutons « Durchspielen », « Als Übung speichern », « Als Entwurf speichern » | `ZR/etape7/ReglerSeite.jsx:378-382` | B liste (`szenario.als_uebung`, `szenario.als_entwurf`) | `STELL` groupe « Szenarien » (10) | Trois boutons sous l'image, pas dans une liste. |
| « Gespeicherte Szenarien » avec les marques « Übung », « Entwurf », « übernommen », « verworfen » | `ZR/etape7/ReglerSeite.jsx:384-406` | B liste (`sim.gespeichert`). Attention : l'angle « Szenarien » du dessin montre les scénarios du concept, pas ceux enregistrés | `STELL` `szenario.*` | Une étagère dans la tour : une boîte par scénario, la couleur dit Übung ou Entwurf. |

## 6. Onglet « Vergleich »

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Titre « Vergleich » : « Zwei Szenarien nebeneinander — welches kostet weniger Stunden? » | `ZR/reglerPremium/VergleichPremium.jsx:270-271` | B liste (`sim.*`, `uw.2`) | `STELL` `uw.2` ; E-0597 | Deux villes fantômes, A à gauche, B à droite. |
| Les sortes : « Personal fällt aus », « Baustelle fällt aus », « Büro fehlt », « Funktion im Ablauf fehlt », « Fahrgemeinschaft », « Machbarkeit der Woche » (+ « Ereignis », « Gemischt ») | `ZR/leitstand/simulator.js:28-36` ; `ZR/reglerPremium/VergleichPremium.jsx:33-35` | B liste | `STELL` `sim.ausfall_personal`, `sim.plan_baustelle`, `sim.vertretung`, `sim.ablauf_ausfall`, `sim.fahrgemeinschaft`, `sim.machbarkeit`, `sim.ereignis`, `sim.gemischt` | Six pictogrammes sous l'image. On en pose un sur une halte, une Baustelle ou un bâtiment. |
| Les questions d'entrée : « Wie viele fallen aus? », « Wer fehlt im Büro? », « An wie vielen Tagen? » … | `ZR/reglerPremium/VergleichPremium.jsx:81-150` | B liste (`sim.eingabe.*`) | `STELL` groupe « Simulation · Eingaben » | Une petite molette à crans sur l'objet choisi. |
| « Ergebnis · Jede Messgröße: heute, mit A, mit B » | `ZR/reglerPremium/VergleichPremium.jsx:287-309` | C absent | Aucune mesure simulée dans la maquette | Trois barres côte à côte près de chaque halte : heute, A, B. En pointillé tant que rien n'est calculé. |
| « Durchspielen ändert nichts — weder Plan noch Fristen. » | `ZR/reglerPremium/VergleichPremium.jsx:272` | B liste (« Nur simuliert: nichts wird geändert. ») | `STELL` `uw.kopie` | La mention reste écrite en bas de l'image pendant la simulation. |

## 7. Onglet « Selbstständigkeit » (les 5 niveaux)

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Titre « Wie selbstständig arbeitet dein Zwilling? » et « Ein Schritt genügt: wähle die Stufe und sag Ja. Lohn bleibt immer bei dir. » | `ZR/selbst/selbst.js:28-30` ; `ZR/selbst/SelbstWahl.jsx:126-130` | B liste (`STELL` `selbst.global`) | `STELL` `selbst.global` (départ 4) ; E-0576 | Un grand levier à 5 crans devant la tour du Zwilling. |
| Les 5 boutons : « 1 Ich informiere », « 2 Ich schlage vor », « 3 Ich mache es nach deinem Ja », « 4 Ich mache es selbst, du kannst widersprechen », « 5 Ich passe auch meine Schwellen an » | `ZR/selbst/selbst.js:12-18` ; `ZR/selbst/SelbstWahl.jsx:38-56` | B liste (options de `selbst.global`). Les éléments `auto.1…5` existent aussi dans « Alles » | `STELL` `selbst.global.opt` ; `A.stadt().konzept.autonomie` ; E-0564 … E-0568 ; `stadt/schicht-kern.js:119-124` | Cinq marches devant la tour. La marche active est allumée. 1 = carte, 2 = carte avec options, 3 = carte avec « Ja », 4 = main dorée, 5 = main sur une molette. |
| Le cran 5 fermé : « Stufe 5 ist noch nicht freigegeben. » | `ZR/selbst/SelbstWahl.jsx:50` | B liste (refus du moteur) | `konzept.autonomie[4].status` = « teil » ; E-0568 | La 5e marche en demi-pointillé (zum Teil programmiert). |
| La phrase avant le Ja : « n Aktionen laufen von allein · n nach deinem Ja · n bleiben bei dir: Lohn, Projekte, deine Zeilen » | `ZR/selbst/selbst.js:44-52` ; `ZR/selbst/SelbstWahl.jsx:132` | C absent | Aucun compte dans les données de la maquette (E-0576 cite la phrase) | Trois compteurs sous le levier. « nicht gelesen » tant que le compte manque. |
| Le bouton « Ja, so einstellen » | `ZR/selbst/selbst.js:31` ; `ZR/selbst/SelbstWahl.jsx:134` | B liste (bouton « Speichern » du panneau) | `STELL` `selbst.ja` | Un seul bouton doré au pied du levier. |
| « Lohn: immer Stufe 1 » | `ZR/selbst/selbst.js:35-36` ; `ZR/selbst/SelbstWahl.jsx:136` | B liste (`selbst.lohn`, « Schloss »). Sur l'image, Lohn est seulement gris | `STELL` `selbst.lohn` | Sur le bâtiment Lohn : cadenas et « Stufe 1 », gris, sans lien. |
| « Für einen Bereich anders » : 10 Bereiche (« Planung », « Mitarbeiter & Baustelle », « Leistungsnachweise », « Projekte », « Geld », « Ressourcen », « Verwaltung & Nachweise », « Kommunikation », « Abläufe & Netz », « Zentrale »), chacun avec « n Aktionen · jetzt Stufe n » et « Wie überall » | `ZR/selbst/selbst.js:21-25`, `:32-34` ; `ZR/selbst/SelbstWahl.jsx:137`, `:146-160` | B liste (`selbst.bereich.*`, 10 entrées) | `STELL` `selbst.bereich.planung` … `.zentral` ; `A.stadt().bereiche` | Dix quartiers de la ville. Chaque quartier a un petit levier à 5 crans, ou un trait « Wie überall » vers le grand levier. |
| Les interrupteurs en plus (par exemple l'escalade Terrain vers la GF) : « Eingeschaltet » / « Ausgeschaltet » | `ZR/selbst/SelbstWahl.jsx:60-78`, `:140-144` | B liste (`selbst.terrain.eskalation_gf`) | `STELL` `selbst.terrain.eskalation_gf` | Un petit interrupteur sur le quartier concerné. |
| « Für Fachleute: jede Zeile einzeln » | `ZR/selbst/selbst.js:37` ; `ZR/etape7/ReglerSeite.jsx:199` | B liste (`autonomie.zeile.stufe`) | `STELL` groupe « Autonomie · je Zeile » (2) | Une trappe sous le levier : « für Fachleute ». |
| « Verteilung · Die fünf Stufen » : la barre avec le nombre de lignes par niveau (« Melden », « Vorschlagen », « Nach Ja », « Selbst », « Lernt ») | `ZR/reglerPremium/AutonomiePremium.jsx:20`, `:83-91` | C absent | E-0570 (départ : Aktion = 2, Meldung / Entscheidung = 1) | Les cinq marches ont une largeur : plus de lignes = marche plus large. |
| Par ligne : « Stufe n · Name », « Obergrenze » / « Grenze n », « Verlauf 4 Wochen: n ausgeführt · n korrigiert · n Fehler » | `ZR/etape7/ReglerSeite.jsx:444-453` ; `ZR/reglerPremium/AutonomiePremium.jsx:109-118` | B liste (`autonomie.grenze.*`, `autonomie.verlauf.stufe3/4`, élément `auto.verlauf`) | `STELL` groupe « Autonomie · Grenzen » (9) ; E-0571, E-0572 | Sur chaque marche : un cadenas pour la limite, et une petite réglette « Verlauf » pour ce qui manque. |
| Le filtre « Bereit für mehr » et « n Zeilen bereit für mehr » | `ZR/reglerPremium/AutonomiePremium.jsx:82`, `:99` | C absent | Pas de mesure d'historique dans la maquette | Une flèche verte vers la marche du dessus. Grise sans mesure. |
| « Eine Skala » : le niveau du Netz à côté (« Aus », « Vorschlagen », « Auto mit Einspruch », « Auto ») | `ZR/leitstand/NetzStufe.jsx:12-13`, `:35-36` | B liste (`autonomie.netz_skala`, `netz.stufe.skala`) | `STELL` `autonomie.netz_skala` ; E-0569 | Une double graduation sur le levier : 1–5 à gauche, 0–3 à droite. |
| Stufe 5 par ligne : « Gilt jetzt », « Grenzen », « Gemessen », « Minimum », « Maximum », « Rückgängig » | `ZR/stufe5/Stufe5Zeile.jsx:89-108` | B liste (`stufe5.*`, 8 entrées) | `STELL` groupe « Stufe 5 » ; E-0577 | Trois molettes avec la main dorée dessus, et deux butées (Minimum, Maximum). |

## 8. Onglet « Übersicht »

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Tête « Übersicht · Die ganze Einstellung auf einer Seite. » avec les chiffres « Profile », « Heute abwesend », « Katalogzeilen », « Eigene Fristen » | `ZR/reglerPremium/UebersichtVerlaufPremium.jsx:27-35` | C absent comme vue d'ensemble | `A.zaehler()`, `A.profile()` | Un bandeau de quatre compteurs au-dessus de la ville. |
| Une carte par profil : « Getragen von » / « Konten », « Vertretung », « Eigene Fristen », « Zeilen », « Stufen » | `ZR/etape7/ReglerSeite.jsx:476-487` ; `ZR/reglerPremium/UebersichtVerlaufPremium.jsx:37-53` | B liste : le schéma du bâtiment (`ES:729-757`) et « Einstellen » par bâtiment. Sur l'image, le bâtiment porte seulement le nom | `STELL` `profil.<p>.traeger`, `profil.<p>.vertretung` ; éléments `matrix.<p>` (`stadt/schicht-zeit.js:835-836`) | Sur chaque bâtiment : silhouettes comptées (jamais nommées), flèche vers sa Vertretung, petite échelle des Stufen. |
| La marque « heute abwesend » | `ZR/etape7/ReglerSeite.jsx:478` | C absent (dans le monde d'exercice, aucune absence n'est lue) | E-0471 | Le bâtiment s'éteint. La déviation vers la Vertretung s'allume. |
| Les filtres « Alle », « Heute abwesend », « Ohne Vertretung » ; « n Profile ohne Vertretung » | `ZR/reglerPremium/UebersichtVerlaufPremium.jsx:29`, `:39` | B liste (texte dans les règles du catalogue) | `STELL` `profil.<p>.vertretung` (valeur vide = sans Vertretung) | Un bâtiment sans déviation a un bord rouge pointillé. |
| « Profil einstellen » : « Träger », « Vertretung », « Ziele » (Ist / Soll), « Stufen » | `ZR/eineSeite/EineSeite.jsx:105-194` | B liste | `STELL` groupes « Profile · Träger » (16), « Profile · Vertretung » (17), « Profile · Ziele » (52) | Un clic sur le bâtiment ouvre quatre molettes autour de lui, sur l'image. |
| « Soll je Regelkreis » : « Ziele der Profile » et « Bedingungen » (« kein offener Fall », « keine blockierte Stunde ») | `ZR/eineSeite/SollZiele.jsx:109-146` | B liste (`soll.profilziel`, `soll.bedingung.*`, `profil.bedingung.*.soll`) | `STELL` groupes « Soll je Bedingung » (10), « Soll je Profil » (3) | Un cran de Soll sur chaque sous-station (Bedingung) et sur chaque bâtiment. |
| « Erweitert: Einstellungen des Netzes » (les cartes de réglage du Netz) | `ZR/eineSeiteRueckbau/schalter.js:52-59` | B liste (thème « Netz und Abläufe ») | `STELL` `netz.*` ; E-0605 | Une salle des machines sous la tour, voir la section 16. |

## 9. Onglet « Verlauf » (ou « Dossier »)

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| « Verlauf · Jede Einstellung, nachvollziehbar » avec les filtres « Alle », « Fristen », « Soll », « Selbstständigkeit », « Szenarien » | `ZR/reglerPremium/UebersichtVerlaufPremium.jsx:81-84` | B liste : « Verlauf » du panneau Einstellen, pour l'exercice seulement | `Z.MOTOR.v` (`ES:550-555`, `ES:561`) | Une frise sous la ville : un point par réglage. Un clic rallume l'endroit touché. |
| Chaque ligne : la sorte, « vorher → nachher », l'heure, le profil, le motif | `ZR/etape7/ReglerSeite.jsx:494-506` | B liste (« Wer: … (Übung) · Warum: … ») | `Z.MOTOR.v` | Sur la frise : avant et après écrits sous le point. |
| « Dossier » : avec le Soll de la Kette ; « Nichts wird gelöscht. » | `ZR/conceptReste/ReglerReste.jsx:57-71` | C absent | E-0600 | Un coffre au pied de la tour : « nichts wird gelöscht ». |
| « Rückgängig » (seulement pour la Stufe 5) | `ZR/stufe5/Stufe5Zeile.jsx:104` | B liste (« Rückgängig » sur le dernier réglage) | `Z.MOTOR.v[0]` | Une flèche retour sur le dernier point de la frise. |

## 10. Onglet « Einstellen »

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Titre « Einstellen · Alles auf einer Seite: höchstens drei Einstellungen je Profil. » | `ZR/q6/Einstellen.jsx:125-127` | B liste. L'angle « Einstellen » de la maquette montre 1270 réglages, pas « trois par profil » | `STELL` `profil.einstellen.drei_elemente` | Sur chaque bâtiment : exactement trois boutons ronds. |
| ① « Ziel » : le Soll du Glied du profil, avec la perte de la semaine en Std. et « Setzen » | `ZR/q6/Einstellen.jsx:38-43` | B liste (`soll.glied.n`, `soll.geste.einstellen_ziel`) | `STELL` `soll.glied.n` ; `A.glied(n)` | Bouton 1 = le cran du Soll de sa halte. Un trait relie le bâtiment à la halte. |
| ② « Vertretung » avec « Ändern » | `ZR/q6/Einstellen.jsx:55-67` | B liste (`regler.einstellen.vertretung`, `profil.<p>.vertretung`) | `STELL` ; E-0476 (les propositions) | Bouton 2 = la déviation. On tire le trait vers un autre bâtiment. |
| ③ « Selbstständigkeit » : « n Einträge », « Stufe n–n », « Einstellen » | `ZR/q6/Einstellen.jsx:77-79` | B liste | `STELL` `regler.autonomie.stufe` ; `A.katalog()` | Bouton 3 = la petite échelle à 5 marches du bâtiment. |
| « Nur die Geschäftsführung stellt ein — du siehst die Werte. » | `ZR/q6/Einstellen.jsx:144` | B liste (« Du stellst als », `ES:560`) | `STELL` champ `wer` | Cadenas sur les trois boutons quand le regard n'a pas le droit. |

## 11. Onglet « Schwellen »

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Titre « Schwellen » : « Der Zwilling schlägt neue Schwellen vor — aus dem, was wirklich passiert ist. » ou « Keine neue Schwelle nötig. » | `ZR/q2rest/SchwellenVorschlaege.jsx:98-99` | B liste (`regler.reiter.schwellen`, `schwelle.regeln`) | `STELL` groupe « Schwellen-Vorschläge » (3) ; E-0602 | Une main dorée en pointillé posée sur une horloge : « Vorschlag ». |
| « Vorgeschlagene Schwellen » : chaque proposition avec « Übernehmen » et « Verwerfen » | `ZR/q2rest/SchwellenVorschlaege.jsx:57`, `:89-104` | B liste (`schwelle.uebernehmen`, `schwelle.verwerfen`) | `STELL` | Sur l'horloge : un deuxième cran, transparent = la valeur proposée. Deux boutons : Ja / Nein. |
| « Nichts ändert sich ohne dein „Übernehmen“. » | `ZR/q2rest/SchwellenVorschlaege.jsx:100` | B liste | `STELL` champ `reg` | La mention reste sous l'horloge. |
| « n Schwellen ohne Vorschlag » ; « Wo zu wenig gemessen ist, schlägt der Zwilling nichts vor — er rät nie. » | `ZR/q2rest/SchwellenVorschlaege.jsx:111-117` | C absent | Pas de mesure dans la maquette | Horloges grises = zu wenig Daten. |

## 12. Leitstand (« Gesamter Regelkreis »)

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Titre « Leitstand · Gesamter Regelkreis » et la phrase de tête (« „X“ liegt am weitesten unter seinem Soll », « Von … erreichen … das Ende der Kette nicht ») | `ZR/leitstandPremium/LeitstandPremium.jsx:128-135` | A dessiné en partie : la halte qui pulse et la pastille « … Std. zu prüfen ». La phrase est dans l'angle « Stunden » (texte du panneau) | `A.kette()`, `A.goldwert("Z-MON-04")` ; E-0090 | Une bannière au-dessus de la voie, avec la phrase exacte. |
| « Zeitraum » : « Vorwoche », « Diese Woche », « Nächste Woche », et le Zeitregler (« Eine Woche zurück », « Eine Woche vor ») | `ZR/leitstand/ausnahmen.js:146-149` ; `ZR/q6/Zeitregler.jsx:13-17` ; `ZR/leitstandPremium/LeitstandPremium.jsx:137-138` | B liste (`leit.zeitraum`, `leit.zeitregler`, éléments `zeit.regler`) | `STELL` groupe « Leitstand » (8) ; E-0098 ; `stadt/schicht-zeit.js:428-432` | Une plaque tournante à gauche de la voie, à trois positions. « Nächste Woche » rend les lumières transparentes (Vorschau). |
| « Zustand » : les 4 tuiles « Lücke der Woche », « Engpass », « Bedingungen », « Ausnahmen » | `ZR/leitstand/ausnahmen.js:117-128` ; `ZR/leitstandPremium/LeitstandPremium.jsx:140-142` | B liste (`kachel.luecke`, `.engpass`, `.bedingungen`, `.ausnahmen` ; marqués « Schloss »). Sur l'image : seulement la Lücke et l'Engpass, sans le mot | `STELL` groupe « Kacheln » (5) ; E-0093 … E-0096 ; `stadt/schicht-kern.js:394-398` | Quatre tableaux au pied de la tour. Un fil part de chaque tableau vers ce qu'il compte. |
| « Die sieben Glieder » : barre « Ist » / « Soll », « Engpass », « ohne Verlust » | `ZR/leitstandPremium/LeitstandPremium.jsx:151-169` ; `ZR/leitstandPremium/KetteKopf.jsx:72-87` | A dessiné (Ist). Soll : B liste | `A.glied(n)` | Ajouter le cran du Soll (voir section 3). |
| Clic sur un Glied : « Verlust je Projekt », « Verlust je Profil », « Verlust je Ursache » | `ZR/leitstandPremium/LeitstandPremium.jsx:71-73` | B liste : le schéma de la halte montre ses liens, pas la perte par projet / profil / cause | `A.glied(n).jeProjekt` (vide dans le monde d'exercice) | Trois fils qui partent de la halte : vers la Baustelle, vers le bâtiment, vers la sous-station. L'épaisseur = les Std. |
| Soll du Glied : « Vorschlag übernehmen », « Abgeleiteten Wert nehmen », « Neues Soll in Prozent » ; « Vier Wochen gehalten — Vorschlag: enger stellen auf … » | `ZR/leitstandPremium/LeitstandPremium.jsx:80-95` ; `ZR/leitstand/Leitstand.jsx:259-272` | B liste (`soll.geste.bestaetigen`, `.zuruecksetzen`, `.ersetzen`, `.enger`) | `STELL` groupe « Soll-Gesten » (5) | Le cran du Soll se tire à la main. Un cran transparent montre la proposition. |
| « Ausnahmen · Was Stunden kostet — und eine Handlung hat » : au plus 6, rangées par Std., chacune avec l'âge, les profils touchés, 2–3 boutons (« Jetzt lösen », « Ersatz vorschlagen », « Schicht umplanen » …, sinon « In die Aufgabenliste ») | `ZR/leitstandPremium/LeitstandPremium.jsx:178-198` ; `ZR/leitstand/ausnahmen.js:19-38`, `:79-82` | B liste (éléments `aus.1…`, `aus.n.k` ; `STELL` `ausnahme.option.*`). Rien sur l'image | E-0149 … E-0157 ; `STELL` groupe « Ausnahmen · Optionen » (7) ; `stadt/schicht-kern.js:326-335` | Des wagons rouges arrêtés sur une voie de garage, le plus lourd devant. Sur chaque wagon : 2 ou 3 billets (les options). Le premier billet est doré. |
| « Keine Ausnahme mit Handlung offen » | `ZR/leitstandPremium/LeitstandPremium.jsx:197` | C absent | — | La voie de garage est vide et verte. |
| « Regelkreis schließt die Lücke » : états « Vorschlag », « Läuft — wird neu gemessen », « Wirkt », « Wirkt nicht — nächster Hebel », « Lücke geschlossen », « Kein Hebel » ; bouton « Hebel starten » | `ZR/q1Konzept/RegelSchleife.jsx:29-30`, `:60-69` | B liste (`aus.schleife`, `leit.hebel_starten`). Le nœud « Hebel » du Regelkreis est générique | E-0027 ; `STELL` `leit.hebel_starten` | Un petit aiguilleur sur la halte qui pulse. Sa lampe change : Vorschlag, Läuft, Wirkt, Wirkt nicht. |
| « Gewicht der Profile · Wer trägt wie viel der Lücke » | `ZR/leitstandPremium/LeitstandPremium.jsx:202-214` | C absent. La hauteur des bâtiments montre la charge du catalogue, pas le poids dans la Lücke | `A.gewicht(p)` existe mais rend `null` (`stadt/kapitel-E.md`, « Fehlt ») | Un halo rouge autour du bâtiment, plus large = plus de Lücke. Gris tant que non mesuré. |
| « Bedingungen » : chaque Bedingung « in Ordnung » ou « n Fälle » ; « Alle in Ordnung » | `ZR/leitstandPremium/LeitstandPremium.jsx:216-221` | B liste (éléments `bed.*` dans « Alles »). Les 8 Bedingungen ne sont pas sur l'image 2D | `A.bedingungen()` ; E-0095 ; `stadt/schicht-kette.js:583-589` | Huit sous-stations sous la voie, avec une barrière : levée = in Ordnung, baissée = n Fälle, grise = nicht gemessen. |
| Carte « Monat · Soll-Kaskade · Monatsschleife » : « Tempo des Unternehmens », « Das Soll geht herunter » (Gesamt-Soll → Monat → Woche → Heute), « Was der Monat gelehrt hat », « Als Gesamt-Soll übernehmen » | `ZR/q5t7/TempoKarte.jsx:92-159` | B liste (`soll.kaskade.*`, cadenas ; `soll.gesamt.monat`) | `STELL` groupe « Soll-Kaskade » (4) ; `A.stadt().konzept.geschwindigkeiten` | Quatre bandes de lumière qui descendent de la tour : Monat, Woche, Tag, Schicht. |
| « Störung melden » (« Sperrpause entfällt », « Panne am Fahrzeug », « Sicherheitsrisiko ») ; « Gemeldet — die zuständigen Profile sehen es jetzt in ihrer Liste. » | `ZR/conceptReste/StoerungMelden.jsx:23-40` | A (de passage) : angle « Störungen », éclair bleu sur la Baustelle B ; le choix se fait dans une liste | `A.stadt().konzept.ereignisse` ; `STELL` `leit.stoerung` | Un bouton « Störung melden » posé sur la Baustelle elle-même. |
| Les marques de fraîcheur (« Stand … Uhr », « nicht gemessen », « noch nicht erfasst », « geschätzt ») | `ZR/leitstandPremium/KetteKopf.jsx:56` ; `ZR/kettePremium/KettePremium.jsx:215`, `:411` | A dessiné en partie : gris = nicht gemessen. L'heure du Stand n'est pas écrite | `A.glied(n).stand`, `.geschaetzt` ; `STELL` `fest.frische.*` | Une petite étiquette d'heure sous chaque chiffre. Transparent = geschätzt. |

## 13. Kette der Stunde (écran propre)

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Titre « Kette der Stunde » : « Jede beauftragte Stunde auf ihrem Weg bis zur Bilanz — gemessen, nie eingetippt. » | `ZR/kettePremium/KettePremium.jsx:23`, `:356` | A dessiné (la ligne et ses 7 haltes) | `A.kette()` | Déjà là. |
| « Kennzahlen » : « Beauftragt », « Angekommen » (« bis „X“ »), « Engpass » | `ZR/kettePremium/KettePremium.jsx:364-368` | A dessiné en partie : Beauftragt = halte 1, Engpass = halte qui pulse. « Angekommen » n'est pas nommé | `A.kette()`, `A.glied(n)` | Un compteur à l'entrée de la ligne, un autre à la dernière halte mesurée. |
| « Der Weg der Stunden » avec la légende « Ist », « Verlust », « Soll » ; flèche « kein Verlust » entre deux Glieder | `ZR/kettePremium/KettePremium.jsx:374-394` | A dessiné en partie (dégradé de la ligne, lumières arrêtées avant le goulot) | `A.glied(n).verlust` | Entre deux haltes : un chiffre rouge « − n Std. » quand il y a une perte. |
| Marques sous un Glied : « Einträge stehen noch aus », « Quelle nicht gelesen », « keine Quelle », « Soll … · Leitung » | `ZR/kettePremium/KettePremium.jsx:404-412` | C absent (seulement gris) | `A.glied(n).quelle`, `.stand` | Une plaque « Quelle » sur le quai. Haut-parleur barré si la source ne répond pas. |
| Clic sur un Glied : « Je Baustelle », « Quelle », « Soll », « Neues Soll » | `ZR/kettePremium/KettePremium.jsx:304-336` | B liste (schéma de la halte, « Einstellen ») | `STELL` `leit.glied_oeffnen`, `soll.glied.n` | Le schéma de la halte garde ces quatre parties, dans cet ordre. |
| « LN-Schritte » (les sous-étapes du Glied 5) | `ZR/kettePremium/KettePremium.jsx:203-215` | B liste (famille « LN-Schritte ») | E-0108 ; `stadt/schicht-kette.js:570` | Neuf petits guichets dans la halte 5. |
| « Beobachter — LV-Hülle aus dem bestätigten Plan » ; « Eine Schätzung ist keine Messung … » | `ZR/kettePremium/KettePremium.jsx:231-246` | B liste (`lv.huelle`, `lv.beobachter`, cadenas) | `STELL` groupe « LV-Hülle » (3) | Un réservoir à la halte 1. La partie estimée est transparente. |
| « Bedingungen » avec « nächste 4 Wochen », « n Bedingungen in Ordnung », « Geprüft an n geplanten Schichten » | `ZR/kettePremium/KettePremium.jsx:426-462` | B liste | `A.bedingungen()` | Les huit sous-stations (voir section 12), avec un rail « Vorlauf » devant la ligne. |

## 14. Mein Zwilling (et Mein Regelkreis)

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Titre « Mein digitaler Zwilling » : « Was heute über deine Funktionen bei dir liegt. » | `TB/components/MeinZwilling.jsx:32-33` | A (de passage) : angle « Mein Zwilling », on choisit un profil dans une liste | `A.stadt().profile[p]` | On clique son bâtiment. Tout le reste s'éteint. |
| « Meine Funktionen heute » (avec la marque « Vertretung ») | `TB/components/MeinZwilling.jsx:133-136` | C absent | `A.funktionen()` (fonction → Abteilung) | Des fanions sur le bâtiment, un par Funktion. Fanion rayé = tenue en Vertretung. |
| Bloc « Meine Schritte » : chaque Schritt avec sa Frist, « Erledigt melden » et « … weitergeben » | `TB/components/MeinZwilling.jsx:185-194` ; `TB/components/MeineAblaufSchritte.jsx:88-128` | C absent comme état du jour (la maquette montre les Schritte d'un modèle d'Ablauf, pas « les miens aujourd'hui ») | `A.ablaeufe()` (modèles) ; `STELL` `netz.schritt.erledigt_melden`, `.erledigt_weitergeben` | Des trains arrêtés devant le bâtiment. Un bouton « Erledigt » sur le quai fait repartir le train. |
| Bloc « Meine Aufträge » : « Übernehmen », « Von dir übernommen », « in Vertretung » | `TB/components/MeinZwilling.jsx:208-219` ; `TB/components/AuftraegeBlock.jsx:59-85` | B liste (`netz.auftrag.uebernehmen`) | `STELL` groupe « Netz · Aufträge & Fristen » (6) | Des cartes posées à la porte du bâtiment. On les prend d'un clic. |
| Bloc « Meine Signale » | `TB/components/MeinZwilling.jsx:227-228` | C absent par profil (l'angle « Signale » liste tous les signaux) | `A.signale()` (typ, stand, funktion_id) | Des lumières bleues qui restent allumées sur le toit du bâtiment. |
| Bloc « Meine Vertretung » : « Ich vertrete », « Mich vertreten », « Rang n » | `TB/components/MeinZwilling.jsx:238-256` ; `TB/components/MeineVertretung.jsx:44-58` | C absent | E-0478 ; `STELL` `profil.<p>.vertretung` (Vertretung de profil seulement) | Deux flèches au bâtiment : une qui entre (je remplace), une qui sort (on me remplace), avec le rang. |
| « Meine Abwesenheiten · Ich bin abwesend » (« Von », « Bis », « Ende offen ») | `TB/components/MeineVertretung.jsx:52-63`, `:133-151` | C absent | — | Un volet qu'on baisse sur le bâtiment, avec deux dates. |
| « Heute liegt nichts bei dir » / « Heute nichts für dich » | `TB/components/MeinZwillingPremium.jsx:18-20`, `:126` | C absent | — | Le bâtiment est calme, lumière verte. |
| « Mein Regelkreis » : « Meine Ziele » (états erreicht / Abweichung / nicht gemessen / noch nicht messbar) | `ZR/etape4/ProfilRegelkreis.jsx:76-95` | A (de passage) : pastille « Ziel n · n Hebel » pendant la lecture ; sinon B liste | `A.stadt().profile[p].ziele` (text, messbar, hebel) ; `STELL` groupe « Profile · Ziele » (52) | Des feux sur la façade, un par Ziel : vert, rouge, gris, pointillé. |
| « Jetzt zuerst · nach freigegebenen Stunden » (3 actions au plus) | `ZR/etape4/ProfilRegelkreis.jsx:101-110` | B liste (`profil.jetzt_zuerst`) | `STELL` `profil.jetzt_zuerst` ; E-0474 | Trois jetons numérotés à la porte du bâtiment. |
| « Alles erledigt — dein Glied hält. » | `ZR/etape4/ProfilRegelkreis.jsx:116` | C absent | E-0471 | Un drapeau vert sur le toit. |
| « Dein Gewicht in der Gesamtschleife » : « Bei dir », « Gesamtschleife », « Dein Anteil … % » | `ZR/raccord7/ZwillingAccueil.jsx:66-82` | C absent | `A.gewicht(p)` rend `null` | Une part de camembert sur le toit. Grise tant que non mesurée. |
| Carte « Verteilung nach Katalog » : onglets « Zeilen », « Träger », « Vertretung », « Verlauf » ; « Vertretung auf einen Blick » | `ZR/components/VerteilungRegler.jsx:26-35`, `:212`, `:391-400` | B liste (`katalog.*`, `verteilung.regel.1…11` avec cadenas) | `STELL` groupes « Katalog » (7), « Verteilung · 11 Regeln » (12) ; `A.katalog()` | Un centre de tri sous la tour : les cartes sortent par 11 portes (les règles), cadenassées. |

## 15. Netz — Cockpit et « Entscheidungen & Abläufe »

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| La bannière d'état : « Das Netz arbeitet automatisch », « Das Netz arbeitet – es fragt dich vorher », « Testbetrieb – es passiert nichts von allein », « Pausiert » | `TB/netzCockpit.js:91-97` | C absent | `STELL` `netz.motor.testmodus`, `netz.pause.*` (réglages, pas l'état) | Un grand feu sur le ring : vert, orange, pause. Gris si « nicht lesbar ». |
| Boutons « Automatik pausieren », « Automatik fortsetzen », « Alles prüfen », « Expertenansicht » | `TB/netzCockpit.js:99-104` ; `TB/pauseFragt.js:24-45` | B liste (`netz.pause.pausieren`, `netz.pause.fortsetzen`) | `STELL` groupe « Netz · Betrieb » (4) ; E-0402 | Un gros bouton pause sur le ring. Quand il est enfoncé, toutes les mains dorées deviennent des cartes. |
| « Wartet auf dich » : « Das Netz möchte etwas tun und fragt dich vorher. » avec « Ja » / « Nein » | `TB/netzCockpit.js:46-47`, `:58-59` ; `TB/components/NetzCockpit.jsx:306`, `:400-409` | A (de passage) : pastille « wartet auf dein Ja » pendant une lecture. Pas de file d'attente sur l'image | `STELL` `netz.vorschlag.annehmen`, `.verwerfen` | Des cartes en file devant la tour, avec deux boutons Ja / Nein sur la première. |
| « Läuft gerade » : « Diese Abläufe sind unterwegs. Der Balken zeigt, wie weit sie sind. » | `TB/netzCockpit.js:48-49` | C absent en permanence (un seul train, pendant une lecture) | `A.ablaeufe()` (modèles ; pas de dossiers en cours dans la maquette) | Plusieurs trains sur le ring en même temps. La position du train dit où il en est. |
| « Probleme » : « Hier hängt etwas. Ein Klick zeigt, was zu tun ist. » ; « Nicht mehr verfolgen » | `TB/netzCockpit.js:50-51`, `:126-127`, `:269` | C absent | `STELL` `netz.motor_aktion.nicht_mehr_verfolgen` | Un train rouge arrêté, avec le motif écrit dessus. |
| « Heute erledigt » | `TB/components/NetzCockpit.jsx:370-375` | C absent | — | Un quai d'arrivée avec le compte des trains arrivés aujourd'hui. |
| « Wie funktioniert das? » : « Wann », « Was automatisch geht », « Was bei dir bleibt » ; « Lohn entscheidest immer du. » | `TB/netzCockpit.js:44-45`, `:85-87` | A dessiné pour Lohn (gris, « ohne Link ») ; le reste C absent | `A.stadt().konzept.schutz` | Trois panneaux à l'entrée du ring. Le panneau Lohn est gris avec cadenas. |
| Section « Einstellungen des Netzes » : Steuerung, Verbindungen, Höchstlast je Funktion, Kanal und Ruhezeiten, Pause | `ZR/cockpitFuenf/schalter.js:36-38` | B liste | `STELL` thème « Netz und Abläufe » ; E-0434 | Cinq armoires dans la salle des machines, sous la tour. |
| Onglet « Entscheidungen & Abläufe » : propositions groupées, « Alle ansehen », « Alle bestätigen », « Lohn entscheidest immer du – hier nur einzeln. » | `ZR/ablaeufeNeu/schalter.js:36-56` | C absent | E-0447 | Des cartes empilées par sorte. Une seule pile grise : Lohn, une carte à la fois. |
| « Das Netz lernt, Was wäre, wenn? und weitere Werkzeuge » ; entrées « Welche Funktion fehlt? », « Was passiert? », « Welcher Ablauf? » | `TB/components/NetzCockpit.jsx:639-647`, `:711` | B liste (`uw.6`, `netz.lernen.netz_lernt`) | `STELL` `uw.6` ; `stadt/schicht-netz.js` (scénario `netz.waswaere`) | La ville fantôme du Netz, ouverte par un bouton sur le ring. |

## 16. Netz — « Steuerung des Netzes » et cartes de réglage

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Titre « Steuerung des Netzes » : « Jede Änderung braucht einen Grund, wird zuerst mit den letzten vier Wochen simuliert und erst dann übernommen. Jede Version lässt sich zurücksetzen. » | `TB/components/NetzSteuerung.jsx:302-307` | B liste : le panneau demande « Grund (nötig, 3 bis 300 Zeichen) », « Simulieren im Bild », puis « Übernehmen » (`ES:575`, `ES:608`) | `STELL` groupe « Netz · Steuerung » (7) ; E-0400 | Un pupitre au pied de la tour, avec trois boutons dans l'ordre : Grund, Simulieren, Übernehmen. |
| Les 4 parties : « Global », « Signale », « Abläufe und Schritte », « Funktionen » | `TB/components/NetzSteuerung.jsx:35` | B liste | `STELL` groupes « Netz · Motor » (17), « Netz · Signale » (64), « Netz · Abläufe » (58), « Netz · Schritte » (259), « Netz · Funktionen » (40) | Quatre tiroirs du pupitre. Chaque tiroir allume sa partie de la ville. |
| Les Stufen 0–3 par Ablauf, Signal, Schritt (« 0 · Aus », « 1 · Vorschlagen », « 2 · Automatisch mit Einspruch », « 3 · Automatisch ») | `TB/components/NetzSteuerung.jsx:221-261` ; `src/lib/zwilling/verdrahtungKern.js:35` | B liste (`netz.stufe.skala`, `netz.ablauf.<id>.stufe`) | `STELL` groupe « Netz · Stufen » (17) ; E-0384 | Sur chaque train : un petit levier à 4 crans. |
| Les marques de protection : « Lohn: Stufe 0 (Schutz) », « max. Stufe 1 (Schutz) » | `TB/components/NetzSteuerung.jsx:261` | B liste (`netz.schutz.deckel.*`, cadenas) | `STELL` `netz.schutz.deckel.paie`, `.person`, `.signatur`, `.kunde`, `.geld`, `.irreversibel` ; E-0386 | Un cadenas sur le levier du train, avec la butée écrite. Lohn : gris. |
| « Änderungen im Entwurf », « Simulieren », « Übernehmen » | `TB/components/NetzSteuerung.jsx:328-336` | B liste | `STELL` `netz.steuerung.entwurf_grund`, `.simulieren`, `.uebernehmen` | Les leviers changés sont en doré tant que c'est un Entwurf. |
| « Simulationsbericht (4 Wochen) » : « Nachgespielt », « Gehen unter Stufe 2 », « Durch Schutz begrenzt », « Glocken gesamt » | `TB/components/NetzSteuerung.jsx:282-292`, `:404-459` | C absent | Aucun rejeu dans la maquette | Des trains fantômes sur le ring, et un compteur de cloches. En pointillé tant que rien n'est rejoué. |
| « Versionen » avec « Zurücksetzen » et « Zurücksetzen simulieren » | `TB/components/NetzSteuerung.jsx:341-354` | B liste (`netz.steuerung.versionen`, `.zuruecksetzen`) | `STELL` | La frise du Verlauf (section 9), avec un bouton retour par version. |
| Carte « Automatik pausieren – das Netz fragt vorher » | `TB/pauseFragt.js:24-45` | B liste | `STELL` `netz.pause.*` | Le bouton pause du ring (section 15). |
| Carte « Alles auf Stufe 3 außer Lohn » : « Steigt auf Stufe 3 », « Bleibt, wie es ist » | `TB/components/Stufe3VorschlagKarte.jsx:163-170` | B liste (`netz.stufe.alles_auf_3`) | `STELL` `netz.stufe.alles_auf_3` | Un grand levier qui monte tous les petits d'un coup. Le levier Lohn ne bouge pas (cadenas). |
| Escalade : Erinnerung → Vertretung → Leitung → Geschäftsführung, « nach n Werktagen » | `TB/eskalationKette.js:1-15` | B liste (`netz.eskalation.kette.*` ; éléments `esk.n`) | `STELL` groupe « Netz · Eskalation » (8) ; E-0075 ; `stadt/schicht-netz.js:1124-1126` | Un escalier de 4 cloches à côté du train en retard. |
| Signal : canal (Glocke, Sammelmeldung, still), Ruhezeiten, seuil d'attente | `TB/signalKanal.js` ; `TB/signalSchwelle.js` | B liste (`netz.signal.*`) | `STELL` groupe « Netz · Signale » (64) ; E-0394 … E-0396 | Sur la lumière qui monte : une cloche, une enveloppe ou rien. |
| « Höchstlast » par Funktion | `TB/funktionRegler.js` | B liste (`netz.funktion.<f>.hoechstlast`) | `STELL` groupe « Netz · Funktionen » (40) ; E-0397 | Un nombre de quais devant le bâtiment : pas plus de trains que de quais. |

## 17. Netz — Leitstand, Vorschläge, Leitung, Verbindungen

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| « Leitstand des Netzes » : feux par niveau « Netz », « Betrieb », « Abteilungen », « Funktionen », « Abläufe » | `TB/components/NetzLeitstand.jsx:54-77` | B liste (éléments `blk`, `blk.<ebene>`) | E-0407 ; `stadt/schicht-netz.js:1127-1129` | Un halo qui monte : Schritt, Ablauf, Funktion, Abteilung, Unternehmen. |
| « Gründe » : « verspätet », « heute ohne Träger », « wartet auf einen Menschen », « wartet auf ein Ereignis » | `TB/netzLeitstand.js:11-14` ; `TB/components/NetzLeitstand.jsx:70` | B liste (`blk.grund.*`) | E-0406 | Quatre plaques possibles sur le train rouge. |
| « Kennzahlen » : « In der Frist erledigt », « Engpässe », « Dauer je Funktion », « Dauer je Schritt » | `TB/components/NetzLeitstand.jsx:91-97` | C absent | Aucune mesure du Netz dans la maquette | Un chrono sur chaque bâtiment. Gris tant que non mesuré. |
| « Sie sehen das ganze Netz. » / « Sie sehen den Planungsteil … » / « … die Schritte der Funktionen Ihrer Abteilung. » | `TB/netzLeitstand.js:18-20` | B liste (`netz.qv.wer_sieht_was`) | E-0405 ; `A.zugriff()` | Selon le regard, une partie de la ville reste dans l'ombre. |
| « Vorschläge des Netzes » : « Annehmen », « Verwerfen » ; « Das Netz schlägt nur vor. Nichts startet von allein … » | `TB/components/NetzVorschlaege.jsx:114-141` | B liste (`netz.vorschlag.*`) | `STELL` groupe « Netz · Entscheiden » (7) | La file de cartes devant la tour (section 15). |
| « Entscheidungen des Motors » : « Offene Vorschläge », « Ablehnen », « Offene Schritte mit abgelehntem Schließen », « Nicht mehr verfolgen », « Zuletzt entschieden » | `TB/components/NetzLeitung.jsx:96-144` | B liste (`netz.motor_aktion.*`) | `STELL` | Une main dorée arrêtée, avec trois boutons : Ausführen, Ablehnen, Nicht mehr verfolgen. |
| « Verbindungen (Stufe) » : chaque lien avec « Ja », « Nein », « Zurücknehmen » | `TB/components/NetzVerbindungen.jsx:112-164` | B liste (`netz.draht.entscheidung`, `netz.starter.1…8` ; famille « Starter ») | `A.starter()` ; `STELL` groupe « Netz · Verbindungen » (10) | Des aiguillages entre la Baustelle et le ring. Ouvert = Ja. Pointillé = pas encore décidé. |

## 18. Tagesberichte · Team

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Titre « Tagesberichte · Team » et les onglets « Cockpit », « Kalender », « Lesen », « Stamm », « Stand », « Vorschläge », « Vertretung », « Ziele », « Aufträge », « Abläufe » | `TB/components/TagesberichteTeam.jsx:106-166`, `:407` | C absent comme écran. Seuls des réglages s'y rapportent (B liste) | `STELL` groupe « Assistenten · Netz und Tagesbericht » (14) | Un bâtiment « Tagesbericht » sur le ring, avec dix fenêtres. |
| « Vertretung · Wer welche Funktion an welchem Tag trägt. » | `TB/components/TagesberichteTeam.jsx:137-138` | C absent (la maquette connaît la Vertretung par profil, pas par Funktion et par jour) | E-0478 | Un tableau de relève sur la façade : une ligne par Funktion. |
| « Aufträge · Aufträge an Funktionen: senden und verfolgen. » | `TB/components/TagesberichteTeam.jsx:152-153` | B liste (`netz.auftrag.senden`) | `STELL` | Une carte qui part de la tour vers un bâtiment, avec un fil de suivi. |
| « Stamm · Funktionen, Themen und Zuordnungen. » | `TB/components/TagesberichteTeam.jsx:109`, `:118` | B liste (`netz.funktion.<f>.traeger`) | `A.funktionen()` | Les fanions des Funktionen sur chaque bâtiment (section 14). |
| « Signale aus dem Cockpit zuordnen » | `TB/components/TagesberichteTeam.jsx:463` | A (de passage) : angle « Signale », carte qui vole si « zugeordnet », main pointillée sinon | `A.signale()` ; `STELL` `netz.signal.*.zuordnung` | Les signaux « noch nicht zugeordnet » restent en l'air au-dessus de la tour, en pointillé. |

## 19. Autopilot

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Carte « Autopilot · Das Netz arbeitet selbst » : « Alles läuft von allein – nur der Lohn, Projekte, neue noch nicht eingestufte Abläufe und laufende Einsprüche warten auf dich. » | `TB/netzCockpit.js:289-292` ; `TB/components/AutopilotKarte.jsx:17` | B liste (`autopilot.meister`) | `STELL` groupe « Autopilot » (10) ; E-0578 | Un chef de dépôt sur le ring : debout = Autopilot an, assis = aus. |
| « Heute automatisch erledigt » (le grand chiffre) | `TB/netzCockpit.js:293` ; `TB/components/AutopilotKarte.jsx:20` | B liste, et marqué à tort comme concept : `kachel.selbst` est « Schloss / Konzept » alors que l'app montre ce chiffre | E-0097, E-0587 ; aucun compte dans les données de la maquette | Un compteur doré sur la tour, avec une main dorée. « nicht gelesen » tant que le compte manque. |
| « Wartet wirklich auf dich » avec le motif (« Lohn – das entscheidest du selbst. », « Projekte – … », « Noch nicht eingestuft – bitte einmal prüfen. », « Das Netz fragt dich vorher. ») | `TB/netzCockpit.js:294`, `:297` | C absent | — | Les cartes de la file portent une petite plaque : Lohn (grise), Projekte, neu, Frage. |
| « Einspruch läuft » : « Ohne Nein macht das Netz es nach n Std. selbst. » | `TB/netzCockpit.js:295-296` | C absent | `STELL` `netz.motor.einspruch_stunden` (la durée réglée) | Une main dorée avec un petit fanion et un sablier. |
| Carte « Autopilot der Planung » : « Heute automatisch erledigt: n » | `src/modules/autopilotPlanung/AutopilotPlanKarte.jsx:42-46` | B liste (`autopilot.domaene.plan`) | `STELL` ; E-0580 | Une main dorée sur la halte 2, avec son compteur. |
| Carte « Autopilot · Ressourcen » : « Heute automatisch erledigt », « Wartet auf dich », « Einspruch läuft – ohne Nein geschieht es von selbst. » | `src/modules/autopilotRessourcen/RessourcenKarte.jsx:17-22` | B liste (`autopilot.domaene.res`) | `STELL` ; E-0584 | Une main dorée sur les bâtiments Fuhrpark, Material, Unterkunft, Fahrgemeinschaft. |
| Carte « Kommunikation » : « Heute automatisch erledigt: n », « n Weitergaben warten auf dich » | `TB/kommAutopilot.js:27-31` | B liste (`autopilot.domaene.komm`, `as.T11`) | `STELL` ; E-0586 | Une main dorée sur le quartier Kommunikation. |
| Les domaines : Netz, Planung, Terrain, LN, Ressourcen, Verwaltung, Kommunikation ; Geld / Lexoffice fermé ; pas de domaine Lohn | `src/lib/autopilot/autopilot.js` | B liste (`autopilot.domaene.*`, `autopilot.kein_lohn`) | `STELL` ; E-0579 … E-0586, E-0583, E-0589 | Huit mains dans huit quartiers. La main Geld : cadenas rouge. Pas de main sur Lohn (gris). |

## 20. Josan-Assistent — Aufträge

| Ce que l'app montre | Où dans le code | Dans la maquette | Données disponibles pour le dessiner | Proposition de dessin |
|---|---|---|---|---|
| Liste « Aufträge » avec les états « Nur gezeigt », « Vorbereitet », « Wartet auf dein Ja », « Offen », « Erledigt », « Verworfen », « Nicht ausgeführt » | `src/modules/assistent/components/AuftraegeListe.jsx:29-37`, `:55` | C absent (les états ne sont nulle part) | E-0591 | Une grue (Josan) à côté de la tour. Sa lampe dit l'état de l'ordre en cours. |
| « Etwas wartet seit gestern auf dein Ja. » | `src/modules/assistent/components/AuftraegeListe.jsx:65` | C absent | — | La lampe de la grue clignote en doré. |
| Carte « Auftrag » : « Entwurf — wartet auf dein Ja », « Das passiert nach deinem Ja: », « Nein » | `src/modules/assistent/components/AuftragKarte.jsx:68-97` | A (de passage), mais pour les Handlungsketten seulement : « Soll der Zwilling das ausführen? » Ja / Nein (`ES:662`) | `STELL` `josan.auftrag.*` (options « zeigen », « vorbereiten », « ausführen ») | La main de la grue est en pointillé avant le Ja, dorée après. |
| « Ausgeführt. Was geschehen ist: », « Rückgängig machen hieße: », « Eine Nachricht ist schon unterwegs; sie wird nicht gelöscht. » | `src/modules/assistent/components/AuftragKarte.jsx:101-125` | C absent | — | Après le Ja : une trace dorée de la grue vers ce qui a changé. Un cadenas sur ce qui ne se défait pas. |
| Les 18 ordres (« Im Plan schreiben », « Ersatz suchen », « Nach der Verfügbarkeit fragen », « Leistungsnachweise vorbereiten », « Den Monat prüfen », « Erinnern », « Nachricht senden », « Aufgabe zuweisen », « Wache notieren », « Öffnen und zeigen », « Krankmeldung senden », « Urlaub beantragen », « Tankbeleg hochladen », « Material anfragen », « Fahrzeug zuweisen », « Fahrgemeinschaft zusammenstellen », « Unterkunft entscheiden », « Projekt oder Nachtrag anlegen ») | `src/lib/assistent/auftragKatalog.js:83-375` | B liste (`STELL` groupe « Josan-Aufträge », 18) | `STELL` `josan.auftrag.*` | Dix-huit crochets sur la grue. Chaque crochet pend au-dessus du bâtiment ou de la halte qu'il touche. |
| « Vom Server vorbereitet » : « Nichts wartet auf dein Ja. », « Stufe n » | `src/modules/assistent/components/VorbereitungenServer.jsx:24-37` | B liste (`dauerauftrag.*`) | `STELL` groupe « Daueraufträge » (3) | Une horloge sur la grue pour les ordres qui reviennent. |

---

## Les 25 choses visibles dans l'app qui manquent le plus sur le dessin

Du plus important au moins important. Ce sont les choses qu'une propriétaire utilise pour piloter.

1. **Les 5 niveaux de la Selbstständigkeit** (« Ich informiere » … « Ich passe auch meine Schwellen an »). Dans la maquette : seulement dans la liste « Einstellen ». Aucune échelle sur l'image. La roue 1–5 existait dans la 3D écartée.
2. **Le niveau par Bereich** (10 Bereiche, « jetzt Stufe n », « Wie überall ») et **« Lohn: immer Stufe 1 »**. Liste seulement. Les quartiers de la ville ne portent aucun niveau.
3. **« Heute automatisch erledigt »** : ce que le Zwilling a fait seul aujourd'hui (Netz, Planung, Ressourcen, Kommunikation). Dans la maquette, c'est une ligne fermée, marquée concept. Dans l'app, c'est programmé et visible.
4. **« Wartet auf dich » / « Wartet wirklich auf dich »** avec le motif, et **« Einspruch läuft »**. Pas de file d'attente sur l'image.
5. **Les Ausnahmen · nach Stunden** avec leurs 2–3 options et « Jetzt lösen ». Rien sur l'image.
6. **Les 4 tuiles « Zustand »** du Leitstand (Lücke der Woche, Engpass, Bedingungen, Ausnahmen). Deux se devinent, aucune n'est nommée.
7. **Le Soll à chaque Glied** (Ist, Soll, Erreichbar, et l'origine du Soll). L'image montre seulement l'Ist en Std.
8. **Le Gesamtziel / Gesamt-Soll**. Le nœud « Ziel » du Regelkreis n'a pas de valeur.
9. **Les 8 Bedingungen** (« in Ordnung » / « n Fälle »). Elles ne sont pas sur le dessin 2D.
10. **Qui remplace qui** : la Vertretung de chaque profil, « heute abwesend », « Ohne Vertretung ». Aucun trait entre les bâtiments.
11. **Les Fristen à leur place** (5 sortes, 3 Reichweiten, « eigene Frist » ou « Standard »). Une Frist se voit seulement pendant qu'un train passe.
12. **L'état du Netz** : « Das Netz arbeitet automatisch » / « … fragt dich vorher » / « Testbetrieb » / « Pausiert », et le bouton « Automatik pausieren ».
13. **Le Zeitraum** : « Vorwoche », « Diese Woche », « Nächste Woche » et le Zeitregler. Liste seulement.
14. **La phrase avant le Ja** : « n Aktionen laufen von allein · n nach deinem Ja · n bleiben bei dir ». Absente.
15. **Les 10 onglets du Regler** comme entrées visibles. Liste seulement.
16. **« Regelkreis schließt die Lücke »** : le levier proposé, « Hebel starten », et son état (« Läuft », « Wirkt », « Wirkt nicht — nächster Hebel »).
17. **Mein Zwilling, les 4 blocs du jour** : Meine Schritte, Meine Aufträge, Meine Signale, Meine Vertretung. L'angle « Mein Zwilling » montre les Ziele et les Hebel, pas ce qui est chez moi aujourd'hui.
18. **« Jetzt zuerst »** (3 actions au plus) et l'état de chaque Ziel du profil.
19. **« Gewicht der Profile » / « Dein Anteil »**. La hauteur des bâtiments montre autre chose (la charge du catalogue).
20. **Les Stufen 0–3 du Netz** par Ablauf, avec les butées de protection, et **« Eine Skala »** (0–3 à côté de 1–5).
21. **Les Abläufe en cours** : « Läuft gerade », « Probleme », « Heute erledigt ». L'image montre un seul train, et seulement pendant une lecture.
22. **Szenarien et Vergleich** : « Wer fehlt? », A à côté de B, « heute / mit A / mit B ». Liste seulement, aucun résultat dessiné.
23. **La carte « Monat · Soll-Kaskade · Monatsschleife »** : « Das Soll geht herunter » du mois jusqu'à la Schicht.
24. **Les Schwellen-Vorschläge** (« Übernehmen » / « Verwerfen ») et **le Verlauf / Dossier** (qui, quand, vorher → nachher).
25. **Les Josan-Aufträge** : les 18 ordres et leur état (« Vorbereitet », « Wartet auf dein Ja », « Erledigt »).

---

## Ce qui n'a pas pu être déterminé

- **Les noms « Netz-Zentrale » et « Steuerung » comme titres d'écran.** Dans le code, on trouve « Steuerung des Netzes » (`TB/components/NetzSteuerung.jsx:302`), « Einstellungen des Netzes » (`ZR/cockpitFuenf/schalter.js:37`), « Entscheidungen & Abläufe » (`ZR/ablaeufeNeu/schalter.js:37`) et « Tagesberichte · Team ». Le mot « Netz-Zentrale » existe seulement comme famille dans la maquette (`ES:674`). Les tables 15 à 18 suivent les titres du code.
- **Ce qui est vraiment allumé en production.** Presque tout est derrière une clé. L'état des clés ne se lit pas dans le dépôt. Les tables disent ce que le code affiche quand la clé est allumée.
- **Les libellés exacts de cinq cartes du Netz** : Signal-Regler, Signal-Kanal, Signal-Schwelle, Funktion-Regler, Schritt-Steuerung, et la section « Erweitert ». Les fichiers n'ont pas été lus ligne par ligne. Les lignes de la table 16 s'appuient sur les inventaires (E-0394 … E-0398) et sur le nom du fichier.
- **Le nombre d'éléments par famille dans « Alles ».** Il se calcule dans le navigateur (`ES:714-715`). Il n'a pas été compté ici.
- **Les comptes du jour** (« Heute automatisch erledigt », « n Aktionen laufen von allein », absences, Abläufe en cours, Gewicht). Les données de la maquette (`daten.json`, `listen.json`, `stadt.json`) ne les contiennent pas. `A.gewicht()` rend `null`. Pour les dessiner sans inventer un chiffre, il faut « nicht gelesen », ou relancer les agents pour fournir ces données d'exercice.
- **Trois profils sans bâtiment.** `stadt.json` a 15 profils. Le dessin en pose 12 (`ES:19-20`). Teamleiter, Statistiker et Kraftstoff n'ont pas de nœud. Leurs réglages tombent sur la tour (`ES:507-508`). À trancher : les dessiner, ou dire pourquoi ils manquent.
- **Un écart d'unité dans l'app.** La carte « Regelkreis schließt die Lücke » écrit les heures avec « h » (`ZR/q1Konzept/RegelSchleife.jsx:32`). La règle de la maquette est « Std. ». Si on dessine cette carte, il faut écrire « Std. ».
- **Un écart d'inventaire.** `inventar.json` E-0097 classe la tuile « heute selbst erledigt » comme concept. Dans le Leitstand, c'est vrai : il y a 4 tuiles (`ZR/leitstand/ausnahmen.js:117-128`). Mais le même chiffre est programmé et visible ailleurs (cartes Autopilot, section 19). La ligne `kachel.selbst` du catalogue devrait le dire.
