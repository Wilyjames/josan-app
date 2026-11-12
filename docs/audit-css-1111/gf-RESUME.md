# AUDIT CSS 1111 — profil GF (Geschäftsführung) — RÉSUMÉ

Base d'audit : `a14a223f9b + PATCH-App.jsx (arbre)` (prod 33 @8ccb1e3112 + têtes livrées fusionnées localement + PATCH-App.jsx dans l'arbre). Généré 2026-11-12T07:36:27.860Z.
Matrice : 121 cases d'écran × 10 largeurs (320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920) × 2 thèmes (dunkel, hell). Tactile simulé ≤ 1180 px, souris au-delà.
MESURE SEULE : rien n'est corrigé ici.

## 1. Couverture

| | |
|---|---|
| cases totales | **2420** |
| cases passées | **2378** (98.3 %) |
| cases en erreur | **0** |
| cases manquantes | **42** — *sans objet, voir §1.1* |
| cases sans défaut | 913 |
| cases avec au moins un défaut | **1465** (61.6 % des passées) |
| défauts relevés (toutes cases) | 13252 |

### 1.1 Les 42 cases « manquantes » n'ont rien à mesurer

Ce sont les **7 onglets de `fuel` aux 3 largeurs souris × 2 thèmes**. Ce n'est pas un effet de largeur mais du POINTEUR : instrument dédié (`onglets-largeur.mjs`, sous vitest, piège à 0), même écran, 1180/1280/1440/1920 —

| pointeur | onglets peints / dans le DOM |
|---|---|
| tactile (`hasTouch`) | **9 / 9**, à toutes les largeurs |
| souris | **2 / 9**, à toutes les largeurs — les 7 autres sont dans le DOM, non peints |

Cause : barre d'onglets **à deux niveaux**. `src/modules/kraftstoff/components/KraftstoffLeitstand.jsx:138-146` donne un `data-gruppe` à chacun des 9 boutons `role="tab"` ; `src/styles/modulPremium.js:117` pose `.kf-lt[data-kf-gruppe="…"]>.kf-reiter>button[data-gruppe]:not([data-gruppe="…"]){display:none}`. Au pointeur fin, seul le groupe actif est peint.

**Au pointeur fin, ces 7 onglets ne sont pas peints : il n'y a rien à mesurer.** La couverture de ce qui EXISTE est donc 2378/2378 (100 %). Le même motif existe pour `ln` (`src/styles/lnModul.js:24-28`, 5 groupes) : `--onglets` énumère à une seule largeur de base et ne clique jamais le groupe, donc les profils qui ont `fuel` et `ln` (dispo, buero, admin) ont le même angle mort. Signalé au chef.

## 2. Défauts par critère

| critère | occurrences | cases touchées | familles (critère+sélecteur) |
|---|---|---|---|
| **cible<44 souris** | 8092 | 684 | 287 |
| **cible<44 tactile** | 1824 | 452 | 159 |
| **var-non-definie** | 1688 | 422 | 4 |
| **contraste** | 991 | 274 | 32 |
| **texte-deborde** | 642 | 276 | 37 |
| **sombre-casse** | 9 | 8 | 2 |
| **chevauchement** | 6 | 2 | 2 |

## 3. Les 15 défauts les plus répandus

Un « défaut » = un couple (critère, sélecteur). « cases » = nombre de cases (écran × largeur × thème) où il apparaît.

