// C2-NICHT-GELESEN · 23.12.2026 — L'ÉGALITÉ : a5.js, a8.js, signal.js (scripts d'origine) contre folgen, wochenwelt, signale (Teile), même monde inventé, même minute.
//   TZ=Europe/Berlin node scripts/planspiel-direkt-1223/gleich-signale.mjs --ausfuhr <…/planspiel-direkt-1223/ausfuhr> --karte <CLES-….tsv> [--leer] [--neu]
import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { skriptBank } from "./skript-bank.mjs";
const arg = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? null : process.argv[i + 1]; }, A = path.resolve(arg("ausfuhr")), LEER = process.argv.includes("--leer");
const B = await skriptBank({ karte: arg("karte"), huelle: path.join(A, "huelle.mjs"), neu: process.argv.includes("--neu") }), q = async (s, p) => (await B.db.query(s, p)).rows;
// des faits et des messages INVENTÉS, assez variés pour que chaque chemin du compte serve : plusieurs profils, faits d'ensemble, faits protégés, trop vieux, fermés
await q("delete from public.zwilling_fakt_klingel"); await q("delete from public.zwilling_fakten"); await q("delete from public.notifications");
if (!LEER) {
  const F = [["kompass:schicht_offen:s1", "kompass", "schicht_offen", ["einsatzleiter", "chefin"], {}], ["kompass:schicht_offen:s2", "kompass", "schicht_offen", ["einsatzleiter"], {}], ["kompass:ln_fehlt:gesamt", "kompass", "ln_fehlt", ["lnb"], { anzahl: 7 }], ["kompass:ln_fehlt:x", "kompass", "ln_fehlt", ["lnb"], {}],
    ["kompass:kraftstoff_offen:gesamt", "kompass", "kraftstoff_offen", ["kraftstoff"], { anzahl: 3 }], ["kompass:lohn_ist_abweichung:a", "kompass", "lohn_ist_abweichung", ["lohn"], {}], ["netz:ablauf:1", "netz", null, ["teamleiter"], {}], ["ereignis:absage:schicht:9", "ereignis", null, ["einsatzleiter"], {}],
    ["assistent:frist:1", "assistent", "frist_droht", ["verwaltung", "qm"], {}], ["kompass:fahrzeug_tuev_laeuft_ab:f1", "kompass", "fahrzeug_tuev_laeuft_ab", ["fuhrpark"], {}], ["kompass:alt:1", "kompass", "schicht_offen", ["chefin"], {}, "3 days"], ["kompass:niemand:1", "kompass", "schicht_offen", [], {}]];
  for (const [id, quelle, regel, inhaber, daten, alt] of F) await q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, daten, inhaber, geschuetzt, letzte_am) values ($1,$2,'bank',$3,'Bank',$4,$5,$6, now() - $7::interval)", [id, quelle, regel, JSON.stringify(daten), inhaber, regel === "lohn_ist_abweichung", alt || "0 seconds"]);
  await q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, offen) values ('kompass:zu:1','kompass','bank','schicht_offen','Bank',false)");
  const kat = (await q("select id from public.zwilling_katalog where 'cockpit' = any(profile) or 'qm' = any(profile) order by id limit 1"))[0]; if (kat) await q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, katalog_id) values ('assistent:kat:1','assistent','bank','aufgabe_ueberfaellig','Bank',$1)", [kat.id]);
  const leute = await q("select id from public.profiles order by id limit 5"), typen = ["kraftstoff_anfrage", "bestaetigung_offen", "bestaetigung_erinnerung", "krankmeldung_neu", "schicht_zuweisung", "chat_nachricht"];
  for (let i = 0; i < 60; i++) await q("insert into public.notifications (empfaenger_id, typ, titel, created_at) values ($1,$2,'Bank', now() - ($3 || ' hours')::interval)", [leute[i % leute.length].id, typen[i % typen.length], String(1 + i * 14)]);
}
// la session de l'app : le lecteur et ses droits, comme après la connexion
const chef = (await q("select id, name from public.profiles where drole='chefin' limit 1"))[0]; (await B.lade("/src/lib/verlauf.js")).setVerlaufAkteur({ name: chef.name || "Bank", drole: "chefin", rolle: "Bank" }); await (await B.lade("/src/lib/rechte.js")).rechteLaden(B.sb);
for (const f of ["s1", "f/g0", "f/kurz", "f/g3"]) await B.skript(path.join(A, f + ".js"));
const jetzt = Math.floor(Date.now() / 60000) * 60000 + 1000, echt = Date.now; Date.now = () => jetzt;   // a5 lit l'horloge : les deux calculs ont la même minute
const K = await B.kontext({ jetzt }), T = async (n) => (await B.lade(`/src/modules/planspielFassung/direkt/teile/${n}.js`)).teil, J = (x) => JSON.parse(JSON.stringify(x, (k, v) => (v instanceof Map ? { M: [...v] } : v instanceof Set ? { S: [...v] } : typeof v === "function" ? "fn" : v)) ?? "null");
K.werte.set("AS", globalThis.AS); K.werte.set("EIN", globalThis.EIN); const zeile = []; const mess = async (n) => { const t = performance.now(), n0 = B.rufe.length, r = await (await T(n)).rechne(K); zeile.push([n, Math.round(performance.now() - t) + " ms", B.rufe.length - n0 + " Rufe"]); return r; };
await B.skript(path.join(A, "f/a5.js")); const folgen = await mess("folgen"); { const { nichtGelesen, ...VORG } = folgen.VORG; assert.deepEqual(J({ ...folgen, VORG }), J({ ROH: globalThis.ROH, VORG: globalThis.VORG })); }   // écart voulu (K10) : VORG nomme ce qui n'est pas lu
await B.skript(path.join(A, "f/a6.js")); await B.skript(path.join(A, "f/a8.js"), (t) => t.split("\n")[0]); const welt = await mess("wochenwelt"); assert.deepEqual(J(welt.WO), J(globalThis.WO)); assert.equal(welt.KO, globalThis.KO); assert.equal(welt.FUNKNAME, globalThis.FUNKNAME);
// signal.js : ses besoins, faits par les scripts d'origine
await B.skript(path.join(A, "s4.js")); await B.skript(path.join(A, "f/a9.js")); await B.skript(path.join(A, "f/p3.js"), (t) => t.replace(/‹MAIL-[0-9a-f]+›/, B.chefin));
delete globalThis.FILES.mitarbeiter;   // pas un compte du bureau : refus du serveur, le script garde alors l'état du profil d'avant sans cas
globalThis.HEUTE = K.heute; const f0 = fs.readFileSync(path.join(A, "f/f0.js"), "utf8"); globalThis.ORTP = new Function("return " + /const ort = (\{.*?\});/s.exec(f0)[1])();
globalThis.KHN = new Map(globalThis.KH.ablaeufe.map((a, i) => [String(a.id).replace(/[._]/g, "").toLowerCase(), i]));
globalThis.MELDTYP = {}; for (const m of await q("select typ, created_at from public.notifications where created_at > now() - interval '30 days'")) { const e = globalThis.MELDTYP[m.typ] ||= { n: 0, letzte: "" }, t = m.created_at.toISOString(); e.n++; if (t > e.letzte) e.letzte = t; }
const D0 = Date; await B.skript(path.join(A, "f/signal.js"), (t) => t.replace('"KW 52"', JSON.stringify("KW " + K.kw)).replace("stand: new Date().toISOString()", "stand: new Date(" + jetzt + ").toISOString()"));
const { SIGNALE } = await mess("signale"), alt = B.aus("signale"), sort = (s) => { const x = J(s); for (const y of x.signale) y.regeln.sort(); x.ohneSignal.sort((a, b) => a.regel.localeCompare(b.regel)); return x; };
assert.deepEqual(sort(SIGNALE), sort(alt)); assert.equal(SIGNALE.nichtGelesen, undefined);
// un signal lu ne vaut jamais 0 parce que la lecture est tombée
B.stoerung.fn = (p) => /planspiel_signale_zahlen/.test(p); const aus = (await (await T("signale")).rechne(K)).SIGNALE; B.stoerung.fn = null; assert.ok(aus.signale.every((s) => s.offen === null && s.letzte30 === null) && aus.offenGesamt === null && aus.nichtGelesen);
await B.anmelden("einsatzleiter"); const fremd = (await (await T("signale")).rechne(K)).SIGNALE; assert.equal(fremd.nichtGelesen, "für dein Profil nicht sichtbar");
Date.now = echt; console.log(JSON.stringify({ gleich: "3/3", leer: LEER, offen: SIGNALE.offenGesamt, ohneSignal: SIGNALE.ohneSignal.length, letzte30: SIGNALE.signale.reduce((n, s) => n + s.letzte30, 0), dossiers: folgen.ROH.dossiers.length, vorgaenge: folgen.VORG.vorgaenge.length, schichten: welt.WO.welt.engagements.length, mess: zeile, panne: aus.nichtGelesen }, null, 1));
await B.zu(); process.exit(0);
