// ============================================================
//  VT2609 · LE DREHBUCH — jour par jour, profil par profil
//    node src/__tests__/vt2609/welt/drehbuch.mjs
//
//  Ce que les agents jouent sur le staging, chaque jour de la campagne : le
//  MOUVEMENT du sol (datensatz.json — Schichten, absences, Büro, Material,
//  Kraftstoff, Vorschüsse, Kfz-Kosten, Rechnungen), attribué au profil qui
//  pousse la porte dans la maison, plus la couche VIVANTE du cahier (BB bis :
//  LN, Anträge, Tausch, FG, Aufgaben, Ziele, Klärungen, Rechte, CAS, Offline,
//  Monatsabschluss, Diagnose). Le Drehbuch est écrit en Markdown lisible,
//  docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.md, et en JSON pour les agents,
//  docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json.
//
//  Ce fichier ne CALCULE rien : il range. L'oracle reste orakel.json.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const DATENSATZ = JSON.parse(readFileSync(new URL("./datensatz.json", import.meta.url), "utf8"));
const ZIEL = join(process.cwd(), "docs", "AUTOPILOT", "VT2609");
const TAGE = [];
for (let d = new Date(`${DATENSATZ.periode.von}T00:00:00`); ; d.setDate(d.getDate() + 1)) {
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  TAGE.push(iso);
  if (iso >= DATENSATZ.periode.bis) break;
}
const WOCHENTAG = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const jour = (iso) => WOCHENTAG[new Date(`${iso}T00:00:00`).getDay()];
const dd = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
const plusTage = (iso, n) => { const d = new Date(`${iso}T00:00:00`); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const imFenster = (iso) => (iso > DATENSATZ.periode.bis ? DATENSATZ.periode.bis : iso);
const ma = (id) => DATENSATZ.mitarbeiter.find((m) => m.id === id);
const bs = (key) => DATENSATZ.baustellen.find((b) => b.key === key);
const akt = (id) => (DATENSATZ.profile.find((p) => p.id === id) || {}).name || id;
/** La Pausenregel de la maison (lib/lohn.js) : 5 h → 30 min, 9 h → 45, 10 h → 60 — pour écrire l'heure de fin RÉELLE d'une Schicht justierbar. */
const pause = (brut) => (brut >= 600 ? 60 : brut >= 540 ? 45 : brut >= 300 ? 30 : 0);
const minuten = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
const hhmm = (min) => `${String(Math.floor((min % 1440) / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
const netto = (von, bis) => { let d = minuten(bis) - minuten(von); if (d < 0) d += 1440; return d - pause(d); };
const bisJustiert = (von, bis, delta) => {
  const ziel = netto(von, bis) + (+delta || 0);
  for (let brut = ziel; brut <= ziel + 180; brut++) if (brut - pause(brut) === ziel) return hhmm(minuten(von) + brut);
  return bis;
};

/** La couche VIVANTE du cahier (BB bis), par jour — ce que le sol ne pose pas et que les agents jouent. */
const LEBENDIG = {
  "2026-09-24": [
    ["master", "Diagnose D0 (baseline) rejouée après le semis ; contrôle des 29 comptes de test (15 Mitarbeiter, 14 profils) ; Rechte-Matrix relue"],
    ["gf", "Morgen-Digest ; 20 Ziele posés (Alle LN des Abschnitts 1 vollständig, keine kritische Schicht unbestätigt, keine Lohnfreigabe durch Dokumente blockiert, Tankbelege > 3 Tage, Material-Rückgaben klären, B04 Defizitmaßnahme…)"],
    ["teamleiter", "Les Ziele deviennent des Aufgaben : 14/14 comptes reçoivent une Aufgabe assignée, une System-Aufgabe et une Selbst-Aufgabe ; Organisation vorgeschlagen → akzeptiert"],
    ["einsatzleiter", "Le plan des trois Leistungsabschnitte est relu à l'écran (Kasten, heures, pauses, Material/Auto dans le plan) ; Bestätigungen de la semaine demandées ; Reminder"],
    ["lnb", "Les 7 slots LN de l'Abschnitt 1 ouverts (24. au 28.09.)"],
    ["mitarbeiter", "Check-in unterwegs / vor Ort / Feierabend ; ganze Woche bestätigen ; PSA vollständig ; première Krankmeldung SANS AU (M02) ; premiers Anträge : Urlaub, Fortbildung, Gespräch"],
    ["verwaltung", "Dossiers des quinze relus ; radar J-60 / J-30 / J-7 ; Schulung planifiée ; Urlaubskonto"],
  ],
  "2026-09-25": [
    ["mitarbeiter", "Deuxième Krankmeldung sans AU (M06) ; Anträge Vorschuss (M04, M07), Sonstiges, Tausch demandés (premier anneau ouvert)"],
    ["fahrgemeinschaft", "Premières Fahrten : Startpunkt = Unterkunft quand un lit est actif ; après confirmation, les adresses privées disparaissent, seul le Treffpunkt reste"],
    ["kraftstoff", "Multi-files, clientRequestId, brouillon persistant (M14, nr 32), refus « adresse invalide » (nr 28)"],
    ["gf", "Schwarzes Brett publié (cible, pièce jointe) ; gelesen & verstanden demandé"],
    ["projektmanager", "Soll des 7 Projekte relu ; premières Abweichungen surveillées"],
  ],
  "2026-09-26": [
    ["mitarbeiter", "Troisième Krankmeldung sans AU (M11) ; Chat groupe et privé, pièce jointe, édition < 30 min, suppression < 30 min"],
    ["kraftstoff", "Beleg inférieur → dette au Kraftstoff-Konto (nr 1, nr 6) ; la retenue se propose au Lohn (décision n°7 : jamais de Rückzahlung pour un écart de Beleg)"],
    ["material", "Rückgaben, Teilrückgabe, refus/photo, Vorschlag rueckgabe_faellig"],
  ],
  "2026-09-27": [
    ["einsatzleiter", "Dimanche (SZ) : Reminder de Bestätigung, stellvertretend pour une Schicht"],
    ["teamleiter", "Wochenbericht KW 39 ; Ziele ajustés ; Aufgabe blockiert → Eskalation"],
    ["lnb", "Tagesbericht / Wochenbericht LN"],
  ],
  "2026-09-28": [
    ["lnb", "Fin de l'Abschnitt 1 : 7 LN — états korrekt, digital, fehlt, falsch zugeordnet ; Klärung LN posée à l'Einsatzleitung"],
    ["mitarbeiter", "Premier anneau de Tausch accepté (Plan, Bestätigung, FG, Fuel, Durchführung, LN et Lohn bougent)"],
    ["material", "Nachbestellung ; Vorschlag nachbestellen ; Aushang"],
    ["master", "Diagnose : fin de l'acte 1 (intégrité)"],
    ["kraftstoff", "Tankbelege > 3 Tage : rappel"],
  ],
  "2026-09-29": [
    ["mitarbeiter", "Krank + Arbeit (M02, Klärung AH), UP + Schicht (M03), Tausch (M09), Unterkunft Problem, Baustellenproblem, Notfall 112 testé, Standort senden, GPS indisponible"],
    ["fuhrpark", "Panne B06 (Sprinter Nürnberg) : Ereignis, Kosten schätzen, Werkstatt, Rechnung à la Leitung"],
    // ⚠ CORRECTION POSEE, REGENERATION DIFFEREE — NE PAS RELANCER drehbuch.mjs
    // TANT QUE LA CAMPAGNE MESURE. Essayee le 13.09 a 16 h 17 : la regeneration
    // a fait tomber les pas joues de 1011 a 938 et cree 86 « non joues ». La
    // cause n'est pas ce texte-ci, c'est que les verdicts sont indexes par
    // `tag|profil|index` ou `index` est la POSITION du geste dans la liste du
    // profil : les sept dates de carburant corrigees le matin meme deplacent des
    // gestes d'un jour a l'autre, et tous les index qui suivent se decalent. Les
    // verdicts existent toujours, mais sous des identifiants devenus faux. Le
    // gain (un pas reparable) ne valait pas la perte (86 verdicts desindexes) :
    // JSON restaure, correction conservee ici pour la prochaine generation propre.
    //
    // 13.09.2026 — LE DREHBUCH NOMMAIT UN HOMME DONT LE FAIT N'EXISTE PAS ENCORE.
    // Ce geste est joué le 29.09 et exige le palier « ERINNERT · 3 TAGE » sur la
    // ligne de l'homme nommé. Or la Krankmeldung de M02 est datée du 30.09 —
    // LE LENDEMAIN. Zéro jour sans AU, donc aucun palier, et le pas ne pouvait pas
    // devenir vert. Compté sur le calendrier du monde au 29.09 : le SEUL homme qui
    // porte un arrêt antérieur est M10 (25.09, J+4) ; les quatorze autres sont soit
    // le jour même, soit après. Même forme que les sept dépenses de carburant
    // corrigées le même jour : le monde demandait un fait qu'il ne rendait pas
    // possible. On nomme donc l'homme que le sol porte vraiment.
    ["verwaltung", "Dokument M06 à J-7 → nicht planbar → Dokument anfordern ; AU J+3 relancée (M10)"],
    ["gf", "Droit kraftstoff retiré en session vivante : Annehmen refusé sans reload ; droit restauré, la même action passe (AQ)"],
    ["teamleiter", "Aufgabe blockiert ; Organisation zurücknehmen ; Prüfung aufheben"],
  ],
  "2026-09-30": [
    ["lohn", "Fin de mois : Büro de septembre contrôlé, Ist verrouillés ; Klärungen préparées"],
    ["material", "Verlust Werkzeugkoffer (B06), Funkgeräte (B04) ; Schaden ATWS-Set (B03) ; double scan < 10 s ; code inconnu ; caméra indisponible"],
    ["unterkunft", "Konflikt de Belegung, Auszug, Auszug zurücknehmen ; Problem Mitarbeiter"],
    ["mitarbeiter", "Startpunkt change ; Krank offline (M12), logout ; M13 login : la queue de M12 ne part jamais comme M13 ; F5 ; double clic"],
    ["master", "CAS : deux navigateurs, session A écrit, session B stale → aucun silent overwrite (Plan, Material, Fuel, Kosten, Unterkunft)"],
    ["verwaltung", "Dokument M06 EXPIRÉ (30.09) : nicht planbar, Lohnfreigabe bloquée ; PSA-Kosten saisis (§5 P)"],
  ],
  "2026-10-01": [
    ["lohn", "Monatswechsel : Lohn septembre, 15 paies ; les 15 Klärungen ouvertes (AH) ; 30 Nachweise ; AZK Vormonat → Aufbau → Abbau → NEU ; Vorschuss-Abzug d'octobre annoncé ; Freigabe bloquée par Pflichtdokument (M06) et par Klärung"],
    ["einsatzleiter", "Planungsassistent dans le monde perturbé (M02 Krank, M03 UP, M06 bloqué, M07 sans véhicule, M09 Tausch, M10 chargé) ; nuit de M03 et M14 ; Ersatzplanung"],
    ["fuhrpark", "TÜV du Kombi Saarbrücken expiré : Kraftstoff refuse (nr 29) ; Fahrzeug-Anfrage"],
    ["lohn", "Date d'effet d'un Lohnsatz au 01.10 (Konditionen) : Konditionen → Lohnberechnung → Nachweis → DATEV → Statistik"],
    ["master", "Diagnose : après Offline/CAS (synchro)"],
    ["statistiker", "Umlage du Statistiker saisie en « aufteilen » à quatre décimales ; les sept modes KOSTEN_WIRKUNG passés en revue"],
  ],
  "2026-10-02": [
    ["mitarbeiter", "05:30, M05 (Fahrer, FG driver, Schicht confirmée, véhicule, Unterkunft, Fuel payé, Material en main) envoie sa Krankmeldung : l'événement T5 du bloc BD, vingt maillons"],
    ["lohn", "Klärungen corrigées dans les modules source, Lohn recalculé ; double Freigabe refusée ; Freigabe zurücknehmen avec motif ; re-Freigabe ; DATEV septembre"],
    ["kraftstoff", "OCR faux (nr 7), Beleg illisible puis nachgereicht (nr 19), Beleg multiple (nr 4, 23), Tankbeleg direct Postfach, detach Zuordnung, Papierkorb, recover ; wording « unwiderruflich » comparé"],
    ["mitarbeiter", "Sakra change (Stammdaten) ; renouvellement du document de M06 : l'alerte de l'ancien se tait"],
    ["lnb", "LN-Klärung répondue ; Sakra angefordert"],
  ],
  "2026-10-03": [
    ["einsatzleiter", "Feiertag (FZ) : douze hommes au travail, Durchführung, nicht durchgeführt, Ausfall (M13, Klärung AH)"],
    ["lnb", "Fin de l'Abschnitt 2 : 7 LN — abgelehnt, deuxième refus, reopen, Sakra angefordert"],
    ["kraftstoff", "Confirmed shift obligatoire : refus (nr 30) ; Tankbelege > 3 Tage traités"],
    ["verwaltung", "AU J+7 relancée"],
  ],
  "2026-10-04": [
    ["lohn", "Monatsabschluss septembre : fermer ; corrections tentées sur Ist, Büro, Lohnabzug, Statistik Kosten, Rechnung Zeitraum, Unterkunft, Fuhrpark → 0 changement, 0 faux Verlauf, 0 notification ; rouvrir avec motif ; corriger ; recalcul ; Nachweise ; DATEV ; Statistik ; refermer"],
    ["master", "Diagnose : avant Lohnabschluss (lohn_cent)"],
    ["projektmanager", "Nachträge eingereicht (Stunden über Soll, zusätzliches Fahrzeug, Material über geplant…) → GF"],
    ["kraftstoff", "Offline sans km : refus (nr 31)"],
    ["teamleiter", "Wochenbericht KW 40"],
  ],
  "2026-10-05": [
    ["statistiker", "Defizit-Analyse B04 ; Simulation −1 000 € Fremdleistung et +2 500 € Mehrerlös sans toucher aux données réelles ; Entscheidung vorschlagen ; Wirtschafts-Regel 2 % vom Erlös (3 786 €) puis Haus-Standard restauré ; Kostenmodell ändern / Standard herstellen ; Sortierung, PeriodSwitch, PDF/Excel/CSV, DATEV Buchungen"],
    ["lnb", "B07 : la Rechnung storniert est essayée et REFUSÉE ; B05 : la Rechnung absente est rattachée (B05 cesse d'être unvollständig)"],
    ["verwaltung", "Austritt M15 : les cascades (Fuhrpark, Unterkunft, Material, FG) ; Personalakte, medizinisch / DSGVO, Archiv, Restore, Purge"],
    ["master", "Diagnose : après Austritt / Baustelle (dead refs)"],
    ["fuhrpark", "TÜV-Nachuntersuchung du Kombi Kaiserslautern ; Effizienz Fahrzeug ; Übergabe / Rücknahme avec Signatur, Kilometer, Tank, Zustand"],
  ],
  "2026-10-06": [
    ["gf", "La direction tranche B04 : la mesure est exécutée par le profil opérationnel et suivie ; Nachträge genehmigt"],
    ["lnb", "B07 : la bonne Rechnung est rattachée, B07 devient rentable ; le Nachtrag de B03 est facturé (RE-VT2609-9003-N1) → Statistik"],
    ["teamleiter", "Frist dépassée sur une Aufgabe ; Prüfung : Geprüft / Unzureichend → correction → Erledigt → nouvelle Prüfung ; Berichte archivés / restaurés / supprimés"],
    ["verwaltung", "Bestellung PSA livrée : stock ET Kostenposition ; « Lieferung zurücknehmen » défait exactement les deux"],
    ["unterkunft", "Zahlung, Teilzahlung, Restbetrag, Zahlung löschen/korrigieren ; Leerstand ; Monatsabschluss lock"],
  ],
  "2026-10-07": [
    ["lnb", "Fin de l'Abschnitt 3 : 7 LN — Klärung, akzeptiert, Rechnung zugeordnet ; les 21 cycles sont clos"],
    ["lohn", "Lohn octobre (partiel), 30 Nachweise, DATEV ; Nachweis-Füllgrad ≥ 85 % par homme ; Kraftstoff-Abzüge (110 €) et Vorschüsse (1 300 €) retenus"],
    ["statistiker", "Erlös 189 300 € reconstruit par la chaîne (Plan → LN → Rechnung → Leistungszeitraum → Zuordnung → Nachtrag) ; Finance Gate ; Kosten 130 830 € par sept sources"],
    ["verwaltung", "AU J+14 mesurée par le temps piloté"],
    ["master", "Gate Sweep des 604 portes × 11 contrôles ; registre de coverage des 191 pages ; cleanup par le manifeste VT2609-* ; Diagnose zero residue ; feuille de validation (Annexe B)"],
  ],
};

const tage = {};
for (const iso of TAGE) tage[iso] = { datum: iso, wochentag: jour(iso), gesten: [] };
const geste = (iso, profil, text, ref = null) => { if (tage[iso]) tage[iso].gesten.push({ profil, text, ref }); };

// — le MOUVEMENT du sol, attribué au profil qui pousse la porte
for (const [maId, kal] of Object.entries(DATENSATZ.kalender.mitarbeiter)) {
  const m = ma(maId);
  for (const s of kal.sonder) {
    const b = bs(s.baustelle);
    const bis = s.justierbar && +s.delta ? bisJustiert(s.von, s.bis, s.delta) : s.bis;
    geste(s.datum, "einsatzleiter", `Schicht ${m.testRolle} · ${b.name} · ${s.funktion} · ${s.von}-${bis}${s.fall ? " · " + s.fall : ""}${s.justierbar && +s.delta ? " · (Schicht justierbar : " + (s.delta > 0 ? "+" : "") + s.delta + " min nettes, l'heure de fin ci-dessus en tient compte)" : ""}`, { maId, baustelle: s.baustelle, von: s.von, bis });
    geste(s.datum, "mitarbeiter", `${m.testRolle} confirme sa Schicht (${b.key} ${s.von}-${bis}), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)`, { maId });
  }
  for (const g of kal.ausgleich) {
    const b = bs(g.baustelle);
    const bisA = bisJustiert(g.von, g.von, g.minuten);
    geste(g.datum, "einsatzleiter", `Schicht ${m.testRolle} · ${b.name} · ${g.funktion} · ${g.von}-${bisA} · Ausgleich dérivé, ${g.minuten} minutes nettes (cellule ${g.zelle})`, { maId, baustelle: g.baustelle, von: g.von, bis: bisA });
  }
  for (const a of kal.abwesenheit) {
    const typ = { krank: "Krankmeldung (AU)", urlaub: "Urlaubsantrag", up: "Sicherheitsunterweisung (UP)" }[a.typ];
    geste(a.von, "mitarbeiter", `${m.testRolle} : ${typ} du ${dd(a.von)}`, { maId });
    geste(a.von, a.typ === "up" ? "verwaltung" : "gf", a.typ === "up" ? `Schulung de ${m.testRolle} enregistrée (8 h)` : `${typ} de ${m.testRolle} : décision genehmigt`, { maId });
  }
  for (const b of kal.buero) geste(b.datum, "lohn", `Bürotag ${m.testRolle} ${b.von}-${b.bis}, saisi puis CONTRÔLÉ (bloc 15)`, { maId });
  for (const abz of m.abzuege || []) {
    if (abz.art === "vorschuss") {
      geste(abz.beantragtAm, "mitarbeiter", `${m.testRolle} demande un Vorschuss de ${abz.betrag} €`, { maId });
      geste(abz.beantragtAm, "gf", `Vorschuss de ${m.testRolle} (${abz.betrag} €) genehmigt`, { maId });
      geste(abz.abgezogenAm, "lohn", `Vorschuss de ${m.testRolle} (${abz.betrag} €) retenu sur ${abz.monat} (n°115)`, { maId });
    }
  }
}
for (const a of DATENSATZ.material.ausgaben) {
  const m = ma(a.maId); const b = bs(a.baustelle); const art = DATENSATZ.material.artikel.find((x) => x.id === a.artikelId);
  geste(a.datum, "material", `Ausgabe par QR : ${a.menge} × ${art.name} → ${b.name}, destinataire ${m.testRolle}`, { maId: a.maId });
  if (a.rueckgabe) geste(a.rueckgabe, "mitarbeiter", `${m.testRolle} rend ${a.menge} × ${art.name} (${b.key}), intact, photo ; le Material accepte`, { maId: a.maId });
  if (a.schaden) geste(a.schaden, "mitarbeiter", `${m.testRolle} rend ${a.menge} × ${art.name} (${b.key}) DEFEKT (Schaden), photo ; le Material accepte — la valeur est détruite`, { maId: a.maId });
  if (a.verlust) geste(a.verlust, "material", `Verlust : ${a.menge} × ${art.name} sur ${b.name}, porteur ${m.testRolle}, motif`, { maId: a.maId });
}
for (const k of DATENSATZ.kosten.filter((x) => x.quelle === "kraftstoff")) {
  const m = ma(k.maId); const b = bs(k.baustelle);
  if (k.entwurf) { geste(k.datum, "mitarbeiter", `${m.testRolle} : Kraftstoff-Anfrage nr ${k.nr} en BROUILLON, fermer/rouvrir l'app, jamais envoyée`, { maId: k.maId }); continue; }
  geste(k.datum, "einsatzleiter", `Kraftstoff-Anfrage nr ${k.nr} pour ${m.testRolle}, ${b.name}${k.refus ? "" : ", " + k.betrag + " €"} · ${k.fall}`, { maId: k.maId });
  if (k.refus) { geste(k.datum, "kraftstoff", `Anfrage nr ${k.nr} REFUSÉE : ${k.fall}`, { maId: k.maId }); continue; }
  geste(k.datum, "kraftstoff", `Anfrage nr ${k.nr} libérée : ${k.betrag} €`, { maId: k.maId });
  geste(imFenster(plusTage(k.datum, 1)), "mitarbeiter", `${m.testRolle} dépose le Tankbeleg de l'Anfrage nr ${k.nr} : ${k.beleg} €`, { maId: k.maId });
  geste(imFenster(plusTage(k.datum, 2)), "kraftstoff", `Beleg nr ${k.nr} contrôlé : ${k.beleg} €${k.beleg < k.betrag ? " (différence " + (k.betrag - k.beleg) + " €)" : ""}`, { maId: k.maId });
  if (k.lohnabzug) geste(imFenster(plusTage(k.datum, 3)), "kraftstoff", `Lohnabzug proposé pour ${m.testRolle} : ${k.lohnabzug} € ; le Lohn confirme`, { maId: k.maId });
  if (k.rueckzahlung) geste(imFenster(plusTage(k.datum, 3)), "kraftstoff", `Rückzahlung demandée à ${m.testRolle} : ${k.rueckzahlung} € ; erledigt (zurückgezahlt)`, { maId: k.maId });
}
for (const e of DATENSATZ.fuhrparkEreignisse) {
  const f = DATENSATZ.fahrzeuge.find((x) => x.id === e.fahrzeugId);
  geste(e.datum, "fuhrpark", `Ereignis ${e.typ} · ${f.kennzeichen} ${f.name} · ${e.beschreibung}${e.kosten ? " · " + e.kosten + " €" : ""}`);
}
for (const k of DATENSATZ.kfzKosten) {
  const f = DATENSATZ.fahrzeuge.find((x) => x.id === k.fahrzeugId); const b = bs(k.baustelle);
  geste(k.datum, "fuhrpark", `Kfz-Kosten ${k.art} · ${f.kennzeichen} · ${k.bezeichnung} · ${k.betrag} €`);
  geste(k.datum, "statistiker", `Affecte la position « ${k.bezeichnung} » (${k.betrag} €) à ${b.name}, manuell`);
}
for (const r of DATENSATZ.rechnungen.filter((x) => x.phase !== "A1")) {
  const b = bs(r.baustelle);
  geste(r.gestelltAm, "lnb", `Rechnung ${r.nr} (${r.betrag} €) rattachée à ${b.name}${r.nachtrag ? " — Nachtrag : " + r.nachtrag : ""}${r.hinweis ? " — " + r.hinweis : ""}`);
}
for (const [iso, liste] of Object.entries(LEBENDIG)) for (const [profil, text] of liste) geste(iso, profil, text);

