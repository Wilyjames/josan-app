// ============================================================
//  PERF 03.11.2026 — EINE FICHE SCHREIBEN KOSTET EINE FICHE
//  (20261103120900 / 120910 / 120920).
//
//  Unter einem echten Postgres (PGlite, ALLE Migrationen), Konto Disposition,
//  Schalter wie Prod (schreib_zeile.dokumente = ein, kv_spiegel.dokumente = an,
//  lies_zeile.ln = ein, dokumente:cas = fiche) :
//   ① die drei Migrationen tragen BEFUND / WAS / ROLLBACK, geben Clients kein
//     neues Recht ausser der Ketten-Hilfe, löschen keine Daten ;
//   ② ZEIT : eine Fiche schreiben (dokument_setzen) auf einem Blob in Prod-Grösse
//     (≈ 2,2 Mo, 295 Fiches), vorher (ohne dieses Los) und nachher, mit und ohne
//     lies_zeile.dokumente ; trg_96_kv_zeilen_form je Schreibung (pg_stat) ;
//   ③ dokument_setzen schreibt DENSELBEN Text wie vorher (Körper von
//     20261031022000 unter anderem Namen, gleiche Eingaben, Rollback) — auch
//     dieselben Fehler (keine Liste, unlesbar) ;
//   ④ N zufällige Schreibungen (dokument_setzen ersetzen/anhängen, die Tür
//     dokumente_zeilen_setzen mit 1–2 Fiches, Dienst-Umstellung, Lösch-Geste,
//     nur Version) mit lies_zeile.dokumente EIN : nach JEDER Schreibung
//     · die Form = die ganz neu gebaute (inkrementell ≡ neu), die Lese-Tür liest
//       aus den Zeilen genau den Wert, Zeilen-Parität 0 ;
//     · Kopf-Stand = neu gerechnet, Spiegel ausgangsdokumente = KV ;
//     · Wahlköpfe und Ketten = die Körper von 20261029160620 ;
//     · kein Verlust : der Wert = das Modell der Bank.
//  ERFUNDENE DATEN.
// ============================================================
import process from "node:process";
import { describe, it, expect, afterAll } from "vitest";
import { welt, karte, q, alsDispo, zufall, fichen, blobSetzen, median, altFunktion, migText, LOS, DK } from "./_dok-schreiben.js";

let db;
afterAll(async () => { if (db) await db.close(); });

const ladeAlt = async (d) => {
  await d.exec(altFunktion("20261031022000_ext28_d2_cas_je_fiche.sql", "dokument_setzen", "dokument_setzen_alt"));
  await d.exec(altFunktion("20261029160620_r34_dokumente_ma_lesen.sql", "dokumente_wahlkoepfe_lesen", "dokumente_wahlkoepfe_lesen_alt"));
  await d.exec(altFunktion("20261029160620_r34_dokumente_ma_lesen.sql", "dokumente_ketten_lesen", "dokumente_ketten_lesen_alt"));
  await d.exec("grant execute on function public.dokument_setzen_alt(text, text, bigint), public.dokumente_wahlkoepfe_lesen_alt(), public.dokumente_ketten_lesen_alt(text[]) to authenticated");
};
const version = async (d) => Number((await q(d, "select version from public.app_state where key = $1", [DK]))[0].version);

/** n Fiches schreiben, je Schreibung die Zeit ; dazu die Zeit von kv_zeilen_form_trg aus pg_stat. */
async function messen(d, L, rnd, n) {
  const { fiche } = fichen(rnd);
  await q(d, "set track_functions = 'all'");
  await q(d, "select pg_stat_reset()");
  const t = [];
  for (let i = 0; i < n; i++) {
    const neu = i % 4 === 3 ? fiche(5000 + i + Math.floor(rnd() * 1e6)) : { ...L[Math.floor(rnd() * L.length)], zustand: "Entwurf", notiz: "Fassung " + i, geaendertAm: new Date().toISOString() };
    const v = await version(d);
    const t0 = performance.now();
    const r = await alsDispo(d, async () => (await q(d, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify(neu), v]))[0].r);
    t.push(performance.now() - t0);
    expect(r.ok, JSON.stringify(r)).toBe(true);
  }
  const f = await q(d, "select funcname, calls, total_time from pg_stat_user_functions where funcname in ('kv_zeilen_form_trg', 'kv_zeilen_domaene')");
  const fn = Object.fromEntries(f.map((x) => [x.funcname, Number(x.total_time) / n]));
  await q(d, "set track_functions = 'none'");
  return { median: median(t), form: fn.kv_zeilen_form_trg || 0, domaene: fn.kv_zeilen_domaene || 0 };
}

