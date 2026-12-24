// ============================================================
//  20261223672000 · DER NAME EINES MEDIZINISCHEN NACHWEISES, BEIM LESEN (PGlite, ganzer Baum, alle Profile). ERFUNDENE DATEN.
//   ① ohne den Filter (Umkehr gespielt) lesen Teamleiter, Einsatzleitung und QM Person + Untersuchung : das Leck, das der Bank sehen muss ;
//   ② mit ihm : kein Profil ohne dokumente.medizinisch.select liest den Namen, in keiner der Lesefunktionen, auch nicht in alten Zeilen, Verweisen, Kennungen ;
//   ③ dieselbe Zahl Fakten, dieselbe Person, Baustelle, Frist, Schwere ; harmlose Nachweise und alle anderen Regeln wortgleich ;
//   ④ mit dem Recht : wortgleich wie ohne den Filter ; ⑤ die Vorwarnung : ihr Verweis passt, sie lässt sich schließen ; ⑥ das Recht entscheidet, nicht das Profil ;
//   ⑦ dieselbe Erkennung wie nachweisName.js ; ⑧ Rechte und Zeilen unberührt, zweimal spielbar, die Umkehr gibt jeden Körper zurück ; ⑨ die alte Ablage der Lage.
//  Lancer en UTC et en Europe/Berlin.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { geheim } from "../../modules/zwillingNeu/kern/nachweisName.js";

const N = "20261223672000_zwilling_medizin_filter_1223", J = JSON.stringify;
const NEU = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), ZURUECK = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const DARF = ["master", "chefin", "verwaltung"], BUERO = [...new Set(KONTEN.map((k) => k.drole))].filter((d) => d !== "mitarbeiter");
const LESER = { fakten: "zwilling_fakten_lesen()", schirm: "zwilling_schirm_lage_lesen()", meine: "planspiel_fassung_fakten_meine_1223()", alle: "planspiel_fassung_fakten()", buero: "zwilling_buero_offen_lesen()", stau: "zwilling_stau_lesen()", spiel: "zwilling_messung_im_spiel('$')" };
let db, tag;
const q = async (s, p) => (await db.query(s, p)).rows;
async function ruf(drole, sql, bleibt = false) {
  const k = KONTEN.find((x) => x.drole === drole); await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = (await q(`select public.${sql} r`))[0].r; await db.exec(bleibt ? "commit" : "rollback"); return r;
  } catch (e) { await db.exec("rollback"); return { code: e.code, text: e.message }; }
}
const liste = (r) => (r && r.teile ? r.teile.fakten && r.teile.fakten.fakten : r && (r.fakten || r.offen || r.ereignisse)) || [];
const fest = (r) => { const y = structuredClone(r); (function weg(x) { if (x && typeof x === "object") for (const k of Object.keys(x)) { if (["gelesen_am", "stand", "neu", "letzte_am"].includes(k)) delete x[k]; else weg(x[k]); } })(y); return y; };
const lesen = async () => { const aus = {}; for (const p of BUERO) for (const [k, f] of Object.entries(LESER)) aus[`${p}/${k}`] = fest(await ruf(p, f.replace("$", p))); return aus; };
//  was niemand ohne das Recht lesen darf : Name, Typ in der Kennung, Verweis. « nr4711 » : ein Typ, dessen Kennung nichts sagt (die Liste der Typen löst sie auf).
const LECK = /bahnarzt|untersuch|dt-g25|g\s?25|tragetest|nr4711|psycholog|atemschutz/i;

