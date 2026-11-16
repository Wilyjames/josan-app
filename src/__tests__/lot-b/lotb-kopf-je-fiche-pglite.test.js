// ============================================================
//  LOT B 03.11.2026 ① — DER KOPF-STAND JE FICHE (20261103171000).
//   ① Manifest : BEFUND / WAS / NICHT GEÄNDERT / ROLLBACK / REJOUABLE ;
//     kein delete auf app_state/kv_zeilen/papierkorb ; kein Recht an anon.
//   ② N zufällige Schreibungen (dokument_setzen, die Tür, Dienst, Lösch-Geste,
//     nur Version) : nach JEDER = die Leser antworten wie die alten Körper
//     (Köpfe = neu gerechnet aus dem Blob, Wahlköpfe, Ketten, Ketten der ids,
//     Kopf einer Fiche) ; der Stand ist je Fiche ; Parität Zeilen/Spiegel 0.
//   ③ Zeit und WAL auf 2,2 Mo / 295 Fiches : die Leser alt → neu ; eine
//     Schreibung vorher (ohne 171000) → nachher ; tote Tupel des Stands.
//  ERFUNDENE DATEN.
// ============================================================
import process from "node:process";
import { describe, it, expect, afterAll } from "vitest";
import { karte, q, zufall, fichen, blobSetzen, median, migText, DK, DISPO } from "../perf-0311/_dok-schreiben.js";
import { weltB, als, alteLeser, wal, walDiff, ohneUhr, LOS_B } from "./_lotb.js";

let db;
afterAll(async () => { if (db) await db.close(); });
const version = async (d) => Number((await q(d, "select version from public.app_state where key = $1", [DK]))[0].version);

async function leserVergleichen(d, modell, rnd, weg) {
  const ids = [...new Set(Array.from({ length: 3 }, () => modell[Math.floor(rnd() * modell.length)].id)), "keine"];
  const wurzeln = [...new Set(Array.from({ length: 3 }, () => modell[Math.floor(rnd() * modell.length)].wurzel)), "keine"];
  const r = await als(d, DISPO, async () => (await q(d, `select public.dokumente_koepfe_stand_lesen() a, public.dokumente_koepfe_stand_rechnen() b,
      public.dokumente_wahlkoepfe_lesen() c, public.dokumente_wahlkoepfe_lesen_alt() dd,
      public.dokumente_ketten_lesen($1) e, public.dokumente_ketten_lesen_alt($1) f,
      public.dokumente_ketten_der_ids($2) g, public.dokumente_ketten_der_ids_alt($2) h,
      public.dokumente_kopf_stand_fiche($3) k`, [wurzeln, ids, ids[0]]))[0]);
  expect(r.a, weg).toEqual(r.b);
  expect(r.c, weg).toEqual(r.dd);
  expect(r.e, weg).toEqual(r.f);
  expect(r.g, weg).toEqual(r.h);
  const pos = r.b.liste.findIndex((x) => x && x.id === ids[0]);
  expect(r.k.frisch, weg).toBe(true);
  expect([r.k.pos, r.k.kopf, r.k.n, r.k.laenge], weg).toEqual([pos, r.b.liste[pos], r.b.n, r.b.liste.length]);
  const s = (await q(d, "select je_fiche, liste is null leer from public.dokumente_kopf_stand where key = $1", [DK]))[0];
  expect([s.je_fiche, s.leer], weg).toEqual([true, true]);
}

