// ============================================================
//  LOT G2 · DIE WELT DER SPIEGEL-BANK (03.11.2026) — ERFUNDENE DATEN (Musterstadt).
//
//  Eine Basis : alle Migrationen ausser den neuen (NEU), seed, Konten,
//  Schalter wie Prod (read_from, kv_spiegel : lesend gesehen 03.11.,
//  prod-schalter-0311.json), Planungstabellen (Wochen, Baustellen, Schichten,
//  Zeilen, Mitarbeiter) und die Spiegel-Schlüssel in Prod-Grösse und
//  Prod-Gestalt (Felder, Anzahl Einträge : nur die Gestalt, keine Werte).
//  Die Spiegel werden über die Auslöser selbst gefüllt (insert in app_state).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, spielenOhne, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

export const uid = (i) => `00000000-0000-4000-8000-0000000c77${String(i).padStart(2, "0")}`;
export const KONTEN = {
  master: { sub: uid(1), role: "disposition", drole: "master" },
  el: { sub: uid(2), role: "disposition", drole: "einsatzleiter" },
  lohn: { sub: uid(3), role: "disposition", drole: "lohn" },
  ma: { sub: uid(5), role: "mitarbeiter", drole: null, ma: ["m-1", "Anna Muster"] },
};
export const claimsVon = (k) => k === "dienst" ? "" : k === "service" ? JSON.stringify({ role: "service_role" })
  : JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" });

export function zufall(seed) { let s = seed >>> 0; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }

export const NAMEN = ["Anna Muster", ...Array.from({ length: 25 }, (_, i) => "Mann" + i + " Probe")];
export const WOCHEN = ["05.10-11.10.26", "12.10-18.10.26", "19.10-25.10.26", "26.10-01.11.26", "02.11-08.11.26"];
export const MA_NAMEN = NAMEN.slice(0, 22).concat(Array.from({ length: 20 }, (_, i) => "Weitere" + i));  // 4 aus conf2 ohne Stammsatz

