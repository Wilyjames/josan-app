# fix:kein_falsches_gruen_1219 — jamais un vert ni un zéro inventé quand une lecture tombe (écrans non-V2)

**Clé** : `read_from["fix:kein_falsches_gruen_1219"] = "an"` — AUS par défaut (absente). Client seulement, aucune migration,
aucune écriture, aucun réseau. **Empfehlung: an** (règle du Chef « rien d'inventé »). Lecteur pur : `src/lib/keinFalschesGruen1219.js`.
Audit FAUX VERTS du 19.12.2026 (DOSSIER) sur la prod 1ec2cda549 ; même règle que `fix:kein_falscher_null_1213`.

**Profil** : Geschäftsführung und Büro-Profile mit Tagesberichte (Teamansicht, DigZw premium: Ziele, Kalender, Berichte, Lernvorschläge), alle Konten mit Mitteilungen, Kraftstoff-Leitstand (Rückzahlungen), Mitarbeiter (Heute « Neu in Team », Kraftstoff « Meine Woche »), Einsatzplanung (Plan-Wirkung), Fuhrpark (Bedarf, Fahrzeugakte), Zeiterfassung (Zwilling · Zeitbefund), LN-Management und Statistik (Erlös je Schicht). Rechte unverändert, kein Lohn.

**Ce que fait la clé AN** (lignes complétées, aucune ligne ajoutée) :

| Écran | Avant (lecture tombée) | Après (AN) |
|---|---|---|
| DigZw · Ziele (`ZieleTeam.jsx` → `digzwLage.js#zieleLage`) | Stamm non lu → `funktionen = []` → « Jede Funktion hat ein Ziel », vert « Vollständig » | « Funktionen nicht gelesen », gris « Noch nichts gemessen » |
| DigZw · Kalender (`TagesberichteTeam.jsx` → `kalenderLage`) | « Noch keine Berichte im Zeitraum » | l'erreur : « Tagesberichte nicht gelesen: … » |
| DigZw · Berichte heute (`berichteLage`) | « Heute ist noch kein Bericht fällig » | « Berichte von heute nicht gelesen: … » |
| Lernvorschläge (`LernVorschlaege.jsx`) | Stamm non lu → « Keine Vorschläge — nichts wiederholt sich gerade » | « Funktionen nicht gelesen: Lernvorschläge können nicht berechnet werden. » (ou « wird berechnet » au chargement) |
| Mitteilungen (`MitteilungenZentrale.jsx`, en-tête et puce « Alle ») | une source non lue → « 0 warten », « Alle 0 » | « nicht gelesen » (rien de compté) ou « mind. n » |
| Kraftstoff · Rückzahlungen (`LeitstandRueckzahlungen.jsx`, lit le cache Durchführung du Leitstand ; `KraftstoffLeitstand.jsx` épinglé, intact) | Durchführung non lue → « ✓ Kein offener Fall — alles sauber. » | « Durchführung nicht gelesen — offene Fälle nicht geprüft. » |
| Kraftstoff · Meine Woche (`VerbrauchMeineWoche.jsx`) | semaine illisible sautée, rien trouvé → « Keine Woche im Plan. » | « Dieser Bereich konnte nicht geladen werden. » |
| Heute · Neu in Team (`NeuInTeamQuellen.jsx` → `HeuteKarten.jsx#NeuInTeam`) | fil de chantier non lu → « Noch keine Nachrichten. » | « Nachrichten nicht gelesen. » |
| Plan-Wirkung · LV (`PlanWirkungBand.jsx`) | projets non lus → `[]` → « nicht berührt », « Keine LV-Position … betroffen » | « nicht gelesen », « Projekte nicht gelesen — LV-Wirkung nicht geprüft. » |
| Fuhrpark · Wochenrückblick (`FahrzeugBedarf.jsx`) | Kraftstoff-Anfragen non lues → « 0,00 € » | « nicht gelesen » (« … » au chargement) |
| Fuhrpark · Fahrzeugakte Journal (`FahrzeugAkte.jsx`) | journal illisible → « Journal (0) » | « Journal (—) » |
| Zwilling · Zeitbefund (Zeiterfassung, `zwillingRegler/verhalten/PlanIstAbgleich.jsx`) | check-in ou LN non lus (ou en lecture) → « Keine Abweichung zwischen Plan, Präsenz und Ist-Zeit », « ✓ n Ist-Zeiten gesammelt freigeben », « n zur Freigabe bereit » | « Check-in oder Leistungsnachweis nicht gelesen », Freigabe fermée avec sa raison, chiffres « — », aucun ✓ |
| LN · Erlös je Schicht (`ln/components/ErloesSchirm.jsx`) | registre non lu → « Kein Rechnungsausgang geladen — Register hochladen » ; Zuordnung non lue → toutes les Schichten « — keine — » ; Geldeingang 0 € | « Rechnungsausgang nicht gelesen. » ; « Erlös-Zuordnung nicht gelesen — keine Schicht wird als nicht zugeordnet gezeigt. » ; Geldeingang « nicht berechnet » |
| Zwilling · Kette-Reste, ligne « Gemessen wie die Kette der Stunde » (`zwillingRegler/ketteReste1214/KetteResteKarte.jsx`, lecteur pur `src/lib/basisNull1219.js`) | maillon 1 mesuré à 0 → « Basis 0 Std. beauftragt », que la semaine soit lue ou non | toutes les semaines du fenêtre lues → « keine beauftragte Stunde im Zeitraum gelesen » ; une semaine manque → « Basis nicht gelesen » ; Basis > 0 : inchangé |
| Fuhrpark · Wochenrückblick, tuile KILOMETER (`fuhrpark/components/FahrzeugBedarf.jsx`) | lecture du Kraftstoff tombée → « 0 km » | « nicht gelesen » (même condition que la tuile Kraftstoff) |

**Non corrigé ici** : la carte « Übersicht » du DigZw (`uebersichtLage`) est rendue par `DigZwLage.jsx`, qui importe la paie
(fichier non ouvert) — signalé à COORD. De même `KraftstoffHeld` (lit `kraftstoff/hooks.js`, non ouvert).
Déjà gardés en prod, donc non touchés : Kraftstoff-Abweichungen (`fix:kein_falscher_null_1213`), MA Heute « Alles erledigt » (`hotfix:lesbar_1215`) ; Planungsassistent « Lücke in Stunden » (`LueckeStunden`/`LueckePremium`, monté seulement si `r.gemessen` et des lignes, `PlanungsPanel.jsx` l.598-605).
Non vérifiables sans la paie (importent la paie, non ouverts) : `kettePremium/wahrheit.js` (cause de la « Basis 0 » non établie : la garde ci-dessus vaut quelle que soit la cause), `conceptReste/plan.js`, `assistent/wissen/gruppe-kaufmaennisch.js`, `stundenKette.js` ; Vorausblick « ✓ alle Wochen gedeckt » (`fehlend` vient de `bedarfsprognose.js` via `Vorausblick.jsx`, tous deux importent la paie).

**Rückweg** : clé absente ou ≠ « an » (« aus », « AN », « true », vide) → l'app d'hier à l'octet (banc ⑤ : `digzwLage.js`
comparé à celui de 1ec2cda549 sur les mêmes entrées ; banc ⑦ : chaque fichier touché a le nombre de lignes de 1ec2cda549 et chaque ligne changée porte la clé ou sa valeur). Rien n'est écrit : après l'arrêt de la clé, rien ne reste.

**Banc** : `src/modules/tagesbericht/__tests__/kein-falsches-gruen-1219.test.jsx` et `src/modules/zwillingRegler/__tests__/kein-falsches-gruen-zeitbefund-1219.test.jsx`, `src/modules/zwillingRegler/__tests__/kein-falsches-gruen-basis-km-1219.test.jsx`, `src/modules/ln/__tests__/kein-falsches-gruen-erloes-1219.test.jsx` (UTC + Europe/Berlin).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun écran de paie n'est touché.
