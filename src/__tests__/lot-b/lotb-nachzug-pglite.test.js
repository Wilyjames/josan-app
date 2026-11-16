// ============================================================
//  LOT B 03.11.2026 ② — DER TEXT VON state:dokumente ALS NACHZUG
//  (20261103171100 ; Schalter 171200/171300).
//   ① Manifest ; die Probe trägt die Wachen von app_state (Parität 0).
//   ② Zeit und WAL je Schreibung einer Fiche, 2,2 Mo / 295 Fiches :
//     Schalter AUS (= heute) → EIN (dokument_setzen, Tür 1 und 2 Fiches) ; der
//     Nachzug einmal.
//   ③ 60 zufällige Gesten von 3 Konten (Tür, dokument_setzen mit veralteter
//     Version = CAS je Fiche, Lösch-Geste, ALTER CLIENT schreibt den ganzen Text,
//     Dienst stellt um, Nachzug) : nach JEDER Geste liest die Lese-Tür das Modell ;
//     im « als ob nachgezogen » (Savepoint) : Text = Modell (ein alter Client sieht
//     dieselben Fiches), Parität Zeilen/Lesen/Spiegel/Kopf = 0, Köpfe = neu
//     gerechnet ; verschiedene Fiches : 0 Kollision ; dieselbe Fiche : Kollision,
//     nichts überschrieben.
//   ④ AUS : der Weg von heute (der Text wird geschrieben, nichts veraltet).
//  ERFUNDENE DATEN.
// ============================================================
import process from "node:process";
import { describe, it, expect, afterAll } from "vitest";
import { karte, q, zufall, fichen, blobSetzen, median, migText, DK, DISPO } from "../perf-0311/_dok-schreiben.js";
import { weltB, als, wal, walDiff, LOS_B, DISPO2, DISPO3 } from "./_lotb.js";

let db;
afterAll(async () => { if (db) await db.close(); });
const stabil = (v) => (Array.isArray(v) ? v.map(stabil) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stabil(v[k])])) : v);
const kan = (x) => JSON.stringify(stabil(x));
const NACHZUG = { "lies_zeile.dokumente": "ein", "dokumente:blob": "nachzug" };
const version = async (d) => Number((await q(d, "select version from public.app_state where key = $1", [DK]))[0].version);
const lesen = async (d, wer = DISPO) => als(d, wer, async () => (await q(d, "select quelle, grund, value, version from public.kv_zeilen_lesen(array[$1])", [DK]))[0]);
const setzen = (d, wer, dok, v) => als(d, wer, async () => (await q(d, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify(dok), v]))[0].r);
const tuer = (d, wer, aend) => als(d, wer, async () => (await q(d, "select public.dokumente_zeilen_setzen($1, $2::jsonb) r", [DK, JSON.stringify(aend)]))[0].r);

/** Die volle Prüfung « als ob nachgezogen » (Savepoint, zurückgerollt). */
async function alsObNachgezogen(d, modell, weg) {
  await d.exec("begin");
  try {
    const r = (await q(d, "select public.dokumente_blob_nachziehen() r"))[0].r;
    expect(r.ok, weg + " " + JSON.stringify(r)).toBe(true);
    const z = (await q(d, "select value from public.app_state where key = $1", [DK]))[0];
    expect(JSON.parse(z.value), weg + " : der alte Client liest dieselben Fiches").toEqual(modell);
    const p = (await q(d, "select public.kv_zeilen_paritaet('dokumente') p"))[0].p;
    expect([p.abweichend, p.fehlen_in_zeilen], weg).toEqual([0, 0]);
    const lp = (await q(d, "select public.kv_zeilen_lese_paritaet('dokumente') p"))[0].p;
    expect([lp.abweichend, lp.form_fehlt, lp.unlesbar, lp.gleich], weg).toEqual([0, 0, 0, 1]);
    const sp = (await q(d, "select public.kvs_dokumente_paritaet() p"))[0].p;
    expect([sp.fehlt, sp.ueberzaehlig, sp.abweichend], weg).toEqual([0, 0, 0]);
    const k = await als(d, DISPO, async () => (await q(d, "select public.dokumente_koepfe_stand_lesen() a, public.dokumente_koepfe_stand_rechnen() b"))[0]);
    expect(k.a, weg).toEqual(k.b);
    const bp = (await q(d, "select public.dokumente_blob_paritaet() p"))[0].p;
    expect([bp.veraltet, bp.text_gleich_zeilen, bp.kopf_version, bp.zeilen_version, bp.form_version], weg).toEqual([false, true, true, true, true]);
  } finally { await d.exec("rollback"); }
}

