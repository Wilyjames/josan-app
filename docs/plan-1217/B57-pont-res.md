# LOT 57 — Le pont, domaine res (fenêtre B, 18.12.2026)

Branche `reprise/b57-pont-res-1218`, partie de `reprise/b56-pont-1218` (607b77687f), qui n'est pas encore dans la pose k.
Clé : la même, `vernetzung:pont_1218` (AUS). Aucune migration.

## Choix du domaine

Abläufe qui ont une suite, dont la fin n'est pas reconnue par le registre généré du LOT 56 et n'est pas un pas de retour :

| Domaine | res | plan | netz | projekte | verw | lohn | terrain | komm | geld | ln | notation |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Abläufe | **45** | 36 | 30 | 21 | 16 | 15 | 14 | 12 | 6 | 3 | 2 |

Le total est de 200. Prochain domaine : **plan (36)**.

## res : les 45, chacun à une seule place

Le banc `pont-res.test.js` ① vérifie que chaque Ablauf est à une seule place.

**28 fins faites à la main sont maintenant reconnues.**

- **26** par la table relue à la main `src/lib/vernetzung/pontDomaenen/res.js`. Une ligne par Ablauf donne la méthode du dépôt **exporté** qui fait le dernier pas.
  - **Conditions**, quand une méthode sert plusieurs pas :
    - `materialRepository.bewegungBuchen` : Ausgabe par la Dispo → `material.ablauf.ausgabe` ; le MA qui se sert → `material.ablauf.ma_selbstbedienung` ; Rückgabe → rien ;
    - `fuhrparkRepository.panneStatusSetzen` : seulement la décision `freigegeben` / `abgelehnt` ;
    - `nachfassenRepository.nachfassen` : seulement `tankanfrage` ;
    - `aufrechnungFreischalten` fermée (`an: false`) et `durchgefuehrtSetzen(…, false)` sont des retours : rien.
  - **Lexoffice** (RPC `lexoffice_schluessel_setzen`) : la fin est signalée, **la clé n'est jamais portée** (`geheim`).
  - **Paie** : `kraftstoffRepository.lohnabzugVorschlagen` → la suite `DL.lohn.kraftstoffAbzugEntscheiden` passe par V7.
    - Clé lohn AUS : rien.
    - Clé AN : au plus 3, l'ordre attend le Ja, aucune écriture sans lui.
- **2** par un appel explicite `pontEnde(ablauf, ref, objekt)`, ajouté **en bout de ligne existante** (aucune ligne ajoutée), car la fin est une fonction exportée qu'on ne peut pas envelopper :
  - `unterkunft/repository.js` · `unterkunftProblemMelden` → `unterkunft.ablauf.problemMa` ;
  - `unterkunft/planBedarf.js` · `bedarfMelden` et `bedarfMeldenKreis` → `unterkunft.ablauf.wochenplanBedarf`.
- Le banc ② pose la table sur les **vrais modules** : chaque méthode existe sur l'objet exporté et s'enveloppe, pour les 24 lignes res et pour les 16 dépôts du registre du LOT 56.

**17 fins automatiques** : aucune main ne les fait, le pont ne les suit pas. La raison est donnée dans `RES_AUTOMATISCH`.

| Origine | Nombre | Abläufe |
|---|---|---|
| Serveur : Glocken SQL, Edge-Funktion | 9 | `D5.fuhrpark.*` ×3, `D5.kraftstoff.*` ×2, `D5.material.*` ×3, `D5.unterkunft.fristenGlocken` |
| Wächter | 3 | Fuhrpark, Material, Unterkunft |
| Autopilot | 2 | `kraftstoff.ablauf.system`, `fahrgemeinschaft.ablauf.autopilot` |
| Automatisch | 1 | `material.ablauf.fehlschlag_automatisch` |
| Nachsenden hors ligne | 1 | `material.ablauf.rueckgabe_nachsenden` |
| Glocke d'une vue | 1 | `fahrgemeinschaft.ablauf.aktualitaet` |

Les 9 fins serveur ne peuvent être suivies que côté serveur (V7 serveur). Les 8 autres se feraient par un appel du Wächter. C'est à décider : ce n'est pas « à la main ».

## Les fins de retour : jamais de suite

Une « fin » du catalogue qui est un **pas de retour** ne lance plus rien, ni par le registre ni par un appel explicite. `PONT_RETOUR` est généré par `pont-bauen.mjs`.

