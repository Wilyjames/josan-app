# AUDIT CSS 1111 — profil GF (Geschäftsführung) — RÉSUMÉ

Base d'audit : `a14a223f9b + PATCH-App.jsx (arbre)` (prod 33 @8ccb1e3112 + têtes livrées fusionnées localement + PATCH-App.jsx dans l'arbre). Généré 2026-11-12T08:01:17.601Z.
Matrice : 146 cases d'écran × 10 largeurs (320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920) × 2 thèmes (dunkel, hell). Tactile simulé ≤ 1180 px, souris au-delà.
MESURE SEULE : rien n'est corrigé ici.

## 1. Couverture

| | |
|---|---|
| cases totales | **2920** |
| cases passées | **2920** (100.0 %) |
| cases en erreur | **0** |
| cases manquantes | **0** |
| cases sans défaut | 1025 |
| cases avec au moins un défaut | **1895** (64.9 % des passées) |
| défauts relevés (toutes cases) | 17989 |

## 2. Défauts par critère

| critère | occurrences | cases touchées | familles (critère+sélecteur) |
|---|---|---|---|
| **cible<44 souris** | 10200 | 876 | 318 |
| **cible<44 tactile** | 2751 | 562 | 200 |
| **var-non-definie** | 2144 | 536 | 4 |
| **contraste** | 1560 | 378 | 47 |
| **texte-deborde** | 1256 | 530 | 43 |
| **chevauchement** | 60 | 20 | 3 |
| **sombre-casse** | 9 | 8 | 2 |
| **sticky-transparent** | 8 | 8 | 1 |
| **cls** | 1 | 1 | 1 |

## 3. Les 15 défauts les plus répandus

Un « défaut » = un couple (critère, sélecteur). « cases » = nombre de cases (écran × largeur × thème) où il apparaît.

