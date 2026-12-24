// ============================================================
//  K1-BAU-ZEILE-B (01.11.2026) — LESEN AUS DEN ZEILEN : chat, kraftstoff
//  (fuelreq, fuelwk, tankbelegzuordnung), ln.
//
//  Inhaber 01.11. ~01:55 Paris (Auftrag K1-BAU-ZEILE-B, wörtlich) :
//  « ils doivent basculer..je tai dit que tout doit avoir leur ligne..plus rien ds les block »
//
//  BEFUND : mit schreib_zeile.<d> = ein stehen die Einträge in kv_zeilen, gelesen
//  wird aber der Blob (app_state) ; die alte Weiche read_from[<d>] = "tables"
//  liest die alten relationalen Tabellen (Prod leer). Diese Bank ist auf der
//  Basis 104e82889 ROT (kein Lese-Weg aus den Zeilen) und mit dem Zweig GRÜN.
//
//  Server echt (PGlite, ALLE Migrationen), Gerät A = echtes supabase.js +
//  storage.js gegen die PostgREST-Nachbildung ; Gerät B schreibt/liest direkt
//  mit seinen Rechten. Je Domäne :
//   (a) lies_zeile EIN : Parität Zeilen = Blob (gleiche Form), keine Blob-Lesung,
//       Version des KV (CAS) und frischGelesen wahr ;
//   (b) Schreiben (Tür) → Lesen aus den Zeilen konsistent, Frische bleibt ;
//   (c) CAS : derselbe Eintrag von B → Kollision, nichts überschrieben ;
//       verschiedene Einträge → keine Kollision ;
//   (d) offline : genau wie heute (Wert, Frische falsch) ;
//   (e) AUS (jede andere Karte) : byte-gleich, die Tür wird nicht gefragt ;
//   (f) fehlende/abweichende Zeile → Blob (nie still unvollständig) ;
//  dazu Rechte (Mitarbeiter = verweigert → seine Part wie heute, anon ohne
//  Zugang, Form-Tabelle unlesbar), chat (vor/nach der Anmeldung der Domäne),
//  System-Health (alte Weiche gesperrt) und die Messung Bytes/Zeit.
//  ERFUNDENE DATEN (Musterstadt).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { Buffer } from "node:buffer";
import { G, B, MA, FK, TK, WK, U, admin, roh, zeile, tuer, tuerB, alsKonto, schalter, aufbauen, abbauen } from "../umzug-u5/_u5-pglite.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const LK = "state:ln", CK = "chat:konv:probe-1";
const F0 = () => ({
  anfragen: [{ id: "an-1", maId: "u5-ma", status: "eingereicht" }], transaktionen: [], belege: [], bewegungen: [],
  konten: { "u5-ma": { saldo: -3.5 } }, rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
  chats: [{ id: "c-2", text: "Zweite", am: "2026-10-31T08:00:00Z" }, { id: "c-1", text: "Erste", am: "2026-10-31T07:00:00Z" }],
  verbrauchRegeln: { standard: 7 },
});
const wo = (km) => ({ km, l: km / 14, n: 1, proTag: {}, ts: "2026-10-30T10:00:00.000Z" });
const W0 = () => ({ "2026-W43": wo(120), "2026-W44": wo(80) });
const T0 = () => ({ "be-1": { baustelle: "b-1", am: "2026-10-30" }, "be-2": { baustelle: "b-2", am: "2026-10-31" } });
const L0 = () => ({ "k-1": { st: "offen", anr: "1", baustelle: "Musterstadt Nord" }, "k-2": { st: "eingereicht", anr: "2", baustelle: "Musterstadt Süd" } });
const C0 = () => ({ id: "probe-1", titel: "Probe Musterstadt", teilnehmer: ["a", "b"],
  messages: [{ id: "m-9", text: "später angelegt, zuerst gezeigt" }, { id: "m-1", text: "Hallo" }] });