const P = (regel, id, o, d = {}) => ({ id: `${regel}:${id}`, herkunft: regel, regel, titel: regel === "pflicht_vor_einsatz" ? "Pflicht nicht gedeckt vor dem Einsatz" : "Nachweis läuft vor einer geplanten Schicht ab", schwere: "rot", frist: tag, inhaber: ["verwaltung", "qm", "teamleiter", "einsatzleiter"], objekt_art: "schicht", objekt_ref: "KW52_1_2_0", daten: { person: "Jo Probe", baustelle: "Krankenhaus Nord", tag, ziel: "dokumente", objekte: o, ...d } });
const fakten = () => [
  P("pflicht_vor_einsatz", "dokument:person-p1:dt-bahnarzt", ["Bahnarzt-Untersuchung"]),
  P("nachweis_laeuft_ab", "p1|madokument|md-1", ["G25"]),
  P("nachweis_laeuft_ab", "p2|madokument|nr4711", ["Tragetest Stufe 2"], { person: "Kim Muster" }),                       // niemand kennt den Namen : er gilt als medizinisch
  P("nachweis_laeuft_ab", "dokument:person-p2:dt-g25", ["medizinisch"], { person: "Kim Muster" }),                         // die Marke der App, die Kennung verrät den Typ
  P("pflicht_vor_einsatz", "dokument:person-p3:nr4711", [], { person: "Lo Beispiel" }),                                    // die App hat den fraglichen Namen schon weggelassen
  { ...P("nachweis_laeuft_ab", "bahnarzt-untersuchung", ["Bahnarzt-Untersuchung"], { person: undefined, ursache: "Die BAHNARZT-Untersuchung von Jo Probe fehlt", ziel: "/dokumente?typ=bahnarzt-untersuchung", anker: "dt-bahnarzt" }), titel: "Jo Probe: Bahnarzt-Untersuchung fehlt", objekt_art: "dokument", objekt_ref: "dt-bahnarzt" },   // alte Zeile, der Name überall
  P("pflicht_vor_einsatz", "dokument:person-p1:dt-fs", ["Führerschein"]), P("pflicht_vor_einsatz", "dokument:person-p1:dt-sipo", ["SiPO-Schein (Sicherungsposten)"]),
  P("nachweis_laeuft_ab", "dokument:person-p1:dt-auf", ["Aufenthaltstitel und Arbeitserlaubnis"]),
  P("nachweis_laeuft_ab", "p1|qualifikation|q-1", ["SiPo-Schein"], { ursache: "Der Schein endet vor der Schicht im Krankenhaus Nord." }),
];
const HARMLOS = 4, GEHEIM = 6;
const andere = () => [{ id: "abwesenheit_offen:a1", herkunft: "abwesenheit_offen", regel: "abwesenheit_offen", titel: "Abwesenheit offen: krank gemeldet", schwere: "orange", inhaber: ["einsatzleiter", "teamleiter", "qm", "verwaltung"], daten: { person: "Jo Probe", objekte: ["Arztbesuch"] } }];