// ------------------------------------------------------------
//  LES ÉQUIPES DE COVOITURAGE (ajout du 11.09.2026).
//
//  POURQUOI. Le profil `fahrgemeinschaft` n'avait qu'UNE ligne dans tout le
//  Drehbuch (le 25.09, en prose) : le covoiturage n'était donc jamais joué,
//  et son écran restait une promesse. Ces gestes-ci sont DÉRIVÉS DU SOL,
//  exactement comme les Schichten : rien n'est inventé, et un jour où le sol
//  ne réunit personne n'en reçoit aucun.
//
//  CE QUE L'APPLICATION APPELLE UNE ÉQUIPE (lu dans
//  src/modules/fahrgemeinschaft/logic.js#fgAnalyse avant d'écrire ici) :
//   ① une Baustelle et un jour ;
//   ② une grappe d'heures de 60 minutes d'AMPLITUDE depuis le premier départ
//      (`zeitGrappen`, tolérance FG_REGELN_STANDARD.zeitToleranzMin) ;
//   ③ un pot de départ commun. Dans ce monde la ville du domicile suffit à le
//      nommer : chacune des quatre Unterkünfte est dans la ville même des
//      hommes qu'elle héberge, si bien que « même ville » et « même porte »
//      désignent le même groupe. C'est l'app qui décide ensuite du point de
//      départ réel (§5C : l'Unterkunft active prime sur le domicile) ;
//   ④ quelqu'un du groupe au volant : une voiture de service attribuée
//      (`fahrzeugZuordnung`) dont le TÜV tient encore LE JOUR DU TRAJET —
//      la règle du Fuhrpark, au jour où la voiture roule ;
//   ⑤ personne dans deux équipages le même jour (règles 9/10 du module).
//  À capacité égale l'app préfère la plus grande voiture : le bus (8 places)
//  avant la voiture (4). Le conducteur nommé ici est donc celui que l'analyse
//  proposera, sauf si le Fuhrpark a immobilisé sa voiture entre-temps — la
//  recette lit alors ce que l'écran propose et le dit.
//
//  UN ÉQUIPAGE PAR JOUR SIGNALE UN PROBLÈME. §13 : « le refus n'annule jamais
//  la Schicht, seulement la Fahrgemeinschaft ». Le dernier passager du dernier
//  équipage d'une journée qui en compte au moins trois le joue, pour que ce
//  chemin-là existe aussi dans la campagne sans dissoudre tous les autres.
//
//  ILS SONT ÉCRITS EN DERNIER, donc en fin de liste du profil : les index des
//  gestes déjà présents ne bougent pas d'un cran.
// ------------------------------------------------------------
const SITZE_FG = { bus: 8, auto: 4 };
const FZ_VON_MA = Object.fromEntries((DATENSATZ.fahrzeugZuordnung || [])
  .map((z) => [z.maId, DATENSATZ.fahrzeuge.find((f) => f.id === z.fahrzeugId)]).filter(([, f]) => f));
