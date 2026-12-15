// ============================================================
//  Planspiel 1215 · KORREKTUREN DES INHALTS (15.12. abends) — Auftrag der Inhaberin : « la forme est excellente, le fond est
//  très insuffisant … corrige tout, il faut que ça corresponde à 100 % au jumeau numérique dans l'app ».
//  Les couches stadt/schicht-*.js ont été écrites avant la production d'aujourd'hui (68cdb3a561). Cette table remplace,
//  élément par élément, ce qui y est faux ou dépassé. CHAQUE ligne cite la source de l'app (fichier:ligne, ou migration).
//  Contrôle : scratchpad audit/befund-*.json (cinq contrôles contre le code de l'app). Rien n'est inventé ici.
//  Format : id → { name?, satz?, programmiert?, quelle } ; une règle générale pour les assistants suit la table.
// ============================================================
window.PL_KORREKTUR = (() => {
  const K = {
    // ---- autonomie ----
    "auto.5": { satz: "Stufe 5 „Lernt selbst“: gebaut und eingeschaltet, für drei Zeilen des Katalogs mit einstellbarer Schwelle (Aufgabe überfällig, Nachtrag, Nachweis läuft ab). Die Geschäftsführung setzt Minimum und Maximum; der Zwilling stellt die Schwelle höchstens einmal am Tag nach.", programmiert: true, quelle: "supabase/migrations/20261213775000_zwilling_stufe5.sql:182" },
    "ww.49": { satz: "Der gemessene Verlauf je Zeile (ausgeführt, korrigiert, Fehler, 28 Tage) erlaubt eine höhere Stufe: Stufe 3 ab 10 Ausführungen mit höchstens 10 % Korrekturen, Stufe 4 ab 30 mit höchstens 5 % und keinem Fehler. Die Geschäftsführung hebt die Stufe.", programmiert: true, quelle: "supabase/migrations/20261213090000_zwilling_regler.sql:249" },
    "kachel.selbst": { satz: "Im Leitstand gibt es vier Kacheln, keine fünfte. Was der Zwilling heute selbst erledigt hat, zeigt die App als Karte „Heute automatisch erledigt“ / „Wartet auf dich“ im Netz-Cockpit, in der Karte Kommunikation und in der Karte Ressourcen.", programmiert: true, quelle: "src/modules/tagesbericht/netzCockpit.js:293" },
    "ap.ln": { satz: "Die Domäne LN steht in der Liste der acht Domänen des Autopiloten, ihr Schalter ist in der Produktion aus. Ein eigener Autopilot für LN ist in der App nicht gebaut: hier handelt der Zwilling nicht allein.", programmiert: false, quelle: "src/lib/autopilot/autopilot.js:12" },
    // ---- simulateur, événements ----
    "sim.ereignisse": { satz: "Die App hat einen gemeinsamen Simulator: ein Eingang, eine Ergebnisform (heute / simuliert), für Frist, Vertretung, Ausfall, Plan einer Baustelle, Ausfall eines Ablaufs, Fahrgemeinschaft, Einstellung testen, Gemischt, Ereignis und Ersatz.", programmiert: true, quelle: "src/modules/zwillingRegler/leitstand/simulator.js:28" },
    "uw.kopie": { satz: "Der gemeinsame Simulator rechnet auf einer Kopie des Plans (simKopie): Ausfälle, Fahrgemeinschaft, neue Baustellen und die anderen Sorten. Nichts wird in den Betrieb geschrieben.", programmiert: true, quelle: "src/modules/zwillingRegler/leitstand/simulator.js:134" },
    "kette.konzept": { satz: "Beim Ereignis legt der Server den passenden Ablauf vor: neuer Auftrag → neue Baustelle, Baustellenende, Aufnahme → Neueinstellung, Nachweis läuft ab, Ausfall → Ersatz; „LN abgelehnt“ meldet Schritt 4 von „Leistungsnachweis: Anforderung bis Eingang“.", programmiert: true, quelle: "supabase/migrations/20261213661000_n3_ereignis_start.sql:19" },
    "rk.vorsteuerung": { satz: "Das Vorsignal leuchtet, bevor das Ist abweicht: Vorwarnung, wenn eine Frist heute oder morgen fällt; drei Ersatz-Optionen bei einem Ausfall; Bedingungen 28 Tage im Voraus; dazu die Karte „vom Fakt zur Prognose“: die teuerste Ausnahme dieser Woche, gemessen auf den Schichten der nächsten Woche.", quelle: "src/modules/zwillingRegler/q6/prognose.js:16" },
    "motor.uhr": { satz: "Der Motor des Servers läuft alle 15 Minuten: Daueraufträge, Erinnerungen und Autopiloten. Die Uhr steht als Tabelle im Server (zwilling_autopilot_uhr).", quelle: "supabase/migrations/20261214120600 (Zeile 45)" },
    // ---- capacités du Zwilling ----
    "faehig.5": { name: "Fähigkeit · Auffälliges erkennen", satz: "Auffälliges erkennen: in der App mit 12 Verhalten gebaut, zum Beispiel geplante Stunden je Baustelle und Person gegen die letzten 8 Wochen, Abgleich der Durchführung, Abgleich des Zeitbefunds.", programmiert: true, quelle: "src/modules/zwillingRegler/verhalten/faehigkeiten.js:27" },
    "grenze.4": { name: "Auffälliges erkennen", satz: "Auffälliges erkennen ist gebaut (12 Verhalten in der Matrix der Fähigkeiten).", programmiert: true, quelle: "src/modules/zwillingRegler/verhalten/faehigkeiten.js:27" },
    "faehig.8": { satz: "Optimieren: in der App mit 4 Verhalten gebaut (Fahrgemeinschaft mit den wenigsten Kilometern, drei Ersatz-Vorschläge nach Wirkung, Stundenkette im Cockpit, Ersatz bei Abwesenheit). Ein Optimierer, der Ersatz, Fahrt, Bett und Fahrzeug zusammen rechnet, ist nicht gebaut.", programmiert: true, quelle: "src/modules/zwillingRegler/verhalten/faehigkeiten.js:30" },
    "grenze.5": { satz: "Bester Ersatz, Fahrt, Bett und Fahrzeug zusammen gerechnet: nicht gebaut. Einzeln optimiert die App schon (4 Verhalten).", quelle: "src/modules/zwillingRegler/verhalten/faehigkeiten.js:30" },
    "schritt.2": { satz: "Schritt 2 der Umsetzung: Ein Zustand für alle Module. Gebaut und eingeschaltet: alle Schirme lesen dieselbe Liste.", programmiert: true, quelle: "src/modules/zwillingRegler/conceptReste/EinZustand.jsx:2" },
    "grenze.1": { satz: "Jede Abweichung, die ihre Schicht nennt, wird in Stunden übersetzt (am Plan gemessen, je Fakt abgelegt, eine Schicht zählt nur einmal). Nur ein Fakt ohne Schicht zählt in Fällen statt in Stunden.", programmiert: true, quelle: "src/modules/zwillingRegler/messung/laden.js:33" },
    "phase.spaeter": { satz: "Noch nicht gebaut: ein Optimierer für Ersatz, Fahrt, Bett und Fahrzeug zusammen. Gebaut sind dagegen: der gemeinsame Simulator und die belegte Wirkung eines Hebels (vorher / nachher gemessen).", quelle: "src/lib/hotfixHebelBeleg1215.js:116" },
    // ---- délais ----
    "frist.portee": { satz: "Drei Ringe: Firma (außen), Projekt, Profil (innen). Die genaueste Frist gewinnt: Profil vor Projekt vor Firma. In der Produktion eingeschaltet.", quelle: "src/modules/zwillingRegler/leitstand/fristenWirken.js:66" },
    "frist.relance": { satz: "Erinnerungen: die Bestätigung nach 1 und 3 Tagen; das Netz nach 1, 2, 3 und 5 Werktagen bis zur Geschäftsführung; eine fehlende AU nach 3, 7 und 14 Tagen. Die AU-Stufen sind feste Werte im Modul Abwesenheit, nicht im Regler einstellbar.", quelle: "src/modules/abwesenheit/logic.js:342" },
    // ---- la chaîne des heures ----
    "zeit.v.unternehmen": { satz: "Das Unternehmen regelt das Gesamt-Ziel Monat für Monat. Die App rechnet das Monats-Tempo bis zum letzten gemessenen Bahnhof und sagt dazu, bis wohin gemessen ist.", quelle: "src/modules/zwillingRegler/q5t7/tempo.js:65" },
    "kachel.luecke": { name: "Kachel 1 · Stunden zu prüfen", satz: "So heißt die Kachel in der App: „Stunden zu prüfen“ — beauftragte Stunden, die noch nicht bis zum Ende der Kette gekommen sind. In der Übungswelt: 69 Std.", quelle: "src/lib/hotfixPruefenStattVerlust1215.js:153" },
    "kachel.engpass": { name: "Kachel 2 · Hier hängt es gerade", satz: "So heißt die Kachel in der App: „Hier hängt es gerade“, mit dem Fuß „X Std. unter dem Soll von …“. In der Übungswelt: Bestätigt, 69 Std. unter dem Ziel.", quelle: "src/modules/zwillingRegler/premium/kachelHf1214.jsx:22" },
    "kachel.bedingungen": { name: "Kachel 3 · Was die Arbeit blockiert", satz: "So heißt die Kachel in der App: „Was die Arbeit blockiert“ — offene Bedingungen. Kraftstoff zählt in Stunden, sobald der Fakt seine Schicht nennt; System hat die Regel „Konto fehlt“ und zählt ebenfalls in Stunden.", quelle: "src/modules/zwillingRegler/stundenKette.js:275" },
    "kachel.ausnahmen": { name: "Kachel 4 · Sonderfälle mit Handlungsbedarf", satz: "So heißt die Kachel in der App: „Sonderfälle mit Handlungsbedarf“. Die Übungswelt hat keine Fallliste: „nicht gelesen“, keine falsche Null.", quelle: "src/modules/zwillingRegler/premium/kachelHf1214.jsx:22" },
    "soll.rang.2": { satz: "Rang 2 für das Ziel eines Bahnhofs ist der LN-Versandtermin des Projekts und gilt nur für Bahnhof 5 (Nachgewiesen); ohne Termin gilt die Frist von 3 Werktagen. Der Vertrag (LV) betrifft Bahnhof 1, nicht das Ziel der Bahnhöfe 2 bis 7.", quelle: "src/modules/zwillingRegler/q1Konzept/q1Konzept.js:254" },
  };
  // les quatre « Verlust vor … » : en production on dit « weniger als », jamais « verloren »
  for (const [n, vor] of [[2, "Beauftragt"], [3, "Geplant"], [4, "Bestätigt"], [5, "Durchgeführt"]]) K[`luecke.g${n}`] = { wort: [[/hier fallen die Stunden heraus, die/, "hier fehlen die Stunden, die"], [/Die Zahl ist ([\d,.]+ Std\.) zu prüfen Korrektur 13 in der Produktion:/, "Die App nennt sie „$1 zu prüfen“:"], [/gehen (.*?) verloren, die/, "fehlen $1, die"], [/gehen (.*?) verloren/, "sind es $1 weniger als bei „" + vor + "“"], [/^Verlust vor/, "Weniger vor"]], quelle: "src/lib/hotfixPruefenStattVerlust1215.js:153" };
  // les corrections livrées en production (clé « an » sur la carte du 15.12.) : plus jamais « offen »
  const GELIEFERT = { 7: "hotfix:abdeckung_nenner_1215", 8: "hotfix:lesbar_1215", 10: "hotfix:hebel_beleg_1215", 13: "hotfix:pruefen_statt_verlust_1215", 14: "hotfix:periode_jeton_1215", 15: "hotfix:ruhe_wochengrenze_1215" };
  const korrWort = (t) => String(t || "").replace(/\(?Korrektur (\d+) (offen|teilweise|in Arbeit)\)?/g, (m, n) => (GELIEFERT[n] ? `Korrektur ${n} in der Produktion` : m)).replace(/wird korrigiert \(Korrektur (\d+)\)/g, (m, n) => (GELIEFERT[n] ? `Korrektur ${n} in der Produktion` : m));
  // les 38 assistants : leur fichier existe dans l'app ; ce qui manque est leur raccord au Zwilling, pas le code
  const ASSISTENT = { satz: (r) => String(r.satz || "").replace(/\s*(—\s*noch nicht programmiert\.|Noch nicht gebaut\.)\s*$/, "").replace(/\s*—\s*darum gestrichelt\./, ".") + " Der Assistent ist in der App gebaut; noch nicht gebaut ist seine Verbindung mit dem Zwilling.", quelle: "Prüfung: jede genannte Datei existiert in der App (befund-regelkreis Nr. 36)" };
  return function korrigieren(id, r) {
    if (!r) return r; const k = K[id];
    let x = r;
    if (/^as\./.test(id) && (r.programmiert === false || /Noch nicht gebaut\.\s*$/.test(r.satz || "")) && r.datei) x = { ...x, satz: ASSISTENT.satz(r), programmiert: true, korrektur: ASSISTENT.quelle };
    if (/Korrektur \d+/.test(x.satz || "")) x = { ...x, satz: korrWort(x.satz) };
    if (!k) return x;
    x = { ...x, korrektur: k.quelle };
    if (k.name) x.name = k.name;
    if (k.satz) x.satz = k.satz;
    if (k.programmiert !== undefined) x.programmiert = k.programmiert;
    if (k.wort) { k.wort.forEach(([re, w]) => { x.satz = String(x.satz || "").replace(re, w); x.name = String(x.name || "").replace(re, w); }); }
    return x;
  };
})();
