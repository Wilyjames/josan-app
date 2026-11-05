# Arbeitsfluss — Unterkunft · Fahrgemeinschaften · Personal

Lecture du code pour la fenêtre « refonte front », groupe `unterkunft-fahrgemeinschaft-personal`, 05.11.2026. Bornes : W4, W7, W8, W9 (Wilfrid, 05.11) ; règle n°60 (rien n'est retiré, renommé ni fusionné ; aucun écran caché). Ce rapport change l'ORDRE et la PLACE ; il ne propose ni écriture de données ni règle métier. Tout chiffre vient d'une ligne de code ou d'une capture ; sinon « nicht gemessen » ou « hypothèse ».

Sources : `zentralen.js`, `roles.js`, `App.jsx` l.3430-3500 (NAVG) et l.6038-6071 (montages), les modules du groupe, `entscheidungen.js`, `kompass.js`, `notifications/logic.js`, `menue.js` ; rapports `lesen-modul-schirme.md` [MS n°] et `lesen-wortlaut-doktrin.md` [WD n°] ; esquisse `entwerfen-aufgabe-zuerst.md` [AZ Pn] et ses deux jugements ; captures 1440 × 900 `d-unterkunft`, `d-fahrgemeinschaft`, `d-dokumente`, `d-urlaubverw`.

## 0 Commun aux trois Ressorts

| Fait | Où |
| --- | --- |
| Tout profil entre par la Lage (clause 384) ; `DROLE_START` : unterkunft → `unterkunft`, fahrgemeinschaft → `fahrgemeinschaft`, verwaltung → `dokumente` | roles.js:622-623, 629, 650-668 |
| NAVG : groupe « UNTERKUNFT & FAHRTEN » = « Unterkunft », « Fahrgemeinschaft » ; groupe « PERSONAL & KOSTEN » = « Dokumente & Befähigungen », « Schulungen », « Urlaub », « Bestätigungen », « Kosten », « PSA & Kleidung », « Medizin. Unterlagen » | App.jsx l.3430-3500 |
| Unterkunft et Fahrgemeinschaften : Ressorts à UN module (`einzeln`) — pas de bande, `ModulKopf` = scène, `ModulBereiche` = tuiles. Personal : 7 modules sous la `ZentraleBand`, sans ModulKopf (patron B routé par `view`) | zentralen.js:48-56, 167-178, 228-231 ; ZentraleBand.jsx:24-50 ; [MS 13, 14, 31] |
| Pastille de menu = file (`menueZaehler`) ; « — » si aucune source n'a lu ; jamais un 0 inventé | menue.js:121, 152-168 |
| Barre du pouce ≤ 430 px : 2 entrées + « Mehr » = écran courant puis la plus utilisée (sans mesure : « Lage ») | App.jsx:4244-4258 ; menue.js:343-365 ; [coque l.233-234] |
| Gestes d'une notification : « Öffnen » (nav), « Zur Kenntnis genommen » (kritisch), « Erinnerung » ; aucun geste métier inline pour ce groupe | notifications/logic.js:374-425 |
| Scène validée (05.11) : « RESSORT · N MODULE », titre, phrase, trois chiffres, tuiles avec compteur ; un module : tuiles = Bereiche ; page du Ressort « Was heute zählt » | PROMPT-REPRISE-REFONTE.md:55-58 ; UEBERGABE-K2.md:16 |

---

## A — Ressort Unterkunft (`unterkunft`)

### A§1 Qui travaille ici et quand

| Profil | Droit | Source |
| --- | --- | --- |
| **unterkunft** (eigner) | voit `unterkunft, fahrgemeinschaft, STATS_BASE, abwesenheiten, msgs, todos, konto, showroom` ; écrit `unterkunft` et `abwesenheit` | roles.js:289, 1310, 1544 |
| einsatzleiter | voit et écrit `unterkunft` | roles.js:279, 1310 |
| verwaltung | `unterkunft` en tête de sa liste, écrit le domaine (loyers, contrats) | roles.js:339, 1310 |
| teamleiter | voit (`allow[0]`), n'écrit pas (ordre du 24.10) | roles.js:269, 1544 |
| fahrgemeinschaft, master, chefin | lecture (fahrgemeinschaft : « point de départ ») | roles.js:294, 222-223 |

Fiche : « Unterkünfte · Belegung & Kapazität · Verträge & Zahlungen · Leerstand · Wochenplan (Lesen) · Abwesenheiten » (roles.js:89). Rythme (hypothèse, d'après les sources) : **jour** — cas à décider tirés du plan (`faelleAusPlan`, UnterkunftBereich.jsx:214-217) et « Neue Anfragen » des 3 KW à venir (UnterkunftBedarf.jsx:61-93) ; **semaine** — Woche et Bedarf KW für KW (UnterkunftBedarf.jsx:238-243) ; **mois** — Zahlungen, Fristen (UnterkunftUebersicht.jsx:600-616). Attente : « qui a besoin d'un lit et où » — Décision 51 (01.10) : atterrissage sur Entscheidung (UnterkunftBereich.jsx:59-63).

### A§2 Les tâches dans l'ordre du travail

| n° | quand | tâche | écran › Bereich › geste | source | AUJOURD'HUI à cet endroit | clics depuis la Lage |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | jour | Décider un lit pour un homme planifié loin | Unterkunft › Entscheidung & Bedarf › « Entscheidung » › carte › « Fakten und Entscheidung » › Angebot › bouton de décision | `faelleMitVerbund`, `unterkunftEntscheidungRepository` | Kopf (22 BEDARF), 4 tuiles, puis « Neue Anfragen von Mitarbeitern (16) » monté à l.290 AVANT les Reiter (l.291) ; Reiter, filtres « Alle · n » (UnterkunftEntscheidung.jsx:1466) et cas (l.285) sous la ligne de flottaison (capture) | 1 + défiler |
| 2 | jour | Répondre aux demandes (planifié sans lit) | › « Neue Anfragen » › « Öffnen » › « Bedarf » › « zuweisen » | `planEintraege`, `maHausStatus` (unterkunft/menue.js) | bloc l.72-93 (8 cartes max, « Öffnen » → Bedarf) ; Bedarf : légende l.55, nähe + « zuweisen » btn-prim l.106-123, Adressbuch l.158, Schnittstellen l.185 | 1 + défiler |
| 3 | semaine | La KW : qui dort où, conflits | › Unterkünfte & Belegung › « Woche » | weeks, zuordnungen | summe l.80, « KONFLIKTE DIESER WOCHE » l.85, « BEDARF AUS DEM PLAN » l.93 | 3 |
| 4 | jour/semaine | Loger quelqu'un | › « Unterkünfte » › carte › « einquartieren » / « ändern » / « Zahlung » / « km » / Status / « löschen » ; « Anlegen » | unterkunftRepository | « UNTERKÜNFTE (n) » l.406, carte l.438, gestes l.653-705, « Neue Unterkunft » l.837-843 (UnterkunftHaeuser.jsx) | Kopf « Unterkünfte » = 2 |
| 5 | semaine | Rattacher maison et Baustelle | › Baustellen & Adressen › « Baustellen » › « Anlegen » / « beenden » | zuordnungen, planEintraege | « BEDARF JE BAUSTELLE » l.149, « ZUORDNUNGEN BAUSTELLE ↔ UNTERKUNFT » l.195, beenden l.278, Anlegen l.349 (UnterkunftZuordnungen.jsx) | 3 |
| 6 | mois | Contrats, échéances, paiements | › Verträge & Zahlungen › « Als Vertrag übernehmen » / « Anlegen » / « stornieren » / « REGELN » | vertraege, zahlungen, regeln | « VERTRÄGE (n) » l.257, carte l.282, stornieren l.367, Anlegen l.415, REGELN l.425 (UnterkunftVertraege.jsx) | 2 |
| 7 | mois | Chasser le Leerstand, relancer | › « Übersicht » › « BELEGUNG NACHFASSEN » | zahlungen, zuordnungen, regeln | KPI « Kapazität gesamt », « Miete gesamt / Monat », « Leerstand (bezahlt, unbewohnt) », « Verträge: Frist im Blick » l.557-616 ; « OPTIMIERUNG » l.639 ; « KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN » l.686 ; « BELEGUNG NACHFASSEN » l.783-805 (UnterkunftUebersicht.jsx) | 3 |
| 8 | rare | Adresses de Baustellen | › « Baustellen-Adressen » | baustellenAdr | `BaustellenAdressenPanel` l.359 | 3 |

### A§3 L'en-tête du Ressort

Aujourd'hui (UnterkunftBereich.jsx:290) : `ModulKopf` ueber « Unterkunft », titre « Unterkunft », Satz « N Unterkünfte · N Zuordnungen · N Verträge », anneau `faelleMitVerbund.length` « Bedarf », gestes « Bedarf entscheiden → » (btn-dark, si > 0) et « Unterkünfte » (ghost). Tuiles `UK_BEREICHE` : Entscheidung & Bedarf · Unterkünfte & Belegung · Baustellen & Adressen · Verträge & Zahlungen (ukBereiche.js:10-15).

Proposé :
- **Tuiles** : ordre inchangé (`entscheiden`, `bestand`, `baustellen`, `vertraege` = jour → semaine → mois). Compteurs (`zahlen` de ModulBereiche.jsx:16, aucun passé aujourd'hui) : entscheiden = `faelleMitVerbund.length` ; bestand = `lage.konflikte.length` (UnterkunftWoche.jsx:85) ; baustellen = `bedarf.length` (UnterkunftZuordnungen.jsx:149) ; vertraege = `fristenZahl` (UnterkunftUebersicht.jsx:613).
- **Trois Kennzahlen** : « Bedarf » = `faelleMitVerbund.length` (l.214-217) ; « Neue Anfragen » = `n` de `NeueAnfragen` (UnterkunftBedarf.jsx:74) ; « Fristen » = `fristenZahl` (UnterkunftUebersicht.jsx:613) — ou « Leerstand » = `euro(kosten.leerstand)` (l.609) (question A§7). « — » tant que `alleGeladen` est faux (l.126).
- **Satz** : `ZENTRALEN.unterkunft.satz` « Unterkünfte, Bedarf, Verträge und Zahlungen. » (zentralen.js:49) ; la ligne mesurée reste sous les chiffres.
- **Geste or** : page → « Bedarf entscheiden → » (existe) ; Entscheidung → bouton de décision du premier cas ; Bedarf → « zuweisen » (UnterkunftBedarf.jsx:123) ; Unterkünfte → « Anlegen » (l.843) ; Baustellen → « Anlegen » (l.349) ; Verträge → « Anlegen » (l.415) ; Übersicht → « BELEGUNG NACHFASSEN » (l.805) ; Woche → aucun.

### A§4 Sous l'en-tête, écran par écran

| écran | AUJOURD'HUI | PROPOSÉ | pourquoi | où va chaque chose |
| --- | --- | --- | --- | --- |
| Rangée Reiter (seg2, l.291-304) | Entscheidung · Übersicht · Unterkünfte · Baustellen · Verträge & Zahlungen · Woche · Baustellen-Adressen · Bedarf ; le CSS n'affiche que ceux du Bereich actif (modulPremium.js:128-131) | Entscheidung · Bedarf ‖ Übersicht · Unterkünfte · Woche ‖ Baustellen · Baustellen-Adressen ‖ Verträge & Zahlungen | ordre du DOM = ordre des Bereiche (`UK_BEREICHE.segs`), même au clavier et dans le `tablist` | 8 Reiter, mêmes ancres `unterkunft.seg-*` |
| Entscheidung | Kopf › tuiles › « Neue Anfragen (16) » (l.290) › Reiter › filtres « Alle · n » (l.1466) › cas triés `entscheidungenSortieren` + `ORIENT_RANG` (l.1150-1153) › « Kandidat von Hand eintragen » (details l.1482) | Kopf › tuiles › Reiter › filtres › **cas** (le premier avec son geste visible) › « Neue Anfragen » (entier) › « Kandidat von Hand eintragen » | la tâche est décider ; 16 cartes d'Anfragen repoussent le premier cas hors du premier écran (capture) | « Neue Anfragen » garde ses 8 cartes et « Öffnen », descend d'un cran — Wilfrid l'a placé là le 30.10 (K1) : question A§7 |
| Carte d'un cas (l.285-780) | stand › motiv › aktion › « Fakten und Entscheidung » › suche › Suchfiche › « übernehmen » › Angebot › festgehalten | inchangé ; le bouton de décision (l.259-266) seul geste sombre | « ≤ 1 bouton or par région » ([AZ P5]) | rien ne bouge |
| Bedarf | légende › Neue Anfragen › nähe + « zuweisen » › Adressbuch › Schnittstellen › summe KW | summe KW (l.238-243) › nähe + « zuweisen » › Neue Anfragen › légende › Adressbuch › Schnittstellen | la KW et le geste d'abord ; la légende sert la lecture | tout reste ; les deux `details` restent repliés |
| Übersicht | KPI (4) › OPTIMIERUNG › KOSTET FÜR NICHTS … › BELEGUNG NACHFASSEN › leer | KPI › BELEGUNG NACHFASSEN (le geste) › KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN › OPTIMIERUNG | ce qui coûte avant ce qui optimise | mêmes ancres `unterkunft.uebersicht.*` |
| Unterkünfte | fokus › cartes (ändern, einquartieren, Zahlung, km, Status, löschen) › « Neue Unterkunft » (l.837) | identique ; « einquartieren » premier geste de la carte | le geste fréquent d'abord ; un seul « Anlegen » or en bas | rien ne bouge |
| Woche / Baustellen | alarme puis matière ; Bedarf › Zuordnungen › beendete › Anlegen | inchangé | déjà dans l'ordre | — |
| Verträge & Zahlungen | Verträge › REGELN | inchangé ; REGELN en `details` replié | règles rares | REGELN reste, replié |

### A§5 Le guidage

- **Règle** : `unterkunft_fehlt` (orange, « Unterkunft nicht gebucht », ziel `unterkunft`, besitzer `unterkunft`, entscheidungen.js:400-406) ; source `unterkunftFehlt` produite par `unterkunft/menue.js` (clause 305) ; fermée quand « Für die geplante Schicht ist eine Unterkunft reserviert. » (kompass.js:94) ; tête du Kompass du profil (kompass.js:171) et de l'Einsatzleiter (l.154-155).
- **Ancre d'arrivée** : `ENTSCHEIDUNG_ANKER.unterkunft_fehlt = "verwaltung-unterkunft-vertrag"` (entscheidungen.js:887) = la CARTE DE CONTRAT (UnterkunftVertraege.jsx:282), pas le cas (`unterkunft-entscheidung.fall`, l.285). La porte « Unterkunft nicht gebucht » atterrit sur Verträge & Zahlungen alors que la tâche se fait sur Entscheidung. Proposition front : viser `unterkunft-entscheidung.fall` + `data-id`.
- **Cloches** : `unterkunft_bedarf_offen` (lecteurs unterkunft, einsatzleiter), `unterkunft_leerstand_warnung` (unterkunft, verwaltung) (unterkunft/glocken.js:30-40) ; geste « Öffnen ».
- **Compteurs** : anneau « Bedarf », « Neue Anfragen (n) », « KONFLIKTE DIESER WOCHE (n) », `fristenZahl`, `nachfassZahl` (UnterkunftUebersicht.jsx:783). Pastille du menu : 3 sur la capture (file ou badge d'avant : nicht gemessen).
- **Enchaînements** : Wochenplan → Unterkunft Entscheidung → Fahrgemeinschaft (départ = Unterkunft active, FahrgemeinschaftBereich.jsx:19) → Kraftstoff (Tankgeld d'un passager, UnterkunftBereich.jsx:38-44, l.451) ; Abwesenheit → lit libéré (roles.js:285-288) ; Leerstand → Verwaltung et Statistiker (UnterkunftBereich.jsx:7-9).
- **« Was heute zählt »** : (1) faits `unterkunft_fehlt` du profil (entscheidungenFuer), (2) « Neue Anfragen » (n), (3) « KONFLIKTE DIESER WOCHE » (n), (4) `fristenZahl`, (5) `nachfassZahl` ; chaque ligne avec « Öffnen » vers son ancre.

### A§6 Chemins mesurés

| tâche | aujourd'hui | proposé |
| --- | --- | --- |
| Décider le premier cas | Lage › Unterkunft (1) › défiler sous 16 cartes › cas (≥ 2) ; « Bedarf entscheiden → » ne fait que `setSeg("entscheidung")`, déjà actif | Unterkunft (1) : premier cas sous la scène ; porte de la Lage › ancre du cas (1) |
| Loger quelqu'un | Unterkunft › « Unterkünfte » › carte › « einquartieren » (3) | identique (3) ; depuis le cas : « übernehmen » (2) |
| Relancer la Belegung | tuile Bestand › Übersicht › défiler 3 sections › geste (4) | Übersicht : geste sous les KPI (3) |

Barre du pouce (`unterkunft`) : aujourd'hui [écran courant, Lage, Mehr] ; proposé Unterkunft · Fahrgemeinschaft · Lage, soit [Unterkunft, Lage, Mehr] à ≤ 430 px (App.jsx:4258).

### A§7 Ce qui ne doit pas bouger, et questions

- Ne bouge pas : 8 Reiter et 4 Bereiche (n°60) ; atterrissage sur Entscheidung (Décision 51) ; Prüfung en arrière-plan (Wortlaut 322, l.199-212) ; distance « nur geschätzt (Luftlinie) — sie entscheidet nicht » (Wortlaut 341, l.246-281) ; lien au Kraftstoff (Wortlaut 269) ; « Neue Anfragen » (K1 30.10) ; ancres `unterkunft.*`, `unterkunft-entscheidung.*` (bancs k1-ukn, sim5).
- Questions (une image chacune) : (1) Entscheidung avec le premier cas sous la scène et « Neue Anfragen » dessous — « descendre le bloc sous le premier cas ? » ; (2) scène à trois chiffres — « Bedarf · Neue Anfragen · Fristen, ou Leerstand en euros ? » ; (3) porte « Unterkunft nicht gebucht » arrivant sur le cas — « mener au cas et non au contrat ? ».

---

## B — Ressort Fahrgemeinschaften (`fahrgemeinschaft`)

### B§1 Qui travaille ici et quand

| Profil | Droit | Source |
| --- | --- | --- |
| **fahrgemeinschaft** (eigner) | voit `fahrgemeinschaft, unterkunft, STATS_BASE, fzliste, fzzuord, abwesenheiten, msgs, todos, konto, showroom` ; écrit `fahrgemeinschaft` | roles.js:294, 1311 |
| einsatzleiter, fuhrpark | voient et écrivent (« géré à deux mains », FahrgemeinschaftBereich.jsx:10) | roles.js:279, 329, 1311 |
| unterkunft, teamleiter, master, chefin | lecture (`FG_NUR_LESEN`, fgSchreibweg.js) | roles.js:289, 269 |

Fiche : « Fahrgemeinschaften vorschlagen & bestätigen · Startpunkt Unterkunft · Fahrzeugliste (Lesen) · Wochenplan (Lesen) » (roles.js:90). Rythme (hypothèse) : **jour** — tout l'écran est daté (`datum` = heute l.65 ; champ « Tag » l.306-308) : propositions, Fahrten, « Nicht optimiert » du jour ; **à chaque changement de plan** — `fahrt_nach_planaenderung` (fahrgemeinschaft/menue.js) ; **mois** — Statistik (FgStatistik.jsx:98) et Regeln. Attente : « qui part avec qui, et qu'est-ce qui cloche ».

### B§2 Les tâches dans l'ordre du travail

| n° | quand | tâche | écran › Bereich › geste | source | AUJOURD'HUI | clics |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | jour | Confirmer / refuser les propositions | › Vorschläge & Optimierung › « Vorschläge » › « Analyse aktualisieren » › carte › « Bestätigen » / « Ablehnen (mit Grund) » | `fgVorschlagRepository`, `planVorschlaege` | Kopf (0 VORSCHLÄGE), 4 tuiles, Reiter « Vorschläge · Nicht optimiert », « Tag », « VORSCHLÄGE (0) » : Baustelle + « Analyse aktualisieren » (FgVorschlaege.jsx:243-251), hint, « Szenarien vergleichen » (FgSzenarien.jsx:93-97), « Keine offenen Vorschläge » (capture) ; cartes l.267, Bestätigen l.364, Ablehnen l.373 ; « ENTSCHIEDEN AN DIESEM TAG » l.417 ; « Treffpunkt / Abfahrt ändern » l.579 | 1 + défiler |
| 2 | jour | Réparer le non optimisé | › « Nicht optimiert » › « Fahrt aus Vorschlag » | zusammen, leer, doppel, erkannt, konflikte (l.150-175) | « NICHT OPTIMIERTE FAHRTEN (n) » (FgNichtOptimiert.jsx:39-45) | 2 |
| 3 | jour | Tenir les Fahrten | › Fahrten › « + Mitfahrer » / « aussteigen » / « Fahrt bearbeiten » / « löschen » / « Neue Fahrt » | fahrgemeinschaftRepository | « FAHRGEMEINSCHAFTEN (n) » l.336-345, S-077 l.347, gestes l.392-480, Papierkorb l.528, « + Neue Fahrt » en bas l.546-548 | 2 |
| 4 | signalé | Clarifier un problème | › Probleme › « klären » | fgProblemRepository | « PROBLEME (n offen) » FgProbleme.jsx:54, klären l.81, wieder öffnen l.106 ; Kopf : « Probleme » en 2e geste si > 0 (l.286) | 2 |
| 5 | mois | Économie, règles | › Statistik › zeitraum › « REGELN » « Speichern » | fahrgemeinschaften bestätigt, regeln | zeitraum l.98, « AUSWERTUNG » l.130, « REGELN » l.165-216 (FgStatistik.jsx) | 2 |

### B§3 L'en-tête du Ressort

Aujourd'hui (FahrgemeinschaftBereich.jsx:286) : `ModulKopf` ueber « Ressort », titre « Fahrgemeinschaften », Satz « N Vorschläge · N Fahrten · N offene Probleme », anneau `tagVorschlaege` « Vorschläge », gestes « Vorschläge prüfen → » et (« Probleme » si > 0, sinon « Fahrten »). Tuiles `FG_BEREICHE` : Vorschläge & Optimierung · Fahrten · Probleme · Statistik (fgBereiche.js:11-16).

Proposé :
- **Tuiles** : inchangées (`planen`, `fahrten`, `probleme`, `statistik`). Compteurs : planen = `tagVorschlaege` + somme de FgNichtOptimiert.jsx:45 ; fahrten = `fahrten.length` ; probleme = `offeneProbleme` ; statistik = aucun.
- **Trois Kennzahlen** : « Vorschläge » = `tagVorschlaege`, « Fahrten » = `fahrten.length` (l.126), « offene Probleme » = `offeneProbleme` (l.284) — les trois nombres du Satz actuel ; « — » tant que `fgGeladen` est faux.
- **Satz** : `ZENTRALEN.fahrgemeinschaft.satz` « Wer fährt mit wem zur Baustelle. » (zentralen.js:53).
- **Geste or** : page → « Vorschläge prüfen → » ; quand `tagVorschlaege === 0`, le geste utile est « Analyse aktualisieren » (FgVorschlaege.jsx:251) : le Kopf le porte alors (même handler). Par écran : Vorschläge → « Bestätigen » de la première carte ; Nicht optimiert → « Fahrt aus Vorschlag » ; Fahrten → « Einsteigen » (l.420) ; Probleme → « klären » ; Statistik → « Speichern ».

### B§4 Sous l'en-tête, écran par écran

| écran | AUJOURD'HUI | PROPOSÉ | pourquoi | où va chaque chose |
| --- | --- | --- | --- | --- |
| Rangée Reiter (l.287-293) | Vorschläge · Fahrten · Nicht optimiert · Probleme (n) · Statistik ; CSS par Bereich (modulPremium.js:144-147) | Vorschläge · Nicht optimiert ‖ Fahrten ‖ Probleme (n) ‖ Statistik | ordre du DOM = ordre des Bereiche | 5 Reiter, ancres `fg.reiter-*` |
| Champ « Tag » (l.306-308) | sous les Reiter | dans la scène, à côté des trois chiffres qu'il gouverne ; au téléphone sa rangée propre reste (loi 5, l.294-305) | le jour est la clé de l'écran ; les Kennzahlen « du jour » ne montrent pas le jour | même `DatumFeld`, même état |
| Vorschläge | Baustelle + « Analyse aktualisieren » › hint (3 lignes) › « Szenarien vergleichen » › cartes › « ENTSCHIEDEN AN DIESEM TAG » | Baustelle + « Analyse aktualisieren » › cartes › « ENTSCHIEDEN AN DIESEM TAG » › « Szenarien vergleichen » (details) › hint en 12 px sous le titre | la carte à décider est la tâche ; Szenarien = « ein Vergleich, keine Entscheidung » | tout reste ; Szenarien descend et se replie |
| Nicht optimiert | une section, 5 familles mêlées | même section, lignes groupées par famille avec sous-titre (Zusammenlegen · Leerfahrten · Doppelte Fahrer · Aus dem Plan erkannt · Kraftstoff-Konflikt) | l'œil cherche un type de défaut | même ancre `fg-nicht-optimiert` |
| Fahrten | S-077 › cartes › Papierkorb › « + Neue Fahrt » | identique ; le Kopf porte « Neue Fahrt » (ghost) quand ce Bereich est actif | la création ne doit pas se chercher | formulaire inchangé (07-B-03) |
| Probleme / Statistik | liste + klären ; zeitraum › AUSWERTUNG › REGELN | inchangé ; REGELN en `details` | — | — |

### B§5 Le guidage

- **Règle** : `fahrt_nach_planaenderung` (orange, ziel et besitzer `fahrgemeinschaft`, « Fahrgemeinschaft ohne Fahrer nach Planänderung » / « Fahrgemeinschaft nach Planänderung prüfen », entscheidungen.js:444-461) ; source `fahrtNachPlanaenderung` (fahrgemeinschaft/menue.js via `fgAktualitaet`) ; fermée quand « Die Fahrgemeinschaft passt wieder zum Plan » (kompass.js:99) ; tête du Kompass (l.177). Aucune ancre dans `ENTSCHEIDUNG_ANKER` (l.876-960) : la porte ouvre l'écran, pas la carte ; proposition : `fg.entschieden` + `data-id`.
- **Cloches** : `fahrgemeinschaft_abgelehnt`, `_fahrzeug_problem`, `_passagier_offen` (lecteurs fahrgemeinschaft, einsatzleiter, fuhrpark) (glocken.js:27-31).
- **Compteurs** : anneau Vorschläge, « Probleme (n) » sur le Reiter (l.291), « Fahrer fehlt » (wchip red l.360), « ohne Platz — zweites Auto nötig » (toast l.233).
- **Enchaînements** : Wochenplan (pastille F / M) → Unterkunft (départ) → Fahrgemeinschaft → Fuhrpark (permis : « kein Führerschein hinterlegt — im Fuhrpark unter Führerscheine nachtragen », l.252-257) → Kraftstoff (konflikte §16, l.150-168).
- **« Was heute zählt »** : (1) faits `fahrt_nach_planaenderung`, (2) Vorschläge du jour, (3) Nicht optimiert (n), (4) offene Probleme, (5) « Fahrer fehlt » ; « — » tant que `fgGeladen` est faux.

### B§6 Chemins mesurés

| tâche | aujourd'hui | proposé |
| --- | --- | --- |
| Confirmer une proposition | Fahrgemeinschaft (1) › défiler sous hint + Szenarien › « Bestätigen » (2) | première carte sous la scène › Bestätigen (2) ; porte de la Lage › ancre (1) |
| Lancer l'analyse d'un jour | choisir Baustelle › « Analyse aktualisieren » (3) | identique (3) ; à 0 proposition, geste or du Kopf (2) |
| Monter quelqu'un dans une Fahrt | Kopf « Fahrten » › carte › « + Mitfahrer » › choisir › « Einsteigen » (5) | identique (5) : un choix de personne reste un choix |

Barre du pouce (`fahrgemeinschaft`) : [Fahrgemeinschaft, Lage, Mehr] à ≤ 430 px ; Fahrgemeinschaft · Unterkunft · Lage à 3 entrées.

### B§7 Ce qui ne doit pas bouger, et questions

- Ne bouge pas : 5 Reiter et 4 Bereiche (n°60) ; refus sans permis (Wortlaut 170 / Q16, l.243-257) ; motif obligatoire à la suppression et à la restauration (l.100-115) ; « Ablehnen (mit Grund) » ; jour de Berlin (BUGS-947, l.40-52) ; ancres `fg.*`, `fg-nicht-optimiert`, `einsatzleiter-fg-fahrer-fehlt`.
- Questions : (1) scène avec « Tag » à côté des chiffres — « le jour dans la scène ? » ; (2) Vorschläge avec « Szenarien vergleichen » replié sous les cartes — « d'accord ? ».

---

## C — Ressort Personal (`dokumente` · `schulungen` · `urlaubverw` · `bestaetigungen` · `kosten` · `psakleidung` · `medizinisch`)

### C§1 Qui travaille ici et quand

| Profil | Droit | Source |
| --- | --- | --- |
| **verwaltung** (eigner) | voit les 7 vues + `unterkunft, STATS_BASE, fzversicherung, fzkosten, stamm, antr, abwesenheiten, msgs, todos, konto, showroom` ; écrit `verwaltung`, `urlaubkonto` (avec lohn), `abwesenheit`, `antraege` | roles.js:339, 1746, 1544-1545, 1541 |
| master, chefin | tout ; `medizinisch` seulement si `liestGesundheit(rolle)` | roles.js:222-223 ; VerwaltungBereich.jsx:3084 |
| teamleiter | règles de documents (`DOKUMENTREGEL_ROLLEN`), aucune des 7 vues | roles.js:269, 1783 |
| lohn | `urlaubkonto` en écriture (QCM B7 b), aucune des 7 vues | roles.js:1746 |

Fiche : « Mitarbeiter-Dossiers (inkl. medizinisch) · Schulungen · Urlaub-Verwaltung · Kosten · PSA & Kleidung » (roles.js:85). Rythme (hypothèse) : **jour** — les deux radars et la Vorschau (VerwaltungBereich.jsx:296-417), déclencheur d'échéance au chargement (l.3057-3062) ; **semaine** — Schulungen à venir (`kommendeAnzahl` l.129), Bestätigungen ; **mois** — Kosten (→ Statistiker l.2272), PSA ; **année** — Urlaub, Übertrag verfällt 31.03 / 01.04 (capture ; Jahreswechsel l.2004-2008). Attente (DROLE_START = `dokumente`) : « qui n'est pas planifiable, quel papier expire ».

### C§2 Les tâches dans l'ordre du travail

| n° | quand | tâche | écran › section › geste | source | AUJOURD'HUI | clics |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | jour | Débloquer / renouveler un Nachweis | Dokumente › « WER IST NICHT PLANBAR » / « LÄUFT DEMNÄCHST AB » › « Dokument anfordern » | `nichtPlanbar`, `laeuftAbListe` | grille des radars l.296-413 (capture : 1 gesperrt, 3 ablaufend, `AnfordernKnopf` l.174 sur chaque ligne) | 1 |
| 2 | jour | Voir les Schichten touchées, agir | Dokumente › « Nachweise, die vor einer geplanten Schicht ablaufen (n) » › `aktionLabel` → `go(a.ziel)` | `ablaufVorschau`, weeks, qualis | section `vorschau.verwaltung` l.415-500, sous les radars (capture : y ≈ 880) | 1 + défiler |
| 3 | jour | Déposer / contrôler une pièce | Dokumente › « UNTERLAGENKASTEN — JE MITARBEITER » › choisir › « Dokument hinzufügen » › « Speichern » ; « geprüft » / « unklar » | maDokumente | l.514-536 ; `MaDokumente` l.956 (Kette l.1276, `PflichtenDeckung` l.1301, hinzufügen l.1320, liste l.1358, prüfen l.1397, Archivierte l.1425) ; aucun MA présélectionné (l.270-282) | 1 › défiler › choisir (2) |
| 4 | semaine | Grille MA × types | Dokumente › « ÜBERSICHT — ALLE MITARBEITER × DOKUMENTTYPEN » › clic ligne → Kasten | maDokumente × dokumentTypen | l.505, 603-640 ; placée AVANT le Kasten qu'elle ouvre (l.625) | 1 + défiler |
| 5 | rare | Types, Pflicht, fonctions | Dokumente › « DOKUMENTTYPEN — REGISTER » / `verwaltung-funktionen` | dokumentTypen | l.509, 746-911 ; Funktionen l.1227 | 1 + défiler |
| 6 | semaine | Planifier une Schulung | Schulungen › « AUSBILDUNG & SCHULUNGEN (n) » › « + Schulung » › « Speichern » | schulungen | section unique l.1561-1703, chip « n kommend » l.1565, table l.1669 | 2 |
| 7 | mois/année | Compte de congés, Jahreswechsel, Vorlage | Urlaub › « URLAUB-VERWALTUNG » › Dossier je Mitarbeiter › table › « bearbeiten » | urlaubKonten, antraege | l.1909-2125 : « Vorlage hochladen » l.1920 › hint › « Urlaubs-Dossier je Mitarbeiter — Antrag, Formular, Entscheidung » l.1945 › table (Anspruch, Genommen, Übertrag, Rest, Übertrag verfällt) l.2041 (capture) | 2 |
| 8 | jour | Qui a confirmé pour qui | Bestätigungen › choisir MA › « BESTÄTIGUNGEN — WER HAT FÜR WEN BESTÄTIGT » / « ERFASSTE RÜCKMELDUNGEN (WHATSAPP / TELEFON) » | weeks, rueck | BestaetigungenTab.jsx:27-41 (« Nur lesen »), 157 ; Personalakte par `personZiel` (VerwaltungBereich.jsx:3040-3052) | 2 |
| 9 | mois | Kostenposition, Verpflegung | Kosten › « KOSTEN (n) » › « + » › « Speichern » | kostenPositionen | l.2259-2436 : hint › Summen l.2277 › « VERPFLEGUNG JE BAUSTELLE » l.2294 › formulaire l.2318 › liste › Papierkorb | 2 |
| 10 | mois | PSA : réassort, commandes | PSA › « PSA UNTER MINDESTBESTAND » › « BESTELLUNGEN » › « geliefert » | psaArtikel, psaBestellungen | l.2770-2970 | 2 |
| 11 | rare | Médical (Art. 9) | Medizin › « + Hochladen » / « Öffnen (protokolliert) » › « ZUGRIFFSPROTOKOLL » | medizinisch, zugriffe | gate l.3084 ; l.2562-2663 | 2 |

### C§3 L'en-tête du Ressort

Aujourd'hui : `ZentraleBand` « RESSORT · 7 MODULE · Personal · Dokumente, Schulungen, Urlaub, PSA und medizinische Unterlagen der Mitarbeiter. », tuiles dans l'ordre de `glieder` : Dokumente & Befähigungen · Schulungen · Urlaub · Bestätigungen · Kosten · PSA & Kleidung · Medizin. Unterlagen (zentralen.js:167-177 ; capture : 4 + 3). Ni Kennzahl ni geste dans la scène ([MS 31]).

Proposé :
- **Tuiles** (jour → semaine → mois → rare) : **Dokumente & Befähigungen · Bestätigungen · Schulungen · Urlaub · Kosten · PSA & Kleidung · Medizin. Unterlagen**. Un seul déplacement : Bestätigungen (lecture quotidienne liée au plan) monte en 2e. Le menu NAVG ne bouge pas (n°60) ; seul l'ordre des `glieder` (zentralen.js:169-176) change. Compteurs : Dokumente = `gesperrt.length + baldAb.length` (l.283-284) ; Schulungen = `kommend` (l.129) ; Urlaub = Jahreswechsel-Fehler (l.2004) ou « — » ; Bestätigungen = `rueckZeilen.length` ; Kosten = `rows.length` ; PSA = `unterMindest.length` (l.2772) ; Medizin = aucun (l.2570).
- **Trois Kennzahlen** : « Nicht planbar » = `gesperrt.length` (l.283, 299) ; « Läuft ab » = `baldAb.length` (l.284, 365) ; « Schichten betroffen » = dossiers de `ablaufVorschau` (l.415-441), « — » si `weeks` ou `qualis` absents (l.3010-3027).
- **Satz** : `ZENTRALEN.personal.satz` (zentralen.js:168), inchangé.
- **Geste or** : page → « Dokument anfordern » du premier non planifiable (l.174) ; Schulungen → « + Schulung » (l.1568) ; Urlaub → « bearbeiten » (l.2125) ; Bestätigungen → aucun (« Nur lesen ») ; Kosten → « + » (l.2264) ; PSA → « Bestellung anlegen » (l.2855) ; Medizin → « + Hochladen » (l.2566).

### C§4 Sous l'en-tête, écran par écran

| écran | AUJOURD'HUI | PROPOSÉ | pourquoi | où va chaque chose |
| --- | --- | --- | --- | --- |
| Dokumente (l.286-540) | radars › Vorschau › ÜBERSICHT MA × Typen › DOKUMENTTYPEN — REGISTER (+ Funktionen) › UNTERLAGENKASTEN › Papierkorb (l.3090) | radars › Vorschau › **UNTERLAGENKASTEN** › ÜBERSICHT › REGISTER (`details`) › Papierkorb | le jour = radar → anfordern → déposer ; le Kasten est après la grille et le registre (13 titres [MS 31]) alors que la ligne de la grille l'ouvre (l.625) | 6 sections, mêmes ancres (`verwaltung-radare-dokumente`, `vorschau.verwaltung`, `verwaltung.unterlagenkasten`, `verwaltung.uebersicht`, `verwaltung-funktionen`) ; le registre se replie, jamais caché |
| Unterlagenkasten (l.956-1430) | Aufnahme-Kette › PflichtenDeckung › hinzufügen › liste › Eingereichte › Archivierte | PflichtenDeckung › liste › hinzufügen › Eingereichte › Aufnahme-Kette › Archivierte | couverture et pièces d'abord ; l'Aufnahme sert un nouvel entrant | rien ne bouge, la Kette descend |
| Schulungen | section unique ; formulaire en haut ; table ; Papierkorb | inchangé ; « kommend » en premier dans la table (nicht gemessen si déjà le cas, §72) | — | — |
| Urlaub | Vorlage › hint › Dossier je MA › table › bearbeiten | **table** (VERFALLEN, Jahreswechsel) › Dossier je MA › Vorlage + hint | la tâche fréquente est le compte ; la Vorlage se charge une fois | Vorlage, hint, Dossier restent |
| Bestätigungen | choix MA › « Nur lesen » › bestätigungen › Rückmeldungen | inchangé ; choix déjà fait depuis la loupe (l.3040-3050) | — | — |
| Kosten | hint › Summen › Verpflegung › formulaire › liste › Papierkorb | Summen › liste › formulaire › Verpflegung › hint › Papierkorb | chiffres puis positions | — |
| PSA / Medizin | alarme › stock › commandes ; Unterlagen › Protokoll | inchangé | — | — |

### C§5 Le guidage

- **Règles** (besitzer `verwaltung`) : `ma_nicht_planbar` (rot, ziel `dokumente`, entscheidungen.js:298-304 ; fertig kompass.js:85) ; `pflicht_vor_einsatz` (rot, l.596-602 ; kompass.js:108) ; `nachweis_laeuft_ab` (orange, l.683-695 ; `VORSCHAU_ZIEL_JE_PROFIL` : verwaltung → `dokumente`, teamleiter/einsatzleiter → `plan`, l.198-209) ; `kontrolle_offen` (orange, l.326-334) ; `abwesenheit_offen` (orange, ziel `abwesenheiten`, l.341-347 ; ancre `verwaltung-abwesenheit-telefonisch` l.886). Kompass : pflicht_vor_einsatz, nachweis_laeuft_ab, ma_nicht_planbar, kontrolle_offen, abwesenheit_offen (kompass.js:157-158) ; `KOMPASS_HEIMAT.verwaltung = "dokumente"` (l.197).
- **Geste qui ferme le fait** : « Dokument anfordern » (l.174) ; [AZ P3] le porte inline sur Lage et cloche (gardé, sous condition « clic explicite sur Übernehmen »).
- **Compteurs** : radars (n), Vorschau (n), « kommend », « VERFALLEN », « Bestand < Mindest ». Pastille Personal : 2 sur d-unterkunft, 25 sur d-dokumente (même profil) — source du 25 nicht gemessen (badge d'avant ou somme de groupe, menue.js:190).
- **Enchaînements** : Antrag (`kannBearbeiten`, antraege/logic.js:330) → Abwesenheit (« EINSATZ FREIGEBEN — GENEHMIGTER URLAUB TRIFFT GEPLANTE SCHICHT », AbwesenheitenView.jsx:184) → Urlaubskonto (`urlaubVerbuchen`, urlaubGenehmigung.js:7-29) → Wochenplan ; Nachweis → Vorschau → Wochenplan (`go(a.ziel)`, App.jsx:6071) ; Schulung = période non planifiable (l.1572-1574) ; Kosten → Statistiker ; PSA geliefert → Kosten (l.2741).
- **« Was heute zählt »** : (1) `gesperrt`, (2) `baldAb`, (3) dossiers de la Vorschau avec leurs Schichten, (4) `abwesenheit_offen` du profil, (5) « kommend », (6) « VERFALLEN » (01.04) ; `weeks` absent → « — » (l.3017-3021).

### C§6 Chemins mesurés

| tâche | aujourd'hui | proposé |
| --- | --- | --- |
| Anfordern un Nachweis | Personal (1) › « Dokument anfordern » (2) | identique (2) ; porte de la Lage (1) |
| Déposer la pièce reçue | 1 › défiler 3 sections › choisir MA › hinzufügen › Speichern (5) | Kasten sous la Vorschau › choisir › hinzufügen › Speichern (4) ; depuis la ligne du radar (clic ligne → Kasten, l.625) : 3 |
| Corriger un compte de congés | tuile Urlaub › défiler Vorlage + Dossier › « bearbeiten » (3 + défilement) | table en tête › « bearbeiten » (3) |

Barre du pouce (`verwaltung`) : [écran courant, Lage, Mehr] ; à 3 entrées Dokumente · Abwesenheiten · Lage (ses deux écrans de jour, roles.js:339).

### C§7 Ce qui ne doit pas bouger, et questions

- Ne bouge pas : les 7 entrées du menu et leur ordre (n°60 ; [WD 382]) ; `medizinisch` derrière `liestGesundheit` (Art. 9) ; aucun MA présélectionné dans le Kasten (l.270-282) ; nom entier du signataire (n°471) ; « Nur lesen » des Bestätigungen ; Übertrag 31.03 → 01.04 ; ancres ANC3 des 7 racines (l.3078-3091), `verwaltung.*`, `vorschau.verwaltung.*`, `pflichten.*` (bancs n°467, S1, S2).
- Questions : (1) 7 tuiles avec Bestätigungen en 2e — « l'ordre des tuiles peut-il différer de l'ordre du menu ? » ; (2) Dokumente avec le Kasten sous la Vorschau — « le Kasten avant la grille et le registre ? » ; (3) scène « Nicht planbar · Läuft ab · Schichten betroffen » — « ces trois chiffres ? ».

---

## D Repris et écarté de l'esquisse « la tâche d'abord »

Repris (gardé par les deux juges) : [AZ P1/P12] anneau = `vorrat.jeTuer[view]` ; [AZ P3] geste inline (« Zuordnen », « Dokument anfordern ») avec clic explicite sur « Übernehmen » ; [AZ P5] ≤ 1 bouton or par région ; [AZ P8] la porte mène à la ligne. Écarté (rejeté, non reproposé) : repli automatique de la bande ; balayage ; Entrée qui valide argent ou affectation ; Feierabend saisi ; Alt+lettre. L'angle mort « Dokumente … pas dessiné » (juge Inhaber l.82) est couvert ici.
