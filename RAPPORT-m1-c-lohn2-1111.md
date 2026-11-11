# RAPPORT — M1.c-lohn2 — branche `m1/c-lohn2-1111`

Poste : revue complète de `src/modules/lohn/components/` (33 fichiers) + leurs bancs.
Base : `origin/coord/train-ecrans-5` @ac82d59cc (0 derrière, 2 devant + ce rapport). Aucune migration. Aucun interrupteur (aucun calcul de paie changé, aucun droit retiré).

## Fichiers gelés (non écrits, relus seulement)
Lots K et C : `BueroTab.jsx`, `KonditionenGueltigAb.jsx`, `LohnBereich.jsx`, `LohnabzuegeTab.jsx`, `PruefassistentPanel.jsx`, `VertragsWochenstunden.jsx`.

## Fait (2 commits poussés)
### dcf277383 — Klärung (`KlaerungTab.jsx`, neuf : `klaerungSchirm.js`)
- K-1 pendant la lecture, et après une lecture tombée, l'écran disait « Keine offenen Klärungen — die Freigabe ist nicht blockiert. » → il dit qu'il lit / qu'il n'a rien mesuré.
- K-2 un cas `verworfen` restait compté dans « Klärung erforderlich · n » → sorti du compte, jeton « verworfen · n ».
- K-3 « Frage an Einsatzleitung » offert sans droit d'écriture `lohn` (règle X05 incomplète) → gardé comme ses voisins (la porte refusait déjà).
- K-4 la porte `fragen` attend une clef d'émetteur que l'écran ne passait pas ; aucun bouton ne se taisait pendant l'envoi → clef frappée à l'ouverture du champ, verrou `einmal` sur les 6 écritures, champ obligatoire vide = bouton grisé avec motif.

### fd82c94d2 — Nachweis, Büro-Personal, AZK, Kalender
- N-1 `NachweisTab.jsx` : document, PDF, impression, PDF groupé et saisie « AZK Vormonat » proposés avant la lecture des sources (un Nachweis sans Urlaub/Krank/Büro, et une écriture qui réécrit tout `state:nachweis`) → rien avant la première lecture réussie ; lecture tombée dite en rouge. AUCUNE ligne décalée (fichier cité par n° de ligne).
- N-2 journal AZK : « auszahlung » et « ausgleich » (automatiques) titrés « Korrektur (Hand) » → leur nom propre (`nachweis/schirmRegeln.js`).
- N-3 dates du journal / des corrections en clef ISO → lisibles.
- P-1 `BueroPersonal.jsx` : Konditionen non lues (lecture en cours ou tombée) écrites en blanc — la porte écrit le jeu entier, Fixgehalt/Soll passaient à null → verrou d'état avec motif (`bueroPersonalSchirm.js`).
- P-2 « Austreten » (try sans catch), « Wiederherstellen » (erreur rangée là où rien ne la rend), « als Büro-Personal führen » (`EinsatzbereichFeld.jsx`, try sans catch) → le refus se dit.
- A-1 `AzkEinstellungen.jsx` : « gültig ab » ouvert sur le mois d'UTC → mois de Berlin.
- B-1 `BueroKalender.jsx` : clic écarté nommé par sa clef ISO → date lisible.

## Bancs (codes nus)
- Avant : `npx vitest run src/modules/lohn` → 1077 fichiers, 2870 tests, 0 rouge, code 0.
- Neufs : `lohn2-klaerung-schirm.test.jsx` (7 rouges sur l'ancienne source → 13 verts), `lohn2-nachweis-schirm.test.jsx` + `lohn2-buero-azk-schirm.test.jsx` (13 rouges → 23 verts).
- Après : `npx vitest run src/modules/lohn` + les 18 bancs hors lohn qui épinglent mes fichiers → 1178 fichiers, 3197 tests, 0 rouge, code 0.
- `npx eslint src/modules/lohn/components` → 0 erreur, code 0 (3 avertissements anciens : BueroTab ×2 gelé, NachweisTab l.206 voulu R3.3).
- Deux épingles existantes avaient rougi sur mon premier jet (anc-pose-lohn fenêtre 1, fiche 06.09 « aucun libellé avec … ») : source alignée, bancs intacts.

## NON FAIT
- Écrans dans les 3 tailles (390/820/1440) au Playwright : NON joué. Vite local + `?dev=dispo` + profil Lohnbuchhaltung marchent ; l'ouverture d'un écran Lohn par URL retombe sur `/lage` (il faut passer par le menu ☰ `menue-oeffnen` puis `menue-eintrag-lohnmonat`). À reprendre là.
- Lenteur : aucune mesure avant/après.
- Revue non finie de : `ZuschlagSaetze`, `ZuschlagRegelZusatz`, `AzkAuszahlungFelder`, `StundensatzMatrix`, `FeiertageListe`, `IstzeitFehltHinweis`, `AzkModusJeMa`, `AbwesenheitHinweise`, `LohnSperrenBaustelle`, `RechnungsausgangImport`, `NachweisSammelPdf`, `DatevPnrFeld`, `VmaAussendienstFeld`, `LohnBetragHinweis`, `nachweis/AussendienstKnopf` (lus en diagonale, rien corrigé). `AzkMonatsentscheid`, `DatevPnrUebernahme`, `Sammel*Knopf` : lus, rien à corriger relevé.
- RENDU à A : pas encore écrit.

## Fautes reçues NON traitées
1. P068-F2 MAJEUR (bus 20261111T084358Z-M1_r16c-M1_c-lohn2-m7v9) : `NachweisTab.jsx` AZK-Korrektur, « 7:30 » buchée +7 h ; correction proposée `onGueltig` sur le ZahlFeld + bouton grisé ; banc rouge sur a/parcours-068-1111 @7e2708bc3d. Fichier libre, à moi. Attention : sans décaler de ligne.
2. P098-5 (bus 20261111T035055Z-A_l-p098-M1_c-lohn2-md4q, copie) : `gefahr: false` à `LohnBereich.jsx:709, 894` (GELÉ lot K → à M1.lot-k) et `bueroPlausi.js:121` (racine → M1.c-lohn1). Non transmise.
Aucun des deux messages n'est acquitté.

## Fautes relevées chez d'autres, NON envoyées
- Pour M1.c-lohn1 : `nachweisQuellen.js#nachweisQuellenLesen` lit par `sGetViele(…, null)` puis remplace chaque `null` par `[]`/`{}` : une lecture tombée ressort « lue et vide », ma garde N-1 ne la voit pas. Non mesuré au banc.
- Pour M1.lot-k (fichiers gelés) : rien de relevé (non relus en profondeur).

## À signaler
- Les deux commits poussés (dcf277383 et la tête) portent une ligne « Co-Authored-By » avec un nom de modèle, écrite avant que je lise la consigne §7 du chef. Laissés tels quels (pas de force-push).

## POINT D'ARRÊT
SAUVEGARDE §8 reçue 08:46Z : arrêt. Reprendre par : (1) P068-F2 ; (2) transmettre P098-5 à lot-k et c-lohn1 ; (3) fin de revue des 15 petits fichiers ; (4) Playwright 3 tailles ; (5) RENDU à A.
