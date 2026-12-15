# Inventaire 4 — Profils, Katalog, Verteilung, Vertretung, Autonomie, Regler, Organes

Lecture seule du dépôt `/home/user/josan-app` (15.12.2026). Chemins relatifs à `src/modules/zwillingRegler/` sauf mention ;
`mig/` = `supabase/migrations/`. Statut : **P** = programmé (sous une clé ; état de la clé en prod non vérifié ici),
**Part** = partiel (une partie codée, une partie dite « nicht gemessen » ou manquante), **C** = concept seul (dessiner en pointillés).

---

## A. LES ÉLÉMENTS (avec comptes)

### A1. Les 15 profils du bureau + 2 profils terrain + 1 pseudo-profil

Source : `etape4/profilRegelkreis.js:32-92` (`PROFIL_REGELKREISE`), libellés `src/lib/roles.js:42` (`DROLE_LABEL`), écran métier `roles.js:617-648`
(`DROLE_START`), charge = lignes du catalogue (calcul sur `docs/ZWILLING-1213/KATALOG-1213.json`), leviers `leitstand/ziele.js:76-95` (`HEBEL`).
États de chaque profil : `abwesend` (tous ses comptes absents ce jour) · `vertreten durch X` · `ohne Vertretung` · `ohne Hauptträger` · boucle `alleWahr` (« Alles erledigt — dein Glied hält. ») · objectifs `erreicht / abweichung / nicht_gemessen / nicht_messbar` · Gewicht (part des heures bloquées de la file entière).

| # | Clé | Libellé (DE) | Maillon / condition tenu (`glied`/`bedingung`) | Lignes du catalogue reçues (dont « eig ») | Écran métier | Vertretung proposée (`vertretungVorschlag.js:16`) | Objectifs (ch. 11) | Leviers (`HEBEL`) | Statut |
|---|---|---|---|---|---|---|---|---|---|
| 1 | chefin | Geschäftsführung | **Regler des Gesamtziels** (`regler:true`) | 275 (36) | gfcockpit | teamleiter | 3 + notenpunkte | 5 | P |
| 2 | teamleiter | Teamleiter | Organisation | 170 (33) | koord | einsatzleiter | 3 | 5 | P |
| 3 | master | Administrator | Bedingung **System** | 141 (17) | datencenter | chefin | 3 + datenqualitaet + lexoffice | 4 | P |
| 4 | einsatzleiter | Einsatzleitung | Glieder **2 Geplant · 3 Bestätigt · 4 Durchgeführt** | 264 (43) | cockpit | teamleiter | 4 + notenpunkte | 5 | P |
| 5 | lohn | Lohnbuchhaltung | Glied **6 Freigegeben** | 190 (40) | lohnauto | chefin | 4 | 4 | Part (maillon 6 non mesuré) |
| 6 | verwaltung | Verwaltung | Bedingung **Person in Ordnung** | 148 (10) | dokumente | qm | 3 + unfall | 4 | P |
| 7 | lnb | LN-Management | Glied **5 Nachgewiesen** | 111 (1) | ln | projektmanager | 3 | 4 | P |
| 8 | projektmanager | Projektmanager | Glieder **1 Bestellt · 7 Bilanz** | 70 (1) | projekte | lnb | 3 | 4 | Part (Bilanz : « noch keine Messquelle ») |
| 9 | kraftstoff | Kraftstoff | Bedingung **Kraftstoff** (seul lien Lexoffice) | 100 (0) | fuel | fuhrpark | 3 | 4 | P |
| 10 | fuhrpark | Fuhrpark | Bedingung **Fahrzeug und Fahrer** (+ Arbeitsunfälle) | 101 (6) | fzliste | kraftstoff | 3 | 4 | P |
| 11 | material | Materialwirtschaft | Bedingung **Material** | 132 (0) | material | fuhrpark | 2 (→3 séparés : rueckgabe_ende, miete) | 4 | P |
| 12 | unterkunft | Unterkunft | Bedingung **Unterkunft** | 82 (0) | unterkunft | fahrgemeinschaft | 3 | 4 | P |
| 13 | fahrgemeinschaft | Fahrgemeinschaft | Bedingung **Fahrt** | 56 (3) | fahrgemeinschaft | unterkunft | 1 (→2 : fahrt_person, gruppe_fahrer) | 3 | P |
| 14 | qm | Qualitätsmanagement | Bedingung **Person eingewiesen** | 114 (10) | qmcockpit | verwaltung | 4 + unfall_ursache | 5 | P |
| 15 | statistiker | Statistiker | Glied **7 Bilanz** | 22 (1) | rentab | projektmanager | 2 | 3 | Part |
| 16 | mitarbeiter | Mitarbeiter selbst | terrain (la personne concernée, `betroffene_person`) | 186 | Mitarbeiter-App « Heute » | — (jamais de Vertretung) | — | — | P (bande lecture seule, `raccord7/MaZwilling.jsx`) |
| 17 | sakra | SAKRA vor Ort | terrain | 22 | ln / ma / maHeute | — | — | — | Part (reçoit l'événement `ln_abgelehnt` ; pas d'écran Zwilling propre) |
| 18 | cockpit | « Ganzes Cockpit » | pseudo-profil = les 15 profils du bureau dépliés (`mig/20261213030000:157-164`) | 76 (14) | — | — | — | — | P |
| (19) | zwilling | « Zwilling (Stufe 5) » | auteur des ajustements automatiques au Verlauf (`components/VerteilungRegler.jsx:31`) | — | — | — | — | — | P (clé stufe5) |

Les 8 **conditions** (`profilRegelkreis.js:24-27`) : person « Person in Ordnung » (Verwaltung) · einweisung « Person eingewiesen » (QM) · fahrzeug « Fahrzeug und Fahrer » (Fuhrpark) · fahrt « Fahrt » (Fahrgemeinschaft) · unterkunft (Unterkunft) · material (Material) · kraftstoff (Kraftstoff) · system (Administrator).
Les 7 **maillons** (`profilRegelkreis.js:19-23`) : 1 Bestellt · 2 Geplant · 3 Bestätigt · 4 Durchgeführt · 5 Nachgewiesen · 6 Freigegeben · 7 Bilanz.

**Les objectifs (ch. 11) et la règle Kompass qui les mesure** (`profilRegelkreis.js:33-91` ; seuils `leitstand/ziele.js:34-45` ; sources hors file `messung/ziele.js:17-38`, `leitstand/ziele.js:48-61`) — 47 objectifs de départ + 7 ajoutés (EXTRA_ZIELE) + 2 séparations :

