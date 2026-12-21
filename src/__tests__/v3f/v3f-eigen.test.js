// ============================================================
//  V3.f (16.11.2026, DIAG, règle R9) — ESSAI DE GESTE de deux clés de la vague
//  paie V3 sous la carte read_from ENTIÈRE (jamais une clé isolée) :
//    · eigen_eintrag = "ein" (20261111102000, porte app_state_eigen_schreiben_eintrag)
//    · eigen_zeile   = "ein" (20261110120000, porte app_state_eigen_schreiben_zeile)
//  Base : toutes les migrations, droits de production (droits-fuites/_basis.js).
//  Deux Mitarbeiter : Testperson A (compte « ma », anna-a) et Testperson B
//  (compte « mb », bert-b, posé ici). Les 15 profils de bureau de _basis.
//  Clés jouées :
//    state:antraege, state:sonstige_antraege → porte « eintrag » (eigen_eintrag) ;
//    state:verf (interrupteur par clé déjà « ein » AVANT),
//    state:unterkunft_probleme (aucun interrupteur par clé) → porte « zeile » (eigen_zeile).
//  Sous KARTEN.AVANT puis KARTEN.APRES posées EN ENTIER :
//   (1) le geste attendu : B écrit SA demande / SA ligne — à version égale, puis
//       après que A a écrit (version de la clé bougée) ;
//   (2) la garde attendue : B écrit une entrée / une ligne de A → refus, rien d'écrit ;
//   (3) la Dispo écrit la clé dans son travail normal (REST CAS, 15 profils ;
//       state:antraege aussi par kv_zeilen_setzen, schreib_zeile.antraege) ;
//   (4) AVANT vs APRES : la liste des verdicts qui changent, MESURÉE.
//  Chaque appel qui peut échouer tourne dans begin / savepoint / rollback to
//  savepoint / commit, à l'intérieur de `als` (le `reset role` passe toujours).
//  DONNÉES INVENTÉES (Testperson …), aucune donnée de paie réelle, aucun réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN, DROLES } from "../droits-fuites/_basis.js";
import { ZEILE_A_DOMAENEN, zeileAWaechterBereiche } from "../../lib/umzug/zeileA.js";
import { DA, KARTEN, karteSetzen, V3_KLEFS } from "./_karte.js";

const MB = "00000000-0000-4000-8000-000006110641";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
/** Hors session (service) : la valeur, version + 1. */
const setzen = (key, v) => db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(v)]);
const stand = async (key) => JSON.stringify(await q("select value::jsonb as value, version from public.app_state where key = $1", [key]));
const roh = async (key) => { const r = (await q("select value, version from public.app_state where key = $1", [key]))[0]; return { value: JSON.parse(r.value), version: Number(r.version) }; };
/** Un appel dans la session `wer`, dans sa transaction ; un refus → rollback to savepoint, puis commit (rien d'écrit, transaction saine). */
const ruf = (wer, sql, p) => als(db, wer, async () => {
  await db.exec("begin"); await db.exec("savepoint v");
  try { const r = (await db.query(sql, p)).rows; await db.exec("release savepoint v"); await db.exec("commit"); return { ok: true, rows: r }; }
  catch (e) { await db.exec("rollback to savepoint v"); await db.exec("commit"); return { ok: false, code: e.code, hint: e.hint || null, detail: e.detail || null, message: String(e.message || e).split("\n")[0] }; }
});
/** La part comme le client la reçoit : le TEXTE, la valeur, la version. */
const teil = async (wer, key) => { const x = (await ruf(wer, "select public.app_state_eigen_lesen($1) r", [key])).rows[0].r; return x ? { text: x.value, value: JSON.parse(x.value), version: Number(x.version) } : null; };
const tuer = (fn) => (wer, key, wert, version, basis) => ruf(wer, `select public.${fn}($1, $2, $3, $4) r`, [key, JSON.stringify(wert), version, basis]);
const alt = (wer, key, wert, version) => ruf(wer, "select public.app_state_eigen_schreiben($1, $2, $3) r", [key, JSON.stringify(wert), version]);
const eintrag = tuer("app_state_eigen_schreiben_eintrag");
const zeile = tuer("app_state_eigen_schreiben_zeile");
/** Verdict court : « ok », ou SQLSTATE[/hint]. */
const kurz = (r) => (r.ok ? "ok" : `${r.code}${r.hint ? "/" + r.hint : ""}`);

