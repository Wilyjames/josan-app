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


## 2 bis. Fautes neuves issues des anciens audits (6), chacune avec un banc rouge sur 32i

| N° | Gravité | Fichier:ligne | Cause (réf ancienne) | Banc | Porteur |
|---|---|---|---|---|---|
| AV-18 | MINEURE | src/legacy/App.jsx:3825-3827 | EIGENE_VERLAUF_DOMAENEN.verwaltung n'a pas « stammdaten » ; « mitarbeiter_entfernt » ne se relit pas dans le journal Verwaltung (VT2609 #64) | av-18-verwaltung-journal-ohne-stammdaten | A.chef-uniques |
| AV-19 | MINEURE | verwaltung/repository.js:~921 (dokumentLoeschen) | la corbeille garde la date, pas le motif ni l'auteur (VT2609 #69) | av-19-archiv-dokument-ohne-grund | M2 |
| AV-20 | MINEURE | verwaltung/repository.js:~3225 (psaBestellungLiefern) | une seconde livraison rend comme une réussite, et l'écran toaste « gebucht » (VT2609 #72) | av-20-psa-liefern-zweimal-stumm | M2 |
| AV-21 | MAJEURE | diagnose/components/DiagnoseView.jsx:~1293-1304 | « ✓ KV » affiché pour dual/absent ; « sofortiger Rollback » promis sans lire kvAus (K4 G29) | av-21-diagnose-kv-schalter | M2 |
| AV-22 | MINEURE | verwaltung/repository.js:~1276-1318 (dokumentPruefen) | déblocage d'un homme : ni l'EL ni le Lohn ne sont informés (TF-183 ③④) | av-22-freigabe-meldet-el-und-lohn | M2 |
| AV-23 | MINEURE | verwaltung/repository.js:~2666, ~2691 | J-7 a la même priorité que J-30 (TF-185) | av-23-ablauf-j7-prioritaet | M2 |

Nouveau total des fautes : 22 (10 MAJEURES, 12 MINEURES, 0 BLOQUANTE). BLOQUANT TERRAIN envoyé : AV-06 et AV-16.

## 3. À décider (aucun banc rouge : un banc existant fige le comportement, ou c'est une règle métier)
- **AD-1, `bestaetigung/repository.js:221-222`** : une action Dispo passée par `antwort` sans `stellvertretend` (App.jsx:12920 `tagRuecknahme`, quelle « dispo-tag ») est tracée sous le nom du MA. La Dispo n'apparaît nulle part. Ce comportement est figé par `src/__tests__/agenten-bau-app-ronde6.test.js:78` (`akteur === "Hasan"`), mais il contredit la doctrine R09/A13 écrite l.213-220.
- **AD-2, `logic.js:1309` (`jahresUebergang`)** : au passage d'année, le compte garde l'ancien `uebertrag`, déjà échu le 01.04, qui redevient valable jusqu'au 31.03 suivant. C'est figé par `agenten-nachspiel-uebertrag-verfall.test.js`.
- **AD-3, `repository.js:~2560` (`uebertragVerfallAufheben`)** : le contrôle du mois clos porte sur `${j+1}-03`, alors que l'écran (VerwaltungBereich.jsx:1830 et 2165) envoie l'année de l'échéance. Le contrôle est décalé d'un an. C'est figé par `agenten-bau7…:358`.
- **AD-4, Urlaub au prorata de l'Eintritt et de l'Austritt (§5 BUrlG)** : absent partout. `ficheLuecken.js:9` le nomme pourtant. Règle métier à trancher.
- **AD-5, serveur** : `schicht_bestaetigungen` et `wochen_bestaetigungen` (20260912140000:748-795) laissent écrire stellvertretend sur `plan.write`, donc le Teamleiter compris. Côté app, le domaine `bestaetigung` vaut master, chefin et einsatzleiter. Les deux règles divergent.

- **AD-6, K4 30#7** : le Werksreset de la Diagnose (DiagnoseView.jsx:~1031-1073, demo/global.js:602) n'a pas de garde d'environnement. La décision K4 n°8 est toujours ouverte.
- **AD-7, TF-182** : une pièce Pflicht sans date, une fois contrôlée, libère l'homme (logic.js:284 et 590 : « unbefristet = gültig »). C'est figé par agenten-r07-die-unbefristete-erneuerung.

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