| Profil | Objectif (id → texte) | Règles Kompass (Ist) / source | Seuil départ |
|---|---|---|---|
| chefin | entscheidung_2t « Keine Entscheidung länger als 2 Werktage offen » | abwesenheit_offen, tausch_offen, lohn_abrechnung_ungesehen + Vorschuss-Anträge | 2 Werktage |
| chefin | lv_takt « LV-Hüllen im Takt des Baufortschritts verbraucht » | lv_alarm | — |
| chefin | kreise_gruen « Alle Regelkreise grün oder mit laufender Aktion » | aufgabe_ueberfaellig, aufgabe_blockiert | — |
| chefin / einsatzleiter | notenpunkte « Jeder Notenpunkt aus Fakten binnen 2 Werktagen entschieden » | messung `notenpunkte` | 2 Werktage |
| teamleiter | ablauf_frist « Kein Ablaufschritt verspätet ohne Aktion » | kette_schritt_wartet | — |
| teamleiter | blockiert_2t | aufgabe_blockiert, aufgabe_ueberfaellig | 2 Tage |
| teamleiter | ziele_zu « Tages- und Wochenziele abgeschlossen » | Quelle « ziele » (Koordination) | — |
| master | konto_akte « Kein Konto ohne Personalakte, keine Dublette » | dokument_auffaelligkeit + konto_akte | — |
| master | diagnose « Keine wiederholten Fehler im Diagnose » | messung diagnose (≥2× in 7 Tagen) | — |
| master | schalter_fiche « Jeder Schalter mit Beschreibung und Rückweg » | `messung/schalterManifest.json` (1019 / 958 / 61 / 2) | — |
| master | datenqualitaet, lexoffice | messung (Planzeilen ohne Personen-ID ; Belege fehlgeschlagen/>24 h) | — |
| einsatzleiter | unbesetzt « 0 unbesetzte Schichten » | schicht_problem, ma_nicht_planbar | — |
| einsatzleiter | plan_bestaetigt « Plan zwei Tage vor Wochenbeginn bestätigt » | schicht_unbestaetigt | 2 Tage vor Woche |
| einsatzleiter | abwesenheit_tag « Jede Abwesenheit am selben Tag qualifiziert » | abwesenheit_offen | 1 Tag |
| einsatzleiter | einweisung_nachweis | einweisung_fehlt, pflicht_vor_einsatz | — |
| lohn | monatsabschluss | monat_nicht_abschliessbar | — |
| lohn | ist_freigabe « Keine Ist-Zeit am Wochenende ohne Freigabe » | lohn_ist_abweichung | Wochenende |
| lohn | au_3t « Keine fehlende AU nach 3 Tagen » | **jamais mesuré** (« Gesundheitsdaten werden vom Zwilling nicht gelesen ») sauf messung `au_3t` | — |
| lohn | vorschuss_2t | Vorschuss-Anträge (Status, Datum) | 2 Werktage |
| verwaltung | nachweis_schicht, nicht_planbar, stammdaten, unfall | nachweis_laeuft_ab, pflicht_vor_einsatz, ma_nicht_planbar, dokument_auffaelligkeit ; Verbandbuch | — |
| lnb | ln_3t « LN der Woche spätestens 3 Werktage danach versendet » | ln_fehlt, ln_freigabe_ohne_empfaenger | 3 Werktage nach Woche |
| lnb | ln_unterschrift « 0 LN ohne Unterschrift oder Dokument » | ln_unterschrift_fehlt, ln_scan_ohne_zuordnung, ln_zuordnung_abweichung | — |
| lnb | ruecklauf_2t | ln_ruecklauf_zu_pruefen, ln_korrektur_angefordert, ln_abgelehnt | 2 Werktage |
| projektmanager | lv_verbrauch, nachtrag_frueh, ausser_lv | lv_alarm ; lv_erschoepft ; Wochenplan × LV-Soll × Nachträge | — |
| kraftstoff | beleg_48h, lexoffice, anfrage | kraftstoff_offen, beleg_fehlt, anforderung_ueberfaellig_kraftstoff | 48 Std. |
| fuhrpark | tuev, fuehrerschein, schaden | fahrzeug_tuev_laeuft_ab, fuehrerschein_laeuft_ab ; Schadensmeldungen | — |
| material | bereit, rueckgabe_ende, miete | material_nicht_bereit, bestand_niedrig, material_rueckgabe_ueberfaellig ; Mietmaterial | — |
| unterkunft | entscheidung, anpassung, leer | unterkunft_fehlt ; « Belegung angepasst » ; Verträge × Belegungen (28 Nächte) | anpassung 2 Werktage |
| fahrgemeinschaft | fahrt_person, gruppe_fahrer | Antworten MA-App ; fahrt_nach_planaenderung | — |
| qm | nk_5t, massnahme, wirksamkeit, einweisung, unfall_ursache | nk_bewertung_offen, nk_frist_ueberschritten, nk_wirksamkeit_offen, einweisung_fehlt, kontrolle_offen | 5 Werktage |
| statistiker | wirtschaft, befund | « Wirtschaftlichkeit geprüft » ; Befunde | wirtschaft 7 Tage |

Heures : un fait = sa valeur `stunden` mesurée, sinon **8 h par Schicht « geschätzt »** pour 20 règles (`profilRegelkreis.js:96-113`) ; sous `fix:stundenkette_wahrheit_1213` plus de forfait (inconnu = null). Un objectif sans règle = « noch nicht messbar », jamais « erreicht ». Trois actions max triées par heures débloquées (`profilRegelkreis.js:153-157`).

### A2. Le Katalog (1535 lignes)

- Fichier : `docs/ZWILLING-1213/KATALOG-1213.json` (11 champs : `id` 10 hex, `d` domaine, `m` module, `b` écran (« Wochenplan › Planungsassistent »), `e` libellé DE, `fr` explication FR, `a` déclencheur, `h` qui le fait aujourd'hui (droits), `art`, `v` profils destinataires, `eig` choix de la propriétaire).
- Table `zwilling_katalog` (`mig/20261213030000:16-33`) : id, domaene, modul, bildschirm, eintrag, erklaerung, ausloeser, heute, art, **profile[]**, **profile_vorschlag[]**, **herkunft** (`inhaberin` / `vorschlag` / `administrator`), geladen_am, geaendert_am/von. + `zwilling_katalog_verlauf` (art `zeile`/`vertretung`, vorher/nachher/grund/von_profil). Statut P.
- Comptes : **765 Aktion · 489 Entscheidung · 281 Meldung** ; **91 lignes « eig »** (choix de la propriétaire ; 64/91 tombaient juste, 79/91 à un profil près) ; 1444 « Vorschlag ».
- Profils par ligne : 1 profil 1009 · 2 : 384 · 3 : 101 · 4 : 26 · 5 : 14 · 6 : 1. 77 modules sources.
- 9 domaines (décision/action/meldung) : kommunikation 231 (47/162/22) · ablaeufe 215 (71/130/14) · planung 180 (64/71/45) · konformitaet 178 (57/94/27) · leistung 163 (49/83/31) · ressourcen 162 (43/72/47) · terrain 161 (31/63/67) · geld 132 (71/41/20) · zentral 113 (56/49/8).
- Modules les plus fournis : notifications 146 · tagesbericht 74 · kraftstoff 65 · ln 64 · lib/entscheidungen.js 55 · lib/zwilling 53 · verwaltung 51 · lib/ketten 50 · projekte 49 · material 49 · lohn 48 · fuhrpark 47.
- **Rattachement (`anker.js`, table `zwilling_anker`, art regel/signal/modell/kette/ereignis/band)** : 46 règles Kompass (REGEL_ANKER), 53 modèles d'Ablauf (MODELL_ANKER), 36 étapes de chaînes (KETTEN_ANKER : abwesenheit#1-6, baustellenende#1-5, neuer_auftrag#1-6, aufnahme#1-5, audit_probe#1-4, erneuerung_nachweis/tuev/fuehrerschein/material #1-2, ersatz_schichten#1-2) + 12 lignes de chaîne sans étape, 7 événements (EREIGNIS_ANKER, dont 2 protégés : krankmeldung, arbeitsunfall), 132 types de cloche (GLOCKE_ANKER) + 1 incertain + 18 protégés + 31 « destinataire nommé par l'acte ». 3 rattachements incertains tranchés (`ankerEntscheid.js`, table `zwilling_anker_entscheid`). Statut P.
- Écran « Verteilung nach Katalog » (`components/VerteilungRegler.jsx`, 572 l.) : 3 onglets **Zeilen** (recherche, puces par Art et Bereich, « Ändern » → 15 profils + Mitarbeitende + SAKRA + Ganzes Cockpit, motif, Speichern) · **Vertretung** · **Verlauf** (40 derniers) + onglet **Träger** sous `fix:nur_hauptprofil_1213`. Seules chefin et master règlent ; une ligne « eig » : seule la GF (« Entscheidung der Inhaberin: nur die Geschäftsführung kann diese Zeile ändern. »). Statut P (clé `zwilling:katalog_verteilung_1213`).

### A3. Les 11 règles de distribution (ch. 10) et où elles vivent

| Règle | Contenu | Programmation |
|---|---|---|
| 1 Profil métier | ligne → profil du module | P : colonne `profile` + `zwilling_verteilung()` (`mig/20261213030000:~230`) |
| 2 Profils touchés ailleurs | Material pour un LN, Unterkunft pour un changement de plan… | P via lignes multi-profils (526 lignes à ≥2 profils) + `zwilling_ereignis_profile` |
| 3 Lohnbuchhaltung | heures, absence, argent | P (lignes `lohn`) ; étapes paie « nicht mehr maskiert », sans montant (`zwilling_meine_ablaeufe`) |
| 4 Geschäftsführung | décisions d'autorité, « gesehen » | P (lignes chefin) |
| 5 Teamleiter | organisation, avec GF sur absences | P |
| 6 Administrator | système, + organisation Koordination | P |
| 7 QM | contrôles et suite | P |
| 8 Arbeitsunfall | Fuhrpark + Verwaltung ; EL ; QM | P (événement protégé, liste fixe `mig/20261213170000:98`) |
| 9 Communication | Dispo-Team, Chat, Mitteilungen, Anforderungen → `cockpit` | P (76 lignes) |
| 10 Terrain | MA/Sakra gardent leurs actes ; le signalé va au bureau | P (`betroffene_person:true`) |
| 11 Vertretung | titulaire absent → remplaçant pour la période | P (`zwilling_vertretung`, `zwilling_vertreten_von`) |

Moteurs remplacés (« un seul moteur ») : Kompass, bande « Josan denkt mit », « Meine Schritte », moteur des Abläufe → **Part** : le catalogue s'AJOUTE (`stand.js` : « Rien n'est retiré à quiconque : le retrait de l'ancien est l'étape 8 ») ; étape 8 = **C**. Les cloches passent aussi par le catalogue (`ueberall.js`, `zwilling_glocke_ziele`, clé `zwilling:katalog_ueberall_1213`) : P.

