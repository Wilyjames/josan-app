# TRI LOT 12

branches lues 8 / 8 ; fonctions 25 ; EN PROD 25 ; AU 39 0 ; À REPRENDRE 0

PROD = origin/coord/train-ecrans-5 ; TRAIN 39 = origin/a/train39b-1113. Aucune migration dans ce lot (mig=0 sur les 8 branches, aucun fichier supabase/ touché).
Méthode : merge-base avec la prod, diff de la branche, puis grep des noms propres de chaque fonction dans la prod. Tous les fichiers des branches existent dans la prod, souvent plus évolués (jour de Berlin, `anzeigeTag`, textes déplacés dans des fichiers de mots). Les traductions de `src/i18n.auto.js` suivent chaque fonction et ne sont pas comptées à part.

| branche | fonction | verdict | preuve ou description | taille | dépendances | écran |
|---|---|---|---|---|---|---|
| smart-bilanz | Calcul « Was hat Josan verhindert? » (cinq listes : angenommen, verschwunden, vertagt, abgelehnt, geschlossen) | EN PROD | src/lib/smart/bilanz.js:88 `export function bilanzFuer` (la prod a en plus le jour de Berlin) | - | - | - |
| smart-bilanz | Écran BilanzSchirm (+ bilanz.css.txt, textes) | EN PROD | src/modules/smart/components/BilanzSchirm.jsx:36 ; monté par src/modules/smart/components/BilanzWoche.jsx:16 ; textes déplacés dans src/modules/smart/bilanzWorte.js | - | - | - |
| smart-ketten | Chaîne « nouveau chantier » (neuer Auftrag) | EN PROD | src/lib/ketten/neuerAuftrag.js:49 `NEUER_AUFTRAG_KETTE` ; src/lib/ketten/repository.js:125 `AUFGABEN_KETTEN` | - | - | - |
| smart-ketten | Chaîne « entrée d'une personne » (Aufnahme) | EN PROD | src/lib/ketten/aufnahme.js:47 ; src/lib/ketten/repository.js:110 et :136 ; refus src/lib/ketten/repository.js:208 | - | - | - |
| smart-ketten | Chaîne Audit-Probe | EN PROD | src/lib/ketten/auditProbe.js:46 ; src/lib/ketten/repository.js:111 ; refus src/lib/ketten/repository.js:209 | - | - | - |
| smart-ketten | « La porte qui manque » (étape sans geste dans l'app) + textes des étapes | EN PROD | src/lib/ketten/kette.js:139 `OHNE_TUER` ; src/modules/ketten/wortlaut.js:58 et :89 | - | - | - |
| smart-ketten-hosts | Akte : bloc Audit-Probe en chaîne | EN PROD | src/modules/projekte/components/AkteAnsicht.jsx:833-835 | - | - | - |
| smart-ketten-hosts | Akte : « Neue Baustelle aus dem Auftrag » lu depuis la variante rangée | EN PROD | src/modules/projekte/components/AkteAnsicht.jsx:387 et :905 ; src/lib/ketten/neuerAuftrag.js:151 `neuerAuftragAusVarianten` | - | - | - |
| smart-ketten-hosts | Règles Unterkunft non lues : « nicht gelesen » au lieu du défaut | EN PROD | src/lib/ketten/neuerAuftrag.js:90 `regelnGelesen = true` | - | - | - |
| smart-ketten-hosts | Verwaltung : chaîne d'entrée pour une personne non planifiable | EN PROD | src/modules/verwaltung/components/VerwaltungBereich.jsx:996-999 et :1276-1277 | - | - | - |
| smart-ketten-hosts | Bloc commun AufgabenKetteBlock + libellés par chaîne + bouton nommé + pastille « ohne Tür » | EN PROD | src/modules/ketten/components/AufgabenKetteBlock.jsx:101-110 ; src/modules/ketten/aufgabenKetteText.js:19 ; src/modules/ketten/components/ErsatzKetteHost.jsx:61 ; src/modules/ketten/components/ErsatzVorbereiten.jsx:212 | - | - | - |
| smart-lage-ma | Lage du Mitarbeiter (trois horizons, comptes, « keine Quelle » / « nicht gelesen ») — calcul | EN PROD | src/lib/smart/lageMitarbeiter.js:55 `LAGE_HORIZONTE`, :121 `lageMitarbeiter` | - | - | - |
| smart-lage-ma | Lage du Mitarbeiter — écran sur « Heute » du MA | EN PROD | src/modules/smart/components/LageMitarbeiter.jsx:248 ; monté src/legacy/App.jsx:19961 | - | - | - |
| smart-pruefassistent | Paie, Prüfassistent : phrase de tête « Assistent », causes groupées avec responsable, onglets « Nach Ursache / Nach Person » | EN PROD | src/modules/lohn/pruefassistent.js:497 `PRUEF_URSACHE`, :525 `pruefPunkte`, :543 `pruefGruppen`, :573 `beifahrerKopf` ; src/modules/lohn/components/PruefassistentPanel.jsx:133, :187, :195 | - | - | - |
| smart-pruefassistent | Paie, Prüfassistent : mémoire « Kommt wieder » sur les deux mois d'avant | EN PROD | src/modules/lohn/pruefassistent.js:603 `pruefGedaechtnis` ; src/modules/lohn/components/PruefassistentPanel.jsx:317 ; src/modules/lohn/components/LohnBereich.jsx:579 et :1046 `vormonate` | - | - | - |
| smart-pruefassistent | Paie : mois non clôturable à partir du 25 envoyé à la file des tâches (hook) | EN PROD | src/modules/lohn/hooks.js:52 `useLohnVorschauQuellen` ; appelé src/modules/lohn/components/LohnBereich.jsx:725 | - | - | - |
| smart-vorschau | File des décisions : TÜV d'un véhicule qui expire, permis d'un chauffeur planifié non valable | EN PROD | src/lib/entscheidungen.js:722 et :736 ; src/lib/vorschau/fuhrpark.js:36 et :64 ; branché src/modules/fuhrpark/hooks.js:145-146 | - | - | - |
| smart-vorschau | File des décisions : retour de matériel en retard | EN PROD | src/lib/entscheidungen.js:750 ; src/lib/vorschau/material.js:33 ; branché src/modules/material/hooks.js:154 | - | - | - |
| smart-vorschau | File des décisions : mois de paie non clôturable (règle + producteur) | EN PROD | src/lib/entscheidungen.js:758 ; src/lib/vorschau/lohn.js:31 `monatAbschlussQuelle` | - | - | - |
| smart-vorschau | Kompass : phrase « quand c'est réglé » pour les quatre règles | EN PROD | src/lib/kompass.js:118-121 | - | - | - |
| smart-woerterbuch | Wörterbuch de la maison : proposer, accepter, refuser avec motif, résoudre un mot | EN PROD | src/lib/smart/woerterbuch.js:76 `vorschlagen`, :122 `annehmen`, :126 `ablehnen`, :134 `aufloesen`. Écart voulu en prod : seul l'Administrator écrit, proposer compris (src/modules/smart/woerterbuchRepository.js:49-56, migration citée ligne 4) ; la branche disait « proposé par tous » | - | - | - |
| smart-woerterbuch | Écran WoerterbuchSchirm | EN PROD | src/modules/smart/components/WoerterbuchSchirm.jsx:25 ; monté src/legacy/App.jsx:6007 (vue « assistent », admin) | - | - | - |
| p4-korrektur-ln-leistungszeitraum | Contact du chantier avec e-mail (« Name · Tel · Mail »), lu et cliquable | EN PROD | src/modules/ln/management.js:69 `parseAnsprechpartner` (mail compris) ; champ src/legacy/App.jsx:10720 placeholder « Ansprechpartner (Name · Tel · Mail) » ; liens src/modules/ln/components/LnManagementView.jsx:115 | - | - | - |
| p4-korrektur-ln-leistungszeitraum | Le contact appartient à la Baustellenbox : un jour sans contact reprend celui du bloc | EN PROD | src/modules/ln/management.js:112-116 et :207 `parseAnsprechpartner(D.ap) \|\| boxAp` ; :485-487 | - | - | - |
| p4-korrektur-ln-leistungszeitraum | LN-Manager : mention « Kontakt bei fehlendem LN » à côté du contact | EN PROD | src/modules/ln/components/LnManagementView.jsx:601 | - | - | - |
| p4-korrektur-ln-leistungszeitraum | pas de fonction | — | données de démo de src/legacy/App.jsx (contacts fictifs ajoutés) et test src/modules/ln/__tests__/management.test.js ; la branche est un dépôt « WIP/index » (stash) de v2-socle | - | - | - |
| smart-* (toutes) | pas de fonction | — | bancs : src/lib/smart/__tests__/*, src/modules/smart/__tests__/*, src/lib/ketten/__tests__/*, src/modules/ketten/__tests__/*, src/modules/lohn/__tests__/*, src/lib/vorschau/__tests__/*, src/lib/__tests__/* (d1, menue-305), src/modules/koordination/__tests__/d4-* | - | - | - |