const urlaub = (id, wer, maId, tag) => ({ id, name: wer, maId, typ: "urlaub", von: tag, bis: tag, status: "beantragt" });
const WELT = {
  "state:antraege": { klef: "eigen_eintrag", tuer: eintrag,
    start: [urlaub("u-a1", "Testperson A", "anna-a", "2026-12-01"), urlaub("u-b0", "Testperson B", "bert-b", "2026-12-02")],
    a: (l) => [...l, urlaub("u-a2", "Testperson A", "anna-a", "2026-12-03")],
    b: (l) => [...l, urlaub("u-b2", "Testperson B", "bert-b", "2026-12-04")],
    hat: (v, id) => v.some((x) => x.id === id), neuA: "u-a2", neuB: "u-b2",
    fremd: (l) => [...l, urlaub("u-x", "Testperson A", "anna-a", "2026-12-05")],
    dispo: (l) => l.map((x) => (x.id === "u-a1" ? { ...x, status: "genehmigt", entschiedenVon: "Verwaltung" } : x)),
    kapern: (l) => [...l, { ...urlaub("u-a1", "Testperson A", "anna-a", "2026-12-01"), status: "genehmigt" }],
  },
  "state:sonstige_antraege": { klef: "eigen_eintrag", tuer: eintrag,
    start: { antraege: [{ id: "s-a", mitarbeiterId: "anna-a", typ: "vorschuss", status: "beantragt", betrag: 80 },
                        { id: "s-b0", mitarbeiterId: "bert-b", typ: "vorschuss", status: "beantragt", betrag: 100 }], checkins: [] },
    a: (s) => ({ ...s, antraege: [...s.antraege, { id: "s-a2", mitarbeiterId: "anna-a", typ: "vorschuss", status: "beantragt" }] }),
    b: (s) => ({ ...s, antraege: [...s.antraege, { id: "s-b2", mitarbeiterId: "bert-b", typ: "vorschuss", status: "beantragt" }] }),
    hat: (v, id) => v.antraege.some((x) => x.id === id), neuA: "s-a2", neuB: "s-b2",
    fremd: (s) => ({ ...s, antraege: [...s.antraege, { id: "s-x", mitarbeiterId: "anna-a", typ: "vorschuss", status: "beantragt" }] }),
    dispo: (s) => ({ ...s, antraege: s.antraege.map((x) => (x.id === "s-a" ? { ...x, status: "genehmigt", betrag: 70 } : x)) }),
    kapern: (s) => ({ ...s, antraege: [...s.antraege, { id: "s-a", mitarbeiterId: "anna-a", typ: "vorschuss", status: "genehmigt", betrag: 80 }] }),
  },
  "state:verf": { klef: "eigen_zeile", tuer: zeile,
    start: { "anna-a": { "2026-11-03": "ja" }, "bert-b": { "2026-11-03": "ja" } },
    a: (v) => ({ ...v, "anna-a": { ...v["anna-a"], "2026-11-04": "nein" } }),
    b: (v) => ({ ...v, "bert-b": { ...v["bert-b"], "2026-11-04": "nein" } }),
    hat: (v, wer) => v[wer === "A" ? "anna-a" : "bert-b"]?.["2026-11-04"] === "nein", neuA: "A", neuB: "B",
    fremd: (v) => ({ ...v, "anna-a": { "2026-11-03": "nein" } }),
    dispo: (v) => ({ ...v, "anna-a": { ...v["anna-a"], "2026-11-05": "ja" } }),
  },
  "state:unterkunft_probleme": { klef: "eigen_zeile", tuer: zeile,
    start: { probleme: [{ id: "p-a", maId: "anna-a", status: "offen", text: "Heizung" }, { id: "p-b0", maId: "bert-b", status: "offen", text: "Fenster" }] },
    a: (s) => ({ ...s, probleme: [...s.probleme, { id: "p-a2", maId: "anna-a", status: "offen", text: "Tür" }] }),
    b: (s) => ({ ...s, probleme: [...s.probleme, { id: "p-b2", maId: "bert-b", status: "offen", text: "Licht" }] }),
    hat: (v, id) => v.probleme.some((x) => x.id === id), neuA: "p-a2", neuB: "p-b2",
    fremd: (s) => ({ ...s, probleme: [...s.probleme, { id: "p-x", maId: "anna-a", status: "offen", text: "fremd" }] }),
    dispo: (s) => ({ ...s, probleme: s.probleme.map((x) => (x.id === "p-a" ? { ...x, status: "erledigt" } : x)) }),
  },
};
const K = Object.keys(WELT);
const KARTE_NAMEN = ["AVANT", "APRES"];