/** Werte in Prod-Grösse und -Gestalt (lesend 03.11. : Felder und Anzahlen). */
export function werte(seed = 7) {
  const r = zufall(seed);
  const txt = (n) => { let s = ""; while (s.length < n) s += "Musterstadt " + Math.floor(r() * 1e6) + " "; return s.slice(0, n); };
  const ts = () => `2026-10-${String(1 + Math.floor(r() * 28)).padStart(2, "0")}T0${Math.floor(r() * 9)}:00:00.000Z`;
  const obj = (felder, n, i, pre) => Object.fromEntries(felder.map((f) => [f, f === "id" ? `${pre}${i}` : /Am$|ts$|At$/.test(f) ? ts() : txt(Math.max(3, Math.floor(n / felder.length)))]));
  const liste = (felder, anz, gr, pre) => Array.from({ length: anz }, (_, i) => obj(felder, gr, i, pre));
  const mitStatus = (l, wert) => l.map((e) => ({ ...e, status: wert }));   // n'appelle pas r() : le reste du monde ne bouge pas
  const mitFeld = (l, feld, wert) => l.map((e, i) => ({ ...e, [feld]: typeof wert === "function" ? wert(i) : wert }));   // idem : pas de r()
  const conf2 = {};
  for (const w of WOCHEN) for (const m of NAMEN) {
    const schichten = {};
    const anz = 2 + Math.floor(r() * 4);
    for (let s = 0; s < anz; s++) {
      const e = { st: ["bestaetigt", "abgelehnt", "pendeln", "offen"][Math.floor(r() * 4)], ts: ts(), quelle: r() < 0.2 ? "whatsapp" : "app", v: "fp" + s,
        snap: { d: "Mo", u: "07:00-15:00", b: "Baustelle " + s, t: "", f: "" } };
      if (e.st === "abgelehnt") e.grund = "krank";
      if (r() < 0.1) delete e.ts;
      if (r() < 0.1) { e.stellvertretend = true; e.erfasst_von = "Disposition"; }
      schichten[`b${s}:t${Math.floor(r() * 7)}:p${Math.floor(r() * 2)}`] = e;
    }
    conf2[`${w}_${m}`] = { ts: ts(), schichten, gedeckt: { am: ts(), schluessel: Object.keys(schichten).slice(0, 2) } };
  }
  const conf = {};
  for (const w of WOCHEN.slice(2)) for (const m of NAMEN.slice(0, 20)) conf[`${w}_${m}`] = ts() + (r() < 0.3 ? "|whatsapp" : "");
  const fzRef = (l) => l.map((e, i) => ({ ...e, fahrzeugId: "fz" + (i % 48) }));
  const MSG = ["from", "id", "maId", "name", "rd", "rm", "text", "topic", "ts", "von"];
  return {
    "state:conf2": conf2,
    "state:conf": conf,
    "state:msgs": liste(MSG, 463, 880, "msg-"),
    "state:koordination": {
      // 05.11 (train 15) : status = une valeur de la liste (CHECK E8 koordination_kv_eintraege_status_liste), pas du texte de remplissage
      todos: mitStatus(liste(["abhaengigVon", "baustelle", "beschreibung", "besitzerId", "besitzerName", "createdAt", "deadline", "id", "status", "titel", "statusVerlauf", "mitwirkende"], 7, 1000, "t"), "offen"),
      ziele: mitStatus(liste(["beschreibung", "createdAt", "id", "status", "titel", "periode", "rolle"], 3, 600, "z"), "offen"),
      berichte: [], entscheidungen: [], entscheidungAufschuebe: [],
    },
    "state:material": {
      audit: liste(["aktion", "artikel", "artikelId", "baustelle", "id", "menge", "notiz", "ts", "wer"], 53, 380, "au"),
      inventar: liste(["bestand", "einheit", "gruppe", "id", "kategorie", "lager", "mindest", "name", "notiz", "preis", "standort"], 25, 270, "inv"),
      verbrauch: [], bewegungen: liste(["artikelId", "baustelle", "empfaenger", "id", "menge", "notiz", "ts", "typ", "wer"], 8, 480, "bw"),
      rueckgaben: liste(["artikelId", "baustelle", "id", "maId", "menge", "status"], 1, 470, "rg"),
      baustellenQr: Object.fromEntries(Array.from({ length: 44 }, (_, i) => ["b" + i, { qr: txt(150) }])),
      nichtErhalten: [], qrEinzelKategorien: {}, geloeschteStammdaten: ["x"], vorschlagEntscheidungen: { a: txt(200), b: txt(200) },
    },
    "state:fuhrpark": {
      dokumente: [], fahrzeuge: liste(["adac", "createdAt", "fahrzeugart", "hersteller", "id", "kennzeichen", "mitarbeiterId", "name", "notiz", "status", "typ"], 48, 400, "fz").map((e, i) => ({ ...e, typ: i % 5 ? "auto" : "bus", status: "verfuegbar", kennzeichen: "MU-" + i })),
      kfzKosten: [], ereignisse: [], protokolle: fzRef(liste(["art", "fahrzeugId", "id", "km", "ts", "wer"], 1, 530, "pr")),
      zuordnungen: fzRef(liste(["bis", "fahrzeugId", "id", "mitarbeiterId", "von"], 3, 270, "zo")), einstellungen: { a: 1, b: 2 },
      fuehrerscheine: Object.fromEntries(Array.from({ length: 14 }, (_, i) => ["m-" + i, { klasse: "B", bis: "2030-01-01", notiz: txt(100) }])),
      versicherungen: fzRef(liste(["beitrag", "bis", "createdAt", "fahrzeugId", "id", "kennzeichen", "status", "von"], 34, 330, "vs")), fahrzeugAnfragen: [],
    },
    "state:fuelreq": {
      // 05.11 (train 15) : status de la liste (CHECK E8 kraftstoff_kv_eintraege_status_liste)
      chats: [], belege: mitStatus(liste(["belegBetrag", "createdAt", "id", "status", "tankstelle", "transaktionId", "revisionen"], 3, 860, "be"), "eingereicht"), konten: {},
      anfragen: mitStatus(liste(["baustellen", "betragVorschlag", "createdAt", "id", "maId", "motiv", "name", "status", "startAdresse"], 5, 1000, "an"), "eingereicht"),
      bewegungen: liste(["betrag", "createdAt", "grund", "id", "maId"], 2, 230, "fb"), lohnabzuege: [], belegverluste: [],
      transaktionen: liste(["anfrageId", "betrag", "gesendetAm", "id"], 3, 180, "tr"), rueckzahlungen: [], verbrauchRegeln: { pkw: 7, lkw: 12 },
    },
    "app:stammdaten": {
      psa: {}, preis: 1.7, kunden: Array.from({ length: 14 }, (_, i) => "Kunde" + i), rollen: Object.fromEntries(Array.from({ length: 14 }, (_, i) => ["r" + i, "x"])),
      chefTel: "", imports: [], dispoPin: "123456", austritte: Object.fromEntries(Array.from({ length: 26 }, (_, i) => ["m-" + (60 + i), { am: "2026-09-01", grund: txt(100) }])),
      verbrauch: 9, fuelBudget: 0, funktionen: Array.from({ length: 5 }, (_, i) => ({ code: "F" + i, kuerzel: "f" + i, name: txt(40) })),
      urlaubTage: 30, istToleranz: 15,
      mitarbeiter: MA_NAMEN.concat(Array.from({ length: 48 }, (_, i) => "Ehemalig" + i)).map((n, i) => ({ id: "m-" + (i + 1), name: n, tel: "0170" + i, email: `m${i}@muster.test`, funktionen: ["F1"], sprache: "de", notfallName: txt(20), vertrag: txt(100), start: "2025-01-01" })),
      pausenregel: [{ h: 6, min: 30 }, { h: 9, min: 45 }, { h: 12, min: 60 }], zielStunden: 40, baustellenAdr: {}, dokumentRegel: "pflicht", schreibrechte: { a: txt(1000) }, nachweisSaetze: { a: 1 },
    },
    "state:verwaltung": {
      psaArtikel: [], schulungen: [],
      maDokumente: liste(["ablaufAm", "ausgestelltAm", "createdAt", "id", "mitarbeiterId", "pruefung", "quelle", "typId"], 571, 340, "md").map((e, i) => ({ ...e, typId: "dt" + (i % 32) })),
      urlaubKonto: Object.fromEntries(Array.from({ length: 14 }, (_, i) => ["m-" + i, { tage: 30, rest: i }])),
      maFunktionen: Object.fromEntries(Array.from({ length: 102 }, (_, i) => ["m-" + i, ["F1"]])),
      dokumentTypen: liste(["id", "kategorie", "name", "warnungTage"], 32, 200, "dt").map((e, i) => ({ ...e, name: "Typ " + i, pflicht: i % 2 === 0, warnungTage: 30 })),
      psaBestellungen: [], urlaubFreigaben: {}, kostenPapierkorb: [], kostenPositionen: [], medizinischZugriffe: [], psaArtikelPapierkorb: [],
      schulungenPapierkorb: [], dokumentTypenPapierkorb: [], uebertragVerfallGebucht: { "2026": true }, psaBestellungenPapierkorb: [],
      dokumentTypenStandardVersion: 3, dokumentTypenDublettenVersion: 1,
    },
    "state:unterkunft_entscheidungen": {
      waechter: Object.fromEntries(Array.from({ length: 12 }, (_, i) => ["w" + i, { an: true, notiz: txt(60) }])),
      kandidaten: liste(["angelegtAm", "baustelle", "bis", "grund", "id", "mitarbeiterId", "mitarbeiterName", "quelle", "von"], 113, 560, "ka"),
      entscheidungen: liste(["angebotName", "baustelle", "bis", "budgetEuro", "entschiedenAm", "id", "kostenEuro", "mitarbeiterId", "formel"], 19, 820, "en"),
    },
    "state:personalakte": {
      dokumente: Object.fromEntries(Array.from({ length: 462 }, (_, i) => ["d" + i, { typ: "vertrag", ma: "m-" + (i % 60), name: txt(60) }])),
      medizinischZugriffe: [],
    },
    "state:zeitbefunde": Object.fromEntries(Array.from({ length: 187 }, (_, i) => [`s:s1-${i}|p:mann${i % 26}`, { sid: "s1-" + i, tag: "2026-10-1" + (i % 9), person: { maId: "m-" + (i % 26), name: NAMEN[i % 26] }, ort: { weekTag: WOCHEN[i % 5], d: i % 7, bi: i % 4, pi: 0 }, befund: txt(160), korrekturen: [] }])),
    // 05.11 (train 15) : st = un état réel du retour WhatsApp (CHECK E9 bestaetigung_kv_rueckmeldungen_status_liste,
    // colonne status = daten->>'st' ; rueck.js « offen », repository.js « validiert ») — Gestalt prod 05.11 : 3 offen, 36 validiert
    "state:warueck": mitFeld(liste(["antwort", "empfangen_am", "erfasst_am", "grund", "id", "name", "quelle", "schichtKey", "st", "tag", "vorher"], 39, 620, "wr"), "st", (i) => i < 3 ? "offen" : "validiert"),
    // 05.11 (train 15) : art = KASKADE_ART_BAUSTELLE (lib/baustelleCascade.js), seule valeur écrite (CHECK E9 kaskaden_art_liste)
    "state:kaskade_journal": mitFeld(liste(["art", "begonnenAm", "details", "erledigt", "id", "offen", "wer", "ziele"], 20, 900, "kj"), "art", "baustelle_geloescht"),
    "state:ist": Object.fromEntries(Array.from({ length: 143 }, (_, i) => [`12.10-18.10.26_${i % 9}_${i % 5}_${i % 3}`, { von: "07:00", bis: "15:00", p: 30, n: txt(30), ok: true }])),
    "state:dossiers": liste(["abschluss", "angelegtAm", "fakt", "id", "nr", "stand", "verlauf", "version", "woche"], 3, 4800, "do"),
    "state:anwesen": Object.fromEntries(Array.from({ length: 179 }, (_, i) => [`02.11-08.11.26_${i % 9}_${i % 3}_${i % 4}`, { a: true, n: txt(40), t: ts() }])),
  };
}
export const J = (v) => JSON.stringify(v);