| # | critère | sélecteur | pire mesure | cases | écrans | largeurs | thèmes | porteur probable | vérifié à l'œil |
|---|---|---|---|---|---|---|---|---|---|
| 1 | cible<44 souris | `button[data-anker="nav.faden-gruppe"].nav-faden-teil` | « Qualitätsmanagement » 124x18 (souris) | **868** | 145 | 1280,1440,1920 | dunkel,hell | src/modules/navigation/NavFaden.jsx, src/styles.js | confirmé — confirmé — boîte 124×17,8 à 1280/dunkel, padding 2px 4px, AUCUN ::before/::after absolu, parent `li` de même hauteur : rien ne rattrape la zone. Photo : fil d'Ariane « Qualitätsmanagement › Abweichungen & Maßnahmen » |
| 2 | cible<44 souris | `button[data-anker="nav.favorit"].nav-faden-stern` | « ☆ » 28x18 (souris) | **868** | 145 | 1280,1440,1920 | dunkel,hell | src/modules/navigation/NavFaden.jsx | confirmé — confirmé — 28×17,8, min-width 28px et aucune min-height, pas de pseudo-élément : l'étoile ☆ du fil d'Ariane est la plus petite cible de l'écran |
| 3 | var-non-definie | `--slate` | sans repli : .fuss-fremd ‹inline› | **536** | 134 | 320,1280 | dunkel,hell | — — **corrigé par m3/css-styles-1111 (non fondu)** | confirmé — confirmé — aucune définition dans l'arbre mesuré. CORRIGÉ sur m3/css-styles-1111 (non fondu) : l'usage y est tombé de 1 à 0 |
| 4 | var-non-definie | `--t-basis` | sans repli : .ze-abr-vor b, .ze-abr-end b ‹inline› | **536** | 134 | 320,1280 | dunkel,hell | — — **corrigé par m3/css-styles-1111 (non fondu)** | confirmé — confirmé — aucune définition dans l'arbre mesuré. CORRIGÉ sur m3/css-styles-1111 (non fondu) : usage de 1 à 0 |
| 5 | var-non-definie | `--line-soft` | sans repli : .vb-kopf:hover ‹inline› | **536** | 134 | 320,1280 | dunkel,hell | — — **corrigé par m3/css-styles-1111 (non fondu)** | confirmé — confirmé — aucune définition. ATTENTION : PAS entièrement corrigé par m3/css-styles-1111 — l'usage y passe de 6 à 3, et les 3 restants sont vivants : src/modules/smart/verbunden.css.txt l.45, 76, 91 (.vb-kopf:hover, .vb-geh:hover, border-top). RESTE OUVERT |
| 6 | var-non-definie | `--st-err` | sans repli : .macontent:not([data-ma-tab="heute"]):not([data-ma-tab="plan"]) .cak-ic.ton-kraftstoff ‹inline› | **536** | 134 | 320,1280 | dunkel,hell | — — **corrigé par m3/css-styles-1111 (non fondu)** | confirmé — confirmé — aucune définition dans l'arbre mesuré. CORRIGÉ sur m3/css-styles-1111 : la seule occurrence restante est le banc qui ASSERTE son absence (faute-css-divers-browser.test.js:102) |
| 7 | cible<44 souris | `button[data-anker="nav.link-kopieren"].nav-faden-link` | « 🔗Link kopieren » 97x18 (souris) | **480** | 144 | 1280,1440,1920 | dunkel,hell | src/modules/navigation/NavFaden.jsx | confirmé — confirmé — 97×17,8, même barre, même absence de zone ::after |
| 8 | cible<44 souris | `div.fsearch.msuche > div.fsearch-bar > input` | « Abwesenheiten durchsuchen » 1025x34 (souris) | **338** | 57 | 1280,1440,1920 | dunkel,hell | src/legacy/App.jsx, src/modules/datencenter/datencenterZiele.css | confirmé — confirmé — 1025×34, min-height 34px posée en dur : large mais trop basse de 10px. Le manque est vertical seulement |
| 9 | cible<44 souris | `button[data-anker="nav.faden-schirm"].nav-faden-teil` | « Wochenbilanz » 83x18 (souris) | **288** | 48 | 1280,1440,1920 | dunkel,hell | src/modules/navigation/NavFaden.jsx, src/styles.js | confirmé — confirmé — 83×17,8, même composant que #1 |
| 10 | texte-deborde | `div[data-anker="einsatzleiter-plan-semaine-naviguer"].wp > button` | « ‹ » +6px (boite) | **246** | 41 | 1280,1440,1920 | dunkel,hell | src/legacy/App.jsx | **faux positif** — FAUX POSITIF — le glyphe « ‹ » est plus large de 6px que la boîte de CONTENU d'un bouton de 32×32 à padding 1px 6px, mais `overflow` est `visible` : rien n'est coupé, rien n'est masqué, le chevron est centré et entièrement lisible (photo : navigateur de semaine « ‹ KW 46 · 09.11-15.11.26 ▾ › »). La cible réelle est d'ailleurs 44×44 par un ::after absolu — le bouton est CONFORME. Le critère vise un texte coupé ou qui déborde visiblement de son conteneur ; ici il déborde dans son propre padding, ce à quoi sert le padding |
| 11 | cible<44 souris | `button[data-anker="zentrale.planung.quartal"].zentrale-glied` | « Wochen-ÜbersichtMehrere Wochen auf einen » 132x34 (souris) | **144** | 24 | 1280,1440,1920 | dunkel,hell | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx | (hors des 10 vérifiés) |
| 12 | cible<44 souris | `button[data-anker="zentrale.planung.notation"].zentrale-glied` | « Notation & StellungnahmeNotationen und S » 172x34 (souris) | **144** | 24 | 1280,1440,1920 | dunkel,hell | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx | (hors des 10 vérifiés) |
| 13 | cible<44 souris | `button[data-anker="zentrale.planung.cockpit"].zentrale-glied` | « CockpitDer Tag auf einen Blick: Einsätze » 65x34 (souris) | **144** | 24 | 1280,1440,1920 | dunkel,hell | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx | (hors des 10 vérifiés) |
| 14 | cible<44 souris | `button[data-anker="zentrale.planung.bilanz"].zentrale-glied` | « WochenbilanzWas die Woche ergeben hat. » 105x34 (souris) | **144** | 24 | 1280,1440,1920 | dunkel,hell | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx | (hors des 10 vérifiés) |
| 15 | cible<44 tactile | `div.kf-lt > div.warn-gross > button.linkbtn` | « → Belege & Konten » 108x19 (tactile) | **140** | 10 | 320,360,390,412,768,820,1180 | dunkel,hell | src/components/SignaturPad.jsx, src/legacy/App.jsx | confirmé — confirmé — 119,4×20,8 à 320/dunkel ; min-width 44px EST posée, min-height reste 0 : la règle n'a été appliquée qu'en largeur. Photo : lien « → Belege & Konten » dans l'encadré d'alerte |