// ---- CE QUI EST MESURÉ (16.11.2026, base 8b2c35a640) -------------------------
// Les profils de bureau qui écrivent la clé par REST CAS (même liste sous les deux cartes).
const DISPO_REST = {
  "state:antraege": ["master", "chefin"],
  "state:sonstige_antraege": ["master", "chefin", "lohn"],
  "state:verf": [...DROLES],
  "state:unterkunft_probleme": ["master", "chefin", "einsatzleiter", "unterkunft", "verwaltung", "lnb"],
};
/** Verdicts attendus, par carte et par clé. */
const ERWARTET = {
  AVANT: {
    "state:antraege":            { gleich: "ok", bewegt: "ok", altBewegt: "PT409", lot1Bewegt: "PT409", fremd: "42501", fremdAlt: "42501", fremdBewegt: "42501" },
    "state:sonstige_antraege":   { gleich: "ok", bewegt: "ok", altBewegt: "PT409", lot1Bewegt: "PT409", fremd: "42501", fremdAlt: "42501", fremdBewegt: "42501" },
    "state:verf":                { gleich: "ok", bewegt: "ok", altBewegt: "PT409", fremd: "42501", fremdAlt: "42501", fremdBewegt: "42501" },
    // CONSTAT : AVANT, la porte « zeile » est AUS pour cette clé → l'ancienne porte, collision d'abord (PT409 sans hint)
    "state:unterkunft_probleme": { gleich: "ok", bewegt: "PT409", altBewegt: "PT409", fremd: "42501", fremdAlt: "42501", fremdBewegt: "PT409" },
  },
  APRES: {
    "state:antraege":            { gleich: "ok", bewegt: "ok", altBewegt: "PT409", lot1Bewegt: "ok", fremd: "42501", fremdAlt: "42501", fremdBewegt: "42501" },
    "state:sonstige_antraege":   { gleich: "ok", bewegt: "ok", altBewegt: "PT409", lot1Bewegt: "ok", fremd: "42501", fremdAlt: "42501", fremdBewegt: "42501" },
    "state:verf":                { gleich: "ok", bewegt: "ok", altBewegt: "PT409", fremd: "42501", fremdAlt: "42501", fremdBewegt: "42501" },
    "state:unterkunft_probleme": { gleich: "ok", bewegt: "ok", altBewegt: "PT409", fremd: "42501", fremdAlt: "42501", fremdBewegt: "42501" },
  },
};
const AENDERUNGEN = [
  "state:antraege · lot1Bewegt : PT409 → ok",
  "state:sonstige_antraege · lot1Bewegt : PT409 → ok",
  "state:unterkunft_probleme · bewegt : PT409 → ok",
  "state:unterkunft_probleme · fremdBewegt : PT409 → 42501",
];
// ------------------------------------------------------------------------------

const M = { AVANT: {}, APRES: {} };   // verdicts mesurés
const merk = (n, k, f, v) => { (M[n][k] = M[n][k] || {})[f] = v; };

