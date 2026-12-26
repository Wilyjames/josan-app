// Lohn, Jahreswechsel : zehn erfundene Personen, ein Fall je Person. Grundlohn 15,00 €.
import { readFileSync } from "node:fs";
export const LEUTE = [
  { id: "jw-a", name: "Alba Testmann", eintritt: "2024-01-01" }, { id: "jw-b", name: "Bruno Probst-Probe", eintritt: "2024-01-01", austritt: "2026-12-31" }, { id: "jw-c", name: "Cleo Musterfeld", eintritt: "2027-01-01" },
  { id: "jw-d", name: "Dario Beispiel", eintritt: "2024-01-01", vertrag: "geringfuegig_40" }, { id: "jw-e", name: "Elif Übungsberg", eintritt: "2024-01-01" }, { id: "jw-f", name: "Falk Demowski", eintritt: "2024-01-01" },
  { id: "jw-g", name: "Gesa Platzhalter", eintritt: "2024-01-01", einsatzbereich: "buero" }, { id: "jw-h", name: "Hanno Scheinbar", eintritt: "2024-01-01" }, { id: "jw-i", name: "Ida Fantasius", eintritt: "2024-01-01" }, { id: "jw-j", name: "Jaro Erfunden", eintritt: "2024-01-01" },
  ...(process.env.BUERO ? [{ id: "jw-k", name: "Kira Ausgedacht", eintritt: "2024-01-01", austritt: "2026-12-31", einsatzbereich: "buero" }, { id: "jw-l", name: "Lutz Neuling", eintritt: "2027-01-01", einsatzbereich: "buero" }] : []),
].map((p, i) => ({ vertrag: "vollzeit_168", personalnr: String(1001 + i), datevPersonalnr: String(1001 + i), sprache: "de", setupOk: true, aktiv: true, ...(process.env.TZ1 && p.id === "jw-i" ? { vertrag: "teilzeit_80", vertragVerlauf: [{ bis: "2026-12-31", vertrag: "vollzeit_168" }] } : {}), start: `Erfundene Straße ${i + 1}, Musterstadt`, tel: "", pin: "0000", ...p, ...(process.env.TZ1 && p.id === "jw-i" ? { vertrag: "teilzeit_80", vertragVerlauf: [{ bis: "2026-12-31", vertrag: "vollzeit_168" }] } : {}) }));
const T = "07:00-15:30", D13 = "07:00-20:00", tage = (m, a, b, we = false) => { const o = []; for (let d = a; d <= b; d++) { const w = new Date(`${m}-${String(d).padStart(2, "0")}T12:00:00Z`).getUTCDay(); if (we || (w > 0 && w < 6)) o.push(`${m}-${String(d).padStart(2, "0")}`); } return o; };
const DEZ = (a, b) => tage("2026-12", a, b).filter((d) => d !== "2026-12-25"), JAN = (a, b) => tage("2027-01", a, b);
export const PLAN = {
  "jw-a": [...DEZ(1, 30).map((d) => [d, T]), ["2026-12-31", "22:00-06:00"], ...JAN(4, 29).map((d) => [d, T])],
  "jw-b": DEZ(1, 31).map((d) => [d, T]),
  "jw-c": [["2027-01-01", T], ...JAN(4, 29).map((d) => [d, T])],
  "jw-d": [...["2026-12-03", "2026-12-10", "2026-12-17", "2026-12-22"].map((d) => [d, D13]), ...["2027-01-05", "2027-01-12", "2027-01-19", "2027-01-26", "2027-01-28"].map((d) => [d, T])],
  "jw-e": [...DEZ(1, 18), ...JAN(11, 29)].map((d) => [d, T]), "jw-f": [...DEZ(1, 24), ...JAN(7, 29)].map((d) => [d, T]), "jw-g": [],
  "jw-h": [...DEZ(1, 30).map((d) => [d, T]), ["2026-12-31", "20:00-05:00"], ["2027-01-01", "22:00-06:00"], ...JAN(4, 29).map((d) => [d, T])],
  "jw-i": [...DEZ(1, 24), ...JAN(4, 28)].map((d) => [d, T]),
  "jw-j": [...DEZ(1, 18), "2026-12-25", "2026-12-26", "2026-12-27", ...JAN(4, 29)].map((d) => [d, T]),
};
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }, t2 = (i) => `${i.slice(8, 10)}.${i.slice(5, 7)}`, wtag = (m) => `${t2(m)}-${t2(plus(m, 6))}.${plus(m, 6).slice(2, 4)}`;
export const holen = async (db, k, l) => { const x = (await db.query("select value from public.app_state where key=$1", [k])).rows[0]; return x ? (typeof x.value === "string" ? JSON.parse(x.value) : x.value) : l; };
export const setzen = (db, k, v) => db.query("insert into public.app_state (key,value,version) values ($1,$2,900001) on conflict (key) do update set value=excluded.value, version=public.app_state.version+1", [k, JSON.stringify(v)]);
export const spiegeln = async (db) => { const sp = (await db.query("select value from public.app_config where key='kv_spiegel'")).rows[0]; for (const x of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [x]).catch((e) => console.log("Spiegel", x, e.message.slice(0, 90))); };
/** Bis `bis` (Tag, ausschließlich) ist bestätigt, durchgeführt und erfasst ; danach nur bestätigt. */
export const welt = (W, KONTEN, bis) => async (db) => {
  const { emptyBlock, packWeek, unpackWeek, weekEinsaetze } = await import(W + "/src/lib/woche.js"), { schnappschuss, fingerprint, sKey } = await import(W + "/src/lib/schichtKern.js"), { leereZeile } = await import(W + "/src/modules/einsatzsteuerung/logic.js"), { wKey } = await import(W + "/src/modules/bestaetigung/logic.js");
  const master = KONTEN.find((k) => k.drole === "master"), als = (k) => db.query("select set_config('request.jwt.claims', $1, false)", [k ? JSON.stringify({ sub: k.id, role: "authenticated" }) : ""]);
  await als(null); const sd = await holen(db, "app:stammdaten", {}); sd.mitarbeiter = LEUTE; await setzen(db, "app:stammdaten", sd);
  const mitarbeiterKonto = KONTEN.find((k) => k.drole === "mitarbeiter"); if (mitarbeiterKonto) await db.query("update public.profiles set mitarbeiter_id='jw-a' where id=$1", [mitarbeiterKonto.id]);
  await setzen(db, "state:lohnsaetze", { loehne: Object.fromEntries(LEUTE.map((p) => [p.id, { std: 15 }])) });
  await setzen(db, "state:lohnkonditionen", [{ id: "jw-k1", mitarbeiterId: "jw-j", maId: "jw-j", art: "grundlohn", schluessel: "", wert: 16, gueltigAb: "2027-01-01", grund: "Übung", akteur: "Übung", ts: "2026-12-10T08:00:00Z", erstelltAm: "2026-12-10T08:00:00Z" }]);
  await setzen(db, "state:buerokonfig", { "jw-g": { modus: "fix", fixgehalt: 3000, sollTag: 8, sollWoche: 40, maId: "jw-g" }, ...(process.env.BUERO ? { "jw-k": { modus: "fix", fixgehalt: 2500, sollTag: 8, sollWoche: 40, maId: "jw-k" }, "jw-l": { modus: "fix", fixgehalt: 2800, sollTag: 8, sollWoche: 40, maId: "jw-l" } } : {}) }); await setzen(db, "state:buero", []); await setzen(db, "state:sonstige_antraege", []);
  await setzen(db, "state:nachweis", { "jw-i|2026-12": { azkVormonat: 5, autor: "Übung", datum: "2026-12-01T08:00:00Z", grund: "Startsaldo (Übung)" } });
  const an = (id, ma, typ, von, b) => ({ id, typ, art: typ === "urlaub" ? "Urlaub" : undefined, maId: ma, name: LEUTE.find((p) => p.id === ma).name, status: "genehmigt", erstellt: "2026-11-20T08:00:00Z", von, bis: b, detail: "Übung", ...(typ === "krank" ? { auVorhanden: true, auAm: "2026-12-29" } : {}) });
  await setzen(db, "state:antraege", [an("jw-u1", "jw-e", "urlaub", "2026-12-21", "2027-01-08"), an("jw-k1", "jw-f", "krank", "2026-12-28", "2027-01-06")]);
  const vw = await holen(db, "state:verwaltung", {}); vw.urlaubKonto = Object.fromEntries(LEUTE.filter((p) => p.id !== "jw-c").map((p) => [p.id, { jahr: 2026, anspruch: 24, genommen: p.id === "jw-e" ? 8 : 0, uebertrag: 0, ...(p.id === "jw-e" ? { genommenJahre: { 2027: 5 }, gebuchteAntraege: { "jw-u1": { von: "2026-12-21", bis: "2027-01-08", tage: 13, tageListe: [...DEZ(21, 31), ...JAN(4, 8)] } } } : {}) }]));
  vw.maFunktionen = Object.fromEntries(LEUTE.map((p) => [p.id, ["100 SI"]])); await setzen(db, "state:verwaltung", vw);
  await db.query("delete from public.plan_wochen"); await db.query("delete from public.app_state where key like 'plan:week:%'");
  const wa = {}, conf2 = {}, durch = {}, ist = {}, ln = {}, tags = [], fehler = []; let nSchicht = 0;
  for (let mo = "2026-11-30"; mo <= "2027-01-25"; mo = plus(mo, 7)) {
    const w = { tag: wtag(mo), monday: `${plus(mo, -1)}T23:00:00.000Z`, blocks: [] }, zeiten = [...new Set(Object.values(PLAN).flat().filter(([d]) => d >= mo && d <= plus(mo, 6)).map((x) => x[1]))], soll = [];
    zeiten.forEach((u, bi) => { const k = emptyBlock(); k.addr = "Güterbahnhof Musterstadt"; k.pers = [];
      for (const p of LEUTE) { const meine = (PLAN[p.id] || []).filter(([d, z]) => z === u && d >= mo && d <= plus(mo, 6)); if (!meine.length) continue; const z = leereZeile();
        for (const [d] of meine) { const t = Math.round((Date.parse(d) - Date.parse(mo)) / 864e5); z.perDay[t] = { ...z.perDay[t], funktion: "100 SI", gemeldet: p.name, maId: p.id, abgerechnet: "", auto: "" }; soll.push({ bi, t, pi: k.pers.length, p, d, u }); k.titles[t] = `Musterstadt Gbf ${bi + 1}`; Object.assign(k.days[t], { uhrzeit: u, kunde: "Kunde Eins", anr: "A-9001", pnr: "P-9001", sid: `jw-${d}-${bi}`, tp: "Treffpunkt", ap: "Erfunden" }); }
        k.pers.push(z); }
      w.blocks.push(k); });
    const roh = packWeek(w); await setzen(db, "plan:week:" + w.tag, roh); tags.push(w.tag);
    await als(master); await db.exec("set role authenticated"); const r = await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [w.tag, JSON.stringify(roh)]).then((x) => x.rows[0].r, (e) => ({ fehler: e.message })); if (!r || !r.ok) fehler.push(w.tag + JSON.stringify(r).slice(0, 200)); await db.exec("reset role"); await als(null);
    const E = weekEinsaetze(unpackWeek(roh));
    for (const z of soll) { const e = E.find((y) => y.block === z.bi && y.tag === z.t && y.pi === z.pi); if (!e) { fehler.push("fehlt " + z.p.name + z.d); continue; } nSchicht++;
      const wk = wKey(w.tag, z.p.name); wa[wk] = "2026-11-28T08:00:00Z"; const snap = schnappschuss(e, w.monday); ((conf2[wk] ||= { ts: "2026-11-28T08:00:00Z", schichten: {} }).schichten)[sKey(e)] = { st: "bestaetigt", ts: "2026-11-28T08:00:00Z", quelle: "app", v: fingerprint(snap), snap };
      if (z.d < bis && !(process.env.NACHT_OFFEN && z.d === "2026-12-31" && z.u !== "07:00-15:30")) { ln[`${w.tag}|${z.bi}|${z.t}`] = { st: "geprueft", wer: "Übung", ts: `${plus(z.d, 1)}T08:00:00.000Z`, fileId: `jw-ln-${z.d}`, fname: "ln.pdf", geprueftAm: `${plus(z.d, 1)}T08:00:00.000Z`, geprueftVon: "Übung" }; ((durch[wk] ||= { schichten: {} }).schichten)[sKey(e)] = { st: "durchgefuehrt", ts: `${plus(z.d, 1)}T08:00:00Z`, wer: "Übung", quelle: "dispo" }; const [von, b] = z.u.split("-"); ist[e.id] = { von, bis: b, st: "ok", ts: `${plus(z.d, 1)}T08:00:00Z`, plan: 480 }; } }
  }
  await setzen(db, "plan:index", tags); for (const [k, v] of [["conf2", conf2], ["conf", {}], ["wa", wa], ["durchfuehrung", durch], ["ist", ist], ["anwesen", {}], ["ln", ln]]) await setzen(db, "state:" + k, v);
  await setzen(db, "state:monatsabschluss", {}); await setzen(db, "state:fuelreq", { anfragen: [], transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [] }); await spiegeln(db); return `${nSchicht} Schichten, ${tags.length} Wochen ; ${fehler.length ? "FEHLER " + fehler.slice(0, 5).join(" | ") : "ohne Fehler"}`;
};
