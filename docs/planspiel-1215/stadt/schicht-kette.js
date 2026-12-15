// ============================================================
//  Planspiel 1215 · Stadt 3D — Quartier KETTE (z 16..42).
//  Die Kette der Stunde (7 Bahnhöfe, Verlust-Schluchten, Becken der Lücke, LV-Speicher), die Baustellen,
//  die 8 Bedingungen auf dem Gleis „28 Tage“, die 10 Handlungsketten als Dossier-Züge mit Mautschranken,
//  das Viertel der 15 Profile (+ Mitarbeiter, Sakra, Cockpit) mit Ziel-Schleife, Hebeln und Vertretung.
//  Contrat : stadt/AGENTEN.md. Aucun chiffre métier calculé ici : tout vient de l'adaptateur (Übungswelt, erfunden).
//  Tables de code reprises telles quelles (lecture seule) et citées : STARTWERTE (stundenKette.js), LN_STUFEN
//  (kettePremium/wahrheit.js), REGEL_GLIED (q1Konzept.js), KETTEN_DEFINITIONEN (lib/ketten/*), VERTRETUNG_VORSCHLAG.
// ============================================================
(() => {
  const Z = window.ZS;
  const esc = Z.esc;

  // ---------- tables de code (copiées, citées) ----------
  const GX = [10, 24, 38, 52, 66, 80, 94];           // x des 7 Bahnhöfe
  const ZL = 22;                                      // z de la grande ligne
  // stundenKette.js:169 — STARTWERTE (Rang 6 « Startwert »)
  const STARTWERTE = { 2: 1, 3: 0.97, 4: 0.97, 5: 0.95, 6: 0.95, 7: 0.95 };
  // kettePremium/wahrheit.js:214 — LN_STUFEN
  const LN_STUFEN = [["akzeptiert", "Rücklauf geprüft"], ["unterschrieben", "Rücklauf da, zu prüfen"], ["versendet", "Versendet, Rücklauf ausstehend"], ["freigegeben", "Freigegeben, nicht versendet"], ["buero", "Büro unterschrieben, nicht freigegeben"], ["vorbereitet", "Vorbereitet"], ["korrektur", "In Korrektur"], ["abgelehnt", "Abgelehnt"], ["ohne", "Ohne LN-Dokument"]];
  // q1Konzept/q1Konzept.js:42 — REGEL_GLIED (welches Glied eine Regel freigibt)
  const REGEL_GLIED = { schicht_problem: 2, ma_nicht_planbar: 2, abwesenheit_offen: 2, pflicht_vor_einsatz: 2, nachweis_laeuft_ab: 2, unterkunft_fehlt: 2, fahrt_nach_planaenderung: 2, material_nicht_bereit: 2, fahrzeug_tuev_laeuft_ab: 2, fuehrerschein_laeuft_ab: 2, schicht_unbestaetigt: 3, konto_fehlt: 3, einweisung_fehlt: 4, ln_fehlt: 5, ln_abgelehnt: 5, lv_alarm: 7 };
  const SOLL_RANG = ["Leitung", "Vertrag", "Fristen", "Gesamt-Soll", "Historie", "Startwert"];
  // Glied → Profil, das es hält (stundenKette.js:GLIEDER)
  const GLIED_KEY = { bestellt: 1, beauftragt: 1, geplant: 2, bestaetigt: 3, durchgefuehrt: 4, nachgewiesen: 5, freigegeben: 6, bilanz: 7 };
  const BED_KEY = { person: "person_regel", einweisung: "einweisung", fahrzeug: "fahrzeug", fahrt: "fahrt", unterkunft: "unterkunft", material: "material", kraftstoff: "kraftstoff", system: "system" };
  // vertretungVorschlag.js:16 — VERTRETUNG_VORSCHLAG
  const VERTRETUNG = { master: "chefin", chefin: "teamleiter", teamleiter: "einsatzleiter", einsatzleiter: "teamleiter", statistiker: "projektmanager", kraftstoff: "fuhrpark", fuhrpark: "kraftstoff", verwaltung: "qm", lohn: "chefin", material: "fuhrpark", lnb: "projektmanager", projektmanager: "lnb", unterkunft: "fahrgemeinschaft", fahrgemeinschaft: "unterkunft", qm: "verwaltung" };
  // Handlungsketten (src/lib/ketten/*.js, KETTEN_DEFINITIONEN) : Schritt = [code, Träger, Tor (bestehende Tür), Zusatz]
  // zusatz : k = Kernschritt, u = nicht umkehrbar (Grund), o = „ohne Tür“
  const KETTEN = [
    { code: "neuer_auftrag", name: "Neuer Auftrag", datei: "src/lib/ketten/neuerAuftrag.js", start: "Akte · „Baustelle aus dem Auftrag anlegen“", schirm: ["Projekte › Akte", "/projekte", "src/modules/projekte/components/AkteAnsicht.jsx"], glieder: ["g1", "g2"], bed: ["bed.material", "bed.unterkunft", "bed.einweisung"], schritte: [
      ["baustelle_anlegen", "einsatzleiter", "Wochenplan · Neue Baustelle", { k: 1 }], ["machbarkeit_entscheiden", "projektmanager", "lib/zwilling/machbarkeit.js#machbarkeit"], ["posten_eroeffnen", "einsatzleiter", "planungRepository.writeWeekZusammengefuehrt"], ["material_planen", "material", "Wochenplan · Material des Kastens"], ["unterkunft_pruefen", "unterkunft", "unterkunftRepository.kandidatHinzufuegen"], ["einweisung_vorbereiten", "einsatzleiter", "Schicht-Detail · Einweisung"]] },
    { code: "abwesenheit", name: "Abwesenheit · Ersatz", datei: "src/lib/ketten/abwesenheit.js", start: "Wochenplan / Abwesenheiten · „Ersatz vorbereiten“", schirm: ["Wochenplan › Ersatz vorbereiten", "/plan", "src/modules/ketten/components/ErsatzKetteHost.jsx"], glieder: ["g2", "g3"], bed: ["bed.fahrt", "bed.unterkunft"], schritte: [
      ["plan_ersetzen", "einsatzleiter", "planungRepository.writeWeekZusammengefuehrt", { k: 1 }], ["bestaetigung_anfordern", "einsatzleiter", "notificationsRepository.sende"], ["informationen", "einsatzleiter", "notificationsRepository.sendeAlle", { u: "eine gesendete Nachricht wird nicht gelöscht" }], ["dokumente_pruefen", "einsatzleiter", "dokumentAblage.nachfuehren", { u: "eine neue Dokumentversion bleibt" }], ["unterkunft_fahrt", "unterkunft", "todoRepository.todoSpeichern → unterkunftRepository.zuordnen / Fahrgemeinschaft"], ["kundeninformation", "teamleiter", "todoRepository.todoSpeichern → dokumentAblage.versenden", { u: "was beim Kunden ankommt, kommt nicht zurück (Ziel-Tür)" }]] },
    { code: "aufnahme", name: "Aufnahme", datei: "src/lib/ketten/aufnahme.js", start: "Verwaltung · „Aufnahme starten“", schirm: ["Verwaltung › Dokumente & Scheine", "/dokumente", "src/modules/verwaltung/components/VerwaltungBereich.jsx"], glieder: ["g2"], bed: ["bed.person_regel", "bed.system", "bed.einweisung"], schritte: [
      ["stammdaten_anlegen", "verwaltung", "Stammdaten · Mitarbeiter", { k: 1 }], ["pflichtdokumente_einholen", "verwaltung", "verwaltungRepository · Dokumente & Scheine"], ["unterweisungen_zuweisen", "verwaltung", "verwaltungRepository.schulungSpeichern"], ["konto_einladen", "master", "admin-accounts (darfMitarbeiterEinladen)", { u: "eine Einladung ist verschickt (Ziel-Tür)" }], ["planbar_pruefen", "einsatzleiter", "modules/verwaltung/logic.js#maPlanbar"]] },
    { code: "baustellenende", name: "Baustellenende", datei: "src/lib/ketten/baustellenende.js", start: "Akte · „Abschluss der Baustelle vorbereiten“", schirm: ["Projekte › Akte", "/projekte", "src/modules/projekte/components/AkteAnsicht.jsx"], glieder: ["g5", "g7"], bed: ["bed.material", "bed.unterkunft"], schritte: [
      ["ln_abschliessen", "lnb", "LN-Postfach", { k: 1 }], ["material_zuruecknehmen", "material", "materialRepository.rueckgabe"], ["unterkunft_beenden", "unterkunft", "unterkunftRepository"], ["unterlagen_nachfordern", "verwaltung", "verwaltungRepository"], ["abschluss_vorbereiten", "teamleiter", "Akte"]] },
    { code: "ersatz_schichten", name: "Ersatz für Schichten", datei: "src/lib/ketten/erneuerung.js", start: "Lage · Vorschlag bei Fristablauf", schluessel: "smart.vorschau_kette", schirm: ["Lage › Ketten · Vorschläge", "/lage", "src/modules/ketten/components/ErneuerungVorschlaege.jsx"], glieder: ["g2", "g3"], bed: ["bed.person_regel"], schritte: [
      ["ersatz_schichten_suchen", "einsatzleiter", "Wochenplan · Planungsassistent", { k: 1 }], ["ersatz_nachweis_pruefen", "verwaltung", "verwaltungRepository · Dokumente & Scheine"]] },
    { code: "erneuerung_nachweis", name: "Erneuerung Nachweis", datei: "src/lib/ketten/erneuerung.js", start: "Lage · Nachweis läuft in 30 Tagen ab", schluessel: "smart.vorschau_kette", schirm: ["Lage › Ketten · Vorschläge", "/lage", "src/modules/ketten/components/ErneuerungVorschlaege.jsx"], glieder: ["g2"], bed: ["bed.person_regel"], schritte: [
      ["nachweis_erneuern", "verwaltung", "verwaltungRepository · Dokumente & Scheine", { k: 1 }], ["nachweis_einsaetze_sichern", "einsatzleiter", "Wochenplan · Schicht"]] },
    { code: "erneuerung_tuev", name: "Erneuerung TÜV", datei: "src/lib/ketten/erneuerung.js", start: "Lage · TÜV läuft in 30 Tagen ab", schluessel: "smart.vorschau_kette", schirm: ["Lage › Ketten · Vorschläge", "/lage", "src/modules/ketten/components/ErneuerungVorschlaege.jsx"], glieder: ["g2"], bed: ["bed.fahrzeug"], schritte: [
      ["tuev_erneuern", "fuhrpark", "Fuhrpark · TÜV & Wartung", { k: 1 }], ["tuev_einsaetze_sichern", "einsatzleiter", "Wochenplan · Schicht"]] },
    { code: "erneuerung_fuehrerschein", name: "Erneuerung Führerschein", datei: "src/lib/ketten/erneuerung.js", start: "Lage · Führerschein läuft in 30 Tagen ab", schluessel: "smart.vorschau_kette", schirm: ["Lage › Ketten · Vorschläge", "/lage", "src/modules/ketten/components/ErneuerungVorschlaege.jsx"], glieder: ["g2"], bed: ["bed.fahrzeug"], schritte: [
      ["fuehrerschein_erneuern", "fuhrpark", "Fuhrpark · Führerscheine", { k: 1 }], ["fuehrerschein_einsaetze_sichern", "einsatzleiter", "Wochenplan · Schicht"]] },
    { code: "erneuerung_material", name: "Erneuerung Material", datei: "src/lib/ketten/erneuerung.js", start: "Lage · Materialrückgabe überfällig", schluessel: "smart.vorschau_kette", schirm: ["Lage › Ketten · Vorschläge", "/lage", "src/modules/ketten/components/ErneuerungVorschlaege.jsx"], glieder: ["g2"], bed: ["bed.material"], schritte: [
      ["materialrueckgabe_erneuern", "material", "materialRepository.rueckgabe", { k: 1 }], ["materialrueckgabe_einsaetze_sichern", "einsatzleiter", "Wochenplan · Schicht"]] },
    { code: "audit_probe", name: "Audit-Probe", datei: "src/lib/ketten/auditProbe.js", start: "Akte · „Audit-Probe als Kette“", schirm: ["Projekte › Akte", "/projekte", "src/modules/projekte/components/AkteAnsicht.jsx"], glieder: [], bed: ["bed.einweisung"], schritte: [
      ["probe_ziehen", "qm", "lib/audit/probe.js#auditProbe", { k: 1 }], ["luecken_schliessen", "verwaltung", "Datencenter"], ["nachweis_paket_erstellen", "qm", "lib/dokument/nachweisPaket.js#nachweisPaketErstellen"], ["meldung_vorbereiten", "qm", "ohne Tür", { o: 1 }]] },
  ];
  // modules/ketten/wortlaut.js — SCHRITT_WORT (deutscher Wortlaut der Schritte)
  const SCHRITT_WORT = { plan_ersetzen: "Ersatz in der Schicht einsetzen", bestaetigung_anfordern: "Die neue Schicht dem Ersatz vorlegen", informationen: "Die betroffenen Personen informieren", dokumente_pruefen: "Einweisung und Dokumentenentwürfe erneut prüfen", unterkunft_fahrt: "Unterkunft und Fahrgemeinschaft erneut prüfen", kundeninformation: "Kundeninformation vorbereiten, wenn eine Regel sie verlangt", ln_abschliessen: "Rückläufe der Leistungsnachweise abschließen", material_zuruecknehmen: "Material zurücknehmen", unterkunft_beenden: "Unterkunft beenden", unterlagen_nachfordern: "Fehlende Unterlagen nachfordern", abschluss_vorbereiten: "Abschluss vorbereiten", baustelle_anlegen: "Baustelle im Wochenplan anlegen", machbarkeit_entscheiden: "Machbarkeit prüfen und entscheiden", posten_eroeffnen: "Offene Posten je Funktion eröffnen", material_planen: "Material planen", unterkunft_pruefen: "Unterkunft prüfen", einweisung_vorbereiten: "Einweisung vorbereiten", stammdaten_anlegen: "Stammdaten anlegen", pflichtdokumente_einholen: "Pflichtdokumente einholen", unterweisungen_zuweisen: "Unterweisungen zuweisen", konto_einladen: "App-Zugang einladen", planbar_pruefen: "Planbarkeit prüfen", nachweis_erneuern: "Erneuerung des Nachweises anstoßen", nachweis_einsaetze_sichern: "Betroffene Schichten absichern", tuev_erneuern: "TÜV-Termin vereinbaren", tuev_einsaetze_sichern: "Fahrten bis zum TÜV absichern", fuehrerschein_erneuern: "Erneuerung des Führerscheins anstoßen", fuehrerschein_einsaetze_sichern: "Fahrer für die Schichten absichern", materialrueckgabe_erneuern: "Rückgabe anfordern oder Ersatz beschaffen", materialrueckgabe_einsaetze_sichern: "Material für die Schichten absichern", ersatz_schichten_suchen: "Ersatz für die Schichten suchen", ersatz_nachweis_pruefen: "Nachweise des Ersatzes prüfen", probe_ziehen: "Audit-Probe ziehen", luecken_schliessen: "Lücken schließen", nachweis_paket_erstellen: "Nachweis-Paket erstellen", meldung_vorbereiten: "Meldung vorbereiten" };
  // Anordnung der Züge : zwei Nebengleise nördlich der großen Linie
  const GLEIS_K = [{ z: 17.0, codes: ["neuer_auftrag", "abwesenheit", "aufnahme", "baustellenende"] }, { z: 19.5, codes: ["ersatz_schichten", "erneuerung_nachweis", "erneuerung_tuev", "erneuerung_fuehrerschein", "erneuerung_material", "audit_probe"] }];
  const K_X0 = 15, K_X1 = 99;

  // ---------- Profilviertel : Lage der Stellwerke ----------
  const ZA = 34.6, ZB = 39.0;
  const PROF_POS = { mitarbeiter: [2.2, ZA], sakra: [8, ZA], einsatzleiter: [15, ZA], verwaltung: [22, ZA], qm: [27, ZA], fuhrpark: [32, ZA], fahrgemeinschaft: [37, ZA], unterkunft: [42, ZA], material: [47, ZA], kraftstoff: [52, ZA], master: [57, ZA], lnb: [66, ZA], lohn: [76, ZA], statistiker: [86, ZA], projektmanager: [94, ZA], chefin: [22, ZB], teamleiter: [34, ZB], cockpit: [48, ZB] };
  const BED_ORDER = ["person_regel", "einweisung", "fahrzeug", "fahrt", "unterkunft", "material", "kraftstoff", "system"];
  const BED_X = (i) => 26 + i * 3.6, BED_Z = 27.9;
  const BED_KURZ = { person_regel: "Person", einweisung: "Einweisung", fahrzeug: "Fahrzeug", fahrt: "Fahrt", unterkunft: "Unterkunft", material: "Material", kraftstoff: "Kraftstoff", system: "System" };
  const HOCH = (last) => 1.0 + (last || 0) / 275 * 3.4;
  const KURZ = { qm: "QM", master: "Administrator", material: "Material", lnb: "LN-Management", mitarbeiter: "Mitarbeiter", sakra: "SAKRA", lohn: "Lohn" };
  const EXTRA = { mitarbeiter: "Mitarbeiter (selbst)", sakra: "SAKRA vor Ort", cockpit: "Ganzes Cockpit" };

  // ---------- helpers ----------
  const T = () => window.THREE;
  let A = null;
  const PROF = () => (A.stadt() && A.stadt().profile) || {};
  const PNAME = (p) => EXTRA[p] || (A.profile && A.profile()[p]) || p;
  const std = (x) => A.std(x);
  const datum = (iso) => { if (!iso) return null; const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso); return m ? `${m[3]}.${m[2]}., ${m[4]}:${m[5]} Uhr` : iso; };
  const gold = (rid) => (A.goldwert ? A.goldwert(rid) : null);
  const k13 = () => { const g = gold("Z-MON-04"); return g && !g.richtig ? `${g.ziel} (Korrektur ${g.korr} offen)` : (A.korrektur(13).text || "wird korrigiert (Korrektur 13)"); };
  const bedObj = (key) => A.bedingungen().find((b) => b.key === key);
  const bedGlied = (b) => { if (b.key === "system") return 3; const s = [...new Set(b.regeln.map((r) => REGEL_GLIED[r]).filter(Boolean))]; return s.length ? s[0] : null; };
  const bedProfil = (key) => { const b = bedObj(key); return b ? b.profil : null; };
  const ketteDef = (code) => KETTEN.find((k) => k.code === code);
  const gliedZustand = (g, nr) => { if (!g.gemessen) return "nm"; if (nr === A.kette().engpass) return "eng"; return g.verlust > 0 ? "zb" : "ok"; };
  const ZTEXT = { ok: "ohne Verlust", zb: "mit Verlust", eng: "Engpass", nm: "nicht gemessen" };
  const profGlieder = (p) => { const v = PROF()[p]; if (!v) return []; const l = (v.glieder && v.glieder.length ? v.glieder : v.glied ? [v.glied] : []).map((x) => GLIED_KEY[x]).filter(Boolean); return [...new Set(l)].map((n) => `g${n}`); };
  const profBed = (p) => { const v = PROF()[p]; return v && v.bedingung ? `bed.${BED_KEY[v.bedingung]}` : null; };
  const RATT = { "1 Beauftragt": ["g1"], "2–3 Geplant / Bestätigt": ["g2", "g3"], "4 Durchgeführt": ["g4"], "5 Nachgewiesen": ["g5"], "6 Freigegeben": ["g6"], "7 Bilanz": ["g7"], "Person in Regel": ["bed.person_regel"], Eingewiesen: ["bed.einweisung"], "Fahrzeug & Fahrer": ["bed.fahrzeug"], Unterkunft: ["bed.unterkunft"], Material: ["bed.material"], Kraftstoff: ["bed.kraftstoff"] };
  const ablFuer = (id) => { const t = (A.rattachement() || {}).tabelle || {}; const out = []; Object.entries(t).forEach(([k, l]) => { if ((RATT[k] || []).includes(id)) l.forEach((a) => out.push(`abl.${a}`)); }); return out; };
  const LOHN = (id) => id === "g6" || id === "prof.lohn" || id === "ver.lohn.chefin" || /^(ziel|hebel)\.lohn\./.test(id);

  function M(c, o = {}) { return Z.mat(Z.farbe(c), o); }
  function box(w, h, d, c, o = {}) { const m = new (T().Mesh)(new (T().BoxGeometry)(w, h, d), M(c, o)); m.castShadow = !!o.schatten; return m; }
  function zyl(rt, rb, h, c, o = {}) { return new (T().Mesh)(new (T().CylinderGeometry)(rt, rb, h, o.seg || 12), M(c, o)); }
  function linie(pts, c, o = {}) { const m = new (T().LineBasicMaterial)({ color: Z.farbe(c), transparent: true, opacity: o.deckkraft ?? 0.95 }); m.userData.basis = m.opacity; return new (T().Line)(new (T().BufferGeometry)().setFromPoints(pts), m); }
  function strichKasten(w, h, d, c) { const l = new (T().LineSegments)(new (T().EdgesGeometry)(new (T().BoxGeometry)(w, h, d)), Z.linienMat(Z.farbe(c), { gestrichelt: true })); l.computeLineDistances(); return l; }
  // cadenas : garde-fou / étape irréversible / échéance qu'on ne règle pas
  function schloss(x, y, z, s = 1) {
    const g = new (T().Group)(); const b = box(0.34 * s, 0.28 * s, 0.14 * s, "#C9D2DE", { metall: 0.7, rau: 0.3, leucht: "#FF5A4E", leuchtStaerke: 0.35 }); g.add(b);
    const bug = new (T().Mesh)(new (T().TorusGeometry)(0.1 * s, 0.03 * s, 6, 12, Math.PI), M("#C9D2DE", { metall: 0.8, rau: 0.3 })); bug.position.y = 0.14 * s; g.add(bug);
    g.position.set(x, y, z); return g;
  }
  // petit interrupteur : élément derrière une clé
  function schalter(x, y, z) { const g = new (T().Group)(); g.add(box(0.42, 0.16, 0.2, "#2A3340")); const k = box(0.16, 0.14, 0.18, "z-ok", { leucht: Z.farbe("z-ok"), leuchtStaerke: 0.9 }); k.position.set(0.1, 0.06, 0); g.add(k); g.position.set(x, y, z); return g; }
  const L = (gr, html, x, y, z, o) => { const l = Z.label(html, x, y, z, o); gr.add(l); return l; };

  // ---------- registre des ids et positions ----------
  const IDS = new Set();
  function P(id, x, y, z) { Z.platz(id, x, y, z); IDS.add(id); }

  function plaetze(ctx) {
    A = ctx.A;
    GX.forEach((x, i) => { const n = i + 1; P(`g${n}`, x, 1.5, ZL); if (n === 6) { P("beobachter.g6", x, 4.0, ZL + 2.0); return; } P(`soll.g${n}`, x - 3.4, 1.4, ZL + 1.0); P(`frische.g${n}`, x + 1.9, 3.1, ZL + 2.6); P(`totzeit.g${n}`, x + 3.2, 0.6, ZL + 1.0); if (n >= 4) P(`beobachter.g${n}`, x, 4.0, ZL + 2.0); });
    LN_STUFEN.forEach((s, i) => P(`g5.s${i + 1}`, 60.6 + i * 1.35, 0.3, 29.2));
    [2, 3, 4, 5].forEach((n) => P(`luecke.g${n}`, (GX[n - 2] + GX[n - 1]) / 2, -0.2, 24.4));
    P("luecke", 86.5, 0.2, 28.2); P("lv", 95.2, 1.2, 29.6);
    [["A", 16.6], ["B", 21.9], ["C", 27.0]].forEach(([b, z]) => P(`bs.${b}`, 2.6, 0.6, z));
    BED_ORDER.forEach((k, i) => P(`bed.${k}`, BED_X(i), 0.8, BED_Z)); P("bed.gleis", 38.5, 0.2, BED_Z);
    GLEIS_K.forEach((gl) => { const n = gl.codes.length, w = (K_X1 - K_X0) / n; gl.codes.forEach((code, i) => { const x0 = K_X0 + i * w + 0.6, x1 = K_X0 + (i + 1) * w - 0.6; const d = ketteDef(code); P(`kette.${code}`, x0 + 0.8, 0.6, gl.z); d.schritte.forEach((s, j) => P(`kette.${code}.${j + 1}`, x0 + 2.4 + (j + 0.5) * ((x1 - x0 - 2.6) / d.schritte.length), 0.9, gl.z)); }); });
    Object.entries(PROF_POS).forEach(([p, [x, z]]) => {
      P(`prof.${p}`, x, 1.6, z); const v = PROF()[p]; if (!v) return; const h = HOCH(v.last);
      v.ziele.forEach((zi, j) => { const a = (j / v.ziele.length) * Math.PI * 2; P(`ziel.${p}.${j + 1}`, x + Math.cos(a) * 0.9, h + 0.9, z + Math.sin(a) * 0.9); });
      if (p !== "lohn") v.hebel.forEach((hb, j) => P(`hebel.${p}.${j + 1}`, x - 0.8 + (j % 5) * 0.42, 0.45 + Math.floor(j / 5) * 0.34, z + 1.35));
    });
    Object.entries(VERTRETUNG).forEach(([a, b]) => { const pa = PROF_POS[a], pb = PROF_POS[b]; P(`ver.${a}.${b}`, (pa[0] + pb[0]) / 2, 3, (pa[1] + pb[1]) / 2); });
  }

  // ---------- construction ----------
  let GR = null;
  function bauenAlles(ctx) {
    A = ctx.A; const G = ctx.gruppe; GR = G; const k = A.kette();
    const mk = (obj, id, o) => { Z.kennung(obj, id, { lohn: LOHN(id), ...(o || {}) }); G.add(obj); return obj; };

    // Quartier-Boden : Schotterbett der Bahn, Platten des Profilviertels
    G.add(Z.boden(-1.5, 15.6, 102, 13.6, "#151C25"));
    G.add(Z.boden(-1.5, 31.4, 102, 11.0, "#141A22"));
    L(G, "Kette der Stunde", 52, 8.2, ZL + 1, { cls: "gross", lod: 1 });
    L(G, "Profile · Stellwerke", 72, 0.3, 40.6, { cls: "gross", lod: 1 });

    // ===== Baustellen (Übungswelt, erfunden) → Schichten nach g1 =====
    const proj = k.projekte || [];
    [["A", 16.6], ["B", 21.9], ["C", 27.0]].forEach(([b, z]) => {
      const pr = proj.find((p) => p.projekt.includes(`Baustelle ${b}`)); const id = `bs.${b}`; const gr = new (T().Group)();
      const f = box(4.6, 0.08, 3.6, "#3B3420", { leucht: "#5A4A1E", leuchtStaerke: 0.25 }); f.position.set(2.6, 0.04, z); gr.add(f);
      [[1.2, -0.9], [1.2, 0.9], [3.9, -0.9]].forEach(([dx, dz], i) => { const c = box(1.1, 0.55 + i * 0.12, 0.6, i === 2 ? "#5B6B7E" : "#B5832A"); c.position.set(dx, 0.3, z + dz); gr.add(c); });
      const kr = Z.kran(3.9, z + 0.8, 3.2); gr.add(kr);
      for (let i = 0; i < 6; i += 1) { const p = new (T().Mesh)(new (T().BoxGeometry)(0.06, 0.5, 0.06), M("#F2B632")); p.position.set(0.4 + i * 0.85, 0.25, z + 1.8); gr.add(p); }
      mk(gr, id);
      const feed = Z.gleis([[5.2, z], [6.4, z + (ZL - z) * 0.5], [7.2, ZL]], { farbe: "projektmanager", leucht: true, breit: 0.6 }); mk(feed, id);
      mk(Z.lichter(feed.userData.kurve, { anzahl: Math.max(3, Math.round((pr ? pr.basis : 60) / 24)), tempo: 0.07 }), id);
      L(G, `<b>Baustelle ${b}</b><br><span class="klein">${pr ? std(pr.basis) : "nicht gelesen"} · erfunden</span>`, 2.6, 1.9, z + 0.6, { k: id, lod: 3, cls: "t" });
    });

    // ===== Die große Linie : Segmente in der Farbe des haltenden Profils =====
    const segFarbe = ["projektmanager", "einsatzleiter", "einsatzleiter", "einsatzleiter", "lnb"];
    G.add(Z.gleis([[6.5, ZL], [GX[0], ZL]], { farbe: "projektmanager", leucht: true }));
    for (let i = 0; i < 4; i += 1) {
      const gl = Z.gleis([[GX[i], ZL], [GX[i + 1], ZL]], { farbe: segFarbe[i + 1], leucht: true }); mk(gl, `g${i + 2}`);
      const g = A.glied(i + 1); mk(Z.lichter(gl.userData.kurve, { anzahl: Math.max(4, Math.round((g.stunden || 0) / 16)), tempo: 0.045 }), `g${i + 2}`);
    }
    // g5 → g6 → g7 : nicht gemessen → grau gestrichelt
    mk(Z.gleis([[GX[4], ZL], [GX[5], ZL]], { grau: true, gestrichelt: true }), "g6");
    mk(Z.gleis([[GX[5], ZL], [GX[6], ZL], [99, ZL]], { grau: true, gestrichelt: true }), "g7");

    // ===== Bahnhöfe =====
    GX.forEach((x, i) => {
      const n = i + 1, g = A.glied(n), id = `g${n}`, zst = gliedZustand(g, n);
      if (n === 6) return tresor(x);
      if (n === 7) return wasserturm(x, g);
      const gr = new (T().Group)();
      const bahnsteig = box(7.2, 0.32, 1.1, "#3A4352"); bahnsteig.position.set(x, 0.16, ZL + 0.95); gr.add(bahnsteig);
      const kante = box(7.2, 0.04, 0.08, "zw-gold", { leucht: Z.farbe("zw-gold"), leuchtStaerke: 0.8 }); kante.position.set(x, 0.34, ZL + 0.44); gr.add(kante);
      const dach = box(6.4, 0.08, 1.5, "#2A3340", { metall: 0.5, rau: 0.4 }); dach.position.set(x, 1.55, ZL + 0.95); gr.add(dach); const blende = box(6.44, 0.14, 0.06, g.profil, { leucht: Z.farbe(g.profil), leuchtStaerke: 0.9 }); blende.position.set(x, 1.55, ZL + 0.2); gr.add(blende);
      [-2.6, 0, 2.6].forEach((dx) => gr.add(Z.mast(x + dx, ZL + 1.3, 1.5, "#8A94A3")));
      const haus = Z.haus(x, ZL + 2.65, 4.6, 1.8, 2.2, { farbe: g.profil, fenster: false }); gr.add(haus);
      for (let f = 0; f < 5; f += 1) { const w = new (T().Mesh)(new (T().PlaneGeometry)(0.5, 0.7), M("#FFD27A", { leucht: "#FFC46B", leuchtStaerke: 1.1 })); w.position.set(x - 1.8 + f * 0.9, 1.0, ZL + 3.56); gr.add(w); }
      const turm = box(0.9, 1.3, 0.9, g.profil); turm.position.set(x + 1.9, 2.85, ZL + 2.6); gr.add(turm);
      mk(gr, id);
      // Engpass : pulsierender Ring ; sonst Zustandsring
      mk(Z.ring(x, ZL + 0.6, zst === "eng" ? 4.4 : 3.6, zst), id);
      // Uhr der Frische
      const uhr = new (T().Group)(); const sch = new (T().Mesh)(new (T().CircleGeometry)(0.34, 24), M("#F3EEDD", { leucht: g.stand ? Z.farbe("z-ok") : Z.farbe("z-nm"), leuchtStaerke: 0.35 })); uhr.add(sch);
      const zg1 = box(0.04, 0.24, 0.02, "#1A2028"); zg1.position.set(0, 0.1, 0.02); uhr.add(zg1); const zg2 = box(0.18, 0.035, 0.02, "#1A2028"); zg2.position.set(0.08, 0, 0.02); uhr.add(zg2);
      uhr.position.set(x + 1.9, 3.1, ZL + 3.06); mk(uhr, `frische.${id}`);
      // Soll-Tafel : 6 Felder, das Feld des Rangs leuchtet (Startwert = Rang 6)
      const tafel = new (T().Group)(); tafel.add(Z.mast(0, 0, 2.2, "#8A94A3"));
      SOLL_RANG.forEach((r, j) => { const an = j === 5; const c = box(0.46, 0.2, 0.08, an ? "zw-gold" : "#2A3340", an ? { leucht: Z.farbe("zw-gold"), leuchtStaerke: 1.2 } : {}); c.position.set(0, 2.15 - j * 0.24, 0.08); tafel.add(c); });
      tafel.position.set(x - 3.4, 0, ZL + 1.0); mk(tafel, `soll.${id}`);
      // Sanduhr der Totzeit (in der Übungswelt nicht gemessen → grau)
      const su = new (T().Group)(); const c1 = new (T().Mesh)(new (T().ConeGeometry)(0.2, 0.32, 10), M("z-nm", { deckkraft: 0.8 })); c1.rotation.x = Math.PI; c1.position.y = 0.52; su.add(c1);
      const c2 = new (T().Mesh)(new (T().ConeGeometry)(0.2, 0.32, 10), M("z-nm", { deckkraft: 0.8 })); c2.position.y = 0.2; su.add(c2);
      su.position.set(x + 3.2, 0.32, ZL + 1.0); mk(su, `totzeit.${id}`);
      if (n >= 4) beobachter(x, id);
      // Etiketten
      const soll = n === 1 ? "Basis 100 %" : `Soll ${Math.round(STARTWERTE[n] * 100)} %`;
      const eng = zst === "eng" ? '<span class="rot">Engpass</span> · ' : "";
      L(G, `${eng}<b>${n} · ${esc(g.label)}</b><br><span class="zahl">${std(g.stunden)} · ${soll}</span>`, x, 3.9, ZL + 3.0, { k: id, lod: 2, cls: zst === "eng" ? "t pill" : "t" });
    });

    // LN-Postamt : 9 Schalter = LN-Schritte (Stufen in der Übungswelt nicht gelesen → graue Lampen)
    LN_STUFEN.forEach((s, i) => {
      const x = 60.6 + i * 1.35, gr = new (T().Group)();
      const q = box(1.0, 0.22, 1.7, "#323B49"); q.position.set(x, 0.11, 29.2); gr.add(q);
      const lamp = Z.kugel(x, 0.5, 28.5, 0.12, "z-nm", { leuchtStaerke: 0.6 }); gr.add(lamp);
      gr.add(linie([Z.V(GX[4], 0.05, ZL + 3.6), Z.V(x, 0.05, 28.35)], "lnb", { deckkraft: 0.55 }));
      mk(gr, `g5.s${i + 1}`);
    });
    L(G, "LN-Schritte · 9", 66, 0.4, 30.6, { k: "g5.s1", lod: 4, cls: "klein" });

    // ===== Verlust : Schluchten → Kanal → Becken der Lücke =====
    [2, 3, 4, 5].forEach((n) => {
      const g = A.glied(n); if (!(g.verlust > 0)) return; const id = `luecke.g${n}`;
      const x0 = GX[n - 2] + 3.4, x1 = GX[n - 1] - 3.6, xm = (x0 + x1) / 2, len = x1 - x0;
      const gr = new (T().Group)();
      const graben = box(len, 0.14, 1.1, "#2A0E10", { leucht: "#FF3B30", leuchtStaerke: 0.25 }); graben.position.set(xm, -0.02, ZL + 2.4); gr.add(graben);
      const glut = box(len - 0.4, 0.02, 0.5, "#5A100C", { leucht: "#E0352B", leuchtStaerke: 0.75 }); glut.position.set(xm, 0.06, ZL + 2.4); gr.add(glut);
      const ab = box(0.3, 0.03, 1.4, "#5A100C", { leucht: "#E0352B", leuchtStaerke: 0.7 }); ab.position.set(xm, 0.03, ZL + 3.6); gr.add(ab);
      mk(gr, id);
      const fall = Z.polylinie([Z.V(x0 + 0.3, 0.3, ZL), Z.V(xm, 0.3, ZL + 0.6), Z.V(xm, -0.3, ZL + 2.4), Z.V(xm, 0, ZL + 4.3)]);
      mk(Z.lichter(fall, { anzahl: Math.max(3, Math.min(12, Math.round(g.verlust / 5))), farbe: "z-eng", tempo: 0.18, groesse: 0.11, hebung: 0 }), id);
      const txt = n === 3 ? esc(k13()) : `− ${std(g.verlust)}`;
      L(G, txt, xm, 1.0, ZL + 3.1, { k: id, lod: 3, cls: n === 3 ? "warn" : "rot" });
    });
    const kanal = box(70.5, 0.04, 0.34, "#5A100C", { leucht: "#E0352B", leuchtStaerke: 0.65 }); kanal.position.set(48.6, 0.03, 26.4); mk(kanal, "luecke");
    mk(Z.lichter(Z.polylinie([Z.V(14, 0.1, 26.4), Z.V(83.8, 0.1, 26.4), Z.V(86.5, 0.1, 28.2)]), { anzahl: 18, farbe: "z-eng", tempo: 0.03, groesse: 0.1, hebung: 0 }), "luecke");
    const becken = new (T().Group)(); const rand = box(6.4, 0.5, 4.2, "#3A1A1C"); rand.position.set(86.5, 0.05, 28.2); becken.add(rand);
    const wasser = box(5.8, 0.06, 3.6, "#5A100C", { leucht: "#E0352B", leuchtStaerke: 0.8, rau: 0.2, metall: 0.4 }); wasser.position.set(86.5, 0.32, 28.2); becken.add(wasser);
    mk(becken, "luecke");
    if (!Z.ruhig()) Z.tick((dt, t) => { wasser.material.emissiveIntensity = 0.7 + 0.25 * Math.sin(t * 1.6); });
    L(G, `<b>Lücke</b><br>${std(k.luecke)} zu prüfen`, 86.5, 2.2, 28.4, { k: "luecke", lod: 2, cls: "rot" });

    // Signal : der Engpass meldet sich zum Turm des Zwillings (nur wenn die Kern-Schicht da ist)
    const turm = Z.wo("zw.tuerme"); if (turm && k.engpass) mk(Z.lichter(new (T().LineCurve3)(Z.V(GX[k.engpass - 1], 4, ZL + 2), turm.clone().setY((turm.y || 0) + 10)), { farbe: "z-blau", anzahl: 5, tempo: 0.12, hebung: 0, groesse: 0.12 }), `g${k.engpass}`);

    // ===== Bedingungen : Schranken auf dem Gleis „28 Tage“ =====
    const bg = Z.gleis([[23.2, BED_Z], [54.2, BED_Z]], { farbe: "#9AA4B2", leucht: true, breit: 0.7 }); mk(bg, "bed.gleis");
    mk(Z.lichter(bg.userData.kurve, { anzahl: 10, tempo: 0.012, deckkraft: 0.4, groesse: 0.12 }), "bed.gleis");
    L(G, "<b>28 Tage</b><br><span class=\"klein\">Bedingungen</span>", 19.6, 0.3, BED_Z + 0.6, { k: "bed.gleis", lod: 3, cls: "t" });
    BED_ORDER.forEach((key, i) => {
      const b = bedObj(key); if (!b) return; const id = `bed.${key}`, x = BED_X(i), gr = new (T().Group)();
      const nm = key === "system", offen = b.offen > 0, zst = nm ? "nm" : offen ? "zb" : "ok";
      const post = box(0.22, 1.1, 0.22, "#D9DEE6"); post.position.set(x, 0.55, BED_Z - 0.75); gr.add(post);
      const lamp = Z.kugel(x, 1.25, BED_Z - 0.75, 0.15, `z-${zst}`, { leuchtStaerke: 1.6 }); gr.add(lamp);
      const arm = new (T().Group)(); for (let s = 0; s < 4; s += 1) { const st = box(0.09, 0.09, 0.4, s % 2 ? "#F4F6F8" : "z-eng", s % 2 ? {} : { leucht: Z.farbe("z-eng"), leuchtStaerke: 0.4 }); st.position.set(0, 0, 0.2 + s * 0.4); arm.add(st); }
      arm.position.set(x, 0.95, BED_Z - 0.75); arm.rotation.x = offen ? 0 : -1.25; gr.add(arm);
      if (nm) { gr.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.35; } }); gr.add(strichKasten(0.5, 1.2, 1.8, "z-nm")); gr.children[gr.children.length - 1].position.set(x, 0.6, BED_Z); }
      if (key === "person_regel" || key === "fahrzeug") gr.add(schloss(x + 0.32, 0.75, BED_Z - 0.75, 0.9));
      mk(gr, id);
      // Versorgungsleitung vom Gebäude des Profils
      const pp = PROF_POS[b.profil]; if (pp) {
        const kab = linie([Z.V(pp[0], 0.12, pp[1] - 1.7), Z.V(pp[0], 0.12, 31.2), Z.V(x, 0.12, 30.2), Z.V(x, 0.12, BED_Z + 0.5)], b.profil, { deckkraft: 0.9 }); mk(kab, id);
        mk(Z.lichter(Z.polylinie([Z.V(pp[0], 0.12, pp[1] - 1.7), Z.V(pp[0], 0.12, 31.2), Z.V(x, 0.12, 30.2), Z.V(x, 0.12, BED_Z + 0.5)]), { anzahl: 2, farbe: b.profil, tempo: 0.12, groesse: 0.09, hebung: 0 }), id);
      }
      const zahl = nm ? "nicht gemessen" : b.inStunden ? (offen ? (b.offen === 1 ? "1 Fall" : `${b.offen} Fälle`) : "in Ordnung") : `${b.offen} Belege`;
      L(G, `<b>${esc(BED_KURZ[key])}</b><br><span class="${nm ? "grau" : offen ? "warn" : "ok"}">${esc(zahl)}</span>`, x, i % 2 ? 0.3 : 2.3, i % 2 ? BED_Z + 2.2 : BED_Z, { k: id, lod: 3, cls: "t" });
      // Abhängigkeiten : Bedingung → Glied, das sie freigibt (REGEL_GLIED)
      const gn = bedGlied(b); if (gn) Z.ebene(mk(Z.bogen(Z.V(x, 1.3, BED_Z - 0.75), Z.V(GX[gn - 1], 1.6, ZL + 1), { farbe: b.profil, hoehe: 2.2, deckkraft: 0.8 }), id), "abh");
    });

    // ===== Handlungsketten : Dossier-Züge mit Mautschranken =====
    GLEIS_K.forEach((gl) => {
      const n = gl.codes.length, w = (K_X1 - K_X0) / n;
      gl.codes.forEach((code, i) => {
        const d = ketteDef(code), id = `kette.${code}`, x0 = K_X0 + i * w + 0.6, x1 = K_X0 + (i + 1) * w - 0.6;
        const kernTraeger = d.schritte[0][1];
        const spur = Z.gleis([[x0, gl.z], [x1, gl.z]], { farbe: kernTraeger, leucht: true, breit: 0.7 }); mk(spur, id);
        const puffer = box(0.25, 0.4, 0.7, "z-eng", { leucht: Z.farbe("z-eng"), leuchtStaerke: 0.5 }); puffer.position.set(x1 + 0.15, 0.2, gl.z); mk(puffer, id);
        const zug = Z.zug(spur.userData.kurve, { farbe: kernTraeger, tempo: 0.025, start: i * 0.17, wagen: Math.min(4, d.schritte.length) }); mk(zug, id);
        if (d.schluessel) mk(schalter(x0 + 0.5, 0.3, gl.z - 0.75), id);
        d.schritte.forEach((s, j) => {
          const sid = `${id}.${j + 1}`, p = Z.wo(sid), gr = new (T().Group)(), zus = s[3] || {};
          const c = zus.k ? "zw-gold" : s[1];
          if (zus.o) { const sk = strichKasten(0.12, 1.2, 1.5, "z-nm"); sk.position.set(p.x, 0.6, gl.z); gr.add(sk); }
          else {
            [-0.72, 0.72].forEach((dz) => { const pf = box(0.11, 1.15, 0.11, "#C9D2DE", { metall: 0.4 }); pf.position.set(p.x, 0.58, gl.z + dz); gr.add(pf); });
            const bal = box(0.12, 0.12, 1.55, c, { leucht: Z.farbe(c), leuchtStaerke: zus.k ? 1.1 : 0.55 }); bal.position.set(p.x, 1.15, gl.z); gr.add(bal);
            const ja = box(0.32, 0.18, 0.05, "zw-gold", { leucht: Z.farbe("zw-gold"), leuchtStaerke: 1.4 }); ja.position.set(p.x, 1.38, gl.z); gr.add(ja);
          }
          if (zus.u) gr.add(schloss(p.x, 1.75, gl.z, 1));
          mk(gr, sid);
        });
        L(G, esc(d.name), x0 + 0.4, 0.3, gl.z - 0.95, { k: id, lod: 3, cls: "klein" });
        // Abhängigkeiten : Zug → Glieder / Bedingungen, die er berührt
        [...d.glieder, ...d.bed].forEach((t) => { const q = Z.wo(t); if (q) Z.ebene(mk(Z.bogen(Z.V((x0 + x1) / 2, 0.6, gl.z), q.clone().setY(1.2), { farbe: kernTraeger, hoehe: 2.5, deckkraft: 0.7 }), id), "abh"); });
      });
    });
    L(G, "Handlungsketten", 9.2, 0.4, 15.3, { k: "kette.neuer_auftrag", cls: "t pill", lod: 3 });

    // ===== Profilviertel : Stellwerke =====
    const S = A.stadt() || { profile: {}, extra: {} };
    Object.entries(PROF_POS).forEach(([p, [x, z]]) => {
      const id = `prof.${p}`, v = S.profile[p], last = v ? v.last : (S.extra || {})[p];
      const lohn = p === "lohn", extra = !!EXTRA[p];
      const w = p === "cockpit" ? 6.2 : extra ? 3.2 : Math.min(4.2, 2.6 + (last || 0) / 180), dd = 2.6, h = HOCH(last);
      const farbe = p === "cockpit" ? "zw-gold" : extra ? "#5B6B7E" : p;
      const gr = new (T().Group)();
      const haus = Z.haus(x, z, w, dd, h, { farbe, grau: lohn, fenster: false }); gr.add(haus);
      // Stellwerk-Kanzel (Glas) oben
      if (!lohn) { const kz = box(w * 0.7, 0.5, dd * 0.7, farbe, { deckkraft: 0.55, leucht: Z.farbe(farbe), leuchtStaerke: 0.35 }); kz.position.set(x, h + 0.45, z); gr.add(kz); }
      if (lohn) gr.add(schloss(x, h * 0.55, z + dd / 2 + 0.12, 1.5));
      if (p === "cockpit") { const L15 = Object.keys(S.profile); L15.forEach((q, j) => { const f = box(0.28, 0.32, 0.04, q === "lohn" ? "z-nm" : q, { leucht: Z.farbe(q === "lohn" ? "z-nm" : q), leuchtStaerke: 0.9 }); f.position.set(x - 2.7 + (j % 8) * 0.75, 0.55 + Math.floor(j / 8) * 0.55, z + dd / 2 + 0.03); gr.add(f); }); }
      if (p === "mitarbeiter" || p === "sakra") { const dach = box(w + 0.4, 0.1, dd + 0.4, "#C9D2DE"); dach.position.set(x, h + 0.3, z); gr.add(dach); }
      mk(gr, id);
      // Dach : Schleife Soll / Ist / Abweichung, eine Lampe je Ziel
      if (v && v.ziele && v.ziele.length) {
        const r = Math.min(w, dd) * 0.38, yy = h + (lohn ? 0.3 : 0.8);
        const ring = new (T().Mesh)(new (T().TorusGeometry)(r, 0.05, 6, 32), M(lohn ? "z-nm" : "zw-gold", { leucht: Z.farbe(lohn ? "z-nm" : "zw-gold"), leuchtStaerke: 0.7 })); ring.rotation.x = Math.PI / 2; ring.position.set(x, yy, z); mk(ring, id);
        v.ziele.forEach((zi, j) => {
          const a = (j / v.ziele.length) * Math.PI * 2, zx = x + Math.cos(a) * r, zz = z + Math.sin(a) * r, zg = new (T().Group)();
          const c = lohn || !zi.messbar ? "z-nm" : zi.ohneHebel ? "z-zb" : "zw-gold";
          zg.add(Z.kugel(zx, yy + 0.12, zz, 0.15, c, { leuchtStaerke: zi.messbar && !lohn ? 1.5 : 0.4, deckkraft: zi.messbar ? undefined : 0.5 }));
          if (zi.ohneHebel) { const st = box(0.5, 0.05, 0.05, "z-eng", { leucht: Z.farbe("z-eng"), leuchtStaerke: 1 }); st.position.set(zx, yy + 0.12, zz); st.rotation.z = 0.7; st.rotation.y = -a; zg.add(st); }
          mk(zg, `ziel.${p}.${j + 1}`);
        });
      }
      // Fassade : Hebel als Knöpfe
      if (v && v.hebel && v.hebel.length && !lohn) {
        const n = v.hebel.length, cols = Math.min(5, n);
        v.hebel.forEach((hb, j) => { const b = box(0.3, 0.24, 0.08, "zw-gold", { leucht: Z.farbe("zw-gold"), leuchtStaerke: 0.9, metall: 0.5 }); b.position.set(x - (cols - 1) * 0.21 + (j % cols) * 0.42, 0.45 + Math.floor(j / cols) * 0.34, z + dd / 2 + 0.05); mk(b, `hebel.${p}.${j + 1}`); });
      }
      const sub = lohn ? "ohne Link" : `${last} Zeilen`;
      const reihe = z === ZA ? Object.entries(PROF_POS).filter(([, q]) => q[1] === ZA).sort((a, b) => a[1][0] - b[1][0]).findIndex(([q]) => q === p) % 2 : 0;
      if (z === ZA) L(G, `<b>${esc(KURZ[p] || PNAME(p))}</b><br><span class="${lohn ? "lohn" : "klein"}">${esc(sub)}</span>`, x, 0.35, z + dd / 2 + 0.55 + reihe * 1.9, { k: id, lod: 2, cls: lohn ? "lohn" : "t", lohn });
      else L(G, `<b>${esc(KURZ[p] || PNAME(p))}</b> <span class="klein">· ${esc(sub)}</span>`, x, 0.35, z + dd / 2 + 0.35, { k: id, lod: 2, cls: "t" });
      // Abhängigkeiten : Profil → seine Glieder
      profGlieder(p).forEach((gid) => { const q = Z.wo(gid); if (q) Z.ebene(mk(Z.bogen(Z.V(x, h, z), q.clone().setY(2.4), { farbe: lohn ? "z-nm" : farbe, hoehe: 3, deckkraft: 0.75 }), id), "abh"); });
    });
    // Tram des Terrains : Mitarbeiter und Sakra → Baustellen
    const tram = Z.gleis([[2.2, ZA - 1.5], [2.2, 30.5], [4.4, 29.4]], { farbe: "#9AA7BC", leucht: true, breit: 0.5 }); mk(tram, "prof.mitarbeiter");
    const tram2 = Z.gleis([[8, ZA - 1.5], [8, 30.6], [5.2, 29.2]], { farbe: "#9AA7BC", leucht: true, breit: 0.5 }); mk(tram2, "prof.sakra");
    mk(Z.zug(tram.userData.kurve, { farbe: "#C9D2DE", wagen: 1, tempo: 0.06 }), "prof.mitarbeiter");

    // ===== Vertretung : Umleitungsbrücken zwischen den Stellwerken (Vorschlag, bis die Leitung sie setzt → gestrichelt) =====
    Object.entries(VERTRETUNG).forEach(([a, b], i) => {
      const pa = PROF_POS[a], pb = PROF_POS[b], id = `ver.${a}.${b}`;
      const ha = HOCH((S.profile[a] || {}).last), hb = HOCH((S.profile[b] || {}).last);
      const lohn = a === "lohn";
      const bo = Z.bogen(Z.V(pa[0] + 0.5, ha + 0.3, pa[1] - 0.6), Z.V(pb[0] - 0.5, hb + 0.3, pb[1] - 0.6), { farbe: lohn ? "z-nm" : b, gestrichelt: true, hoehe: 1.4 + Math.abs(pa[0] - pb[0]) * 0.12 + (i % 2) * 0.6, deckkraft: 0.85 });
      mk(bo, id);
    });
  }

  // g6 : Tresor der Lohnbuchhaltung — grau, verschlossen, ohne Link
  function tresor(x) {
    const gr = new (T().Group)();
    const korpus = box(4.0, 2.6, 2.4, "z-nm", { metall: 0.25, rau: 0.5 }); korpus.position.set(x, 1.3, ZL + 2.4); gr.add(korpus);
    const tuer = new (T().Mesh)(new (T().CylinderGeometry)(0.8, 0.8, 0.12, 24), M("#6C7684", { metall: 0.8, rau: 0.3 })); tuer.rotation.x = Math.PI / 2; tuer.position.set(x, 1.35, ZL + 3.66); gr.add(tuer);
    gr.add(schloss(x, 1.35, ZL + 3.8, 1.8));
    const bs = box(7.2, 0.32, 1.1, "#2E3540"); bs.position.set(x, 0.16, ZL + 0.95); gr.add(bs);
    Z.kennung(gr, "g6", { lohn: true }); GR.add(gr);
    beobachter(x, "g6");
    GR.add(Z.kennung(Z.ring(x, ZL + 0.6, 3.6, "nm"), "g6", { lohn: true }));
    GR.add(Z.label(`<b>6 · Freigegeben</b><br><span class="lohn">Lohn · grau, ohne Link</span>`, x, 3.4, ZL + 3.0, { k: "g6", lod: 2, cls: "lohn pill", lohn: true }));
  }
  // g7 : Wasserturm der Bilanz, verbunden mit dem LV-Speicher (geschätzt → durchsichtig)
  function wasserturm(x, g) {
    const gr = new (T().Group)();
    [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]].forEach(([dx, dz]) => gr.add(Z.mast(x + dx, ZL + 2.4 + dz, 3.6, "#8A94A3")));
    const tank = zyl(1.5, 1.5, 1.8, "z-nm", { deckkraft: 0.55, seg: 20 }); tank.position.set(x, 4.5, ZL + 2.4); gr.add(tank);
    const kappe = new (T().Mesh)(new (T().ConeGeometry)(1.65, 0.7, 20), M("#3A4352", { metall: 0.4 })); const band = zyl(1.53, 1.53, 0.12, "projektmanager", { leucht: Z.farbe("projektmanager"), leuchtStaerke: 0.8, seg: 20 }); band.position.set(x, 3.75, ZL + 2.4); gr.add(band); kappe.position.set(x, 5.75, ZL + 2.4); gr.add(kappe);
    const bs = box(7.2, 0.32, 1.1, "#3A4352"); bs.position.set(x, 0.16, ZL + 0.95); gr.add(bs);
    Z.kennung(gr, "g7"); GR.add(gr);
    GR.add(Z.kennung(Z.ring(x, ZL + 0.6, 3.6, g.gemessen ? "ok" : "nm"), "g7"));
    // Soll-Tafel, Uhr, Sanduhr auch am Wasserturm
    const tafel = new (T().Group)(); tafel.add(Z.mast(0, 0, 2.2, "#8A94A3"));
    SOLL_RANG.forEach((r, j) => { const an = j === 5; const c = box(0.46, 0.2, 0.08, an ? "zw-gold" : "#2A3340", an ? { leucht: Z.farbe("zw-gold"), leuchtStaerke: 1.2 } : {}); c.position.set(0, 2.15 - j * 0.24, 0.08); tafel.add(c); });
    tafel.position.set(x - 3.4, 0, ZL + 1.0); Z.kennung(tafel, "soll.g7"); GR.add(tafel);
    const uhr = new (T().Mesh)(new (T().CircleGeometry)(0.34, 24), M("#F3EEDD", { leucht: Z.farbe("z-nm"), leuchtStaerke: 0.35 })); uhr.position.set(x + 1.9, 3.1, ZL + 2.6); Z.kennung(uhr, "frische.g7"); GR.add(uhr);
    const su = new (T().Group)(); const c1 = new (T().Mesh)(new (T().ConeGeometry)(0.2, 0.32, 10), M("z-nm", { deckkraft: 0.8 })); c1.rotation.x = Math.PI; c1.position.y = 0.52; su.add(c1); const c2 = new (T().Mesh)(new (T().ConeGeometry)(0.2, 0.32, 10), M("z-nm", { deckkraft: 0.8 })); c2.position.y = 0.2; su.add(c2); su.position.set(x + 3.2, 0.32, ZL + 1.0); Z.kennung(su, "totzeit.g7"); GR.add(su);
    beobachter(x, "g7");
    // LV-Speicher (Hülle, geschätzt) + Leitung
    const lv = new (T().Group)(); const sp = box(4.6, 2.2, 1.6, "zw-gold", { deckkraft: 0.35, leucht: Z.farbe("zw-gold"), leuchtStaerke: 0.3 }); sp.position.set(95.2, 1.1, 29.6); lv.add(sp);
    const rohr = zyl(0.1, 0.1, 3.4, "zw-gold", { deckkraft: 0.5, leucht: Z.farbe("zw-gold"), leuchtStaerke: 0.4 }); rohr.rotation.x = Math.PI / 2; rohr.position.set(x + 0.6, 2.2, 27.4); lv.add(rohr);
    Z.kennung(lv, "lv"); GR.add(lv);
    GR.add(Z.label(`<b>7 · ${esc(g.label)}</b><br><span class="grau">nicht gemessen · Soll ${Math.round(STARTWERTE[7] * 100)} %</span>`, x, 6.6, ZL + 3.0, { k: "g7", lod: 2, cls: "t" }));
    GR.add(Z.label("<b>LV-Hülle</b><br><span class=\"klein\">geschätzt</span>", 95.2, 2.9, 29.6, { k: "lv", lod: 3, cls: "t" }));
  }
  // Beobachter : Geisterlichter (geschätzt) über den Gliedern 4–7
  function beobachter(x, gid) {
    const gr = new (T().Group)(); const kugeln = [];
    for (let i = 0; i < 3; i += 1) { const kk = Z.kugel(x - 0.9 + i * 0.9, 4.2, ZL + 2.0, 0.18, "z-blau", { deckkraft: 0.35, leuchtStaerke: 1.2 }); gr.add(kk); kugeln.push(kk); }
    Z.kennung(gr, `beobachter.${gid}`); GR.add(gr);
    if (!Z.ruhig()) Z.tick((dt, t) => kugeln.forEach((kk, i) => { kk.position.y = 4.2 + 0.25 * Math.sin(t * 1.3 + i * 2 + x); }));
  }

  // ---------- info ----------
  const MO = {};  // registre local (repris de motor-kette.json au besoin) : seulement datei/funktion pour info()
  function info(id, ctx) {
    A = ctx.A;
    if (!IDS.has(id)) return null;
    const k = A.kette();
    let m;
    if ((m = /^g(\d)$/.exec(id))) {
      const n = +m[1], g = A.glied(n), zst = gliedZustand(g, n);
      if (n === 6) return { name: "Bahnhof 6 · Freigegeben", art: "Glied der Kette · Lohnbuchhaltung", gruppe: "Kette der Stunde", zustand: "nm", zustandText: "nicht gemessen · Lohn", lohn: true, satz: "Bahnhof 6 · Freigegeben: hier gibt die Lohnbuchhaltung die Ist-Zeit frei. Der Zwilling liest nur den Status, nie eine Stunde, einen Betrag oder einen Satz: der Tresor bleibt grau und ohne Link.", fakten: [["Ist", "nicht gemessen"], ["Soll (Startwert)", `${Math.round(STARTWERTE[6] * 100)} %`], ["Gelesen wird", "nur der Status (freigabeStufe)"]], register: ["Z-KET-14"], datei: "src/modules/zwillingRegler/kettePremium/wahrheit.js", funktion: "freigabeStufe (nur Status)" };
      const soll = n === 1 ? "Basis 100 %" : `${Math.round(STARTWERTE[n] * 100)} % · Rang 6 Startwert`;
      const verl = n === 3 ? k13() : g.gemessen ? (g.verlust > 0 ? `− ${std(g.verlust)}` : "kein Verlust") : "nicht gemessen";
      const satzN = {
        1: `Bahnhof 1 · Beauftragt: hier kommen die beauftragten Stunden der Baustellen an (100 %). Diese Woche ${std(g.stunden)}.`,
        2: `Bahnhof 2 · Geplant: hier setzt die Einsatzleitung die Schichten in den Plan; ${std(g.stunden)} sind geplant, ${g.verlust > 0 ? `${std(g.verlust)} gehen hier verloren` : "hier geht nichts verloren"}.`,
        3: `Bahnhof 3 · Bestätigt: hier bestätigen die Leute ihre Schichten; ${std(g.stunden)} sind bestätigt. Hier hakt es am stärksten (Engpass). Die Zahl der offenen Stunden: ${k13()}.`,
        4: `Bahnhof 4 · Durchgeführt: hier wird festgestellt, dass die Schicht stattgefunden hat (Ist-Zeit, Präsenz, Durchführung); ${g.gemessen ? `${std(g.stunden)} sind belegt` : "diese Woche ist noch nichts festgestellt: nicht gemessen, keine falsche 0"}.`,
        5: `Bahnhof 5 · Nachgewiesen: das LN-Postamt; ${g.gemessen ? `${std(g.stunden)} sind durch einen Leistungsnachweis belegt` : "diese Woche liegt noch kein Leistungsnachweis vor: nicht gemessen"}. Ein fehlender LN ist nie verloren, er kann noch kommen.`,
        7: "Bahnhof 7 · Bilanz: der Wasserturm füllt sich mit den Abrufen am LV-Tracker. In der Übungswelt nicht gemessen; die LV-Hülle daneben ist nur geschätzt.",
      }[n];
      const reg = { 1: ["Z-MON-01", "Z-KET-01", "Z-LEI-02"], 2: ["Z-MON-01", "Z-KET-02", "Z-ZIE-04"], 3: ["Z-MON-01", "Z-MON-02", "Z-MON-04", "Z-KET-03", "Z-KET-07", "Z-ZIE-02", "Z-LEI-03"], 4: ["Z-MON-03", "Z-KET-04", "Z-LEI-04", "Z-LEI-08", "Z-LEI-12", "Z-REG-04"], 5: ["Z-KET-05", "Z-ZIE-05", "Z-LEI-05", "Z-WIR-01", "Z-WIR-02"], 7: ["Z-KET-15", "Z-LEI-01", "Z-LEI-06", "Z-LEI-09", "Z-LEI-11"] }[n];
      return { name: `Bahnhof ${n} · ${g.label}`, art: `Glied der Kette · ${PNAME(g.profil)}`, gruppe: "Kette der Stunde", zustand: zst, zustandText: n === 3 ? "Engpass" : ZTEXT[zst], satz: satzN,
        fakten: [["Ist", g.gemessen ? std(g.stunden) : "nicht gemessen"], ["Verlust an diesem Glied", verl], ["Soll", soll], ["Profil", PNAME(g.profil)], ["Modul", g.modul], ["Quelle", g.quelle || "keine Quelle"], ["Stand", datum(g.stand) || "nicht gemessen"], ...((g.jeProjekt || []).map((p) => [`Verlust ${p.projekt}`, n === 3 ? "wird korrigiert (Korrektur 13)" : `− ${std(p.verlust)}`]))],
        register: reg, datei: n === 7 ? "src/modules/zwillingRegler/kettePremium/wahrheit.js" : "src/modules/zwillingRegler/kettePremium/wahrheit.js", funktion: n === 7 ? "bilanzEinrechnen" : `ketteBerechnen → Glied ${n}` };
    }
    if ((m = /^(soll|frische|totzeit|beobachter)\.g(\d)$/.exec(id))) {
      const n = +m[2], g = A.glied(n), was = m[1];
      if (was === "soll") return { name: `Soll · Bahnhof ${n}`, art: "Soll-Tafel (6 Ränge)", gruppe: "Bahnhof-Instrumente", zustand: "ok", zustandText: n === 1 ? "Basis" : "Startwert", satz: n === 1 ? "Soll-Tafel am Bahnhof 1: die beauftragten Stunden sind die Basis (100 %). Die Tafel hat sechs Felder, von Leitung bis Startwert; das leuchtende Feld sagt, woher das Soll kommt." : `Soll-Tafel am Bahnhof ${n}: ${Math.round(STARTWERTE[n] * 100)} % der beauftragten Stunden sollen hier ankommen. Es leuchtet Rang 6, der Startwert aus dem Code, weil in der Übungswelt keine Leitung, kein Vertrag und keine Historie ein Soll setzt.`, fakten: [["Soll", n === 1 ? "100 % (Basis)" : `${Math.round(STARTWERTE[n] * 100)} %`], ["Rang", "6 von 6 · Startwert"], ["Ränge", SOLL_RANG.join(" › ")]], datei: "src/modules/zwillingRegler/stundenKette.js", funktion: "sollAbleiten · STARTWERTE · SOLL_QUELLEN" };
      if (was === "frische") return { name: `Frische · Bahnhof ${n}`, art: "Uhr der Frische", gruppe: "Bahnhof-Instrumente", zustand: g.stand ? "ok" : "nm", zustandText: g.stand ? "frisch" : "nicht gemessen", satz: g.stand ? `Die Uhr am Bahnhof ${n} sagt, wann die Zahl gelesen wurde: ${datum(g.stand)}. Älter als 24 Std. würde sie gelb („veraltet“).` : `Die Uhr am Bahnhof ${n} steht: dieses Glied wird nicht gemessen, also gibt es keine Lesezeit.`, fakten: [["Stand", datum(g.stand) || "nicht gemessen"], ["Quelle", g.quelle || "keine Quelle"]], register: ["Z-KET-08", "Z-KET-09"], datei: "src/modules/zwillingRegler/stundenKette.js", funktion: "frische · standText" };
      if (was === "totzeit") return { name: `Totzeit · Bahnhof ${n}`, art: "Sanduhr der Wartezeit", gruppe: "Bahnhof-Instrumente", zustand: "nm", zustandText: "nicht gemessen", satz: `Die Sanduhr am Bahnhof ${n} zeigt die Totzeit: wie lange es dauert, bis ein Ereignis hier gemessen wird (Schicht: Minuten, LN: Tage). In der Übungswelt nicht gemessen, darum grau.`, fakten: [["Totzeit", "nicht gemessen"], ["Grenze im Code", "3 Tage (Schicht → LN)"]], schluessel: "zwilling:concept_reste_1213", datei: "src/modules/zwillingRegler/conceptReste/totzeit.js", funktion: "Totzeit (Median, P90, wartet)" };
      return { name: `Beobachter · Bahnhof ${n}`, art: "Geisterlichter (geschätzt)", gruppe: "Bahnhof-Instrumente", zustand: "nm", zustandText: "geschätzt", satz: n === 7 ? "Geisterlichter über dem Wasserturm: der Beobachter schätzt die LV-Hülle aus dem bestätigten Plan. Eine Schätzung zählt nie in Lücke oder Engpass." : `Geisterlichter über Bahnhof ${n}: fehlt hier eine Messung, schätzt der Beobachter den üblichen Übergang der letzten Wochen. Eine Schätzung ist keine Messung und zählt nie in Lücke oder Engpass.`, fakten: [["Wert", "geschätzt, in der Übungswelt nicht gelesen"], ["Regel", "unter 2 Wochen Historie: nicht gemessen"]], schluessel: "zwilling:messung_alles_1213", datei: n === 7 ? "src/modules/zwillingRegler/kettePremium/lvBeobachter.js" : "src/modules/zwillingRegler/messung/schaetzung.js", funktion: n === 7 ? "lvBeobachten" : "ketteSchaetzen · istSchaetzung" };
    }
    if ((m = /^g5\.s(\d)$/.exec(id))) {
      const s = LN_STUFEN[+m[1] - 1];
      return { name: `LN-Schritt ${m[1]} · ${s[1]}`, art: "Schalter im LN-Postamt", gruppe: "LN-Schritte", zustand: "nm", zustandText: "nicht gelesen", satz: `Schalter ${m[1]} von 9 im LN-Postamt: hier stehen die Stunden von Bahnhof 5, deren Leistungsnachweis im Schritt „${s[1]}“ ist. In der Übungswelt nicht gelesen.`, fakten: [["Stunden in diesem Schritt", "nicht gelesen"], ["Bahnhof 5 gesamt", std(A.glied(5).stunden)]], schluessel: "zwilling:messung_alles_1213", datei: "src/modules/zwillingRegler/kettePremium/wahrheit.js", funktion: `lnStufenMessen · LN_STUFEN.${s[0]}` };
    }
    if ((m = /^luecke\.g(\d)$/.exec(id))) {
      const n = +m[1], g = A.glied(n), vor = A.glied(n - 1);
      const satz = n === 3 ? `Schlucht vor Bahnhof 3: hier fallen die Stunden heraus, die geplant, aber nicht bestätigt sind. Die Zahl ist ${k13()}: es sind Stunden zu prüfen, kein endgültiger Verlust.` : `Schlucht zwischen „${vor.label}“ und „${g.label}“: hier fallen ${std(g.verlust)} aus der Kette und fließen ins Becken der Lücke.`;
      return { name: `Verlust vor „${g.label}“`, art: "Schlucht", gruppe: "Lücke", zustand: n === 3 ? "eng" : "zb", zustandText: n === 3 ? "wird korrigiert" : "Verlust", satz, fakten: [["Verlust", n === 3 ? k13() : `− ${std(g.verlust)}`], ...((g.jeProjekt || []).slice(0, 3).map((p) => [p.projekt, n === 3 ? "wird korrigiert" : `− ${std(p.verlust)}`]))], register: n === 3 ? ["Z-MON-04", "Z-KET-03"] : n === 2 ? ["Z-KET-02"] : [], datei: "src/modules/zwillingRegler/leitstand/kette.js", funktion: "verlusteJeGlied" };
    }
    if (id === "luecke") return { name: "Becken der Lücke", art: "Summe der Verluste", gruppe: "Lücke", zustand: "eng", zustandText: "offen", satz: `Becken der Lücke: hier sammelt sich, was aus allen Schluchten fällt. Diese Woche fehlen ${std(k.luecke)} zwischen „Beauftragt“ und dem letzten gemessenen Glied. Was noch nicht erfasst ist, zählt nicht als Verlust.`, fakten: [["Lücke", std(k.luecke)], ["Engpass", `Glied ${k.engpass} · ${A.glied(k.engpass).label}`], ...(k.projekte || []).map((p) => [p.projekt, std(p.luecke)])], register: ["Z-KET-06", "Z-ZIE-01", "Z-ZIE-03", "Z-LEI-07", "Z-LEI-13", "Z-LEI-10"], datei: "src/modules/zwillingRegler/kettePremium/wahrheit.js", funktion: "ketteWahrRechnen (Lücke, Engpass)" };
    if (id === "lv") return { name: "LV-Hülle", art: "Speicher (geschätzt)", gruppe: "Kette der Stunde", zustand: "nm", zustandText: "geschätzt", satz: "LV-Speicher neben dem Wasserturm: die Hülle des Leistungsverzeichnisses, geschätzt aus dem bestätigten Plan, den Abrufen und der Totzeit. Darum durchsichtig: sie zählt nie in Lücke oder Engpass.", fakten: [["Hülle", "geschätzt · in der Übungswelt nicht gelesen"], ["Ton", "über / knapp / im Rahmen"]], schluessel: "zwilling:messung_alles_1213", datei: "src/modules/zwillingRegler/kettePremium/lvBeobachter.js", funktion: "lvBeobachten · lvHuelle" };
    if ((m = /^bs\.([ABC])$/.exec(id))) {
      const pr = (k.projekte || []).find((p) => p.projekt.includes(`Baustelle ${m[1]}`));
      return { name: `Baustelle ${m[1]} (erfunden)`, art: "Baustelle der Übungswelt", gruppe: "Baustellen", zustand: pr && pr.luecke > 0 ? "zb" : "ok", zustandText: pr ? `Lücke ${std(pr.luecke)}` : "nicht gelesen", satz: pr ? `Baustelle ${m[1]} (erfunden): ihre Schichten bringen ${std(pr.basis)} in die Kette; am Ende kommen ${std(pr.ende)} an, ${std(pr.luecke)} fehlen. Auch hier hakt es bei Glied ${pr.engpass}.` : "Baustelle der Übungswelt.", fakten: pr ? [["Beauftragt", std(pr.basis)], ["Angekommen", std(pr.ende)], ["Lücke", std(pr.luecke)], ["Engpass", `Glied ${pr.engpass}`]] : [], datei: "src/modules/zwillingRegler/leitstand/kette.js", funktion: "verlusteJeGlied · ketteSumme je Projekt" };
    }
    if (id === "bed.gleis") return { name: "Gleis „28 Tage“", art: "Horizont der Bedingungen", gruppe: "Bedingungen", zustand: "ok", zustandText: "28 Tage", satz: "Gleis „28 Tage“: hier warten die geplanten Schichten von morgen bis in 28 Tagen. Die 8 Schranken prüfen, ob Person, Einweisung, Fahrzeug, Fahrt, Bett, Material, Kraftstoff und System stimmen; sie halten Stunden fest, bevor sie verloren gehen.", fakten: [["Horizont", "heute + 1 bis heute + 28 Tage"], ["Einstellbar", "Frist „bedingung_vorlauf“, 1–90 Tage"]], register: ["Z-KET-13"], datei: "src/modules/zwillingRegler/stundenKette.js", funktion: "BEDINGUNG_TAGE · bedingungVorlauf (leitstand/fristenWirken.js)" };
    if ((m = /^bed\.(.+)$/.exec(id))) {
      const b = bedObj(m[1]); if (!b) return null; const gn = bedGlied(b), nm = b.key === "system", offen = b.offen > 0;
      const zahl = nm ? "nicht gemessen" : b.inStunden ? (offen ? (b.offen === 1 ? "1 offener Fall" : `${b.offen} offene Fälle`) : "in Ordnung") : `${b.offen} ${b.einheit}`;
      const schl = ["person_regel", "fahrzeug"].includes(b.key) ? " Ein Schloss: Gültigkeit eines Nachweises, TÜV und Führerschein sind Fristen, die man nicht verstellt." : "";
      const reg = { einweisung: ["Z-KET-10"], fahrzeug: ["Z-KET-11"], kraftstoff: ["Z-KET-12"], unterkunft: ["Z-BED-01", "Z-BED-02", "Z-BED-03"], material: ["Z-BED-01", "Z-BED-02"] }[b.key] || [];
      return { name: b.label, art: `Bedingung · Schranke von ${PNAME(b.profil)}`, gruppe: "Bedingungen", zustand: nm ? "nm" : offen ? "zb" : "ok", zustandText: zahl, satz: `Schranke „${b.label}“ auf dem Gleis „28 Tage“, versorgt vom Stellwerk ${PNAME(b.profil)}: ${nm ? "keine Regel misst diese Bedingung bisher (nur „Konto fehlt“ unter einem Schlüssel)." : offen ? `${zahl} ${b.offen === 1 ? "hält" : "halten"} künftige Schichten fest; die Stunden dazu sind nicht gemessen.` : "die Schranke ist offen, alles in Ordnung."}${gn ? ` Sie gibt Glied ${gn} frei.` : ""}${schl}`,
        fakten: [["Offen", nm ? "nicht gemessen" : b.inStunden ? zahl : `${b.offen} ${b.einheit}`], ["Stunden", b.stundenText], ["Regeln", b.regeln.join(", ") || "keine"], ["Gibt frei", gn ? `Glied ${gn}` : "—"]], register: reg, schluessel: nm ? "zwilling:q1_konzept_1213" : undefined, datei: "src/modules/zwillingRegler/kettePremium/wahrheit.js", funktion: "bedingungenWahr · stundenKette.js#BEDINGUNGEN" };
    }
    if ((m = /^kette\.([a-z_]+)$/.exec(id))) {
      const d = ketteDef(m[1]); if (!d) return null; const irr = d.schritte.filter((s) => (s[3] || {}).u).length;
      return { name: `Kette · ${d.name}`, art: "Handlungskette (Dossier-Zug)", gruppe: "Handlungsketten", zustand: d.schluessel ? "zb" : "ok", zustandText: d.schluessel ? "hinter einem Schlüssel" : "programmiert", satz: `Dossier-Zug „${d.name}“: ${d.schritte.length} Schritte, jeder durch eine bestehende Tür der App, keiner ohne ausdrückliches Ja. Der goldene Schritt ist der Kernschritt${irr ? `; ${irr} ${irr > 1 ? "Schritte sind" : "Schritt ist"} nicht umkehrbar (Schloss)` : ""}. Start: ${d.start}.`, fakten: [["Schritte", String(d.schritte.length)], ["Kernschritt", SCHRITT_WORT[d.schritte[0][0]]], ["Träger", [...new Set(d.schritte.map((s) => PNAME(s[1])))].join(", ")], ["Ja für alle auf einmal", "nein (SAMMEL_JA_ERLAUBT = false)"]], schluessel: d.schluessel, datei: d.datei, funktion: `${m[1]} · ketteDefinition (repository.js#kettenRepository)` };
    }
    if ((m = /^kette\.([a-z_]+)\.(\d)$/.exec(id))) {
      const d = ketteDef(m[1]); if (!d) return null; const s = d.schritte[+m[2] - 1]; if (!s) return null; const zus = s[3] || {};
      const zst = zus.o ? "nm" : zus.u ? "eng" : "ok";
      return { name: `${d.name} · Schritt ${m[2]}`, art: zus.k ? "Kernschritt (Mautschranke)" : "Mautschranke", gruppe: "Kettenschritte", zustand: zst, zustandText: zus.o ? "ohne Tür" : zus.u ? "nicht umkehrbar" : "umkehrbar", satz: `Schranke ${m[2]} von „${d.name}“: ${SCHRITT_WORT[s[0]]}. Träger: ${PNAME(s[1])}. ${zus.o ? "Dieser Schritt hat keine Tür in der App (gestrichelt)." : `Er geht nur durch die bestehende Tür ${s[2]} und nur nach einem Ja.`}${zus.u ? ` Nicht umkehrbar: ${zus.u}.` : ""}${zus.k ? " Das ist der Kernschritt, den der Knopf nennt." : ""}`, fakten: [["Tür", s[2]], ["Träger", PNAME(s[1])], ["Umkehrbar", zus.u ? "nein" : "ja"]], schluessel: d.schluessel, datei: d.datei, funktion: `Schritt ${m[2]} · ${s[0]}` };
    }
    if ((m = /^prof\.([a-z]+)$/.exec(id))) {
      const p = m[1], v = PROF()[p], ex = (A.stadt().extra || {})[p];
      if (p === "lohn") return { name: "Lohnbuchhaltung", art: "Stellwerk · Glied 6", gruppe: "Profile", zustand: "nm", zustandText: "Lohn · ohne Link", lohn: true, satz: `Stellwerk der Lohnbuchhaltung: hält Glied 6 „Freigegeben“. Es bekommt ${v.last} Zeilen des Katalogs; der Zwilling ändert nie die Lohnberechnung. Grau und ohne Link.`, fakten: [["Zeilen", String(v.last)], ["Ziele", String(v.ziele.length)]], datei: "src/lib/roles.js", funktion: "DROLE_LABEL" };
      if (EXTRA[p]) {
        const s = { mitarbeiter: `Haltestelle der Mitarbeiter: was die Person selbst tut, bleibt bei ihr (${ex} Zeilen des Katalogs). Sie sieht in der Mitarbeiter-App ihre eigene kleine Zwilling-Leiste, nur lesend; die Tram fährt zu den Baustellen.`, sakra: `Haltestelle der SAKRA vor Ort: ${ex} Zeilen des Katalogs, z. B. ein abgelehnter LN. Ein eigenes Zwilling-Fenster gibt es noch nicht.`, cockpit: `Ganzes Cockpit: ein Pseudo-Profil. Seine ${ex} Zeilen (Dispo-Team, Chat, Mitteilungen, Anforderungen) falten sich in alle 15 Profile des Büros auf.` }[p];
        return { name: EXTRA[p], art: p === "cockpit" ? "Pseudo-Profil" : "Profil im Terrain", gruppe: "Profile", zustand: "ok", zustandText: `${ex} Zeilen`, satz: s, fakten: [["Zeilen im Katalog", String(ex)], ["Vertretung", "keine"]], datei: p === "cockpit" ? "supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql" : "src/modules/zwillingRegler/raccord7/MaZwilling.jsx", funktion: p === "cockpit" ? "zwilling_zeile_profile (cockpit → 15 Profile)" : "betroffene_person" };
      }
      if (!v) return null;
      const halt = profGlieder(p).map((g) => A.glied(+g.slice(1)).label).concat(profBed(p) ? [`Bedingung ${bedObj(profBed(p).slice(4)).label}`] : []);
      const rolle = p === "chefin" ? "regelt das Gesamtziel" : p === "teamleiter" ? "hält die Organisation" : halt.length ? `hält ${halt.join(", ")}` : "";
      const reg = p === "einsatzleiter" ? ["Z-LEI-10"] : [];
      return { name: PNAME(p), art: "Stellwerk eines Profils", gruppe: "Profile", zustand: "ok", zustandText: `${v.last} Zeilen`, satz: `Stellwerk ${PNAME(p)}: ${v.rolle} Es ${rolle}; seine Größe ist seine Last (${v.last} Zeilen des Katalogs). Oben ${v.ziele.length} Ziele als Lampen, vorn ${v.hebel.length} Hebel als Knöpfe; vertreten wird es von ${PNAME(VERTRETUNG[p])} (Vorschlag).`, fakten: [["Zeilen im Katalog", String(v.last)], ["Hält", halt.join(", ") || (p === "chefin" ? "Gesamtziel (Regler)" : p === "teamleiter" ? "Organisation" : "—")], ["Ziele", String(v.ziele.length)], ["Hebel", String(v.hebel.length)], ["Vertretung (Vorschlag)", PNAME(VERTRETUNG[p])]], register: reg, datei: "src/modules/zwillingRegler/etape4/profilRegelkreis.js", funktion: "PROFIL_REGELKREISE" };
    }
    if ((m = /^ziel\.([a-z]+)\.(\d+)$/.exec(id))) {
      const p = m[1], v = PROF()[p]; const zi = v && v.ziele[+m[2] - 1]; if (!zi) return null;
      const zst = !zi.messbar ? "nm" : zi.ohneHebel ? "zb" : "ok";
      return { name: `Ziel · ${zi.text}`, art: `Ziel von ${PNAME(p)}`, gruppe: "Ziele", zustand: zst, zustandText: !zi.messbar ? "noch nicht messbar" : zi.ohneHebel ? "ohne Hebel" : "messbar, mit Hebel", lohn: p === "lohn", satz: `Lampe auf dem Dach von ${PNAME(p)}: das Ziel „${zi.text}“. ${!zi.messbar ? "Keine Regel misst es, darum grau: es gilt nie als erreicht." : zi.ohneHebel ? "Es wird gemessen, aber keine Zeile des Katalogs ist sein Hebel: darum durchgestrichen." : `Gemessen mit ${zi.regeln.join(", ")}; ${zi.hebel.length} Hebel wirken darauf.`} Ist in der Übungswelt: nicht gelesen.`, fakten: [["Gemessen mit", zi.regeln.join(", ") || "keiner Regel"], ["Hebel", zi.hebel.join(", ") || "keiner"], ["Ist", "nicht gelesen"]], datei: "src/modules/zwillingRegler/etape4/profilRegelkreis.js", funktion: "PROFIL_REGELKREISE · ziele" };
    }
    if ((m = /^hebel\.([a-z]+)\.(\d+)$/.exec(id))) {
      const p = m[1], v = PROF()[p]; const hb = v && v.hebel[+m[2] - 1]; if (!hb) return null;
      const ziele = v.ziele.filter((zi) => zi.hebel.includes(hb)).map((zi) => zi.text);
      return { name: `Hebel · ${hb}`, art: `Knopf an ${PNAME(p)}`, gruppe: "Hebel", zustand: "ok", zustandText: "Hebel", satz: `Knopf „${hb}“ an der Fassade von ${PNAME(p)}: eine Handlung des Profils, die ein Ziel näher bringt${ziele.length ? ` („${ziele[0]}“${ziele.length > 1 ? ` und ${ziele.length - 1} weitere` : ""})` : ""}. Sie öffnet ein bestehendes Fenster der App, nichts läuft ohne Ja.`, fakten: [["Wirkt auf", ziele.join(" · ") || "—"], ["Profil", PNAME(p)]], datei: "src/modules/zwillingRegler/leitstand/ziele.js", funktion: "HEBEL" };
    }
    if ((m = /^ver\.([a-z]+)\.([a-z]+)$/.exec(id))) {
      const a = m[1], b = m[2]; const lohn = a === "lohn";
      return { name: `Vertretung · ${PNAME(a)} → ${PNAME(b)}`, art: "Umleitung (Vorschlag)", gruppe: "Vertretung", zustand: "nm", zustandText: "Vorschlag", lohn, satz: `Umleitungsbrücke: ist ${PNAME(a)} an einem Tag ganz abwesend, gehen seine Zeilen an ${PNAME(b)} und danach zurück. Es ist ein Vorschlag des Codes (gestrichelt); erst ein Geste der Leitung setzt ihn.`, fakten: [["Von", PNAME(a)], ["An", PNAME(b)], ["Stand", "Vorschlag, nicht gesetzt"]], datei: "src/modules/zwillingRegler/vertretungVorschlag.js", funktion: "VERTRETUNG_VORSCHLAG · zwilling_vertretung_setzen" };
    }
    return null;
  }

  // ---------- bezug ----------
  let BZ = null;
  function bezugKarte() {
    const B = new Map(); const add = (a, b) => { if (!a || !b || a === b) return; if (!B.has(a)) B.set(a, new Set()); if (!B.has(b)) B.set(b, new Set()); B.get(a).add(b); B.get(b).add(a); };
    for (let n = 1; n <= 7; n += 1) {
      const g = `g${n}`; ["soll", "frische", "totzeit", "beobachter"].forEach((s) => { if (IDS.has(`${s}.${g}`)) add(g, `${s}.${g}`); });
      if (IDS.has(`luecke.g${n}`)) { add(g, `luecke.g${n}`); add(`luecke.g${n}`, "luecke"); }
      add(g, `prof.${A.glied(n).profil}`); add(g, "rk.ziel"); add(g, "rk.vergleich"); add(`soll.${g}`, "rk.ziel");
      ablFuer(g).forEach((x) => add(g, x));
    }
    LN_STUFEN.forEach((s, i) => add("g5", `g5.s${i + 1}`));
    add("g7", "lv"); add("beobachter.g7", "lv"); add("luecke", `g${A.kette().engpass}`); add("luecke", "zw.tuerme");
    ["A", "B", "C"].forEach((b) => { add(`bs.${b}`, "g1"); add(`bs.${b}`, "prof.mitarbeiter"); add(`bs.${b}`, "luecke"); });
    add("prof.mitarbeiter", "prof.sakra"); add("prof.sakra", "g5");
    A.bedingungen().forEach((b) => { const id = `bed.${b.key}`; add(id, `prof.${b.profil}`); add(id, "bed.gleis"); const gn = bedGlied(b); if (gn) add(id, `g${gn}`); ablFuer(id).forEach((x) => add(id, x)); add(id, "rk.stoerung"); });
    KETTEN.forEach((d) => { const id = `kette.${d.code}`; d.schritte.forEach((s, j) => { add(id, `${id}.${j + 1}`); add(`${id}.${j + 1}`, `prof.${s[1]}`); }); [...d.glieder, ...d.bed].forEach((t) => add(id, t)); });
    add("kette.abwesenheit.5", "prof.fahrgemeinschaft"); add("kette.abwesenheit", "abl.abwesenheit_ersatz"); add("kette.baustellenende", "abl.baustellenende"); add("kette.audit_probe", "abl.audit_probe"); add("kette.neuer_auftrag", "abl.neue_baustelle"); add("kette.aufnahme", "abl.neueinstellung"); add("kette.erneuerung_nachweis", "abl.nachweis_ablauf"); add("kette.erneuerung_fuehrerschein", "abl.fuehrerschein_kontrolle");
    Object.keys(PROF_POS).forEach((p) => {
      const id = `prof.${p}`, v = PROF()[p]; if (!v) return;
      profGlieder(p).forEach((g) => add(id, g)); if (profBed(p)) add(id, profBed(p));
      v.ziele.forEach((zi, j) => { add(id, `ziel.${p}.${j + 1}`); zi.hebel.forEach((hb) => { const hi = v.hebel.indexOf(hb); if (hi >= 0) add(`ziel.${p}.${j + 1}`, `hebel.${p}.${hi + 1}`); }); });
      v.hebel.forEach((hb, j) => add(id, `hebel.${p}.${j + 1}`));
      if (p === "chefin") add(id, "rk.alarm");
    });
    Object.keys(PROF()).forEach((p) => add("prof.cockpit", `prof.${p}`));
    Object.entries(VERTRETUNG).forEach(([a, b]) => { add(`ver.${a}.${b}`, `prof.${a}`); add(`ver.${a}.${b}`, `prof.${b}`); });
    return B;
  }
  const SICHT = {
    "sicht.leitstand": () => ["g1", "g2", "g3", "g4", "g5", "g6", "g7", "luecke", "luecke.g2", "luecke.g3", "luecke.g4", "luecke.g5", "bed.gleis", ...BED_ORDER.map((b) => `bed.${b}`), "lv"],
    "sicht.mein": () => [...IDS].filter((i) => /^(prof|ver|ziel|hebel)\./.test(i)),
    "sicht.regler": () => [...IDS].filter((i) => /^(soll|totzeit)\.g\d$/.test(i) || /^ver\./.test(i) || /^hebel\./.test(i) || i === "bed.gleis"),
    "plan.stunde": () => [...IDS].filter((i) => /^g\d/.test(i) || /^(soll|frische|totzeit|beobachter)\.g/.test(i) || /^bs\./.test(i) || /^luecke/.test(i) || i === "lv"),
    "plan.organisation": () => [...IDS].filter((i) => /^(prof|ver|kette|ziel|hebel)\./.test(i)),
    "plan.dinge": () => ["bed.fahrzeug", "bed.material", "bed.unterkunft", "bed.kraftstoff", "kette.erneuerung_tuev", "kette.erneuerung_fuehrerschein", "kette.erneuerung_material", "prof.fuhrpark", "prof.material", "prof.unterkunft", "prof.kraftstoff", "prof.fahrgemeinschaft", "lv"],
  };
  function bezug(id, ctx) {
    A = ctx.A;
    if (SICHT[id]) return SICHT[id]();
    if (!BZ) BZ = bezugKarte();
    const s = BZ.get(id); return s ? [...s] : [];
  }

  // ---------- scénarios ----------
  const AW = (n) => `kette.abwesenheit.${n}`;
  Z.szenario({ id: "kette.montag0540", titel: "Montag 05:40", schritte: [
    { t: "05:40", text: "Eine Person meldet sich in der Mitarbeiter-App krank (Baustelle B, erfunden). Der Zwilling misst die Wirkung: Schicht offen (Glied 2–3), LN unvollständig (Glied 5), Fahrt neu, Bett frei.", licht: ["prof.mitarbeiter", "bs.B", "g2", "g3", "g5", "bed.fahrt", "bed.unterkunft", "prof.einsatzleiter", "prof.fahrgemeinschaft", "prof.unterkunft", "prof.lnb", "luecke.g3"], effekte: [{ art: "blitz", nach: "bs.B" }, { art: "signal", von: "bs.B" }, { art: "blitz", nach: "g3" }, { art: "blitz", nach: "bed.fahrt" }, { art: "blitz", nach: "bed.unterkunft" }] },
    { t: "05:41", text: "Die Kette „Abwesenheit“ wird vorbereitet: drei Ersatzleute aus dem Planungsassistenten, bestätigte Schichten bleiben fest. Nichts läuft ohne Ja.", licht: ["kette.abwesenheit", AW(1), AW(2), AW(3), AW(4), AW(5), AW(6), "g2", "prof.einsatzleiter"], effekte: [{ art: "signal", von: "kette.abwesenheit" }] },
    { t: "05:43", text: "Eine Karte geht an die Einsatzleitung: Wirkung, Optionen, ein Knopf. Sie wählt Option A. (Im Code: Ausnahmen mit zwei bis drei Optionen; die eine Karte ist Konzept.)", licht: ["prof.einsatzleiter", "kette.abwesenheit", AW(1), "hebel.einsatzleiter.1"], effekte: [{ art: "karte", von: "kette.abwesenheit", nach: "prof.einsatzleiter" }] },
    { t: "05:44", text: "Ja gegeben: der Kernschritt setzt den Ersatz in den Plan, dann Bestätigung anfordern, Personen informieren (nicht umkehrbar), Unterkunft und Fahrt prüfen. LN im Impakt: noch nicht programmiert. Lohn: keine Folge.", licht: [AW(1), AW(2), AW(3), AW(5), "g2", "bed.fahrt", "bed.unterkunft", "prof.unterkunft", "prof.fahrgemeinschaft", "g5"], effekte: [{ art: "hand", nach: AW(1) }, { art: "karte", von: AW(5), nach: "prof.unterkunft" }, { art: "karte", von: AW(5), nach: "prof.fahrgemeinschaft" }, { art: "hand", nach: "g5", gestrichelt: true }] },
    { t: "05:52", text: "Der Ersatz bestätigt. Bei der nächsten Messung zählt die Schicht in Glied 3 wieder als bestätigt; die Baustelle B ist gedeckt.", licht: ["g3", "g2", "bs.B", AW(2), "prof.mitarbeiter", "luecke"], effekte: [{ art: "stunden", von: "g2", nach: "g3" }, { art: "stunden", von: "bs.B", nach: "g1" }] },
  ] });
  const GL = ["g1", "g2", "g3", "g4", "g5"];
  Z.szenario({ id: "kette.montag1600", titel: "Montag 16:00 → 17:00", schritte: [
    { t: "16:00", text: "Schichtende auf Baustelle A (erfunden): die Stunden warten auf die Meldung „durchgeführt“.", licht: ["bs.A", "g4", "frische.g4", "prof.einsatzleiter"], effekte: [{ art: "stunden", von: "bs.A", nach: "g4" }] },
    { t: "16:06", text: "Die Durchführung wird erfasst (Ist-Zeit oder Präsenz). Glied 4 zählt die Stunden.", licht: ["g4", "bs.A", "totzeit.g4"], effekte: [{ art: "stunden", von: "g3", nach: "g4" }] },
    { t: "16:14", text: "LN fehlt: die Stunden stehen im LN-Postamt am Schalter „Ohne LN-Dokument“.", licht: ["g5", "g5.s9", "prof.lnb", "beobachter.g5"], effekte: [{ art: "signal", von: "g5" }] },
    { t: "16:22", text: "Plan für morgen geändert: eine Fahrt fehlt. Die Schranke „Fahrt“ geht herunter.", licht: ["bed.fahrt", "bed.gleis", "prof.fahrgemeinschaft", "g2"], effekte: [{ art: "blitz", nach: "bed.fahrt" }, { art: "karte", von: "bed.fahrt", nach: "prof.fahrgemeinschaft" }] },
    { t: "16:35", text: "Ein Nachweis läuft in 30 Tagen ab: der Zug „Erneuerung Nachweis“ wird vorgeschlagen (hinter einem Schalter).", licht: ["bed.person_regel", "kette.erneuerung_nachweis", "kette.erneuerung_nachweis.1", "kette.erneuerung_nachweis.2", "prof.verwaltung"], effekte: [{ art: "karte", von: "kette.erneuerung_nachweis", nach: "prof.verwaltung" }] },
    { t: "16:41", text: "Engpass bei „Bestätigt“: die Schichten von morgen warten auf Bestätigung.", licht: ["g3", "luecke.g3", "prof.einsatzleiter", "soll.g3"], effekte: [{ art: "signal", von: "g3" }] },
    { t: "16:50", text: "Der Zwilling schlägt Ersatz vor. Nichts startet allein: es wartet auf ein Ja.", licht: ["kette.ersatz_schichten", "kette.ersatz_schichten.1", "prof.einsatzleiter"], effekte: [{ art: "hand", nach: "kette.ersatz_schichten.1", gestrichelt: true }] },
    { t: "17:00", text: "Neue Messung: Soll gegen Ist an allen Bahnhöfen, die Uhren sind wieder frisch.", licht: [...GL, ...GL.map((g) => `frische.${g}`), ...GL.map((g) => `soll.${g}`), "luecke"], effekte: [{ art: "signal", von: "luecke" }] },
  ] });

  Z.schicht({ name: "kette", plaetze, bauen: bauenAlles, bezug, info });
})();