/** La ville d'une adresse « Rue 5, 64293 Darmstadt » — le nom du pot de départ. */
const ortVonAdresse = (adr) => { const m = String(adr || "").match(/\b\d{5}\s+(.+)$/); return m ? m[1].trim() : ""; };
/** Le TÜV tient-il le jour du trajet ? (fuhrpark/logic.js#fahrzeugNutzungssperre) */
const tuevHaelt = (fz, iso) => !fz || !fz.tuevBis || iso <= fz.tuevBis;

/** Toutes les lignes de plan du sol, par jour : { maId, baustelle, von }. */
const planJeTag = {};
for (const [maId, kal] of Object.entries(DATENSATZ.kalender.mitarbeiter)) {
  for (const s of kal.sonder) (planJeTag[s.datum] ||= []).push({ maId, baustelle: s.baustelle, von: s.von });
  for (const g of kal.ausgleich) (planJeTag[g.datum] ||= []).push({ maId, baustelle: g.baustelle, von: g.von });
}

for (const iso of TAGE) {
  const linien = planJeTag[iso] || [];
  if (!linien.length) continue;
  const schonUnterwegs = new Set();       // règles 9/10 : un homme, un équipage
  const equipes = [];
  const keys = [...new Set(linien.map((l) => l.baustelle))].sort();
  for (const key of keys) {
    // une ligne par personne : le début le plus TÔT fait foi (il décide du départ)
    const jePerson = new Map();
    for (const l of linien.filter((x) => x.baustelle === key)) {
      const alt = jePerson.get(l.maId);
      if (!alt || minuten(l.von) < minuten(alt.von)) jePerson.set(l.maId, l);
    }
    const sortiert = [...jePerson.values()].sort((a, b) => minuten(a.von) - minuten(b.von));
    const grappen = [];
    for (const p of sortiert) {
      const g = grappen[grappen.length - 1];
      if (!g || minuten(p.von) - g.start > 60) grappen.push({ start: minuten(p.von), leute: [p] });
      else g.leute.push(p);
    }
    for (const gr of grappen) {
      const toepfe = new Map();
      for (const p of gr.leute) {
        const o = ortVonAdresse(ma(p.maId).startpunkt);
        if (!toepfe.has(o)) toepfe.set(o, []);
        toepfe.get(o).push(p);
      }
      for (const [ort, topf] of toepfe) {
        const frei = topf.filter((p) => !schonUnterwegs.has(p.maId));
        if (frei.length < 2) continue;
        const kandidaten = frei.map((p) => ({ p, fz: FZ_VON_MA[p.maId] }))
          .filter((k) => k.fz && tuevHaelt(k.fz, iso))
          .sort((a, b) => (SITZE_FG[b.fz.typ] || 4) - (SITZE_FG[a.fz.typ] || 4));
        if (!kandidaten.length) continue;
        const fahrer = kandidaten[0];
        const mitfahrer = frei.filter((p) => p !== fahrer.p).slice(0, SITZE_FG[fahrer.fz.typ] || 4);
        if (!mitfahrer.length) continue;
        for (const p of [fahrer.p, ...mitfahrer]) schonUnterwegs.add(p.maId);
        equipes.push({ baustelle: key, uhrzeit: fahrer.p.von, ort,
          fahrer: ma(fahrer.p.maId).testRolle, kennzeichen: fahrer.fz.kennzeichen,
          mitfahrer: mitfahrer.map((p) => ma(p.maId).testRolle) });
      }
    }
  }
  equipes.forEach((e, i) => {
    const melder = (equipes.length >= 3 && i === equipes.length - 1)
      ? ` · Problem : ${e.mitfahrer[e.mitfahrer.length - 1]} meldet` : "";
    geste(iso, "fahrgemeinschaft",
      `Fahrgemeinschaft ${bs(e.baustelle).name} · ${e.uhrzeit} · Fahrer ${e.fahrer} (${e.kennzeichen})`
      + ` · Mitfahrer ${e.mitfahrer.join(", ")} · Treffpunkt Sammelplatz VT2609 ${e.ort}${melder}`,
      { baustelle: e.baustelle, uhrzeit: e.uhrzeit });
  });
}

