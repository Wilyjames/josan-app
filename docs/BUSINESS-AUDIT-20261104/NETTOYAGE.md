# NETTOYAGE — objets `AUDIT-` créés sur staging (Business-Audit 04.11.2026)

Règle (PROMPT §5.2) : ne modifier ou supprimer que des objets `AUDIT-`, après avoir regardé la cible ; à l'écran quand l'écran le permet, jamais de DELETE en base sur des données métier. La semaine de formation SIM KW 46 (SIM-A/B/C) n'est pas concernée.
Sources : `nettoyage` de g1.json et g2.json, g3-, g3b- et g4-nettoyage.json (G5 et G6 n'ont rien créé : G6 a travaillé en lecture seule).

## 1. À faire en priorité
1. **`dok-oc2oel9`** (LNW papier « AUDIT-G3B-Papier-LN-1 (Scan Büro) », état « zurück erhalten », entscheidung « angenommen ») et son fichier `file:dokr-kyffej9` (AUDIT-G3B-LN-Papier-1.pdf, aussi dans le stockage `kv-dateien`).
   - Au moment de l'audit, « 🗄 Archivieren » était refusé et aucune porte ne permettait d'annuler l'Annahme (AUD-D08-403).
   - AUD-D08-403 est **corrigé et en production** (Annahme zurücknehmen + archivage sans Leistungszeitraum avec motif, `f8145e19c`).
   - Action : à l'écran (LN › Postfach), « Annahme zurücknehmen » puis « Archivieren » avec le motif **« AUDIT-G3B : dépôt de test »**. **Pas encore fait** au 04.11 13:50.
2. Objets G2 dans la semaine 02.11–08.11.26 (Kasten `AUDIT-G2-Baustelle-1`, Anträge Urlaub/Krank de m04/m02, Ist de m02, Präsenz) : la semaine est passée et hors formation, mais les heures Ist et les Anträge peuvent entrer dans les écrans Lohn de novembre → retirer à l'écran (Papierkorb du Kasten, Anträge storniert avec motif « AUDIT-G2 Aufräumen ») avant la clôture de novembre.
3. Objets G3/G4 encore actifs (véhicule `AUDIT-G3-1`, Zuordnung, Panne, Kfz-Kosten 380 €, article `AUDIT-G3-Warnweste` à 750, maison `AUDIT-G4-Haus Bahnblick` et ses 2 contrats à 98 €, projet `AUDIT-G4-Projekt Kabelkanal` et Nachtrag N-001 744 €, NK-20261104-0006) : ils faussent Statistik, Kosten, Leerstand et Material → archiver/stornieren à l'écran avec un motif `AUDIT-…`. Le Nachtrag et le projet passent désormais par le Papierkorb (20261104070000).
4. Cloches induites (Nachtrag eingereicht N-001, Vertrag endet AUDIT-G4-Haus, Leerstand AUDIT-G4-Haus, Schulung angelegt/abgesagt m01) : les marquer lues ; elles disparaissent avec leurs objets.
5. Le journal (`verlauf_anhaengen`) n'est pas supprimable par conception : les traces restent, préfixées `AUDIT-`.

## 2. Hors objets `AUDIT-`, à signaler
- 72 notifications et `state:eventlog_archiv*` datées du **26.11.2026** sur staging (écrivain à horloge décalée, non identifié) — pour la coordination, rien supprimé.
- 10 vieux projets SIM-A/B/C archivés pendant la nuit par mention « ARCHIVIERT » + lignes de plan au Papierkorb (30 jours, restaurables) : décision du propriétaire, pas un objet d'audit.
- Données historiques retraitées par décision (pas du nettoyage) : Q14c LNW doubles (sauvegarde + retour arrière), rattrapages G6-001 et G6-003 (voir `MIGRATIONS.md`).

## 3. Inventaire complet
| Groupe | Type | Identifiant | Objet | Écran | État / action |
|---|---|---|---|---|---|
| g1 | Ziel (state:koordination / koordination_kv_eintraege) | e3f4e05a-59a8-49d3-8d60-c8c257c329f4 | AUDIT-G1-Ziel-mw1gceij | ziele | supprimé (grund « AUDIT-G1 Aufräumen ») |
| g1 | Ziel | 5e5876b3-dccc-465a-a03a-768dd62d7e55 | AUDIT-G1-Ziel-mw1gd90f | ziele | supprimé |
| g1 | Ziel | (créé 01:46:26, titre AUDIT-G1-Ziel-mw1gh5rm) | AUDIT-G1-Ziel-mw1gh5rm | ziele | supprimé |
| g1 | Schulung (kv_zeilen state:verwaltung#schulungen) | 0e25d55c-ad30-45e1-9768-94ffd35b244b | AUDIT-G1-Schulung-mw1gjeb8 (MA m01) | schulungen | supprimée → schulungenPapierkorb (reste à purger si voulu) |
| g1 | notification | 29f1a0b8-7e00-46f6-9f4c-b2c096f9764d | Schulung angelegt (ma:m01) | cloche MA | reste (AUD-D03-G1-004) |
| g1 | notification | a5909298-429a-45ec-b8ed-4b5e4cc3e14e | Schulung abgesagt (ma:m01) | cloche MA | reste |
| g1 | appel assistent-ki | - | AUDIT-G1 test: Wie spät ist es? | Edge Function | aucune écriture |
| g2 | plan-block | s1-mw1g91fk-3-p8k6aq | app_state plan:week:02.11-08.11.26 (bloc nommé AUDIT-G2-Baustelle-1, Kunde AUDIT-G2-Kunde, A-Nr AUDIT-G2-A1, Mi 04.11, m02/m03/m04) | Wochenplan EL | à nettoyer |
| g2 | schicht_bestaetigungen | m02 bestaetigt, m03 abgelehnt (Grund AUDIT-G2 Test), m04 unsicher sur s1-mw1g91fk-3-p8k6aq |  | App MA Plan | à nettoyer |
| g2 | antrag urlaub | a1793756786922-wesnhc | state:antraege (m04, 04.11, AUDIT-G2 Urlaub-Test) genehmigt par Teamleiter | App MA Anträge / Anträge TL | à nettoyer |
| g2 | einsatz-freigabe | urlaubFreigaben[a1793756786922-wesnhc]=freigegeben | state:verwaltung | Abwesenheiten EL | à nettoyer |
| g2 | ist (state:ist) | 02.11-08.11.26_50_2_0 | state:ist / ist_zeiten a05caca9-0acb-409a-9e99-bf4320244e43 (m02 07:10–15:45) | App MA Plan | à nettoyer |
| g2 | praesenz abwesend | m04 sur AUDIT-G2-Baustelle-1 Mi 04.11 | Präsenz-Kontrolle (Durchführung EL), Grund « AUDIT-G2: genehmigter Urlaub » | Durchführung EL | à nettoyer |
| g2 | ersatz-kette (vorbereitet, non démarrée) | m04 / AUDIT-G2-Baustelle-1 / 2026-11-04 | kette.host (non démarrée : « Ersatz bestätigen und Kette starten » non cliqué) | Wochenplan EL | à nettoyer |
| g2 | antrag krank | a1793758143395-59m6hi | state:antraege (m02, 04.11, AUDIT-G2 Krank-Test) — bestätigt par EL | App MA Anträge / Anträge EL | à nettoyer |
| g2 | elkontrolle | AUDIT-G2-Baustelle-1 Mi 04.11.26 (bestaetigt) | state:elkontrolle (version 28→29) | Durchführung EL — « ↩ wieder öffnen » pour annuler | à nettoyer |
| g2 | check-in | m04 / AUDIT-G2-Baustelle-1 / 04.11 03:16 | state:sonstige_antraege (v54) + notenvorschlag_offen (state:notation) | App MA Anträge › Check-in | à nettoyer |
| g2 | antrag gespraech | Mitarbeitergespräch m04 « AUDIT-G2 Gesprächswunsch Test » | state:antraege | App MA Anträge | à nettoyer |
| g3 | Fahrzeug | fahrzeuge 86a2a2ec-32ea-4731-82fe-5f8edff63092 / KV 332045c3-40f3-4da2-9691-38c9747abcf2 | AUDIT-G3-1 · AUDIT-G3-Fahrzeug Test | Fuhrpark › Fahrzeugliste | à nettoyer |
| g3 | Zuordnung | 3fb2c803-f3ae-4e55-bc4c-fb491d9d95ec | AUDIT-G3-1 → m05 (Grund AUDIT-G3 Testzuordnung) | Auto ↔ Mitarbeiter | à nettoyer |
| g3 | Ereignis (Panne) | 30407bb5-dfa4-45c5-b4c3-493808ef5cf8 | AUDIT-G3 Panne Test, Kosten 380 | Ereignisse | à nettoyer |
| g3 | Kfz-Kosten | dcb0a224-4088-4b8a-a121-56cc2bba20e1 | AUDIT-G3 Reparatur nach Panne 380 € | Kfz-Kosten | à nettoyer |
| g3 | Datei (Unterschrift) | file:bad64207-0a01-4da5-9c7a-c1b5bf196950 (+ entrée state:dokumente) | Unterschrift-AUDIT-G3-1-uebernahme.png | Übergabe-Protokoll | à nettoyer |
| g3 | Material-Artikel | ec2d6e00-5904-4afa-b6b8-e937702a5951 | AUDIT-G3-Warnweste (preis 750) | Material › + Artikel | à nettoyer |
| g3 | Material-Bewegung (Ausgabe) | dfebe875-b3e4-462b-8a98-c981a0d8ee3f (+ audit ecf4a51f-d921-4b08-9503-486157e05492) | 1 × AUDIT-G3-Warnweste → m06, ECRAN-TEST Mannheim | Material-QR › Ausgabe | à nettoyer |
| g3 | Datei (Rückgabe-Foto) | file:f4c16e6f-91ec-4da7-b5d9-4b28af9d7c8c | Foto_Rueckgabe_Absperrbaken_MUSTER.jpg | m06 Mein Material | à nettoyer |
| g3 | Material-Rückgabe | rueckgaben 5b53cbc4-e397-4097-857d-8c74f1347663 (akzeptiert) + bewegung rueckgabe + audit 28fdc7f4-6817-4eb9-… | 1 × AUDIT-G3-Warnweste zurück | m06 / Material Prüfung | à nettoyer |
| g3 | Hinweis | — | verlauf_anhaengen de la Freigabe et glocke_zurueckziehen bloqués par la garde du harnais (aucune écriture, rien à nettoyer) | — | à nettoyer |
| g3b | LNW-PAPIER (state:dokumente) | dok-oc2oel9 | Herkunft « AUDIT-G3B-Papier-LN-1 (Scan Büro) », fichier AUDIT-G3B-LN-Papier-1.pdf, état « zurück erhalten » + entscheidung « angenommen » (… | LN › Postfach › ＋ Papier-Leistungsnachweis erfassen / ✔ Annehmen | NON FAIT — 🗄 Archivieren refusé à l’écran (« Eine offene Aufgabe hängt … Ohne bestätigten Leistungszeitraum … ») ; aucune porte d’annulation de l’Annahme (voir… |
| g3b | Datei (app_state + storage) | file:dokr-kyffej9 (app_state key) / storage kv-dateien/file:dokr-kyffej9 | AUDIT-G3B-LN-Papier-1.pdf (copie de LN_SIM-B_KW46_Papier_MUSTER.pdf) | idem | NON FAIT (lié à dok-oc2oel9) |
| g3b | Verlauf (verlauf_anhaengen) | 2 traces : papier-LN erfasst, ausgangsdokument_angenommen (dok-oc2oel9) | journal | idem | journal : non supprimable par conception |
| g3b | file d’attente locale (localStorage) | ausstand:schreiben / ausstand:basis / verlauf:offen (comptes p-rolle-kraftstoff, p-vt2609-m05, p-vt2609-m06) | écritures bloquées par la garde (seuil Toleranz 25 %, lecture Sakra-Kanal) | Kraftstoff › Einstellungen ; App MA Leistungsnachweise | FAIT — clés supprimées des navigateurs et des états de session sim6/states/g3b ; base vérifiée inchangée (state:fuelreq version 309, updated_at 01.11) |
| g4 | Unterkunft (state:unterkunft) | 230359de-e405-4876-af28-d170ecc7bdee | AUDIT-G4-Haus Bahnblick | Unterkunft › Unterkünfte & Belegung › 🏠 Unterkünfte › + Neue Unterkun… | à nettoyer |
| g4 | Vertrag (state:unterkunft_vertraege) | 8726158a-4846-4043-8888-8707846f1c41 | AUDIT-G4-Haus Bahnblick 2026-11-02→2026-11-03 98 € | créé avec la maison | à nettoyer |
| g4 | Vertrag (state:unterkunft_vertraege) | 1af665e2-897f-4249-9aa6-9cc23cc96518 | AUDIT-G4-Partner 2026-11-03→2026-11-04 98 € | Unterkunft › Verträge & Zahlungen › + Neuer Vertrag | à nettoyer |
| g4 | Zahlung/Fälligkeit (state:unterkunft_zahlungen) | uz:8726158a-4846-4043-8888-8707846f1c41:2026-11 |  | 📅 Zahlungsplan bis heute | à nettoyer |
| g4 | Zahlung/Fälligkeit (state:unterkunft_zahlungen) | uz:1af665e2-897f-4249-9aa6-9cc23cc96518:2026-11 |  | 📅 Zahlungsplan bis heute | à nettoyer |
| g4 | Projekt (state:projekte) | flg9pdc | AUDIT-G4-Projekt Kabelkanal / AUDIT-G4-P-0001 (Material-Soll contient « 12 » saisi par erreur de locator) | Projekte › ➕ Neues Projekt | à nettoyer |
| g4 | Nachtrag (state:nachtraege) | p3g35wn | N-001 AUDIT-G4 Zusatztag mit BÜP 744 € (eingereicht) | Projekte › AUDIT-G4-Projekt › ➕ Nachtrag frei erfassen | à nettoyer |
| g4 | Glocken induites | Nachtrag eingereicht: N-001 (GF) ; Vertrag endet 04.11.2026: AUDIT-G4-Haus ; Leerstand AUDIT-G4-Haus |  | — | à nettoyer |
| g4 | Abweichung/NK-Dossier (state:nichtkonformitaeten) | NK-20261104-0006 | AUDIT-G4 Absperrung Nordseite unvollständig (Bezug AUDIT-G2-Baustelle-1 ; bewertet, Maßnahme AUDIT-G4 Bake nachstellen erledigt, Wirksamkei… | QUALITÄT › Abweichungen & Maßnahmen › Abweichung erfassen | à nettoyer |
| g4 | Belegung (state:unterkunft.belegungen) | AUDIT-G4-Haus 230359de… · Kamil Nowak (m07) 05.11→06.11 | créée puis RETIRÉE (Aufenthalt entfernen, motif AUDIT-G4 Test-Ende) — vérifié belegungen=[] | Unterkunft › Unterkünfte › + einquartieren | à nettoyer |