| # | critère | sélecteur | pire mesure | cases | écrans | largeurs | thèmes | porteur probable | vérifié à l'œil |
|---|---|---|---|---|---|---|---|---|---|
| 1 | cible<44 souris | `button[data-anker="nav.faden-gruppe"].nav-faden-teil` | « Qualitätsmanagement » 124x18 (souris) | **676** | 113 | 1280,1440,1920 | dunkel,hell | src/modules/navigation/NavFaden.jsx, src/styles.js | confirmé — confirmé — boîte mesurée 124×17,8 à 1280/dunkel, padding 2px 4px, aucun ::before/::after absolu, parent `li` de même hauteur : rien ne rattrape la zone. Photo : fil d'Ariane « Qualitätsmanagement › Abweichungen & Maßnahmen » |
| 2 | cible<44 souris | `button[data-anker="nav.favorit"].nav-faden-stern` | « ☆ » 28x18 (souris) | **676** | 113 | 1280,1440,1920 | dunkel,hell | src/modules/navigation/NavFaden.jsx | confirmé — confirmé — 28×17,8, min-width 28px et aucune min-height, pas de pseudo-élément : l'étoile ☆ du fil d'Ariane est la plus petite cible de l'écran |
| 3 | var-non-definie | `--slate` | sans repli : .fuss-fremd ‹inline› | **422** | 109 | 320,1280 | dunkel,hell | — — **corrigé par m3/css-styles-1111 (non fondu)** | confirmé — confirmé — aucune définition dans l'arbre mesuré. CORRIGÉ sur m3/css-styles-1111 (non fondu) : l'usage y est tombé de 1 à 0 |
| 4 | var-non-definie | `--t-basis` | sans repli : .ze-abr-vor b, .ze-abr-end b ‹inline› | **422** | 109 | 320,1280 | dunkel,hell | — — **corrigé par m3/css-styles-1111 (non fondu)** | confirmé — confirmé — aucune définition dans l'arbre mesuré. CORRIGÉ sur m3/css-styles-1111 (non fondu) : usage de 1 à 0 |
| 5 | var-non-definie | `--line-soft` | sans repli : .vb-kopf:hover ‹inline› | **422** | 109 | 320,1280 | dunkel,hell | — — **corrigé par m3/css-styles-1111 (non fondu)** | confirmé — confirmé — aucune définition. ATTENTION : PAS entièrement corrigé par m3/css-styles-1111 — l'usage y passe de 6 à 3, et les 3 restants sont vivants : src/modules/smart/verbunden.css.txt l.45, 76, 91 (.vb-kopf:hover, .vb-geh:hover, border-top). RESTE OUVERT |
| 6 | var-non-definie | `--st-err` | sans repli : .macontent:not([data-ma-tab="heute"]):not([data-ma-tab="plan"]) .cak-ic.ton-kraftstoff ‹inline› | **422** | 109 | 320,1280 | dunkel,hell | — — **corrigé par m3/css-styles-1111 (non fondu)** | confirmé — confirmé — aucune définition dans l'arbre mesuré. CORRIGÉ sur m3/css-styles-1111 : la seule occurrence restante est le banc qui ASSERTE son absence (faute-css-divers-browser.test.js:102) |
| 7 | cible<44 souris | `button[data-anker="nav.link-kopieren"].nav-faden-link` | « 🔗Link kopieren » 97x18 (souris) | **308** | 112 | 1280,1440,1920 | dunkel,hell | src/modules/navigation/NavFaden.jsx | confirmé — confirmé — 97×17,8, même barre, même absence de zone ::after |
| 8 | cible<44 souris | `div.fsearch.msuche > div.fsearch-bar > input` | « Abwesenheiten durchsuchen » 1025x34 (souris) | **200** | 34 | 1280,1440,1920 | dunkel,hell | src/legacy/App.jsx, src/modules/datencenter/datencenterZiele.css | confirmé — confirmé — 1025×34, min-height 34px posée en dur : large mais trop basse de 10px. Le manque est vertical seulement |
| 9 | cible<44 tactile | `div.kf-lt > div.warn-gross > button.linkbtn` | « → Belege & Konten » 108x19 (tactile) | **140** | 10 | 320,360,390,412,768,820,1180 | dunkel,hell | src/components/SignaturPad.jsx, src/legacy/App.jsx | confirmé — confirmé — 119,4×20,8 à 320/dunkel ; min-width 44px EST posée, min-height reste 0 : la règle n'a été appliquée qu'en largeur. Photo : lien « → Belege & Konten » dans l'encadré d'alerte |
| 10 | cible<44 souris | `button[data-anker="nav.faden-schirm"].nav-faden-teil` | « Wochenbilanz » 83x18 (souris) | **126** | 21 | 1280,1440,1920 | dunkel,hell | src/modules/navigation/NavFaden.jsx, src/styles.js | confirmé — confirmé — 83×17,8, même composant que #1 |
| 11 | cible<44 souris | `button[data-anker="zentrale.planung.quartal"].zentrale-glied` | « Wochen-ÜbersichtMehrere Wochen auf einen » 132x34 (souris) | **120** | 20 | 1280,1440,1920 | dunkel,hell | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx | (hors des 10 vérifiés) |
| 12 | cible<44 souris | `button[data-anker="zentrale.planung.notation"].zentrale-glied` | « Notation & StellungnahmeNotationen und S » 172x34 (souris) | **120** | 20 | 1280,1440,1920 | dunkel,hell | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx | (hors des 10 vérifiés) |
| 13 | cible<44 souris | `button[data-anker="zentrale.planung.cockpit"].zentrale-glied` | « CockpitDer Tag auf einen Blick: Einsätze » 65x34 (souris) | **120** | 20 | 1280,1440,1920 | dunkel,hell | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx | (hors des 10 vérifiés) |
| 14 | cible<44 souris | `button[data-anker="zentrale.planung.bilanz"].zentrale-glied` | « WochenbilanzWas die Woche ergeben hat. » 105x34 (souris) | **120** | 20 | 1280,1440,1920 | dunkel,hell | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx | (hors des 10 vérifiés) |
| 15 | cible<44 souris | `button[data-anker="zentrale.personal.schulungen"].zentrale-glied` | « SchulungenSchulungen und [masqué]en. » 92x34 (souris) | **114** | 19 | 1280,1440,1920 | dunkel,hell | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx | (hors des 10 vérifiés) |