async function planTabellen(db) {
  await db.exec("set session_replication_role = replica");
  const q = (s, p) => db.query(s, p);
  for (const n of MA_NAMEN) await q("insert into public.mitarbeiter (name) values ($1)", [n]);
  for (let b = 0; b < 6; b++) await q("insert into public.baustellen (name) values ($1)", ["Baustelle " + b]);
  const bs = (await q("select id from public.baustellen order by name")).rows.map((x) => x.id);
  for (const [wi, w] of WOCHEN.entries()) {
    if (wi === 0) continue;   // eine Woche ohne plan_wochen (woche_id bleibt leer)
    const wid = (await q("insert into public.plan_wochen (tag, source_key) values ($1, $2) returning id", [w, "plan:week:" + w])).rows[0].id;
    for (let b = 0; b < 5; b++) for (let t = 0; t < 7; t++) {
      if ((b + t + wi) % 4 === 0) continue;   // einige Schichten fehlen (schicht_id bleibt leer)
      const sid = (await q("insert into public.schichten (baustelle_id, datum, source_key) values ($1, '2026-10-05', $2) returning id", [bs[b], `plan:${w}:b${b}:t${t}`])).rows[0].id;
      await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, source_key) values ($1, 0, $2)", [sid, `plan:${w}:b${b}:t${t}:p0`]);
    }
    void wid;
  }
  await db.exec("set session_replication_role = origin");
}

