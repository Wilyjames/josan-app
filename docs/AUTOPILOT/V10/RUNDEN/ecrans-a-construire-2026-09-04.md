# Écrans et portes qui demandent encore un changement de code — 04.09.2026, 09 h 40

Tiré des listes « offen » des neuf constructeurs de la ronde 7 (74 points), nettoyé de ce que la session a réglé depuis (libellés, traductions, matrice `ln` / `einsatz_freigabe`, G8, cloches de la Verwaltung). La garde G8 est verte : toute porte d'écriture existante a son écran. Ce qui suit, ce sont des FONCTIONS qui n'existent pas encore, des boutons absents sur un écran existant, des gardes manquantes, et six décisions à trancher. Ordre dans chaque bloc : argent et dignité d'abord.

## A. Écrans neufs (un tick chacun)

1. **Chat — écran Dispo sur le fil de Schicht** (S61) : einsatzleiter, material et teamleiter ne peuvent pas écrire sur le fil d'un chantier depuis leur profil. Liste des fils de la semaine + fenêtre de conversation côté Dispo ; `schichtKonvId` est branchée, la clé de fil est la même que côté Mitarbeiter.
2. **Lohn — la Freigabe par salarié** (S24, S40) : `lohnRepository` n'expose aucune `freigeben()` ; `freigegebenVon` / `freigabeTs` ne sont écrits que par la graine de démo. Porte neuve complète : qui libère, ce que la Freigabe verrouille, qui la voit, comment elle se reprend.
3. **Datencenter — DokumentPruefung avec cycle de statut** (S68) : quatre listes en lecture, un seul « ansehen ». Le passage neu → in_bearbeitung, la note « Verlängerung angefordert » et l'envoi de la demande n'existent nulle part.
4. **Verwaltung — onglet « Bestätigungen » dans la Personalakte** (S02) : la confirmation par procuration n'est visible ni dans la Personalakte ni par la vue `verlauf` (que le profil verwaltung n'a pas). Lecture seule de state:conf2 / state:warueck pour le Mitarbeiter ouvert.
5. **Dateien — le suivi (Stand) affiché dans le Baustellen-Postfach** : le statut d'une pièce ne se voit et ne se retire que depuis le Datencenter.
6. **Diagnose — trois écrans sans appelant** : « Sentinelle — Konstate » (lib/sentinelle.js liesKonstate, dont la divergence au centime sur la paie), « Datei-Integrität » (lib/fileindex.js), « Warteschlange » (storage.js aussteh*).
7. **Unterkunft — vue « beendete » + `zuordnungWiederOeffnen`** : `beenden` pose beendet:true et personne ne le lève.
8. **Notifications — « les trois derniers clics »** : `letzteLesemarkierungZuruecknehmen` ne rend que le dernier lot ; ajouter le paramètre `lot` et la liste à l'écran.

## B. Boutons ou portes à poser sur un écran existant

