# AUDIT — CONFIRMATION AVANT L'IRRÉVERSIBLE & TUILES QUI S'OUVRENT
## 04.09.2026 · branche v2-socle · lecture seule (aucune écriture dans src/)

Les deux règles de le propriétaire du 04.09.2026, 13 h 30 :

> **(1)** « Avant d'effacer quelque chose, on doit pouvoir demander à la personne
> si elle est sûre ; avant un acte qui peut être très important, on doit demander
> si elle est sûre **et dire que c'est irréversible**. »
>
> **(2)** « Vérifier toutes les tuiles de toute l'app : si c'est cliquable,
> ouvrable, etc. »

Six auditeurs ont balayé les 28 modules + `src/legacy/App.jsx`. Ce document
consolide, **vérifie par sondage** et **normalise** leurs relevés.

**Chiffres : A = 79 gestes (39 sans aucune confirmation, 40 sans la phrase) ·
B = 0 · C = 19 tuiles muettes · D = 46 gestes tenus.**

---

## 0. CE QU'IL FAUT SAVOIR AVANT DE CORRIGER (lu dans le code, pas supposé)

### 0.1 `gefahr` absent ≠ boîte blanche

`src/components/FrageHost.jsx:42` :

```js
gefahr={aktuelle.gefahr !== false}
```

**Un `frage()` qui n'écrit pas `gefahr` s'affiche QUAND MÊME en rouge.**
Seul un `gefahr: false` **explicite** désarme le rouge. Trois auditeurs sur six
ont compté « frage sans gefahr » comme un manque : au sens de ce que la personne
VOIT à l'écran, ce n'en est pas un.

**Normalisation retenue dans tout ce document :**

| relevé brut | reclassé en |
|---|---|
| `frage()` sans clé `gefahr`, phrase d'irréversibilité présente | **TENU** (§D) |
| `frage()` sans clé `gefahr`, phrase absente | **A2** — il manque la phrase, pas le rouge |
| `gefahr: false` explicite sur un acte grave | **A2** — vrai manque |
| aucun `frage()` du tout | **A1** |

Aucun `gefahr: false` posé sur un acte réellement grave n'a été trouvé dans toute
l'app. Le seul `gefahr: false` sur une porte lourde est `clearCache`
(`App.jsx:7622`), et son propre texte dit qu'aucune donnée de la base n'est perdue :
justifié.

### 0.2 Les trois phrases qui valent « irréversible »

`unwiderruflich` · `kann nicht rückgängig gemacht werden` · `endgültig`.

Elles n'existent aujourd'hui qu'à **cinq** endroits dans toute l'app :
`App.jsx:7592` (freigebenWoche), `App.jsx:9943` (deleteAcc/dispo),
`DiagnoseView.jsx:491` (protokolleLeeren, « Endgültig leeren »),
`GfCockpit.jsx:462` (« Dieser Schritt ist unwiderruflich. »),
`TodoEcke.jsx:217` (« Die Aufgabe wird endgültig entfernt. »).

**Constat structurel :** les actes les PLUS lourds de l'app (fermer un mois de
paie, libérer un salaire, effacer toute la planification, effacer une Baustelle
entière, le Werksreset) n'ont PAS cette phrase, alors que des suppressions
mineures l'ont. La convention existe — elle n'a simplement jamais été appliquée
là où elle compte.

### 0.3 Où sont les vraies corbeilles

Cinq portes seulement mettent au Papierkorb au lieu de détruire :
`fahrgemeinschaftRepository` (Fahrt), `dateienRepository` (Foto),
`lnManagementRepository.dateiLoeschen` (LN-Datei), `statistikRepository`
(Kostenposition), `verwaltungRepository` (Dokumenttyp, Schulung, Kostenposition,
PSA). **Tout le reste détruit pour de bon** — en particulier `fp.loeschen`
(Fahrzeug) et `unterkunftRepository.loeschen` (Unterkunft), qui n'ont AUCUNE
trace de corbeille dans leur repository.

---

## A. ACTES IRRÉVERSIBLES SANS CONFIRMATION SUFFISANTE

**A1 = aucun `frage()` du tout · A2 = `frage()` posé, phrase d'irréversibilité absente.**
L'argent d'abord dans chaque bloc.

---

### A1 — AUCUNE CONFIRMATION (39 gestes)

#### A1 · ARGENT (17)

