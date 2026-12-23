// RECHTE-1223 · Bank zu 20261223661000_planspiel_rechte_1223.sql : 16 Profile × jede bewachte Funktion, auf der erfundenen
// Welt mit allen Migrationen (PGlite, nichts verlässt diesen Rechner). Jeder Ruf läuft in einer Transaktion, die zurückgeht.
//   BANK_TMP=<Ordner> KARTE=<CLES-PROD.tsv> node scripts/c2-rollen16/planspiel-rechte-bank.mjs
// Geprüft : ① Schalter AUS = vor der Migration (Kennwort und Satz je Profil und Funktion) ; ② AN : tief nur der
// Administrator, die Sätze sagen, wer es darf ; ③ niemand sonst kann das tiefe Recht bekommen ; ④ ohne Person läuft es
// durch ; ⑤ die Umkehr gibt jede Funktion wortgleich zurück ; ⑥ zweiter Lauf ändert nichts.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { weltHolen, KONTEN, kartelesen } from "../planspiel-abnahme-1222/bank.mjs";
const SUPA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../supabase");
const HIN = fs.readFileSync(`${SUPA}/migrations/20261223661000_planspiel_rechte_1223.sql`, "utf8");
const ZURUECK = fs.readFileSync(`${SUPA}/rollback/20261223661000_planspiel_rechte_1223_inverse.sql`, "utf8");
const SATZ = { tief: "Soll, Abläufe und Motoren stellt nur der Administrator ein.", einstellen: "Freigeben kann der Administrator.", simulieren: "Freigeben kann der Administrator." };
const db = await weltHolen(); const q = async (s, p) => (await db.query(s, p)).rows;
// die späteren Migrationen, die auf dieser stehen, zuerst zurück (in dieser Reihenfolge) : hier wird 661000 allein geprüft
for (const n of ["20261223662000_zwilling_ja_nur_zustaendige_1223", "20261223661200_planspiel_stopp_saetze_1223"]) await db.exec(fs.readFileSync(`${SUPA}/rollback/${n}_inverse.sql`, "utf8"));
const karte = { ...(await q("select value from public.app_config where key = 'read_from'"))[0].value, ...(process.env.KARTE ? kartelesen(process.env.KARTE) : {}) };
const schalter = (an) => db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify({ ...karte, "planspiel:rechte_1223": an ? "an" : "aus" })]);
let rot = 0; const soll = (ok, was) => { if (!ok) rot += 1; console.log((ok ? "✓ " : "✗ ") + was); };
const texte = async () => Object.fromEntries((await q("select p.oid::regprocedure::text n, pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prokind = 'f' order by 1")).map((r) => [r.n, r.d]));
const mit = await texte(); const wache = {};
for (const [n, d] of Object.entries(mit)) { const m = /public\.planspiel_(tief|einstellen|simulieren)_garde\(\);( end if;)? {3}-- RECHTE-1223/.exec(d) || (/v_recht_1223 boolean := public\.planspiel_tief_ok/.test(d) || /planspiel_tief_wer\(\), public/.test(d) ? [0, "tief"] : null); if (m) wache[n] = m[1]; }
console.log(`${Object.keys(wache).length} bewachte Funktionen :`, JSON.stringify(Object.values(wache).reduce((a, x) => ({ ...a, [x]: (a[x] || 0) + 1 }), {})));

// Argumente nach Typ : gültig in der Form, erfunden im Inhalt — bis zur Wache kommt jeder Ruf
const WERT = { text: "'zz_erfunden'", integer: "2", bigint: "999999", numeric: "5", jsonb: "'{}'::jsonb", uuid: "'00000000-0000-4000-8000-0000000000ff'::uuid", boolean: "true", "uuid[]": "array[]::uuid[]", "text[]": "array['chefin']::text[]", date: "current_date" };
const EIGEN = { "tagesbericht_ziele_schreiben(jsonb)": `'[{"art":"ziel","id":"00000000-0000-4000-8000-0000000000fe","typ":"funktion","titel":"Erfunden"}]'::jsonb`,
  "zwilling_frist_setzen(text,text,text,text,numeric,text,text)": "'schritt','erfunden#1','firma','',5,'werktage','Probe'", "zwilling_szenario_speichern(text,text,text,jsonb)": "'Erfunden','frist','entwurf','{}'::jsonb",
  "zwilling_bereich_stopp_setzen(text,text)": "'plan','Probe'", "zwilling_bereich_stopp_aufheben(text,text)": "'plan','Probe'", "zwilling_vertretung_setzen(text,text)": "'qm','lnb'" };