- **Règle** : le nom du dernier pas dit un retour (zurück…, rückgängig, aufheben, wiederherstellen, storno, absagen, wieder öffnen, widerrufen, verwerfen, löschen, entfernen…). L'Ablauf a au moins deux pas, et l'un d'eux n'est pas un retour.
- Un Ablauf d'un seul pas de retour garde ses suites, car le retour est son but : par exemple `kraftstoff.ablauf.papierkorb`, `D4.papierkorb.zurueckholen`, `D1.bestaetigung.wocheZuruecknehmen`.
- Effet sur le LOT 56 : 25 de ses 92 Abläufe étaient des fins de retour. Le registre en garde **67**.
- Les 57 fins de retour sont listées ci-dessous **pour le catalogue D1**, qui sera corrigé à part :

| Domaine | Ablauf | « Fin » du catalogue (pas de retour) |
|---|---|---|
| plan | `D1.abwesenheit.krankAusDurchfuehrung` | `abwesenheit.krankAusDurchfuehrungZuruecknehmen` |
| plan | `D1.app.assistentPlan` | `app.assistentPlanZuruecknehmen` |
| plan | `D1.app.maDispoChat` | `app.dispoNachrichtLoeschen` |
| plan | `D1.app.maNachweise` | `app.eigenenNachweisEntfernen` |
| plan | `D1.app.rechnungRegister` | `app.rechnungsausgangEntfernen` |
| plan | `D1.app.zugangVergeben` | `app.passwortZuruecksetzen` |
| plan | `D1.bestaetigung.einsatzleitungNimmtAuf` | `bestaetigung.rueckmeldungZuruecknehmen` |
| komm | `D1.dispoteam.alleMitarbeiter` | `dispoteam.alleNachrichtLoeschen` |
| komm | `D1.dispoteam.direktnachricht` | `dispoteam.direktnachrichtZuruecknehmen` |
| komm | `D1.dispoteam.erinnerung` | `dispoteam.erinnerungAbsagen` |
| plan | `D1.durchfuehrung.feststellen` | `durchfuehrung.fahrerZurueckKaskade` |
| plan | `D1.koordination.aufgabeZuweisenUndPruefen` | `koordination.aufgabePruefungAufheben` |
| plan | `D1.koordination.berichtLesenUndBearbeiten` | `koordination.berichtWiederherstellen` |
| plan | `D1.koordination.entscheidungKorrigieren` | `koordination.entscheidungZuruecknehmen` |
| plan | `D1.koordination.organisationAkzeptieren` | `koordination.organisationZuruecknehmen` |
| plan | `D1.koordination.zielSetzenUndPruefen` | `koordination.zielAdressGlockenZurueckziehen` |
| ln | `D2.ln.einreichung` | `ln.lnEinreichungEntfernen` |
| ln | `D2.ln.rechnung` | `ln.rechnungAufheben` |
| ln | `D2.ln.rechnungBestaetigen` | `ln.rechnungAufheben` |
| ln | `D2.ln.zeitraum` | `ln.boxZuordnungAufheben` |
| notation | `D2.notation.durchfuehrungMalus` | `notation.puenktlichkeitStornieren` |
| netz | `D2.tagesbericht.netzEskalationEinstellen` | `tagesbericht.funktionLastZuruecksetzen` |
| netz | `D2.tagesbericht.netzStufenEinstellen` | `tagesbericht.schrittSteuerungZuruecksetzen` |
| netz | `D2.tagesbericht.netzVorschlagEntscheiden` | `tagesbericht.netzVorschlagVerwerfen` |
| netz | `D2.tagesbericht.tagesberichtSchreiben` | `tagesbericht.gfPunktZurueckziehen` |
| plan | `D4.anforderungen.anforderungStellen` | `anforderungen.anforderungZurueckziehen` |
| plan | `D4.antraege.tauschBeantragen` | `antraege.tauschZurueckziehen` |
| netz | `D4.assistent.auftragMitJa` | `assistent.auftragZuruecknehmen` |
| verw | `D4.audit.auditMappeVorbereiten` | `audit.mappeZurueckziehen` |
| verw | `D4.dateien.dokumentSakra` | `dateien.dokZurueckAnManager` |
| terrain | `D4.phasec.dokumentVersand` | `phasec.lnZurueckAnManager` |
| geld | `D4.statistik.eigeneKosten` | `statistik.eigeneKostenLoeschen` |
| verw | `D4.verwaltung.dokumentRegister` | `verwaltung.dokumentTypEndgueltigLoeschen` |
| verw | `D4.verwaltung.medizinisch` | `verwaltung.medDokumentLoeschen` |
| verw | `D4.verwaltung.personalakteDokument` | `verwaltung.dokumentEndgueltigLoeschen` |
| verw | `D4.verwaltung.psaAusgabe` | `verwaltung.psaBestandZurueckbuchen` |
| verw | `D4.verwaltung.psaBestand` | `verwaltung.psaArtikelWiederherstellen` |
| verw | `D4.verwaltung.urlaubAntragWirkung` | `verwaltung.urlaubStornieren` |
| terrain | `D4.zeitbefund.abwesenheitZeitraum` | `zeitbefund.ruecknahmeAbwesenheit` |
| terrain | `D4.zeitbefund.istErfassung` | `zeitbefund.ruecknahmeNachPlan` |
| lohn | `D4.zeitbefund.lohnAbrechnung` | `zeitbefund.abrechnungZuruecknehmen` |
| terrain | `D4.zeitbefund.praesenzQualifizieren` | `zeitbefund.ruecknahmeQualifizierung` |
| lohn | `DL.lohn.bueroPersonalPflegen` | `lohn.bueroPersonWiederherstellen` |
| lohn | `DL.lohn.freigabe` | `lohn.freigabeZuruecknehmen` |
| lohn | `DL.lohn.konditionSetzen` | `lohn.konditionenZuruecknehmen` |
| res | `fahrgemeinschaft.ablauf.fahrerAusfall` | `fahrgemeinschaft.fahrgemeinschaft.fahrerZurueck` |
| res | `fahrgemeinschaft.ablauf.vorschlag` | `fahrgemeinschaft.entfernen` |
| res | `fuhrpark.ablauf.flotte` | `fuhrpark.loeschen` |
| res | `fuhrpark.ablauf.schaden` | `fuhrpark.abzugZurueckziehen` |
| res | `kraftstoff.ablauf.leitstandPruefung` | `kraftstoff.pruefungWiederOeffnen` |
| res | `kraftstoff.ablauf.postfachTankbeleg` | `kraftstoff.tankbelegDirektLoeschen` |
| res | `material.ablauf.katalog` | `material.inventarLoeschen` |
| projekte | `projekte.ablauf.projektAnlegenMachbarkeit` | `projekte.machbarkeitVarianteVerwerfen` |
| projekte | `projekte.ablauf.projektAufsetzen` | `projekte.machbarkeitVarianteVerwerfen` |
| projekte | `projekte.ablauf.qmFreigabe` | `projekte.qmFreigabeZurueckziehen` |
| res | `unterkunft.ablauf.haus` | `unterkunft.unterkunft.loeschen` |
| res | `unterkunft.ablauf.zuordnung` | `unterkunft.unterkunftZuordnung.wiederOeffnen` |

