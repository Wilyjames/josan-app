// ============================================================
//  LOT C · 03.11.2026 — EINE WELT IN PROD-GRÖSSE FÜR DIE PARTS (« eigen »).
//
//  Erfunden, deterministisch (eigener Zufall mit Saat), in der Form und
//  Größe von Prod am 03.11. (lesend gezählt) : state:zeitbefunde ≈ 100 kB,
//  state:verwaltung ≈ 230 kB (571 maDokumente, 32 Typen), app:stammdaten
//  (90 Fiches), state:msgs ≈ 420 kB (463), state:personalakte (462
//  Dokumente), Planwochen um heute herum, …  Jeder Schlüssel trägt EIGENE
//  Einträge des Mitarbeiters « m-001 » (Anna Muster), FREMDE von « m-002 »
//  (Bert Beispiel) mit dem Merkmal GEHEIM_M2 in Feldern, die die Part des
//  MA nie zeigen darf, und Einträge ohne maId (nur der Name).
//  DATEN ERFUNDEN.
// ============================================================

export const MA_ID = "m-001";
export const MA_NAME = "Anna Muster";
export const MA2_ID = "m-002";
export const MA2_NAME = "Bert Beispiel";
export const GEHEIM_M2 = "GEHEIM-M2-7f3a";

function zufall(saat) {
  let s = saat >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const NAMEN = ["Anna Muster", "Bert Beispiel", "Carla Chef", "Dieter Dach", "Emil Erde", "Frieda Feld", "Gustav Graben",
  "Hanna Hof", "Ivo Insel", "Jana Jahr", "Karl Kran", "Lena Linde", "Mira Moor", "Nico Nord", "Olga Ost", "Paul Pfad"];
const name = (i) => (i < NAMEN.length ? NAMEN[i - 1] || NAMEN[0] : `Person ${String(i).padStart(3, "0")} Probe`);
const mid = (i) => `m-${String(i).padStart(3, "0")}`;
const text = (r, n) => { let t = ""; while (t.length < n) t += ["Gleis ", "Weiche ", "Schotter ", "Schwelle ", "Kabel ", "Mast "][Math.floor(r() * 6)]; return t.slice(0, n); };
const iso = (d) => d.toISOString().slice(0, 10);

/** Montag (UTC) der Woche von `d`, um `w` Wochen verschoben. */
function montag(w) {
  const d = new Date(); d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + 7 * w);
  return d;
}
const tagVon = (m) => { const s = new Date(m); s.setUTCDate(s.getUTCDate() + 6);
  const f = (x) => `${String(x.getUTCDate()).padStart(2, "0")}.${String(x.getUTCMonth() + 1).padStart(2, "0")}`;
  return `${f(m)}-${f(s)}.${String(s.getUTCFullYear()).slice(2)}`; };

