# AUDIT-1111 — domaine Verwaltung (M2.audit-verwaltung)

Base : prod `coord/train-ecrans-5` = 32i @c15b37dde7. Branche `m2/audit-verwaltung-1111`. Lecture seule du code : seuls ce rapport et les bancs `src/__tests__/m2-audit-verwaltung/*.rouge.test.js(x)` sont ajoutés.
Bancs rouges : ils ne jouent que sur demande, `VERW_ROUGE=1 npx vitest run --maxWorkers=1 src/__tests__/m2-audit-verwaltung/`. Sans la variable, ils sont sautés (13 fichiers, 21 cas). Toutes les données sont inventées.

## 1. Périmètre et lecture
90 fichiers lus sur 90 :
- `src/modules/verwaltung` : 42 fichiers, dont `repository.js` (3946 lignes), `logic.js`, `funktionenRepository.js`, `hooks.js`, `sichereLesung.js`, tous les petits modules et `components/*`.
- `src/modules/stammdaten` : 9 fichiers.
- `src/modules/bestaetigung` : 20 fichiers.
- `src/modules/diagnose` : 14 fichiers.
- `src/modules/ma-profil` : 5 fichiers.

Côté serveur, on a lu les policies de `mitarbeiter`, `schicht_bestaetigungen` et `wochen_bestaetigungen`, et la porte KV `state:verwaltung` (`authorize('verwaltung.write')`). On s'est appuyé sur la matrice mesurée `docs/PREUVES-1111/MATRICE-RLS-1111.md` de M2.s-droits.
Pour `App.jsx`, seulement les points de montage : Stammdaten l.18404, l.18646 et l.19369.

### Inventaire des écritures (fonction → clé ou table → garde)