## Preuve

- `src/__tests__/b57-pont-res/pont-res-pglite.test.js` (9) : monde du LOT 55/56, niveaux par la porte du pupitre.
  - Material Ausgabe à la main → `ma_uebernahme`, niveaux 1 / 2 / 3 / 4 = signal / Vorschlag / attend le Ja / Einspruch.
  - Mitnehmen → son propre Ablauf. Le Zwilling qui fait le même geste → rien.
  - Fuhrpark : `an_leitung` → rien ; `freigegeben` → suite au niveau réglé, plafonnée par son geste (`reparaturAbschluss` : 1, signal seul).
  - Kraftstoff → paie : clé lohn AUS → rien ; AN, 4 demandé → 3, l'ordre attend le Ja, aucune autre écriture.
  - `pontEnde(problemMa)` → `problemBuero`. Une fin de retour : rien, pas même au journal.
- `src/lib/vernetzung/__tests__/pont-res.test.js` (6) : partage des 45 ; vrais modules ; conditions ; Lexoffice sans clé ; appels explicites ; fins de retour.
- `pont.test.js` (8) et `b56 pont-pglite` (14) : toujours verts.

## Résultats

Résultats, en UTC et en Europe/Berlin :

- **319 fichiers, 3223 tests verts** dans chaque fuseau.
- Les fichiers :
  - b57 9/9, `pont-res` 6/6, `pont` 8/8, b56 14/14, b55 55/55 ;
  - tout `src/lib/vernetzung/__tests__` ;
  - les **206 bancs** qui touchent `unterkunft/repository.js` ou `planBedarf.js` ;
  - les 29 bancs de `logEreignis`, `vertretung-pglite`, `glocke-push-noetig`, `garde-paie`, `t34-keine-lohndaten`, `sim5-x04` ×9, `auto-max-pglite`, T12, wache1, wache2, `autopilot-1214` ×8.
- `pont-bauen --check` : à jour. Index des fiches, manifeste des clés et echtzeit : inchangés.
- Build factice : 140 assets (limite 400). Les tables de domaine ne créent aucun fichier de plus : elles chargent des modules déjà dans le build. Aucune occurrence des hôtes réels.
- Paie : 896 fichiers identiques à l'octet à pose-1217-k.
- App.jsx, AssistentFrage.jsx et les fichiers épinglés : non touchés.