// Je Domäne : Schlüssel, Startwert, eine Änderung an einem Eintrag (für die Tür), ein zweiter Eintrag
const DOM = {
  fuelreq: { key: FK, w0: F0, teil: "chats", eintrag: (w) => w.chats[1], id: "c-1", id2: "c-2",
    setze: (w, id, neu) => ({ ...w, chats: w.chats.map((c) => (c.id === id ? neu : c)) }), get: (w, id) => w.chats.find((c) => c.id === id),
    aendern: (x, wer) => ({ ...x, text: x.text + " · " + wer }) },
  fuelwk: { key: WK, w0: W0, teil: "", id: "2026-W43", id2: "2026-W44",
    setze: (w, id, neu) => ({ ...w, [id]: neu }), get: (w, id) => w[id], aendern: (x, wer) => ({ ...x, km: x.km + 1, von: wer }) },
  tankbelegzuordnung: { key: TK, w0: T0, teil: "", id: "be-1", id2: "be-2",
    setze: (w, id, neu) => ({ ...w, [id]: neu }), get: (w, id) => w[id], aendern: (x, wer) => ({ ...x, baustelle: x.baustelle + "-" + wer }) },
  ln: { key: LK, w0: L0, teil: "", id: "k-1", id2: "k-2",
    setze: (w, id, neu) => ({ ...w, [id]: neu }), get: (w, id) => w[id], aendern: (x, wer) => ({ ...x, st: "geprueft-" + wer }) },
  chat: { key: CK, w0: C0, teil: "", id: "m-1", id2: "m-9",
    setze: (w, id, neu) => ({ ...w, messages: w.messages.map((c) => (c.id === id ? neu : c)) }), get: (w, id) => w.messages.find((c) => c.id === id),
    aendern: (x, wer) => ({ ...x, text: x.text + " · " + wer }) },
};
const karte = (d, lies = "ein") => ({ ["schreib_zeile." + d]: "ein", ...(lies ? { ["lies_zeile." + d]: lies } : {}) });
const lesungen = () => G.protokoll.filter((p) => /^kv_zeilen_(neu_)?lesen$/.test(p.rpc));   // 20261224006600 : die Tür « nur was sich geändert hat » (kv_zeilen_neu_lesen) zählt mit
const blobLesungen = (key) => G.protokoll.filter((p) => (p.tabelle === "app_state" && p.op === "select" && (!key || p.key === key))
  || p.rpc === "kv_tabellen_lesen" || p.rpc === "kv_tabellen_lesen_versioniert" || p.rpc === "app_state_eigen_lesen");
const vergessen = () => { U.S.kontoWerteVergessen(); window.storage._lesePufferFuerBank && window.storage._lesePufferFuerBank(); window.storage._eintragFuerBank && window.storage._eintragFuerBank(); };
const DOM_VON = { [FK]: "fuelreq", [WK]: "fuelwk", [TK]: "tankbelegzuordnung", [LK]: "ln", [CK]: "chat" };
/** Neuer Stand am Server, Zeilen neu aus dem KV (Rückfüllen des KERNS, wie das Runbook), Browser vergisst. */
async function neu(key, wert) {
  await admin("delete from public.kv_zeilen where schluessel = $1", [key]);
  await admin("update public.app_state set value = $1, version = version + 1, updated_at = now() where key = $2", [JSON.stringify(wert), key]);
  const d = DOM_VON[key];
  if ((await admin("select count(*)::int n from public.kv_zeilen_domaenen where domaene = $1", [d]))[0].n) await admin("select public.kv_zeilen_rueckfuellen($1, true)", [d]);
  vergessen();
}
const tuerLesen = (keys, sub = B) => alsKonto(sub, async () => roh("select * from public.kv_zeilen_lesen($1::text[])", [keys]));

let LZ;
beforeAll(async () => {
  await aufbauen({ [FK]: F0(), [TK]: T0(), [WK]: W0(), [LK]: L0(), [CK]: C0() });
  await import("../../lib/umzug/d7Zeilen.js");   // wie main.jsx : ln meldet seine Zeilen-Tür an
  LZ = await import("../../lib/liesZeile.js").catch(() => null);   // Basis ohne den Zweig : die Bank wird an ihren Aussagen rot, nicht am Import
  for (let i = 0; i < 40 && typeof window.storage._liesZeileFuerBank !== "function"; i++) await new Promise((r) => setTimeout(r, 25));
}, 300000);
afterAll(abbauen);

