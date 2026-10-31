# K1-Entscheide vom 31.10.2026 (Inhaber-Regel „SELBST ENTSCHEIDEN“, ~04:10Z)

Verfasser: K1-ENTSCHEIDER (Konto 1). Auftrag des Koordinators K1: alle gesammelten Inhaber-Fragen selbst entscheiden.

Quellen: AGENTEN-BERICHT K3 #43 6538088516 („Gesammelt für den Inhaber“), die K1-Liste (`queue-k1.md` Punkte 12, 17, 21, 27, 41, 44), `QCM-2026-10-30.md` auf diesem Zweig und die Ursprungs-Posts auf #43/#36, die bei jedem Punkt stehen.

**Reihenfolge der Entscheidung:**
1. QCM bzw. Wortlaut des Inhabers.
2. Die Variante, die nichts entfernt, nichts löscht und einstellbar ist.
3. Die Empfehlung des Fragestellers.

**Harte Grenzen:** ein bestehendes Recht entziehen oder ändern, echte Daten löschen oder importieren, eine neue Auszahlung von Geld, ein Prod-Eingriff. Dort gilt: die sichere Variante hinter einem Schalter mit Standard AUS. Den Schalter legt der Inhaber um, oder die Deploy-Sitzung mit seiner Bestätigung, wenn der QCM es schon entschieden hat (Regel im Kopf von `QCM-2026-10-30.md`).

Test-, Drehbuch- und Fixture-Fragen entscheidet der Agent immer selbst.

**Wer hier einen Punkt baut,** nennt im RENDU die Kennung (z. B. `K1E-13`) und diese Datei.

---

## Übersicht

| Nr | Punkt | Entscheidung (kurz) | Bau | Schalter |
|---|---|---|---|---|
| K1E-01 | K09.8b Funktionsliste | Liste bleibt leer, Verwaltung pflegt sie selbst | nein | nein |
| K1E-02 | D15 Testkonten / D1 Probe-Akten | D1: Sollzahl 6. D15: Kandidat nur, wenn alle drei Merkmale zutreffen. Lauf nur in der Deploy-Sitzung | klein | ja (`--apply`) |
| K1E-03 | C15 „lot de 9 points“ | Die Neun sind K4-E15 bis K4-E23. anon ist zu. Jede weitere Tür hinter einem eigenen Schalter | ja | ja, je Tür |
| K1E-04 | C12 einschalten | ja (QCM), erst nach der Bereinigung | nein | vorhanden |
| K1E-05 | C14 einschalten | ja (QCM, ⚠ retrait gewollt), Staging zuerst | nein | vorhanden |
| K1E-06 | Wortlaut 161: 7 statt 8 | 7 bleibt, kein Revert | klein (Bank) | nein |
| K1E-07 | F4 `ma_schlank` | ja (QCM), nach dem Spinner-Fix und einem Versuch auf Staging | nein | vorhanden |
| K1E-08 | LN-Korrektur: Auswahl oder Freitext | beides: Auswahl mit „Sonstiges + Notiz“ als Einstellung, Standard Freitext | ja | Einstellung |
| K1E-09 | K4-E05 Schicht-Glocken | = QCM E2 a, in LOS-N1 gebaut | nein (Vermerk) | nein |
| K1E-10 | E1 ① MA→MA-Glocken | Variante §4 bestätigt | nein | nein |
| K1E-11 | B6 an fünf weiteren Tagen | Drehbuch nachziehen, Hauptbuch auf 0 | ja | nein |
| K1E-12 | F1 REP-Frist am 29.02.2028 | auf den 28.02. des Zieljahres klemmen | ja | nein |
| K1E-13 | FEHLER 70 Sammel-Rücknahme | bauen hinter Schalter, Standard AUS | ja | ja |
| K1E-14 | B1.7 gegen R1 | **vom Inhaber beantwortet: „A“** (31.10. 03:45Z) | Kommentar-Delta | nein |
| K1E-15 | FEHLER 21 Querformat (92 px) | Aktionen neben das Pad, nichts kleiner, nichts weg | ja | nein |
| K1E-16 | UP-Regel rückwirkend? | nein, ab Stichtag; Stichtag einstellbar | ja | Einstellung |
| K1E-17 | AZK Auf-/Abbau auszahlen? | **INHABER 31.10. ~04:35Z:** bewertet zum Grundlohn, wird bezahlt, alle Parameter beim Lohn-Manager · **INHABER 31.10. ~09:05Z:** Schalter Standard EIN (nur aus bezahlbarem Guthaben), AZK nur für Baustellen-Personal | ja (B-13, Folge-3) | Einstellungen beim Lohn-Manager |
| K1E-18 | alte PINs löschen | später (Inhaber „plus tard“), in der Version nach der Inbetriebnahme | nein (Termin) | ja (`--apply`) |
| K1E-19 | F8.b alter Startpfad | später (QCM), erst abschalten, dann entfernen | nein (Termin) | ja (später) |
| K1E-20 | F12.b alte Migrationskopien | in der Version nach der Inbetriebnahme (QCM) | nein (Termin) | ja (`--apply`) |
| K1E-21 | Cockpit-PDF veraltet | neue Fassung neben die alte legen, die alte bleibt | ja (Docs) | nein |
| K1E-22 | K08.7/8/10/13 am 02.11. | ein Agent spielt am Mo 02.11. morgens auf Staging | nein (Termin) | nein |

---

## K1E-01 · K09.8b — welche Funktionen machen eine Untersuchung zur Pflicht?

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Der QCM sagt „par fonction (obligatoire décoché)“, nennt aber keine Funktionsliste. Für welche Funktionen sind die „Psychologische Untersuchung“ und die „Bahnarzt-Untersuchung“ Pflicht?
- **Ursprung:** Leitstand-3 #43 6532147418 §2; gebaut von K3-QCM-3 auf `feat/qcm-pa1` (RENDU 6532109623).
- **Optionen:**
  - (a) Die Liste bleibt leer. Die beiden Typen sperren niemanden, die Verwaltung trägt die Funktionen selbst ein.
  - (b) Eine Liste aus Annahmen über die Bahn-Funktionen.
- **Entscheidung:** (a).
- **Grund:**
  - QCM K09.8b a sagt „obligatoire décoché“, und dem entspricht (a) wörtlich.
  - Eine geratene Liste würde Menschen sperren, die niemand sperren wollte. Das wäre ein Entzug.
  - Die Liste ist einstellbar, weil die Funktionsliste des Prüfungsschein-Typs in der Verwaltung pflegbar ist.
- **Was gebaut werden muss:** nichts. Der Datenlauf „obligatoire décoché“ läuft in der Deploy-Sitzung, zuerst Staging, mit Sicherung (QCM).
- **Schalter:** nein.

## K1E-02 · D15 und D1 — woran erkennt man Testkonten, und wie viele Probe-Akten sind es?

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Das Lösch-Skript verlangt für D15 ein Merkmal der Testkonten und für D1 eine Sollzahl der leeren Probe-Akten. Welche Werte gelten?
- **Ursprung:** K3-PRÜFER-W RENDU #43 6532692633; `feat/qcm-los-d1` @ `750ed8946`; Leitstand-3 6532711916.
- **Optionen:**
  - D1: die Zahl aus dem QCM übernehmen oder vor dem Lauf zählen;
  - D15: ein festes Namensmuster, eine Liste von Hand oder eine Regel aus mehreren Merkmalen.