**Argent**
- Kraftstoff — verrou du mois clos sur les portes ANCIENNES : annehmen, ablehnen, belegPruefen, lohnabzugVorschlagen, lohnabzugBestaetigen (seules les sept portes de retour l'appellent). Change le comportement de portes couvertes par des bancs : un tick à soi.
- Kraftstoff — corbeille du Tankbeleg : `tankbelegDirektLoeschen` reste un filter sec sur une pièce comptable ; `geloescht:true` + Papierkorb + `tankbelegWiederherstellen`.
- Material — `bewegungMengeKorrigieren` (la Menge d'une Ausgabe est gravée) ; `annahmeKorrigieren` (réception signée irréversible, modèle : rueckgabeNeuEntscheiden) ; `stornoAufheben` et ouvrir le storno à MATERIAL_SCHREIBT (App.jsx:7754 garde `admin`) ; Ausgabe planifiée dans le futur (`geplantFuer`) ; Verlust / Schaden comme deux types de mouvement nommés.
- Statistik — StatistikBereich : envoyer `datum` et `drole` à `kostenZuordnen` (:271, :299) ; gardes de rôle sur « Vorschlag annehmen », « Manuell zuordnen », « Ablehnen → pauschal » (armés quel que soit le droit) ; « alle ablehnen » et sélection partielle.
- Diagnose — `sammleBackup` / `backupHerunterladen` sans Verlauf ni cloche ; Werksreset sans motif ni cloche (S96, S100) ; « Aus Datei wiederherstellen » ne refuse pas une photo vide (backupPruefen ne pèse rien).

**Dignité**
- Anträge — `checkinKorrigieren` + `puenktlichkeitStornieren` : la note de ponctualité posée par un check-in est figée.
- Fuhrpark — `protokollWiderrufen` : le PV signé libère/attribue le véhicule et fige les km, aucun retrait dans tout le dépôt (marquer, ne pas supprimer).
- Fahrgemeinschaft — `empfangZurueckziehen` : « Ich komme » est terminal par personne ; la porte manque, le bouton vit dans App.jsx:10890. Corbeille de la Fahrt supprimée (`wiederherstellen` sur state:fahrgemeinschaft_papierkorb).
- LN — porte `entkoppeln` (S77) : dé-cocher un LN accepté dont le chantier disparaît (personne n'est en faute, différent d'akzeptanzZuruecknehmen).

**Gardes et cohérence**
- Verwaltung — `einsatzFreigabeEntscheiden` (repository.js:1078) sans verrou de mois ni garde de rôle (seule la porte de retour les porte) ; remplacer `EINSATZ_FREIGABE_ROLLEN` par `darfSchreiben("einsatz_freigabe", …)` et faire voyager schreibRechte depuis AbwesenheitenView.
- Verwaltung — `psaArtikelLoeschen`, `dokumentTypLoeschen`, `psaBestellungLoeschen` : filter secs avec frage() sans motif ; corbeille.
- Unterkunft — gestes anciens de UnterkunftVertraege (anlegen, beenden, planErzeugen, erfassen, klaerung, Regeln) sans garde de rôle.
- LN — le `<select>` LN_STATI d'App.jsx:6960 fait passer un LN de `geprueft` à n'importe quel statut sans motif ni trace : passer par `akzeptanzZuruecknehmen` ; `lnEntscheider` → `schreibRollen("ln", …)`.
- App.jsx — « 🗑 Einsatzplanung entfernen » (:10146) sans garde de rôle (la Verwaltung l'atteint) ; libellés des 17 domaines rendus sans tt() (:10430) ; `ROLE_TOPICS[drole]` lu brut au lieu de `themenVon(drole)` (:1837).
- Einsatzsteuerung — GeoLauf sans `drole` ni Schreibrechte (App.jsx:5028) : la correction du km ne se monte pour personne ; inventaire des commandes `befehle.metier` / `schichtAendern` non fait.
- Anschläge — ✎ ne change pas la Zielgruppe (le select manque) ; « Geändert am » absent côté MaAnschlaege.
- Chat — `useMaSchichten` sans appelant : brancher ou retirer.
- lib — baustelleCascade sans rôle (garde = le menu) ; storage : tracer la coupure du rejeu sans remettre l'événement dans la file.

## C. Décisions à trancher (le propriétaire)

1. Unterkunft — occupation PAR LIT et PAR NUIT (S91/S98) : changement de modèle (lits nommés, refus « B3 belegt 14.–18.09 ») ; la règle 15 dit aujourd'hui « alerte, jamais blocage ».
2. Anträge — faut-il un bouton 🗑 de suppression (corbeille construite, retour branché), ou `entfallen` suffit-il ?
3. Verwaltung — ressaisir un document archivé doit-il le ressusciter en silence ? (aujourd'hui non, exprès : la porte de retour avec motif existe).
4. Lohn — Papierkorb du Büro : purge définitive ? (droit, motif, délai, mois clos entre-temps).
5. Droits — domaines `lohn_abzuege` / `lohn_export` : la liste standard serait un arbitrage, pas une mesure.
6. Wochenplan — que engage `mat[mi].tag` (matériel sur un jour sans Schicht) vis-à-vis du mois clos ?

## D. Instrument (pas des écrans)

- L'Œil écrase ~/JosanV10/aktuell/<clé>.png à chaque lauf : garder le PNG par empreinte quand `pixels` vaut ÉCART.
- Treize bancs du tronc lisent des rapports vivants (*-LETZTER-LAUF.json, SCHIRM-PORTE-P<n>.json) : les réancrer sur des copies figées (K-1971).
- Sonde a9-r04 : l'assertion « Ablehnen » y est saine (elle exige que chaque bouton désactivé nomme pourquoi) — ne pas la « corriger » par ressemblance avec K-1907.
