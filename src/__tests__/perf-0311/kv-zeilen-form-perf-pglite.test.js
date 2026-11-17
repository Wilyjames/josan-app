// ============================================================
//  PERF 03.11.2026 — DIE LESE-FORM IN EINEM DURCHGANG, kv_zeilen_domaene OHNE
//  116 AUSDRÜCKE (20261103120910, 20261103120900 ④).
//
//  Unter einem echten Postgres (PGlite, ALLE Migrationen) :
//   ① kv_zeilen_form_bauen (neu) gibt auf ZUFÄLLIGEN Werten — saubere Listen,
//     doppelte ids, ohne id, leere id, Nicht-Objekte, leere Liste, Objekt statt
//     Liste, Skalar — und für Domänen jeder Art (Liste an der Wurzel mit id /
//     mit eigenem Kennungsfeld / mit zusammengesetzter Kennung, Liste unter
//     einem Pfad, Objekt, mehrere Teile) DIESELBE Form (o, r, w, n) wie der
//     Körper von 20261101570000 ; h = Abdruck v2 der Einträge, l = Länge ; die
//     Zusammensetzung aus den Einträgen ist dieselbe ;
//   ② der Abdruck v2 hängt nicht von der Reihenfolge ab, sieht jede Änderung
//     (eine Zeile mehr, weniger, anders) ; eine Form von gestern (md5) bleibt
//     lesbar (kv_zeilen_abdruck_wie) ;
//   ③ notifv2 in Staging-Grösse (300 Ko / 900, 770 Ko / 2 300) : Zeit alt → neu ;
//     mit lies_zeile.notifv2 EIN : Schreibungen, die Lese-Tür liest den Wert ;
//   ④ kv_zeilen_domaene = der Körper von 20261031161100 für jeden Schlüssel
//     (Bestand, demo:, unbekannt, leer, NULL, Muster-Nachbarn) ; der Index folgt
//     jedem insert / update / delete auf kv_zeilen_domaenen ; Zeit alt → neu.
//  ERFUNDENE DATEN.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, q, alsDispo, zufall, median, altFunktion } from "./_dok-schreiben.js";

let db;
beforeAll(async () => {
  db = await welt();
  await db.exec(altFunktion("20261101570000_zeile_b_lies_zeile.sql", "kv_zeilen_form_bauen", "kv_zeilen_form_bauen_alt"));
  await db.exec(altFunktion("20261031161100_u1_kern_schreib_zeile.sql", "kv_zeilen_domaene", "kv_zeilen_domaene_alt"));
}, 600000);
afterAll(async () => { if (db) await db.close(); });

const dom = async (d) => (await q(db, "select to_jsonb(x) j from public.kv_zeilen_domaenen x where domaene = $1", [d]))[0].j;
async function vergleichen(domaene, wert) {
  const text = JSON.stringify(wert);
  const r = (await q(db, `with d as (select x from public.kv_zeilen_domaenen x where x.domaene = $1),
      z as (select coalesce((select jsonb_agg(jsonb_build_object('t', t.teil, 'i', t.eintrag_id, 'd', t.daten))
                               from d, public.kv_zeilen_eintraege($2, (d.x).spec) t), '[]'::jsonb) z)
    select public.kv_zeilen_form_bauen('k', $2, d.x) neu, public.kv_zeilen_form_bauen_alt('k', $2, d.x) alt,
           public.kv_zeilen_abdruck2(z.z) h2, z.z,
           public.kvl_zusammensetzen((d.x).spec, z.z, true, public.kv_zeilen_form_bauen('k', $2, d.x)) zn,
           public.kvl_zusammensetzen((d.x).spec, z.z, true, public.kv_zeilen_form_bauen_alt('k', $2, d.x)) za
      from d, z`, [domaene, text]))[0];
  const { h, l, ...neuOhne } = r.neu;
  const { h: hAlt, ...altOhne } = r.alt;
  expect(neuOhne, domaene + " " + text.slice(0, 120)).toEqual(altOhne);
  expect(h).toBe(r.h2);
  expect(Number(l)).toBe(Buffer.byteLength(text));
  expect(r.zn).toEqual(r.za);
  expect(hAlt).toMatch(/^[0-9a-f]{32}$/);
  return r.neu;
}