- **Entscheidung:**
  - **D1:** Die Sollzahl ist **6**, wörtlich aus dem QCM D1 (Fragetitel „Doublons « groupe F » : 6 fiches d'essai vides“, vom Inhaber mit a) beantwortet; `QCM-2026-10-30.md:65`). Weicht die Zählung ab, hält das Skript an. Das ist schon gebaut. Gelöscht wird dann nichts, und die abweichende Vorschau-Liste geht an den Inhaber.
  - **D15:** Ein Konto ist nur dann Kandidat, wenn **alle drei** Merkmale zutreffen:
    1. Es passt auf das Testkonto-Muster des Hauses, das als Konfiguration im Depot steht, ohne echte Namen.
    2. Es hat **keinen Bezug**: keine Schicht, keinen Lohn, keine Unterschrift, keine Geste, kein Dokument.
    3. Es ist mit keiner echten Personalakte verknüpft.

    Trifft ein Merkmal nicht zu, bleibt das Konto. Gelöscht wird über den Korb, also umkehrbar, und erst nach Sicherung und Vorschau.
- **Grund:**
  - QCM D1/D15 a: „après sauvegarde et aperçu“.
  - Echte Daten zu löschen ist eine harte Grenze. Deshalb gilt die engste Regel, die nur sichere Treffer nimmt, dazu der Korb statt einer endgültigen Löschung.
- **Was gebaut werden muss:** klein. Im Skript wird die Bezugsprüfung (Merkmal 2 und 3) für Testkonten zur Pflicht, falls sie dort noch fehlt. Das Standardmuster kommt aus der Konfiguration (Bauliste B-08).
- **Schalter:** ja. Ohne `--apply` läuft nichts, und `--apply` gibt es nur in der Deploy-Sitzung mit Bestätigung des Inhabers.

## K1E-03 · C15 — was ist der „lot de 9 points“?

**ENTSCHIEDEN K1 31.10. · BERICHTIGT K1 31.10. (Zitat-Prüfung):** Die erste Fassung schrieb dem Inhaber „Inhaber 02.09.: EL sieht €“ (Q23) zu. Das ist **kein Inhaber-Wortlaut**: Es steht in keiner Inhaber-Quelle (`ANFORDERUNGEN-WORTLAUT.md`, QCM, #43), sondern nur im Kopfkommentar der Migration `20260902190000_q23_lohn_lesen_einsatzleitung.sql` und in einer Umschreibung des Leitstands K4 (#43 6522430609); „sieht €“ ist eine Folgerung von Agenten. Außerdem war das C15-Zitat aus Frage und Antwort zusammengesetzt. Die Entscheidung (b) bleibt, denn sie ruhte nicht auf Q23: Ein Entzug ist eine harte Grenze, darum Schalter, Standard AUS. Der einschlägige echte Inhaber-Entscheid zu E17 ist **QCM C3 b** (`QCM-2026-10-30.md:51`): „b) L'EL voit heures et totaux par chantier, pas le salaire de chaque personne (⚠ retrait)“.
- **Frage:** QCM C15 (`QCM-2026-10-30.md:63`) fragt „Fermer les « portes » côté serveur (lot de 9 points)“, die Antwort des Inhabers ist „a) Tout fermer en un lot, en commençant par l'accès anonyme“. Welche neun Punkte sind gemeint?
- **Ursprung:** K3-PRÜFER-Z 6532684789 („BLOQUÉ · C15“), Leitstand-3 6532411779 §2, Urteil K3-PRÜFER-QCM 6533964353.
- **Gefunden (neu):** Die neun Punkte sind die neun Rechte-Entscheide **K4-E15 bis K4-E23** aus `docs/AUDIT-BUSINESS-2026-10-30/LUECKEN-STAND.md` §3 (Commit `bb3da088c`). Sie stammen alle aus Bereich 38 („Server-Türen“). K4-E22 (Register, nicht Inhaber) sagt „a) gebündelt, `anon` zuerst.“ (`LUECKEN-STAND.md:259` @ `bb3da088c`). Das entspricht dem **Sinn** von C15 a, nicht seinem Wortlaut.

| K4-E | Lücke | Tür | Wirkung beim Schließen |
|---|---|---|---|
| E15 | 38-2, 38-13 | mehrere Konten auf einer Akte | = C12, schon gebaut (Schalter) |
| E16 | 38-3 | MA liest `dispomsgs`, `notifv2`, `file:dokp-*` ganz | entzieht dem MA eine Lesung |
| E17 | 38-4 | Einsatzleitung liest Lohnschlüssel mit € | entzieht eine Lesung. Q23 (Migration vom 02.09., Kopfkommentar: EL behält die Lesung) ist **kein Inhaber-Wortlaut**; der Inhaber-Entscheid dazu ist QCM C3 b (⚠ retrait: kein Lohn je Person) |
| E18 | 38-5 | Schlüssel ohne Zeile in der Schreibmatrix sind schreibbar | entzieht Schreibwege |
| E19 | 38-6 | Chat-Abteilungspostfächer für alle 15 Dispo-Profile lesbar | entzieht eine Lesung |
| E20 | 38-8 | `state:finanzen` ohne `rentabilitaet.select` | entzieht eine Lesung |
| E21 | 38-9 | 36 von 44 Sonderrechten ohne Serverprüfung | Kennzeichnung entzieht nichts; die Serverprüfung kann entziehen |
| E22 | 38-10, 38-12, 38-14, 38-15 | anon-Funktion, KI ohne Recht, `using (true)`, `drole`-Filter als Text | anon: zu (R3). Filter: Härtung. KI und `using (true)`: entziehen |
| E23 | 38-11 | Wochenbilanz-Block 04 für Statistik und Fuhrpark | entzieht eine Ansicht |

- **Optionen:**
  - (a) Alle neun Türen auf einmal schließen.
  - (b) anon zu (schon geliefert), jede weitere Tür hinter einem eigenen Schalter.
  - (c) Nur anon, der Rest bleibt offen.
- **Entscheidung:** (b).
  - Was **kein bestehendes Recht entzieht**, wird direkt gebaut:
    - E22/38-15: der `drole`-Filter wird als Parameter gebaut, nicht als Text;
    - E21: die Kennzeichnung „ohne Serverprüfung“ im Rechte-Editor;
    - E22/38-10: geprüft wird, dass `tankbeleg_doppel_sha` für anon zu ist; das sollte seit R3 gelten.
  - Alles, was eine Lesung oder einen Schreibweg eines angemeldeten Profils wegnimmt, kommt hinter **je einen eigenen Schalter, Standard AUS**: E16, E17, E18, E19, E20, die Serverprüfung aus E21, E22/38-12, E22/38-14 und E23.
  - E15 ist C12 (K1E-04).