describe("LOT B ② · Text als Nachzug", { timeout: 1200000 }, () => {
  it("① Manifest", () => {
    for (const f of LOS_B.slice(1)) {
      const sql = migText(f);
      for (const s of ["BEFUND", "WAS", "NICHT GEÄNDERT", "ROLLBACK", "REJOUABLE"]) expect(sql, f).toContain(s);
      const code = sql.split("\n").filter((z) => !/^\s*--/.test(z)).join("\n");
      expect(code, f).not.toMatch(/delete from public\.(app_state|kv_zeilen|papierkorb|ausgangsdokumente)\b/i);
      expect(code, f).not.toMatch(/grant [^;]* to [^;]*\banon\b/i);
    }
  });

  it("② Zeit und WAL je Fiche : AUS (heute) → EIN (Nachzug)", async () => {
    db = await weltB();
    const p = (await q(db, "select public.dokumente_probe_paritaet() p"))[0].p;
    expect([p.fehlt, p.zuviel]).toEqual([[], []]);
    expect(p.probe).toBeGreaterThan(10);
    const rnd = zufall(4711);
    const L = fichen(rnd).liste(295);
    const erg = {};
    for (const an of [false, true]) {
      await karte(db, { lies: true, extra: an ? NACHZUG : {} });
      await blobSetzen(db, L, { lies: true });
      if (an) expect((await q(db, "select public.dokumente_direkt_bereit($1) b", [DK]))[0].b).toBe(true);
      const m = {};
      for (const [art, n] of [["setzen", 8], ["tuer1", 6], ["tuer2", 4]]) {
        const t = [], w = [];
        for (let i = 0; i < n; i++) {
          const M = JSON.parse((await lesen(db)).value);
          const v = await version(db);
          const a = await wal(db);
          const t0 = performance.now();
          let r;
          if (art === "setzen") r = await setzen(db, DISPO, { ...M[(i * 37 + 3) % M.length], notiz: art + i }, v);
          else {
            const idx = art === "tuer1" ? [(i * 41 + 5) % M.length] : [(i * 13 + 1) % M.length, (i * 29 + 7) % M.length];
            r = await tuer(db, DISPO, idx.map((j) => ({ teil: "", id: M[j].id, alt: M[j], neu: JSON.stringify({ ...M[j], notiz: art + i }) })));
          }
          t.push(performance.now() - t0);
          w.push(await walDiff(db, a));
          expect(r.ok, JSON.stringify(r)).toBe(true);
          if (an) expect(r.weg === "zeile" || art !== "setzen", JSON.stringify(r)).toBe(true);
        }
        m[art] = { ms: median(t), wal: median(w) };
      }
      const veraltet = (await q(db, "select coalesce((select veraltet from public.dokumente_blob_stand where key = $1), false) v", [DK]))[0].v;
      expect(veraltet).toBe(an);
      if (an) {
        const a = await wal(db);
        const t0 = performance.now();
        const r = (await q(db, "select public.dokumente_blob_nachziehen() r"))[0].r;
        m.nachzug = { ms: performance.now() - t0, wal: await walDiff(db, a), ...r };
        expect(r.nachgezogen).toBe(true);
        await alsObNachgezogen(db, JSON.parse((await lesen(db)).value), "nach Messung");
      }
      erg[an ? "nachzug" : "heute"] = m;
    }
    process.stdout.write("[LOT-B nachzug] " + JSON.stringify(erg, (k, v) => (typeof v === "number" ? Math.round(v * 10) / 10 : v)) + "\n");
    expect(erg.nachzug.setzen.wal).toBeLessThan(100000);
    expect(erg.nachzug.tuer1.wal).toBeLessThan(100000);
    expect(erg.nachzug.setzen.wal).toBeLessThan(erg.heute.setzen.wal / 10);
    expect(erg.nachzug.setzen.ms).toBeLessThan(erg.heute.setzen.ms);
  });

  it("③ 60 Gesten, 3 Konten : Modell = Lese-Tür nach jeder ; als ob nachgezogen = alles gleich ; Kollisionen sauber", async () => {
    await karte(db, { lies: true, extra: NACHZUG });
    const rnd = zufall(20261103);
    const { fiche } = fichen(rnd);
    let modell = fichen(zufall(9)).liste(60);
    await blobSetzen(db, modell, { lies: true });
    const konten = [DISPO, DISPO2, DISPO3];
    // jedes Konto hat seine gelesene Basis (Version + Liste), die veraltet
    const basis = new Map(konten.map((k) => [k, { v: null, liste: null }]));
    const neuLesen = async (k) => { const l = await lesen(db, k); basis.set(k, { v: Number(l.version), liste: JSON.parse(l.value) }); };
    for (const k of konten) await neuLesen(k);
    let naechste = 50000;
    const st = { verschieden_ok: 0, verschieden_kollision: 0, gleich_kollision: 0, gleich_ok: 0, alt_client: 0, alt_client_kollision: 0, nachzug: 0, entfernen: 0, wege: {} };
    let zuletzt = null;   // { id } die zuletzt geschriebene Fiche
    for (let s = 0; s < 60; s++) {
      const wer = konten[Math.floor(rnd() * 3)];
      const b = basis.get(wer);
      const r = rnd();
      let weg;
      if (r < 0.45) {
        // dokument_setzen auf der (vielleicht veralteten) Basis des Kontos
        weg = "setzen";
        const gleich = zuletzt && rnd() < 0.25 && b.liste.some((x) => x.id === zuletzt);
        const alt = gleich ? b.liste.find((x) => x.id === zuletzt) : b.liste[Math.floor(rnd() * b.liste.length)];
        const neu = rnd() < 0.15 ? fiche(naechste++) : { ...alt, notiz: "s" + s + wer.slice(-2) };
        const aktuell = modell.find((x) => x.id === neu.id);
        const veraltet = aktuell && kan(aktuell) !== kan(alt);
        // ext28 (CAS je Fiche) : auch die KETTE der Fiche muss seit der Basis unverändert sein ;
        // eine Geburt auf veralteter Basis kennt keine Fiche → Kollision (heute genauso)
        const wz = (x) => x.wurzel || x.id;
        const kette = modell.some((x) => wz(x) === wz(neu) && kan(x) !== kan(b.liste.find((y) => y.id === x.id)));
        const aktuellV = await version(db);
        const geburtVeraltet = !aktuell && b.v !== aktuellV;
        const res = await setzen(db, wer, neu, b.v);
        if (veraltet) {
          expect(res.ok, "dieselbe Fiche, veraltet : Kollision " + JSON.stringify(res)).toBe(false);
          st.gleich_kollision++;
        } else if ((kette && b.v !== aktuellV) || geburtVeraltet) {
          if (res.ok) { modell = aktuell ? modell.map((x) => (x.id === neu.id ? neu : x)) : [...modell, neu]; zuletzt = neu.id; }
          st.kette_oder_geburt = (st.kette_oder_geburt || 0) + 1;
        } else {
          if (!res.ok) st.verschieden_kollision++; else st.verschieden_ok++;
          if (res.ok) { modell = aktuell ? modell.map((x) => (x.id === neu.id ? neu : x)) : [...modell, neu]; zuletzt = neu.id; }
        }
      } else if (r < 0.65) {
        weg = "tuer";
        const ids = [...new Set(Array.from({ length: 1 + Math.floor(rnd() * 2) }, () => b.liste[Math.floor(rnd() * b.liste.length)].id))];
        const aend = ids.map((id) => { const alt = b.liste.find((x) => x.id === id); return { teil: "", id, alt, neu: JSON.stringify({ ...alt, notiz: "t" + s }) }; });
        const veraltet = aend.some((a) => kan(modell.find((x) => x.id === a.id)) !== kan(a.alt));
        const res = await tuer(db, wer, aend);
        if (veraltet) { expect(res.ok, "Tür, veraltete Fiche : Konflikt").toBe(false); st.gleich_kollision++; }
        else {
          expect(res.ok, JSON.stringify(res)).toBe(true); st.verschieden_ok++;
          for (const a of aend) modell = modell.map((x) => (x.id === a.id ? JSON.parse(a.neu) : x));
          zuletzt = ids[0];
        }
      } else if (r < 0.75) {
        // ALTER CLIENT : liest den Text der KV-Zeile, ändert eine Fiche, schreibt den GANZEN Text (CAS Version)
        weg = "alter_client";
        const z = (await als(db, wer, async () => q(db, "select value, version from public.app_state where key = $1", [DK])))[0];
        const L = JSON.parse(z.value);
        const i = Math.floor(rnd() * L.length);
        const neu = { ...L[i], notiz: "alt" + s };
        const L2 = L.map((x, k) => (k === i ? neu : x));
        const n = await als(db, wer, async () => q(db, "update public.app_state set value = $1, version = version + 1, updated_at = now() where key = $2 and version = $3 returning version",
          [JSON.stringify(L2), DK, z.version]));
        const aktuell = modell.find((x) => x.id === neu.id);
        if (kan(aktuell) !== kan(L[i])) {
          expect(n.length, "alter Client auf veralteter Fiche : nichts geschrieben").toBe(0);
          st.alt_client_kollision++;
        } else {
          expect(n.length, "alter Client, frische Fiche : geschrieben").toBe(1);
          modell = modell.map((x) => (x.id === neu.id ? neu : x));
          st.alt_client++;
        }
      } else if (r < 0.82) {
        weg = "entfernen";
        const i = Math.floor(rnd() * modell.length);
        const res = await als(db, wer, async () => (await q(db, "select public.dokumente_entfernen($1, $2, $3) r", [DK, [modell[i].id], b.v]))[0].r);
        if (res.ok) { modell = modell.filter((_, k) => k !== i); st.entfernen++; }
        else expect(res.grund).toBe("kollision");
      } else if (r < 0.9) {
        weg = "nachzug";
        const res = (await q(db, "select public.dokumente_blob_nachziehen() r"))[0].r;
        expect(res.ok).toBe(true);
        st.nachzug++;
      } else {
        weg = "neu_lesen";
      }
      st.wege[weg] = (st.wege[weg] || 0) + 1;
      if (rnd() < 0.5) await neuLesen(wer);
      // nach JEDER Geste : die Lese-Tür liest das Modell
      const l = await lesen(db);
      expect(l.quelle + "/" + l.grund, weg + "#" + s).toBe("zeilen/null");
      expect(JSON.parse(l.value), weg + "#" + s).toEqual(modell);
      if (s % 6 === 5 || s === 59) await alsObNachgezogen(db, modell, weg + "#" + s);
    }
    process.stdout.write("[LOT-B nachzug] Gesten " + JSON.stringify(st) + "\n");
    expect(st.verschieden_kollision, "verschiedene Fiches : keine Kollision").toBe(0);
    expect(st.verschieden_ok).toBeGreaterThan(15);
    expect(st.gleich_kollision + st.alt_client_kollision).toBeGreaterThan(0);
  });

  it("⑤ alter Client auf veraltetem Text : dieselbe Fiche → 0 Zeilen, nichts überschrieben ; eine andere → eingefügt, der Text wieder frisch", async () => {
    await karte(db, { lies: true, extra: NACHZUG });
    await q(db, "select public.dokumente_blob_nachziehen()");
    let L = JSON.parse((await lesen(db)).value);
    const X = L[2], Y = L[5];
    const r = await tuer(db, DISPO2, [{ teil: "", id: X.id, alt: X, neu: JSON.stringify({ ...X, notiz: "von der Tür" }) }]);
    expect(r.ok && r.weg !== "blob").toBe(true);
    expect((await q(db, "select veraltet from public.dokumente_blob_stand where key = $1", [DK]))[0].veraltet).toBe(true);
    const altLesen = async () => (await als(db, DISPO3, async () => q(db, "select value, version from public.app_state where key = $1", [DK])))[0];
    const schreibenAlt = (wert, v) => als(db, DISPO3, async () => q(db, "update public.app_state set value = $1, version = version + 1, updated_at = now() where key = $2 and version = $3 returning version", [JSON.stringify(wert), DK, v]));
    let z = await altLesen();
    let T = JSON.parse(z.value);
    expect(T[2].notiz, "der Text liegt hinter den Zeilen").not.toBe("von der Tür");
    const n1 = await schreibenAlt(T.map((x) => (x.id === X.id ? { ...x, notiz: "alter Client" } : x)), z.version);
    expect(n1.length).toBe(0);
    expect(JSON.parse((await lesen(db)).value).find((x) => x.id === X.id).notiz).toBe("von der Tür");
    z = await altLesen();
    T = JSON.parse(z.value);
    const n2 = await schreibenAlt(T.map((x) => (x.id === Y.id ? { ...x, notiz: "alter Client" } : x)), z.version);
    expect(n2.length).toBe(1);
    L = JSON.parse((await lesen(db)).value);
    expect([L.find((x) => x.id === X.id).notiz, L.find((x) => x.id === Y.id).notiz]).toEqual(["von der Tür", "alter Client"]);
    const frisch = JSON.parse((await q(db, "select value from public.app_state where key = $1", [DK]))[0].value);
    expect(frisch).toEqual(L);
    expect((await q(db, "select veraltet from public.dokumente_blob_stand where key = $1", [DK]))[0].veraltet).toBe(false);
    // der Dienst auf veraltetem Text : ein Fehler, nie still
    await tuer(db, DISPO2, [{ teil: "", id: X.id, alt: L.find((x) => x.id === X.id), neu: JSON.stringify({ ...X, notiz: "Tür 2" }) }]);
    const alt = JSON.parse((await q(db, "select value from public.app_state where key = $1", [DK]))[0].value);
    await expect(q(db, "update public.app_state set value = $1 where key = $2", [JSON.stringify(alt.map((x) => (x.id === X.id ? { ...x, notiz: "Dienst" } : x))), DK])).rejects.toThrow(/Kollision/);
    expect(JSON.parse((await lesen(db)).value).find((x) => x.id === X.id).notiz).toBe("Tür 2");
  });

  it("④ AUS : der Weg von heute — der Text wird geschrieben, nichts veraltet", async () => {
    await q(db, "select public.dokumente_blob_nachziehen()");
    await karte(db, { lies: true });
    const L = JSON.parse((await lesen(db)).value);
    const v = await version(db);
    const r = await setzen(db, DISPO, { ...L[0], notiz: "aus" }, v);
    expect(r.ok).toBe(true);
    expect(r.weg).toBeUndefined();
    const z = (await q(db, "select value from public.app_state where key = $1", [DK]))[0];
    expect(JSON.parse(z.value)[0].notiz).toBe("aus");
    expect((await q(db, "select coalesce((select veraltet from public.dokumente_blob_stand where key = $1), false) v", [DK]))[0].v).toBe(false);
  });
});
