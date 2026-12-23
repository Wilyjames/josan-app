// Die erfundene Welt des Zählers anschluss-mittel.mjs : was die App füllt, und der Satz, an dem man es auf einer Karte erkennt. Kein echter Name, kein echter Betrag.
import { createHash } from "node:crypto"; import { slug } from "../../src/lib/format.js";
const lies = async (db, key, leer) => { const r = (await db.query("select value from public.app_state where key=$1", [key])).rows[0]; const v = r && r.value; return typeof v === "string" ? JSON.parse(v) : v ?? leer; };
const legen = async (db, key, wert) => { const t = (await db.query("select data_type t from information_schema.columns where table_schema='public' and table_name='app_state' and column_name='value'")).rows[0].t; await db.query(`insert into public.app_state(key,value) values($1,$2::${t}) on conflict (key) do update set value=excluded.value`, [key, JSON.stringify(wert)]); };
const FUNKTION = { 100: "Sicherungsposten", 150: "Sakra", 300: "Schaltantragsteller", 325: "Bahnübergangsposten" };

export async function weltMittel(db) {
  const W = { personen: [], typen: [], psa: 0 }, sd = await lies(db, "app:stammdaten", {}), V = await lies(db, "state:verwaltung", {});
  // Lot 1 : ein Vertrag für jede zweite Person, ein Urlaubskonto für jede dritte
  sd.vertragsWochenstunden = {}; V.urlaubKonto = V.urlaubKonto || {};
  sd.mitarbeiter.forEach((m, i) => { const p = { id: m.id, name: m.name, std: null, urlaub: null }; if (i % 2 === 0) { p.std = 31 + i / 2; sd.vertragsWochenstunden[m.id] = [{ ab: "2026-01-01", stunden: p.std }]; } if (i % 3 === 0) { p.urlaub = 21 + i; V.urlaubKonto[m.id] = { jahr: new Date().getFullYear(), anspruch: p.urlaub, genommen: 2, uebertrag: 0 }; } W.personen.push(p); });
  W.typen = V.dokumentTypen.filter((t) => (t.voraussetzungFuerFunktionen || []).length).map((t) => ({ name: t.name, id: t.id, fuer: FUNKTION[t.voraussetzungFuerFunktionen[0].slice(0, 3)] || t.voraussetzungFuerFunktionen[0].slice(0, 3), n: V.maDokumente.filter((d) => d.typId === t.id && !d.deletedAt).length }));
  W.dokumente = V.maDokumente.filter((d) => !d.deletedAt && W.typen.some((t) => t.id === d.typId)).map((d) => ({ typ: W.typen.find((t) => t.id === d.typId), wer: (sd.mitarbeiter.find((m) => m.id === d.mitarbeiterId) || {}).name })).filter((d) => d.wer);
  // PSA : die ersten Plätze der laufenden Woche
  const mo = new Date(); mo.setDate(mo.getDate() - ((mo.getDay() + 6) % 7)); const deTag = `${String(mo.getDate()).padStart(2, "0")}.${String(mo.getMonth() + 1).padStart(2, "0")}`;
  const zeile = (await db.query("select key,value from public.app_state where key like 'plan:week:' || $1 || '-%'", [deTag])).rows[0], psaq = {}; W.psa = [];
  if (zeile) { const w = typeof zeile.value === "string" ? JSON.parse(zeile.value) : zeile.value, tag = zeile.key.slice("plan:week:".length); (w.blocks || []).forEach((b, bi) => (b.p || []).forEach((r, pi) => (r || []).forEach((p, d) => { if (p && p[1] && W.psa.length < 12) { psaq[`${tag}_${bi}_${d}_${pi}`] = { ts: new Date().toISOString(), name: p[1] }; W.psa.push(p[1]); } }))); /* gepackt : lib/woche.js#packWeek */ }
  // Lot 2 : Übergaben, Policen, Tankbelege und ihr Weg in die Buchhaltung
  const vor = (n) => new Date(Date.now() - n * 86400000), iso = (n) => vor(n).toISOString(), tag = (n) => iso(n).slice(0, 10), de = (n) => tag(n).split("-").reverse().join(".");
  const F = await lies(db, "state:fuhrpark", {}), K = await lies(db, "state:fuelreq", {}); W.wagen = []; W.tanken = [];
  F.protokolle = []; F.versicherungen = [];
  F.fahrzeuge.filter((f) => f.status !== "stillgelegt").forEach((f, i) => {
    const x = { kz: f.kennzeichen, km: 41200 + i * 1311, mangel: i % 2 ? null : `Delle Nummer ${i} an der Tür`, schluessel: i % 3 ? 2 : null, nr: `PROBE-${700 + i}`, beitrag: 111 + i, tag: de(20 + i) };
    F.protokolle.push({ id: `am-p${i}`, fahrzeugId: f.id, kennzeichen: f.kennzeichen, maId: f.mitarbeiterId, maName: "Probe", art: "uebernahme", km: x.km, tank: "3/4", zustand: "sauber", maengel: x.mangel, ts: `${tag(20 + i)}T10:00:00.000Z`, formular: { schluesselAnzahl: x.schluessel, zustand: { karosserie: "ok", reifen: "ok" } } });
    F.versicherungen.push({ id: `am-v${i}`, fahrzeugId: f.id, versicherungsnummer: x.nr, von: "2026-01-01", bis: "2027-12-31", beitrag: x.beitrag, status: "aktiv" }); W.wagen.push(x);
  });
  // Lot 6 : was die Bildschirme Fahrten, ADAC, Kfz-Kosten, Ereignisse und Fahrzeugpostfach wissen ; jedes dritte Fahrzeug ohne alles
  F.kfzKosten = []; F.dokumente = []; F.ereignisse = (F.ereignisse || []).filter((e) => e.typ === "panne"); W.akte = [];
  F.fahrzeuge.filter((f) => f.status !== "stillgelegt").forEach((f, i) => {
    const x = { kz: f.kennzeichen, voll: i % 3 < 2, betrag: 210 + i, tag: de(0), jahr: tag(0).slice(0, 4), fahrt: `Probefahrt ${i}x` }; f.adac = x.voll; f.adacBis = x.voll ? "2027-10-31" : null; W.akte.push(x);
    if (x.voll) { F.kfzKosten.push({ id: `am-kk${i}`, fahrzeugId: f.id, art: "reparatur", betrag: x.betrag, datum: tag(0), bezeichnung: "Probereparatur" }); F.dokumente.push({ id: `am-d${i}`, fahrzeugId: f.id, art: "fahrzeugschein", titel: "GEHEIM", ts: iso(0) }); F.ereignisse.push({ id: `am-er${i}`, fahrzeugId: f.id, typ: "wartung", datum: tag(0), beschreibung: "GEHEIM" }); }
    if (x.voll) K.anfragen.push({ id: `am-f${i}`, maId: sd.mitarbeiter[i % 20].id, name: sd.mitarbeiter[i % 20].name, fahrzeugId: f.id, startAdresse: "GEHEIM Weg 2", zielAdresse: "GEHEIM Weg 3", schichtInfo: { datum: tag(0), baustelle: x.fahrt }, umwege: [], kmBerechnet: 60 + i, betragFreigegeben: 5, status: "abgeschlossen", createdAt: iso(1), updatedAt: iso(0) });
  });
  const LEX = ["gesendet", "wartet_freigabe", "fehler", "aufgegeben"], WORT = { gesendet: "an die Buchhaltung übergeben", wartet_freigabe: "wartet auf die Freigabe", fehler: "Fehler bei der Übergabe", aufgegeben: "gescheitert" };
  for (let i = 0; i < 12; i++) {   // die Hälfte diese Woche, die Hälfte vor Wochen abgeschlossen
    const m = sd.mitarbeiter[i], n = i < 6 ? 1 : 30 + i, x = { wer: m.name, tankstelle: `Probetank ${i}x`, tag: de(n), km: 7 + i, grund: `Werkzeug ${i}x holen`, menge: 30 + i, lex: LEX[i % 4], wort: WORT[LEX[i % 4]] };
    K.anfragen.push({ id: `am-a${i}`, maId: m.id, name: m.name, fahrzeugId: F.fahrzeuge[0].id, schichtInfo: { datum: tag(n), baustelle: "" }, umwege: [{ adresse: "GEHEIM Weg 1", grund: x.grund, km: x.km }], kmBerechnet: 50, kmEinfach: 21 + i, hinRueck: true, bearbeiter: `Prüfbüro ${i}x`, bearbeitetAm: iso(n), betragFreigegeben: 5, status: "abgeschlossen", createdAt: iso(n + 1), updatedAt: iso(n) });
    K.transaktionen.push({ id: `am-t${i}`, anfrageId: `am-a${i}`, betrag: 5, gesendetAm: iso(n) });
    K.belege.push({ id: `am-b${i}`, transaktionId: `am-t${i}`, belegBetrag: 5, status: "geprueft", geprueftAm: iso(n), createdAt: iso(n), tankstelle: x.tankstelle, kmStand: 50000 + i, ocrTickets: [{ station: x.tankstelle, datum: tag(n), kraftstoff: "Diesel", menge: x.menge, unsicher: [] }] }); W.tanken.push(x);
    await db.query("insert into public.kraftstoff_lexoffice_belege(beleg_id,voucher_nummer,status,beleg_datum,gesendet_am) values($1,$2,$3,$4,$5) on conflict do nothing", [`am-b${i}`, `TB-${String(i).padStart(10, "0")}`, x.lex, tag(n), x.lex === "gesendet" ? iso(n) : null]);
  }
  await legen(db, "state:fuhrpark", F); await legen(db, "state:fuelreq", K);
  // Lot 3 : Gründe der Entscheidungen zur Unterkunft, und das Lager
  W.bett = []; W.artikel = [];
  for (let i = 0; i < 12; i++) {
    const m = sd.mitarbeiter[i], art = i < 6 ? "unterkunft" : i < 9 ? "zurueck" : "fahrt", x = { wer: m.name, art, grund: `Probegrund ${i}x wegen der Nachtschicht`, weg: `Rücknahme ${i}x` };
    const d = { id: `am-u${i}`, mitarbeiterId: m.id, mitarbeiterName: m.name, baustelle: `Probefeld ${i}`, von: tag(40 + i), bis: tag(38 + i), wahl: art === "fahrt" ? "fahrt" : "unterkunft", notiz: x.grund, schritt: "beendet", ...(art === "zurueck" ? { zurueckgenommen: true, ruecknahmeGrund: x.weg } : {}) };
    await db.query("insert into public.unterkunft_entscheidungen(id,baustelle,von,bis,wahl,zurueckgenommen,daten) values($1,$2,$3,$4,$5,$6,$7)", [d.id, d.baustelle, d.von, d.bis, d.wahl, art === "zurueck", d]); W.bett.push(x);
  }
  // Lot 8 : Kandidaten für eine Unterkunft, von der App und von Hand
  W.kandidat = [];
  for (let i = 0; i < 6; i++) { const auto = i % 2 === 0, x = { wer: sd.mitarbeiter[i + 3].name, ort: `Kandidatenfeld ${i}`, soll: auto ? `Warum: ${200 + i} km über 100 km (einfache Fahrt)` : `Von Hand eingetragen am ${de(1)} von Hand ${i}x` }; W.kandidat.push(x);
    const d = { id: `am-kd${i}`, mitarbeiterId: sd.mitarbeiter[i + 3].id, mitarbeiterName: x.wer, baustelle: x.ort, von: tag(-20 - i), bis: tag(-22 - i), quelle: auto ? "automatisch" : "hand", angelegtAm: tag(1), angelegtVon: auto ? null : `Hand ${i}x`, grund: auto ? `${200 + i} km ≥ 100 km (einfache Fahrt)` : "GEHEIM Grund", entfernt: false };
    await db.query("insert into public.unterkunft_kandidaten(id,baustelle,von,bis,entfernt,daten) values($1,$2,$3,$4,false,$5)", [d.id, d.baustelle, d.von, d.bis, d]); }
  const M = await lies(db, "state:material", {}); M.inventar = (M.inventar || []).filter((a) => !a.geloescht); M.bewegungen = M.bewegungen || [];
  for (let i = 0; i < 16; i++) {
    const x = { name: `Probeartikel ${i}x`, bestand: 20 + i, draussen: i % 4 ? 3 + i : 0, mindest: i === 5 ? 15 : null, preis: i % 2 ? 7 + i : 0, tag: de(1), wer: sd.mitarbeiter[i].name };   // Artikel 5 : 25 Stück, 8 draußen, 17 frei ; Artikel 9 unter dem Mindestbestand
    if (i === 9) x.mindest = 18; x.frei = x.bestand - x.draussen; x.knapp = x.mindest != null && x.frei < x.mindest;
    M.inventar.push({ id: `am-m${i}`, name: x.name, einheit: "Stück", bestand: x.bestand, mindest: x.mindest, preis: x.preis });
    if (x.draussen) M.bewegungen.push({ id: `am-x${i}`, typ: "ausgabe", artikelId: `am-m${i}`, artikel: x.name, menge: x.draussen, baustelle: `Probefeld ${i}`, empfaengerId: sd.mitarbeiter[i].id, empfaenger: x.wer, ts: iso(1) }); W.artikel.push(x);
  }
  W.qr = [0, 1, 2].map((i) => `Probefeld ${i}`); M.baustellenQr = Object.fromEntries(W.qr.map((n) => [n.toLowerCase(), { baustelle: n, token: "GEHEIMTOKEN", erzeugtAm: iso(2), alt: [] }]));
  await legen(db, "state:material", M);
  // Lot 4 : Nachweise, ihre Anforderungen, Rückmeldungen, Verträge, Kosten, Bewertungen
  const L = await lies(db, "state:ln", {}), P = await lies(db, "state:projekte", []), woche = (n) => { const m = new Date(mo); m.setDate(m.getDate() - 7 * n); const s = new Date(m); s.setDate(s.getDate() + 6); const z = (x) => [x.getDate(), x.getMonth() + 1].map((y) => String(y).padStart(2, "0")).join("."); return `${z(m)}-${z(s)}.${String(s.getFullYear() % 100).padStart(2, "0")}`; };
  W.ln = Object.entries(L).filter(([, r]) => r && r.fname && r.ts && /^(geprueft|hochgeladen)$/.test(r.st)).sort((a, b) => b[1].ts.localeCompare(a[1].ts)).slice(0, 55).map(([, r], i) => { r.fname = `Nachweis ${i}x.pdf`; if (r.st === "geprueft") { r.pruefer = `Prüfer ${i % 7}x`; r.pruefTs = r.ts; } return { datei: r.fname, pruefer: r.pruefer || null }; });
  W.anfragen = [0, 1].map((i) => ({ titel: `Probefeld ${i}`, mahnungen: i + 1 })); W.rueck = []; W.kosten = []; W.noten = []; W.faelle = []; W.vertraege = [];
  await legen(db, "state:lnanfragen", W.anfragen.map((x, i) => ({ id: `am-l${i}`, key: `${woche(1)}|${i}`, tag: woche(1), bi: i, titel: x.titel, von: tag(8), bis: tag(6), empfaenger: ["GEHEIM Eins"], status: "offen", mahnungen: x.mahnungen, letzteMahnung: iso(2), wer: "GEHEIM Zwei", createdAt: iso(5) })));
  for (let i = 0; i < 77; i++) W.rueck.push({ wer: sd.mitarbeiter[i % 20].name, am: de(2 + Math.floor(i / 20)), nein: i % 3 === 0, tel: i % 2 === 1 });
  await legen(db, "state:warueck", W.rueck.map((x, i) => ({ id: `am-r${i}`, tag: woche(0), name: x.wer, umfang: "woche", schichtKey: null, antwort: x.nein ? "abgelehnt" : "bestaetigt", grund: x.nein ? "GEHEIM Grund" : null, quelle: x.tel ? "telefon" : "whatsapp", empfangen_am: `${tag(2 + Math.floor(i / 20))}T10:00:00.000Z`, erfasst_am: iso(1), st: "validiert" })));
  P.slice(0, 2).forEach((p, i) => { const x = { titel: p.titel, ag: `Probebahn ${i}x`, nr: `VG-${40 + i}x`, was: `Gleis ${i}x erneuern`, best: `BE-${i}x` }; p.vertrag = { auftraggeber: x.ag, auftraggeberStelle: "Stelle Probe", auftraggeberAdresse: "GEHEIM Weg 9", vergabeNr: x.nr, massnahme: x.was }; (p.lose || []).forEach((l) => { l.bestellNr = x.best; }); W.vertraege.push(x); });
  V.kostenPositionen = V.kostenPositionen || []; for (let i = 0; i < 80; i++) { const x = `Probekosten ${i}x`; V.kostenPositionen.push({ id: `am-k${i}`, bezeichnung: x, kategorie: "Büro", betrag: 10 + i, datum: tag(3 + (i % 20)), wirkung: "global" }); W.kosten.push(x); }
  const E = [], St = []; for (let i = 0; i < 33; i++) { const m = sd.mitarbeiter[i % 20]; E.push({ id: `am-e${i}`, mitarbeiterId: m.id, quelle: i % 2 ? "ln_verspaetung" : "dokument_verspaetung", delta: -2 - (i % 3), createdAt: `${tag(3 + i)}T10:00:00.000Z`, notiz: "GEHEIM Notiz" }); W.noten.push({ wer: m.name, punkte: 2 + (i % 3), am: de(3 + i) }); }
  for (let i = 0; i < 4; i++) { const m = sd.mitarbeiter[i], da = i % 2 === 0; St.push({ id: `am-s${i}`, baustelle: "Musterstadt Gbf", betreff: `Vorfall ${i}x`, text: "GEHEIM Text", status: "offen", verursacher: [m.id], verteiler: [], antworten: da ? { [m.id]: { text: "GEHEIM Antwort", ts: iso(1) } } : {}, schuldfrage: {}, createdAt: iso(4) }); W.faelle.push({ wer: m.name, betreff: `Vorfall ${i}x`, da }); }
  await legen(db, "state:notation", { bewertungEreignisse: E, stellungnahmen: St, notenVorschlaege: [] }); await legen(db, "state:ln", L); await legen(db, "state:projekte", P);
  // Lot 5 : was die App schon auf der Karte hat: 17 Wohnorte, 3 Baustellen, jede zweite Strecke gemessen
  const schluessel = (pr, r) => pr + createHash("sha256").update(`${pr}\u0000${r}`).digest("hex").slice(0, 32), P4 = (p) => `${p.lat.toFixed(4)},${p.lon.toFixed(4)}`, bsAdr = Object.entries(sd.baustellenAdr).slice(0, 3); W.wege = []; W.punkte = 0;
  const heim = sd.mitarbeiter.slice(0, 17).map((m, i) => [m, { lat: 49 + i / 20, lon: 8 + i / 25 }]), ziel = bsAdr.map(([n, a], i) => [n, a, { lat: 50 + i / 7, lon: 9 - i / 9 }]);
  for (const [a, p] of [...heim.map(([m, p]) => [m.start, p]), ...ziel.map(([, a, p]) => [a, p])]) { await legen(db, schluessel("geo:", slug(a)), p); W.punkte++; }
  let nr = 0; for (const [m, a] of heim) for (const [ort, , b] of ziel) { const km = nr % 2 ? null : 21.5 + nr; if (km) await legen(db, schluessel("route:", `${P4(a)}_${P4(b)}`), km); W.wege.push({ id: m.id, wer: m.name, ort, km }); nr++; }
  if (zeile) { const w = typeof zeile.value === "string" ? JSON.parse(zeile.value) : zeile.value, plan = new Set(); (w.blocks || []).forEach((b) => (b.p || []).forEach((r) => (r || []).forEach((p, d) => { if (p && p[1]) plan.add(`${p[1]}|${(b.t || [])[d]}`); }))); for (const x of W.wege) x.geplant = plan.has(`${x.wer}|${x.ort}`); W.plan = [...plan].map((x) => x.split("|")); }
  await legen(db, "state:psaq", psaq); await legen(db, "app:stammdaten", sd); await legen(db, "state:verwaltung", V);
  return W;
}
const h = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
export const FELDER = [
  { lot: 1, name: "Vertragsstunden der Person", soll: (W) => W.personen.filter((p) => p.std).map((p) => [p.name, new RegExp(`von ${h(p.std)} Vertragsstunden`)]) },
  { lot: 1, name: "für welche Funktion ein Nachweis verlangt ist", soll: (W) => W.dokumente.map((d) => [d.wer, new RegExp(`Verlangt für [^.]*${d.typ.fuer}`)]) },
  { lot: 1, name: "wie viele Schichten er betrifft", soll: (W) => W.dokumente.map((d) => [`${d.typ.name} – ${d.wer}`, /betrifft \d+ Schicht|diese Woche keine Schicht damit/]) },
  { lot: 1, name: "Urlaub: Anspruch und Rest", soll: (W) => W.personen.filter((p) => p.urlaub).map((p) => [p.name, new RegExp(`noch ${p.urlaub - 2} von ${p.urlaub} Tagen`)]) },
  { lot: 1, name: "PSA vor der Schicht bestätigt", soll: (W) => [...new Set(W.psa)].map((n) => [n, /PSA vor der Schicht: bei [1-9]/]) },
  { lot: 2, name: "Kilometer bei der Übergabe", soll: (W) => W.wagen.map((x) => [x.kz, `${String(x.km).replace(/(\d{3})$/, ".$1")} km bei der Übergabe am ${x.tag}`]) },
  { lot: 2, name: "Mangel bei der Übergabe", soll: (W) => W.wagen.filter((x) => x.mangel).map((x) => [x.kz, `Mangel notiert am ${x.tag}: ${x.mangel}`]) },
  { lot: 2, name: "Zustand des Fahrzeugs", soll: (W) => W.wagen.map((x) => [x.kz, /Zustand in Ordnung/]) },
  { lot: 2, name: "Zahl der Schlüssel", soll: (W) => W.wagen.filter((x) => x.schluessel).map((x) => [x.kz, `Übergeben mit ${x.schluessel} Schlüsseln`]) },
  { lot: 2, name: "Versicherung: Ende und Vertrag", soll: (W) => W.wagen.map((x) => [x.kz, `Versichert bis 31.12.2027, Vertrag ${x.nr}`]) },
  { lot: 2, name: "Versicherung: Beitrag", soll: (W) => W.wagen.map((x) => [x.kz, `Beitrag der Versicherung: ${x.beitrag},00`]) },
  { lot: 2, name: "Tankstelle", soll: (W) => W.tanken.map((x) => [x.wer, `Getankt bei ${x.tankstelle} am ${x.tag}`]) },
  { lot: 2, name: "Umweg, Grund eingetragen oder nicht", soll: (W) => W.tanken.map((x) => [x.wer, `${x.km} km Umweg, Grund eingetragen`]) },
  { lot: 2, name: "Artikel und Menge vom Beleg", soll: (W) => W.tanken.map((x) => [x.wer, `Auf dem Beleg: Diesel, ${x.menge} Liter`]) },
  { lot: 2, name: "Übergabe an die Buchhaltung", soll: (W) => W.tanken.map((x) => [x.wer, new RegExp(`${x.tankstelle}.*${x.wort}`)]) },
  { lot: 6, name: "ADAC-Schutz", soll: (W) => W.akte.filter((x) => x.voll).map((x) => [x.kz, "ADAC-Schutz bis 31.10.2027"]) },
  { lot: 6, name: "Kfz-Kosten des Jahres", soll: (W) => W.akte.filter((x) => x.voll).map((x) => [x.kz, new RegExp(`Kosten ${x.jahr}: ${x.betrag},00.€ in 1 Eintrag, zuletzt Reparatur am ${x.tag}`)]) },
  { lot: 6, name: "Ereignisse am Fahrzeug", soll: (W) => W.akte.filter((x) => x.voll).map((x) => [x.kz, `zuletzt Wartung am ${x.tag}`]) },
  { lot: 6, name: "Dokumente im Fahrzeugpostfach", soll: (W) => W.akte.filter((x) => x.voll).map((x) => [x.kz, "1 Dokument im Fahrzeugpostfach, zuletzt Fahrzeugschein"]) },
  { lot: 6, name: "nichts eingetragen: gesagt", soll: (W) => W.akte.filter((x) => !x.voll).map((x) => [x.kz, /Noch nicht eingetragen: ADAC-Schutz/]) },
  { lot: 6, name: "Fahrten und Kilometer des Monats", soll: (W) => W.akte.map((x) => [x.kz, x.voll ? /\d+ Fahrt(en)? im [A-Z][a-zä]+ \d{4}, [\d.,]+ km bei/ : /Im [A-Z][a-zä]+ \d{4} keine Fahrt eingetragen|\d+ Fahrt(en)? im/]) },
  { lot: 8, name: "Strecke der Tankfahrt", soll: (W) => W.tanken.map((x, i) => [x.wer, `Strecke: ${21 + i} km einfach, hin und zurück`]) },
  { lot: 8, name: "wer das Geld freigegeben hat, wann", soll: (W) => W.tanken.slice(0, 6).map((x, i) => [x.wer, `Freigegeben am ${x.tag} von Prüfbüro ${i}x`]) },
  { lot: 8, name: "Kandidat für ein Bett: woher, warum", soll: (W) => W.kandidat.map((x) => [x.ort, x.soll]) },
  { lot: 8, name: "ohne Fahrt: Entfernung der Person", soll: () => [[null, /keine Fahrt eingetragen, (\d+(,\d)? km einfach, |Adresse |Entfernung )/]] },
  { lot: 3, name: "Grund für das Bett", soll: (W) => W.bett.map((x) => [x.wer, x.art === "fahrt" ? "Fahrt statt Bett, Grund eingetragen" : "Grund für das Bett eingetragen"]) },
  { lot: 3, name: "Grund einer Rücknahme", soll: (W) => W.bett.filter((x) => x.art === "zurueck").map((x) => [x.wer, /Zurückgenommen.*Grund eingetragen/]) },
  { lot: 3, name: "Artikel mit eigener Karte", soll: (W) => W.artikel.map((x) => [null, `"n":"${x.name}"`]) },
  { lot: 7, name: "letzte Bewegung mit Menge, Tag und Person", soll: (W) => W.artikel.map((x) => [x.name, x.draussen ? `Zuletzt am ${x.tag}: ${x.draussen} Stück ausgegeben an ${x.wer}` : "Noch keine Bewegung gebucht"]) },
  { lot: 7, name: "Preis je Stück", soll: (W) => W.artikel.map((x) => [x.name, x.preis ? new RegExp(`Preis: ${x.preis},00.€ je Stück`) : "Preis nicht eingetragen"]) },
  { lot: 7, name: "Bedarf nach dieser Woche", soll: (W) => W.artikel.map((x) => [x.name, /Nach dieser Woche (nichts eingeplant|eingeplant: )/]) },
  { lot: 7, name: "QR-Code der Baustelle", soll: (W) => W.qr.map((n) => [null, `${n}: QR-Code erstellt am`]) },
  { lot: 3, name: "im Lager und auf Baustellen", soll: (W) => W.artikel.map((x) => [x.name, `${x.frei} Stück im Lager, ${x.draussen} auf Baustellen`]) },
  { lot: 3, name: "unter dem Mindestbestand (freier Bestand)", soll: (W) => W.artikel.filter((x) => x.knapp).map((x) => [x.name, `Nur ${x.frei} Stück frei im Lager, mindestens ${x.mindest}`]) },
  { lot: 4, name: "Datei des Leistungsnachweises", soll: (W) => W.ln.map((x) => [null, x.datei]) },
  { lot: 4, name: "Prüfer des Leistungsnachweises", soll: (W) => W.ln.filter((x) => x.pruefer).map((x) => [null, new RegExp(`${x.datei}[^"]*geprüft von ${x.pruefer}`)]) },
  { lot: 4, name: "Anforderung eines Nachweises", soll: (W) => W.anfragen.map((x) => [`Nachweis angefordert: ${x.titel}`, `${x.mahnungen}-mal erinnert`]) },
  { lot: 4, name: "Rückmeldung per WhatsApp oder Telefon", soll: (W) => W.rueck.map((x) => [x.wer, new RegExp(`Antwort per ${x.tel ? "Telefon" : "WhatsApp"} am ${x.am}: ${x.nein ? "abgelehnt" : "bestätigt"}`)]) },
  { lot: 4, name: "Auftraggeber", soll: (W) => W.vertraege.map((x) => [x.titel, `Auftraggeber: ${x.ag}`]) },
  { lot: 4, name: "Vergabe-Nummer und Maßnahme", soll: (W) => W.vertraege.map((x) => [x.titel, `Vergabe ${x.nr}, Maßnahme ${x.was}`]) },
  { lot: 4, name: "Bestellnummer des Loses", soll: (W) => W.vertraege.map((x) => [x.titel, `Bestellung ${x.best}`]) },
  { lot: 4, name: "Kosten ohne Baustelle in einer Karte", soll: (W) => W.kosten.map((x) => [null, new RegExp(`Kosten ohne Baustelle".*${x}[",]`)]) },
  { lot: 4, name: "Punkte der Bewertung", soll: (W) => W.noten.map((x) => [`Bewertung – ${x.wer}`, new RegExp(`−${x.punkte} Punkte: [^"]* am ${x.am}`)]) },
  { lot: 4, name: "Stellungnahme liegt vor oder fehlt", soll: (W) => W.faelle.map((x) => [x.betreff, new RegExp(`${x.wer}: Note [^"]*Stellungnahme ${x.da ? "liegt vor" : "fehlt"}`)]) },
  { lot: 5, name: "Entfernung zur geplanten Baustelle, mit ihrer Herkunft", soll: (W) => (W.plan || []).map(([wer, ort]) => [wer, new RegExp(`Fahrt nach ${ort}: [\\d.,]+ km einfach, (aus der Tankanfrage|in der App gemessen|auf der Karte gemessen|nur geschätzt)|Fahrt nach ${ort}: (Adresse|Entfernung)`)]) },
  { lot: 5, name: "gemessene Strecke im Rechenkern", kern: true, soll: (W) => W.wege.filter((x) => x.km).map((x) => [x.id, x.ort, x.km]) },
];