describe("LOT B ① · Kopf-Stand je Fiche", { timeout: 900000 }, () => {
  it("① Manifest", () => {
    const sql = migText(LOS_B[0]);
    for (const s of ["BEFUND", "WAS", "NICHT GEÄNDERT", "ROLLBACK", "REJOUABLE"]) expect(sql).toContain(s);
    const code = sql.split("\n").filter((z) => !/^\s*--/.test(z)).join("\n");
    expect(code).not.toMatch(/delete from public\.(app_state|kv_zeilen|papierkorb|ausgangsdokumente)\b/i);
    expect(code).not.toMatch(/grant [^;]* to [^;]*\banon\b/i);
    expect(code).not.toMatch(/grant [^;]* on (table )?public\.dokumente_kopf_zeile/i);
  });

  it("② N zufällige Schreibungen : die Leser = die alten Körper, nach jeder", async () => {
    db = await weltB();
    await alteLeser(db);
    await karte(db, {});
    const rnd = zufall(310311);
    const { fiche } = fichen(rnd);
    let modell = fichen(zufall(8)).liste(80);
    await blobSetzen(db, modell);
    let naechste = 7000;
    const wege = {};
    for (let schritt = 0; schritt < 30; schritt++) {
      const v = await version(db);
      const r = rnd();
      let weg;
      if (r < 0.35) {
        weg = "setzen_ersetzen";
        const i = Math.floor(rnd() * modell.length);
        const neu = { ...modell[i], zustand: "Entwurf", notiz: "S" + schritt, zuErgaenzen: rnd() < 0.5 ? [] : modell[i].zuErgaenzen };
        const res = await als(db, DISPO, async () => (await q(db, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify(neu), v]))[0].r);
        expect(res.ok, JSON.stringify(res)).toBe(true);
        modell = modell.map((x, k) => (k === i ? neu : x));
      } else if (r < 0.5) {
        weg = "setzen_anhaengen";
        const neu = rnd() < 0.5 ? fiche(naechste++) : { ...fiche(naechste++), wurzel: modell[0].wurzel };
        const res = await als(db, DISPO, async () => (await q(db, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify(neu), v]))[0].r);
        expect(res.ok, JSON.stringify(res)).toBe(true);
        modell = [...modell, neu];
      } else if (r < 0.7) {
        weg = "tuer";
        const idx = [...new Set(Array.from({ length: 1 + Math.floor(rnd() * 2) }, () => Math.floor(rnd() * modell.length)))];
        const aend = idx.map((i) => ({ teil: "", id: modell[i].id, alt: modell[i], neu: JSON.stringify({ ...modell[i], notiz: "T" + schritt }) }));
        const res = await als(db, DISPO, async () => (await q(db, "select public.dokumente_zeilen_setzen($1, $2::jsonb) r", [DK, JSON.stringify(aend)]))[0].r);
        expect(res.ok, JSON.stringify(res)).toBe(true);
        for (const a of aend) modell[modell.findIndex((x) => x.id === a.id)] = JSON.parse(a.neu);
      } else if (r < 0.8) {
        weg = "dienst_umstellen";
        const i = 1 + Math.floor(rnd() * (modell.length - 1));
        modell = [modell[i], ...modell.slice(0, i), ...modell.slice(i + 1)];
        await q(db, "update public.app_state set value = $1, version = version + 1, updated_at = now() where key = $2", [JSON.stringify(modell), DK]);
      } else if (r < 0.9) {
        weg = "entfernen";
        const i = Math.floor(rnd() * modell.length);
        const res = await als(db, DISPO, async () => (await q(db, "select public.dokumente_entfernen($1, $2, $3) r", [DK, [modell[i].id], v]))[0].r);
        expect(res.ok, JSON.stringify(res)).toBe(true);
        modell = modell.filter((_, k) => k !== i);
      } else {
        weg = "nur_version";
        await q(db, "update public.app_state set version = version + 1, updated_at = now() where key = $1", [DK]);
      }
      wege[weg] = (wege[weg] || 0) + 1;
      expect(JSON.parse((await q(db, "select value from public.app_state where key = $1", [DK]))[0].value), weg).toEqual(modell);
      await leserVergleichen(db, modell, rnd, weg + "#" + schritt);
    }
    const p = (await q(db, "select public.kv_zeilen_paritaet('dokumente') p"))[0].p;
    expect([p.abweichend, p.fehlen_in_zeilen]).toEqual([0, 0]);
    const sp = (await q(db, "select public.kvs_dokumente_paritaet() p"))[0].p;
    expect([sp.fehlt, sp.ueberzaehlig, sp.abweichend]).toEqual([0, 0, 0]);
    process.stdout.write("[LOT-B kopf] Wege " + JSON.stringify(wege) + "\n");
    expect(wege.setzen_ersetzen).toBeGreaterThan(5);
  });

  it("③ Zeit und WAL : Leser alt → neu, eine Schreibung vorher → nachher (2,2 Mo / 295 Fiches)", async () => {
    const erg = {};
    for (const ohne of [true, false]) {
      const d = ohne ? await weltB({ ohne: LOS_B }) : db;
      if (ohne) await alteLeser(d);
      await karte(d, {});
      const rnd = zufall(4711);
      const L = fichen(rnd).liste(295);
      await blobSetzen(d, L);
      const schreib = [], walS = [];
      for (let i = 0; i < 8; i++) {
        const v = await version(d);
        const a = await wal(d);
        const t0 = performance.now();
        const r = await als(d, DISPO, async () => (await q(d, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify({ ...L[(i * 37) % L.length], notiz: "W" + i }), v]))[0].r);
        schreib.push(performance.now() - t0);
        walS.push(await walDiff(d, a));
        expect(r.ok).toBe(true);
      }
      const ids = L.slice(0, 3).map((x) => x.id), wz = L.slice(0, 3).map((x) => x.wurzel);
      const leser = {};
      for (const [n, sql, p] of [
        ["koepfe_stand", "select public.dokumente_koepfe_stand_lesen() r", []],
        ["wahlkoepfe", "select public.dokumente_wahlkoepfe_lesen() r", []],
        ["ketten_lesen", "select public.dokumente_ketten_lesen($1) r", [wz]],
        ["ketten_der_ids", "select public.dokumente_ketten_der_ids($1) r", [ids]],
        ["kopf_fiche", "select public.dokumente_kopf_stand_fiche($1) r", [ids[1]]],
      ]) {
        const t = [];
        for (let i = 0; i < 5; i++) {
          const t0 = performance.now();
          await als(d, DISPO, async () => q(d, sql, p));
          t.push(performance.now() - t0);
        }
        leser[n] = median(t);
      }
      const tot = (await q(d, "select pg_column_size(liste) b from public.dokumente_kopf_stand where key = $1", [DK]))[0];
      erg[ohne ? "vorher" : "nachher"] = { schreiben_ms: median(schreib), wal_bytes: median(walS), leser, stand_liste_bytes: tot.b };
      if (ohne) await d.close();
    }
    process.stdout.write("[LOT-B kopf] " + JSON.stringify(erg, (k, v) => (typeof v === "number" ? Math.round(v * 10) / 10 : v)) + "\n");
    const { vorher, nachher } = erg;
    expect(nachher.wal_bytes).toBeLessThan(vorher.wal_bytes - 50000);
    for (const n of ["wahlkoepfe", "ketten_lesen", "ketten_der_ids"]) expect(nachher.leser[n], n).toBeLessThan(50);
    // ehrlich : die ganze Kopf-Liste wird aus 295 Zeilen aggregiert statt EINE Liste zurückgegeben —
    // in PGlite ≈ 2× langsamer (die Last in Prod ist das Senden von 765 Ko, unverändert).
    expect(nachher.leser.koepfe_stand).toBeLessThan(vorher.leser.koepfe_stand * 3 + 10);
    // die Antworten bleiben gleich : schon ② ; hier nur die Form
    const k = await als(db, DISPO, async () => (await q(db, "select public.dokumente_koepfe_stand_lesen() a, public.dokumente_koepfe_stand_rechnen() b"))[0]);
    expect(ohneUhr(k.a)).toEqual(ohneUhr(k.b));
  });
});