// ------------------------------------------------------------
//  LE CHAT D'ÉQUIPE (11.09.2026, mission chat de campagne) — un geste de
//  chat par JOUR OUVRÉ (lundi à samedi ; jamais le dimanche) où le monde
//  porte au moins un Kasten à plusieurs hommes ce jour-là.
//
//  POURQUOI. Le Drehbuch ne nommait qu'UNE ligne de chat, compacte et sans
//  `ref` (26.09, mitarbeiter : « Troisième Krankmeldung sans AU (M11) ; Chat
//  groupe et privé, pièce jointe, édition < 30 min, suppression < 30 min »),
//  qui mêle un tout autre fait (une Krankmeldung) et ne désigne ni équipe ni
//  Baustelle exploitables par un texte régulier : elle reste « frei », jouée
//  à la main, INTACTE — ces gestes-ci s'y ajoutent, ils ne la remplacent pas.
//
//  L'ÉQUIPE CHOISIE, PAR JOUR : le plus grand Kasten à plusieurs hommes de la
//  journée (même Baustelle, mêmes heures — dérivé du sol exactement comme
//  rz-el-schicht le fait à l'écran, jamais deviné) ; « l'homme » et « le
//  collègue » du texte sont les deux premiers de cette équipe. Quatre jours
//  de la fenêtre (29.09, 02.10, 05.10, 07.10) ne portent AUCUN Kasten à
//  plusieurs hommes : aucun geste n'y est ajouté — un chat d'équipe sans
//  équipe ne se fabrique pas (REZEPTE.md §7, décision n°10 : « le sol du
//  monde fait foi »).
//
//  ILS SONT ÉCRITS EN DERNIER, en fin de liste du profil mitarbeiter : les
//  index des gestes déjà présents ne bougent pas d'un cran (même règle que
//  les équipes de covoiturage ci-dessus).
// ------------------------------------------------------------
const CHAT_TEAM_GESTEN = [
  { datum: "2026-09-24", baustelle: "B05", von: "06:00", bis: "18:00", homme: "m01", kollege: "m02" },
  { datum: "2026-09-25", baustelle: "B06", von: "13:00", bis: "19:00", homme: "m07", kollege: "m14" },
  { datum: "2026-09-26", baustelle: "B06", von: "06:00", bis: "17:45", homme: "m07", kollege: "m14" },
  { datum: "2026-09-28", baustelle: "B01", von: "06:00", bis: "18:00", homme: "m01", kollege: "m03" },
  { datum: "2026-09-30", baustelle: "B07", von: "06:00", bis: "18:00", homme: "m04", kollege: "m05" },
  { datum: "2026-10-01", baustelle: "B05", von: "13:00", bis: "19:00", homme: "m01", kollege: "m02" },
  { datum: "2026-10-03", baustelle: "B06", von: "06:00", bis: "18:00", homme: "m07", kollege: "m14" },
  { datum: "2026-10-06", baustelle: "B04", von: "06:00", bis: "18:00", homme: "m12", kollege: "m13" },
];
for (const c of CHAT_TEAM_GESTEN) {
  const h = ma(c.homme), k = ma(c.kollege);
  geste(c.datum, "mitarbeiter",
    `${h.testRolle} écrit au chat d'équipe (${c.baustelle} ${c.von}-${c.bis}) avec ${k.testRolle} : message de groupe relu et répondu, message privé et pièce jointe relus, édition et suppression sous 30 min, édition refusée au-delà`,
    { maId: c.homme, baustelle: c.baustelle, von: c.von, bis: c.bis, kollegeId: c.kollege });
}