const ruf = (n) => `select public.${n.split("(")[0]}(${EIGEN[n] ?? n.slice(n.indexOf("(") + 1, -1).split(",").filter(Boolean).map((t) => WERT[t.trim()]).join(", ")})`;
const DARF = ["zwilling_soll_lesen", "zwilling_profilziel_soll_lesen", "zwilling_regler_lesen", "zwilling_regler_lesen_1222", "zwilling_autonomie_lesen", "zwilling_autonomie_lesen_1222", "zwilling_selbststaendigkeit_lesen", "zwilling_ablauf_stufen_lesen", "zwilling_schutz_regler_lesen", "zwilling_stufe5_lesen", "zwilling_katalog_lesen", "zwilling_traeger_lesen", "zwilling_bereich_stopp_lesen"];
const alsPerson = async (id, sql) => { await db.exec("begin");
  try { await q("select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)", [JSON.stringify(id ? { sub: id, role: "authenticated" } : { role: "service_role" }), id || ""]);
    await db.exec(`set local role ${id ? "authenticated" : "service_role"}`); const r = await q(sql); return { ok: true, wert: Object.values(r[0] || {})[0] };
  } catch (e) { return { code: e.code, satz: e.message }; } finally { await db.exec("rollback"); } };
const namen = [...Object.keys(wache), "zwilling_bereich_stopp_setzen(text,text)"];
const alle = async () => { const a = {}; for (const k of KONTEN.filter((x) => !x.person)) for (const n of namen) { const r = await alsPerson(k.id, ruf(n)); a[`${k.drole} · ${n}`] = r.ok ? "ok" : `${r.code} ${r.satz}`; }
  for (const k of KONTEN.filter((x) => !x.person)) for (const f of DARF) { const r = await alsPerson(k.id, `select public.${f}()`); a[`${k.drole} · ${f}`] = r.ok ? JSON.stringify(Object.entries(r.wert || {}).filter(([n]) => /^darf/.test(n))) : `${r.code} ${r.satz}`; } return a; };

await schalter(false); const aus = await alle(); await schalter(true); const an = await alle();
const rechte = {}; for (const k of KONTEN.filter((x) => !x.person)) rechte[k.drole] = (await alsPerson(k.id, "select public.planspiel_rechte()")).wert;
for (const [d, r] of Object.entries(rechte)) console.log("  ", d.padEnd(17), JSON.stringify(r));
const DREI = ["master", "chefin", "einsatzleiter"];
soll(Object.entries(rechte).every(([d, r]) => r && r.lesen === (d !== "mitarbeiter") && r.tief === (d === "master") && r.simulieren === DREI.includes(d) && r.einstellen === DREI.includes(d)), "planspiel_rechte() : die Ausgangslage des Vertrags");
const schlecht = [];
for (const [n, w] of Object.entries(wache)) for (const k of KONTEN.filter((x) => !x.person)) {
  const e = an[`${k.drole} · ${n}`], darf = rechte[k.drole][w], zu = /^42501/.test(e);
  if (darf ? zu : !(zu && (e.includes(SATZ[w]) || (k.drole === "mitarbeiter" && /Büro/.test(e))))) schlecht.push(`${k.drole} · ${n} → ${e}`);
}
soll(!schlecht.length, `AN : ${Object.keys(wache).length} Funktionen × 16 Profile, offen genau für das Recht, sonst der Satz mit dem Administrator`); schlecht.slice(0, 40).forEach((x) => console.log("    ", x));
const st = (d) => an[`${d} · zwilling_bereich_stopp_setzen(text,text)`]; soll(!/^42501/.test(st("chefin")) && !/^42501/.test(st("master")) && /^42501/.test(st("einsatzleiter")), "Stopp eines Bereichs : Geschäftsführung und Administrator");
const sp = (d) => an[`${d} · zwilling_szenario_speichern(text,text,text,jsonb)`]; soll(!/^42501/.test(sp("einsatzleiter")) && /^42501/.test(sp("qm")), "Szenario als Entwurf : auch die Einsatzleitung");