- **Grund:**
  - QCM C15 a sagt „Tout fermer en un lot“, trägt aber **kein ⚠ retrait**. Ein Entzug ist eine harte Grenze.
  - E17: Q23 ist kein Inhaber-Wortlaut (siehe BERICHTIGT oben). Für E17 gilt QCM C3 b (⚠ retrait): kein Lohn je Person für die EL, Stunden und Summen je Baustelle bleiben. Der Schalter E17 bleibt trotzdem Standard AUS, weil C3 laut Koordinator ein eigenes Paket ist (#43 6532620014) und ein Entzug nicht still umgelegt wird; umlegen der Inhaber oder die Deploy-Sitzung mit seiner Bestätigung (Regel im Kopf dieser Datei).
  - Die Schalter liegen in einem Los beieinander (C15 a: „en un lot“), so dass der Inhaber sie einzeln oder zusammen umlegen kann.
- **Was gebaut werden muss:** Los C15-REST (Bauliste B-07).
- **Schalter:** ja, einer je Tür.

## K1E-04 · C12 — einschalten?

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Wird die Serverkontrolle „ein Konto je Akte“ (`app_state_c12_schalter.scharf`, Standard false) eingeschaltet?
- **Ursprung:** `feat/qcm-los-d1` @ `750ed8946` (Bericht 6532525953), Leitstand-3 6532711916.
- **Optionen:**
  - (a) Einschalten nach der Bereinigung.
  - (b) Sofort einschalten.
  - (c) Aus lassen.
- **Entscheidung:** (a).
- **Reihenfolge:**
  1. `c12_doppelte_konten()` lesen.
  2. Die bezifferte Liste ohne Namen geht an den Inhaber (D14).
  3. Von Hand korrigieren.
  4. `scharf = true`, zuerst auf Staging, dann in Prod.
- **Grund:**
  - QCM C12 a: „contrôle par le serveur, puis nettoyage“.
  - Sofort eingeschaltet würde die Kontrolle die Bereinigung selbst aussperren (Hinweis des Bauers).
- **Was gebaut werden muss:** nichts. Die Schritte macht die Deploy-Sitzung mit Bestätigung des Inhabers, denn sie sind ein Prod-Eingriff.
- **Schalter:** vorhanden, Standard AUS.

## K1E-05 · C14 — einschalten?

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Wird `app_config.rechte_nur_aktives_profil` gelegt? Dann zählen nur die Rechte des aktiven Profils, nicht mehr die Union aller Profile.
- **Ursprung:** LOS-R3 `feat/qcm-los-r3` (RENDU 6533312255, Urteil 6533964353), Leitstand-3 6532411779 §3.
- **Optionen:**
  - (a) Einschalten.
  - (b) Bei der Union bleiben.
- **Entscheidung:** (a), in dieser Reihenfolge:
  1. Die Alt-Drift von C13 zählen und bereinigen. Das ist ein Datenlauf mit Vorschau.
  2. Den Schalter auf Staging legen und `app_state_ma_sitzung` sowie die Rechte-Bänke am Schirm nachspielen.
  3. Den Schalter in Prod legen.
  - Der Rückweg ist: Schlüssel löschen, dann gilt wieder die Union.
- **Grund:** QCM C14 a trägt ausdrücklich „⚠ retrait des droits des autres profils“. Der Entzug ist damit vom Inhaber gewollt (Regel des Koordinators im Kopf des QCM, `QCM-2026-10-30.md:7`: „ausdrücklich gewollte Rechte-Rücknahmen“; das ist kein Inhaber-Wortlaut).
- **Was gebaut werden muss:** nichts. Den Schlüssel legt die Deploy-Sitzung mit Bestätigung des Inhabers.
- **Schalter:** vorhanden, Standard AUS (kein Schlüssel heißt AUS).

## K1E-06 · Wortlaut 161 — 7 statt 8?

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Zwei entschiedene Zweige senken die gezählten Orte des Wortlauts 161 von 8 auf 7. Bleibt das so, oder wird einer der Merges zurückgenommen?
- **Die zwei Zweige:**
  - `fix/w1a-datenschutz` entfernt den Export-Knopf;
  - `fix/k3-plan-woche` lässt `App.jsx:5715` das Recht `plan` lesen.
- **Ursprung:** FEHLER 34, FEHLER-1 #43 6532468831; geliefert auf `fix/wortlaut-161-zaehlung-7` @ `e0468b411` (GRÜN); Leitstand-3 6533351701 §1.
- **Optionen:**
  - (a) 7 bleibt, mit beiden Gründen im Text.
  - (b) Den Export-Merge zurücknehmen.
  - (c) `istAdmin` an 5715 zurückholen.
- **Entscheidung:** (a).
- **Grund:**
  - Keiner der beiden Orte hat eine Prüfung verloren. Der eine ist ganz weg (ein Datenschutz-Entscheid), der andere liest ein Tor, das `{master, chefin}` voll enthält.
  - (b) würde eine Datenschutz-Rücknahme wieder öffnen, (c) einen Wegweiser entziehen.
  - Zum Generator-Register: `WORTLAUT-ABDECKUNG.md:330` zählt Code-Zitate und bleibt deshalb richtig bei 8 (6533005074).
- **Was gebaut werden muss:** klein und nur die Bank (Bauliste B-09). Bank n304 ⑧ hält die **Liste** der sieben Orte (Datei und Anker), nicht nur ihre Zahl. Dann sagt der nächste rote Lauf sofort, welcher Ort fehlt (Vorschlag aus 6532468831).
- **Schalter:** nein.

## K1E-07 · F4 — `ma_schlank` einschalten?

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Wird die schlanke MA-App (Schalter `ma_schlank`, `lib/maSchlank.js:42`, Prod AUS) eingeschaltet?
- **Ursprung:** K3-QCM-1 6532189067 §1, Urteil 6533066799.
- **Optionen:**
  - (a) Einschalten nach dem Spinner-Fix und einem Versuch.
  - (b) Aus lassen.
- **Entscheidung:** (a).
- **Bedingungen:**
  1. Der Spinner-Fix (`fix/ma-app-spinner`) ist in Prod.
  2. Der Versuch auf Staging mit einem MA-Testkonto ist grün: kalt und warm, 390 px.
  3. Danach wird der Schalter in Prod umgelegt.
  - Rückweg: wieder AUS.
- **Grund:** wörtlich QCM F4 a („après la correction « l'app tourne sans fin » et un essai“).
- **Was gebaut werden muss:** nichts. Den Schalter legt die Deploy-Sitzung um.
- **Schalter:** vorhanden.

## K1E-08 · LN-Korrektur — Grund als Auswahl oder als freier Text?

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Wählt man den Grund einer LN-Korrektur aus einer Liste der Haus-Gründe mit „Sonstiges + Notiz“ (`KorrekturGrundFeld`, geprüft, nicht eingebaut), oder bleibt es beim freien Textfeld (`LnPruefDialog`, heute im Train)?
- **Ursprung:** Leitstand-3 #43 6533351701 („Frage an den Inhaber (Produkt)“); FEHLER 33, `fix/fehler-33-k3` @ `ba04e4257`.
- **Optionen:**
  - (a) Nur Freitext.
  - (b) Nur die Auswahl.
  - (c) Die Auswahl als Einstellung, „Sonstiges + Notiz“ immer möglich.
- **Entscheidung:** (c).
  - Standard der Einstellung: **Freitext wie heute**.
  - Ist die Auswahl eingeschaltet, erscheint die Liste der Haus-Gründe. „Sonstiges“ öffnet das freie Notizfeld.
  - Gespeichert werden Code und Text.
  - Ältere Korrekturen mit Freitext bleiben lesbar.
- **Grund:** (c) entfernt nichts, denn der freie Text bleibt immer möglich. Sie ist einstellbar und ändert am heutigen Verhalten nichts, solange niemand sie einschaltet. Die schon geprüfte Bauform geht nicht verloren.
- **Was gebaut werden muss:** ja, `KorrekturGrundFeld` in `LnPruefDialog` hinter der Einstellung (Bauliste B-06).
- **Schalter:** eine Einstellung, Standard Freitext. Das ist keine harte Grenze.

## K1E-09 · K4-E05 — Quelle der Schicht- und Bestätigungsglocken

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Server-Trigger und App erzeugen dieselben Glocken doppelt (K11.7, Lücken 29-1, 29-3, 29-9). Wer erzeugt sie künftig?
- **Ursprung:** Leitstand-3 6526360637 und 6531093478; LUECKEN-STAND §3 K4-E05 („a) nur die App; Trigger-Teil abschalten, alte Server-Glocken zurückziehen“).
- **Gefunden:** K4-E05 ist **dieselbe Frage wie QCM E2**. Der Inhaber hat sie beantwortet: „a) L'app seule, et retirer les anciennes cloches du serveur“.
- **Wo gebaut:** `feat/qcm-los-n1` @ `faf29516d`, Migration `20261031123601_qcm_e2_glocke_nur_aus_der_app.sql`, GRÜN K3-PRÜFER-XY #36 6536585793, im Zug.
  - Die alten Server-Glocken werden **zurückgezogen, nicht gelöscht** (`zurueckgezogen_am`).
