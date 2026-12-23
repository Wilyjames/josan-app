// C2-ANSCHLUSS-PLAN — ARRIVE-T-IL SUR LA PAGE ? Champ par champ : les valeurs que l'app garde pour les Schichten (semaine en cours et suivante) et leur part retrouvée
// dans D1 (le texte que la page reçoit). Monde INVENTÉ du banc, enrichi ici de notes, travaux et numéros inventés. Aussi : demandes, octets.
//   node scripts/planspiel-direkt-1223/anschluss-plan.mjs <CLES….tsv> <dossier planspiel-direkt-1223 du bus> [sortie.json] [profil]
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import { createRequire } from "node:module";
import { bankStarten, KONTEN, WURZEL } from "../planspiel-abnahme-1222/bank.mjs";
import { packWeek, unpackWeek } from "../../src/lib/woche.js";
const [karte, bus, aus = "", profil = "chefin"] = process.argv.slice(2), HOST = "https://bank.supabase.co";
/** Des notes inventées : du travail (à montrer) et des motifs privés (jamais à montrer). */
export const NOTIZEN = ["Schlüssel für die Schranke am Stellwerk abholen", "Material am Parkplatz Süd entladen", "Zugang nur über Bahnsteig drei"], GEHEIM = ["Kollege krank gemeldet, Attest folgt", "kommt später wegen Arzttermin"];
const BEM = ["Unterlagen zur Einweisung mitbringen", "Absperrung bis zum Schichtende stehen lassen"], ARBEIT = ["Vegetationsarbeiten", "Kabelbau im Gleisbereich"];
async function anreichern(db) {
  const q = async (s, p) => (await db.query(s, p)).rows, als = (k) => db.query("select set_config('request.jwt.claims', $1, false)", [k ? JSON.stringify({ sub: k.id, role: "authenticated" }) : ""]), master = KONTEN.find((k) => k.drole === "master");
  let n = 0;
  for (const r of await q("select key, value from public.app_state where key like 'plan:week:%'")) {
    const w = unpackWeek(typeof r.value === "string" ? JSON.parse(r.value) : r.value);
    const nah = (Date.parse(w.monday) - Date.now()) / 864e5; if (nah < -7 || nah > 7) continue;   // la semaine en cours et la suivante
    w.blocks.forEach((b, bi) => b.days.forEach((t, d) => { if (!b.titles[d]) return; const i = bi + d; n++;
      t.sap = i % 3 ? "" : `4500${1000 + i}`; if (i % 4 === 3) t.tp = ""; t.ap = i % 5 === 4 ? "" : "Fr. Erfunden · 0170 5550000 · erfunden@beispiel.invalid";
      t.z = { hinweise: [{ text: NOTIZEN[i % 3], kategorie: "organisation" }, ...(i % 3 === 0 ? [{ text: GEHEIM[0] }] : [])], bemerkungen: [{ text: i % 4 ? BEM[i % 2] : GEHEIM[1] }], artDerArbeit: ARBEIT[i % 2], ...(i % 4 === 0 ? { sipla: "UB1-26-00077" } : {}) }; }));
    const roh = packWeek(w); await q("update public.app_state set value = $2, version = version + 1 where key = $1", [r.key, JSON.stringify(roh)]);
    await als(master); await db.exec("set role authenticated"); try { const schreib = async (g) => (await q("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [w.tag, JSON.stringify(roh), g ? JSON.stringify(g) : null]))[0].r; let x = await schreib(null); if (x && x.code === "erst_lesen") x = await schreib(x.gelesen); if (!x || !x.ok) console.log("Woche nicht geschrieben:", JSON.stringify(x).slice(0, 160)); } finally { await db.exec("reset role"); await als(null); }
  }
  return n;
}
/** Lot 3 : ce que la page ne lisait jamais, INVENTÉ. Les clés dans app_state, puis le miroir des tables ; les autres tables directement. */
const GEHEIM3 = ["Fehlt wegen Knieoperation, Attest liegt vor", "Text der dringenden Nachricht 77", "Vorschuss 450 € für den Kollegen", "ist krank und kommt nicht", "Grund: Arzttermin am Morgen", "Schwindel im Dienst"];
const TEXT3 = { "vor Ort seit": "Uhr vor Ort", "Sicherungsplan": "Sicherungsplan UB1-26-00077, Strecke 9999, gilt bis", "Sicherungsplan, Stand": "Die Prüfung fehlt.", "Sicherungsplan an der Schicht": '"sipla_stand","Sicherungsplan UB1', "Ziel der Leitung": "Ziel: Alle Nachweise der Woche einholen, Stand", "Text der Aufgabe": "Zugang am Tor drei mit dem Bahnhof klären", "Stand der Aufgabe": "kommt nicht weiter", "Stellungnahme": "Stellungnahme – ", "Note": "von 100, Stellungnahme fehlt", "Woche geprüft": "Bestätigt von Übung Leitung", "Planungsfall": "Noch nicht entschieden, offen seit", "Dossier": "Dossier: Zweites Fahrzeug für die Strecke klären", "Akte": "AKTE-2026-0001", "Tagesbericht, gestern erledigt": "gestern: Planung: Schichtliste abgeglichen", "Tagesbericht, geplant": "heute: Planung: Material für die Strecke bestellen", "Dringende Nachricht, wer fehlt": "haben sie gelesen,", "Aufgabe im Haus Teamleiter": "Aufgabe: Ersatz suchen",
  "Durchführung: wer und wann": "Festgestellt von Übung Leitung", "Durchführung: Notiz": "Notiz: Tor drei war offen", "Abwesenheit: Wirkung im Plan": "In den gelesenen Wochen ist keine kommende Schicht betroffen.", "Antrag: wer hat entschieden": "Genehmigt von Einsatzleitung",
  "Gruppe: neue Nachricht": "Du hast 1 Nachricht noch nicht gelesen, von", "Gruppe: wer fehlt": "haben sie gelesen. Es fehlen:", "Josan wartet auf ein Ja": "Josan hat 1 Sache für dich vorbereitet", "Wochenbilanz: Stunden": "Stunden netto, ", "Wochenbilanz: Funktionen": "Stunden je Funktion:", "Wochenbilanz: Freigabe": "Ohne Rechnungsfreigabe:" };
async function lot3(db, W, stamm, montag, heute, konto) {
  const q = async (s, p) => (await db.query(s, p)).rows, sSet = (k, w) => q("insert into public.app_state (key, value, version) values ($1, $2, 900001) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(w)]), plus3 = (n) => new Date(Date.parse(heute + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10), w = W[0], id = (i) => stamm[i].id, d = Math.round((Date.parse(heute) - Date.parse(montag)) / 864e5);
  const mit = w.blocks.map((b, bi) => ({ b, bi })).filter(({ b }) => b.titles[d]), z = mit[0] || { b: w.blocks[0], bi: 0 }, leute = z.b.pers.map((r) => (r.perDay || [])[d]).filter((p) => p && p.gemeldet).map((p) => stamm.find((m) => m.id === p.maId || m.name === p.gemeldet)).filter(Boolean);
  await sSet("state:projektierung_index", [{ id: "p1", nummer: "UB1-26-00077", zustand: "zur_pruefung", version: 2, strecke: "9999", betriebsstelle: "Übungsdorf", geltung: { von: plus3(-1), bis: plus3(3), vonZeit: "06:00", bisZeit: "18:00" }, planer: "Übung Planer", pruefer: "Übung Prüfer" }]);
  await sSet("state:koordination", { todos: [{ id: "t1", titel: "Zugang klären", beschreibung: TEXT3["Text der Aufgabe"], besitzerRolle: "einsatzleiter", status: "blockiert", prioritaet: "kritisch", deadline: plus3(1) }, { id: "t2", titel: "Ersatz suchen", beschreibung: GEHEIM3[0], besitzerRolle: "teamleiter", status: "offen" }], ziele: [{ id: "z1", titel: "Alle Nachweise der Woche einholen", beschreibung: GEHEIM3[2], periode: "woche", datum: heute, rolle: "lnb", status: "offen" }], berichte: [] });
  await sSet("state:notation", { bewertungEreignisse: [{ id: "e1", mitarbeiterId: id(0), quelle: "manuell", delta: -7, notiz: GEHEIM3[3] }], stellungnahmen: [{ id: "s1", baustelle: z.b.titles[d], betreff: "Schranke stand offen", text: GEHEIM3[4], status: "offen", verursacher: [id(0)] }], notenVorschlaege: [] });
  await sSet("state:elkontrolle", { [`${w.tag}|${z.bi}|${d}`]: { status: "bestaetigt", wer: "Übung Leitung", ts: new Date().toISOString(), bemerkung: GEHEIM3[0] } });
  await sSet("state:planungsfaelle", [{ id: "f1", tag: w.tag, name: stamm[1].name, schichtKey: `b${z.bi}:t${d}:p0`, day: "Mi", beschreibung: GEHEIM3[4], status: "offen", created_at: new Date().toISOString() }]);
  await sSet("state:dossiers", [{ id: "dos-abc-1", faktId: "x", nr: 1, stand: "offen", fakt: { text: "Zweites Fahrzeug für die Strecke klären", schwere: "rot" }, faktDa: true }, { id: "dos-abd-1", faktId: "y", nr: 1, stand: "offen", fakt: { text: GEHEIM3[5] + ", krank" }, faktDa: true }]);
  await sSet("state:akten", { eintraege: [{ nummer: "AKTE-2026-0001", schluessel: ["n:" + z.b.titles[d].toLowerCase()] }] });
  // lot 4 : ajouté à ce que le monde a déjà
  const J = (v) => (typeof v === "string" ? JSON.parse(v) : v), hol = async (k, leer) => { const x = await q("select value from public.app_state where key = $1", [k]); return x.length && x[0].value != null ? J(x[0].value) : leer; }, jetzt = new Date().toISOString(), kiste = `${w.tag}|${z.bi}|${d}`;
  await sSet("state:ln", { ...(await hol("state:ln", {})), [kiste]: { st: "akzeptiert", fname: "Nachweis-Probe-77.pdf", wer: "Übung Sakra", ts: jetzt, pruefer: "Übung Prüfer", pruefTs: new Date(Date.now() + 1000).toISOString() } });
  await sSet("state:lnanfragen", [{ id: "a77", key: kiste, tag: w.tag, bi: z.bi, status: "offen", mahnungen: 2, letzteMahnung: jetzt, createdAt: jetzt, empfaenger: [{ id: "x", name: "Übung Sakra" }] }]);
  await sSet("state:durchfuehrung", { ...(await hol("state:durchfuehrung", {})), [`${w.tag}_übung eins`]: { schichten: { [`b${z.bi}:t${d}:p0`]: { st: "durchgefuehrt", akteur: "Übung Leitung", ts: jetzt, notiz: "Tor drei war offen" }, [`b${z.bi}:t${d}:p1`]: { st: "nicht_durchgefuehrt", akteur: "Übung Leitung", ts: jetzt, grundId: "krank", notiz: GEHEIM3[3] } } } });
  await sSet("state:warueck", [...(await hol("state:warueck", [])), { id: "r77", tag: w.tag, name: stamm[1].name, schichtKey: `b${z.bi}:t${d}:p0`, antwort: "bestaetigt", st: "offen", empfangen_am: jetzt, grund: GEHEIM3[3] }]);
  await sSet("state:antraege", [...(await hol("state:antraege", [])), { id: "ab77", maId: id(3), name: stamm[3].name, typ: "urlaub", status: "genehmigt", von: plus3(0), bis: plus3(0), entschieden: jetzt, grund: GEHEIM3[4], erstellt: jetzt }]);
  const son = await hol("state:sonstige_antraege", {}); await sSet("state:sonstige_antraege", { ...son, antraege: [...(son.antraege || []), { id: "an77", mitarbeiterId: id(3), name: stamm[3].name, typ: "sonstiges", status: "genehmigt", bearbeitetVon: "einsatzleiter", entschiedenAm: jetzt, createdAt: jetzt, bearbeitungNotiz: GEHEIM3[4] }] });
  await sSet("state:projekte", (await hol("state:projekte", [])).map((p) => ({ ...p, vertrag: { ...(p.vertrag || {}), vergabeNr: "V-77", massnahme: "Übungsbrücke", auftraggeber: "Übung Bahn" } })));
  const buero = (await q("select id from public.profiles where role::text = 'disposition' and drole = 'einsatzleiter' limit 1"))[0].id;
  for (const [i, m] of leute.slice(0, 2).entries()) await q("insert into public.ma_checkin_status (profile_id, zuweisung_ref, mitarbeiter_id, baustelle, vor_ort_am) values ($1, $2, $3, $4, now() - make_interval(mins => $5::int))", [i ? buero : konto.id, `${w.tag}:${z.bi}:${d}:${m.id}`, m.id, z.b.titles[d], 5 + i]);
  await q("update public.app_config set value = value || '{\"tagesbericht:modul\":\"an\"}'::jsonb where key = 'read_from'");
  await q("insert into public.tagesbericht_funktionen (id, name) values ('uebung_1223', 'Übung') on conflict do nothing"); await q("insert into public.tagesbericht_themen (id, funktion_id, titel, gueltig_ab) values ('11111111-1111-4111-8111-111111111111', 'uebung_1223', 'Planung', '2020-01-01') on conflict do nothing");
  await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values (gen_random_uuid(), $1, 'uebung_1223', 'haupt', '2020-01-01')", [buero]);
  for (const [n, a, b] of [[-1, "Schichtliste abgeglichen", null], [0, null, "Material für die Strecke bestellen"], [-2, GEHEIM3[3], null]]) { const t = (await q("insert into public.tagesbericht_tage (profil_id, datum, status) values ($1, $2, 'buero') on conflict (profil_id, datum) where archiviert_am is null do update set status = 'buero' returning id", [buero, plus3(n)]))[0].id; await q("insert into public.tagesbericht_eintraege (tag_id, thema_id, erledigt, geplant) values ($1, '11111111-1111-4111-8111-111111111111', $2, $3) on conflict do nothing", [t, a, b]); }
  await q("insert into public.team_alle_nachrichten (id, von, text, dringend) values ('uebung-77', $1, $2, true)", [konto.id, GEHEIM3[1]]);
  await q("insert into public.dispo_gruppe_nachrichten (id, von, inhalt) values ('uebung-88', $1, $2::jsonb), ('uebung-89', $3, $2::jsonb)", [konto.id, JSON.stringify({ art: 'text', text: GEHEIM3[1] }), buero]);
  await q("insert into public.smart_dauerauftraege (profil, id, satz, rhythmus) values ($1, 'uebung', $2, $3::jsonb) on conflict do nothing", [konto.id, GEHEIM3[1], JSON.stringify({ taeglich: true, uhrzeit: '08:00' })]);
  await q("insert into public.smart_vorbereitungen (profil, dauerauftrag_id, faellig_am, satz) values ($1, 'uebung', now() - interval '1 day', $2) on conflict do nothing", [konto.id, GEHEIM3[1]]);
  for (const sp of Object.keys(((await q("select value from public.app_config where key = 'kv_spiegel'"))[0] || {}).value || {})) await q("select public.kv_spiegel_angleichen($1, true)", [sp]).catch(() => {});
  return leute.length;
}
const leer = fs.mkdtempSync(path.join(process.env.BANK_TMP || "/tmp", "leer-")); fs.writeFileSync(path.join(leer, "index.html"), "");
const bank = await bankStarten({ karte, dist: leer, an: ["planspiel:plan_konzept_1222", "planspiel:innen_modell_1222"], weltFertig: async (db) => console.log("Schichten angereichert:", await anreichern(db)) }), db = bank.db;
const { PASSWORT } = await import("../r33/boot-bank/welt.mjs"), { PgRest } = await import("../r33/boot-bank/pgrest.mjs");
Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: HOST, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_KEY: "bidon", VITE_APP_ENV: "staging", VITE_ENV: "staging" });
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))); let rufe = [];
const direkt = async (url, init = {}) => { const u = typeof url === "string" ? url : url.url || String(url); if (!/^https?:\/\/[^/]+\/(rest|auth)\/v1\//.test(u)) throw new TypeError("kein Netz");
  const h = {}; new Headers(init.headers || url.headers || {}).forEach((x, k) => (h[k] = x)); let a; try { a = await rest.behandeln({ method: init.method || "GET", url: u, headers: h, body: init.body || null }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e.message) }) }; }
  rufe.push([init.method || "GET", new URL(u).pathname + new URL(u).search, a.status]); return new Response([204, 304].includes(a.status) ? null : a.body, { status: a.status, headers: { "content-type": "application/json", ...(a.headers || {}) } }); };