// die Zeichen « darf » der Leser sagen dasselbe wie die Wachen
const LESER = [["zwilling_soll_lesen", "darf_regeln", "tief"], ["zwilling_profilziel_soll_lesen", "darf_regeln", "tief"], ["zwilling_regler_lesen", "darf_regeln", "einstellen"], ["zwilling_regler_lesen", "darf_autonomie", "tief"],
  ["zwilling_autonomie_lesen", "darf_autonomie", "tief"], ["zwilling_selbststaendigkeit_lesen", "darf", "tief"], ["zwilling_ablauf_stufen_lesen", "darf", "tief"], ["zwilling_schutz_regler_lesen", "darf", "tief"],
  ["zwilling_stufe5_lesen", "darf_setzen", "tief"], ["zwilling_stufe5_lesen", "darf_zurueck", "tief"], ["zwilling_katalog_lesen", "darf_regeln", "einstellen"], ["zwilling_traeger_lesen", "darf_regeln", "einstellen"]];
const falsch = []; let gelesen = 0; for (const [f, feld, w] of LESER) for (const k of KONTEN.filter((x) => !x.person)) { const r = await alsPerson(k.id, `select public.${f}()`);
  if (r.ok && r.wert && r.wert[feld] !== undefined) { gelesen += 1; if (r.wert[feld] !== rechte[k.drole][w]) falsch.push(`${k.drole} · ${f}.${feld} = ${r.wert[feld]}`); } else if (k.drole === "master") falsch.push(`master · ${f} nicht gelesen : ${r.satz || feld}`); }
soll(!falsch.length, `die Zeichen « darf » (${gelesen} gelesen) sagen dasselbe wie die Wachen`); falsch.forEach((x) => console.log("    ", x));
// ③ das tiefe Recht und der Mitarbeiter ; ein Entzug wirkt sofort
const M = KONTEN.find((k) => k.drole === "master").id, E = KONTEN.find((k) => k.drole === "einsatzleiter").id, setzen = (r, p, a) => `select public.rechte_setzen('[{"rolle":"${r}","recht":"${p}","an":${a}}]'::jsonb)`;
for (const r of (await q("select unnest(enum_range(null::public.rolle))::text r")).map((x) => x.r).filter((x) => x !== "administrator")) { const x = await alsPerson(M, setzen(r, "planspiel.tief", true)); if (x.ok) soll(false, `planspiel.tief ließ sich an ${r} geben`); }
soll(true, "planspiel.tief : jede andere Rolle abgelehnt (keine Zeile darüber)");
soll((await alsPerson(M, setzen("administrator", "planspiel.tief", false))).code === "42501", "dem Administrator lässt es sich nicht nehmen");
soll(!!(await alsPerson(M, setzen("mitarbeiter", "planspiel.lesen", true))).code, "der Mitarbeiter bekommt keine Seite");
await db.exec("delete from public.role_permissions where rolle = 'einsatzleiter' and permission = 'planspiel.einstellen'; insert into public.role_permissions values ('qualitaetsmanagement', 'planspiel.einstellen')");
const Q = KONTEN.find((k) => k.drole === "qm").id, F = "zwilling_frist_setzen(text,text,text,text,numeric,text,text)";
soll((await alsPerson(E, ruf(F))).code === "42501" && !/42501/.test((await alsPerson(Q, ruf(F))).code || ""), "ein Entzug und eine Freigabe wirken beim nächsten Ruf");
await db.exec("begin"); await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: Q, role: "authenticated" })]); await db.query(ruf(F));
const spur = (await q("select von_profil from public.zwilling_regler_verlauf order by am desc, id desc limit 1"))[0]; await db.exec("rollback"); soll(spur && spur.von_profil === "qm", "im Verlauf steht das Profil, das eingestellt hat : " + JSON.stringify(spur));
await db.exec("begin"); await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: M, role: "authenticated" })]); let wahr; try { await db.query("select public.zwilling_selbststaendigkeit_setzen(2, 'planung', 'Probe')");
  wahr = (await q("select ziel, von_profil from public.zwilling_regler_verlauf order by am desc, id desc limit 1"))[0]; } catch (e) { wahr = e.message; } await db.exec("rollback"); soll(wahr && wahr.von_profil === "master", "der Administrator schreibt wirklich, als Administrator : " + JSON.stringify(wahr));