- **Entscheidung:** Der Punkt ist durch den QCM geschlossen.
  - `fix/cockpit-k11-schichtglocke` @ `1db3e476b` wird in der Zuordnung als **„überholt durch `feat/qcm-los-n1` (E2)“** geführt, mit Nachweis. Der Zweig wird nicht gelöscht.
- **Grund:** Der QCM geht vor. Das Zurückziehen ist umkehrbar.
- **Was gebaut werden muss:** nichts am Code. Es gibt nur einen Vermerk in ZUORDNUNG/MONTAGE (Bauliste B-12). Der Datenschritt (`update … zurueckgezogen_am`) läuft in der Deploy-Sitzung mit Vorschau, Sicherung und Bestätigung, wie es der Kopf der Migration sagt.
- **Schalter:** nein.

## K1E-10 · E1 ① — Glocken zwischen Kollegen

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Werden Glocken, die die App zwischen zwei Mitarbeitern erzeugt (Schichttausch, Fahrgemeinschaft), gesperrt wie selbst geschriebene?
- **Ursprung:** K3-QCM-3 #43 6534098119, Leitstand-3 6534120134, Koordinator K1 6534128646 §2.
- **Optionen:**
  - (a) Die wörtliche Lesart: MA nur an die Dispo und an sich selbst. Sie würde 125 Stellen still abschalten.
  - (b) Variante §4.
- **Variante §4:**
  - Verweigert werden ein selbst verfasster Text eines MA an einen anderen MA, `ma:*`, `konto:*` und unförmige Adressen.
  - Glocken, die die App aus einem Sachverhalt adressiert, bleiben erlaubt.
  - Die Notfall-Glocke `ma_notfall` an die Sakra bleibt ebenfalls erlaubt.