describe("K1-BAU-ZEILE-B · Lesen aus den Zeilen", { timeout: 300000 }, () => {
  it("Abnahme : supabase.js umhüllt get/getViele mit der Lese-Tür ; Migration NEU mit Manifest, Rollback, ohne Rechte-Änderung", () => {
    expect(typeof window.storage._liesZeileFuerBank, "die Lese-Tür ist im Speicher").toBe("function");
    const dir = path.join(process.cwd(), "supabase", "migrations");
    const mig = fs.readdirSync(dir).filter((f) => /zeile_b_lies_zeile/.test(f));
    expect(mig).toEqual(["20261101570000_zeile_b_lies_zeile.sql"]);
    const sql = fs.readFileSync(path.join(dir, mig[0]), "utf8");
    for (const s of ["MANIFEST", "ROLLBACK", "lies_zeile.<d>", "app_state_lesbar"]) expect(sql).toContain(s);
    const code = sql.split("\n").filter((z) => !/^\s*--/.test(z)).join("\n");
    expect(code).not.toMatch(/role_permissions|create policy|alter policy|(insert into|update|delete from) public\.(app_config|app_state|kv_zeilen)\b/i);
    expect(code).not.toMatch(/grant [a-z, ]+ on table/i);
  });

  for (const [D, X] of Object.entries(DOM)) {
    describe(D, () => {
      beforeAll(async () => {
        if (D === "chat") {   // Bank-Welt : die Domäne chat genau wie K1-BAU-ZEILE-A sie anmeldet (20261101565100 : teil "", pfad messages)
          await admin(`insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ('chat', '^chat:konv:.+$',
            '[{"teil": "", "pfad": ["messages"], "form": "liste"}]'::jsonb, 'Bank ZEILE-B') on conflict (domaene) do nothing`);
          (await import("../../lib/schreibZeile.js")).zeilenDomaeneAnmelden({ domaene: "chat", re: /^chat:konv:.+$/, teile: [{ teil: "", pfad: "messages", form: "liste" }] });
        }
      });

      it("(a) EIN : Parität Zeilen = Blob, KEINE Blob-Lesung, Version des KV, frischGelesen wahr", async () => {
        await schalter(karte(D));
        await neu(X.key, X.w0());
        const kv = await zeile(X.key);
        G.protokoll.length = 0;
        const w = await U.S.sGet(X.key, null);
        expect(w).toEqual(X.w0());
        expect(lesungen().map((p) => p.status)).toEqual([200]);
        expect(blobLesungen(X.key), "kein Blob gelesen").toEqual([]);
        expect(U.S.frischGelesen(X.key)).toBe(true);
        expect(U.S.gelesenVersion(X.key)).toEqual({ da: true, v: kv.v });
        const t = (await tuerLesen([X.key], G.sub))[0];
        expect(t).toMatchObject({ quelle: "zeilen", da: true, grund: null });
        expect(JSON.parse(t.value)).toEqual(X.w0());
        // Gegenprobe : lies_zeile AUS → der Blob, derselbe Wert
        await schalter(karte(D, null)); vergessen(); G.protokoll.length = 0;
        expect(await U.S.sGet(X.key, null)).toEqual(w);
        expect(lesungen()).toEqual([]);
        expect(blobLesungen(X.key).length).toBeGreaterThan(0);
        expect(await admin("select public.kv_zeilen_lese_paritaet($1) p", [D]).then((r) => r[0].p)).toMatchObject({ abweichend: 0, unlesbar: 0 });
      });

      it("(b) Schreiben über die Tür → Lesen aus den Zeilen konsistent, Frische bleibt", async () => {
        await schalter(karte(D));
        await neu(X.key, X.w0());
        const w = await U.S.sGet(X.key, null);
        G.protokoll.length = 0;
        const neuW = X.setze(w, X.id, X.aendern(X.get(w, X.id), "A"));
        await U.S.sSet(X.key, neuW);
        expect(tuer(X.key).map((p) => p.status), "die Tür schrieb").toEqual([200]);
        G.protokoll.length = 0;
        const w2 = await U.S.sGet(X.key, null);
        expect(w2).toEqual(neuW);
        expect((await zeile(X.key)).wert).toEqual(neuW);
        expect(lesungen().length).toBe(1);
        expect(blobLesungen(X.key)).toEqual([]);
        expect(U.S.frischGelesen(X.key)).toBe(true);
        expect(U.S.gelesenVersion(X.key).v).toBe((await zeile(X.key)).v);
        expect(await admin("select public.kv_zeilen_lese_paritaet($1) p", [D]).then((r) => r[0].p)).toMatchObject({ gleich: 1, abweichend: 0, form_fehlt: 0 });
      });

      it("(c) CAS : derselbe Eintrag von Gerät B → Kollision, nichts überschrieben ; anderer Eintrag → keine Kollision", async () => {
        await schalter(karte(D));
        await neu(X.key, X.w0());
        const w = await U.S.sGet(X.key, null);
        const { v } = await zeile(X.key);
        const vonB = X.aendern(X.get(w, X.id), "B");
        expect(await tuerB(X.key, [{ teil: X.teil, id: X.id, alt: X.get(w, X.id), neu: vonB }], v)).toMatchObject({ ok: true });
        const vorher = await zeile(X.key);
        const e = await U.S.sSet(X.key, X.setze(w, X.id, X.aendern(X.get(w, X.id), "A"))).then(() => null, (x) => x);
        expect(e && e.kollision, String(e)).toBe(true);
        expect(await zeile(X.key)).toEqual(vorher);
        // neu lesen (aus den Zeilen) : B ist da ; dann ein ANDERER Eintrag von A, während B wieder schreibt
        vergessen();
        const w2 = await U.S.sGet(X.key, null);
        expect(X.get(w2, X.id)).toEqual(vonB);
        const v2 = (await zeile(X.key)).v;
        const vonB2 = X.aendern(vonB, "B2");
        expect(await tuerB(X.key, [{ teil: X.teil, id: X.id, alt: vonB, neu: vonB2 }], v2)).toMatchObject({ ok: true });
        const vonA = X.aendern(X.get(w2, X.id2), "A2");
        await U.S.sSet(X.key, X.setze(w2, X.id2, vonA));
        const z = (await zeile(X.key)).wert;
        expect(X.get(z, X.id)).toEqual(vonB2);
        expect(X.get(z, X.id2)).toEqual(vonA);
        vergessen();
        expect(await U.S.sGet(X.key, null)).toEqual(z);
        expect(U.S.frischGelesen(X.key)).toBe(true);
      });

      it("(d) offline : wie heute — derselbe Wert, Frische falsch", async () => {
        const ergebnis = {};
        for (const modus of ["aus", "ein"]) {
          await schalter(karte(D, modus === "ein" ? "ein" : null));
          await neu(X.key, X.w0());
          await U.S.sGet(X.key, null);
          const echt = G.db;
          G.db = { query: async () => { throw new TypeError("Failed to fetch"); }, exec: async () => { throw new TypeError("Failed to fetch"); } };
          try { ergebnis[modus] = { wert: await U.S.sGet(X.key, null), frisch: U.S.frischGelesen(X.key) }; }
          finally { G.db = echt; }
        }
        expect(ergebnis.ein).toEqual(ergebnis.aus);
        expect(ergebnis.ein.frisch).toBe(false);
        expect(ergebnis.ein.wert, "der letzte bekannte Stand dieses Tabs, wie heute").toBeTruthy();
      });

      it("(e) AUS / jede andere Karte : byte-gleich wie heute, die Tür wird nicht gefragt, keine Form geschrieben", async () => {
        await admin("delete from public.kv_zeilen_form where schluessel = $1", [X.key]);
        for (const k of [{}, karte(D, null), { ["lies_zeile." + D]: "ein" }, karte(D, "an"), karte(D, "EIN"), { ["lies_zeile." + D]: "ein", [D]: "tables" }]) {
          await schalter(k);
          await neu(X.key, X.w0());
          const kv = await zeile(X.key);
          G.protokoll.length = 0;
          const r = await window.storage.get(X.key, true);
          expect(r.value, JSON.stringify(k)).toBe(kv.text);
          expect(lesungen(), JSON.stringify(k)).toEqual([]);
          expect((await tuerLesen([X.key], G.sub))[0]).toMatchObject({ quelle: "blob", value: null });
          expect(await admin("select count(*)::int n from public.kv_zeilen_form where schluessel = $1", [X.key]), JSON.stringify(k)).toEqual([{ n: 0 }]);
        }
      });

      it("(f) fehlende oder abweichende Zeile → der Blob, nie ein still unvollständiger Wert", async () => {
        await schalter(karte(D));
        await neu(X.key, X.w0());
        await admin("delete from public.kv_zeilen where schluessel = $1 and eintrag_id = $2", [X.key, X.id2]);
        expect((await tuerLesen([X.key], G.sub))[0]).toMatchObject({ quelle: "blob", grund: "abweichung" });
        vergessen(); G.protokoll.length = 0;
        expect(await U.S.sGet(X.key, null)).toEqual(X.w0());
        expect(blobLesungen(X.key).length).toBeGreaterThan(0);
        expect(U.S.frischGelesen(X.key)).toBe(true);
        await neu(X.key, X.w0());
        await admin("update public.kv_zeilen set daten = daten || '{\"fremd\": 1}'::jsonb where schluessel = $1 and eintrag_id = $2", [X.key, X.id]);
        expect((await tuerLesen([X.key], G.sub))[0]).toMatchObject({ quelle: "blob", grund: "abweichung" });
        expect(await admin("select public.kv_zeilen_lese_paritaet($1) p", [D]).then((r) => r[0].p)).toMatchObject({ abweichend: 1 });
      });
    });
  }

  it("chat vor der Anmeldung der Domäne (K1-BAU-ZEILE-A) : lies_zeile.chat = ein liest den Blob (nicht_angemeldet)", async () => {
    await admin("delete from public.kv_zeilen_domaenen where domaene = 'chat'");
    await schalter(karte("chat"));
    vergessen(); G.protokoll.length = 0;
    expect(await U.S.sGet(CK, null)).toEqual(C0());
    expect((await tuerLesen([CK], G.sub))[0]).toMatchObject({ quelle: "blob", grund: "nicht_angemeldet" });
    expect(blobLesungen(CK).length).toBeGreaterThan(0);
    expect(LZ && LZ.liesZeileDomaene(CK)).toBe("chat");
    expect(LZ && LZ.liesZeileDomaene("demo:" + CK)).toBe(null);
  });

  it("Rechte : Mitarbeiter = verweigert (seine Part wie heute), anon ohne Zugang, Form-Tabelle für niemanden lesbar", async () => {
    await schalter({ ...karte("fuelreq"), ...karte("ln") });
    await neu(FK, F0());
    for (const k of [FK, LK]) {
      const lesbar = (await alsKonto(MA, () => roh("select public.app_state_lesbar($1) l", [k])))[0].l;
      const r = (await tuerLesen([k], MA))[0];
      if (!lesbar) expect(r, k).toMatchObject({ quelle: "blob", grund: "verweigert", value: null });
      else expect(r.quelle, k).toBe("zeilen");
    }
    expect((await tuerLesen([FK], MA))[0].grund).toBe("verweigert");
    const priv = await admin(`select has_function_privilege('anon', 'public.kv_zeilen_lesen(text[])', 'execute') a,
      has_table_privilege('authenticated', 'public.kv_zeilen_form', 'select') f, has_table_privilege('anon', 'public.kv_zeilen_form', 'select') fa,
      has_function_privilege('authenticated', 'public.kv_zeilen_lese_paritaet(text)', 'execute') p,
      has_function_privilege('authenticated', 'public.kv_zeilen_form_rueckfuellen(text)', 'execute') rf`, []);
    expect(priv[0]).toMatchObject({ a: false, p: false, rf: false });   // f/fa : die Tischrechte der Bank-Welt (supabaseTischrechte) ; die Migration entzieht sie, RLS ohne Policy sperrt
    const rls = await admin("select c.relrowsecurity r, (select count(*)::int from pg_policies p where p.tablename = 'kv_zeilen_form') n from pg_class c where c.relname = 'kv_zeilen_form'", []);
    expect(rls[0]).toEqual({ r: true, n: 0 });
    expect((await admin("select count(*)::int n from public.kv_zeilen_form", []))[0].n).toBeGreaterThan(0);
    const sicht = await alsKonto(B, () => roh("select count(*)::int n from public.kv_zeilen_form").then((r) => r[0].n, (x) => x.code));
    expect([0, "42501"]).toContain(sicht);
  });

  it("Rückfüllen der Form (Runbook) : nach dem Umlegen fehlt die Form → Blob ; nach kv_zeilen_form_rueckfuellen → Zeilen", async () => {
    await schalter({});
    await neu(LK, L0());
    await schalter(karte("ln", null));
    await neu(LK, L0());   // Zeilen da (schreib EIN), Form nicht (lies AUS)
    await schalter(karte("ln"));
    expect((await tuerLesen([LK], G.sub))[0]).toMatchObject({ quelle: "blob", grund: "form" });
    expect(await admin("select public.kv_zeilen_form_rueckfuellen('ln') r", []).then((r) => r[0].r)).toMatchObject({ form: 1, unlesbar: 0 });
    expect((await tuerLesen([LK], G.sub))[0]).toMatchObject({ quelle: "zeilen" });
  });

  it("System-Health : die alte Weiche « tables » für chat/kraftstoff/ln ist veraltet und gesperrt (nicht gelöscht)", () => {
    expect(["chat", "kraftstoff", "ln"].map(U.BF.tablesWeicheVeraltet)).toEqual([true, true, true]);
    expect(["planung", "notifications", "verwaltung", "lohn"].map(U.BF.tablesWeicheVeraltet)).toEqual([false, false, false, false]);
    expect(U.BF.VERDRAHTETE_DOMAENEN).toEqual(expect.arrayContaining(["chat", "kraftstoff", "ln"]));   // nicht gelöscht
    U.BF._readFromFuerBank({ chat: "tables" });
    expect(U.BF.backendFuer("chat"), "backendFuer unverändert").toBe("tables");
    const dv = fs.readFileSync(path.join(process.cwd(), "src", "modules", "diagnose", "components", "DiagnoseView.jsx"), "utf8");
    expect(dv).toMatch(/if \(wert === "tables" && rfVeraltet\(domain\)\) \{ toast/);
    // fix-gros2 (9ad1e3aad1, 08.12) : le geste porte aussi `nl` (nurLesen sous doku:fix_gros2_1208) — la Weiche veraltet reste gesperrt
    expect(dv).toMatch(/disabled=\{rfBusy \|\| rfVeraltet\(d\) \|\| nl\}/);
    expect(dv).toContain("veraltet — würde leer lesen");
    U.BF._readFromFuerBank({});
  });

  it("Messung : Bytes und Zeit, Lesen Blob vs Zeilen (je Domäne klein und gross, 40 Lesungen, PGlite)", async () => {
    const N = 40, mess = {};
    await admin(`insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ('chat', '^chat:konv:.+$',
      '[{"teil": "", "pfad": ["messages"], "form": "liste"}]'::jsonb, 'Bank ZEILE-B') on conflict (domaene) do nothing`);
    await schalter(Object.assign({}, ...Object.keys(DOM).map((d) => karte(d))));
    const gross = {
      fuelreq: () => ({ ...F0(), anfragen: Array.from({ length: 200 }, (_, i) => ({ id: "an-" + i, maId: "u5-ma", status: "eingereicht", km: i })),
        chats: Array.from({ length: 300 }, (_, i) => ({ id: "c-" + (300 - i), text: "Nachricht " + i + " aus Musterstadt", am: "2026-10-31T07:00:00Z" })) }),
      ln: () => Object.fromEntries(Array.from({ length: 500 }, (_, i) => ["k-" + i, { st: i % 3 ? "offen" : "geprueft", anr: String(i), baustelle: "Musterstadt " + (i % 17), stunden: i % 9 }])),
      chat: () => ({ ...C0(), messages: Array.from({ length: 500 }, (_, i) => ({ id: "m-" + (500 - i), text: "Probe " + i, von: i % 2 ? "a" : "b" })) }),
    };
    const faelle = [...Object.entries(DOM).map(([D, X]) => [D, X.key, X.w0]), ...Object.entries(gross).map(([D, w]) => [D + "_gross", DOM[D].key, w])];
    for (const [name, key, w0] of faelle) {
      await neu(key, w0());
      const m = await alsKonto(G.sub, async () => {
        let t0 = performance.now(), bb = 0;
        for (let i = 0; i < N; i++) bb = Buffer.byteLength((await roh("select value, version, updated_at from public.app_state where key = $1", [key]))[0].value);
        const tb = (performance.now() - t0) / N;
        t0 = performance.now(); let bz = 0, q = null, txt = null;
        for (let i = 0; i < N; i++) { const r = (await roh("select * from public.kv_zeilen_lesen($1::text[])", [[key]]))[0]; bz = Buffer.byteLength(r.value || ""); q = r.quelle; txt = r.value; }
        const tz = (performance.now() - t0) / N;
        return { quelle: q, txt, bytes_blob: bb, bytes_zeilen_server: bz, ms_blob: +tb.toFixed(2), ms_zeilen: +tz.toFixed(2) };
      });
      const kv = await zeile(key);
      const zt = JSON.stringify(JSON.parse(m.txt));
      mess[name] = { quelle: m.quelle, bytes_blob: m.bytes_blob, bytes_zeilen_server: m.bytes_zeilen_server, bytes_zeilen_client: Buffer.byteLength(zt),
        ms_blob: m.ms_blob, ms_zeilen: m.ms_zeilen, byte_gleich_nach_client: zt === kv.text, inhalt_gleich: deepGleich(JSON.parse(zt), kv.wert) };
      expect(m.quelle, name).toBe("zeilen");
      expect(mess[name].inhalt_gleich, name).toBe(true);
      expect(mess[name].bytes_zeilen_client, name).toBe(mess[name].bytes_blob);
    }
    if (process.env.ZEILE_B_MESSUNG) fs.writeFileSync(process.env.ZEILE_B_MESSUNG, JSON.stringify(mess, null, 1));
  });
});

function deepGleich(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepGleich(a[k], b[k]));
}