let V = null; globalThis.fetch = (url, init) => (V ? V.fetch(url, init) : direkt(url, init));   // V : le groupement du Worker (arbeiter/vorrat.js), seulement pendant le passage
const { createServer } = await import(createRequire(WURZEL + "/package.json").resolve("vite"));
const vite = await createServer({ root: WURZEL, logLevel: "error", mode: "development", server: { middlewareMode: true, hmr: false, watch: null }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } });
await import(path.join(bus, "ausfuhr/huelle.mjs")); const L = (p) => vite.ssrLoadModule(p);
const { supabase } = await L("/src/supabase.js"), konto = KONTEN.find((k) => k.drole === profil), an = await supabase.auth.signInWithPassword({ email: konto.email, password: PASSWORT }); if (an.error) throw an.error;
(await L("/src/lib/verlauf.js")).setVerlaufAkteur({ id: konto.id, name: "Übung", rolle: "disposition", drole: profil, droles: [profil] });
const { kontextNeu } = await L("/src/modules/planspielFassung/direkt/kontext.js"), { alleTeile } = await L("/src/modules/planspielFassung/direkt/lauf.js"), { laufenMitRechten } = await L("/src/modules/planspielFassung/direkt/rechte.js");
if (!process.env.OHNE_LOT3) {
  const Z = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }), heute = Z.format(new Date()), montag = new Date(Date.parse(heute + "T12:00:00Z") - ((new Date(heute + "T12:00:00Z").getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10), J = (v) => (typeof v === "string" ? JSON.parse(v) : v), q = async (s) => (await db.query(s)).rows;
  const st = J((await q("select value from public.app_state where key = 'app:stammdaten'"))[0].value), wochen = (await q("select value from public.app_state where key like 'plan:week:%'")).map((r) => unpackWeek(J(r.value))).filter((w) => Z.format(new Date(w.monday)) === montag);
  console.log("Lot 3 erfunden, Personen in der Schicht:", await lot3(db, wochen, st.mitarbeiter, montag, heute, konto));
}
const { teile } = await alleTeile(), K = kontextNeu({ sb: supabase, jetzt: Date.now(), profil }); rufe = []; V = (await L("/src/modules/planspielFassung/direkt/arbeiter/vorrat.js")).vorratNeu({ hole: direkt }); V.beginn(); const t0 = Date.now(), r = await laufenMitRechten(K, teile), gruppe = V.stand(); V.ende(); V = null;
const D1 = K.werte.get("D1"), schlecht = r.bericht.filter((e) => !["ok", "fertig"].includes(e.zustand)).map((e) => `${e.name}: ${e.zustand} ${String(e.grund || "").slice(0, 90)}`);
console.log("Teile", teile.length, "· nicht ok:", schlecht); if (!D1) { console.log("D1 fehlt"); process.exit(1); }
const text = JSON.stringify(D1), alles = JSON.stringify([D1, K.werte.get("D2"), K.werte.get("Z_kern")]), ohneHtml = text.replace(/&amp;/g, "&");
// ce que l'app garde : la semaine en cours et la suivante
const plus = (iso, n) => new Date(Date.parse(iso + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10), W = (K.werte.get("IQ").weeks || []).filter((w) => { const m = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date(w.monday)); return m === K.montag || m === plus(K.montag, 7); });
const T = {}, zaehl = (n, v) => { if (!v) return; const e = (T[n] ||= { gefuellt: 0, da: 0 }); e.gefuellt++; if (ohneHtml.includes(v)) e.da++; };
let S = 0; for (const w of W) w.blocks.forEach((b) => b.days.forEach((t, d) => { if (!b.titles[d]) return; S++; const z = t.z || {};
  zaehl("Treffpunkt", String(t.tp).replace(/^Treffpunkt /, "")); zaehl("Treffpunkt (als Antwort der Karte)", t.tp && `"treffpunkt","${String(t.tp).replace(/^Treffpunkt /, "")}`); zaehl("Ansprechpartner", t.ap && String(t.ap).split(" · ")[0]); zaehl("Auftragsnummer", t.anr && `"${t.anr}"`); zaehl("SAP", t.sap && `"${t.sap}"`); zaehl("Projektnummer", t.pnr && `"${t.pnr}"`); zaehl("Kunde", t.kunde && `"${t.kunde}"`); zaehl("Art der Arbeit", z.artDerArbeit);
  for (const x of z.hinweise || []) if (!GEHEIM.includes(x.text)) zaehl("Hinweis (Arbeit)", x.text); for (const x of z.bemerkungen || []) if (!GEHEIM.includes(x.text)) zaehl("Bemerkung (Arbeit)", x.text); }));
console.log("Schichten in zwei Wochen:", S); console.table(T);
if (!process.env.OHNE_LOT3) console.table(Object.fromEntries(Object.entries(TEXT3).map(([n, x]) => [n, { da: ohneHtml.includes(x) ? "ja" : "nein" }])));
const zu = [...GEHEIM, ...(process.env.OHNE_LOT3 ? [] : GEHEIM3), "0170 5550000", "beispiel.invalid"].filter((x) => alles.includes(x)); console.log("PRIVAT gefunden (muss leer sein):", zu);
const gz = (x) => zlib.gzipSync(x).length, bericht = { profil, T, S, privat: zu, gefragt: gruppe.gefragt, gesendet: gruppe.netz, rufe: rufe.length, verschieden: new Set(rufe.map((x) => x[0] + x[1])).size, schreibend: rufe.filter((x) => ["PATCH", "DELETE", "PUT"].includes(x[0])).length, d1: text.length, d1gz: gz(text), ganz: alles.length, ms: Date.now() - t0, dinge: D1.o.length };
const d2 = K.werte.get("D2") || {}, fw = K.werte.get("FRISTWERK");
console.log("UEBERBLICK", JSON.stringify({ ablaeufe: ((d2.ab || {}).l || []).length, mitBeginn: ((d2.ab || {}).l || []).filter((q) => q[8]).length, faelle: (d2.f || []).filter((f) => f && f.lage).length, mitPerson: (d2.f || []).filter((f) => f && f.lage && f.lage.person).length, fristen: fw ? fw.length : null, kz: !!d2.kz }));
console.log(JSON.stringify({ ...bericht, T: undefined })); if (aus) fs.writeFileSync(aus, JSON.stringify({ ...bericht, D1, rufe, DINGE: K.werte.get("DINGE") }, null, 0));
fs.rmSync(leer, { recursive: true, force: true }); await vite.close(); await bank.zu(); process.exit(0);