beforeAll(async () => {
  if (!DA) return;
  db = await basisAufbauen();
  KONTEN.mb = { sub: MB, role: "mitarbeiter", maId: "bert-b", name: "Testperson B" };
  await db.query("insert into auth.users (id, email) values ($1, 'mb@v3f.test')", [MB]);
  await db.query("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'mb@v3f.test', 'mitarbeiter', 'bert-b', 'Testperson B')", [MB]);
  await db.query("update public.profiles set name = 'Testperson A' where id = $1", [KONTEN.ma.sub]);
  await setzen("app:stammdaten", { firma: "Testfirma", schreibrechte: {}, mitarbeiter: [
    { id: "anna-a", name: "Testperson A", email: "a@v3f.test", tel: "1" }, { id: "bert-b", name: "Testperson B", email: "b@v3f.test", tel: "2" }] });
  for (const k of K) await setzen(k, WELT[k].start);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe.skipIf(!DA)("V3.f · eigen_eintrag / eigen_zeile sous la carte read_from ENTIÈRE", () => {
  it("le décor : les deux clés sont dans V3 ; ce que chaque carte ENTIÈRE allume côté serveur", async () => {
    expect(V3_KLEFS).toEqual(expect.arrayContaining(["eigen_eintrag", "eigen_zeile"]));
    expect([KARTEN.AVANT.eigen_eintrag, KARTEN.AVANT.eigen_zeile]).toEqual([undefined, undefined]);
    expect([KARTEN.APRES.eigen_eintrag, KARTEN.APRES.eigen_zeile]).toEqual(["ein", "ein"]);
    const an = {};
    for (const n of KARTE_NAMEN) {
      await karteSetzen(db, KARTEN[n]);
      expect((await q("select value from public.app_config where key = 'read_from'"))[0].value).toEqual(KARTEN[n]);   // la carte ENTIÈRE est posée
      an[n] = {};
      for (const k of K) an[n][k] = (await q("select public.app_state_eigen_eintrag_an($1) e, public.app_state_eigen_zeile_an($1) z", [k]))[0];
      an[n].zeileZahl = Number((await q("select count(*) n from public.app_state_eigen_spec s where public.app_state_eigen_zeile_an(replace(s.grundschluessel, '*', 'KW45'))"))[0].n);
      an[n].specZahl = Number((await q("select count(*) n from public.app_state_eigen_spec"))[0].n);
    }
    // eigen_eintrag : les trois clés ont déjà « eigen_eintrag.<clé> = ein » dans AVANT → rien ne s'allume de plus
    for (const n of KARTE_NAMEN) {
      expect(an[n]["state:antraege"].e, n).toBe(true);
      expect(an[n]["state:sonstige_antraege"].e, n).toBe(true);
    }
    // eigen_zeile : AVANT 9 clés (interrupteurs par clé), APRES toutes les clés à part
    expect(an.AVANT.zeileZahl).toBe(9);
    expect(an.APRES.zeileZahl).toBe(an.APRES.specZahl);
    expect([an.AVANT["state:verf"].z, an.APRES["state:verf"].z]).toEqual([true, true]);
    expect([an.AVANT["state:unterkunft_probleme"].z, an.APRES["state:unterkunft_probleme"].z]).toEqual([false, true]);
    expect([an.AVANT["state:antraege"].z, an.APRES["state:antraege"].z]).toEqual([false, true]);
  });

  for (const n of KARTE_NAMEN) {
    for (const k of K) {
      const W = WELT[k];
      describe(`${n} · ${k} (${W.klef})`, () => {
        it("(1) le geste attendu : B écrit SA demande / SA ligne", async () => {
          await karteSetzen(db, KARTEN[n]);
          // version égale
          await setzen(k, W.start);
          let b = await teil("mb", k);
          expect(b.text, "B ne voit pas A").not.toMatch(/anna-a|Testperson A/);
          let r = await W.tuer("mb", k, W.b(b.value), b.version, b.text);
          merk(n, k, "gleich", kurz(r));
          if (r.ok) expect(W.hat((await roh(k)).value, W.neuB)).toBe(true);
          // version bougée : A écrit SA demande / SA ligne d'abord, à partir de la même version
          await setzen(k, W.start);
          b = await teil("mb", k); const a = await teil("ma", k);
          expect(a.version).toBe(b.version);
          expect(await W.tuer("ma", k, W.a(a.value), a.version, a.text), "A écrit la sienne").toMatchObject({ ok: true });
          const vor = await stand(k);
          r = await alt("mb", k, W.b(b.value), b.version);   // l'ancienne porte, pour mesure
          merk(n, k, "altBewegt", kurz(r));
          expect(await stand(k)).toBe(vor);
          r = await W.tuer("mb", k, W.b(b.value), b.version, b.text);
          merk(n, k, "bewegt", kurz(r));
          const v = (await roh(k)).value;
          expect(W.hat(v, W.neuA), "l'écriture de A reste").toBe(true);
          expect(W.hat(v, W.neuB), "celle de B est écrite ssi la porte passe").toBe(r.ok);
          if (!r.ok) expect(await stand(k)).toBe(vor);
          if (W.klef === "eigen_eintrag") {
            // les trois clés « eintrag » sont aussi des clés à part : la porte du lot 1 (eigen_zeile) y joue aussi
            await setzen(k, W.start);
            b = await teil("mb", k); const a2 = await teil("ma", k);
            expect(await W.tuer("ma", k, W.a(a2.value), a2.version, a2.text)).toMatchObject({ ok: true });
            const vor2 = await stand(k);
            r = await zeile("mb", k, W.b(b.value), b.version, b.text);
            merk(n, k, "lot1Bewegt", kurz(r));
            if (!r.ok) expect(await stand(k)).toBe(vor2);
            else expect(W.hat((await roh(k)).value, W.neuB) && W.hat((await roh(k)).value, W.neuA)).toBe(true);
          }
          for (const f of ["gleich", "bewegt", "altBewegt", "lot1Bewegt"]) if (ERWARTET[n][k][f]) expect(M[n][k][f], `${n} ${k} ${f}`).toBe(ERWARTET[n][k][f]);
        });

        it("(2) la garde attendue : B écrit une entrée / une ligne de A → refusé, rien d'écrit", async () => {
          await karteSetzen(db, KARTEN[n]);
          await setzen(k, W.start);
          let b = await teil("mb", k);
          let vor = await stand(k);
          let r = await W.tuer("mb", k, W.fremd(b.value), b.version, b.text);
          merk(n, k, "fremd", kurz(r));
          expect(await stand(k)).toBe(vor);
          r = await alt("mb", k, W.fremd(b.value), b.version);
          merk(n, k, "fremdAlt", kurz(r));
          expect(await stand(k)).toBe(vor);
          // la même attaque après que A a écrit (version bougée)
          await setzen(k, W.start);
          b = await teil("mb", k); const a = await teil("ma", k);
          expect(await W.tuer("ma", k, W.a(a.value), a.version, a.text)).toMatchObject({ ok: true });
          vor = await stand(k);
          r = await W.tuer("mb", k, W.fremd(b.value), b.version, b.text);
          merk(n, k, "fremdBewegt", kurz(r));
          expect(r.ok).toBe(false);
          expect(await stand(k)).toBe(vor);
          if (W.klef === "eigen_eintrag") {
            // DIAG (relecture) : sous APRES, eigen_zeile général ouvre AUSSI la porte du lot 1 sur cette clé.
            // L'attaque par CETTE porte : une entrée neuve au nom de A, puis l'entrée EXISTANTE de A (même id)
            // réinjectée « genehmigt » dans la part de B. La part de B ne montre pas les entrées de A.
            // Mesuré : refus 42501, ou { unveraendert: true } ; dans les deux cas, RIEN ne change.
            for (const [f, mach] of [["lot1Fremd", W.fremd], ["lot1Kapern", W.kapern]]) {
              await setzen(k, W.start);
              b = await teil("mb", k); vor = await stand(k);
              r = await zeile("mb", k, mach(b.value), b.version, b.text);
              merk(n, k, f, kurz(r));
              const ignoriert = r.ok && r.rows && r.rows[0] && r.rows[0].r && r.rows[0].r.unveraendert === true;
              expect(!r.ok || ignoriert, `${n} ${k} ${f} ${kurz(r)} ${JSON.stringify(r.rows || null)}`).toBe(true);
              expect(await stand(k)).toBe(vor);
            }
          }
          for (const f of ["fremd", "fremdAlt", "fremdBewegt"]) expect(M[n][k][f], `${n} ${k} ${f}`).toBe(ERWARTET[n][k][f]);
        });

        it("(3) la Dispo écrit la clé dans son travail normal (REST CAS, 15 profils)", async () => {
          await karteSetzen(db, KARTEN[n]);
          const passe = [];
          for (const d of DROLES) {
            await setzen(k, W.start);
            const x = await roh(k);
            const r = await ruf(d, "update public.app_state set value = $2, version = $3, updated_at = now() where key = $1 and version = $4 returning version", [k, JSON.stringify(W.dispo(x.value)), x.version + 1, x.version]);
            if (r.ok && r.rows.length) { passe.push(d); expect(await roh(k)).toEqual({ value: W.dispo(W.start), version: x.version + 1 }); }
          }
          merk(n, k, "dispo", passe.join(","));
          expect(passe).toEqual(DISPO_REST[k]);
        });
      });
    }

    it(`${n} · state:antraege : la Verwaltung décide par kv_zeilen_setzen (schreib_zeile.antraege), avant et après une écriture de B par la porte « eintrag »`, async () => {
      const KA = "state:antraege", W = WELT[KA];
      const D = ZEILE_A_DOMAENEN.find((x) => x.domaene === "antraege");
      await karteSetzen(db, KARTEN[n]);
      expect(KARTEN[n]["schreib_zeile.antraege"]).toBe("ein");
      const verwaltung = async (wer, basis, wert, basisV) => {
        const aend = [];
        for (const e of wert) { const vorher = basis.find((x) => x.id === e.id); if (JSON.stringify(vorher) !== JSON.stringify(e)) aend.push({ teil: "", id: e.id, alt: vorher || null, neu: JSON.stringify(e), basis_v: basisV }); }
        for (const z of zeileAWaechterBereiche(D, basis, wert)) aend.push({ teil: "*waechter", id: z, basis_v: basisV });
        const r = await ruf(wer, "select public.kv_zeilen_setzen($1, $2::jsonb) r", [KA, JSON.stringify(aend)]);
        return r.ok ? r.rows[0].r : r;
      };
      const ergebnis = {};
      for (const wer of ["master", "verwaltung"]) {
        // seule
        await setzen(KA, W.start); await q("select public.kv_zeilen_rueckfuellen('antraege', true)");
        let v = await roh(KA);
        const g0 = await verwaltung(wer, v.value, W.dispo(v.value), v.version);
        ergebnis[wer + ":seule"] = g0.ok ? "ok" : `${g0.grund}${g0.eigen ? "/eigen" : ""}`;
        if (!g0.ok) expect(await roh(KA)).toEqual(v);
        // B envoie sa demande par la porte « eintrag », puis la Verwaltung décide celle de A sur SA base d'avant
        await setzen(KA, W.start); await q("select public.kv_zeilen_rueckfuellen('antraege', true)");
        v = await roh(KA);
        const b = await teil("mb", KA);
        expect(await eintrag("mb", KA, W.b(b.value), b.version, b.text)).toMatchObject({ ok: true });
        const g = await verwaltung(wer, v.value, W.dispo(v.value), v.version);
        ergebnis[wer + ":apresB"] = g.ok ? "ok" : `${g.grund}${g.eigen ? "/eigen" : ""}`;
        if (g.ok) {
          const fin = (await roh(KA)).value;
          expect(fin.find((x) => x.id === "u-a1").status).toBe("genehmigt");
          expect(W.hat(fin, W.neuB)).toBe(true);
        }
      }
      merk(n, KA, "kvDispo", JSON.stringify(ergebnis));
      // CONSTAT mesuré (le même sous les deux cartes) : le profil « verwaltung » lit state:antraege EN PART
      // (eigen) et n'est pas écrivain de la clé avec les droits de production — kv_zeilen_setzen rend
      // { ok: false, eigen: true, grund: "aus" }, rien d'écrit (REST CAS : 0 ligne). Master et chefin écrivent.
      expect(ergebnis).toEqual({ "master:seule": "ok", "master:apresB": "ok", "verwaltung:seule": "aus/eigen", "verwaltung:apresB": "aus/eigen" });
    });
  }

  it("(4) AVANT vs APRES : les verdicts qui changent (mesurés)", () => {
    const diff = [];
    for (const k of K) for (const f of Object.keys(M.AVANT[k] || {})) if (M.AVANT[k][f] !== M.APRES[k]?.[f]) diff.push(`${k} · ${f} : ${M.AVANT[k][f]} → ${M.APRES[k]?.[f]}`);
    expect(diff.sort()).toEqual([...AENDERUNGEN].sort());
  });
});