## 4. Écrans, onglets et modales mesurés

### 4.1 Écrans du menu latéral (66)

`abweichungen` · `abwesenheiten` · `antr` · `assistent` · `auditmappe` · `berichte` · `bestaetigungen` · `bilanz` · `cockpit` · `datencenter` · `defizit` · `dokumentation` · `dokumente` · `durchfuehrung` · `entscheidungen` · `fahrgemeinschaft` · `finanzen` · `fuel` · `fzadac` · `fzereignis` · `fzfahrten` · `fzfuehrerschein` · `fzkosten` · `fzliste` · `fzpostfach` · `fzprotokoll` · `fzversicherung` · `fzwartung` · `fzzuord` · `gfcockpit` · `konto` · `koord` · `kosten` · `lage` · `ln` · `loehne` · `lohn` · `lohnauto` · `lohnmonat` · `material` · `matverfolgung` · `medizinisch` · `monat` · `notation` · `plan` · `postfach` · `projekte` · `psakleidung` · `qmcockpit` · `quartal` · `rentab` · `schulungen` · `showroom` · `speicher` · `stamm` · `statkosten` · `statzuord` · `todos` · `todosall` · `ueberwachung` · `unbest` · `unterkunft` · `urlaubverw` · `verlauf` · `wa` · `ziele`

### 4.2 Onglets internes (43)

`abwesenheiten›👥 Übersicht` · `abwesenheiten›🕐 Zeiterfassung` · `datencenter›Dokumente` · `datencenter›Dossiers` · `datencenter›Zu klären` · `dokumente›100 SI` · `dokumente›150 SA` · `dokumente›175 SA W` · `dokumente›200 HELFER` · `dokumente›225 ARB W` · `dokumente›250 BAE` · `dokumente›275 MO LF` · `dokumente›300 SAS` · `dokumente›325 BÜP` · `dokumente›350 HBÜP` · `dokumente›375 HIB` · `dokumente›400 ATWS BED` · `dokumente›425 WS HFE` · `durchfuehrung›✅ Durchführungs-Board` · `durchfuehrung›🕐 Zeiterfassung` · `fuel›Σ Bericht` · `fuel›↩ Rückzahlungen` · `fuel›⇄ Ausgabe · Rückgabe` · `fuel›⚙ Einstellungen` · `fuel›⛽ Anfragen` · `fuel›📈 Verbrauch` · `fuel›🛠 Zuordnung` · `fuel›🧭 Navigation` · `fuel›🧾 Belege & Konten` · `fzzuord›Bedarf` · `fzzuord›Wochenrückblick` · `lage›Diese Woche` · `lage›Dieser Monat` · `lage›Heute` · `lage›KW 46` · `lage›Ohne Datum` · `lage›Später` · `lohnauto›Nach Person` · `lohnauto›Nach Ursache` · `postfach›Deckung` · `postfach›Eingang` · `postfach›Nach Zeitraum` · `postfach›Zu tun`

### 4.3 Modales et tiroirs (12)