## 4. Écrans, onglets et modales mesurés

### 4.1 Écrans du menu latéral (66)

`abweichungen` · `abwesenheiten` · `antr` · `assistent` · `auditmappe` · `berichte` · `bestaetigungen` · `bilanz` · `cockpit` · `datencenter` · `defizit` · `dokumentation` · `dokumente` · `durchfuehrung` · `entscheidungen` · `fahrgemeinschaft` · `finanzen` · `fuel` · `fzadac` · `fzereignis` · `fzfahrten` · `fzfuehrerschein` · `fzkosten` · `fzliste` · `fzpostfach` · `fzprotokoll` · `fzversicherung` · `fzwartung` · `fzzuord` · `gfcockpit` · `konto` · `koord` · `kosten` · `lage` · `ln` · `loehne` · `lohn` · `lohnauto` · `lohnmonat` · `material` · `matverfolgung` · `medizinisch` · `monat` · `notation` · `plan` · `postfach` · `projekte` · `psakleidung` · `qmcockpit` · `quartal` · `rentab` · `schulungen` · `showroom` · `speicher` · `stamm` · `statkosten` · `statzuord` · `todos` · `todosall` · `ueberwachung` · `unbest` · `unterkunft` · `urlaubverw` · `verlauf` · `wa` · `ziele`

### 4.2 Onglets internes (68)

`abwesenheiten›👥 Übersicht` · `abwesenheiten›🕐 Zeiterfassung` · `assistent›Aufträge` · `assistent›Favoriten` · `assistent›Heute` · `assistent›Unterhaltung` · `assistent›Verlauf` · `datencenter›Dokumente` · `datencenter›Dossiers` · `datencenter›Zu klären` · `dokumente›100 SI` · `dokumente›150 SA` · `dokumente›175 SA W` · `dokumente›200 HELFER` · `dokumente›225 ARB W` · `dokumente›250 BAE` · `dokumente›275 MO LF` · `dokumente›300 SAS` · `dokumente›325 BÜP` · `dokumente›350 HBÜP` · `dokumente›375 HIB` · `dokumente›400 ATWS BED` · `dokumente›425 WS HFE` · `durchfuehrung›✅ Durchführungs-Board` · `durchfuehrung›🕐 Zeiterfassung` · `fuel›Σ Bericht` · `fuel›↩ Rückzahlungen` · `fuel›⇄ Ausgabe · Rückgabe` · `fuel›⚙ Einstellungen` · `fuel›⛽ Anfragen` · `fuel›📈 Verbrauch` · `fuel›🛠 Zuordnung` · `fuel›🧭 Navigation` · `fuel›🧾 Belege & Konten` · `fzzuord›Bedarf` · `fzzuord›Wochenrückblick` · `lage›Diese Woche` · `lage›Dieser Monat` · `lage›Heute` · `lage›KW 46` · `lage›Ohne Datum` · `lage›Später` · `ln›LN-Dossier` · `ln›LNW-Vorbereitung` · `ln›Nach Tag` · `ln›Ohne LN (Zeitraum)` · `ln›Postfach` · `ln›Präsenz` · `ln›Rechnungen` · `ln›[masqué]-Qualität` · `ln›⇄ Ausgabe · Rückgabe +2 in and` · `lohnauto›Nach Person` · `lohnauto›Nach Ursache` · `material›Bestand & Radar` · `material›Material-Lage mit Verbrauch` · `material›Verlauf` · `material›Woche (bearbeiten)` · `material›⚖️ Lager-Abgleich` · `material›📄 Mietmaterial` · `material›📉 Lage & Analyse` · `plan›Einstellungen` · `plan›Vergleich` · `plan›Vorschlag` · `plan›Zu tun` · `postfach›Deckung` · `postfach›Eingang` · `postfach›Nach Zeitraum` · `postfach›Zu tun`

### 4.3 Modales et tiroirs (12)

`assistent⧉[masqué] öffnen` · `datencenter⧉Bitte wählen▾` · `datencenter⧉ⓘ Details` · `datencenter⧉● Neu▾` · `datencenter⧉◐ In Bearbeitung▾` · `datencenter⧉✎ Bearbeiten` · `fzpostfach⧉📮 Postfach öffnen` · `konto⧉🔑 Passwort ändern` · `lohnmonat⧉DATEV-Export` · `plan⧉Plan an alle senden (4)` · `postfach⧉📎 öffnen` · `wa⧉📨 Plan an alle senden`