### A4. Vertretung et Träger

- `zwilling_vertretung` (profil → vertretung, un profil) `mig/20261213030000:35-44` ; `zwilling_vertretung_setzen` (chefin/master) ; `zwilling_profil_abwesend` = profil a des comptes ET tous absents (`tagesbericht_fenster` von–bis, sans motif). P.
- **Vertretung proposée** (`vertretungVorschlag.js:16-32`, clé `zwilling:katalog_ueberall_1213`) : master→chefin, chefin→teamleiter, teamleiter↔einsatzleiter, statistiker→projektmanager, kraftstoff↔fuhrpark, verwaltung↔qm, lohn→chefin, material→fuhrpark, lnb↔projektmanager, unterkunft↔fahrgemeinschaft. Affichée « Vorschlag », écrite seulement après un geste. (Écart : le concept disait Administrator↔Geschäftsführung ; le code met chefin→teamleiter.) P.
- **Träger / Hauptprofil** (`traeger.js`, `mig/20261213121300`, tables `zwilling_profil_traeger` + `_verlauf`, clé `fix:nur_hauptprofil_1213`) : ordre de résolution (a) comptes choisis par la propriétaire → (b) comptes au profil principal `drole` → (c) secondaires hors direction (master/chefin exclus) → (d) « ohne Hauptträger ». Dans un Ablauf, un compte ne reçoit que les étapes de SON profil. P.
- Titulare dans la matrice du Regler (`conceptReste/ReglerReste.jsx` Titulare, `zwilling_regler_titulare`). P.
- Mein Zwilling « Meine Vertretung » : qui je remplace / qui me remplace (rang, « heute ») — Vertretung **D1 du Tagesbericht** (par Funktion), distincte de la Vertretung **de profil** du catalogue. P (deux mécanismes coexistent).

### A5. Autonomie (Selbstständigkeit)

- Échelle (`etape7/stand.js:95-101`, `selbst/selbst.js:12-18`) : 1 Informieren « Ich informiere » · 2 Vorschlagen « Ich schlage vor » · 3 Nach Ja ausführen « Ich mache es nach deinem Ja » · 4 Selbst in Grenzen « Ich mache es selbst, du kannst widersprechen » · 5 Lernt selbst « Ich passe auch meine Schwellen an ».
- Table `zwilling_autonomie` (katalog_id → stufe 1–5) + `zwilling_autonomie_messung` (ausgefuehrt/korrigiert/fehler) `mig/20261213090000:53-71`. Départ : Aktion = 2, Meldung/Entscheidung = 1 (765 lignes à 2, 770 à 1). P.
- **Plafonds** `zwilling_autonomie_grenze` (`mig/20261213090000:229-238`, remplacé par stufe5 puis autopilot) : module lohn (48 lignes) → 1 ; ancres paie/absence (lohn_ist_abweichung, monat_nicht_abschliessbar, lohn_abrechnung_ungesehen, abwesenheit_offen) → 2 ; domaine geld (132) → 3 (levé sous autopilot) ; sinon 4 ; 5 seulement pour 3 lignes à seuil.
- **Historique exigé** (`zwilling_autonomie_verlauf`, 28 jours) : Stufe 3 = ≥10 exécutions, ≤10 % corrigées/erreur ; Stufe 4 = ≥30, ≤5 %, 0 erreur (refus 23P01 « Noch zu wenig gemessener Verlauf », levé sous autopilot option B).
- **Netz Stufen 0–3** → échelle unique (`mig/20261213140000:211-234`) : 0 Aus→1 · 1 Vorschlagen→2 · 2 Auto mit Einspruch→4 · 3 Auto→4 ; source de la ligne : `leitung` > `netz` > `start`. P.
- **Josan-Aufträge « Ja »** (18 Aufträge : plan-schreiben, ersatz-suchen, verfuegbarkeit-fragen, ln-vorbereiten, monat-pruefen, erinnern, nachricht-senden, aufgabe-zuweisen, veille-setzen, oeffnen, krank-melden, urlaub-beantragen, tankbeleg-hochladen, material-anfragen, fahrzeug-zuweisen, fahrgemeinschaft-zusammenstellen, unterkunft-buchen, nachtrag-anlegen) = Stufe 3. **Une seule main** (`src/lib/ketten/eineHand.js:18-35`) : `HAND_NOETIG_SAMMEL=3` (une étape part sur le Ja commun), `HAND_NOETIG_ALLEIN=4` (Dauerauftrag, Netz « Auto ») ; un geste Netz Auto dont la ligne n'est pas à 4 retombe à « wartet auf Ja » (`zwilling_eine_hand_netz`). P (clé `zwilling:alle_sinne_1213`).
- **Stufe 5 « Beobachter »** (`stufe5/`, `mig/20261213775000`, clé `zwilling:stufe5_1213`) : 3 lignes seulement — aufgabe_ueberfaellig → Frist relance `aufgabe_eskalation` (24 h) ; modell nachtrag → relance `nachtrag` ; nachweis_laeuft_ab → vorwarnung `nachweis`. Médiane 28 j (≥5 cas), bornée min/max, écrite comme Frist firma `abgeleitet`, journalisée `von_profil zwilling`, « Rückgängig » bloque 7 j. Part (3 lignes sur 1535).
- **Selbstständigkeit 1–5 globale / par Bereich** (`selbst/SelbstWahl.jsx`, `mig/20261214120200`, clé maîtresse `zwilling:autopilot_1214`) : table versionnée `zwilling_selbststaendigkeit` ; départs **global 4, projekte 2** ; 10 Bereiche (planung, terrain, leistung, projekte, geld, ressourcen, konformitaet, kommunikation, ablaeufe, zentral) ; **Lohn immer Stufe 1** ; aperçu « 661 Aktionen laufen von allein · 104 bleiben bei dir: Lohn, Projekte, deine Zeilen » ; « Ja, so einstellen ». Lecteur des fenêtres `autopilot_stufe(domaine)` : ≥4 agit seul, 3 prépare et attend un Ja, ≤2 propose. Interrupteurs de fenêtre enregistrables (ex. « terrain:eskalation_gf »). P.

### A6. La page Regler (« Regler & Simulation »)

`etape7/ReglerSeite.jsx` (520 l.), titre « Regler & Simulation », phrase « Ein Ziel, alle Stellschrauben — vorher auf den letzten vier Wochen durchgespielt. » ; carte d'ouverture dans Mein Zwilling (`ReglerKarte`, tout le bureau lit/s'entraîne, la Leitung règle) + page de menu (`seite`). Onglets `ReglerSeite.jsx:177` :