describe("PERF-0311 · Dokumente schreiben", { timeout: 900000 }, () => {
  it("① Manifest : BEFUND, WAS, ROLLBACK ; keine Daten gelöscht ; Rechte eng", () => {
    for (const f of LOS) {
      const sql = migText(f);
      for (const s of ["BEFUND", "WAS", "ROLLBACK", "REJOUABLE"]) expect(sql, f).toContain(s);
      const code = sql.split("\n").filter((z) => !/^\s*--/.test(z)).join("\n");
      // (die übernommenen Körper behalten ihr « delete » : Rückzug im Spiegel, Kopf-Stand einer gelöschten Zeile)
      expect(code, f).not.toMatch(/delete from public\.(app_state|kv_zeilen|papierkorb)\b/i);
      expect(code, f).not.toMatch(/grant [^;]* to [^;]*\banon\b/i);
      expect(code, f).not.toMatch(/app_state_lesbar\s*\(\s*p_key|create or replace function public\.(app_state_lesbar|app_state_schreibbar|authorize)\b/i);
    }
    const g = (migText(LOS[0]) + migText(LOS[1]) + migText(LOS[2])).match(/grant execute on function public\.[a-z_]+/g).map((x) => x.split("public.")[1]);
    expect([...new Set(g)].sort()).toEqual(["dokument_setzen", "dokumente_ketten_aus_zeilen", "dokumente_ketten_lesen", "dokumente_wahlkoepfe_lesen", "kv_zeilen_domaene", "kv_zeilen_lesen"].sort());
  });

  it("② Zeit : eine Fiche auf 2,2 Mo / 295 Fiches, vorher → nachher", async () => {
    const ergebnis = {};
    for (const ohne of [true, false]) {
      const d = await welt({ ohne });
      const rnd = zufall(4711);
      const L = fichen(rnd).liste(295);
      const bytes = JSON.stringify(L).length;
      expect(bytes).toBeGreaterThan(2_000_000);
      await karte(d, { lies: false });
      await blobSetzen(d, L);
      const heute = await messen(d, L, rnd, 12);
      await karte(d, { lies: true });
      await q(d, "select public.kv_zeilen_form_rueckfuellen('dokumente')");
      const lies = await messen(d, L, rnd, 12);
      const p = (await q(d, "select public.kv_zeilen_paritaet('dokumente') p"))[0].p;
      expect(p.abweichend).toBe(0);
      expect(p.fehlen_in_zeilen).toBe(0);
      ergebnis[ohne ? "vorher" : "nachher"] = { bytes, heute, lies };
      if (ohne) await d.close(); else db = d;
    }
    process.stdout.write("[PERF-0311 dok-schreiben] " + JSON.stringify(ergebnis, (k, v) => (typeof v === "number" ? Math.round(v * 10) / 10 : v)) + "\n");
    const { vorher, nachher } = ergebnis;
    // die Form : eine Fiche statt der ganzen Liste
    expect(nachher.lies.form).toBeLessThan(vorher.lies.form / 5);
    expect(nachher.lies.median).toBeLessThan(vorher.lies.median * 0.8);
    expect(nachher.heute.median).toBeLessThan(vorher.heute.median * 1.05);
    expect(nachher.heute.domaene).toBeLessThan(vorher.heute.domaene);
  });

  it("③ dokument_setzen : derselbe Text, dieselbe Antwort, dieselben Fehler wie 20261031022000", async () => {
    await ladeAlt(db);
    const rnd = zufall(99);
    const { fiche } = fichen(rnd);
    const L = JSON.parse((await q(db, "select value from public.app_state where key = $1", [DK]))[0].value);
    const probe = async (fn, text, v) => {
      await db.exec("begin");
      try {
        await db.exec("savepoint p");
        const r = await alsDispo(db, async () => {
          try { return { r: (await q(db, `select public.${fn}($1, $2, $3) r`, [DK, text, v]))[0].r }; }
          catch (e) { await db.exec("rollback to savepoint p"); return { fehler: String(e.message), code: e.code }; }
        });
        const w = (await q(db, "select value, version from public.app_state where key = $1", [DK]))[0];
        return { ...r, value: w.value, version: Number(w.version) };
      } finally { await db.exec("rollback"); }
    };
    const v = await version(db);
    const faelle = [
      [JSON.stringify({ ...L[0], zustand: "x" }), v], [JSON.stringify({ ...L[L.length - 1], zustand: "y" }), v],
      [JSON.stringify({ ...L[17], zustand: "z", neu: "ü€  " }), v], [JSON.stringify(fiche(777777)), v],
      [JSON.stringify({ ...L[3], zustand: "alt" }), v - 1], ["{\"id\": \"\"}", v], ["kaputt", v], [JSON.stringify(fiche(8)), null],
    ];
    for (let i = 0; i < 6; i++) faelle.push([JSON.stringify({ ...L[Math.floor(rnd() * L.length)], r: rnd() }), v]);
    for (const [text, ver] of faelle) {
      const a = await probe("dokument_setzen_alt", text, ver);
      const n = await probe("dokument_setzen", text, ver);
      expect(n).toEqual(a);
    }
    // keine Liste / unlesbar / leer : dieselbe Antwort
    for (const wert of ['{"a": 1}', "  [ ]", "[1, \"x\", {\"id\": \"dok-1\"}]", "[{\"id\":\"dok-1\"} , {\"id\":\"dok-1\",\"b\":2}]", "nicht json"]) {
      await db.exec("begin");
      try {
        await q(db, "set local session_replication_role = replica");
        await q(db, "update public.app_state set value = $1 where key = $2", [wert, DK]);
        await q(db, "set local session_replication_role = origin");
        await q(db, "savepoint s");
        const fall = async (fn) => {
          try { return (await q(db, `select public.${fn}($1, $2, $3) r`, [DK, JSON.stringify({ id: "dok-1", x: 1 }), v]))[0].r; }
          catch (e) { return { fehler: String(e.message), code: e.code }; }
          finally { await q(db, "rollback to savepoint s"); }
        };
        const a = await fall("dokument_setzen_alt");
        const n = await fall("dokument_setzen");
        expect(n, wert).toEqual(a);
      } finally { await db.exec("rollback"); }
    }
  });

  it("④ N zufällige Schreibungen : Form inkrementell ≡ neu, Lese-Tür = Wert, Parität 0, kein Verlust", async () => {
    const rnd = zufall(20261103);
    const { fiche } = fichen(rnd);
    let modell = fichen(zufall(7)).liste(120);
    await karte(db, { lies: true });
    await blobSetzen(db, modell, { lies: true });
    await q(db, "set track_functions = 'all'");
    await q(db, "select pg_stat_reset()");
    let naechste = 9000;
    const wege = {};
    let ausZeilen = 0;
    for (let schritt = 0; schritt < 36; schritt++) {
      const v = await version(db);
      const r = rnd();
      let weg;
      if (r < 0.4) {                                   // dokument_setzen : ersetzen
        weg = "setzen_ersetzen";
        const i = Math.floor(rnd() * modell.length);
        const neu = { ...modell[i], zustand: "Entwurf", notiz: "Schritt " + schritt + "x".repeat(Math.floor(rnd() * 40)) };
        const res = await alsDispo(db, async () => (await q(db, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify(neu), v]))[0].r);
        expect(res.ok, JSON.stringify(res)).toBe(true);
        modell = modell.map((x, k) => (k === i ? neu : x));
      } else if (r < 0.55) {                           // dokument_setzen : anhängen
        weg = "setzen_anhaengen";
        const neu = fiche(naechste++);
        const res = await alsDispo(db, async () => (await q(db, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify(neu), v]))[0].r);
        expect(res.ok, JSON.stringify(res)).toBe(true);
        modell = [...modell, neu];
      } else if (r < 0.75) {                           // die Tür : eine oder zwei Fiches
        weg = "tuer";
        const k = 1 + Math.floor(rnd() * 2);
        const idx = [...new Set(Array.from({ length: k }, () => Math.floor(rnd() * modell.length)))];
        const aend = idx.map((i) => ({ teil: "", id: modell[i].id, alt: modell[i], neu: JSON.stringify({ ...modell[i], notiz: "Tür " + schritt }) }));
        if (rnd() < 0.3) { const neu = fiche(naechste++); aend.push({ teil: "", id: neu.id, alt: null, neu: JSON.stringify(neu) }); }
        const res = await alsDispo(db, async () => (await q(db, "select public.dokumente_zeilen_setzen($1, $2::jsonb) r", [DK, JSON.stringify(aend)]))[0].r);
        expect(res.ok, JSON.stringify(res)).toBe(true);
        for (const a of aend) {
          const j = modell.findIndex((x) => x.id === a.id);
          if (j >= 0) modell[j] = JSON.parse(a.neu); else modell.push(JSON.parse(a.neu));
        }
      } else if (r < 0.85) {                           // der Dienst stellt um (eine Fiche nach vorn)
        weg = "dienst_umstellen";
        const i = 1 + Math.floor(rnd() * (modell.length - 1));
        modell = [modell[i], ...modell.slice(0, i), ...modell.slice(i + 1)];
        await q(db, "update public.app_state set value = $1, version = version + 1, updated_at = now() where key = $2", [JSON.stringify(modell), DK]);
      } else if (r < 0.93) {                           // die Lösch-Geste
        weg = "entfernen";
        const i = Math.floor(rnd() * modell.length);
        const res = await alsDispo(db, async () => (await q(db, "select public.dokumente_entfernen($1, $2, $3) r", [DK, [modell[i].id], v]))[0].r);
        expect(res.ok, JSON.stringify(res)).toBe(true);
        modell = modell.filter((_, k) => k !== i);
      } else {                                         // nur die Version
        weg = "nur_version";
        await q(db, "update public.app_state set version = version + 1, updated_at = now() where key = $1", [DK]);
      }
      wege[weg] = (wege[weg] || 0) + 1;

      // kein Verlust : der Wert = das Modell
      const zeile = (await q(db, "select value, version, updated_at from public.app_state where key = $1", [DK]))[0];
      expect(JSON.parse(zeile.value), weg).toEqual(modell);
      // die Form = die neu gebaute, zur Version des KV
      const f = (await q(db, `select f.kv_version, f.form, public.kv_zeilen_form_bauen(a.key, a.value, d) neu
        from public.kv_zeilen_form f, public.app_state a, public.kv_zeilen_domaenen d
       where f.schluessel = $1 and a.key = f.schluessel and d.domaene = 'dokumente'`, [DK]))[0];
      expect(f, weg).toBeTruthy();
      expect(Number(f.kv_version), weg).toBe(Number(zeile.version));
      expect(f.form, weg).toEqual(f.neu);
      // die Lese-Tür liest aus den Zeilen genau den Wert
      const l = await alsDispo(db, async () => (await q(db, "select quelle, grund, value, version from public.kv_zeilen_lesen(array[$1])", [DK]))[0]);
      expect(l.quelle + "/" + l.grund, weg).toBe("zeilen/null");
      expect(JSON.parse(l.value), weg).toEqual(modell);
      if (schritt % 4 === 0 || schritt === 35) {
        const p = (await q(db, "select public.kv_zeilen_paritaet('dokumente') p"))[0].p;
        expect([p.abweichend, p.fehlen_in_zeilen], weg).toEqual([0, 0]);
        const lp = (await q(db, "select public.kv_zeilen_lese_paritaet('dokumente') p"))[0].p;
        expect([lp.abweichend, lp.form_fehlt, lp.unlesbar, lp.gleich], weg).toEqual([0, 0, 0, 1]);
        const sp = (await q(db, "select public.kvs_dokumente_paritaet() p"))[0].p;
        expect([sp.fehlt, sp.ueberzaehlig, sp.abweichend], weg).toEqual([0, 0, 0]);
        const k = (await alsDispo(db, async () => (await q(db, "select public.dokumente_koepfe_stand_lesen() a, public.dokumente_koepfe_stand_rechnen() b"))[0]));
        expect(k.a, weg).toEqual(k.b);
      }
      // Wahlköpfe und Ketten = die Körper von 20261029160620
      const wurzeln = [...new Set(Array.from({ length: 4 }, () => modell[Math.floor(rnd() * modell.length)].wurzel)), "keine"];
      const w = await alsDispo(db, async () => (await q(db, `select public.dokumente_wahlkoepfe_lesen() a, public.dokumente_wahlkoepfe_lesen_alt() b,
          public.dokumente_ketten_lesen($1) c, public.dokumente_ketten_lesen_alt($1) d,
          public.dokumente_ketten_aus_zeilen($1, $2, $3, octet_length($4)) z`, [wurzeln, zeile.version, zeile.updated_at, zeile.value]))[0]);
      expect(w.a, weg).toEqual(w.b);
      expect(w.c, weg).toEqual(w.d);
      if (w.z !== null) { ausZeilen++; expect(w.z, weg).toEqual(w.d.liste); }
      if (weg === "nur_version") expect(w.z, "nur Version : der Stand folgt nicht → Blob").toBeNull();
    }
    const st = Object.fromEntries((await q(db, "select funcname, calls from pg_stat_user_functions where funcname in ('kv_zeilen_form_eine_fiche', 'kv_zeilen_form_bauen')")).map((x) => [x.funcname, Number(x.calls)]));
    process.stdout.write("[PERF-0311 dok-schreiben] Wege " + JSON.stringify(wege) + " Ketten aus Zeilen " + ausZeilen + "/36 pg_stat " + JSON.stringify(st) + "\n");
    expect(wege.setzen_ersetzen).toBeGreaterThan(5);
    expect(st.kv_zeilen_form_eine_fiche).toBeGreaterThan(5);
    expect(ausZeilen).toBeGreaterThan(10);
    await q(db, "set track_functions = 'none'");
  });
});