function werte(rnd, idFeld = "id", n = 12) {
  const e = (i, extra = {}) => ({ [idFeld]: "e-" + i, text: "Musterstadt " + Math.floor(rnd() * 1000), n: i, tief: { a: [i, "ü"] }, ...extra });
  const sauber = Array.from({ length: n }, (_, i) => e(i));
  const mischen = (l) => l.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  return [
    sauber, mischen(sauber), [], [e(1)],
    [...sauber, e(3, { text: "doppelt" })],                         // doppelte id : die erste zählt
    [e(1), { text: "ohne id" }, e(2)], [e(1), { [idFeld]: "" }, e(2)],
    [e(1), 5, "x", null, [1, 2], e(2)], [{ [idFeld]: 7, a: 1 }, { [idFeld]: { x: 1 }, a: 2 }],
    { a: sauber }, "skalar", 42, null,
  ];
}

describe("PERF-0311 · Lese-Form in einem Durchgang", { timeout: 900000 }, () => {
  it("① dieselbe Form wie 20261101570000, auf zufälligen Werten und jeder Art von Domäne", async () => {
    const rnd = zufall(31);
    let schnell = 0, gesamt = 0;
    // Listen an der Wurzel : id, eigenes Kennungsfeld (dokumentregister : wurzel), zusammengesetzt (dokumentkatalog)
    for (const [d, feld] of [["dokumente", "id"], ["notifv2", "id"], ["dokumentregister", "wurzel"]]) {
      for (const w of werte(rnd, feld)) { const f = await vergleichen(d, w); gesamt++; if (f && !("w" in f) && !("r" in f)) schnell++; }
    }
    for (const w of [[{ version: "1", beobachtetAb: "a" }, { version: "1", beobachtetAb: "b" }, { version: "", beobachtetAb: "c" }, { version: "2" }],
                     [{ version: "1", beobachtetAb: "a" }, { version: "1", beobachtetAb: "a", x: 1 }]]) await vergleichen("dokumentkatalog", w);
    // Liste unter einem Pfad (chat), Objekt (bestaetigungen), mehrere Teile (fuelreq, finanzen)
    for (const w of werte(rnd)) await vergleichen("chat", { messages: w, titel: "Musterstadt" });
    await vergleichen("chat", { messages: [] });
    await vergleichen("chat", { titel: "ohne Nachrichten" });
    for (const w of [{ "w1_anna": { ts: "1", schichten: {} }, "w1_bert": { ts: "2" } }, {}, { a: null }, [1, 2]]) await vergleichen("bestaetigungen", w);
    await vergleichen("fuelreq", { chats: werte(rnd)[0], verbrauchRegeln: { a: 1 }, fremd: [1] });
    await vergleichen("fuelreq", { chats: [], verbrauchRegeln: null });
    await vergleichen("finanzen", { rechnungen: werte(rnd)[1], ausgaben: [], matpreise: { a: 1 }, reglinks: {}, regZeit: { x: "1" } });
    // unlesbar : beide scheitern
    for (const f of ["kv_zeilen_form_bauen", "kv_zeilen_form_bauen_alt"]) {
      await expect(q(db, `select public.${f}('k', 'kein json', x) from public.kv_zeilen_domaenen x where domaene = 'dokumente'`)).rejects.toThrow();
    }
    process.stdout.write(`[PERF-0311 form] ${gesamt} Listen-Werte an der Wurzel, davon ${schnell} sauber (o allein)` + "\n");
    expect(schnell).toBeGreaterThan(8);
  });

  it("② Abdruck v2 : reihenfolgefrei, sieht jede Änderung ; eine Form von gestern bleibt lesbar", async () => {
    const z = [{ t: "", i: "a", d: { x: 1 } }, { t: "", i: "b", d: { y: [1, 2] } }, { t: "p", i: "a", d: "s" }];
    const h = async (zz) => (await q(db, "select public.kv_zeilen_abdruck2($1::jsonb) h", [JSON.stringify(zz)]))[0].h;
    const h0 = await h(z);
    expect(h0).toMatch(/^2:3:\d+:\d+$/);
    expect(await h([z[2], z[0], z[1]])).toBe(h0);
    expect(await h([...z, { t: "", i: "c", d: null }])).toBe(h0);            // SQL-/JSON-null zählt nicht (wie md5-Abdruck)
    for (const anders of [z.slice(1), [...z, { t: "", i: "c", d: 1 }], [{ ...z[0], d: { x: 2 } }, z[1], z[2]], [{ ...z[0], i: "A" }, z[1], z[2]], [{ ...z[0], t: "q" }, z[1], z[2]]]) {
      expect(await h(anders)).not.toBe(h0);
    }
    const w = (await q(db, "select public.kv_zeilen_abdruck_wie($1::jsonb, 'abc') a, public.kv_zeilen_abdruck($1::jsonb) b, public.kv_zeilen_abdruck_wie($1::jsonb, '2:0:0:0') c", [JSON.stringify(z)]))[0];
    expect(w.a).toBe(w.b);
    expect(w.c).toBe(h0);
    expect((await q(db, "select public.kv_zeilen_abdruck2('[]'::jsonb) h"))[0].h).toBe("2:0:0:0");
  });

  it("③ notifv2 (Staging-Grösse) : Zeit alt → neu ; mit lies_zeile.notifv2 liest die Tür den Wert", async () => {
    const rnd = zufall(5);
    const eintrag = (i) => ({ id: "n-" + i, an: "ma-" + (i % 40), text: "Musterstadt Hinweis " + i + " " + "x".repeat(200 + Math.floor(rnd() * 200)), am: "2026-10-0" + (1 + (i % 9)), gelesen: rnd() < 0.5 });
    const zeiten = {};
    for (const n of [900, 2300]) {
      const text = JSON.stringify(Array.from({ length: n }, (_, i) => eintrag(i)));
      const t = { alt: [], neu: [] };
      for (let k = 0; k < 3; k++) {
        for (const f of ["alt", "neu"]) {
          const t0 = performance.now();
          await q(db, `select public.${f === "alt" ? "kv_zeilen_form_bauen_alt" : "kv_zeilen_form_bauen"}('state:notifv2', $1, x) from public.kv_zeilen_domaenen x where domaene = 'notifv2'`, [text]);
          t[f].push(performance.now() - t0);
        }
      }
      zeiten[`${n} (${Math.round(text.length / 1000)} Ko)`] = { alt: Math.round(median(t.alt)), neu: Math.round(median(t.neu)) };
      expect(median(t.neu)).toBeLessThan(median(t.alt) / 2);
    }
    process.stdout.write("[PERF-0311 form] notifv2 kv_zeilen_form_bauen ms " + JSON.stringify(zeiten) + "\n");
    // lies_zeile.notifv2 EIN : Schreibungen des Dienstes, die Tür liest genau den Wert
    await q(db, `insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.notifv2": "ein", "lies_zeile.notifv2": "ein"}'::jsonb)
      on conflict (key) do update set value = excluded.value`);
    let l = Array.from({ length: 300 }, (_, i) => eintrag(i));
    await q(db, "insert into public.app_state (key, value, version) values ('state:notifv2', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [JSON.stringify(l)]);
    await q(db, "select public.kv_zeilen_rueckfuellen('notifv2', true)");
    for (let s = 0; s < 6; s++) {
      if (s % 3 === 0) l = [...l, eintrag(1000 + s)];
      else if (s % 3 === 1) l = l.map((x, i) => (i === s * 7 ? { ...x, gelesen: !x.gelesen } : x));
      else l = l.slice(1);
      await q(db, "update public.app_state set value = $1, version = version + 1 where key = 'state:notifv2'", [JSON.stringify(l)]);
      const r = await alsDispo(db, async () => (await q(db, "select quelle, grund, value from public.kv_zeilen_lesen(array['state:notifv2'])"))[0]);
      expect(r.quelle + "/" + r.grund).toBe("zeilen/null");
      expect(JSON.parse(r.value)).toEqual(l);
    }
    const lp = (await q(db, "select public.kv_zeilen_lese_paritaet('notifv2') p"))[0].p;
    expect([lp.abweichend, lp.form_fehlt, lp.unlesbar, lp.gleich]).toEqual([0, 0, 0, 1]);
  });
});

describe("PERF-0311 · kv_zeilen_domaene aus dem Index", { timeout: 600000 }, () => {
  const alleGleich = async (extra = []) => {
    const r = (await q(db, `with k as (
        select key k from public.app_state union select 'demo:' || key from public.app_state
        union select schluessel from public.kv_zeilen
        union select public.kv_zeilen_muster_woertlich(muster) from public.kv_zeilen_domaenen
        union select 'demo:' || public.kv_zeilen_muster_woertlich(muster) from public.kv_zeilen_domaenen
        union select public.kv_zeilen_muster_woertlich(muster) || x from public.kv_zeilen_domaenen, unnest(array[' ', 'x', '$', ':']) x
        union select unnest($1::text[]))
      select count(*)::int n, count(*) filter (where (public.kv_zeilen_domaene(k.k)).domaene is distinct from (public.kv_zeilen_domaene_alt(k.k)).domaene)::int abw,
             count(*) filter (where to_jsonb(public.kv_zeilen_domaene(k.k)) is distinct from to_jsonb(public.kv_zeilen_domaene_alt(k.k)))::int abw_zeile,
             count(*) filter (where (public.kv_zeilen_domaene(k.k)).domaene is not null)::int mit
        from k`, [extra]))[0];
    return r;
  };
  const SONDER = ["", "demo:", "demo:demo:state:dokumente", "chat:konv:", "chat:konv:a", "demo:chat:konv:b_1", "plan:praesenz:2026-11-03",
    "plan:praesenz:", "STATE:dokumente", "state:dokumente\n", "xstate:dokumente", "state:smart-bilanz", "state:aufgabenerinnerung-zurueck", "unbekannt"];

  it("④ dieselbe Domäne wie 20261031161100 für jeden Schlüssel ; NULL wie vorher", async () => {
    const r = await alleGleich(SONDER);
    process.stdout.write("[PERF-0311 domaene] " + JSON.stringify(r) + "\n");
    expect(r.abw).toBe(0);
    expect(r.abw_zeile).toBe(0);
    expect(r.mit).toBeGreaterThan(100);
    const n = (await q(db, "select (public.kv_zeilen_domaene(null)).domaene a, (public.kv_zeilen_domaene_alt(null)).domaene b"))[0];
    expect(n.a).toBe(n.b);
    const ix = (await q(db, "select art, count(*)::int n from public.kv_zeilen_domaene_index group by art order by art"));
    expect(ix.find((x) => x.art === "muster").n).toBeLessThan(5);
  });

  it("④ der Index folgt insert / update / delete auf kv_zeilen_domaenen (auch: kleinere Domäne über ein Muster gewinnt wie vorher)", async () => {
    const neu = (d, m) => q(db, "insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ($1, $2, '[{\"form\": \"liste\", \"pfad\": [], \"teil\": \"\"}]'::jsonb, 'PERF-0311-Bank')", [d, m]);
    await neu("zz_perfprobe", "^state:perfprobe$");
    let r = await alleGleich(["state:perfprobe", "demo:state:perfprobe", "state:perfprobe2"]);
    expect(r.abw).toBe(0);
    expect((await q(db, "select (public.kv_zeilen_domaene('state:perfprobe')).domaene d"))[0].d).toBe("zz_perfprobe");
    await neu("aa_perfmuster", "^state:perf.*$");      // kleiner im Alphabet, über einen Ausdruck : gewinnt (order by domaene)
    r = await alleGleich(["state:perfprobe", "state:perfx", "demo:state:perfprobe"]);
    expect(r.abw).toBe(0);
    expect((await q(db, "select (public.kv_zeilen_domaene('state:perfprobe')).domaene d"))[0].d).toBe("aa_perfmuster");
    await q(db, "update public.kv_zeilen_domaenen set muster = '^state:perfmehr$' where domaene = 'aa_perfmuster'");
    r = await alleGleich(["state:perfprobe", "state:perfx", "state:perfmehr"]);
    expect(r.abw).toBe(0);
    expect((await q(db, "select (public.kv_zeilen_domaene('state:perfprobe')).domaene d"))[0].d).toBe("zz_perfprobe");
    await q(db, "delete from public.kv_zeilen_domaenen where los = 'PERF-0311-Bank'");
    r = await alleGleich(["state:perfprobe", "state:perfmehr"]);
    expect(r.abw).toBe(0);
    expect((await q(db, "select count(*)::int n from public.kv_zeilen_domaene_index where domaene like '%perf%'"))[0].n).toBe(0);
  });

  it("④ Zeit : 300 Aufrufe alt → neu", async () => {
    const t = {};
    for (const f of ["kv_zeilen_domaene_alt", "kv_zeilen_domaene"]) {
      const t0 = performance.now();
      await q(db, `select count((public.${f}(k)).domaene) from (select unnest(array['state:dokumente', 'state:notifv2', 'chat:konv:a_b', 'state:ln', 'state:unbekannt', 'demo:state:conf2']) k from generate_series(1, 50)) x`);
      t[f] = performance.now() - t0;
    }
    process.stdout.write("[PERF-0311 domaene] 300 Aufrufe ms " + JSON.stringify(t) + "\n");
    expect(t.kv_zeilen_domaene).toBeLessThan(t.kv_zeilen_domaene_alt);
  });
});