export function welt(saat = 31103) {
  const r = zufall(saat);
  const W = {};
  const N_MA = 90;

  // --- app:stammdaten -------------------------------------------------------
  W["app:stammdaten"] = {
    dispoPin: "4711", chefTel: "+49 30 000", dokumentRegel: "streng", fuelBudget: 120, istToleranz: 15, preis: 1.7,
    rollen: Object.fromEntries(Array.from({ length: 14 }, (_, i) => [`r${i}`, { name: `Rolle ${i}`, rechte: ["a", "b"] }])),
    schreibrechte: Object.fromEntries(Array.from({ length: 14 }, (_, i) => [`s${i}`, ["x"]])),
    funktionen: ["150", "175", "300", "SA", "Bahnerder"], kunden: Array.from({ length: 14 }, (_, i) => ({ id: `k${i}`, name: `Kunde ${i}` })),
    pausenregel: [{ ab: 6, min: 30 }, { ab: 9, min: 45 }, { ab: 12, min: 60 }], austritte: { [mid(80)]: "2026-09-30" },
    mitarbeiter: Array.from({ length: N_MA }, (_, j) => { const i = j + 1; return {
      id: mid(i), name: name(i), email: `p${i}@welt.test`, tel: `+49 170 ${1000 + i}`, pin: String(1000 + i),
      geburtstag: `19${70 + (i % 30)}-0${1 + (i % 9)}-1${i % 9}`, notfallName: i === 2 ? GEHEIM_M2 : `Notfall ${i}`, notfallTel: "0800",
      ausweisNr: `A${i}X`, steuerklasse: String(1 + (i % 5)), vertrag: i === 2 ? GEHEIM_M2 : "unbefristet", urlaubTage: 28,
      start: "2024-01-01", geo: { lat: 52.5 + i / 1000, lng: 13.4 }, personalnr: `P${i}`, funktionen: [i % 4 ? "300" : "150 SA"],
      einsatzbereich: i % 15 === 0 ? "buero" : "bau", notiz: text(r, 120) }; }),
  };

  // --- plan:week:* (16 Wochen um heute) ------------------------------------
  const wochen = [];
  for (let w = -6; w <= 9; w++) {
    const m = montag(w); const tag = tagVon(m);
    const blocks = Array.from({ length: 14 }, (_, bi) => ({
      a: `Strecke ${bi}, km ${10 + bi}`, rn: `R${bi}`, t: Array.from({ length: 7 }, (_, d) => (d < 5 ? `Ort ${bi}` : "")),
      d: Array.from({ length: 7 }, (_, d) => (d < 5 ? ["07:00", `Kunde ${bi % 14}`] : null)),
      p: Array.from({ length: 6 }, (_, pi) => Array.from({ length: 7 }, (_, d) => {
        if (d >= 5) return null;
        const i = ((bi * 6 + pi + w * 3 + 90) % N_MA) + 1;
        const eigen = (bi === 2 && pi === 0) || (bi === 5 && pi === 1 && d < 3);
        const mi = eigen ? 1 : (i === 1 ? 3 : i);
        const ersatz = bi === 7 && pi === 2 && d === 1;
        return [mi % 4 ? "300" : "150 SA", name(mi), ersatz ? MA_NAME : "", d === 0 ? "1" : "", mid(mi), ersatz ? MA_ID : "", "", "x"];
      })),
      m: [["Schotter", "t", d0(r)]],
    }));
    wochen.push(tag);
    W[`plan:week:${tag}`] = { tag, monday: m.toISOString(), blocks };
  }
  function d0(rr) { return Math.floor(rr() * 10); }

  // --- state:antraege --------------------------------------------------------
  W["state:antraege"] = Array.from({ length: 60 }, (_, k) => { const i = (k % 12) + 1; const krank = k % 3 === 0;
    const v = iso(montag(Math.floor(k / 12) - 2));
    return { id: `a${k}`, name: name(i), ...(k % 7 === 6 ? {} : { maId: mid(i) }), typ: krank ? "krank" : "urlaub", art: krank ? "krank" : "url",
      von: v, bis: v, status: "offen", detail: i === 2 ? GEHEIM_M2 : "Detail", grund: i === 2 ? GEHEIM_M2 : "Grund", fileId: `f${k}`, fname: `au${k}.pdf`,
      auNachgereicht: false, auVorhanden: krank, betrag: 100 + k, erstellt: "2026-10-01T08:00:00Z" }; });

  // --- Schicht-Karten : anwesen, psaq, ln ------------------------------------
  W["state:anwesen"] = {}; W["state:psaq"] = {}; W["state:ln"] = {};
  for (const [wi, tag] of wochen.entries()) {
    if (wi < 3 || wi > 12) continue;
    for (let bi = 0; bi < 14; bi += 1) for (let d = 0; d < 5; d += 2) for (let pi = 0; pi < 3; pi++) {
      const k = `${tag}_${bi}_${d}_${pi}`;
      W["state:anwesen"][k] = { st: (bi + pi) % 3 ? "da" : "krank", grund: pi === 2 && bi !== 7 ? GEHEIM_M2 : "Stau", name: `x${pi}`, ts: 1730000000000 + bi };
      if (pi === 0) W["state:psaq"][k] = { ok: true, wer: name(pi + 1) };
    }
    for (let bi = 0; bi < 14; bi += 3) {
      W["state:ln"][`${tag}|${bi}|${bi % 5}`] = { menge: bi, notiz: text(r, 40), wer: name(1 + (bi % 3)) };
      W["state:ln"][`${tag}|${bi}|box`] = { box: true };
    }
  }

  // --- state:msgs (≈ 420 kB) --------------------------------------------------
  W["state:msgs"] = Array.from({ length: 463 }, (_, k) => { const i = (k % 9) + 1;
    return { id: `msg${k}`, maId: mid(i), from: k % 2 ? "ma" : "dispo", name: name(i), text: (i === 2 ? GEHEIM_M2 + " " : "") + text(r, 780),
      topic: `t${k % 5}`, ts: 1730000000000 + k, rd: k % 2 === 0, rm: false }; });

  // --- state:material ----------------------------------------------------------
  W["state:material"] = {
    inventar: Array.from({ length: 25 }, (_, k) => ({ id: `inv${k}`, name: `Artikel ${k}`, bestand: k * 3 })),
    bewegungen: Array.from({ length: 80 }, (_, k) => ({ id: `b${k}`, artikelId: `inv${k % 25}`, typ: "aus", menge: 2, einheitNr: `E${k}`, baustelle: `Bau ${k % 7}`,
      ts: 1730000000000 + k, geplantFuer: "2026-11-04", empfaengerId: mid((k % 6) + 1), empfaenger: name((k % 6) + 1), wer: "Lager", notiz: k % 6 === 1 ? GEHEIM_M2 : "n" })),
    verbrauch: Array.from({ length: 30 }, (_, k) => ({ id: `v${k}`, artikelId: `inv${k % 25}`, name: "Schotter", menge: 1, einheit: "t", einheitNr: `E${k}`, ts: 1730000000000 + k,
      storniert: false, quelle: "app", akteur: name((k % 4) + 1), geheim: k % 4 === 1 ? GEHEIM_M2 : "", schicht: { sid: `s${k}`, baustelle: "B", tag: "Mo", x: k % 4 === 1 ? GEHEIM_M2 : "" } })),
    rueckgaben: Array.from({ length: 12 }, (_, k) => ({ id: `r${k}`, maId: mid((k % 3) + 1), maName: name((k % 3) + 1), menge: 1 })),
    nichtErhalten: Array.from({ length: 6 }, (_, k) => ({ id: `n${k}`, gemeldetVon: name((k % 3) + 1), person: name((k % 3) + 1) })),
    audit: Array.from({ length: 53 }, (_, k) => ({ id: `au${k}`, maId: mid((k % 5) + 1), wer: name((k % 5) + 1), was: text(r, 60) })),
    baustellenQr: Object.fromEntries(Array.from({ length: 44 }, (_, k) => [`q${k}`, { b: `Bau ${k}` }])),
    vorschlagEntscheidungen: { x: { ok: true } }, geloeschteStammdaten: [{ id: "alt" }], qrEinzelKategorien: {},
  };

  // --- state:fuelreq -------------------------------------------------------------
  W["state:fuelreq"] = {
    anfragen: Array.from({ length: 40 }, (_, k) => ({ id: `fa${k}`, maId: k % 9 === 8 ? undefined : mid((k % 4) + 1), maName: name((k % 4) + 1), name: name((k % 4) + 1),
      betrag: 50 + k, bearbeiter: "Dispo", bearbeitungNotiz: k % 4 === 1 ? GEHEIM_M2 : "" })),
    transaktionen: Array.from({ length: 40 }, (_, k) => ({ id: `ft${k}`, anfrageId: `fa${k}`, betrag: 40 + k })),
    belege: Array.from({ length: 30 }, (_, k) => ({ id: `fb${k}`, transaktionId: `ft${k}`, datei: `beleg${k}.jpg` })),
    chats: Array.from({ length: 20 }, (_, k) => ({ id: `fc${k}`, transaktionId: `ft${k}`, text: k % 4 === 1 ? GEHEIM_M2 : "ok" })),
    bewegungen: Array.from({ length: 30 }, (_, k) => ({ id: `fw${k}`, maId: mid((k % 4) + 1), betrag: k })),
    lohnabzuege: Array.from({ length: 10 }, (_, k) => ({ id: `fl${k}`, maId: mid((k % 4) + 1), maName: name((k % 4) + 1), betrag: k })),
    rueckzahlungen: Array.from({ length: 10 }, (_, k) => ({ id: `fr${k}`, maName: name((k % 4) + 1), anfrageId: `fa${k}`, betrag: k })),
    konten: Object.fromEntries([1, 2, 3, 4].map((i) => [mid(i), { saldo: i * 10, notiz: i === 2 ? GEHEIM_M2 : "" }])),
    verbrauchRegeln: { a: 1, b: 2 }, belegverluste: [],
  };

  // --- state:tankbelegzuordnung (Beleg → Kasten) --------------------------------
  W["state:tankbelegzuordnung"] = Object.fromEntries(Array.from({ length: 30 }, (_, k) => [`fb${k}`, { kasten: `K${k}`, wer: name((k % 4) + 1) }]));
  // --- LAUF 4 ln-l123 L-2 : Kanal SAKRA, LN-Klärung, LN-Anfragen (Parts des MA) ----
  W["state:sakrakanal"] = { messages: Array.from({ length: 60 }, (_, k) => ({ id: `sk${k}`, ts: `2026-11-0${1 + (k % 5)}T08:${String(k % 60).padStart(2, "0")}:00Z`,
    vonName: k % 5 === 0 && k % 4 !== 1 ? name(1) : "LN-Management", vonId: k % 5 === 0 && k % 4 !== 1 ? mid(1) : "", vonRolle: k % 5 === 0 && k % 4 !== 1 ? "sakra" : "lnb",
    text: k % 4 === 1 ? GEHEIM_M2 : `Kanal ${k}`, gelesenVon: [],
    ...(k % 4 === 1 ? { an: { id: mid(2), name: name(2) } } : k % 4 === 2 ? { anListe: [{ id: mid(1), name: name(1) }] } : {}) })) };
  W["state:lnklaerung"] = wochen.slice(0, 4).flatMap((tag, w) => Array.from({ length: 8 }, (_, bi) => ({ id: `kl${w}-${bi}`,
    ref: { weekTag: tag, bi, tag: bi % 5 }, status: "offen", frage: bi === 7 ? GEHEIM_M2 : `Frage ${bi}`, von: "LN-Management" })));
  W["state:lnanfragen"] = Array.from({ length: 24 }, (_, k) => ({ id: `la${k}`, key: `K${k}|box`, status: "offen",
    titel: k % 3 === 1 ? GEHEIM_M2 : `Anfrage ${k}`, empfaenger: [{ id: mid((k % 3) + 1), name: name((k % 3) + 1) }] }));

  // --- state:fuhrpark ------------------------------------------------------------
  W["state:fuhrpark"] = {
    fahrzeuge: Array.from({ length: 48 }, (_, k) => ({ id: `fz${k}`, kennzeichen: `B-JS ${k}`, name: `Wagen ${k}`, typ: "Transporter", verbrauch: 9, tuevBis: "2027-01-01",
      status: "aktiv", adac: true, adacNummer: `AD${k}`, adacBis: "2027", sitze: 6, createdAt: "2025", mitarbeiterId: k % 5 === 0 ? MA_ID : (k % 5 === 1 ? MA2_ID : null),
      fahrgestell: k % 5 === 1 ? GEHEIM_M2 : `VIN${k}`, km: 10000 + k })),
    zuordnungen: Array.from({ length: 20 }, (_, k) => ({ id: k % 6 ? `z${k}` : undefined, fahrzeugId: `fz${k}`, von: "2026-10-01", bis: null, mitarbeiterId: mid((k % 3) + 1), notiz: k % 3 === 1 ? GEHEIM_M2 : "" })),
    protokolle: Array.from({ length: 30 }, (_, k) => ({ id: `p${k}`, fahrzeugId: `fz${k % 48}`, kennzeichen: "B", art: "ab", km: k, tank: 1, ts: k, maId: mid((k % 3) + 1), bemerkung: k % 3 === 1 ? GEHEIM_M2 : "" })),
    dokumente: [{ id: "d1", maId: MA_ID }, { id: "d2", maId: MA2_ID, datei: GEHEIM_M2 }],
    ereignisse: [{ id: "e1", meldungMaId: MA_ID }, { id: "e2", meldungMaId: MA2_ID, text: GEHEIM_M2 }],
    fahrzeugAnfragen: [{ id: "q1", maId: MA_ID, maName: MA_NAME }, { id: "q2", maName: MA2_NAME, grund: GEHEIM_M2 }, { id: "q3", maName: MA_NAME }],
    fuehrerscheine: { [MA_ID]: { klasse: "B" }, [MA2_ID]: { klasse: GEHEIM_M2 } }, einstellungen: { a: 1, b: 2 },
    kfzKosten: [{ id: "k1", betrag: 99 }], versicherungen: Array.from({ length: 34 }, (_, k) => ({ id: `v${k}`, praemie: k })),
  };

  // --- state:notation --------------------------------------------------------------
  W["state:notation"] = {
    stellungnahmen: Array.from({ length: 12 }, (_, k) => ({ id: `st${k}`, betreff: `B${k}`, baustelle: "X", createdAt: "2026", status: "offen",
      verursacher: [mid((k % 3) + 1), mid(((k + 1) % 3) + 1)], antworten: { [mid((k % 3) + 1)]: "ja", [MA2_ID]: GEHEIM_M2 }, intern: GEHEIM_M2 })),
    notenVorschlaege: Array.from({ length: 6 }, (_, k) => ({ id: `nv${k}`, mitarbeiterId: mid((k % 3) + 1), quelle: "puenktlichkeit", status: "vorgeschlagen" })),
    bewertungEreignisse: [{ id: "be1", notiz: GEHEIM_M2 }], regeln: { a: 1 }, regelnVerlauf: [{ v: 1 }],
  };

  // --- state:verwaltung (≈ 230 kB) ---------------------------------------------------
  const typen = Array.from({ length: 32 }, (_, k) => ({ id: `typ${k}`, name: `Typ ${k}`, kategorie: k % 8 === 0 ? "medizinisch" : (k % 8 === 1 ? "" : "allgemein") }));
  W["state:verwaltung"] = {
    dokumentTypen: typen, dokumentTypenDublettenVersion: 2, dokumentTypenStandardVersion: 3, dokumentTypenPapierkorb: [],
    maDokumente: Array.from({ length: 571 }, (_, k) => ({ id: `md${k}`, mitarbeiterId: mid((k % 90) + 1), typId: `typ${k % 33}`, titel: `Dokument ${k}`,
      notiz: k % 90 === 1 ? GEHEIM_M2 : text(r, 120), dateiId: `dt${k}`, fileId: `fi${k}`, fname: `f${k}.pdf`, dateiName: `Datei ${k}.pdf`, ablaufAm: "2027-01-01",
      hochgeladenAm: "2026-10-01T10:00:00Z", status: "ok", groesse: 1000 + k })),
    maFunktionen: Object.fromEntries(Array.from({ length: 102 }, (_, k) => [`f${k}`, { name: `Funktion ${k}` }])),
    schulungen: Array.from({ length: 40 }, (_, k) => ({ id: `sch${k}`, thema: `Thema ${k}`, von: "a", datum: "2026", bis: "b", bisDatum: "2027", ablaufAm: "2027",
      notiz: "n", ...(k % 5 === 4 ? {} : { mitarbeiterId: mid((k % 4) + 1) }), kosten: k % 4 === 1 ? GEHEIM_M2 : 100, intern: k % 4 === 1 ? GEHEIM_M2 : "" })),
    urlaubKonto: Object.fromEntries(Array.from({ length: 14 }, (_, k) => [mid(k + 1), { tage: 28, rest: k, notiz: k === 1 ? GEHEIM_M2 : "" }])),
    urlaubVorlage: { tage: 28 }, uebertragVerfallGebucht: { 2025: true }, medizinischZugriffe: [{ wer: "x", grund: GEHEIM_M2 }],
    psaArtikel: [{ id: "psa1" }], psaBestellungen: [{ id: "pb1" }], psaArtikelPapierkorb: [], psaBestellungenPapierkorb: [],
    schulungenPapierkorb: [], kostenPositionen: [{ id: "kp", betrag: 1 }], kostenPapierkorb: [], urlaubFreigaben: {},
  };

  // --- state:personalakte (462 Dokumente) --------------------------------------------
  W["state:personalakte"] = {
    dokumente: Object.fromEntries(Array.from({ length: 462 }, (_, k) => [`md${k}`, { typ: k % 9 === 0 ? "au" : "vertrag", medizinisch: k % 11 === 0,
      betrag: 100 + k, titel: `Akte ${k}`, notiz: text(r, 40) }])),
    medizinischZugriffe: [{ wer: "y" }],
  };

  // --- state:zeitbefunde (≈ 100 kB) -----------------------------------------------------
  W["state:zeitbefunde"] = Object.fromEntries(Array.from({ length: 300 }, (_, k) => [`zb${k}`, {
    sid: `s${k}`, tag: "2026-10-12", person: name((k % 9) + 1), ort: "Bau", quellen: ["ist", "plan"], klaerungRef: k % 7 ? null : `kl${k}`, ts: 1730000000000 + k,
    ...(k % 3 === 0 ? {} : { korrekturen: Array.from({ length: k % 4 }, (_, j) => ({ id: `k${j}`, minuten: j * 5, grund: text(r, 30),
      ...(j % 2 === 0 ? { satzCentProStunde: 1850 + j, abweichungCent: 12 * j } : {}) })) }) }]));

  // --- state:dispoprofiles --------------------------------------------------------------
  W["state:dispoprofiles"] = Object.fromEntries(Array.from({ length: 39 }, (_, k) => [`p${k + 1}@welt.test`, { name: name(k + 1), tel: `0${k}`, geburtstag: k === 1 ? GEHEIM_M2 : "1980-01-01" }]));

  // --- state:sonstige_antraege ------------------------------------------------------------
  W["state:sonstige_antraege"] = {
    antraege: Array.from({ length: 20 }, (_, k) => ({ id: `sa${k}`, mitarbeiterId: mid((k % 4) + 1), ...(k % 5 === 0 && k % 4 !== 1 ? { zielMitarbeiterId: MA_ID } : {}),
      betrag: 10 + k, abzuege: [k], abzugBetrag: k, abzugMonat: "2026-11", abzugGrund: k % 4 === 1 ? GEHEIM_M2 : "g", abzugFaellig: true })),
    checkins: Array.from({ length: 10 }, (_, k) => ({ id: `ci${k}`, mitarbeiterId: mid((k % 4) + 1) })),
  };

  // --- Lohn-Schnappschüsse ------------------------------------------------------------------
  const jeMa = Object.fromEntries([1, 2, 3].map((i) => [mid(i), { betrag: 1000 * i, brutto: 2000 * i, abzuege: 300, auszahlung: 1700 * i, name: name(i) }]));
  W["state:bueroabschluss"] = { "2026-10": { schnappschuss: { lohn: { jeMitarbeiter: jeMa, summe: 1 } }, am: "2026-11-01" } };
  W["state:buerokonfig"] = Object.fromEntries([1, 2, 3].map((i) => [mid(i), { fixgehalt: 3000 * i, foto: `f${i}` }]));
  W["state:lohnfreigabe"] = Object.fromEntries([1, 2, 3].map((i) => [`2026-10|${mid(i)}`, { monat: "2026-10", mitarbeiterId: mid(i), name: name(i), status: "freigegeben", brutto: 2000 * i }]));   // 07.11 lohn-mineurs L-D7 (20261107155100)
  W["state:monatsabschluss"] = { "2026-10": { schnappschuss: { lohn: { jeMitarbeiter: jeMa, grundlagen: { satz: 1 } } }, status: "zu" } };

  // --- Fahrgemeinschaft ------------------------------------------------------------------------
  W["state:fahrgemeinschaften"] = { fahrgemeinschaften: Array.from({ length: 12 }, (_, k) => ({ id: `fg${k}`, datum: "2026-11-04", baustelle: "B", zielOrt: "Z",
    abfahrtZeit: "06:00", uhrzeit: "06:00", status: "offen", plaetze: "4", fahrer: { maId: mid((k % 3) + 1), name: name((k % 3) + 1) },
    mitfahrer: [{ maId: mid(((k + 1) % 3) + 1), name: name(((k + 1) % 3) + 1) }], absagen: { [MA2_ID]: { grund: GEHEIM_M2 }, [MA_ID]: { grund: "krank" } },
    notiz: k % 3 === 1 ? GEHEIM_M2 : "" })) };
  W["state:fahrgemeinschaft"] = { fahrten: Array.from({ length: 10 }, (_, k) => ({ id: `ft${k}`, fahrerId: mid((k % 3) + 1), fahrerName: name((k % 3) + 1),
    mitfahrer: [{ maId: mid(((k + 2) % 3) + 1), name: name(((k + 2) % 3) + 1) }], notiz: k % 3 === 2 ? GEHEIM_M2 : "" })) };
  W["state:fahrgemeinschaft_vorschlaege"] = { vorschlaege: [{ id: "v1", fuer: MA2_ID, text: GEHEIM_M2 }] };
  W["state:fahrgemeinschaft_probleme"] = { probleme: [{ id: "pr1", von: MA_NAME }, { id: "pr2", von: MA2_NAME, text: GEHEIM_M2 }] };

  // --- dieselben Schlüssel im Demo-Raum (zwei) ---------------------------------------------------
  W["demo:state:msgs"] = W["state:msgs"].slice(0, 40);
  W["demo:app:stammdaten"] = { ...W["app:stammdaten"], mitarbeiter: W["app:stammdaten"].mitarbeiter.slice(0, 20) };
  return { werte: W, wochen };
}