## 5. Lecture

Le détail case par case, défaut par défaut, est dans `gf.json` (champ `cases`). Chaque case y figure, même vide (`statut: "ok"`) et même en erreur.

## 6. Masquage des noms et de la paie

`src/lib/demoData.js` l. 369-374 le dit : seules les adresses et les numéros ont été rendus fictifs en août, **les NOMS sont restés** — ce sont ceux de vrais collègues, et ils apparaissent bien dans les textes relevés.

Masqueur commun (`scripts/m3-css/masquer.mjs`) : **767 mesures d'écran de paie** masquées en entier, **967 textes** porteurs d'un nom ou d'un contact, **2 noms d'écran** renommés ; 128 noms relus dans `src/lib` de l'arbre mesuré. Sélecteurs et mesures chiffrées intacts.

| porte | verdict |
|---|---|
| `porte.mjs` sur le JSON | **code 0** — 0 nom, 0 contact, 0 texte de paie en clair |
| `porte.mjs --texte` sur ce RÉSUMÉ et sur le RAPPORT | **code 0** |
| second avis propre au poste (liste par clefs de personne, 44 personnes, sous-chaîne sur le fichier entier) | **0 forme entière de nom** |

Le second avis lève en plus 494 alertes sur des **moitiés** de clefs ; examinées une par une, **toutes du bruit**, aucune n'est un nom :

| forme | n | d'où elle vient | ce qu'elle touche |
|---|---|---|---|
| `eins` | 310 | clef de banc `probe-eins` | « s**eins**atz », « **Eins**tellungen » |
| `berg` | 100 | `tom-berg` | « Ü**berg**abe-Protokolle » |
| `andere` | 62 | `probe-andere` | « **Andere** Baustelle wählen » |
| `mann` | 16 | moitiés de `…-hellmann`, `…-bornemann` | « **Mann**heim Rbf » — une gare |
| `neuer` | 6 | `neuer-mann` | « **Neuer** Chat » |

Les masquer aurait abîmé 494 textes de mesure sans protéger personne. Un filet supplémentaire (toute suite « Mot Mot » capitalisée hors liste) rend 17 suites, **toutes des libellés allemands ordinaires**, aucun nom.

## 7. Quatre choses à savoir pour lire les chiffres

1. **`var-non-definie` n'est relevée qu'à la PREMIÈRE largeur de chaque passe** (`vars: breite === breiten[0]`). Le compte vaut donc *variables × passes*, **ce n'est pas une mesure de propagation**. Ce qui compte est le nombre de familles : **4**.
2. **`cible<44` est comptée à part tactile / souris.** La mesure reste à 44 partout (Wortlaut 185), mais le doigt et la souris ne se corrigent pas de la même façon. L'écart est net : l'essentiel des cibles fines sort aux largeurs souris, parce que les barres denses (fil d'Ariane, bandeau de centrale) n'y sont peintes qu'à ces largeurs.
3. **Les deux calques globaux ne sont mesurés qu'une fois.** La découverte a trouvé 126 ouvertures de calque sur 66 écrans, mais `Passwort ändern` et le tiroir de l'assistant sont le MÊME calque, atteignable depuis l'en-tête de tous les écrans. Les mesurer 66 fois aurait doublé l'audit sans rien apprendre : ils figurent une fois, sur leur écran naturel (`konto`, `assistent`). Les 10 autres sont propres à leur écran.
4. **Cette mesure est la seconde.** Une première passe (sonde antérieure à @5ddac4a119) ne voyait ni les bandes de « Reiter » sans `role="tab"`, ni les onglets masqués porteurs de `data-gruppe`. Elle rendait 109 cases-écran et 42 cases manquantes sur `fuel`. J'avais conclu « sans objet » : **c'était faux** — au pointeur fin ces onglets sont atteignables en cliquant leur groupe, donc un utilisateur souris les voit. Le chef a tranché, l'outil a été corrigé, et la passe refaite rend **146 cases-écran et 0 manquante**. Les sous-écrans qui manquaient : `ln›` 9, `assistent›` 5, `plan›` 4, et `fuel›` 9 désormais mesurés des deux côtés.