/** Die Basis (ohne NEU), als Abbild ; mit LOTG2_ABBILD=<datei> zwischen Läufen gemerkt. */
export async function basisAbbild(NEU, { schluessel = Object.keys(werte()) } = {}) {
  const merk = process.env.LOTG2_ABBILD;
  if (merk && fs.existsSync(merk)) return new Blob([fs.readFileSync(merk)]);
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!NEU.includes(f)) await spielenOhne(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [n, k] of Object.entries(KONTEN)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, n + "@lotg2.test"]);
    if (k.ma) await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1,$2,$3,$4,$5,$6)", [k.sub, n + "@lotg2.test", k.role, k.drole, ...k.ma]);
    else await db.query("insert into public.profiles (id, email, role, drole) values ($1,$2,$3,$4)", [k.sub, n + "@lotg2.test", k.role, k.drole]);
  }
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/lot-g2/prod-schalter-0311.json"), "utf8"));
  await db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb), ('kv_spiegel', $2::jsonb)
    on conflict (key) do update set value = excluded.value`, [J(prod.read_from), J(prod.kv_spiegel)]);
  await db.query("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true, teil_scharf = true, feld_scharf = true");
  await db.query("update public.app_state_c15_schalter set scharf = true");
  await planTabellen(db);
  const W = werte();
  for (const k of schluessel) try {
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 5) on conflict (key) do update set value = excluded.value, version = 5", [k, J(W[k])]);
  } catch (e) { throw new Error(k + " : " + String(e.message).slice(0, 300), { cause: e }); }
  const abbild = await db.dumpDataDir("none");
  await db.close();
  if (merk) fs.writeFileSync(merk, Buffer.from(await abbild.arrayBuffer()));
  return abbild;
}

export async function welt(abbild) {
  const db = new PGlite({ extensions: { pgcrypto }, loadDataDir: abbild });
  await db.waitReady;
  return db;
}