## 6. Anciens audits (ordre du propriétaire)
Base : prod 32i @c15b37dde7. Chaque constat ancien du domaine (Verwaltung, Stammdaten, Bestätigung, Diagnose, MA-Profil) est classé par son état sur 32i. Le code est retrouvé par son contenu, car les anciens numéros de ligne sont périmés. Les corrections de BUGS-947 (bugs947/integration, 18.10) ont toutes été retrouvées dans 32i ; leurs commits cités sont ancêtres de 32i.

### Comptes (185 réfs lues dans le domaine)
| État | Nombre |
|---|---|
| CORRIGÉE-PROUVÉE (banc vert rejoué) | 108 |
| CORRIGÉE-SANS-BANC (NON COUVERT) | 28 |
| ENCORE PRÉSENTE | 11 : 6 fautes neuves (AV-18 à AV-23), 2 à décider (AD-6, AD-7), 2 autres domaines, 1 CONNUE |
| REJETÉE / VOULUE | 34 |
| NON VÉRIFIABLE ICI | 4 (données de prod ou de staging) ; plus la pose armée de L15-001 en prod |

Constats encore présents qui relèvent d'un autre domaine, à transmettre par M2 :
- **VT2609 #26 (koordination)** : la ligne du GfCockpit ouvre les Stammdaten sans viser la personne (GfCockpit.jsx:722).
- **K4 G43 (Lohn, serveur)** : `lohn_ma_uuid` cherche par `lower(name)` sans regarder `aktiv`. Une fiche sortie qui porte le même nom passe avant la fiche active (20260912170000:122-135 ; sonde pglite rouge).

### A. BUGS-947 L12 (Verwaltung) et L15 — 28 constats
Tous les commits de correction cités (929520ba5, 0f43a87ad, 5a48ee249, c2d14e203, af8cff2f5) sont ancêtres de 32i. Bancs rejoués un par un, tous verts : `src/__tests__/bugs947/l12/` (S201-6, S202-1, S203-1, S204-1, S204-5, S205-2, S205-4, R1-21, L16-9) et `bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js`.

| Réf | Résumé | État 32i | Preuve |
|---|---|---|---|
| S201-6 | dokRufRef non vidé à l'annulation | CORRIGÉE-PROUVÉE | l12/S201-6 vert |
| S202-2 | schulRufRef réutilisé, zurueckgehalten | CORRIGÉE-PROUVÉE | l12/S201-6 (clauses S202-2) vert |
| S202-1 | Schulung de groupe comptée N fois | CORRIGÉE-PROUVÉE | l12/S202-1 vert |
| S203-1 / S203-2 | zahl('1.234,50') ; kostenSpeichern | CORRIGÉE-PROUVÉE | l12/S203-1 vert |
| S204-1 / S204-6 / S204-8 | mois clos : schulung, kosten, psa (ancienne date) | CORRIGÉE-PROUVÉE | l12/S204-1 vert (mais voir AV-17 : mois du milieu) |
| S204-5 / R1-23 / B-002 / B-006 | urlaubStornieren : mois clos, cloche, motif | CORRIGÉE-PROUVÉE | l12/S204-5 vert |
| S205-2 | pruefung de l'ancien doc survit au nouveau fichier | CORRIGÉE-PROUVÉE | l12/S205-2 vert (voisins neufs : AV-02 Bestandsschutz, AV-03 rejeu après Kollision) |
| S205-3 | dokumentLoeschen d'une id inconnue journalisé | CORRIGÉE-PROUVÉE | l12/S205-4 (S205-3) vert |
| S205-4 | monatsWache et horodatage UTC | CORRIGÉE-PROUVÉE | l12/S205-4 vert |
| S204-7 | kostenLoeschen écrit statistik sans relecture | CORRIGÉE-PROUVÉE | l12/S205-4 (S204-7) vert |
| R1-21 | mitarbeiterEntfernt hors file qualis/antraege | CORRIGÉE-PROUVÉE (forme) | l12/R1-21 vert ; course non reproductible sur MEM |
| L16-9 | Fortbildung/Unbezahlt décomptait le congé | CORRIGÉE-PROUVÉE | l12/L16-9 vert |
| S203-4 | échec de la cascade Zuordnung avalé | CORRIGÉE-SANS-BANC | funktionenRepository.js:144-172, 206-234 ; risque : régression silencieuse |
| S201-1 | rufen() efface la sélection sur refus | CORRIGÉE-SANS-BANC | FunktionsListe.jsx:145-205 ; risque UI |
| S201-5 | await sans try (funktionenSetzen, dokumentLoeschen) | CORRIGÉE-SANS-BANC | VerwaltungBereich.jsx:1099, 1174 ; risque : rejet non capturé |
| S202-3 | schulungLoeschen sans filet | CORRIGÉE-SANS-BANC | VerwaltungBereich.jsx:1547-1557 |
| S202-4 | kostenLoeschen sans filet | CORRIGÉE-SANS-BANC | VerwaltungBereich.jsx:2243-2253 |
| S202-5 | matrice figée après minuit | CORRIGÉE-SANS-BANC | VerwaltungBereich.jsx:552-584 ; risque faible |
| S202-6 | pflichtUmschalten passe l'objet acteur | CORRIGÉE-SANS-BANC | VerwaltungBereich.jsx:700-711 |
| S202-7 | libellé Pflicht faux sous nur_abgelaufen | CORRIGÉE-SANS-BANC | VerwaltungBereich.jsx:778-795 (phrase exacte non posée, limite L12) |
| L15-001 (Verwaltung) | droits app_state seulement côté client | CORRIGÉE-PROUVÉE (PGlite) ; pose prod NON VÉRIFIABLE ICI | josan-v2-001 vert ; 20261103180000 garde state:verwaltung par verwaltung.write ; l'état armé en prod demande une lecture de la base |
| L15 (sans id) | personalakteTrennen, Dubletten, standardTypen sans garde | REJETÉE / VOULUE | RAPPORT-L15 « LES QUINZE CLES HORS MATRICE » ; ohneWache (repository.js:3613) |
| L15 non faits : V2-012, R3-54, R2-60 | instrumentation | hors domaine | — |