// der Schalter selbst (20261223661100) : nur der Administrator nimmt ihn weg ; andere Schalter bleiben der Geschäftsführung
const C = KONTEN.find((k) => k.drole === "chefin").id, weg = "update public.app_config set value = value - 'planspiel:rechte_1223' where key = 'read_from' returning key", anderer = "update public.app_config set value = value || '{\"zz_erfunden\":\"an\"}'::jsonb where key = 'read_from' returning key";
const cw = await alsPerson(C, weg), ca = await alsPerson(C, anderer), mw = await alsPerson(M, weg); soll(/Administrator/.test(cw.satz || "") && ca.ok && ca.wert === "read_from" && mw.ok, "der Schalter : Geschäftsführung abgelehnt, ihre anderen Schalter offen, Administrator offen");
// ④ ohne Person
soll(Object.keys(wache).length > 0 && !(await Promise.resolve(alsPerson(null, "select public.planspiel_tief_garde()"))).satz?.includes("Administrator"), "ohne Person hält die Wache nicht auf");
await db.exec("begin"); let ohne = null; try { await db.query("select public.planspiel_tief_garde(), public.planspiel_einstellen_garde()"); } catch (e) { ohne = e.message; } await db.exec("rollback"); soll(!ohne, "Zeitaufgabe : durch");
// ⑤ ⑥
await db.exec(HIN); soll(JSON.stringify(await texte()) === JSON.stringify(mit), "zweiter Lauf : kein Text ändert sich");
await db.exec(ZURUECK); const ohneMig = await texte(); await schalter(false); const gestern = await alle();
const anders = Object.keys(aus).filter((k) => aus[k] !== gestern[k]); soll(!anders.length, `AUS = vor der Migration : ${Object.keys(aus).length} Urteile`); anders.slice(0, 20).forEach((k) => console.log("    ", k, "|", gestern[k], "→", aus[k]));
await db.exec(HIN); const wieder = await texte(); soll(JSON.stringify(wieder) === JSON.stringify(mit), "Umkehr, dann wieder hin : derselbe Stand"); 
soll(!Object.values(ohneMig).some((d) => !/to_regprocedure\(.public\.planspiel_darf_fuer/.test(d) && /planspiel_(tief|einstellen|simulieren|wer|darf)/.test(d)), "nach der Umkehr nennt keine Funktion mehr die Wachen (149100 fragt nur, wenn es sie gibt)");
if (process.env.VORHER) { const v = Object.fromEntries(JSON.parse(fs.readFileSync(process.env.VORHER, "utf8")).map((x) => [x.sig, x.def])); const u = Object.keys(v).filter((k) => ohneMig[k] !== undefined && ohneMig[k] !== v[k]); soll(!u.length, `nach der Umkehr wortgleich mit dem Stand davor (${Object.keys(v).length}) ${u.slice(0, 5)}`); }
console.log(rot ? `${rot} ROT` : "alles grün"); process.exit(rot ? 1 : 0);