- **Entscheidung:** (b), bestätigt.
- **Grund:**
  - Der Sinn von QCM E1 ist „pas d'écrasement entre expéditeurs“. Das hält (b) ein.
  - (a) würde Funktionen, die der Inhaber selbst bestellt hat, ohne sichtbaren Fehler abschalten. Umschreibung (BERICHTIGT K1 31.10., Zitat-Prüfung): Die erste Fassung zitierte „rien ne doit être oublié“; wörtlich sagt der Inhaber « … que rien ne soit oublié … » (Koordinator-Wortlaut #43 6530794733).
- **Was gebaut werden muss:** nichts. Es ist gebaut auf `feat/qcm-los-n1` (GRÜN, im Zug).
- **Schalter:** nein.

## K1E-11 · B6 — fünf weitere Drehbuch-Tage

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Der Vier-Augen-Verstoß „Erfasser = Validierer“ steht im Drehbuch noch an fünf Tagen, die keinem Los gehören:

| Tag | Verstöße |
|---|---|
| 27.11 | 11 |
| 03.12 | 12 |
| 04.12 | 1 |
| 07.12 | 1 |
| 08.12 | 1 |

  Wer zieht sie nach?
- **Ursprung:** K3-B6-DREHBUCH #43 6533691607; Prüfer 6534676647; Hauptbuch `OFFEN_ANDERE_LOSE` in `qcm-b6-drehbuch-vier-augen.test.js`.
- **Optionen:**
  - (a) Nachziehen wie am 26.11.: Die GF ist die zweite Person.
  - (b) Als Hauptbuch-Schuld stehen lassen.
- **Entscheidung:** (a). Danach steht das Hauptbuch für jeden der fünf Tage auf 0.
- **Grund:**
  - QCM B6 b: „quatre yeux obligatoires“.
  - Es ist eine Drehbuch- und Fixture-Frage, und die entscheidet der Agent.
  - Das Hauptbuch verlangt selbst, die Zahl zu senken, sobald ein Tag nachgezogen ist.
- **Was gebaut werden muss:** ja (Bauliste B-03).
- **Schalter:** nein.

## K1E-12 · F1 — REP-Frist am 29.02.2028

**ENTSCHIEDEN K1 31.10.**
- **Frage:** `ereignisDatumGrenze` (`fuhrpark/logic.js:1431`) hängt +5 an die Jahreszahl. Am 29.02.2028 ergibt das „2033-02-29“, einen Tag, den es nicht gibt. Welcher Tag gilt, der 28.02. oder der 01.03.?
- **Ursprung:** K3-PRÜFER-W #36 6536316796 §3, Auflage 1 auf `feat/qcm-f1` @ `4f3df6c28`.
- **Optionen:**
  - (a) Nur die Bank angleichen.
  - (b) Auf den 28.02. klemmen.
  - (c) Auf den 01.03. klemmen.
- **Entscheidung:** (b), der 28.02. des Zieljahres.
- **Grund:**
  - Heute ist die wirksame Grenze an diesem Tag schon der 28.02.: „2033-02-28“ ist erlaubt, „2033-02-29“ und „2033-03-01“ werden abgewiesen.
  - (b) behält also das heutige Verhalten genau bei und macht nur das errechnete Datum gültig. An allen anderen 1459 Tagen ändert sich nichts.
  - (c) würde an diesem Tag einen Tag mehr erlauben, also das Verhalten ändern.
  - (a) ließe eine Falle mit bekanntem Datum liegen.
- **Was gebaut werden muss:** ja, klein (Bauliste B-01).
- **Schalter:** nein.

## K1E-13 · FEHLER 70 — Sammel-Rücknahme der Lohn-Freigabe

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Die Sammel-Freigabe der Löhne (`lohnSammelRepository.sammelFreigeben`, `sammelfreigabe.js:145`, Los 15-H1) hat keinen Sammel-Rückweg. Der Rückweg geht heute nur Person für Person (`lohnRepository.freigabeZuruecknehmen`, `repository.js:620`). Deshalb ist die Zeile in `gate-sweep --rot` rot. Bekommt die Sammel-Freigabe eine Sammel-Rücknahme?
- **Ursprung:** FEHLER-1 #43 6538033021 §3, Leitstand-3 6538017878.
- **Optionen:**
  - (a) Person für Person genügt, die Zeile bleibt als bekannte Messgrenze.
  - (b) Eine Sammel-Rücknahme bauen.
  - (c) Die Schwestersuche des Werkzeugs öffnen.
- **Entscheidung:** (b), hinter einem **Schalter mit Standard AUS**.
  - `sammelZuruecknehmen` ruft für jede Person den bestehenden Einzel-Rückweg auf. Es gilt dasselbe Recht und derselbe Serverweg wie bei der Einzel-Rücknahme, es gibt also kein neues Recht.
  - Die Begründung ist Pflicht. Es gibt eine Rückfrage mit der Zahl der Personen.
  - Gesperrte oder abgerechnete Monate werden nicht angefasst. Sie werden gemeldet, nicht übergangen.
  - Der Knopf erscheint nur bei AN.
- **Grund:**
  - (b) entfernt nichts und ist abschaltbar. Für den Fehlerfall gibt es einen Rückweg, der sonst nur in N Einzelschritten geht.
  - Weil sie den Freigabe-Stand von Löhnen im Bestand ändert, liegt sie hinter AUS.
  - (c) würde die Messung für über 445 Tore ändern und ist abgelehnt.
- **Was gebaut werden muss:** ja (Bauliste B-02). Ob die `gate-sweep`-Zeile danach grün ist, misst der Bauer über den Generator. Die Messung selbst wird nicht verändert.
- **Schalter:** ja, z. B. `app_config.lohn_sammel_ruecknahme`, Standard AUS. Umlegen: der Inhaber.

## K1E-14 · B1.7 gegen R1 — darf QM mit Schreibrecht auf Lohn die Zuschlagssätze ändern?

**VOM INHABER BEANTWORTET: „A“ (31.10. 03:45Z, #43 6538582210)**
- **Frage:** Gilt B1.7 („plus tous ceux qui modifient la paie aujourd'hui“) oder der Entzug aus R1 für QM?
- **Optionen:**
  - (a) R1 geht vor.
  - (b) B1.7 geht vor.
- **Entscheidung des Inhabers:** (a). QM ändert die Zuschlagssätze nicht, auch nicht mit Schreibrecht auf Lohn. Der Entzug aus R1 (⚠ retrait) bleibt.
- **Was gebaut werden muss:** nur ein Kommentar-Delta. In `k1-qcm-b1-zuschlaege.test.jsx` wird „OFFEN beim Inhaber“ zu „ENTSCHIEDEN Inhaber 31.10. 03:45Z: R1 geht vor (Antwort A)“. Folgezweig nach dem GRÜN auf `fix/auflagen-fehler69` @ `888bb4e08` (Bauliste B-11). Am Code ändert sich nichts.
- **Schalter:** nein.

## K1E-15 · FEHLER 21 — Unterschrifts-Pad im Querformat (844×390, 92 px zu hoch)

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Quer fehlen 92 px, „Unterschrift speichern“ liegt außerhalb. Darf das Pad unter 101 px schrumpfen, scrollt man, oder wird „Vor dem Unterschreiben ganz lesen“ ausgeblendet?
- **Ursprung:** FEHLER-1 #43 6533330163 §3, Koordinator 6533606814; `fix/signatur-pad-layout`, hochkant grün.
- **Optionen:**
  - (a) Das Pad schrumpft. Das ist durch den Entscheid des Leitstands K4 untersagt (#43 6532719755: „mindestens 180 px“; kein Inhaber-Wortlaut).
  - (b) Den Lese-Knopf ausblenden. Das ist ein Entzug.
  - (c) Die Person scrollt.
  - (d) Im Querformat stehen die Aktionen neben dem Pad statt darunter.
- **Entscheidung:** (d), mit (c) als Rückfall.
  - Ist der Schirm breiter als hoch und das Band niedriger als der Block, stehen „Unterschrift speichern“ und die übrigen Aktionen **rechts neben** dem Pad.
  - Pad-Höhe und Knöpfe bleiben, wie sie sind. Hochkant ändert sich nichts.
  - Reicht auch das nicht, ist das Blatt scrollbar, und der Knopf bleibt erreichbar.
- **Grund:** (d) entfernt nichts und verkleinert nichts. Quer stehen 844 px Breite zur Verfügung. (a) und (b) sind verboten bzw. ein Entzug.
- **Was gebaut werden muss:** ja (Bauliste B-04).
- **Schalter:** nein.

## K1E-16 · UP-Regel (B3/W1I.5) — rückwirkend?

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Die neue Regel wirkt auf jeden neu gerechneten Monat, auch auf wieder geöffnete Vormonate und den automatischen AZK-Vormonat (NW03: −16 h in der Kette):
  - unbezahlte UP für Teilzeit;
  - unbezahlte UP nicht im AZK-Ist.

  Gilt sie rückwirkend oder ab einem Stichtag?
- **Ursprung:** K1-PRÜFER-R #43 6532538517, Hinweis 2; `feat/qcm-los-b1-up` @ `4eb3eb8b4`.
- **Optionen:**
  - (a) Rückwirkend, wie gebaut.
  - (b) Ab einem Stichtag.
- **Entscheidung:** (b).
  - Die neue Regel gilt für Monate **ab dem Stichtag**. Davor rechnet jeder Monat mit der alten Regel, auch wenn er neu gerechnet wird.
  - Der Stichtag ist eine Einstellung im Lohn-Panel. **Standard: 01.11.2026**, der erste Monat nach der Inbetriebnahme.
- **Grund:**
  - Eine rückwirkende Änderung verschiebt Geld und AZK in Monaten, die schon gezahlt sind.
  - Der Stichtag ändert an keinem schon gerechneten Monat etwas und ist einstellbar.
  - Der Inhaber will die Lohn-Regeln selbst einstellen können (Notiz des Inhabers zu B1.2, `QCM-2026-10-30.md:26`, wörtlich: „le lohn manger doit avoir un panel ou il einstellen lui mm tout les reglage de la paie..en % et en eur/ h“; die erste Fassung hatte die Schreibweise geglättet).
- **Was gebaut werden muss:** ja (Bauliste B-05).
- **Schalter:** eine Einstellung (Stichtag).

## K1E-17 · AZK Auf-/Abbau — auszahlen?

**ENTSCHIEDEN DURCH DEN INHABER, 31.10. ~04:35Z** (ersetzt beide früheren Fassungen; die erste berief sich auf ein falsches Zitat, siehe #43 6539065122)
- **Wortlaut des Inhabers, 31.10.:** « l azk ab/aufbau c est par rapport au grundlohn..c est payer mais laisse tout ces parametre au lohnmanager » und « Laisse le parametre au lohnmanager c est lui qui decide ».
- **Entscheidung:**
  - AZK-Aufbau und -Abbau werden **zum Grundlohn** des Mitarbeiters bewertet (wie schon am 30.10. verlangt: « le azk aufbau ou abbau doit prendre en compte le grundlohn du mitarbeiter »).
  - **Sie werden bezahlt.** Ob und wie (je Richtung Auf/Ab, ab welchem Monat), stellt **der Lohn-Manager** im Lohn-Panel ein — er entscheidet, nicht der Code.
  - Standardwerte (vom Lohn-Manager jederzeit änderbar): **Abbau bezahlt = EIN**; **Aufbau bezahlt = AUS**, weil Wortlaut vom 19.08.2026 gilt (ANFORDERUNGEN-WORTLAUT.md:600): « les heres supplementaire vont tjrs au compteur » — Überzeit geht ins Konto. Stichtag der Einstellungen: Standard 01.11.2026, einstellbar, damit schon gerechnete Monate nicht still verschoben werden.
- **Was gebaut werden muss:** ja — Bauliste **B-13** `feat/azk-auszahlung-einstellungen`: Einstellungen im Lohn-Panel (Abbau bezahlt, Aufbau bezahlt, Stichtag), Bewertung zum Grundlohn, Übernahme in Lohn-Monat und DATEV; der Test 8.4 („verrou dur … réglage ou pas“) war keine Inhaber-Regel und wird auf die Einstellungen umgestellt.
- **NACHTRAG K1 31.10. ~07:20Z (Koordinator, kein Inhaber-Wort):** Prüfer K1-PRÜFER-R6 (#43 6540168103) hat gemessen: Mit „Abbau bezahlt“ = EIN wurde auch ohne Guthaben gezahlt (faktischer Mindestlohn auf Soll), und „Aufbau ausgezahlt“ zahlte Stunden doppelt, weil der Einsatzlohn jede Ist-Stunde schon bezahlt. **ENTSCHIEDEN K1** (harte Grenze „neue Auszahlungen“, Inhaber-Wortlaut « laisse tout ces parametre au lohnmanager » / « c est lui qui decide »): keine Stunde wird doppelt bezahlt; Abbau nur aus bezahlbarem Guthaben (Startsaldo, Hand-Vormonat, Korrektur des Lohn-Managers); ~~**alle Geld-Schalter Standard AUS**, also auch „Abbau bezahlt“ (abweichend von der ersten Bauliste)~~ — **„Standard AUS“ ERSETZT DURCH DEN INHABER, 31.10. ~09:05Z** (siehe Nachtrag unten); neuer Schalter „Abbau auch ohne Guthaben“ Standard AUS (bleibt). Der Lohn-Manager schaltet ein. Delta `32d1fdfec` (#36 6540396679). Dem Inhaber am 31.10. gemeldet.
- **NACHTRAG — ENTSCHIEDEN DURCH DEN INHABER, 31.10. ~09:05Z** (Wortlaut in der K1-Sitzung; vom Koordinator K1 wörtlich an K1-AZK-FOLGE2 übermittelt und hier festgehalten):
  - **Wortlaut des Inhabers, 31.10.:** « l'AZK est évalué seulement pour le personnel du baustelle ; les interrupteurs AZK sur ON et le paiement seulement depuis le solde payable ; la règle UP à partir du 01.11.2026 ; les raisons de correction LN dans les paramètres » und « azk doit etre on je t ai di que le abbau/aufbau c est par rapport au grundlohn ».
  - **Entscheidung (ersetzt den K1-Nachtrag „Standard AUS“):**
    - Standardwerte: **„Abbau bezahlt“ = EIN**, **„Aufbau ausgezahlt“ = EIN** (bewertet zum Grundlohn; eine ausgezahlte Stunde geht nicht ins Konto, sie ist mit dem Einsatzlohn bezahlt und wird nie ein zweites Mal bezahlt), **„Abbau auch ohne Guthaben“ = AUS** (bezahlt wird nur aus dem bezahlbaren Guthaben).
    - Das bezahlbare Guthaben bleibt, wie es ist: Startsaldo, von Hand gesetzter Vormonat, Korrekturen des Lohn-Managers, netto. Stichtag bleibt 01.11.2026. Alle Schalter bleiben beim Lohn-Manager einstellbar.
    - **AZK nur für das Baustellen-Personal:** reines Büro-Personal ohne AZK-Bewertung, ohne AZK-Geld, nicht in der Statistik; beim gemischten Personal zählt nur der Baustellen-Teil. Das ersetzt die K1-Wahl „Büro nur bewerten“ (Folge-2, #43 6541488815).
    - Die beiden anderen Sätze (UP-Regel ab 01.11.2026, Korrekturgründe LN in den Einstellungen) betreffen andere Lose.
  - **Gebaut:** `feat/azk-auszahlung-folge-3` (Ziel r363.6).
- **Schalter:** Einstellungen des Lohn-Managers.

## K1E-18 · Alte PINs ganz löschen (I-016)

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Wann werden die alten PIN-Werte endgültig gelöscht?
- **Ursprung:** Inhaber 27.10. 07:41 (I-016), „plus tard“; Koordinator 6531364998.
- **Optionen:**
  - (a) Jetzt.
  - (b) Später, an einem festen Zeitpunkt.
  - (c) Nie.
- **Entscheidung:** (b).
  - Der Lauf kommt **in der Version nach der Inbetriebnahme in Prod**, zusammen mit F12.b (K1E-20).
  - Er nutzt das vorhandene Skript `pins_entfernen` (Prod-Basis `ad11ace5f`, von `fix/r32-pin-entfernen`): Sicherung, Journal, Trockenlauf, `--erwartet`, Rollback.
  - Der PIN-Login ist schon abgeschaltet.
- **Grund:** wörtlich „plus tard“. Echte Daten zu löschen ist eine harte Grenze.
- **Was gebaut werden muss:** nichts. Es ist ein Termin-Posten (T-02).
- **Schalter:** ja. Ohne `--apply` läuft nichts. Der Lauf geschieht nur in der Deploy-Sitzung mit Bestätigung des Inhabers.

## K1E-19 · F8.b — alter Startpfad „données intégrées“

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Wann und wie wird der alte Startpfad mit eingebauten Daten entfernt?
- **Ursprung:** QCM F8.b a („Oui, plus tard“); Koordinator 6531341963 (Q-158).
- **Optionen:**
  - (a) Sofort entfernen.
  - (b) Später, in zwei Stufen.
- **Entscheidung:** (b).
  1. In der Version nach der Inbetriebnahme und nach F8 (Sicherungen aus dem Depot) wird der alte Pfad **hinter einem Schalter abgeschaltet**. Der Rückfall ist für eine Version wieder einschaltbar.
  2. Erst in der folgenden Version, wenn kein Rückfall gebraucht wurde, wird der Pfad entfernt.
- **Grund:** wörtlich „plus tard“. Die zwei Stufen lassen einen Rückweg.
- **Was gebaut werden muss:** jetzt nichts. Es ist ein Termin-Posten (T-03).
- **Schalter:** ja, in Stufe 1.

## K1E-20 · F12.b — alte Migrationskopien aufräumen

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Wann werden die alten Kopien aus den Migrationen gelöscht?
- **Ursprung:** QCM F12.b a („Dans la version qui suit la mise en service en production“); Koordinator 6531341963 (Q-160).
- **Entscheidung:** in der Version nach der Inbetriebnahme in Prod, wie es der QCM sagt. Der Lauf hat Vorschau, Sicherung und Rückweg (Runbook LOS-S2).
- **Grund:** QCM.
- **Was gebaut werden muss:** jetzt nichts. Es ist ein Termin-Posten (T-02).
- **Schalter:** ja (`--apply` nur in der Deploy-Sitzung).

## K1E-21 · Cockpit-PDF — nach DOC1/DOC2 veraltet

**ENTSCHIEDEN K1 31.10.**
- **Frage:** `docs/COCKPIT-TEST/Josan_Cockpit_Beschreibung_DE.pdf` ist nach LOS-DOC1 und LOS-DOC2 an sieben Kapiteln veraltet. Wird sie neu erstellt?
- **Ursprung:** K1-QCM-DOC RENDU #43 6531058090, Prüfer 6532460250 und 6532510125, Leitstand-3 6533109261.
- **Optionen:**
  - (a) So lassen.
  - (b) Die alte PDF überschreiben.
  - (c) Eine neue Fassung neben die alte legen.
- **Entscheidung:** (c).
  - Die neue Datei heißt `Josan_Cockpit_Beschreibung_DE-2026-10-31.pdf`. Sie wird aus `beschreibung.txt` erzeugt, nachdem DOC1 und DOC2 eingeflossen sind.
  - Die PDF des Inhabers bleibt unverändert.
  - Eine Zeile in `docs/COCKPIT-TEST/STAND.md` sagt, welche Fassung neuer ist.
- **Grund:** (c) löscht und überschreibt nichts. Der Inhaber liest künftig die aktuelle Fassung.
- **Was gebaut werden muss:** ja, nur Docs (Bauliste B-10).
- **Schalter:** nein.

## K1E-22 · K08.7/8/10/13 — Sakra-Meldung und „je suis sur place“ am 02.11.

**ENTSCHIEDEN K1 31.10.**
- **Frage:** Die vier Punkte lassen sich nur an einem Tag mit Einsatz spielen, frühestens am Mo 02.11. Wer spielt sie, mit wem?
- **Ursprung:** QCM K08.7/8/10/13 a („Oui, le 02.11 au matin“); K3-COCKPIT-08; Koordinator 6531364998.
- **Entscheidung:**
  - Ein K1-Schirm-Agent (K1-COCKPIT) spielt am **Mo 02.11. morgens (Europe/Berlin)** auf Staging am Kasten „TEST-COCKPIT K08“. Er nimmt die fiktive Person, keine echten Namen.
  - Das Ergebnis kommt in `docs/COCKPIT-TEST/ERGEBNIS-k3-k08.md` auf `test/cockpit-k3-k08`.
  - Der Inhaber muss nicht dabei sein.
- **Grund:** Es ist eine Testfrage, und die entscheidet der Agent. Der Termin steht im QCM. K3 hat keine Nutzung mehr.
- **Was gebaut werden muss:** kein Code. Es ist ein Termin-Posten (T-01).
- **Schalter:** nein.

---

## Bauliste

Für jeden Posten gilt die Bau-Vorlage (`bau-vorlage.txt`, `k1disk.txt`):
- Bank rot → grün mit EXIT;
- Zeilen neutral: App.jsx 22520, styles.js 21440, roles.js 1901;
- `design.klassen-existieren` grün, `kontrollen.mjs --pruefen` EXIT 0, eslint 0;
- Migrationen nur neu und mit Manifest;
- Register nur über die Generatoren.

**Basis ist der aktuelle Zugkopf** (`ls-remote` zur Bauzeit), wenn der genannte Ausgangszweig dort schon drin ist. Sonst ist es der genannte Ausgangszweig.

| B | Kennung | Zweig (Vorschlag) | Ausgang | Umfang | Schalter |
|---|---|---|---|---|---|
| B-01 | K1E-12 | `fix/rep-frist-29-02` | `feat/qcm-f1` @ `4f3df6c28` | `ereignisDatumGrenze` klemmt auf den letzten gültigen Tag des Zielmonats. Bank mit gestellter Uhr: am 29.02.2028 vorher rot (REP.4 ① ②), nachher grün; 400 Tage stündlich ohne Abweichung. ~1 h | nein |
| B-02 | K1E-13 | `feat/lohn-sammel-ruecknahme` | Zugkopf (mit `fix/k3-lohn-sammelfreigabe` @ `3f3ad1a77`) | `lohnSammelRepository.sammelZuruecknehmen` ruft je Person `freigabeZuruecknehmen` auf: gleiches Recht, Pflicht-Begründung, Rückfrage mit Zahl, gesperrte Monate werden gemeldet. Neuer `app_config`-Schlüssel, Standard AUS (keine Zeile heißt AUS). Knopf nur bei AN. Bank: AUS lehnt ab und schreibt nichts, AN nimmt zurück, das Recht wird geprüft. `gate-sweep` über den Generator nachmessen. ~3 h | ja, AUS |
| B-03 | K1E-11 | `fix/b6-drehbuch-fuenf-tage` | `fix/b6-drehbuch-vier-augen` @ `a3dccc13e` | Drehbuch-Tage 27.11 (11), 03.12 (12), 04.12, 07.12, 08.12 (je 1): Die GF ist die zweite Person, wie am 26.11. `OFFEN_ANDERE_LOSE` auf 0, `banc-last` und `banc-spielen` grün. Liegt das Drehbuch unter `docs/AUTOPILOT`: **voller Worktree** (> 3 G frei), Register über den Generator. ~2–3 h | nein |
| B-04 | K1E-15 | `fix/signatur-pad-quer` | `fix/signatur-pad-layout` @ `896357c0c` | Querformat: Aktionen rechts neben dem Pad, wenn Breite > Höhe und das Band zu niedrig ist; Rückfall: das Blatt ist scrollbar. Pad-Höhe und Knöpfe unverändert, hochkant unverändert. Playwright 844×390 ③ vorher rot, nachher grün; 360×740 bleibt 5/5. Nur vorhandene Klassen oder eine Regel auf einer bestehenden Zeile. ~2 h | nein |
| B-05 | K1E-16 | `fix/up-regel-stichtag` | `feat/qcm-los-b1-up` @ `4eb3eb8b4` | Stichtag `up_regel_ab` (Standard 2026-11-01) in den Lohn-Einstellungen. `absenzBezahlt` (`vertrag.js`) und `nachweis.js` nehmen die neue Regel erst ab dem Stichtag, davor die alte. Bank: NW03 September/Oktober unverändert, November nach der neuen Regel; Orakel VT-LNS über den Generator. ~3 h | Einstellung |
| B-06 | K1E-08 | `feat/ln-korrektur-grundliste` | Zugkopf (mit `fix/fehler-33-k3` @ `ba04e4257`) | `KorrekturGrundFeld` in `LnPruefDialog` hinter der Einstellung `ln_korrektur_grund_liste` (Standard: Freitext wie heute). „Sonstiges“ öffnet die Notiz; gespeichert werden Code und Text. Alte Freitexte bleiben lesbar. Bank: AUS gleich heute, AN zeigt die Liste, „Sonstiges“ verlangt die Notiz. ~2 h | Einstellung |
| B-07 | K1E-03 | `feat/c15-neun-tueren` | Zugkopf (mit `feat/qcm-los-r3` @ `d54cf0011`) | Siehe unten. ~1–2 Tage, teilbar je Tür | ja, je Tür |
| B-08 | K1E-02 | `fix/d15-testkonten-bezug` | `feat/qcm-los-d1` @ `750ed8946` | Erst prüfen, ob es schon da ist. Sonst: Testkonten nur, wenn das Muster passt **und** kein Bezug **und** keine echte Akte. Standardmuster aus der Konfiguration, ohne echte Namen. Bank mit erfundenen Daten. ~1 h | `--apply` |
| B-09 | K1E-06 | `test/n304-sieben-orte` | Zugkopf (mit `fix/wortlaut-161-zaehlung-7` @ `e0468b411`) | n304 ⑧ hält die Liste der sieben Orte (Datei und Anker) neben der Zahl. Mutation „ein Ort verliert seine Prüfung“ wird rot und nennt den Ort. Nur die Bank. ~1 h | nein |
| B-10 | K1E-21 | `docs/cockpit-beschreibung-neu` | `docs/cockpit-test` @ `d199b2bca` + DOC1/DOC2 | Neue PDF `Josan_Cockpit_Beschreibung_DE-2026-10-31.pdf` aus `beschreibung.txt`; die alte bleibt; eine Zeile in `STAND.md`. ~1 h | nein |
| B-11 | K1E-14 | `fix/auflagen-fehler69-vermerk` | `fix/auflagen-fehler69` @ `888bb4e08` (nach dessen GRÜN) | Kommentar in `k1-qcm-b1-zuschlaege.test.jsx`: „ENTSCHIEDEN Inhaber 31.10. 03:45Z: R1 geht vor (Antwort A)“. Kein Code. ~15 min | nein |
| B-12 | K1E-09 | (Register `docs/montage`, Besitzer FEHLER-1 / MONTAGE) | — | Vermerk: `fix/cockpit-k11-schichtglocke` @ `1db3e476b` ist „überholt durch `feat/qcm-los-n1` (E2)“, mit Nachweis. Der Zweig wird nicht gelöscht. ~15 min | nein |

**B-07 im Einzelnen** (Migrationsblock neu, mit Manifest; eine Bank je Tür: Basis rot, Kopf grün, Schalter AUS gleich heute, mindestens 3 Mutationen):
- **Direkt, ohne Schalter, weil nichts entzogen wird:**
  - E22/38-15: `notify` baut den `drole`-Filter als Parameter statt als Text;
  - E22/38-10: eine Bank prüft, dass `tankbeleg_doppel_sha` für anon zu ist;
  - E21: die Kennzeichnung „ohne Serverprüfung“ im Rechte-Editor.
- **Je ein Schalter, Standard AUS:**
  - E16: MA-Lesung von `dispomsgs`, `notifv2`, `file:dokp-*`. **Nicht** die Lesungen aus K06.17: Die bleiben gewollt.
  - E17: EL ohne Lohn je Person, Umfang nach QCM C3 b („L'EL voit heures et totaux par chantier, pas le salaire de chaque personne (⚠ retrait)“). Standard AUS; umlegen der Inhaber oder die Deploy-Sitzung mit seiner Bestätigung. (Berichtigt: früher „wegen Q23“; Q23 ist kein Inhaber-Wortlaut.)
  - E18: Schreibmatrix-Lücken (`plan:week:*` an `plan.write`, Journale nur anhängen, Ziele an `schreiben.ziele`).
  - E19: Chat-Abteilungspostfächer.
  - E20: `state:finanzen` an `rentabilitaet.select`.
  - E21: Serverprüfung für Anträge und „Woche abrechnen“.
  - E22/38-12: KI an `ansicht.assistent`.
  - E22/38-14: `using (true)` auf `role_permissions`, `rechte_katalog` usw.
  - E23: Wochenbilanz-Block 04 mit dem Hinweis „keine Berechtigung“.
- **E15:** schon gebaut als C12.

### Termin-Posten (kein Bau jetzt)

| T | Kennung | Wann | Wer | Was |
|---|---|---|---|---|
| T-01 | K1E-22 | Mo 02.11., morgens (Europe/Berlin) | K1-COCKPIT (Schirm, Staging) | K08.7/8/10/13 am Kasten „TEST-COCKPIT K08“ spielen und das Ergebnis eintragen |
| T-02 | K1E-18, K1E-20 | Version nach der Inbetriebnahme in Prod | Deploy-Sitzung mit Bestätigung des Inhabers | `pins_entfernen` und das Aufräumen der Migrationskopien (F12.b), je mit Trockenlauf, Sicherung und `--apply` |
| T-03 | K1E-19 | Version nach der Inbetriebnahme und nach F8 | Bauer (Stufe 1), danach Bauer (Stufe 2) | Alten Startpfad hinter einen Schalter legen, eine Version später entfernen |

### Deploy-Schritte, die schon entschieden sind (kein Bau)

Diese Schritte macht die Deploy-Sitzung mit Bestätigung des Inhabers. Sie sind im QCM entschieden, kein weiterer Entscheid ist nötig:
- C12 scharf nach der Bereinigung (K1E-04);
- C14-Schlüssel nach der C13-Drift-Bereinigung, zuerst Staging (K1E-05);
- `ma_schlank` nach dem Spinner-Fix und dem Versuch (K1E-07);
- K09.8b-Datenlauf (K1E-01);
- E2-Datenschritt „zurückziehen“ (K1E-09);
- D1/D15-Lauf nach der Vorschau (K1E-02).

| B-13 | `feat/azk-auszahlung-einstellungen` | Zugkopf, nach `fix/inhaber-azk-grundlohn-css` | Lohn-Panel: Abbau bezahlt (Std ~~EIN~~ ~~AUS~~ **EIN**, s. Nachträge K1E-17, Inhaber 09:05Z), Aufbau ausgezahlt (Std ~~AUS~~ **EIN**, ohne zweites Geld, Inhaber 09:05Z), Abbau ohne Guthaben (Std AUS), Stichtag (Std 01.11.2026); Bewertung Grundlohn; Lohn-Monat + DATEV; Test 8.4 umstellen; ~3 h |