| Fonction | Écrit | Garde (torWache) | Banc |
|---|---|---|---|
| `dokumentSpeichern`, `dokumentEndgueltigLoeschen`, `dokumentPruefen` | state:personalakte puis state:verwaltung | verwaltung | oui (cas neuf) ; rejeu après Kollision NON COUVERT → AV-03/04/05 |
| `dokumentTypSpeichern`, `…Loeschen`, `…Wiederherstellen`, `…EndgueltigLoeschen`, `dokumentTypPflichtUmschalten` | state:verwaltung (+ miroir dokument_typen) | verwaltung | oui |
| `dokumentLoeschen`, `dokumentWiederherstellen`, `schulungSpeichern`, `schulungLoeschen`, `schulungWiederherstellen` | state:verwaltung (+ miroir schulungen) | verwaltung | oui ; mois clos au milieu NON COUVERT → AV-17 |
| `medizinischOeffnen` | state:personalakte (journal) | verwaltung | oui |
| `mitarbeiterEntfernt` (cascade) | state:verwaltung, state:qualis, state:antraege, repositories voisins | verwaltung | Teamleiter NON COUVERT → AV-16 |
| `urlaubSpeichern`, `urlaubJahrUebernehmen`, `urlaubVerbuchen`, `urlaubStornieren` | state:verwaltung.urlaubKonto (+ urlaubFreigaben) | urlaubkonto | Verbuchen par le Teamleiter NON COUVERT → AV-06 |
| `einsatzFreigabeAnfordern`, `…Entscheiden`, `…Zurueckziehen` | urlaubFreigaben | antraege / einsatz_freigabe | oui |
| `urlaubVorlageSetzen`, `urlaubVorlageEntfernen`, `uebertragVerfallBuchen`, `uebertragVerfallAufheben` | state:verwaltung | verwaltung | oui |
| `dokumentAblaufMelden` | cloches seulement (retire aussi) | — | lecture tombée NON COUVERT → AV-07 |
| `kostenSpeichern`, `kostenLoeschen`, `kostenWiederherstellen` | kostenPositionen (+ state:statistik.zuordnungen, miroir kosten_positionen) | verwaltung | oui ; le miroir n'est jamais supprimé (NON COUVERT, miroir éteint) |
| `psaArtikel*`, `psaBestellung*`, `psaLieferungStornieren` | psaArtikel, psaBestellungen, kostenPositionen | verwaltung | supprimer puis restaurer NON COUVERT → AV-14 |
| `funktionenSetzen` | maFunktionen | verwaltung | oui |
| `funktionenBestaetigen`, `funktionenZuruecknehmen` (funktionenRepository) | app:stammdaten.mitarbeiter[].funktionen + maFunktionen | — | oui |
| `dokumentRegelSetzen` | app:stammdaten.dokumentRegel (par le `schreiben` de l'appelant) | DOKUMENTREGEL_ROLLEN + surcharge | oui |
| `personalakteTrennen`, `standardTypenSicherstellen`, `dokumentTypenDublettenZusammenfuehren` | state:personalakte / state:verwaltung | ohneWache (système) | oui |
| `seedeDemoVerwaltung`, `seedeDemoBestaetigung` | démo seulement | — | — |
| `bestaetigungRepository.antwort`, `.wocheBestaetigen`, `.zuruecknehmen` | state:conf2 (+ cloches, Verlauf) | bestaetigung | oui |
| `bestaetigungRepository.bloeckeVerschieben`, `.zeileEntfernt` | state:conf2, state:warueck, state:planungsfaelle | bestaetigung | sans clé NON COUVERT → AV-11 |
| `rueckRepository.erfassen`, `.verwerfen`, `.validieren`, `.zuruecknehmen`, `.erinnern`, `.fallErledigt`, `.abwesenheitAbgleichen` | state:warueck, state:conf2, state:erinner, state:planungsfaelle | bestaetigung | mois clos sur validieren NON COUVERT → AV-12 |
| `bestaetigungNamenRepository.umhaengen` | state:conf2 + state:warueck | bestaetigung | oui |
| Diagnose : backfill, restauration | sous interrupteur, mot tapé, double question, drapeau busy | — | oui |
| `KontoUmhaengen` | admin seulement, confirmation, busy | — | oui |

### Lectures des données d'un collègue
- **Pièces médicales** : `medizinSicht` et `medizinmaske` les masquent sans `personal.gesundheit_lesen`. Côté serveur, `state:verwaltung` se lit entier seulement avec `dokumente.medizinisch.select` (20261106120500). Faute neuve à l'écriture : AV-08.
- **Personalakte** : clé à part (state:personalakte). Lecture serveur : Adm, GF et Vw (matrice).
- **Profil MA** (`ProfilTeamNachweise`) : non montré sous viewAs (admin seul). RAS.
- **Diagnose** : journal d'erreurs lisible par QM, ce qui est la décision W4. RAS.

## 2. Fautes neuves (16), chacune prouvée par un banc rouge sur 32i

| N° | Gravité | Fichier:ligne | Cause | Banc | Porteur |
|---|---|---|---|---|---|
| AV-01 | MAJEURE | supabase/migrations/20260717000005_rls.sql:304 (policy `mitarbeiter_schreiben`, `for all`) | Le droit `mitarbeiter.write` (« pflegen ») ouvre aussi le DELETE REST. Teamleiter, Verwaltung, GF et Admin peuvent supprimer une fiche `mitarbeiter`, avec cascade sur ma_dokumente, ma_funktionen, urlaub_konto, urlaub_buchungen, ma_nachweise, etc. Aucun chemin de l'app ne supprime : le départ est un Austritt. Correction : séparer une policy delete fermée, derrière un interrupteur AUS. | av-01-mitarbeiter-delete-rest (pglite) | chef-serveur-2 |
| AV-02 | MAJEURE | src/modules/verwaltung/logic.js:161 (`dokumentPruefung`) | Bestandsschutz par `createdAt < 2026-08-04`. Une pièce ancienne renouvelée sans contrôle (S205-2 retire `pruefung`) redevient « geprueft » et ne bloque pas le plan. C'est le cas de presque tout le stock réel. Un `createdAt` vide vaut aussi « geprueft ». | av-02-bestandsschutz-nach-erneuerung | M2 |
| AV-03 | MAJEURE | src/modules/verwaltung/repository.js:837-854 (`dokumentSpeichern`) | Geste à deux clés : une Kollision sur state:verwaltung rejoue le geste, qui relit une Akte déjà changée. `dateiGewechselt` devient faux et l'ancien « geprüft » reste sur le fichier neuf. | av-03-05-kollision-zwei-schluessel | M2 |
| AV-04 | MAJEURE (RGPD art. 17) | repository.js:983-998 (`dokumentEndgueltigLoeschen`) | Même rejeu : au second passage, `dateiId` est nul. `dateiEntfernen` n'est jamais appelé, et le binaire médical reste dans le stockage, orphelin. Le Verlauf dit « keine Datei ». | idem | M2 |
| AV-05 | MINEURE | repository.js:1294-1298 (`dokumentPruefen`) | Même rejeu : la garde de double clic (même statut, même note) sort tôt. La nouvelle décision est perdue (wer/am anciens), alors que la note est déjà réécrite. | idem | M2 |
| AV-06 | MAJEURE | repository.js:3593 (carte `je` : urlaubVerbuchen/urlaubStornieren → « urlaubkonto ») | Le Teamleiter décide l'Urlaub (`kannBearbeiten`), mais le décompte lui est refusé. L'Antrag est genehmigt, `genommen` ne change pas, le solde est trop haut. La faute vient de l'écart entre la carte `je` et `SCHREIB_BEREICHE.urlaubkonto` (roles.js:1746). | av-06-teamleiter-urlaub-verbuchen | M2 (copie A.chef-uniques si roles.js) |
| AV-07 | MAJEURE | repository.js:~2610-2660 (`dokumentAblaufMelden`) | Lecture de state:verwaltung sans `h3RegisterGeprueft`. Une lecture tombée donne un registre vide, et toutes les cloches d'échéance (bureau et MA) sont retirées. | av-07-ablauf-glocken-lesung-gefallen | M2 |
| AV-08 | MAJEURE (latente : il faut que la Verwaltung perde `personal.gesundheit_lesen`) | components/VerwaltungBereich.jsx:3110 → PlansperreJeFunktion.jsx:50-69, DokumentTypen ✎ | Le type médical arrive masqué (« Pflichtuntersuchung ») à un profil qui écrit, et c'est ce nom masqué qui est réécrit dans le registre pour tous. | av-08-medizin-maske-wird-gespeichert | M2 |
| AV-09 | MINEURE | VerwaltungBereich.jsx:2401-2402 | Les boutons ✎ et 🗑 des lignes Kosten ne sont pas sous `!wacheFehler`. Le QM les voit à côté du bandeau de refus. | av-09-10-qm-schreibknoepfe | M2 |
| AV-10 | MINEURE | VerwaltungBereich.jsx:1230, 1237 | Même défaut pour « 🧩 Funktionen ✎ bearbeiten / Speichern » dans MaDokumente. | idem | M2 |
| AV-11 | MAJEURE | src/modules/bestaetigung/repository.js:528 (`bloeckeVerschieben`) | `if (!verschoben && !ruf) return 0;` sort avant `positionenNachziehen`. L'appel de prod (App.jsx:8568) passe sans clé, et les retours ouverts restent sur l'ancien bloc. | av-11-bloecke-verschieben-ohne-ruf | M2 |
| AV-12 | MAJEURE | bestaetigung/befehle.js:282 et repository.js:789 (`rueckmeldungValidieren` / `validieren`) | Aucun contrôle du mois clos sur le chemin du board ✓/✕, alors que `ablehnungKorrigieren` refuse. La confirmation d'une Schicht d'un mois clos change. | av-12-board-monat-geschlossen | M2 |
| AV-14 | MINEURE | verwaltung/repository.js:~3299-3390 (`psaBestellungLoeschen` / `…Wiederherstellen`) | Le stock est retiré avec `Math.max(0, …)`, mais la quantité notée est entière. Supprimer puis restaurer donne un stock fantôme (3 → 10) et l'alerte Mindestbestand ne part pas. | av-14-psa-phantombestand | M2 |
| AV-15 | MINEURE | verwaltung/medizinUrteil.js:33 (`maIdVonName`) | Prend la première fiche au même nom, sans garde d'homonyme (règle de schulungPose.js). Le jugement médical du premier homme sert au second. | av-15-medizin-urteil-namensvetter | M2 |
| AV-16 | MINEURE | verwaltung/repository.js:3593 (mitarbeiterEntfernt hors `je`/`ohneWache`) contre App.jsx:19369 | Le bouton « × » des Stammdaten est ouvert au Teamleiter (`stammGruppeDarf("mitarbeiter")`), mais la cascade `{nurPruefen}` lui est refusée. Il reçoit un toast d'erreur et personne n'est retiré. Écran et porte se contredisent. | av-16-teamleiter-mitarbeiter-entfernen | M2 (ou A.chef-uniques si c'est le bouton qui doit se fermer) |
| AV-17 | MINEURE | verwaltung/repository.js:1796, 1868-1875 (`schulungSpeichern`) | `monatsWache` ne juge que le mois de `von` et celui de `bis`. Une Schulung du 28.09 au 02.11 traverse octobre clos sans refus. | av-17-schulung-mittelmonat-geschlossen | M2 |

Total : 9 MAJEURES, 7 MINEURES, 0 BLOQUANTE.

## 3. À décider (aucun banc rouge : un banc existant fige le comportement, ou c'est une règle métier)
- **AD-1, `bestaetigung/repository.js:221-222`** : une action Dispo passée par `antwort` sans `stellvertretend` (App.jsx:12920 `tagRuecknahme`, quelle « dispo-tag ») est tracée sous le nom du MA. La Dispo n'apparaît nulle part. Ce comportement est figé par `src/__tests__/agenten-bau-app-ronde6.test.js:78` (`akteur === "Hasan"`), mais il contredit la doctrine R09/A13 écrite l.213-220.
- **AD-2, `logic.js:1309` (`jahresUebergang`)** : au passage d'année, le compte garde l'ancien `uebertrag`, déjà échu le 01.04, qui redevient valable jusqu'au 31.03 suivant. C'est figé par `agenten-nachspiel-uebertrag-verfall.test.js`.
- **AD-3, `repository.js:~2560` (`uebertragVerfallAufheben`)** : le contrôle du mois clos porte sur `${j+1}-03`, alors que l'écran (VerwaltungBereich.jsx:1830 et 2165) envoie l'année de l'échéance. Le contrôle est décalé d'un an. C'est figé par `agenten-bau7…:358`.
- **AD-4, Urlaub au prorata de l'Eintritt et de l'Austritt (§5 BUrlG)** : absent partout. `ficheLuecken.js:9` le nomme pourtant. Règle métier à trancher.
- **AD-5, serveur** : `schicht_bestaetigungen` et `wochen_bestaetigungen` (20260912140000:748-795) laissent écrire stellvertretend sur `plan.write`, donc le Teamleiter compris. Côté app, le domaine `bestaetigung` vaut master, chefin et einsatzleiter. Les deux règles divergent.

## 4. NON COUVERT (aucun banc, sans faute prouvée)
- **Fichiers qu'aucun banc n'importe** : `bestaetigung/positionen.js` (positionenNachziehen, rueckPositionenNachziehen, faellePositionenNachziehen, abbildNachLoeschung), `stammdaten/StammKopf.jsx`, `verwaltung/austrittDokumente.js` (austrittDokumenteArchivieren, austrittDokumenteMelden ; il écrit), `components/PlansperreJeFunktion.jsx`, `verwaltung/sichereLesung.js` (il écrit). Risque : une régression passe sans bruit.
- **Exports jamais nommés dans un banc** :
  - `logic` : ausnahmeSchluessel, verteilungLabel.
  - `ablaufBestand` : ablaufSignatur, ablaufDrosselSchluessel, ablaufGedrosselt, ablaufDrosselMerken.
  - `einladung` : mailSchluessel.
  - `medizinUrteil` : maIdAusDocs, medizinFenster, urteilLesen, medizinOffen, medizinAbonnieren, maPlanbarVerdeckt.
  - `pflichtAusnahme` : istAusgenommeneFunktion.
  - `plansperreFunktion` : strengFuer, hinweisFuer, hinweiseBerechnen.
  - `schulungAvis` : ortTeile, schulungAngekuendigtMitOrt.
  - `schulungPose` : schulungZeitraum, schulungSchichtKonflikte, avisFuerJeden, schwesternRaeumen, angekuendigtZurueckziehen, abgesagtZurueckziehen.
  - `ficheLuecken` : ficheAktiv.
  - `kontoUmhaengen` : nameDer.
  - `stammSchirm` : sprungId.
- **Chemins** :
  - Un profil qui écrit la Verwaltung sans lire la santé, sur aucun écran (AV-08 en est un cas).
  - `isoJahrKw` et `rpcWoche` (bestaetigung, mode « tables » seulement).
  - Miroir `kosten_positionen` jamais supprimé (`kostenLoeschen`, `psaLieferungStornieren`, `psaBestellungLoeschen`) ; miroir éteint par défaut.
- **Observations mineures sans banc** :
  - `logic.js:28-35` `tageBis` : une date illisible vaut « unbefristet » et compte comme valide. Il n'y a pas de contrôle de format à l'entrée, mais l'écran envoie de l'ISO.
  - `bestaetigung/repository.js:288-311` : `isoJahrKw` mélange le fuseau de l'appareil et Berlin ; `zuweisungIdFinden` prend l'id du Dispo. Mode « tables » éteint.
  - `funktionenRepository` : une lecture tombée affiche « Diese Personalakte gibt es nicht mehr » ; le CAS empêche toute perte.
  - `BestaetigungenTab.jsx:43` et l.1663 : fuseau de l'appareil.

## 5. CONNUES (non refaites)
P059-1 (loehne, 428900) ; P009-03/P010-2 (stammdaten_ma_fremd_ohne, AN) ; gf-c-12 (adresse en droit seul, m2/zero-gf-c-12-recht-1111 @41516b9583, 428800 AUS) ; verw-l-06 (@d6fa86c1d1) ; PR-gf-l-04 ; verwaltung-persistenz s11 (A.l-zero) ; PlansperreJeFunktion JosanWahl (32i) ; audit-knopf-ohne-grund ; S-DROITS-02 (miroirs psa_quittungen, bestaetigung_erinnerungen, ma_dokumente, urlaub_konto…) ; S-PAIE-02 (création KV sans lecture).