| # | fichier:ligne | bouton | porte appelée | ce qui manque / à poser |
|---|---|---|---|---|
| A1-1 | `src/modules/lohn/components/LohnBereich.jsx:352` (bouton l.641) | 💶 « Lohn freigeben » | `lohnRepository.freigeben({monat, mitarbeiterId, name, akteur, drole})` | **Rien du tout.** Poser `frage({titel:"Lohn für <nom> freigeben?", text:"<mois> · <montant> €", details:"Nach der Freigabe sind Stunden und Sätze dieses Monats gesperrt. Die Freigabe ist der Schritt, mit dem das Geld in die Lohnbuchhaltung geht.", gefahr:true, okLabel:"Lohn freigeben"})`. Mot d'irréversibilité **non requis** ici : `freigabeZuruecknehmen` existe (l.359) — mais la question « es-tu sûr ? » est obligatoire (règle 1, 1ʳᵉ moitié). |
| A1-2 | `src/modules/abschluss/components/MonatsAbschluss.jsx:79` (boutons l.155 et l.157) | 🔒 « Monat schließen » / 🔒 « Trotzdem schließen » | `abschlussRepository.schliessen({monat, akteur, rolle, erzwungen, schnappschuss})` | **Rien du tout — `frage` n'est même pas importé dans le module `abschluss`.** C'est l'exemple cité mot pour mot par la règle (« ferme un mois »). Poser `frage({titel:"Monat <mois> endgültig schließen?", text:"Ein Schnappschuss des Lohnstands wird festgehalten.", details:"Danach sind Stunden, Sätze und Zuschläge dieses Monats gesperrt. Dieser Schritt ist endgültig — nur die Geschäftsführung kann den Monat wieder öffnen.", gefahr:true, wort:"SCHLIESSEN", okLabel:"Monat schließen"})`. Pour « Trotzdem schließen », ajouter dans `details` le nombre de points ouverts (`pruefung.punkte`). |
| A1-3 | `src/modules/lohn/components/KlaerungTab.jsx:213` | 💶 « für Lohn freigeben » | `lohnKlaerungRepository.freigeben(f.id, akteur)` | **Rien du tout.** Débloque la clôture du mois entier. `frage({titel:"Diesen Fall für den Lohn freigeben?", text:"<Mitarbeiter> · <Fall>", details:"Der Fall zählt danach als geklärt und blockiert den Monatsabschluss nicht mehr.", gefahr:true})`. |
| A1-4 | `src/modules/lohn/components/LohnabzuegeTab.jsx:107` (bouton l.108) | 💶 « Abzug bestätigen » | `kraftstoffRepository.lohnabzugBestaetigen(...)` via `ok()` | **Rien du tout — `frage` n'est pas importé dans le fichier.** Coupe un salaire. `frage({titel:"Abzug vom Lohn bestätigen?", text:"<Mitarbeiter> · <montant> €", details:"Der Betrag wird vom nächsten Lohn abgezogen. Der Mitarbeiter wird benachrichtigt.", gefahr:true, eingabe:{label:"Grund (Pflicht)", pflicht:true}})`. |
| A1-5 | `src/modules/lohn/components/LohnabzuegeTab.jsx:353` et `:370` | ✂ « am 15. abgezogen » / « abziehen » (Vorschuss-Teilbetrag) | `abziehen(a, …)` | **Rien du tout.** Même patron que A1-4, avec le montant partiel dans `text`. |
| A1-6 | `src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx:25` (bouton l.104) | ✗ « Nicht zurückgezahlt → fehlendes Geld » | `lt.vorschussFehlend(...)` + `lt.rueckzahlungErledigen(...)` | **Rien du tout.** La dette part ensuite en coupure de salaire. `frage({titel:"Als fehlendes Geld festhalten?", text:"<Mitarbeiter> · <montant> €", details:"Der Betrag wird als offene Schuld geführt und beim nächsten Lohn abgezogen.", gefahr:true, eingabe:{label:"Grund (Pflicht)", pflicht:true}})`. |
| A1-7 | `src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:206` (formulaire l.500-519) | ✓ « Speichern & Mitarbeiter informieren » (Nicht durchgeführt) | `setze(z,"nicht_durchgefuehrt",{grundId,notiz})` → `durchfuehrungAbschliessen` | **Rien du tout.** Le label dit lui-même « die Schicht wird nicht vergütet ». `frage({titel:"Schicht als nicht durchgeführt festhalten?", text:"<nom> · <jour> · <Baustelle>", details:"Die Schicht wird nicht vergütet. Der Mitarbeiter wird benachrichtigt.", gefahr:true})`. |
| A1-8 | `src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:476` | ↩ « Feststellung zurücknehmen » | `setze(z,"offen")` → `durchfuehrungAbschliessen` | **Rien du tout.** Défait un constat déjà tranché, donc une paie déjà décidée. Motif obligatoire + `frage({gefahr:true})`. |
| A1-9 | `src/modules/statistik/components/KostenInventar.jsx:45` (`<select className="inp ki-wahl">` l.71) | `<select>` « Wirkung einstellen » (onChange qui écrit) | `st.kostenmodellSetzen({kategorie, wirkung, akteur, drole, monat})` | **Rien du tout — `frage` n'est pas importé.** Le commentaire du fichier l.35 dit lui-même : « CE PANNEAU DÉPLAÇAIT DES MILLIERS D'EUROS SANS DIRE QUI » — le correctif du 04.09 n'a ajouté que la traçabilité, pas la question. `frage({titel:"Kostenmodell ändern?", text:"<catégorie> : <ancien> → <nouveau>", details:"<n> Position(en) über <somme> € werden ab sofort anders auf die Baustellen verteilt. Alle Auswertungen dieses Monats ändern sich.", gefahr:true})` avant `setzen()`, et **remettre le `<select>` sur sa valeur d'avant si la réponse est non**. |
| A1-10 | `src/modules/statistik/components/KostenInventar.jsx:74` | ↺ « Standard » | `st.kostenmodellZuruecksetzen({kategorie, akteur, drole, monat})` | **Rien du tout.** Même boîte que A1-9, `okLabel:"Auf Standard zurücksetzen"`. |
| A1-11 | `src/modules/abwesenheit/components/AbwesenheitenView.jsx:176` | ✓ « Freigeben — er geht aus der Schicht » | `verwaltungRepository.einsatzFreigabeEntscheiden({status:"freigegeben", …})` | **Rien du tout.** Anomalie criante : son propre retour `zuruecknehmen` (l.121) a une `frage()` complète avec motif Pflicht — **la décision initiale est plus légère que sa reprise**. Reprendre le texte de `zuruecknehmen` en miroir. |
| A1-12 | `src/modules/abwesenheit/components/AbwesenheitenView.jsx:179` | ✕ « Ablehnen — Schicht bleibt » | `verwaltungRepository.einsatzFreigabeEntscheiden({status:"abgelehnt", …})` | Motif déjà obligatoire (bouton verrouillé tant que le champ est vide), mais **aucune boîte**. Faire porter le motif par `frage({eingabe:{pflicht:true}})`, comme `zuruecknehmen` l.122. |
| A1-13 | `src/modules/projekte/components/ProjekteBereich.jsx:503` et `:506` | × (retirer une A-Nr / une Baustelle du Projekt) | `sollSetzen({anrs: filtre})` / `sollSetzen({baustellen: filtre})` | **Rien du tout.** « Zuordnung » est nommément citée par la doctrine, et ce retrait change ce qui compte dans le budget/Nachtrag. `frage({titel:"Zuordnung aus dem Projekt entfernen?", text:"<A-Nr / Baustelle>", details:"Erlöse und Kosten dieser Zuordnung zählen danach nicht mehr zum Projekt-Budget.", gefahr:true})`. |
| A1-14 | `src/legacy/App.jsx:11527` (Wochenboard, ligne LN d'une `mcard`) | « entfernen » | `sSet("file:"+rec.fileId, null)` + `delete nn[key]` | **Rien du tout.** Détruit le justificatif qui sert à la paie. `frage({gefahr:true, wort:"LÖSCHEN", details:"Die Datei wird endgültig gelöscht und kann nur über ein Backup zurückgeholt werden."})`. |
| A1-15 | `src/legacy/App.jsx:2611` (Sec WOCHEN-ABSCHLUSS) | « abgerechnet zurücksetzen » | `setAbschluss({…,[week.tag]:{…, abgerechnet:!ab}})` | **Rien du tout.** Annule la clôture comptable d'une semaine déjà facturée. `frage({titel:"Abrechnung dieser Woche zurücksetzen?", gefahr:true, eingabe:{label:"Grund (Pflicht)", pflicht:true}})`. |
| A1-16 | `src/legacy/App.jsx:2621` (Sec IST-ZEITEN BESTÄTIGEN) | « ablehnen » | `setIst({…,[id]:{…r, st:"abgelehnt"}})` | **Rien du tout.** Rejette un relevé d'heures réelles qui alimente le Lohn. Motif obligatoire dans une `frage({gefahr:true})`. |
| A1-17 | `src/legacy/App.jsx:6772` (Verwaltung, liste des Anträge) | → « stornieren » | `setStatus(a.id,"storniert")` → `urlaubStornieren` | **Rien du tout.** S'applique à un Antrag **déjà genehmigt** et recrédite les jours de congé : « change une décision déjà tranchée », cas explicite de la règle. `frage({titel:"Genehmigten Antrag stornieren?", details:"Die Urlaubstage werden dem Konto wieder gutgeschrieben. Der Mitarbeiter wird benachrichtigt.", gefahr:true, eingabe:{pflicht:true}})`. |

#### A1 · SANS ARGENT DIRECT (22)

| # | fichier:ligne | bouton | porte appelée | ce qui manque / à poser |
|---|---|---|---|---|
| A1-18 | `src/modules/notifications/components/NotificationCenter.jsx:291` | 🧹 « Erledigte aufräumen » | `aufraeumenAusfuehren(list)` → `notificationsRepository.zurueckziehen(m.id)` **en boucle** | **Rien du tout — `frage` n'est pas importé dans le fichier.** Le commentaire l.286 le qualifie lui-même de « geste le plus destructeur du panneau ». `frage({titel:"<n> erledigte Meldungen entfernen?", details:"Die Meldungen verschwinden aus dem Panel. Der zugehörige Vorgang bleibt bestehen.", gefahr:true})` avec le compte réel. |
| A1-19 | `src/modules/notifications/components/NotificationCenter.jsx:59` (déclenché depuis `NotificationBell.jsx:97`) | ↩ « Quittung zurücknehmen » | `quittungZuruecknehmen(n.id, grund)` → `repository.statusKorrigieren` | Défait une Bestätigung/Ablehnung **déjà tranchée** via un simple champ de motif en ligne, sans boîte. Passer par `frage({eingabe:{pflicht:true}, gefahr:true})`. |
| A1-20 | `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:179` (bouton l.348) | ✕ « Verwerfen » | `rueckRepository.verwerfen({id, entschiedenVon})` | **Rien du tout.** `frage({titel:"Rückmeldung verwerfen?", gefahr:true, eingabe:{label:"Grund (Pflicht)", pflicht:true}})`. |
| A1-21 | `src/modules/koordination/components/TeamleiterBereich.jsx:296` | ✕ « Stornieren » (AufgabeZeile) | `ko.todoStatus({id, status:"storniert", wer})` | **Rien du tout**, et aucun bouton de cet écran ne ramène depuis `storniert` : statut sans issue. `frage({titel:"Aufgabe stornieren?", text:"<titre>", details:"Eine stornierte Aufgabe kann auf diesem Bildschirm nicht wieder geöffnet werden.", gefahr:true})`. |
| A1-22 | `src/modules/koordination/components/TeamleiterBereich.jsx:509` (ZielBlock) | 🗑 (ligne d'un Ziel) | `ko.zielLoeschen(z.id)` | **Rien du tout.** Reprendre le patron `aufgabeLoeschenMitFrage` de `TodoEcke.jsx:210` (déjà conforme et déjà importé dans ce même fichier, l.339). |
| A1-23 | `src/modules/koordination/components/TeamleiterBereich.jsx:304` | ↺ « Prüfung » (annuler une Endabnahme posée) | `ko.todoPruefungAufheben({id, wer, grund: pruefGrund})` | Motif en ligne seulement. La décision `geprueft` est **déjà tranchée** → boîte + `gefahr:true`. |
| A1-24 | `src/modules/koordination/components/TeamleiterBereich.jsx:611` (OrganisationRuecknahme) | ↺ « Zurücknehmen » | `ko.todoOrganisationZurueckziehen({id, wer, grund})` | Idem A1-23 : acceptation déjà tranchée, défaite sans boîte. |
| A1-25 | `src/modules/notation/components/StellungnahmeBereich.jsx:446` | 🗑 (Stellungnahme ouverte) | `no.stellungnahmeLoeschen(s.id)` | **Rien du tout**, et le geste efface aussi les `bewertungEreignisse` (malus de note) attachés. `frage({titel:"Stellungnahme endgültig löschen?", text:"<titre>", details:"Auch die damit gesetzten Notenpunkte verschwinden. Dieser Schritt ist unwiderruflich.", gefahr:true, wort:"LÖSCHEN", eingabe:{pflicht:true}})`. |
| A1-26 | `src/modules/notation/components/StellungnahmeBereich.jsx:320` (NotenPosten) | ↺ « Zurücknehmen » (point de note) | `punktZuruecknehmen` → `no.bewertungLoeschen({bewertungId, grund, akteur, drole})` | Motif en ligne, aucune boîte, alors que le geste annule une sanction posée. |
| A1-27 | `src/modules/notation/components/StellungnahmeBereich.jsx:255` (SchuldZeile) | ↺ « Entscheidung zurücknehmen » | `onEntscheiden("offen","")` → `no.schuldEntscheiden(...)` | **Ni motif ni boîte.** Défait une Schuldfrage tranchée (« Verschulden festgestellt » / « kein Verschulden »). Le pire des trois de ce fichier. |
| A1-28 | `src/modules/notation/components/StellungnahmeBereich.jsx:223` (RegelnPanel) | ↺ « Standard » | `no.regelnZuruecksetzen()` | **Rien du tout.** Remet à zéro le barème de notation **de toute la maison**. `frage({titel:"Bewertungsregeln auf Standard zurücksetzen?", details:"Die eigenen Regeln gehen verloren — dieser Schritt ist unwiderruflich.", gefahr:true, wort:"ZURÜCKSETZEN"})`. |
| A1-29 | `src/modules/chat/components/MaChatSchichten.jsx:378` | 🗑 (bulle de message) | `zieheZurueck(m.id)` → `konv.zuruecknehmen(nachrichtId, …)` | **Rien du tout.** Atténué : le message reste visible marqué « Gelöscht ». Une simple `frage({titel:"Nachricht zurückziehen?"})` suffit. |
| A1-30 | `src/modules/einsatzsteuerung/components/SaatPanel.jsx:159` (bouton l.275) | « Purgieren » | `unterkunftRepository.loeschen` / `fuhrparkRepository.loeschen` / `faelleRepository.entfernenWo` / `distanzenPurgieren` / `baustelleSidecarsLoeschen` **en cascade** | **Rien du tout.** Atténué : outil de dev derrière `?saat=1`, bordure rouge pointillés, limité au préfixe de test. À garder quand même : `frage({gefahr:true, wort:"PURGIEREN"})` avec le compte d'objets touchés. |
| A1-31 | `src/modules/ln/components/RechnungAbgleich.jsx:361` et `:392` | ✕ « Zuordnung aufheben » / « aufheben » | `rechnungAufheben(e)` → `src/modules/ln/hooks.js:760` → `rechnungRepository.aufheben({key, akteur, baustelle})` | **Rien du tout, ni dans le composant ni dans le hook.** « Zuordnung » est nommée par la doctrine. |
| A1-32 | `src/modules/ln/components/LnManagementView.jsx:1234` et `:1273` | ✕ « Zuordnung aufheben » / « aufheben » (Tankbeleg) | `mgmt.tankbelegAufheben(b)` → `src/modules/ln/hooks.js:660` → `lnManagementRepository.tankbelegAufheben` | **Rien du tout.** *(Relevé ajouté par le consolidateur — aucun des six auditeurs ne l'avait remonté ; le fichier ne contient qu'un seul `frage()`, l.141, pour `dateiLoeschenFragen`.)* |
| A1-33 | `src/modules/kraftstoff/components/LeitstandZuordnung.jsx:151` | ✕ « Zuordnung aufheben » | `onAufheben(t.belegId, t.baustelle)` via `aufheben(t)` | **Rien du tout.** **Même porte que A1-32 et A2-13, exposée sur un 3ᵉ écran** — poser la garde **dans le hook `ln/hooks.js:660`**, pas dans chaque composant, et les trois écrans sont couverts d'un coup. |
| A1-34 | `src/modules/ln/components/SakraLnBereich.jsx:82` (bouton l.176) | « entfernen » | `entfernen(eintrag)` via `zuruecknehmen()` | **Rien du tout.** Supprime l'upload de LN du Mitarbeiter. |
| A1-35 | `src/modules/fuhrpark/components/FuhrparkBereich.jsx:493` (bouton l.570) | 🗑 « löschen » (ligne d'historique de Zuordnung Auto↔Mitarbeiter) | `periodeLoeschen({id: z.id})` via `periodeEntfernen` | **Rien du tout**, alors que le même fichier utilise `frage()` avec `wort:"LÖSCHEN"` pour le véhicule (l.238). Efface qui conduisait quoi et quand. |
| A1-36 | `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:410` | ⏹ « beenden » (Fahrgemeinschaft confirmée) | `fahrgemeinschaftenRepository.statusSetzen(f.id,"Beendet", akteur, null)` | **Rien du tout**, alors que ses quatre voisins du même fichier (l.170 `mitGrund`) exigent tous un motif. |
| A1-37 | `src/legacy/App.jsx:12011` (Mein Konto) et `:9875` / `:10057` (Disposition) | 🗑 « Foto entfernen » / 🗑 « entfernen » | `sSet("foto:"+id, null)` puis `delete FOTO[id]` | **Rien du tout.** Détruit la photo de profil. À rapprocher de `BaustellenPostfach.jsx:590` (`delFoto`) qui, lui, va au Papierkorb avec motif — **le bon modèle existe déjà dans l'app**. |
| A1-38 | `src/legacy/App.jsx:4361` / `:5116` (EinsatzplanDetail) et `:8228` (Materialplanung) | × (`title="Position löschen"`) | `w.blocks[bi].mat.splice(mi,1)` | **Rien du tout.** Trois boutons, une ligne de matériel planifié à chaque fois : `frage({titel:"Position löschen?", text:"<article> · <quantité>"})`. |
| A1-39 | `src/legacy/App.jsx:9951` et `:10456` (deux écrans de gestion des accès) | « Reset » | `callAdmin({action:"resetPassword", userId, newPassword: temp})` | **Rien du tout.** Invalide immédiatement le mot de passe de la personne. `frage({titel:"Passwort zurücksetzen?", text:"<email>", details:"Das bisherige Passwort gilt sofort nicht mehr. Die Person muss das neue Passwort erhalten.", gefahr:true})`. |

---

### A2 — `frage()` POSÉ, PHRASE D'IRRÉVERSIBILITÉ ABSENTE (40 gestes)

Dans tous ces cas la boîte s'affiche (en rouge, cf. §0.1) et souvent avec un mot
à taper. **Il ne manque que la phrase.** Correctif type : ajouter au `details`
existant une ligne
`"\n" + tt("Dieser Schritt ist unwiderruflich — nur ein Backup kann das zurückholen.")`
(ou `« … kann nicht rückgängig gemacht werden. »`, ou `endgültig` dans le `titel`).

#### A2 · ARGENT (24)

| # | fichier:ligne | bouton | porte | état actuel de la boîte |
|---|---|---|---|---|
| A2-1 | `src/legacy/App.jsx:1232` (bouton l.10507) | 🗑 « Einsatzplanung entfernen » | `baustellenLoeschplan` + `baustelleSidecarsLoeschen` + `writeWeek(…blocks:[])` sur **toutes** les semaines | `wort:"LÖSCHEN"`, texte détaillé et honnête sur la cascade. Le mot « irréversible » n'est que **dans le commentaire de code** (l.1233), pas dans la boîte. **L'acte le plus lourd de `App.jsx`.** |
| A2-2 | `src/legacy/App.jsx:3735` | 🗑 (wm-del, cascade Baustelle) | `baustellenLoeschplan` sur Material/QR, Rückgaben, LN, Dateien, Zuordnungen | dit « kann nur über ein Backup wiederhergestellt werden » — proche, mais aucun des trois mots. Le plus simple : `titel:"Baustelle endgültig löschen?"`. |
| A2-3 | `src/legacy/App.jsx:9703` (Finanzen, RECHNUNGSAUSGANG) | 🗑 « Entfernen » | `setRechnreg({stand:"", rows:[]})` | efface **toute la base d'import du chiffre d'affaires** (montants facturés). |
| A2-4 | `src/legacy/App.jsx:10399` (Stammdaten, Mitarbeiter) | (löschen sur la ligne, `wort:"LÖSCHEN"`) | `mitarbeiterEntfernen(sd,i)` | retire la personne, son Stundenlohn, archive ses documents. |
| A2-5 | `src/legacy/App.jsx:8480` (Stammdaten, Zuschläge) | (löschen sur une règle, `del(i)`) | filtre `Z.regeln` | supprime une règle de majoration de salaire (nuit/week-end). |
| A2-6 | `src/legacy/App.jsx:7111` (waiseEntfernen) | (löschen, `wort:"LÖSCHEN"`) | `delete Lo[id]` | le commentaire du code dit lui-même « ce qui part est de l'ARGENT ». |
| A2-7 | `src/legacy/App.jsx:6968` (Lohnabrechnungen) | (löschen par fichier) | `sSet("file:"+id, null)` | détruit un bulletin de paie stocké. |
| A2-8 | `src/legacy/App.jsx:7599`–`7620` (Speicher-Übersicht) | « freigeben » / 🗑 « Alle empfangenen Uploads löschen » | `sSet("file:"+id, null)` **en masse** (AU, Lohn, tous) | `wort:"LÖSCHEN"` présent. **Incohérence directe : son frère `freigebenWoche` (`App.jsx:7592`) dit « endgültig ».** |
| A2-9 | `src/modules/lohn/components/BueroTab.jsx:682` (frage l.687) | 🔒 « Monat schließen » (Büro) | `bueroRepository.monatSchliessen(...)` | `wort:"SCHLIESSEN"` + « Danach sind keine Änderungen mehr möglich » — la phrase la plus proche de l'app sans être l'un des trois mots. |
| A2-10 | `src/modules/lohn/components/LohnBereich.jsx:359` (bouton l.644) | ↩ « Freigabe zurücknehmen » | `lohnRepository.freigabeZuruecknehmen(...)` | motif Pflicht, texte correct (« werden wieder änderbar ») ; défait une décision de paie tranchée. |
| A2-11 | `src/modules/dateien/components/BaustellenPostfach.jsx:648` | 🗑 « LN entfernen » | `lnManagementRepository.dateiLoeschen(...)` **pour chaque jour** de la Baustelle | `frage({titel:…})` **réduit au titre seul** : aucun `details`, aucun motif, aucun décompte de fichiers. Le même fichier montre le bon modèle à la ligne 590 (`delFoto` : motif + Papierkorb). |
| A2-12 | `src/modules/dateien/components/BaustellenPostfach.jsx:663` | 🗑 « Rechnungs-Zuordnung entfernen » | `rechnungRepository.aufheben(...)` + efface `b.rechnr` et les coches RE | idem : titre seul. **Même porte que A1-31.** |
| A2-13 | `src/modules/dateien/components/BaustellenPostfach.jsx:673` | 🗑 (Tankbeleg entfernen) | `lnManagementRepository.tankbelegAufheben` puis, si `direkt`, `tankbelegDateiLoeschen` + `kraftstoffRepository.tankbelegDirektLoeschen` | idem : titre seul, alors que la branche `direkt` **détruit le fichier**. **Même porte que A1-32 / A1-33.** |
| A2-14 | `src/modules/fuhrpark/components/FuhrparkBereich.jsx:1148` (bouton l.1274) | 🗑 (ligne d'Ereignis Panne/Wartung/TÜV) | `fp.ereignisLoeschen(id)` | `titel` seul, aucun `details` : l'Ereignis porte un coût utilisé en statistique. |
| A2-15 | `src/modules/fuhrpark/components/FuhrparkBereich.jsx:1417` (bouton l.1435) | 🗑 (Versicherungsvertrag) | `fp.versicherungLoeschen(id)` | `titel` seul, aucun motif. |
| A2-16 | `src/modules/fuhrpark/components/FuhrparkBereich.jsx:1458` (bouton l.1520) | 🗑 (Kfz-Kostenposition) | `fp.kfzKostenLoeschen(id)` | `titel` seul, aucun motif. |
| A2-17 | `src/modules/fuhrpark/components/FuhrparkBereich.jsx:238` | 🗑 « Fahrzeug wirklich löschen? » | `fp.loeschen(...)` | `gefahr:true`, `wort:"LÖSCHEN"`, cascade nommée honnêtement (Zuordnungen/Ereignisse/Kosten/Versicherungen). **Il ne manque que la phrase — et `fp.loeschen` n'a AUCUNE corbeille.** |
| A2-18 | `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:461` | 🗑 « Unterkunft wirklich löschen? » | `unterkunftRepository.loeschen(...)` | `gefahr:true`, `wort:"LÖSCHEN"`, motif Pflicht, texte corrigé le 04.09 (n°125). **Même remarque : pas de corbeille dans le repository.** |
| A2-19 | `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx:63` (bouton l.192) | ⏹ « beenden » | `unterkunftZuordnungRepository.beenden(z.id, heute(), akteur, grund‖null)` | motif **facultatif** (`pflicht:false`) et aucun `details`, alors que son voisin `wiederOeffnen` (l.81) sait dire l'effet (« die Baustelle zahlt nichts mehr »). Aligner les deux. |
| A2-20 | `src/modules/statistik/components/WirtschaftCockpit.jsx:255` | ↺ « Auf Standard zurücksetzen » | `wirtschaftRegelnRepository.zuruecksetzen({akteur, grund})` | boîte + motif, pas la phrase. |
| A2-21 | `src/modules/statistik/components/WirtschaftCockpit.jsx:448` | ✗ « Ablehnen (mit Grund) » / ↩ « Ablehnung aufheben » | `entscheidungUmsetzen({id, status:"Abgelehnt", akteur, notiz, drole})` | boîte + motif, pas la phrase ; défait une décision tranchée. |
| A2-22 | `src/modules/statistik/components/StatistikBereich.jsx:349` | ↩ « Alle Zuordnungen zurücksetzen (N) » | `statistikRepository.zuordnungenZuruecksetzen({kostenIds, …})` | geste de masse ; le compte N est déjà dans le label — le porter aussi dans `details`. |
| A2-23 | `src/modules/statistik/components/StatistikBereich.jsx:597` | ↩ « zurücksetzen » (Leistungszeitraum) | `statistikRepository.rechnungZeitraumZuruecksetzen({nr, …})` | boîte, pas la phrase. |
| A2-24 | `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:92` | 🔒 « Kontrolle abschließen » | `kontrolleRepository.setzen({status:"abgeschlossen", …})` | le commentaire du fichier dit lui-même « elles portent l'argent ». Boîte + motif, pas la phrase. |
| A2-25 | `src/modules/diagnose/components/DiagnoseView.jsx:585` | « Werksreset ausführen » | `werksReset(wer,"master", grund)` — efface Plan, Bestätigungen, LN, Belege, Chats, Protokolle | `wort:"WERKSRESET"` + motif Pflicht. **Le texte dit l'INVERSE** : « der Reset ist darüber umkehrbar ». Honnête (un backup est pris) mais ne remplit pas la règle. Ajouter : « Ohne dieses Backup ist der Schritt unwiderruflich. » |
| A2-26 | `src/modules/diagnose/components/DiagnoseView.jsx:526` | « Verwaiste Baustellendaten löschen » | `verwaisteBaustellendatenBereinigen(weeks,{wer})` — jusqu'à 215 Baustellen (Fuhrpark, Material, Kosten, Kraftstoff, Dateien, Notifications) | **le cas le plus net du fichier** : un simple mot à taper, ni motif texte ni phrase, pour un nettoyage de masse. |

#### A2 · SANS ARGENT DIRECT (16)

| # | fichier:ligne | bouton | porte | état actuel de la boîte |
|---|---|---|---|---|
| A2-27 | `src/legacy/App.jsx:5921` | « OK, Schicht löschen » | `delSchichtAusfuehren` | vide le jour (personnes, matériel, statut) ; aucune corbeille mentionnée. |
| A2-28 | `src/legacy/App.jsx:8158` (invLoeschen) | « OK, löschen » | `mat.inventarLoeschen(r.id)` | dit « Nur über ein Backup wiederherstellbar » — proche, pas l'un des trois mots. |
| A2-29 | `src/legacy/App.jsx:10468` (Stammdaten, deleteAcc) | « Löschen » | `callAdmin({action:"delete", userId})` | **incohérent avec son jumeau `App.jsx:9943`** qui, lui, dit « Diesen Zugang **endgültig** löschen? ». Copier le titre du jumeau : correctif d'une ligne. |
| A2-30 | `src/modules/fuhrpark/components/FuhrparkBereich.jsx:713` (bouton l.745) | 🗑 (document du Fahrzeugpostfach) | `fp.fahrzeugDokumentLoeschen(d.id)` | `titel` seul, aucun `details`, aucun motif, pas de `wort`. |
| A2-31 | `src/modules/material/components/MaterialVerfolgung.jsx:394` (bouton l.1290) | 🗑 (journalLoeschen) | `mat.bewegungLoeschen(b.id, wer, a.text)` | motif Pflicht, mais aucune phrase sur ce qui est perdu. |
| A2-32 | `src/modules/material/components/MaterialVerfolgung.jsx:403` (bouton l.1022) | « Material-Dashboard zurücksetzen » | `mat.bewegungenLeeren(wer, a.text)` | `wort:"ZURÜCKSETZEN"` + motif, mais le `details` **ne dit que ce qui RESTE** (Inventar/QR) — jamais que tout l'historique des mouvements disparaît. |
| A2-33 | `src/modules/material/components/MaterialVerfolgung.jsx:333` (bouton l.841) | ✕ « Ganze Position stornieren » | `mat.ausgabeStornieren(b.id, wer, grund)` **en boucle** | le texte dit déjà « Betrifft die GANZE Position », mais aucun `wort` ni phrase. |
| A2-34 | `src/modules/material/components/MaterialVerfolgung.jsx:1243` | ↩ « Storno » (ligne du Journal) | `mat.ausgabeStornieren(b.id, wer, grund)` | le `titel` (« Grund des Stornos? ») **ne formule même pas une question de confirmation**. |
| A2-35 | `src/modules/anschlaege/components/SchwarzesBrett.jsx:77` | × « Löschen » (un Anschlag) | `an.loeschen(a.id)` | ni phrase, ni motif ; l'annonce et ses Lesebestätigungen partent. |
| A2-36 | `src/modules/anschlaege/components/MaAnschlaege.jsx:34` | ↩ (retirer sa Lesebestätigung « gelesen & verstanden ») | `an.lesungZuruecknehmen(a.id, null, r.text)` | motif via `eingabe`, pas de phrase ; efface une signature déjà posée. |
| A2-37 | `src/modules/projekte/components/ProjekteBereich.jsx:215` | 🗑 « Löschen » (Projekt) | `projekteRepository.loeschen(projekt.id, akteur, a.text)` | **le plus proche de la conformité de toute l'app** : `gefahr:true` + `wort:"LÖSCHEN"` + motif Pflicht. Il manque littéralement une phrase (le plus proche est « Die Löschung wird im Verlauf protokolliert »). |
| A2-38 | `src/modules/datencenter/components/DatencenterView.jsx:116` | ✕ « Stand entfernen » | `dateienRepository.statusEntfernen([...])` | `gefahr:true` + motif Pflicht, texte clair (« verschwindet ganz: sie zählt wieder als unberührt ») — mais le code se décrit lui-même comme **TERMINAL / G8 ROUGE** et la phrase manque. |
| A2-39 | `src/modules/diagnose/components/DiagnoseView.jsx:275` | « Journal leeren » | `clearFehler()` | journal d'erreurs local ; le moins grave de la liste. |
| A2-40 | `src/modules/diagnose/components/DiagnoseView.jsx:477` | ↶ « Stand vor letztem Reset wiederherstellen » | `letztesResetBackupWiederherstellen()` | **écrase l'état courant** — un « restaurer » est ici aussi destructeur qu'un effacement, et ne le dit pas. |

---

## B. CORBEILLES SANS « BIST DU SICHER ? »

### **AUCUNE. B = 0.**

Les six auditeurs rendent tous `korb_ohne_frage: []`, et le sondage le confirme.
**Chaque geste qui pose un `deletedAt` ou envoie au Papierkorb passe déjà par une
`frage()`** — et, correctement, **sans** mot d'irréversibilité, puisque la
restauration existe :

| fichier:ligne | geste | pourquoi c'est le bon patron |
|---|---|---|
| `src/legacy/App.jsx:1834` | « verwerfen » (warteschlange) | `gefahr:true` + motif obligatoire, et le texte **dit** que l'entrée va au Papierkorb et peut être reprise |
| `src/modules/lohn/components/BueroTab.jsx:533` | « Büro-Stunden in den Papierkorb legen » | `gefahr:true`, ne prétend pas l'irréversible |
| `src/modules/ln/components/LnManagementView.jsx:140` (`dateiLoeschenFragen`) | 🗑 fichier LN | `gefahr:true` + motif, explique la restauration |
| `src/modules/dateien/components/BaustellenPostfach.jsx:590` (`delFoto`) | 🗑 photo | motif obligatoire, corbeille visible, et `restoreFoto` (l.631) **redemande** un motif |
| `src/modules/statistik/components/StatistikBereich.jsx:1060` | 🗑 Kostenposition | `gefahr:true` + motif, dit explicitement que la position revient du Papierkorb |
| `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:343` | 🗑 Fahrt | `wort:"LÖSCHEN"` — **plus prudent que nécessaire**, la Fahrt est réellement restaurable (l.59-84) |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx` (Dokumenttyp, Schulung, Kostenposition, PSA) | corbeille systématique | `frage({eingabe:{pflicht:true}})` partout, retour tracé |

**Le vrai déséquilibre est l'inverse de la règle** : plusieurs corbeilles sont
gardées **plus sévèrement** que des destructions définitives voisines (Fahrt
restaurable → `wort:"LÖSCHEN"` ; Fahrzeug définitif → même boîte, sans phrase).
En corrigeant §A, **alléger** au passage les boîtes de corbeille : elles doivent
dire « geht in den Papierkorb, kann wiederhergestellt werden », jamais un mot
d'irréversibilité.

---

## C. TUILES SANS OUVERTURE (19)

| # | module | fichier:ligne | la tuile | ce qu'elle résume (et où ça vit) | l'ouverture à construire |
|---|---|---|---|---|---|
| C-1 | legacy | `src/legacy/App.jsx:2596` (Cockpit, WARNUNGEN & KONFLIKTE) | `<div className="warnrow">{w.t}</div>` — « Kritisch: NOM (Tag) », « Nachweis ABGELAUFEN: NOM », « Schicht auf Problem-Status », « Verfügbarkeits-Konflikt » | une Schicht, un Kasten ou un Nachweis **précis** qui vit dans le Wochenplan ou l'écran Qualis | Chaque `w` porte déjà son objet : ajouter `w.ziel` (`{view, key}`) à la construction de `uw`, puis `role="button" onClick={()=>goto(w.ziel.view, w.ziel.key)}` + `onKeyDown` Enter. Modèle exact deux lignes plus bas : les `linkbtn` `goto("antr")` / `goto("msgs")` (l.2598-2599). |
| C-2 | legacy | `src/legacy/App.jsx:2573`-`2582` | Kpi « Offene Anträge » (`v={openA.length}`) et Kpi « Neue Mitteilungen » (`v={unread}`) | les listes qui vivent sur les écrans `antr` et `msgs` | Le composant `Kpi` (`App.jsx:344`) **n'accepte aucun `onClick`** : lui ajouter une prop `onOpen` optionnelle qui rend la tuile `role="button"` + curseur pointer, puis `onOpen={()=>goto("antr")}`. Les deux `goto` existent déjà juste en dessous — c'est un déplacement, pas une invention. |
| C-3 | ln | `src/modules/ln/components/LnPruefPanel.jsx:95`-`109` (« Eingereichte LN — nur die Unterschiede ») | carte par LN : Baustelle, chip de niveau (sauber/kritisch), liste des différences | le Leistungsnachweis déposé et sa ligne complète dans le LN-Management | **Le bouton existe déjà dans le même fichier** : le bloc « prioritaet » juste au-dessus reçoit `onOeffnen(f.e)`. Passer la même prop à ce bloc et rendre le bouton « öffnen ». |
| C-4 | ln | `src/modules/ln/components/LnPruefPanel.jsx:113`-`129` (Mehrerlöspotenzial) | carte par Baustelle : « ≈ montant € » ou « N h » — « gearbeitet, aber von keinem LN gedeckt » | les Schichten réellement travaillées qui composent l'estimation | Le chiffre est une boîte noire. `onOeffnen({view:"wochenplan", baustelle:p.baustelle})` ou, a minima, un `<details>` qui déplie les jours et heures retenus. |
| C-5 | kraftstoff | `src/modules/kraftstoff/components/MitAutoRecap.jsx:93`-`101` (`.kf-recap-z`) | ligne Schicht + chips « freigegeben » / « Beleg fehlt » / montant | la Kraftstoff-Anfrage et son Tankbeleg (LeitstandAnfragen / LeitstandBelege) | Vue « LESEN » assumée, mais un « Beleg fehlt » rouge sans porte oblige à chercher de mémoire. Rendre au moins le chip « Beleg fehlt » cliquable → écran Belege filtré sur l'Anfrage. |
| C-6 | material | `src/modules/material/components/MaterialLage.jsx:111`-`126` | `.kf-item rot` « Verluste & Schäden je Baustelle » : chantier, « N verloren » / « N defekt », valeur € totale | les mouvements `verlustMelden`, détaillés ligne à ligne dans le Journal de `MaterialVerfolgung` | `onClick` sur le `.kf-item` → Journal filtré `{baustelle: v.baustelle, art:["verlust","defekt"]}`. Le Journal sait déjà filtrer. |
| C-7 | material | `src/modules/material/components/MaterialLage.jsx:128`-`144` | `.kf-item orange` « Liegt draußen und wird nicht gebraucht » : article, quantité, chantier, jours dehors, valeur | la position réelle dans l'Echtzeit-Übersicht de `MaterialVerfolgung` | Même `onClick` que C-6, plus un geste d'action (rappeler / réaffecter) — la tuile nomme un problème sans offrir sa résolution. |
| C-8 | fuhrpark | `src/modules/fuhrpark/components/FuhrparkBereich.jsx:1042`-`1066` (WartungTab, « TÜV FÄLLIG / DEMNÄCHST ») | `kf-item` par véhicule : Kennzeichen, statut TÜV coloré, date « TÜV bis » | la `FahrzeugKarte` complète du FahrzeuglisteTab, où la date TÜV se corrige | Zéro `onClick`. Ajouter `onClick={()=>{setTab("fahrzeuge"); setFahrzeugId(f.id);}}` — les deux états existent dans le même fichier. |
| C-9 | fuhrpark | `src/modules/fuhrpark/components/FuhrparkBereich.jsx:1095`-`1124` (« WARTUNGEN & TÜV-EREIGNISSE ») | `kf-item` par événement : type, Kennzeichen, date, coût, description | **le même Ereignis**, éditable (✎) et supprimable (🗑) dans l'EreignisseTab plus bas dans le même fichier | Instantané mort : ni ✎, ni 🗑, ni lien. Le plus simple : réutiliser la ligne de l'EreignisseTab telle quelle. |
| C-10 | unterkunft | `src/modules/unterkunft/components/UnterkunftUebersicht.jsx:420`-`487` (« OPTIMIERUNG » et « KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN ») | lignes `.drow` nommant une Unterkunft / un Vertrag précis : « Miete offen + montant », « Frist verpasst », « Vertrag endet in N Tagen », « doppelte Miete » | la maison (`UnterkunftHaeuser.jsx` : payer, éditer) ou le contrat (`UnterkunftVertraege.jsx` : beenden, Zahlungsplan) | **Cinq alertes financières, zéro clic.** Chaque `.drow` porte déjà l'id : `onClick={()=>goto("unterkunft", {haus: d.hausId})}`. Le plus rentable du lot C. |
| C-11 | dateien | `src/modules/dateien/components/BaustellenPostfach.jsx:788`-`819` (bloc RECHNUNG) | ligne 🧾 : Nr., A-Nr., Kunde, Betrag, statut (idem pour les « manuell erfasst ») | la Rechnung émise, qui vit dans Rechnungsausgang/Finanzen | **Les lignes LN (l.780) et Tankbeleg (l.841) du même Postfach ont chacune leur « 📎 öffnen ».** Copier ce bouton sur la ligne Rechnung. |
| C-12 | dateien | `src/modules/dateien/components/BaustellenPostfach.jsx:976`-`985` (Sec UNTERKUNFT) | ligne 🏠 : nom, adresse, « X/Y belegt », coût mensuel | la fiche Unterkunft complète (locataires, historique, contrat) du module `unterkunft` | Pur résumé sans lien. `goto("unterkunft", {haus: u.id})`. |
| C-13 | verwaltung | `src/modules/verwaltung/components/VerwaltungBereich.jsx:93`-`101` et `:111`-`119` (DokumenteTab, radars « WER IST NICHT PLANBAR » / « LÄUFT DEMNÄCHST AB ») | `kf-item` : nom du Mitarbeiter gesperrt ou document qui expire, motif/type, échéance | l'Unterlagenkasten complet du Mitarbeiter | **Le geste existe déjà 100 lignes plus bas, dans le même écran** : la table ÜBERSICHT (l.212) fait `onClick={()=>setMaId(ma.id)}`. Copier sur les deux radars. |
| C-14 | koordination | `src/modules/koordination/components/GfCockpit.jsx:357`-`378` (`.gf-kacheln`, DASHBOARDS JE ABTEILUNG) | une carte par Abteilung (Kraftstoff, Fuhrpark, Verwaltung, Lohn, LN, Material, Statistiker) avec ses chiffres et ses alarmes ⚠ | l'écran complet de l'Abteilung | **`style={{cursor:"default"}}` est écrit à la main (l.364)** — décision de design à interroger, pas un oubli. Le bloc MORGEN-DIGEST juste au-dessus a, lui, un bouton « Öffnen » pour des faits équivalents. Ajouter `c.view` au calcul de `zahlen.kacheln` puis `onClick={()=>goto(c.view)}`. |
| C-15 | koordination | `src/modules/koordination/components/GfCockpit.jsx:427`-`435` (BerichteTab, dernier Bericht par Abteilung) | carte : titre + date du dernier Bericht | le Bericht complet, affiché plus bas dans « ALLE BERICHTE » | `lesen(b)` existe déjà dans le fichier (l.441). Le brancher sur la carte. |
| C-16 | koordination | `src/modules/koordination/components/TeamleiterBereich.jsx:645`-`676` (ÜBERWACHUNG — ALLE ABTEILUNGEN) | ligne par Abteilung : compteurs offen / überfällig / kritisch / erledigt | la liste des Aufgaben de cette Abteilung (aujourd'hui : filtre manuel dans « ALLE AUFGABEN ») | `onClick` → onglet « ALLE AUFGABEN » avec le filtre Abteilung pré-posé. |
| C-17 | koordination | `src/modules/koordination/components/GfCockpit.jsx:381`-`404` (MITARBEITER-DASHBOARD) | ligne par Mitarbeiter : nom, fonction, heures nettes, note | le profil complet du Mitarbeiter | Aucun clic. `goto("stammdaten", {maId: m.id})`. |
| C-18 | notation | `src/modules/notation/components/StellungnahmeBereich.jsx:504`-`517` (ERLEDIGT) | carte : titre + Baustelle + statut, **rien d'autre** | le texte, les Verursacher et la Schuldfrage — que **la même** Stellungnahme affichait tant qu'elle était « offen » | Le contenu est déjà rendu 60 lignes plus haut pour l'état « offen » : le mettre dans un `<details>` replié pour l'état « erledigt ». |
| C-19 | statistik | `src/modules/statistik/components/WirtschaftCockpit.jsx:272`-`289` (WIRTSCHAFTS-ALARME) | chaque ligne d'alarme (chip Baustelle + texte) et chaque ligne « doppelt? » | une Baustelle du tableau BAUSTELLEN-PILOTAGE **juste en dessous**, où vivent Erlöse/Kosten/Marge/Entscheidungen | Le clic d'ouverture existe déjà à la ligne 310-312 (vers `BaustellenDetail`). Le poser aussi sur la ligne d'alarme, avec le même argument. |

**Lecture d'ensemble de C :** dans **10 cas sur 19** (C-1, C-2, C-3, C-8, C-9,
C-11, C-13, C-14, C-15, C-19), **le geste d'ouverture existe déjà dans le même
fichier, sur une ligne voisine** — il n'a simplement pas été recopié sur la
tuile-alerte. Ce n'est pas un chantier de conception, c'est un chantier de recopie.

---

## D. CE QUI EST TENU (46 gestes vérifiés conformes)

| module / territoire | tenu | exemples de référence à copier |
|---|---|---|
| `legacy/App.jsx` | **10** | `:9943` `deleteAcc` — `wort:"LÖSCHEN"` **et** « Diesen Zugang **endgültig** löschen? » : **le modèle canonique de l'app** · `:7592` `freigebenWoche` — idem, « endgültig » · `:1834` `verwerfen` — corbeille correcte (gefahr + motif + « geht in den Papierkorb ») · `:3675` `dupB` · `:6623` `antragAblehnen` et `:7421` `ablehnen` (LN) — motif obligatoire, le refus part avec sa raison au demandeur · `:7622` `clearCache` — seul `gefahr:false` de l'app, **justifié par son propre texte** · `:2724` tuile `wm-card` — `role="button"` + `onClick` + `onKeyDown` Enter : **le modèle de tuile ouvrable** · `:12026` « Herunterladen » sur chaque Lohnabrechnung |
| kraftstoff + antraege + lohn + ln + abschluss | **8** | `kraftstoff/RevisionKnopf.jsx` — patron de reprise réutilisé partout (Anfrage, Buchung, Belegverlust, Rückzahlung) · `lohn/BueroTab.jsx:533` — corbeille exemplaire · `ln/LnManagementView.jsx:140` — corbeille + motif · `antraege/MaSonstigeAntraege.jsx:192` — `gefahr:false` **assumé** sur un refus non destructeur · `kraftstoff/LeitstandBericht.jsx` — KPI complets + tableau ouvrable vers `FahrtenDetail` · `ln/LnPruefPanel.jsx` bloc « prioritaet » — bouton « öffnen » · `kraftstoff/KraftstoffAbweichungen.jsx` — cartes déjà complètes |
| material + fuhrpark + unterkunft + fahrgemeinschaft | **5** | `fahrgemeinschaft/FahrgemeinschaftBereich.jsx:343` — corbeille réelle, gravité affichée = réalité · `fuhrpark/FuhrparkBereich.jsx:768` `widerrufen` — **évite volontairement de surpromettre** l'irréversible · `unterkunft/UnterkunftVertraege.jsx:143` `zahlungLoeschen` — dit ce qui part **et** ce qui reste · `UnterkunftVertraege.jsx:51` / `UnterkunftZuordnungen.jsx:81` `wiederOeffnen` — effet financier annoncé avant le geste · `fahrgemeinschaft/FgVorschlaege.jsx:170` `mitGrund` et ses quatre appelants |
| verwaltung + abwesenheit + datencenter + dateien | **8** | `verwaltung/RueckwegKnopf.jsx` — **un seul chemin** pour tous les retours du module · corbeille systématique de `VerwaltungBereich.jsx` (Dokumenttyp, Schulung, Kostenposition, PSA-Artikel, PSA-Bestellung) · `dateien/BaustellenPostfach.jsx:590` `delFoto` + `:631` `restoreFoto` (le retour **redemande** un motif) · `datencenter/DatencenterView.jsx:60` — dit que l'original reste intact · `VerwaltungBereich.jsx:1429` MedizinischTab — `wort:"LÖSCHEN"`, au-delà du minimum (Art. 9 DSGVO) · `BestaetigungenTab.jsx` — lecture seule assumée et documentée en tête de fichier · `VerwaltungBereich.jsx:1107` `uebertragVerfallAufheben` · `datencenter/DokumentPruefung.jsx` + `DokumentWaehler.jsx` — **aucune tuile morte** |
| koordination + chat + anschlaege + notifications + notation + todo + projekte | **9** | `koordination/GfCockpit.jsx:459` `loeschenFragen` — `gefahr:true` **et** « Dieser Schritt ist **unwiderruflich** » : **conforme à 100 %** *(relevé A1 réfuté, cf. §G)* · `todo/TodoEcke.jsx:210` `aufgabeLoeschenMitFrage` — rouge par défaut + « **endgültig** entfernt » + tâche nommée + cloche au donneur d'ordre ; **exporté hors du `onClick` exprès pour être testable** · `projekte/ProjekteBereich.jsx:215` — `gefahr:true` + `wort:"LÖSCHEN"` + motif · `anschlaege/SchwarzesBrett.jsx` `aendern` — préserve les Lesebestätigungen et le dit à l'écran · `chat/MaChatSchichten.jsx` — un message retiré reste visible « Gelöscht » · cartes de fil (`DispoChatFaeden.jsx`) et cartes Projekt : `onClick` d'ouverture · `NotificationCenter.jsx` — chaque entrée s'ouvre par `onOeffnen`, les groupes se déplient · `TeamleiterBereich.jsx` OrganisationRuecknahme — bouton verrouillé tant que le motif est vide |
| statistik + diagnose + einsatzsteuerung + durchfuehrung + bestaetigung | **6** | `statistik/StatistikBereich.jsx:1060` — corbeille exemplaire (`gefahr:true` + motif + « peut revenir ») · `diagnose/DiagnoseView.jsx:491` `protokolleLeeren` — « **Endgültig** leeren » dans le titre **et** dans l'`okLabel`, + motif multiligne + `wort:"LÖSCHEN"` : **le seul acte lourd pleinement conforme des six territoires modules** · `statistik/WirtschaftCockpit.jsx:309` — ligne de Pilotage ouvrable vers `BaustellenDetail` · `durchfuehrung/SchichtBestaetigung.jsx:84` — bouton inerte tant que le motif est vide, **avec l'explication du pourquoi** · `durchfuehrung/DurchfuehrungBoard.jsx:212` `alleBestaetigen` — geste de masse qui **nomme les personnes** avant de confirmer, `gefahr:false` cohérent (acte positif) · `lib/frage.js` + `FrageHost.jsx` — le rouge par défaut, filet de sécurité systémique |

---

## E. LES CINQ CORRECTIFS QUI COUVRENT LE PLUS DE TERRAIN

1. **`src/modules/ln/hooks.js:660` et `:760`** — poser la `frage()` **dans le
   hook**, pas dans les composants : couvre d'un coup A1-31, A1-32, A1-33, A2-12
   et A2-13 (**5 relevés, 3 écrans, 2 portes**).
2. **`MonatsAbschluss.jsx:79` + `LohnBereich.jsx:352` + `KlaerungTab.jsx:213`** —
   les gestes que la règle cite mot pour mot (« ferme un mois », « envoie à la
   paie ») **n'ont aucune confirmation du tout**. Le module `abschluss` n'importe
   même pas `frage`.
3. **`KostenInventar.jsx:45`** — le seul `<select>` de l'app qui écrit de l'argent
   au `onChange`. Un geste distrait déplace la répartition des coûts de tout un
   mois, sans retour visible.
4. **Une phrase, quarante endroits** — les 40 lignes de §A2 se corrigent toutes
   par la même ligne ajoutée au `details`. Le patron canonique est déjà dans le
   dépôt : `App.jsx:9943` et `DiagnoseView.jsx:491`.
5. **§C : recopier, pas concevoir** — 10 des 19 tuiles muettes ont leur bouton
   d'ouverture **déjà écrit dans le même fichier**, quelques lignes plus haut ou
   plus bas.

---

## F. CE QUI N'A PAS ÉTÉ COUVERT (à décider par le propriétaire)

- **Le patron « motif Pflicht + clic direct » sur les décisions non destructrices**
  (Annehmen/Ablehnen d'une Kraftstoff-Anfrage, d'un Antrag Tausch/Vorschuss,
  Genehmigen/Ablehnen LN…) se répète **des dizaines de fois** dans
  `LeitstandAnfragen.jsx`, `SonstigeAntraegeBereich.jsx`, `LnManagementView.jsx`.
  N'ont été retenus ici que les gestes **où l'argent part réellement** ou qui
  correspondent mot pour mot à un exemple de la doctrine. La liste exhaustive est
  un troisième audit à part entière.
- `src/modules/demo/components/` est **vide** ; la logique demo vit dans
  `src/modules/demo/global.js`, hors du périmètre « components », et n'est
  atteinte que par `DiagnoseView.jsx` (`demoSchalten`), déjà couvert.
- Les modules `pwa` et `verlauf` n'étaient assignés à aucun territoire.
- Les lignes Unterkunft / Fahrgemeinschaft de `BaustellenPostfach.jsx` (C-12)
  référencent des modules hors du territoire de l'auditeur qui les a relevées ;
  la fiche détaillée cible a été vérifiée existante par le consolidateur.

---

## G. VÉRIFICATION DU CONSOLIDATEUR (sondage au code, 12 points)

| point sondé | verdict |
|---|---|
| `MonatsAbschluss.jsx:79/155/157` — aucun `frage` | **confirmé** (`grep frage src/modules/abschluss/components/` : zéro occurrence) |
| `LohnBereich.jsx:352/641` — `freigeben` sans boîte | **confirmé** (l.352-357 : appel direct au repository) |
| `KostenInventar.jsx:45/71/74` — `<select>` et « ↺ Standard » sans boîte | **confirmé** (aucun import de `frage` dans le fichier) |
| `NotificationCenter.jsx:291` — « Erledigte aufräumen » sans boîte | **confirmé** (aucun import de `frage`) |
| `FuhrparkBereich.jsx:493/570` — `periodeEntfernen` sans boîte | **confirmé** |
| `AbwesenheitenView.jsx:176/179` vs `:121` | **confirmé** — la reprise a une `frage()` complète, la décision initiale aucune |
| `BaustellenPostfach.jsx:648/663/673` — `frage({titel})` seul | **confirmé** (trois appels au titre seul, contre `delFoto` l.590 complet) |
| `DiagnoseView.jsx:585` — Werksreset dit « umkehrbar » | **confirmé** mot pour mot |
| `MaterialLage.jsx:111-144` — tuiles sans `onClick` | **confirmé** (aucun handler sur les `.kf-item`) |
| `LnPruefPanel.jsx:95-129` — deux blocs sans ouverture | **confirmé** (le bloc « prioritaet » voisin, lui, a `onOeffnen`) |
| `App.jsx:9943` `deleteAcc` déclaré TENU | **confirmé** — « Diesen Zugang **endgültig** löschen? » + `wort:"LÖSCHEN"` |
| `App.jsx:2596` warnrow / `:1232` clearWeeks | **confirmé** — warnrow sans `onClick` ; clearWeeks a `wort` mais le mot « irréversible » n'est que dans le commentaire de code |

**Un relevé réfuté et retiré** — voir §D, ligne koordination :
`GfCockpit.jsx:466` était présenté comme « 🗑 Bericht sans `frage` ». Le code dit
l'inverse : le 🗑 de la ligne **522** appelle `loeschenFragen` (l.459), qui pose
`frage({gefahr:true, details:"Dieser Schritt ist unwiderruflich."})` — la ligne
466 citée est le `await ko.berichtLoeschen(b.id)` **à l'intérieur** de la boîte.
L'auditeur avait lu la porte sans remonter à son appelant. Reclassé **TENU**, et
c'est de surcroît l'un des cinq seuls endroits de l'app à porter la phrase exigée.

**Un relevé ajouté** : `LnManagementView.jsx:1234` et `:1273` (A1-32), que le
sondage de la porte partagée `tankbelegAufheben` a fait apparaître et qu'aucun
auditeur n'avait remonté.

**Trois familles fusionnées** (une porte, plusieurs écrans, un seul correctif) :
`tankbelegAufheben` (A1-32 + A1-33 + A2-13), `rechnungRepository.aufheben`
(A1-31 + A2-12), `deleteAcc` (`App.jsx:9943` TENU vs `:10468` A2-29).