### B. BUGS-947 L09 (Bestätigung), L14 (Diagnose), main/L16 (MA-Profil) — 59 réfs
Les corrections de bugs947/integration ont été retrouvées dans 32i par leur contenu. Bancs rejoués, tous verts : `bugs947/l09/` (JOSAN-V2-F09, R2-47, S095-4-S096-7-S096-8, S095-S096-board, S097-S098-bestaetigung, S098-1-S097-8, unbestaetigt-horloge-portee-rendu, S180-6-etape3), `bugs947/l14/` (LOW-module, LOW-lib), `bugs947/l04/014-abbruch-quittieren`.

| Réf | Résumé | État 32i | Preuve |
|---|---|---|---|
| JOSAN-V2-F09, S098-3 | erinnern : doublon au même instant | CORRIGÉE-PROUVÉE | l09/JOSAN-V2-F09 vert |
| R2-47 | zeileEntfernt sans motif | CORRIGÉE-PROUVÉE | l09/R2-47 vert |
| S095-4, S096-7, S096-8 | « 7.5 h », mémo périmé, fin de Schicht au changement d'heure | CORRIGÉE-PROUVÉE | l09/S095-4-S096-7-S096-8 vert |
| S095-6, S095-7, S095-8, S096-1…S096-6 | board : noms, projiziere, rafales, catch, busy | CORRIGÉE-PROUVÉE | l09/S095-S096-board vert (en partie par lecture du source ; reste : window.open après await frage() non couvert) |
| S097-1, S097-2, S097-4, S098-4 | materialisiereLegacy, wocheBestaetigen stellvertretend, gedeckt.schluessel, semaine rouge | CORRIGÉE-PROUVÉE | l09/S097-S098-bestaetigung vert (voisins neufs : AV-11, AD-1) |
| S097-8, S098-1 | erreur d'insertion planungs_faelle ; refus sans motif | CORRIGÉE-PROUVÉE | l09/S098-1-S097-8 vert (tables simulées) |
| S180-6 ét.3, §13 | cloche par maId | CORRIGÉE-PROUVÉE | l09/S180-6-etape3 vert |
| L11 lint | react-hooks/purity UnbestaetigtBoard | CORRIGÉE-PROUVÉE | eslint propre |
| S095-1, S095-2, S095-3, S095-5, S097-3, S097-5, S097-6, S097-7, S098-2, S098-5, S098-6 | — | REJETÉE / VOULUE | TOUS-LES-BUGS §E l.1741-1751 (voisin neuf : AV-12, mois clos sur validieren) |
| S108-4, S108-7, S109-2, S109-3 | journal, démo, statut, regex 409 | CORRIGÉE-PROUVÉE | l14/LOW-module, LOW-lib verts |
| S108-2, S108-3, S108-5, S108-6 | snapshot, catch, bkBusy, confirmation démo | CORRIGÉE-SANS-BANC | DiagnoseView ; risque : régression UI sans banc |
| S108-1, S108-8, S109-1, S109-4, S109-5 | — | REJETÉE | TOUS-LES-BUGS §E l.1778-1782 |
| B-014 (L04) | abbruchQuittieren sans contrôle | CORRIGÉE-PROUVÉE | l04/014-abbruch-quittieren vert |
| A#15, A#20 (main) | hooks après return ; jour doublé au passage à l'heure d'hiver | CORRIGÉE-SANS-BANC | ProfilMaquette.jsx:163, 348 |
Remarque hors demande, à trier (legacy, L16 X11 VIVANT) : un renommage déplace conf2 et warueck, mais ni state:erinner ni les Fälle ; le niveau de relance repart de zéro.