let vor, nach, rechte, zeilen, korper;
const koerper = async () => Object.fromEntries((await q("select p.oid::regprocedure::text n, md5(pg_get_functiondef(p.oid)) || coalesce(p.proacl::text, '') d from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' and p.proname ~ '^(zwilling|planspiel)_' order by 1")).map((x) => [x.n, x.d]));
beforeAll(async () => {
  const w = await weltBauen({ lesetuer: LESETUER_STAGING }); db = w.db; tag = (await q("select (now() at time zone 'Europe/Berlin')::date::text t"))[0].t;
  const keys = (await q("select distinct m[1] k from pg_proc p, regexp_matches(p.prosrc, 'value ->> ''([a-z0-9_]+:[a-z0-9_]+)''', 'g') m where p.pronamespace = 'public'::regnamespace and p.proname ~ '^(zwilling|planspiel|v2_zwilling|v2_ueber)'")).map((x) => x.k);
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [J(Object.fromEntries([...keys, "zwilling:warum_stau_1223", "zwilling:nach_planspiel_1223", "zwilling:ein_zustand_1213"].map((k) => [k, "an"])))]);
  await db.exec(ZURUECK); korper = await koerper(); await db.exec(ZURUECK); expect(await koerper()).toEqual(korper);
  // die Meldung der Verwaltung, wie sie VOR dem Filter der App ankam ; alte Zeilen stehen genau so in der Bank
  const m = await ruf("verwaltung", `zwilling_fakten_melden('kompass', array['pflicht_vor_einsatz','nachweis_laeuft_ab','abwesenheit_offen'], '${J([...fakten(), ...andere()])}'::jsonb)`, true); expect(m.code, J(m)).toBeUndefined();
  await q("update public.zwilling_fakten set inhaber = array['verwaltung','qm','teamleiter','einsatzleiter','lnb','projektmanager'], objekt_ref = case when id ~ ':bahnarzt-untersuchung$' then 'dt-bahnarzt' else objekt_ref end, objekt_art = case when id ~ ':bahnarzt-untersuchung$' then 'dokument' else objekt_art end where quelle = 'kompass'");
  const v = await ruf("chefin", "zwilling_vorwarnung_melden()", true); expect(v.neu, J(v)).toBeGreaterThan(5);
  await q("update public.zwilling_fakten set erste_am = now() - interval '20 days', letzte_am = now() - interval '20 days' where quelle = 'ereignis' and regel = 'frist_droht' and titel ~* 'bahnarzt|SiPo'");
  await q("insert into public.zwilling_schirm_ablage (konto, rechte, gelesen_am, inhalt) select p.id, public.zwilling_schirm_rechte_stand(p.id), now(), jsonb_build_object('FAELLE', jsonb_build_object('x', 'Jo Probe: Bahnarzt-Untersuchung'), 'DRAN', '{}'::jsonb) from public.profiles p where p.drole in ('teamleiter', 'chefin')");
  await q("insert into public.zwilling_fakt_stunden (fakt_id, h, gemessen_am) select id, 8, now() from public.zwilling_fakten where objekt_art = 'dokument' and quelle = 'kompass'");
  vor = await lesen(); rechte = await q("select rolle::text, permission from public.role_permissions order by 1, 2"); zeilen = await q("select * from public.zwilling_fakten order by id");
  await db.exec(NEU); await db.exec(NEU); nach = await lesen();
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("Zwilling: medizinische Nachweise beim Lesen", () => {
  it("① ohne den Filter liest das Leck jeder Empfänger : der Bank sieht es", () => {
    expect(BUERO.length).toBe(15);   // mit dem Mitarbeiter unten: sechzehn
    for (const p of ["teamleiter", "einsatzleiter", "qm", "lnb"]) for (const k of ["fakten", "schirm", "meine"]) expect(J(vor[`${p}/${k}`]), `${p}/${k}`).toMatch(LECK);
    expect(J(vor["teamleiter/buero"])).toMatch(LECK); expect(J(vor["teamleiter/spiel"])).toMatch(LECK); expect(liste(vor["teamleiter/fakten"]).length).toBeGreaterThanOrEqual(HARMLOS + GEHEIM + 1);
  });
  it("der Mitarbeiter liest diese Fakten gar nicht, mit und ohne Filter", async () => { for (const p of ["mitarbeiter"]) for (const f of [LESER.fakten, LESER.schirm, LESER.meine, LESER.alle]) expect((await ruf(p, f)).code, `${p} ${f}`).toBe("42501"); });
  it("② mit dem Filter : kein Profil ohne das Recht, in keiner Lesefunktion", () => {
    let n = 0; for (const p of BUERO.filter((x) => !DARF.includes(x))) for (const k of Object.keys(LESER)) { expect(J(nach[`${p}/${k}`]), `${p}/${k}`).not.toMatch(LECK); n += liste(nach[`${p}/${k}`]).length; }
    expect(n).toBeGreaterThan(100);
    const f = liste(nach["teamleiter/fakten"]).filter((x) => /^(pflicht|nachweis)/.test(x.regel) && /nachweis-[0-9a-f]{16}$/.test(x.id)); expect(f.length).toBe(GEHEIM);
    expect(f.filter((x) => x.daten.objekte.includes("Ein Nachweis")).length).toBe(GEHEIM - 1);   // die Zeile ohne Namen bleibt ohne Namen
    const alt = f.find((x) => x.objekt_art === "dokument"); expect(alt).toMatchObject({ titel: "Jo Probe: Ein Nachweis fehlt", daten: { ursache: "Die Ein Nachweis von Jo Probe fehlt", ziel: "dokumente" } }); expect(alt.daten.anker).toBeUndefined(); expect(alt.objekt_ref).toMatch(/^nachweis-[0-9a-f]{16}$/);
    expect(f.map((x) => x.id.replace(/[0-9a-f]{16}$/, "…")).sort()).toEqual(["kompass:nachweis_laeuft_ab:dokument:person-p2:nachweis-…", "kompass:nachweis_laeuft_ab:nachweis-…", "kompass:nachweis_laeuft_ab:p1|madokument|nachweis-…", "kompass:nachweis_laeuft_ab:p2|madokument|nachweis-…", "kompass:pflicht_vor_einsatz:dokument:person-p1:nachweis-…", "kompass:pflicht_vor_einsatz:dokument:person-p3:nachweis-…"].map((x) => (f[0].id.startsWith("kompass:") ? x : x.slice(8))));
  });
  it("③ gleich viele, gleiche Person, Baustelle, Frist ; Harmloses und andere Regeln wortgleich", () => {
    for (const p of BUERO) for (const k of ["fakten", "schirm", "meine", "alle", "buero", "stau"]) {
      const a = liste(vor[`${p}/${k}`]), b = liste(nach[`${p}/${k}`]); expect(b.length, `${p}/${k}`).toBe(a.length); expect(new Set(b.map((x) => x.id)).size, `${p}/${k}`).toBe(b.length);
      const kern = (x) => J([x.regel, x.quelle, x.frist, x.schwere, x.erste_am, x.fuer_mich, x.inhaber, x.daten && [x.daten.person, x.daten.baustelle, x.daten.tag]]); expect(b.map(kern).sort(), `${p}/${k}`).toEqual(a.map(kern).sort());
    }
    const a = new Map(liste(vor["qm/fakten"]).map((x) => [x.id, x])), gleich = liste(nach["qm/fakten"]).filter((x) => a.has(x.id) && J(x) === J(a.get(x.id)));
    expect(gleich.map((x) => (x.daten.objekte || [])[0]).filter(Boolean).sort()).toEqual(["Arztbesuch", "Aufenthaltstitel und Arbeitserlaubnis", "Führerschein", "SiPO-Schein (Sicherungsposten)", "SiPo-Schein"]);
  });
  it("④ mit dem Recht : jedes Wort wie ohne den Filter", () => { for (const p of DARF) for (const k of Object.keys(LESER)) expect(nach[`${p}/${k}`], `${p}/${k}`).toEqual(vor[`${p}/${k}`]); expect(J(nach["verwaltung/fakten"])).toMatch(/Bahnarzt-Untersuchung/); });
  it("⑤ die Vorwarnung : ihr Verweis zeigt auf den Fakt der Liste, und sie lässt sich schließen", async () => {
    const l = liste(nach["teamleiter/fakten"]), ids = new Set(l.map((x) => x.id)), w = l.filter((x) => x.regel === "frist_droht" && /^(pflicht|nachweis)/.test(x.daten.quelle_regel)); expect(w.length).toBe(GEHEIM + HARMLOS);
    for (const x of w) { expect(ids.has(x.daten.quelle_fakt), x.daten.quelle_fakt).toBe(true); expect(x.id).toMatch(/^vorwarnung:[0-9a-f]{16}$/); }
    const x = w.find((y) => /nachweis-[0-9a-f]{16}$/.test(y.daten.quelle_fakt)); expect(await ruf("teamleiter", `zwilling_fakt_schliessen('${x.id}')`)).toMatchObject({ offen: false });
  });
  it("⑥ das Recht entscheidet : gibt die Direktion es der QM, liest sie den Namen ; nimmt sie es der Verwaltung, nicht mehr", async () => {
    const lies = async (p, sql, f = LESER.fakten) => { await db.exec("begin"); try { await db.exec("set local session_replication_role = replica"); await db.exec(sql); await db.exec("set local session_replication_role = origin"); await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.find((x) => x.drole === p).id, role: "authenticated" })]); return J((await q(`select public.${f} r`))[0].r); } finally { await db.exec("rollback"); } };
    const alleRollen = "insert into public.role_permissions (rolle, permission) select e, 'dokumente.medizinisch.select' from unnest(enum_range(null::public.rolle)) e on conflict do nothing", keine = "delete from public.role_permissions where permission = 'dokumente.medizinisch.select'";
    expect(await lies("qm", alleRollen)).toMatch(/Bahnarzt-Untersuchung/); expect(await lies("verwaltung", keine)).not.toMatch(LECK); for (const f of Object.values(LESER)) expect(await lies("chefin", keine, f.replace("$", "chefin")), f).not.toMatch(LECK);
    expect(JSON.stringify(vor["chefin/stau"])).toMatch(LECK);   // eine Vorwarnung, deren Titel den Namen trägt
  });
  it("⑦ dieselbe Erkennung wie die App", async () => {
    const neu = fs.readFileSync("supabase/migrations/20261224007600_ereignis_ausgang_1224.sql", "utf8").match(/create or replace function public\.zwilling_medizin_geheim\([\s\S]*?\n\$\$;/)[0]; await db.exec("begin"); await db.exec(neu);   // 24.12 : « Dokument » ist kein Name
    const W = ["Psychologische Untersuchung", "Bahnarzt-Untersuchung", "BAHNÄRZTLICHER BEFUND", "Ärztliches Attest", "ÄRZTLICH", "Hörtest", "HÖRTEST", "Sehtest", "G25", "G 25 Fahrtätigkeit", "g41", "AU", "AU-Bescheinigung", "Aufbau", "Reha", "Rehaklinik", "Eignungsnachweis", "Tauglichkeitsschein", "Impfausweis", "Betriebsmedizin", "Drogentest", "Alkoholtest", "Blutspende", "Schwangerschaft", "Behindertenausweis", "Gesundheitszeugnis", "Krankenversicherung",
      "Aufenthaltstitel und Arbeitserlaubnis", "Führerschein", "FÜHRERSCHEIN C", "Führungszeugnis", "SiPO-Schein (Sicherungsposten)", "SiPo", "Prüfungsschein 375 HIB Hilfsbediener", "PRÜFUNG", "Befähigung 200", "BEFÄHIGUNG", "Erste-Hilfe-Nachweis", "Erste Hilfe", "Pass", "Passbild", "Visum", "Visa", "Kran", "Krane", "PSA", "PSA-Quittung", "Arbeitsvertrag", "Stapler", "Tragetest", "Unbekannt", "Dokument", "", "medizinisch", "Ein Nachweis", "Sozialversicherungsausweis", "Heiratsurkunde", "Geburtsurkunde", "GG25", "G255", "x_G25"];
    const r = await q("select w, public.zwilling_medizin_geheim(w) g from unnest($1::text[]) w", [W]); expect(r.length).toBe(W.length); await db.exec("rollback"); for (const x of r) expect(x.g, x.w).toBe(geheim(x.w));
  });
  it("⑧ Rechte und Zeilen unberührt ; Helfer sind niemandem offen ; die Umkehr gibt jeden Körper zurück, dann geht es wieder", async () => {
    expect(await q("select rolle::text, permission from public.role_permissions order by 1, 2")).toEqual(rechte);
    expect((await q("select * from public.zwilling_fakten order by id")).map(({ nachweis_nr, ...x }) => { expect(nachweis_nr).toMatch(/^[0-9a-f-]{36}$/); return x; }).map((x) => J({ ...x, letzte_am: 0 }))).toEqual(zeilen.map((x) => J({ ...x, letzte_am: 0 })));
    for (const f of ["zwilling_medizin_darf()", "zwilling_medizin_geheim('x')", "zwilling_fakt_nennen(true, null, '{}'::jsonb)"]) expect((await ruf("chefin", f)).code, f).toBe("42501");
    await db.exec("begin"); try {
      const mit = await koerper(); await db.exec(ZURUECK); expect(await koerper()).toEqual(korper); await db.exec(ZURUECK); expect(await koerper()).toEqual(korper); await db.exec(NEU); expect(await koerper()).toEqual(mit);
    } finally { await db.exec("rollback"); }
  });
  it("⑨ die Ablage der Lage von gestern : ohne das Recht nicht mehr gegeben, mit ihm wie zuvor, keine gelöscht", () => {
    const d = (x, p) => x[`${p}/schirm`].teile.direkt; expect(J(d(vor, "teamleiter"))).toMatch(/Bahnarzt/); expect(d(nach, "teamleiter").inhalt).toBeNull(); expect(J(d(nach, "chefin"))).toMatch(/Bahnarzt/);
  });
});