// — l'écriture
const ORDNUNG = ["master", "gf", "teamleiter", "einsatzleiter", "lohn", "verwaltung", "material", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft", "statistiker", "lnb", "projektmanager", "mitarbeiter"];
const akt1 = DATENSATZ.phasen;
const akteVon = (iso) => (akt1.find((p) => iso >= p.von && iso <= p.bis) || {}).name || "";
let md = `# VT2609 : le Drehbuch des 14 jours, jour par jour et profil par profil\n\nGénéré le ${new Date().toISOString().slice(0, 10)} par \`src/__tests__/vt2609/welt/drehbuch.mjs\` depuis le sol (\`datensatz.json\`) et le cahier (\`CAHIER-V10-14-TAGE.md\`, bloc BB bis). Chaque ligne est un geste à jouer sur l'application par le profil nommé ; l'oracle qui juge le résultat est \`orakel.json\`.\n\n`;
md += `Le J0 (23.09.) est le semis : le stock du monde (Stammdaten des quinze, dossiers, véhicules, logements, inventaire, coûts saisis, six Rechnungen) est versé sur le staging, les 29 comptes de test sont créés, la Diagnose D0 est prise.\n\n`;
const json = { erzeugt: new Date().toISOString().slice(0, 10), runId: DATENSATZ.runId, periode: DATENSATZ.periode, tage: [] };
for (const iso of TAGE) {
  const t = tage[iso];
  md += `## ${dd(iso)} (${t.wochentag}) · acte ${akteVon(iso)}\n\n`;
  const jt = { datum: iso, wochentag: t.wochentag, akt: akteVon(iso), profile: {} };
  for (const profil of ORDNUNG) {
    const g = t.gesten.filter((x) => x.profil === profil);
    if (!g.length) continue;
    md += `### ${akt(profil)}\n\n`;
    g.forEach((x, i) => { md += `${i + 1}. ${x.text}\n`; });
    md += "\n";
    jt.profile[profil] = g.map((x) => ({ text: x.text, ref: x.ref }));
  }
  json.tage.push(jt);
}
mkdirSync(ZIEL, { recursive: true });
writeFileSync(join(ZIEL, "DREHBUCH-14-TAGE.md"), md);
writeFileSync(join(ZIEL, "DREHBUCH-14-TAGE.json"), JSON.stringify(json, null, 1) + "\n");
const n = json.tage.reduce((s, t) => s + Object.values(t.profile).reduce((u, g) => u + g.length, 0), 0);
console.log(`VT2609 · Drehbuch écrit — ${TAGE.length} jours, ${n} gestes (${ZIEL})`);