| Onglet | Clé | Composants | Ce qui s'y voit / simule | Écrit | Statut |
|---|---|---|---|---|---|
| **Ziele** | zwilling:regler_1213 (+ regler_premium) | `Ziele`, `reglerPremium/ZielePremium.jsx`, `ZielDetailPremium.jsx`, `etape7/KettenZiele.jsx`, `reglerPremium/KettenZielBand.jsx` | objectif général (part des heures beauftragées sans perte), chaîne Ist/Soll/écart h/goulot ; chaque objectif d'Ablauf « Schritte fristgerecht » : Ist 4 semaines, Soll + origine (Leitung / Verlauf / Ausgangswert / abgeleitet / Vertrag), **Erreichbar = médiane des 4 meilleures semaines sur 12**, 12 semaines, chaque Frist d'étape avec **rejeu des variantes −1/+1/+2** ; « Was hilft? » ; « 23 Abläufe ohne Schritte » replié | sollSetzen, speichern, annehmen | P |
| **Glieder** | zwilling:leitstand_voll_1213 | `reglerPremium/GliederPremium.jsx`, `leitstand/ReglerVoll.jsx` (`GLIED_PARAMETER:42-55`), `q6/WirktAuf.jsx`, `q6/HebelRejeu.jsx`, `leitstand/WeitereStellschrauben.jsx` | maillon qui freine le plus ; chaque maillon Ist vs Soll, Erreichbar, Stellschrauben (Dringlichkeit vor Schichtbeginn 72 h ; Plan vor Wochenbeginn bestätigt 2 T ; Abwesenheit am selben Tag 1 T ; LN nach der Woche 3 WT ; Rücklauf 2 WT ; Vorschüsse 2 WT) et « wirkt auf » (corrélation Pearson ≥ 0,5 sur ≥ 4 semaines communes, sinon « angenommen ») | → « Frist einstellen » | P / Part (effets croisés = lien statistique, pas causal) |
| **Fristen** | zwilling:fristen_wirken_1213 | `FristenPremium.jsx`, `FristenTab` | 5 sortes (Ziel/objektiv, Schritt, Erinnerung/relance, Vorwarnung, Veraltet nach) × 3 portées (Firma < Projekt < Profil : la plus précise gagne) × 3 unités ; `FristDurchspielen` (effet avant Speichern) | fristSetzen | P |
| **Szenarien** | zwilling:regler_1213 | `SzenarienPremium.jsx` | Ersatz-Simulation sur tout le catalogue : profils absents + Vertretung → lignes sans destinataire, charge par profil avant/après ; modes **Übung** (training, jamais appliqué) / **Entwurf** ; A et B rejoués | speichern, annehmen/übernehmen (Rückfrage puis décision), verwerfen | P |
| **Vergleich** | zwilling:leitstand_voll_1213 | `VergleichPremium.jsx`, `leitstand/simulator.js:28-36` | 6 sortes (Personal fällt aus, Baustelle fällt aus, Büro fehlt, Funktion im Ablauf fehlt, Fahrgemeinschaft, Machbarkeit der Woche) ; A | B côte à côte, verdict, Heute/A/B | rien | P |
| **Selbstständigkeit** | regler_1213 + autopilot_1214 + stufe5 | `SelbstWahl.jsx`, `reglerPremium/AutonomiePremium.jsx` (expert, « Für Fachleute: jede Zeile einzeln ») | barre de répartition sur 5 niveaux ; échelle à 5 marches par ligne (atteint/actuel/suivante/verrouillé), ce qui manque pour monter | autonomieSetzen, selbst setzen | P |
| **Übersicht** | regler_1213 (+ eine_seite, concept_reste, eine_seite_rueckbau) | `UebersichtPremium`, `conceptReste/ReglerMatrixZiele.jsx`, `eineSeite/EineSeite.jsx` (« Profil einstellen » : Träger, Vertretung, Soll, Stufen), `eineSeite/SollZiele.jsx` (Soll je Regelkreis : cas admis, Startwert 0 ; 8 conditions en heures/sem.), `eineSeiteRueckbau/Erweitert.jsx` (5 cartes de réglage du Netz) | matrice profil · comptes/Titulare · absent · Vertretung · Fristen propres · lignes · niveaux ; filtres « Heute abwesend », « Ohne Vertretung » | vertretung, träger, profilziel_soll | P |
| **Verlauf / Dossier** | regler_1213 / concept_reste | `VerlaufPremium`, `DossierWahl` | chronologie des réglages (Frist, Soll, Autonomie, Szenario, Stufe 5), « avant → après, qui, quand, pourquoi » | — | P |
| **Einstellen** | zwilling:q6_konzept_1213 | `q6/Einstellen.jsx`, `q6/einstellen.js` | une carte par profil, **≤ 3 réglages** : ① Ziel (Soll du maillon qui perd le plus), ② Vertretung, ③ Selbstständigkeit | sollSetzen (Leitstand), vertretungSetzen | P |
| **Schwellen** | n3:q2_reste_1213 | `q2rest/SchwellenVorschlaege.jsx`, `schwellenVorschlag.js` | propositions : Frist d'étape = plus petite valeur entière tenant ≥80 % des étapes des 4 semaines (dans le champ rejoué seulement) ; Soll % = médiane des 4 meilleures semaines (≥3 étapes) ; « zu wenig Daten » ; seuil LV non proposé | après « Ja » de la Leitung | P |

Tables Regler (`mig/20261213090000`) : `zwilling_frist`, `zwilling_regler_soll`, `zwilling_autonomie`, `zwilling_autonomie_messung`, `zwilling_szenario` (art frist/vertretung, modus entwurf/training), `zwilling_regler_verlauf` ; + `zwilling_soll` (Soll de la chaîne : `gesamt | glied:1-7 | bedingung:x`, `mig/20261213060000`), `zwilling_profilziel_soll` (`mig/20261213736100`), `zwilling_autonomie_beleg`, `zwilling_kette_woche`, `zwilling_prognose_woche`, `zwilling_stufe` (+ `_anpassung`), `zwilling_selbststaendigkeit`. Refus en clair (`etape7/stand.js:13-21`).
Soll de la chaîne : **6 sources dans l'ordre** Leitung → Vertrag → Fristen → Soll général → Historie → Startwert (`stundenKette.js:133-150`).

### A7. Écrans d'accueil du profil

- **Mein digitaler Zwilling** (`src/modules/tagesbericht/components/MeinZwilling.jsx`, 266 l., vue `mein_zwilling`, clé `zwilling:mein_zwilling_1205`) : « Was heute über deine Funktionen bei dir liegt. » ; 4 blocs **Meine Schritte** (« Erledigt melden », « … und an ‹Funktion› weitergeben »), **Meine Aufträge** (« Übernehmen »), **Meine Signale**, **Meine Vertretung** ; variantes Fokus / Premium / D1 ; « Schritte aus dem Katalog » (`zwilling_meine_ablaeufe`) ; cartes **VerteilungKarte** (chefin, master) et **ReglerKarte** (tout le bureau). Sous q2 : lit la file servie par profil (`zwilling_mein_zwilling_profil_lesen`, `mig/20261213731000`). États : leer (« Dir ist heute keine Funktion zugeordnet… »), nicht gelesen (« Erneut laden »). P.
- **Mein Regelkreis** (`etape4/ProfilRegelkreis.jsx`, en tête de la Lage) : « Meine Ziele », état par objectif, glied/bedingung, heures bloquées (geschätzt), 3 actions « Jetzt zuerst », « Alles erledigt — dein Glied hält. » / « Keine Aktion offen. Einige Ziele sind noch nicht gemessen. ». P (clé `zwilling:profil_regelkreis_1213`).
- **ZwillingAccueil** (`raccord7/ZwillingAccueil.jsx`, raccord 7) : « Dein Gewicht in der Gesamtschleife » (`stimme.js:52 profilGewicht` : heures de SA file / file entière, « Dein Anteil »), la boucle, puis « Was bei dir liegt » (le même Mein Zwilling). P (clé `zwilling:raccord_7_1213`).
- **MaZwilling** (Mitarbeiter-App) : bande sur « Heute » (prochaine Schicht, une seule prochaine action, « Bei dir » / chez le bureau), tiroir « Meine Schicht », « Meine Aufgaben », « Was mich betrifft » ; lecture seule. P.
- **StimmeGesamt** (Josan-Knopf sur les écrans sans bande) `stimme.js:68`. P.

### A8. Les 7 organes et leurs briques (~90 ; ch. 7 + SMART-INVENTAR)