`assistent⧉[masqué] öffnen` · `datencenter⧉Bitte wählen▾` · `datencenter⧉ⓘ Details` · `datencenter⧉● Neu▾` · `datencenter⧉◐ In Bearbeitung▾` · `datencenter⧉✎ Bearbeiten` · `fzpostfach⧉📮 Postfach öffnen` · `konto⧉🔑 Passwort ändern` · `lohnmonat⧉DATEV-Export` · `plan⧉Plan an alle senden (4)` · `postfach⧉📎 öffnen` · `wa⧉📨 Plan an alle senden`

## 5. Lecture

Le détail case par case, défaut par défaut, est dans `gf.json` (champ `cases`). Chaque case y figure, même vide (`statut: "ok"`) et même en erreur.

## 6. Masquage des noms et de la paie

`src/lib/demoData.js` l. 369-374 le dit : seules les adresses et les numéros ont été rendus fictifs en août, **les NOMS sont restés** — ce sont ceux de vrais collègues. Ils apparaissent bien dans les textes relevés.

Ce fichier est passé par le masqueur commun (`scripts/m3-css/masquer.mjs`, M3.audit-admin) : **748 mesures d'écran de paie** masquées en entier, **627 textes** porteurs d'un nom ou d'un contact, **1 nom d'écran** renommé ; 128 noms relus dans `src/lib` de l'arbre mesuré. Sélecteurs et mesures chiffrées intacts.

Deux portes, toutes deux passées sur ce qui compte :

| porte | verdict |
|---|---|
| `scripts/m3-css/porte.mjs` (commune) | **code 0** — 0 nom, 0 contact, 0 texte de paie en clair |
| contrôle propre à ce poste (liste par clefs de personne, 44 personnes, sous-chaîne sur le fichier entier) | **0 forme entière de nom**, **0 texte de paie en clair** |

Le contrôle propre lève en plus 402 alertes sur des **moitiés** de clefs ; elles ont été examinées une par une et sont **toutes du bruit**, aucune n'est un nom :

| forme | n | d'où elle vient | ce qu'elle touche réellement |
|---|---|---|---|
| `eins` | 280 | clef de banc `probe-eins` | « s**eins**atz », « **Eins**tellungen » |
| `berg` | 100 | `tom-berg` | « Ü**berg**abe-Protokolle » |
| `andere` | 8 | `probe-andere` | « **Andere** Baustelle wählen » |
| `mann` | 8 | moitiés de `…-hellmann`, `…-bornemann` | « **Mann**heim Rbf » (une gare) |
| `neuer` | 6 | `neuer-mann` | « **Neuer** Chat » |

Masquer ces moitiés aurait abîmé 402 textes de mesure sans protéger personne. Un filet supplémentaire (recherche de toute suite « Mot Mot » capitalisée hors liste) rend 15 suites, **toutes des libellés allemands ordinaires** (`Diese Eintragung`, `Neues Projekt`, `Mein Konto`…), **aucun nom de personne**.

## 7. Trois choses à savoir pour lire les chiffres

1. **`var-non-definie` n'est relevée qu'à la première largeur de chaque passe** (`vars: breite === breiten[0]` dans la sonde). La mesure ayant été découpée en lots, « première largeur » vaut 320 (tactile) et 1280 (souris) : le total de 1 688 est donc un artefact de cette règle, pas une mesure de propagation. Ce qui compte est le nombre de **familles** : 4.
2. **`cible<44` est comptée à part tactile / souris** (décision du chef, 12.11) : la mesure reste à 44 partout (Wortlaut 185), mais le doigt et la souris ne se corrigent pas de la même façon. L'écart est net : l'immense majorité des cibles fines sort aux largeurs souris, parce que les barres denses (fil d'Ariane, bandeau de centrale) n'y sont peintes qu'à ces largeurs.
3. **Les deux calques globaux ne sont mesurés qu'une fois.** La découverte a trouvé 126 ouvertures de calque sur 66 écrans, mais `Passwort ändern` et le tiroir `Josan` sont le MÊME calque, atteignable depuis l'en-tête de tous les écrans. Les mesurer 66 fois aurait doublé l'audit sans rien apprendre : ils figurent une fois, sur leur écran naturel (`konto`, `assistent`). Les 10 autres sont propres à leur écran.