### C. TEST-FINAL (02, 03, 04-SAKRA-VERWALTUNG, RESULTATS), TEST-ULTIME (REGISTRE, RETEST-QUEUE, FRAGEN-WILFRID, INVARIANTS), DROITS-FUITES — 47 réfs
Les TF-xxx sont des plans de test avec un SOLL ; chacun est jugé contre le code de 32i. Chaque banc nommé ci-dessous a été rejoué seul, et tous sont verts.

| Réf | Résumé | État 32i | Preuve |
|---|---|---|---|
| TF-179 / n341 | Sakra malade : l'obligation LN reste | CORRIGÉE-PROUVÉE | n341-sakra-krank vert |
| TF-180, TF-181 | pièce échue : refus du plan et du Lohn avec motif | CORRIGÉE-PROUVÉE | agenten-szenario-s35…, n472 verts |
| **TF-182** | pièce Pflicht sans date, contrôlée, libère | **À DÉCIDER → AD-7** | logic.js:284 et 590 « unbefristet = gültig », figé par agenten-r07-die-unbefristete-erneuerung |
| TF-183 ①②⑤ | date et contrôle ajoutés : planbar, Verlauf | CORRIGÉE-PROUVÉE | n483, n180 verts |
| **TF-183 ③④** | déblocage : ni EL ni Lohn informés | **ENCORE PRÉSENTE → AV-22** | av-22 rouge |
| TF-184 / TF-074 | une cloche par palier | CORRIGÉE-PROUVÉE | agenten-szenario-22-die-ablauf-treppe vert |
| **TF-185** | J-7 pas plus haut que J-30 | **ENCORE PRÉSENTE → AV-23** | av-23 rouge |
| TF-186, TF-187 / n180 | bascule à l'échéance ; renouvellement | CORRIGÉE-PROUVÉE | s35, n472, n180, agenten-r07-die-unbefristete-erneuerung verts |
| TF-188/189, TF-190, TF-191 / n469 | Schulung : blocage, coût, heures | CORRIGÉE-PROUVÉE | agenten-r07-die-schulung-mit-zwei-enden, mod-1111-schulung-zeitraum-im-grund, statistik sammler, n469 verts |
| TF-194 / n235, TF-195 / n214, TF-196 | compteur de congés ; refus motivé ; plan pendant un congé | CORRIGÉE-PROUVÉE | n235, audit1011-lohn-verbucht-urlaub, n214, r33-abwesend-ist-kein-urlaub verts |
| TF-197 / n132 | fin du report 30.03 contre 31.03 | CORRIGÉE-PROUVÉE (tranché 30.03, Wortlaut) | n132 vert |
| TF-198 | Werksreset : anspruch/uebertrag survivent | CORRIGÉE-PROUVÉE | agenten-r26-werksreset-und-ueberleben vert |
| TF-199/200/205 | ouverture médicale tracée | CORRIGÉE-PROUVÉE | agenten-axe-r07-a13, n403 verts |
| TF-201/202/203, TF-141, TF-168 | MA, EL, STAT, Material n'ouvrent pas medizinisch | CORRIGÉE-PROUVÉE | szenario200.06-chefs, b2-verwaltung-medizin-pglite verts |
| TF-204 | la GF voit medizinisch | REJETÉE / VOULUE | FRAGEN-WILFRID Q6 (21.08) |
| TF-111/112/140 | diagnose réservé au master | CORRIGÉE-PROUVÉE | n304 vert (QM lit : décision du 27.10) |
| TF-122, TF-128, TF-136 | menu Verwaltung ; écriture Bestätigung ; kosten | CORRIGÉE-SANS-BANC | roles.js (DISPO_ALLOW, SCHREIB_BEREICHE) ; TF-128 diverge côté serveur → AD-5 |
| RES S-008 | Pflicht inerte faute de type Pflicht | NON VÉRIFIABLE ICI | données de prod (RETEST P0 du 22.08 CLOSED) |
| RES n°76, n°111 | clé de catégorie Kosten ; Krank pendant Urlaub | CORRIGÉE-PROUVÉE | n76, n111-krank-im-urlaub verts |
| REG n215, n227, n168, n466, n468, n471, n473, n483 | — | CORRIGÉE-PROUVÉE | bancs n<NNN> verts |
| RETEST P0 n334/335/336, P3 n352, FRAGEN Q13 / n344 | — | CORRIGÉE-PROUVÉE | bancs verts (la file RETEST dit n352 OPEN : elle est périmée) |
| FUITES B2, ⑧–⑪, audit_med_verdeckt, ①②, mi-1 | métadonnées et cloches médicales | CORRIGÉE-PROUVÉE | droits-fuites b2, b3-tour3, b5-t4, b4-nach-t3 (pglite) verts |
| FUITES clés MA | MA lit encore `dokumente` entier | NON VÉRIFIABLE ICI | décision de Wilfrid en attente, mesure de prod |