| Organe | Briques (nom réel) | n | Statut |
|---|---|---|---|
| **Sinne** (mesurent l'Ist) | Kompass/Entscheidungs-File (46 règles rattachées), Vorschau (1–365 j), Radar + Audit-Probe, Sentinelle, Messung du Netz, Lohn-Prüfassistent (~18 causes), LN-Prüfscore, LN Postfach-Radar, Plausibilität Kraftstoff, Nachbestell-Radar Material, LV-Wächter (25 %), Pflichten-Deckung (7 résultats), Messung Zwilling (`messung/`, 15 sources serveur) | 13 | P |
| **Prognose** | Bedarfsprognose, Vorschau, Wochenprognose Kraftstoff, Machbarkeit prüfen, Abwesenheits-Prognose 4 KW (`q2/abwesenheitPrognose.js`), Band-Prognose, Beobachter (`q6/beobachter.js`), Totzeit, Vorhersage der Woche (diagnose) | 9 | P/Part |
| **Vorschläge** | Planungsassistent (Zu tun / Vorschlag / Strategie, 7 stratégies), Vorschläge Fahrgemeinschaft, Unterkunft oder Tankgeld, Kosten-Zuordnung Statistik, Notenvorschlag (Notation), LN-Abruf-Vorschlag, Besetzungsvorschlag Projektierung, Material-Vorschläge, Vorschläge des Netzes, Ersatz nach Wirkung, Vertretung-Vorschlag, Schwellen-Vorschläge | 12 | P |
| **Simulation** | Was wäre wenn (plan), Vergleich 2 stratégies, Ersatz-Simulation, Szenarien Fahrgemeinschaft (A–D), Einstellung testen (rejeu 4 sem.), Was wäre, wenn? du Netz, Übungswelt Tutorial, simulateur commun (`leitstand/simulator.js`), Josan « Was wäre wenn <Profil> ausfällt / <Baustelle> stoppt », WirkungVorab (avant Speichern), Vorwoche-Übung | 11 | P |
| **Hände** | 18 Aufträge Josan, Ketten (Ersatz 6 étapes, Neuer Auftrag, Baustellenende, Aufnahme, Audit-Probe, Erneuerung ×4), Daueraufträge (pg_cron 15 min), envoi planifié LN (lundi 08:00), Netz Stufen 0–3, Relais/Staffelstab, Plan schreiben (ArbZG-Tor), Band-Handeln (« Unterschrift anfordern »), autopilot des fenêtres | 9 | P |
| **Gedächtnis** | Erfahrung (Lehren), Gedächtnis (Josan), Dossier (offen/aufgeschoben/erledigt), Bilanz « Was hat Josan diese Woche verhindert? » (+ Gerettete Stunden mesurées), Lernen « War das hilfreich? », Planungsstil, « Das Netz lernt », Wörterbuch, Entscheidungscenter Statistik, Verlauf | 10 | P |
| **Stimme & Gesicht** | Josan-Knopf + Tiroir, Frage an Josan (6 langues, voix), Lage, Band « Josan denkt mit » (7 dimensions), Morgen/Abend, Mein digitaler Zwilling, Zwilling MA (Mein Stand), Verbunden (8 objets), « Warum? » (Herkunft / warum vivant), Katalog « Was kann ich dich fragen? », Notifications/Glocke, Tagesvers | 12 | P |

7 dimensions SMART (`src/lib/smart/dimensionen.js`) : Zwilling, Vorschau, Assistent, Erfahrung, Kompass, Kette, Radar.
Briques encore isolées (ch. 7) : Lohn-Prüfassistent (seulement via `lohn_ist_abweichung`), Fahrgemeinschaft, Plausibilität Kraftstoff, Entscheidungscenter, Notation, Projektierung, LN-Prüfscore, Tutorial, Diagnose → **Part**.
IA : reformule seulement (pseudonymisé, « Verstanden als: … ») — ne répond ni n'écrit.

### A9. Les 7 Anschlüsse (raccordements)

| # | Raccordement | Code | Clé | Statut |
|---|---|---|---|---|
| 1 | Ein Zustand (Kompass + Netz = une file serveur `zwilling_fakten`, objets person/schicht/baustelle/lv_position/fahrzeug/unterkunft/ln/dokument, `zwilling_fakt_klingel` sonne une fois) | `mig/20261213050000`, `conceptReste/EinZustand.jsx` | zwilling:ein_zustand_1213 | P |
| 2 | Alle Sinne schreiben ein (fait porte `stunden`, `geschaetzt`) | `mig/20261213120000` ②, `mig/20261214200000` (uploads verbunden) | zwilling:alle_sinne_1213 | Part (Lohn-Prüf., LN-Prüfscore pas tous reliés) |
| 3 | Ein Klassement (Planungsassistent par effet : logement, trajet, matériel, LV ; trous en heures) | `r36/klassement.js`, `WirkungsRang.jsx`, `VorschlagWirkung.jsx` | zwilling:raccord_36_1213 | P |
| 4 | Ein Simulator | `leitstand/simulator.js`, `zwilling_szenario_rechnen`, Josan `wissen/szenario.js` | zwilling:leitstand_voll_1213, q6, josan:voll_handeln_1213 | P (scénario mixte plan+logement+trajet+Fristen : Part) |
| 5 | Eine Hand (une échelle d'autonomie) | `src/lib/ketten/eineHand.js`, `zwilling_eine_hand_*`, `verhalten/bandHandeln.js`, autopilot | zwilling:alle_sinne_1213, band_handeln, autopilot_1214 | P |
| 6 | Ein Gedächtnis (Erfahrung lue par Machbarkeit/Ketten ; Bilanz en heures ; Radar dans la Lage) | `r36/gedaechtnis.js`, `LehrenNebenan.jsx`, `BilanzStunden.jsx`, `BilanzGemessen.jsx`, `RadarKurzKarte.jsx` | zwilling:raccord_36_1213, bilanz_gemessen_1213 | P (Planungsassistent ← Erfahrung : Part) |
| 7 | Eine Stimme (Lage + Mein Zwilling = un accueil ; Josan-Knopf porte la bande ; Josan répond avec la chaîne) | `raccord7/*`, `etape5/ZwillingStimme.jsx` | zwilling:raccord_7_1213 | P |

### A10. Verhalten (comportements par module) et MODUL_KARTE

- `verhalten/register.js` : **67 comportements** (`VERHALTEN`), **64 codés**, 3 non (dokumentation_leitfaeden « die App führt keine Leitfäden », + 2 conditionnels : plan_wirkung_vor_speichern sous `concept:impakt_vor_speichern_1214`, speicher_rueckgaengig sous clé reste) ; **63 vues** mappées (`VERHALTEN_JE_VIEW`). (La consigne parlait de 25 : le registre en compte 67 ; ~25 fichiers d'implémentation dans `verhalten/`.) Règle : une phrase de bande n'est « fait » que si TOUS ses comportements sont codés + montés + clé allumée, sinon « geplant » (`satzStand`). Clé `zwilling:modul_verhalten_1213`.
- `etape5/modulKarte.js` : **72 écrans** en 9 Bereiche — Planung 9 · Abläufe & Koordination 4 · LN & Projekte 3 · Geld 14 · Ressourcen 15 · Verwaltung & Konformität 14 · Kommunikation & Smart 1 · Leitung 3 · Zwilling 9 (ohneBand). 10 écrans ouvrent un simulateur (« Was wäre wenn? — im Planungsassistenten » / « — im Netz »). 4 écrans paie `schutz:"lohn"` (« Nur der Fortschritt… Keine Rechnung, kein Lohnbetrag. »). Chaque fiche : bereich, modul, satz, simulator, faden (schicht/baustelle).
- Bande Zwilling (`etape5/ZwillingModulBand.jsx`) + 6 gestes (bande, aperçu d'impact `ImpaktVorschau`, tri par effet `conceptReste/effekt.js`, « Warum? » `warum.js`, « Was wäre wenn? », fil de l'objet `faden.js`). P.

### A11. Schalter

`messung/schalterManifest.json` : **1019 clés** lues par le code ; **958 avec fiche**, **61 sans fiche**, **2 sans Rückweg** — mesure de l'objectif master:schalter_fiche. Clés du périmètre (toutes AUS par défaut, « an » allume) : zwilling:katalog_verteilung_1213, katalog_ueberall_1213, fix:nur_hauptprofil_1213, zwilling:ein_zustand_1213, stundenkette_1213, profil_regelkreis_1213, regler_1213, regler_premium_1213, leitstand_voll_1213, fristen_wirken_1213, q6_konzept_1213, n3:q2_reste_1213, regler_eine_seite_1213, eine_seite_rueckbau_1213, concept_reste_1213, alle_sinne_1213, band_handeln_1213, stufe5_1213, autopilot_1214, raccord_36_1213, raccord_7_1213, bilanz_gemessen_1213, modul_band_1213, modul_verhalten_1213, messung_alles_1213, mein_zwilling_1205, q2_konzept_1213, fix:stundenkette_wahrheit_1213. Refus serveur 55000 « Der Regler ist gerade ausgeschaltet. ».

### A12. Événements (propagation, ch. 13) — routage `zwilling_ereignis_profile` (`mig/20261213170000:84-110`)

krankmeldung → EL, Lohn, Fahrgemeinschaft, Unterkunft (protégé) · planaenderung → Unterkunft, Material, Fahrgemeinschaft, Fuhrpark, PM · neuer_auftrag → PM, EL, Material, Unterkunft · baustellenende → Material, Unterkunft, LNB, PM · aufnahme → Verwaltung, Material, QM, Lohn · nachweis_ablauf → Verwaltung, Fuhrpark, EL · ln_abgelehnt → LNB, QM, PM, **Sakra** · arbeitsunfall → **GF (alarme directe)**, Fuhrpark, Verwaltung, EL, QM (protégé) · ausfall → GF, EL · **Störung** (« Störung melden », `conceptReste/ReglerReste.jsx`) : sperrpause → EL, PM, Fahrgemeinschaft, Unterkunft, LNB ; panne → Fuhrpark, EL, Fahrgemeinschaft. Sous katalog_ueberall : les profils de la ligne d'ancre (sauf protégés). P.

---

## B. LES INTERACTIONS « X —(verbe, ce qui circule, déclencheur)→ Y · réf »

### B1. Catalogue → profils (distribution)
1. Katalogzeile —(donne `profile[]`, à chaque calcul)→ Profil(s) · `zwilling_verteilung` `mig/20261213030000:~225`
2. Zeile `cockpit` —(se déplie en 15 profils)→ tous les profils du bureau · `zwilling_zeile_profile:157`
3. Zeile `mitarbeiter`/`sakra` —(va à la personne concernée par le fait, sans compte listé)→ MA / Sakra · même fonction (`betroffene_person`)
4. Kompass-Regel —(rattachée par `zwilling_anker` art regel)→ Katalogzeile —(profils)→ file du profil · `anker.js`, `zwilling_katalog_stand`, `stand.js`
5. Netz-Signal —(porte le code de sa règle → même ligne)→ Katalogzeile · `mig/20261213030000:~100`
6. Ablauf-Modell / Ketten-Schritt —(ancre modell / kette#n)→ Katalogzeile → profil de l'étape · `zwilling_meine_ablaeufe`, `zwilling_hp_schritt_profil`
7. Glocke (cloche `dispo:<profil>`) —(au moment d'envoyer, si type ancré)→ profils de la ligne aujourd'hui · `ueberall.js`, `zwilling_glocke_ziele`
8. Événement (ch. 13) —(prévient d'un coup)→ profils listés (A12) · `zwilling_ereignis_melden`
9. Fait protégé (paie, absence) —(seulement)→ ses titulaires · `zwilling_fakten_lesen`
10. Leitung (chefin/master) —(change `profile[]` + motif, geste « Ändern/Speichern »)→ Katalogzeile —(trace)→ `zwilling_katalog_verlauf` · `zwilling_katalog_setzen`
11. Ligne « eig » —(verrouillée)→ seule GF peut changer · `VerteilungRegler.jsx:30`
12. Catalogue —(s'ajoute, ne retire rien)→ anciens moteurs (Kompass, bande, Meine Schritte, Abläufe) · `stand.js` (retrait = étape 8, **C**)
13. Changement de ligne —(`verteilungNeuLesen`, tout de suite ; sinon relecture 5 min)→ toutes les files · `laden.js`

### B2. Absence → Vertretung / Träger
14. tagesbericht_fenster (von–bis) —(compte absent ce jour)→ `zwilling_konto_abwesend` —(tous les comptes)→ profil « abwesend » · `:140-155`
15. Profil abwesend + Vertretung réglée —(ses lignes passent, pour la journée)→ Vertretungs-Profil (`vertretung:{profil,konten}`) · `zwilling_verteilung`
16. Profil abwesend sans Vertretung —(ligne reste, marquée `ohne_vertretung`)→ Übersicht (« Ohne Vertretung »), Ablauf-Kontrolle (« porteur absent sans Vertretung ») · `mig/20261213120000` ④
17. Personne —(couvre ce jour)→ « vertreten » dans sa file + Mein Zwilling « Meine Vertretung » · `zwilling_vertreten_von`
18. vertretungVorschlag —(propose le voisin de métier, marqué « Vorschlag »)→ Leitung —(un geste)→ `zwilling_vertretung_setzen` · `vertretungVorschlag.js`
19. Propriétaire —(choisit les comptes Träger)→ profil —(priorité a>b>c>d)→ distribution · `zwilling_profil_traeger_setzen`
20. Compte multi-profils —(seul le `drole` compte, sous fix)→ étapes de SON profil seulement · `mig/20261213121300`
21. Profil absent —(retour du titulaire)→ lignes reviennent (« pour la période, puis reviennent ») · règle 11
22. Szenario « vertretung » —(profils absents + remplaçants simulés)→ lignes sans destinataire / charge par profil avant-après · `zwilling_szenario_rechnen:538`

### B3. Objectif → règle → fait → Ist → profil (la boucle du profil)
23. Objectif (ch. 11) —(liste de règles `regeln`)→ règles Kompass · `profilRegelkreis.js:33-91`
24. Sources (Wochenplan, state:ln, Anträge, Material…) —(le navigateur mesure)→ Kompass-Fakt `<regel>:<key>` (titulaire, Frist, condition de fermeture) · `src/lib/entscheidungen.js`
25. Kompass-Fakt —(publié, id déterministe)→ `zwilling_fakten` (file unique) —(servi par catalogue + Vertretung)→ file du profil · raccord 1
26. File du profil —(compte faits par règle)→ Objectif stand `erreicht/abweichung` · `profilRegelkreis()`
27. Règle que la file du profil ne reçoit pas —(mesurée sur la file entière `gesamt`)→ Objectif (« Gemessen auf der gesamten Liste ») · `:139-148`
28. Source muette / non lue —→ « nicht gemessen » ; sans règle —→ « noch nicht messbar » (jamais « erreicht »)
29. Fait —(porte `stunden` ou 8 h geschätzt / Schicht du plan `effekt.js`)→ heures bloquées de l'objectif et du profil (un fait compté une fois)
30. Seuil (2 WT, 48 h…) —(un cas plus jeune est « im Takt »)→ ne compte pas comme écart · `leitstand/ziele.js:34`
31. Frist « objektiv » réglée —(remplace le seuil, portée profil > projekt > firma)→ objectif · `fristFuer`
32. Messung serveur (15 `zwilling_messung_q_*`) —(cas agrégés, profil principal)→ objectifs hors file (au_3t, vorschuss, schaden, unfall, miete, leer…) · `messung/ziele.js`
33. Geste minimal (« Belegung angepasst », « Wirtschaftlichkeit geprüft », « In der Notation entscheiden ») —(ferme une mesure)→ objectif · `messung/ziele.js GESTEN`
34. Profil —(3 actions max, triées par heures débloquées)→ « Jetzt zuerst » de Mein Regelkreis · `profilRegelkreis.js:153`
35. Action —(nomme sa ligne du catalogue, `OPTION_ZEILE`)→ geste réel du module · `q1Konzept/aktoren.js`
36. Objectif —(levier `HEBEL` → ligne catalogue)→ écran du module · `leitstand/ziele.js:76`
37. Tous objectifs erreicht —→ « Alles erledigt — dein Glied hält. » dans Lage (sinon jamais) · `regelkreisRuhig`
38. File du profil / file entière —(heures)→ « Dein Gewicht in der Gesamtschleife » · `stimme.js:52`
39. Glied du profil —(perte du maillon)→ chaîne de l'heure / goulot (Leitstand) · `stundenKette.js`
40. Bedingung du profil —(faits reliés à une Schicht → heures futures bloquées, sinon Fälle)→ chaîne · `stundenKette.js:315`

### B4. Regler : Soll, Fristen, simulations
41. Leitung —(confirme/remplace Soll, geste)→ `zwilling_soll` (rang 1 des 6 sources) —→ Soll du maillon · `KettenZiele.jsx`
42. 6 sources (Leitung, Vertrag, Fristen, Soll général, Historie, Startwert) —(premier non vide, origine dite)→ Soll · `stundenKette.js:135`
43. Soll général (entreprise, mois) —(fixe la vitesse en dessous)→ Soll projet → Soll profil → Soll Schicht · ch. 12 (Part : descente auto du Soll = **C**)
44. Objectif d'Ablauf —(P.ziel)→ serveur : Ist 4 sem., Erreichbar (médiane 4 meilleures/12), 12 semaines · `zwilling_regler_ziel`
45. Frist d'étape —(variantes −1/+1/+2, `zwilling_ablauf_rejeu` 28 j)→ « 3 von 20 zu spät · 85 % fristgerecht » · `rejeuText`
46. Leitung coche Fristen —(scénario « frist », jusqu'à 20)→ rejeu heute vs simuliert par modèle · `zwilling_szenario_rechnen:521`
47. Scénario —(speichern → Entwurf / Training)→ `zwilling_szenario` —(annehmen : EXACTEMENT ce qui a été simulé ; PT409 si la base a changé)→ Fristen / Vertretung réelles + Verlauf
48. Training/Übung —(jamais)→ application (« eine Übung ändert nichts ») · REFUS 0A000
49. Stellschraube d'un Glied —(« wirkt auf » mesuré, Pearson ≥0,5, ≥4 sem.)→ maillons aval · `q6/wirkung.js`
50. « Frist einstellen » (Glieder) —(ouvre)→ onglet Fristen pré-rempli · `ReglerSeite.jsx:204`
51. Frist réglée —(lue 10 min, `zwilling_fristen_wirksam`)→ moteur des Abläufe (échéance d'étape « schritt ») + file Kompass (fenêtre « vorwarnung abfahrt » h) + objectifs (« objektiv ») · `leitstand/fristenWirken.js`
52. Rejeu 4 sem. —(proposition Frist ≥80 % / Soll % atteignable)→ Schwellen-Vorschlag —(Ja Leitung)→ Frist/Soll · `q2rest/schwellenVorschlag.js`
53. Vergleich A|B (6 sortes) —(lecture seule)→ verdict, meilleur marqué · `simulator.js`
54. « Personal fällt aus » —(n personnes d'une fonction retirées du plan)→ Geplant/Bestätigt avant/après, Schichten sans personne, chantiers · `simulator.js`
55. « Baustelle fällt aus » / Josan « Baustelle stoppt » —→ heures/Schichten retirées, personnes libérées, LV, Unterkunft, Fahrzeuge · `wissen/szenario.js`
56. Einstellen —(≤3 réglages : Ziel, Vertretung, Selbstständigkeit)→ mêmes portes Leitstand/Verteilung · `q6/Einstellen.jsx`
57. Profil einstellen (EineSeite) —(Träger, Vertretung, Soll, Stufen sur une page)→ serveur · `eineSeite/EineSeite.jsx`
58. SollZiele —(cas admis par objectif, heures admises par condition)→ `zwilling_profilziel_soll` · `eineSeite/SollZiele.jsx`
59. Tout réglage —(art, avant, après, qui, grund)→ `zwilling_regler_verlauf` + `lib/verlauf.js` → onglet Verlauf/Dossier
60. Erweitert —(5 cartes Netz telles quelles)→ réglages Netz (Signal-Regler, Kanal, Eskalation Erinnerung→Vertretung→Leitung→GF, Funktion, Schritt-Steuerung) · `eineSeiteRueckbau/Erweitert.jsx`

### B5. Autonomie → qui agit
61. Ligne catalogue stufe 1 —→ le Zwilling **meldet** (carte/alerte au profil)
62. stufe 2 —→ **propose des options chiffrées** (carte volante avec options vers le profil)
63. stufe 3 —(une étape couverte par le « Ja » commun)→ exécution après accord (Josan Auftrag « Ja », Kette, Band-Handeln) · `HAND_NOETIG_SAMMEL`
64. stufe 4 —(sans Ja, avec opposition)→ exécution seule (Dauerauftrag, Netz Auto) · `HAND_NOETIG_ALLEIN`
65. stufe 5 (3 lignes) —(au moment de la mesure, ≤1×/jour)→ réécrit sa Frist (médiane bornée) —→ Verlauf `von_profil zwilling` —(Rückgängig Leitung, blocage 7 j)
66. Exécution —(ausgefuehrt/korrigiert/fehler)→ `zwilling_autonomie_messung` —(28 j)→ niveau permis (3 : ≥10 ≤10 % ; 4 : ≥30 ≤5 % 0 erreur)
67. Netz Stufe 0–3 —(traduite 1/2/4/4)→ niveau de la ligne (source netz) · `zwilling_autonomie_einheitlich`
68. Netz « Auto » sur ligne < 4 —(retombe)→ « wartet auf Ja » · `zwilling_eine_hand_netz`
69. GF —(un choix 1–5 global/Bereich + « Ja, so einstellen »)→ `zwilling_selbststaendigkeit` —→ niveau de toutes les lignes action non-paie, non-eig · autopilot
70. Plafond —(lohn 1, ancres paie 2, geld 3/levé)→ coupe tout niveau · `zwilling_autonomie_grenze`
71. Fenêtre de domaine —(`autopilot_stufe(d)` ≥4 agit, 3 prépare, ≤2 propose)→ action du module
72. Band-Handeln —(meilleure action de la bande, ligne ≥3, rückweg sûr)→ geste du module (ex. « Unterschrift anfordern » → Glocken aux destinataires) · `verhalten/bandHandeln.js`, `bandHandlungLn.js`
73. Refus de droit —(Relais/Staffelstab)→ profil compétent (dans sa Lage)

### B6. Écrans de profil
74. Lage —(en tête)→ Mein Regelkreis → ZwillingAccueil (Gewicht + Mein Zwilling)
75. Mein Zwilling « Erledigt melden » —(geste serveur, « … und an ‹Funktion› weitergeben »)→ étape suivante de l'Ablauf / Funktion suivante
76. Mein Zwilling « Übernehmen » —→ Auftrag der Leitung pris (fait `auftrag_offen` fermé)
77. Mein Zwilling (GF/Admin) —(carte)→ Verteilung nach Katalog ; (tous) —(carte)→ Regler
78. MA —(Krankmeldung, Tankbeleg, Unfall…)→ bureau concerné (règle 10) ; bureau —(sa Schicht, ses tâches, « Was mich betrifft »)→ MaZwilling
79. Josan-Knopf sans bande —(file triée par effet + meilleure action)→ profil · `stimmeGesamt`

### B7. Organes ↔ boucle (raccords)
80. Sinne (LN-Prüfscore, Lohn-Prüf., Postfach-Radar…) —(constat → fait avec titulaire, Frist, heures)→ file unique (raccord 2 ; Part)
81. Planungsassistent —(rang par effet logement/trajet/matériel/LV ; trous en heures)→ Einsatzleitung (raccord 3)
82. Simulateurs —(même copie, même forme heute/simuliert)→ Regler Vergleich/Szenarien, Josan (raccord 4)
83. Aufträge/Ketten/Daueraufträge/Netz —(même échelle)→ actions du catalogue (raccord 5)
84. Erfahrung —(leçons « Aus der Erfahrung »)→ Machbarkeit, Ketten (raccord 6 ; Planungsassistent Part)
85. Faits fermés « angenommen und erledigt » —(heures mesurées Ist confirmé)→ Bilanz « Gerettete Stunden »
86. Radar —(carte courte)→ Lage
87. Totzeit (médiane/P90 h) —→ Beobachter —(Ist futur : gemessen/belegt/unterwegs)→ maillons 4 et 5 (transparence)
88. Vorhersage der Woche —(après dimanche)→ comparée à l'Ist (Diagnose) — boucle lente mensuelle = **Part**
89. Ablauf-Kontrolle —(étape absente/sautée/en retard/porteur sans Vertretung)→ Teamleiter (ablauf_frist), Ketten comparées à leur modèle · `zwilling_ablauf_kontrolle`
90. Verhalten (67) —(monté sur écran, clé)→ bande « fait » / « geplant » (72 écrans)

### B8. Perturbations
91. Krankmeldung (05:40) —(éclair)→ Schicht à découvert → EL (carte unique : impact, 3 options) ; Lohn ; Fahrgemeinschaft ; Unterkunft (lit libéré) ; LNB · ch. 16
92. Störung melden (Sperrpause entfällt / Panne) —(deux temps)→ profils A12
93. Arbeitsunfall —(canal d'alarme direct, hors niveaux)→ GF
94. Nachweis/TÜV/Führerschein qui expire —→ Verwaltung/Fuhrpark (renouvellement, Kette Erneuerung) ; EL (plus planifiable dès la date)

---

## C. LIBELLÉS ET VALEURS RÉELS À MONTRER

- Titres : « Mein digitaler Zwilling » · « Was heute über deine Funktionen bei dir liegt. » · « Was bei dir liegt » · « Mein Regelkreis » · « Meine Ziele » · « Jetzt zuerst » · « Dein Gewicht in der Gesamtschleife » · « Dein Anteil » · « Regler & Simulation » · « Ein Ziel, alle Stellschrauben — vorher auf den letzten vier Wochen durchgespielt. » · « Verteilung nach Katalog » · « Wer welche Entscheidung, Aktion und Meldung der App bekommt — eine Tabelle für alle Module. » · « Wie selbstständig arbeitet dein Zwilling? » · « Ja, so einstellen » · « Lohn bleibt immer bei dir. » · « Für Fachleute: jede Zeile einzeln » · « Störung melden ».
- États : erreicht · Abweichung · nicht gemessen · noch nicht messbar · geschätzt · Vorschlag · Entscheidung der Inhaberin · Vom Administrator geändert · ohne Vertretung · ohne Hauptträger · Heute abwesend · Übung · Entwurf · angenommen · verworfen · « Wartet auf Ja » · « Vom gemeinsamen Ja gedeckt » · « Alles erledigt — dein Glied hält. »
- Chiffres : 15+2 profils · 1535 lignes (765/489/281) · 91 eig · 76 cockpit · 11 règles · 46 règles Kompass · 53 modèles d'Ablauf · 36 étapes de chaîne · 132 cloches · 7 événements · 7 maillons · 8 conditions · 47(+7) objectifs · 66 leviers · 6 sources du Soll · 5 sortes × 3 portées de Frist · 10 onglets Regler · 6 sortes de simulation · 4 semaines rejouées / 12 semaines de tendance · 5 niveaux (global 4, projekte 2, Lohn 1) · Stufe 3 ≥10 exéc. ≤10 % · Stufe 4 ≥30 ≤5 % · 3 lignes Stufe 5 · 8 h/Schicht geschätzt · 67 comportements (64 codés) · 72 écrans / 9 Bereiche · 1019 Schalter (958/61/2) · ~90 briques / 7 organes · 18 Aufträge · 7 raccordements.
- Charges par profil : GF 275 · EL 264 · Lohn 190 · MA 186 · TL 170 · Verwaltung 148 · Admin 141 · Material 132 · QM 114 · LNB 111 · Fuhrpark 101 · Kraftstoff 100 · Unterkunft 82 · PM 70 · Fahrgemeinschaft 56 · Statistiker 22 · Sakra 22.
- Lundi (ch. 16) : 05:40 Sipo krank (Ledermuseum) → 05:41 trois remplacements → 05:43 EL choisit A → 05:44 tout se met à jour → 05:52 confirmation, Leitstand vert.

---

## D. PROPOSITION DE DESSIN (ville-chemin de fer)

Grammaire imposée : lumière dorée = une heure ; train = un dossier ; lumière montant à la tour = signal ; éclair bleu = perturbation ; carte volante = décision envoyée à un profil ; main dorée = action que le Zwilling fait seul ; gare qui pulse = goulot ; transparence = estimé ; pointillé = concept non programmé.

1. **La grande ligne (axe horizontal)** : 7 gares Bestellt → Geplant → Bestätigt → Durchgeführt → Nachgewiesen → Freigegeben (pointillée/transparente : non mesurée) → Bilanz (demi-pointillée). Les heures = flux de lumière dorée qui s'amincit à chaque gare ; la gare au plus gros écart pulse (goulot).
2. **Les 15 Stellwerke (postes d'aiguillage)** posés le long de la ligne, chacun relié à sa gare ou à sa voie de condition : PM à Bestellt et Bilanz ; EL à Geplant/Bestätigt/Durchgeführt ; LNB à Nachgewiesen ; Lohn à Freigegeben ; Statistiker à Bilanz. **8 voies d'alimentation** (Person, Einweisung, Fahrzeug, Fahrt, Unterkunft, Material, Kraftstoff, System) qui rejoignent la ligne avant Geplant/Durchgeführt, chacune avec son poste (Verwaltung, QM, Fuhrpark, Fahrgemeinschaft, Unterkunft, Material, Kraftstoff, Admin) ; un fait bloquant = barrière fermée sur la voie, avec ses heures (transparentes si « geschätzt »). Teamleiter = régulateur de trafic (horloge des Abläufe) ; GF = **tour de contrôle** au centre. Chaque poste porte : ses objectifs en feux (vert erreicht / rouge Abweichung / gris nicht gemessen / pointillé nicht messbar), un compteur de lignes reçues, sa jauge « Gewicht », 3 jetons « Jetzt zuerst ». Badge Kraftstoff : câble unique vers « Lexoffice » hors ville.
3. **Le Rangierbahnhof « Katalog »** (gare de triage) : 1535 wagons en 9 faisceaux (domaines), trois couleurs de wagon (Entscheidung / Aktion / Meldung), 91 wagons marqués d'une couronne (« eig »). 11 leviers d'aiguillage = les 11 règles. Les wagons partent en **cartes volantes** vers les postes (plusieurs à la fois pour les lignes multi-profils ; le faisceau « Cockpit » éclate en 15). Les rails d'entrée du triage : 46 règles Kompass, 53 modèles, 36 étapes de chaînes, 132 cloches, 7 événements (ancres).
4. **Vertretung** : une voie de dérivation (by-pass) entre postes voisins (paires de `vertretungVorschlag`), allumée seulement quand un poste est éteint (tous comptes absents) ; un poste éteint sans by-pass = cartes qui s'empilent avec étiquette « ohne Vertretung ». Dérivations proposées non confirmées = pointillées « Vorschlag ». Les Träger = silhouettes dans chaque poste (choisis / principal / secondaire / vide).
5. **Autonomie** : sur chaque wagon/carte un petit cadran 1–5. 1–2 → carte volante vers le poste ; 3 → carte avec bouton « Ja » qui, cliqué, devient main dorée ; 4 → **main dorée** qui agit directement sur la voie (avec petit drapeau « Einspruch ») ; 5 → main dorée qui tourne une molette de Frist (3 seulement). Cadenas sur les wagons Lohn (1) et paie/absence (2). Échelle Netz 0–3 = ancienne signalisation convertie (1/2/4/4). Le poste GF porte le grand curseur « Selbstständigkeit » (global 4, Projekte 2, Lohn 1).
6. **La tour Regler** au-dessus de la tour de contrôle : 10 fenêtres = onglets. Ziele (cadrans Ist/Soll/Erreichbar), Glieder (câbles « wirkt auf » vers les gares aval, épaisseur = corrélation, transparents si « angenommen »), Fristen (molettes 5×3), Szenarien et Vergleich (**maquette de réseau en miniature à côté** : la même ville en transparence, trains fantômes rejoués sur 4 semaines, A|B), Selbstständigkeit, Übersicht (matrice), Verlauf/Dossier (registre), Einstellen (3 boutons par poste), Schwellen (propositions qui attendent le Ja). Une modification de Soll = rayon de la tour vers une gare, avec la projection « 4 semaines » en transparence.
7. **Signaux** : chaque fait mesuré = lumière qui monte d'une gare/voie vers la tour (file unique `zwilling_fakten`) ; un fait ne sonne qu'une fois (cloche).
8. **Perturbations** : éclairs bleus — Krankmeldung, Planänderung, Neuer Auftrag, Baustellenende, Aufnahme, Nachweis-Ablauf, LN abgelehnt, Sperrpause, Panne ; chacun fourche en cartes volantes vers les postes de A12 ; Arbeitsunfall = éclair rouge direct à la tour GF (canal d'alarme). Animation « lundi 05:40 » le long d'un train (dossier Ledermuseum).
9. **Les 7 quartiers-organes** autour de la ligne : Observatoire (Sinne, 13 antennes), Tour météo (Prognose), Marché (Vorschläge), Atelier modèle réduit (Simulation), Dépôt des locomotives/mains (Hände), Bibliothèque-archive (Gedächtnis), Radio Josan (Stimme & Gesicht). Les briques isolées = maisons non raccordées (pointillé de câble). **7 ponts/câbles = raccordements** : 1, 3, 4(partiel), 5, 6, 7 en trait plein ; 2 en trait plein partiel + pointillé pour Lohn-Prüf./LN-Prüfscore ; retrait des anciens moteurs (étape 8) en pointillé.
10. **La ville des modules** : 72 maisons en 9 quartiers (Bereiche) ; fenêtre éclairée = comportement codé (64), fenêtre pointillée = « geplant » (Leitfäden) ; 4 maisons Lohn avec volets fermés (« nur der Fortschritt »).
11. **Terrain** : halte Mitarbeiter (186) et halte Sakra (22) en bout de ligne ; MA voit sa propre petite bande (lecture seule).
12. **Tableau des 1019 Schalter** dans la cave de la tour : 958 avec fiche (vert), 61 sans fiche (orange), 2 sans retour (rouge) — mesure de l'objectif Admin « schalter_fiche ».