### D. AUDIT-FINDINGS, SIM5 (HOTFIX-STAMMDATEN), VT2609, K4/E3-E9, REVUE-1111, inventaire-zero, LOT-L — 51 réfs
Les fichiers BUG-REPORT, REJECTIONS et DECISIONS de SIM5 n'ont aucune entrée du domaine. ARCHITEKTUR-AUDIT, BLOC27B, AUDIT-STATE et SICHERHEITSAUDIT n'ont aucun constat du domaine.

| Réf | Résumé | État 32i | Preuve |
|---|---|---|---|
| P1-003 / n°64 | Urlaub sans le droit tiré du contrat | CORRIGÉE-PROUVÉE | interaktion.urlaub-anspruch vert |
| AUDIT-FINDINGS l.487 | Verfall auto sur [vw.urlaubKonto] seul | REJETÉE / VOULUE | risque nommé l.487 |
| n°75 | le plan lit la règle de blocage | CORRIGÉE-PROUVÉE | interaktion.planbar-regel vert |
| W4-A1 | state:personalakte sans ligne de matrice | CORRIGÉE-PROUVÉE | w4/r31-schreibmatrix-luecken-pglite vert |
| HOTFIX ①②③④ | fiche neuve en Kollision ; add non idempotent ; « + Mitarbeiter » invisible ; SAP/Share | CORRIGÉE-PROUVÉE | sim5-stamm-neue-fiche-zeile-da, sim5-stamm-neue-fiche-zweimal-und-unsichtbar, sim5-sap-share-aus-dem-wochenplan verts |
| HOTFIX ④ reste | anciens sapNr/shareId en base | REJETÉE / VOULUE | le hotfix renvoie à une migration et à un arbitrage |
| SOLL-ABGLEICH-CODE | coût Schulung/PSA réparti | REJETÉE / VOULUE (SOLL_TO_DECIDE ouvert) | sammler.js:387 |
| VT #12 | « × » du Nachweis sans confirmation | CORRIGÉE-SANS-BANC | ProfilMaquette n'a pas de × ; l'ancien code de App.jsx (~21763) est mort mais existe encore |
| VT #26 | ligne du GfCockpit ouvre Stammdaten sans la personne | ENCORE PRÉSENTE, autre domaine | koordination/GfCockpit.jsx:722 → réf envoyée par M2 |
| VT #31 | Freigabe zurücknehmen absente | REJETÉE (fiche fausse) | roles.js:339 |
| VT #63 | double clic « + Mitarbeiter » | CORRIGÉE-PROUVÉE | k4/k4-plus-doppelklick vert |
| **VT #64** | journal Verwaltung sans le domaine stammdaten | **ENCORE PRÉSENTE → AV-18** | av-18 rouge |
| VT #65 | fonctions et pièces mélangées | CORRIGÉE-SANS-BANC | data-anker (VerwaltungBereich.jsx:~1357) |
| VT #66 | deux champs de Bestaetigen indiscernables | CORRIGÉE-SANS-BANC | aria-label distincts (components/Bestaetigen.jsx:111-128) ; pas de data-testid |
| VT #67 | « Verfall aufheben » rebooké aussitôt | CORRIGÉE-SANS-BANC | ref verfallAufgehoben ; le banc bau7 ne lit que le libellé |
| VT #68 | Speichern fige l'Anspruch | CORRIGÉE-PROUVÉE | abwesenheit/k3fix-w1e-urlaub vert |
| **VT #69** | corbeille sans motif ni auteur | **ENCORE PRÉSENTE → AV-19** | av-19 rouge |
| VT #70 | Kosten sans Mitarbeiter | CORRIGÉE-SANS-BANC | select mitarbeiterId |
| VT #71 | Kosten neuve dans un mois clos | CORRIGÉE-SANS-BANC | monatsWache(k.datum) ; sonde verte, sans banc au dépôt |
| **VT #72** | seconde livraison PSA muette | **ENCORE PRÉSENTE → AV-20** | av-20 rouge |
| VT #73, #76 | id de carte médicale ; présélection d'article | CORRIGÉE-SANS-BANC | data-dokument ; artikelId "" |
| VT m#13 | deux « ↶ » de la Diagnose | CORRIGÉE-SANS-BANC | data-anker distincts |
| VT m#15, m#16/17 | resetPw ; personalakteTrennen | REJETÉE / VOULUE | constat sans défaut ; n°403 |
| offene-anker | mitarbeiter-sans-fiche, erstlogin | NON VÉRIFIABLE ICI | ancres de mesure du monde VT2609 |
| **K4 G29** | Diagnose « ✓ KV » si dual, rollback promis | **ENCORE PRÉSENTE → AV-21** | av-21 rouge |
| K4 G43 | lohn_ma_uuid ignore `aktiv` (homonyme sorti) | ENCORE PRÉSENTE, autre domaine (Lohn) | 20260912170000:122-135 ; sonde pglite rouge ; réf envoyée par M2 |
| K4 G44 | Sperrregel lit mitarbeiter.funktionen vide | CORRIGÉE-SANS-BANC | miroir 20261031500000 ; remplissage en prod non vérifiable |
| K4 30#7 | Werksreset sans garde d'environnement | À DÉCIDER (décision K4 n°8 ouverte) | DiagnoseView.jsx:~1031-1073 → AD-6 |
| K4 30#9 | bloc Diagnose de 4,2 Mo | CORRIGÉE-PROUVÉE | perf-0311/diagnose-register vert |
| E3 6b | parité du miroir Stammdaten en staging | NON VÉRIFIABLE ICI | données staging |
| E5 #1 | cloche d'échéance seulement à l'ouverture de la Verwaltung | CORRIGÉE-PROUVÉE (cron) | audit-e6/e6-dokument-ablauf-ma-glocken vert ; la passe client reste (voir AV-07) |
| E7 #27 | migration_status en texte libre | REJETÉE / VOULUE | bilan E9 |
| E9 #4 | warueck.status lit la mauvaise clé | CORRIGÉE-PROUVÉE | e9-warueck-proposition-pglite vert |
| REVUE H1/F30 | renommage : retours WA non suivis | CORRIGÉE-PROUVÉE | r8-f30-umbenennen-server-pglite vert |
| REVUE H2 | zeileNachLoeschung non exportée | CORRIGÉE-SANS-BANC | schichtSpeicher.js:65 |
| REVUE H3 | antworte avale l'échec | REJETÉE / VOULUE | revue : proposition facultative |
| REVUE H5 | cloche d'échéance selon l'heure UTC | CORRIGÉE-PROUVÉE | sante-prod/s1-waechter-uhr-ticken-t23-pglite vert |
| REVUE doc | « ${n} Tagen » | CORRIGÉE-PROUVÉE | lot-k6-dokumentation-audit-14-15-16 vert |
| S-INDEX-03, S-INDEX-18 | policy schulungen ; divergenz sans limite | CORRIGÉE-PROUVÉE | s-index-03-policies-une-fois-pglite, s-index-18-divergenz-begrenzt verts |
| REQUETES l.97 | stammdaten_fichen_lesen lit tout | REJETÉE / VOULUE | « voulu » |
| inv-zero #2 | liste des préfixes de la Diagnose | CORRIGÉE-PROUVÉE | praefixliste-… vert |
| inv-zero #4 | sim5-t6u-cascade-16 ⑨ (compte de lignes 2507≠2480) | CONNUE (inventaire-zero ; corrigée sur m1/ba-06-verwaltung-1111 @225e3fca22) | encore rouge sur 32i |
| LOT-L 10, dokumente_ablauf_pruefen, dokument_status_wert | Personalakte EL/TL/Lohn ; jour UTC | CORRIGÉE-PROUVÉE (interrupteurs AUS) | l10-personalakte-datei-pglite, s4-jour-de-berlin-sql-pglite verts |
