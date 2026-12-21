// ============================================================
//  W4 « RLS-Schreiben » (27.10.2026) — migration 20261027035900.
//  Le Mitarbeiter (rôle sans aucune permission) n'écrit par la porte REST
//  que SES entrées des clés partagées. Pour chaque clé que l'écran MA écrit :
//   · son geste réel (lecture-modification-écriture, CAS) passe ;
//   · le même geste sur l'entrée d'un autre est refusé (42501) ;
//   · le « Ganz-Ersetzen » (upsert aveugle de la valeur entière) est refusé.
//  Puis : la Dispo n'est pas jugée ici ; une clé sans règle est refusée au MA ;
//  la version ne saute pas ; les leviers ; et le banc ROUGE sans la migration.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MIGRATION, baseAufbauen, setzen, lesen, schreiben, upsert, aendern, eigenAendern, eigenLesen, U, R32_MIGRATIONEN, EXT20_MIGRATION } from "./_ma-schreiben.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

// La semaine KW43 (forme packWeek) : bloc 0 = Anna + Bert le mardi (d=1),
// bloc 1 = Bert seul le mardi. Un matériel par bloc.
const zelle = (name, id) => ["Monteur", name, "", "", id, ""];
const leer = () => ["", "", "", ""];
const WOCHE = {
  tag: "KW43", monday: new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate() + 8 - (new Date().getUTCDay() || 7))).toISOString() /* PS-01 (07.11.2026) : une semaine À VENIR — la garde lit la fin de la Schicht au plan */,
  blocks: [
    { a: "Baustelle A", rn: "", t: ["", "A", "", "", "", "", ""], d: [], m: [[1, "Kabel", 5, "", ""]],
      p: [[leer(), zelle("Anna Arndt", "anna-a"), leer(), leer(), leer(), leer(), leer()],
          [leer(), zelle("Bert Brandt", "bert-b"), leer(), leer(), leer(), leer(), leer()]] },
    { a: "Baustelle B", rn: "", t: ["", "B", "", "", "", "", ""], d: [], m: [[1, "Rohr", 2, "", ""]],
      p: [[leer(), zelle("Bert Brandt", "bert-b"), leer(), leer(), leer(), leer(), leer()]] },
  ],
};
const FUEL = {
  anfragen: [{ id: "an-a", maId: "anna-a", name: "Anna Arndt", status: "angenommen" },
             { id: "an-b", maId: "bert-b", name: "Bert Brandt", status: "angenommen" }],
  transaktionen: [{ id: "tx-a", anfrageId: "an-a", betrag: 50 }, { id: "tx-b", anfrageId: "an-b", betrag: 40 }],
  belege: [{ id: "bl-a", transaktionId: "tx-a", status: "fehlt" }, { id: "bl-b", transaktionId: "tx-b", status: "fehlt" }],
  bewegungen: [], konten: {}, chats: [],
};

const ok = (r) => expect(r, r.message).toMatchObject({ ok: true });
const nein = (r) => { expect(r.ok, "hätte abgelehnt werden müssen").toBe(false); expect(r.code).toBe("42501"); };
// S1 (03.11.2026, 20261103180290 EIN) : une ligne hors liste blanche est CACHÉE au MA — l'update
// REST ne touche aucune ligne (0ROWS) avant même la garde (42501). Refusé dans les deux cas.
const verweigert = (r) => { expect(r.ok, "hätte abgelehnt werden müssen").toBe(false); expect(["42501", "0ROWS"]).toContain(r.code); };
const s1Ein = async () => (await db.query("select lesen_scharf from public.app_state_ma_schalter")).rows[0]?.lesen_scharf === true;

beforeAll(async () => {
  db = await baseAufbauen();
  await setzen(db, "plan:week:KW43", WOCHE);
  await setzen(db, "state:fuelreq", FUEL);
  await setzen(db, "state:tankbelegzuordnung", { "bl-b": { baustelleKey: "KW43|1", von: "LN-Management" } });
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("identité et session", () => {
  it("le MA est jugé, la Dispo non ; l'identité vient de la fiche", async () => {
    const sitzung = async (wer) => {
      await db.query("select set_config('request.jwt.claims', $1, false)",
        [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
      try { return (await q("select public.app_state_ma_sitzung() s, (public.app_state_ma_akte()).*"))[0]; }
      finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
    };
    expect(await sitzung("anna")).toEqual({ s: true, ma_id: "anna-a", ma_name: "anna arndt" });
    expect((await sitzung("dispo")).s).toBe(false);
  });
});

describe("state:tankbelegzuordnung (le cas du Befund)", () => {
  const K = "state:tankbelegzuordnung";
  it("son Beleg : passe (belegEinreichen → zuordnungAendern)", async () => {
    ok(await aendern(db, "anna", K, (z) => ({ ...z, "bl-a": { ziele: [{ baustelleKey: "KW43|0" }], modus: "manuell", von: "Anna Arndt" } })));
  });
  // 03.11.2026 (20261103160000) : la ligne est cachée au MA, il lit SA part (ses Belege) et
  // écrit par app_state_eigen_schreiben. L'entrée d'un autre, il ne la voit plus : la poser
  // reste refusé (trg_15) ; la « retirer » ou tout remplacer ne l'atteint pas — elle reste.
  it("le Beleg d'un autre : refusé en ajout ; hors de sa vue, il ne se retire pas", async () => {
    const fremd = (await lesen(db, K)).value["bl-b"];
    expect(Object.keys((await eigenLesen(db, "anna", K)).value), "sa part : ses Belege").toEqual(["bl-a"]);
    nein(await aendern(db, "anna", K, (z) => ({ ...z, "bl-b": { baustelleKey: "KW43|0" } })));
    await aendern(db, "anna", K, (z) => { delete z["bl-b"]; return z; });
    expect((await lesen(db, K)).value["bl-b"]).toEqual(fremd);
  });
  it("Ganz-Ersetzen : l'entrée étrangère est intacte", async () => {
    const fremd = (await lesen(db, K)).value["bl-b"];
    await upsert(db, "anna", K, {});
    expect((await lesen(db, K)).value["bl-b"]).toEqual(fremd);
    ok(await aendern(db, "anna", K, (z) => ({ ...z, "bl-a": { ziele: [{ baustelleKey: "KW43|0" }], modus: "manuell", von: "Anna Arndt" } })));
    expect(Object.keys((await lesen(db, K)).value).sort()).toEqual(["bl-a", "bl-b"]);
  });
  it("la Dispo (Kraftstoff, LN) n'est pas jugée ici", async () => {
    ok(await aendern(db, "dispo", K, (z) => ({ ...z, "bl-b": { baustelleKey: "KW43|1", von: "Dispo" } })));
  });
});

describe("state:fuelreq", () => {
  // 27.10.2026 — le MA écrit cette clé par SA part (app_state_eigen_lesen /
  // _schreiben, 20261027040100) : la ligne lui est cachée, le REST direct ne
  // touche aucune ligne. trg_15 juge l'écriture du RPC ; un élément qu'il ne
  // voit pas, glissé dans sa valeur, est refusé (le merge du RPC ou trg_15).
  const K = "state:fuelreq";
  const fremd = (s, liste, e) => ({ ...s, [liste]: [...s[liste], e] });
  it("einreichen : sa demande passe ; au nom d'un autre, refusée", async () => {
    ok(await eigenAendern(db, "anna", K, (s) => ({ ...s, anfragen: [...s.anfragen, { id: "an-a2", maId: "anna-a", status: "eingereicht" }] })));
    nein(await eigenAendern(db, "anna", K, (s) => ({ ...s, anfragen: [...s.anfragen, { id: "an-x", maId: "bert-b", status: "eingereicht" }] })));
    nein(await eigenAendern(db, "anna", K, (s) => ({ ...s, anfragen: [...s.anfragen, { id: "an-y", maId: "anna-a", status: "freigegeben" }] })));
  });
  it("belegEinreichen : son Beleg + statut + mouvement passent", async () => {
    ok(await eigenAendern(db, "anna", K, (s) => ({
      ...s,
      belege: s.belege.map((b) => (b.id === "bl-a" ? { ...b, status: "eingereicht", belegBetrag: 45 } : b)),
      anfragen: s.anfragen.map((a) => (a.id === "an-a" ? { ...a, status: "beleg_erhalten" } : a)),
      bewegungen: [...s.bewegungen, { id: "bw-1", maId: "anna-a", betrag: -5, grund: "tankbeleg_differenz", refId: "bl-a" }],
    })));
    const v = (await lesen(db, K)).value;
    expect(v.belege.find((b) => b.id === "bl-b")).toEqual(FUEL.belege[1]);   // le Beleg de Bert, intact
  });
  // refusé (42501) OU sans effet : le merge du RPC ne reprend pas ce que le MA
  // ne voit pas ni ce qui n'est pas sa part — la valeur stockée ne bouge pas
  const wirkungslos = async (fn) => {
    const vor = (await lesen(db, K)).value;
    const r = await eigenAendern(db, "anna", K, fn);
    if (!r.ok) expect(r.code, r.message).toBe("42501");
    expect((await lesen(db, K)).value).toEqual(vor);
  };
  it("le Beleg d'un autre, son statut, l'argent : refusés ou sans effet", async () => {
    await wirkungslos((s) => fremd(s, "belege", { id: "bl-b", transaktionId: "tx-b", status: "eingereicht" }));
    await wirkungslos((s) => fremd(s, "anfragen", { id: "an-b", maId: "bert-b", name: "Bert Brandt", status: "beleg_erhalten" }));
    await wirkungslos((s) => ({ ...s, transaktionen: s.transaktionen.map((t) => ({ ...t, betrag: 999 })) }));
    nein(await eigenAendern(db, "anna", K, (s) => ({ ...s, bewegungen: [...s.bewegungen, { id: "bw-x", maId: "anna-a", betrag: 500, grund: "auszahlung" }] })));
  });
  it("le fil : son message (von ma) sur sa transaction ; pas sur celle d'un autre, pas au nom du gestionnaire", async () => {
    ok(await eigenAendern(db, "anna", K, (s) => ({ ...s, chats: [...s.chats, { id: "c1", transaktionId: "tx-a", von: "ma", text: "hi" }] })));
    nein(await eigenAendern(db, "anna", K, (s) => ({ ...s, chats: [...s.chats, { id: "c2", transaktionId: "tx-b", von: "ma", text: "x" }] })));
    nein(await eigenAendern(db, "anna", K, (s) => ({ ...s, chats: [...s.chats, { id: "c3", transaktionId: "tx-a", von: "kraftstoff", text: "ok" }] })));
  });
  it("Ganz-Ersetzen : refusé — par REST la ligne est hors de portée (0 ligne), par le RPC trg_15 refuse", async () => {
    const r = await upsert(db, "anna", K, { anfragen: [] });
    expect(r.ok).toBe(false);
    expect(["42501", "0ROWS"]).toContain(r.code);
    const rest = await aendern(db, "anna", K, (s) => ({ ...s, anfragen: [] }));
    expect(rest.ok).toBe(false);
    nein(await eigenAendern(db, "anna", K, (s) => ({ ...s, anfragen: [], transaktionen: [], belege: [] })));
    expect((await lesen(db, K)).value.anfragen.map((a) => a.id)).toEqual(expect.arrayContaining(["an-a", "an-b"]));
  });
});

describe("écran MA historique", () => {
  it("state:antraege : sa demande ; pas celle d'un autre", async () => {
    // 27.10.2026 — state:antraege est projetée (W4 RLS-Lesen 040770) : le MA écrit par la RPC, trg_15 juge.
    await setzen(db, "state:antraege", [{ id: "a1", name: "Bert Brandt", typ: "Urlaub" }]);
    ok(await eigenAendern(db, "anna", "state:antraege", (l) => [...l, { id: "a2", name: "Anna Arndt", typ: "Urlaub" }]));
    // r35 (20261029180600) : la demande d'un autre n'est plus dans SA vue — la
    // toucher ou la retirer ne change rien ; elle reste telle quelle en base.
    const a1 = { id: "a1", name: "Bert Brandt", typ: "Urlaub" };
    ok(await eigenAendern(db, "anna", "state:antraege", (l) => l.map((a) => (a.id === "a1" ? { ...a, status: "genehmigt" } : a))));
    ok(await eigenAendern(db, "anna", "state:antraege", (l) => l.filter((a) => a.id !== "a1")));
    expect((await lesen(db, "state:antraege")).value.find((a) => a.id === "a1")).toEqual(a1);
    nein(await eigenAendern(db, "anna", "state:antraege", (l) => [...l, { ...a1, status: "genehmigt" }]));
    // r35 : l'upsert aveugle ne remplace plus que SA vue — la demande de l'autre reste.
    await upsert(db, "anna", "state:antraege", []);
    expect((await lesen(db, "state:antraege")).value.find((a) => a.id === "a1")).toEqual(a1);
  });
  it("state:conf / conf2 : sa clé de semaine ; le rattrapage des clés au démarrage passe", async () => {
    await setzen(db, "state:conf", { "KW43_bert brandt": "2026-10-20", "KW42_Anna  Arndt": "2026-10-13" });
    ok(await aendern(db, "anna", "state:conf", (c) => ({ "KW43_bert brandt": c["KW43_bert brandt"], "KW42_anna arndt": "2026-10-13" })));
    // PS-01 (07.11.2026) : la v1 « semaine entière » suit conf2 — admise quand toutes ses Schichten sont vertes.
    nein(await aendern(db, "anna", "state:conf", (c) => ({ ...c, "KW43_anna arndt": "2026-10-21" })));
    await setzen(db, "state:conf2", { ...((await lesen(db, "state:conf2")) || {}).value, "KW43_anna arndt": { schichten: { "b0:t1:p0": { st: "bestaetigt" } } } });
    ok(await aendern(db, "anna", "state:conf", (c) => ({ ...c, "KW43_anna arndt": "2026-10-21" })));
    // DROITS-FUITES B1 (06.11.2026) : la clé d'un autre n'est plus dans sa vue (part « ma ») — la retirer
    // ne change rien ; l'écrire avec une autre valeur est refusé (trg_15).
    ok(await aendern(db, "anna", "state:conf", (c) => { delete c["KW43_bert brandt"]; return c; }));
    expect((await lesen(db, "state:conf")).value["KW43_bert brandt"]).toBe("2026-10-20");
    nein(await aendern(db, "anna", "state:conf", (c) => ({ ...c, "KW43_bert brandt": "2026-01-01" })));
    nein(await aendern(db, "anna", "state:conf2", (c) => ({ ...c, "KW43_bert brandt": { schichten: {} } }), {}));
    ok(await aendern(db, "anna", "state:conf2", (c) => ({ ...c, "KW43_anna arndt": { schichten: { "b0:t1:p0": { st: "ok" } } } }), {}));
  });
  it("state:msgs : son message ; la Dispo de son fil seulement rm ; rien chez un autre", async () => {
    await setzen(db, "state:msgs", [{ id: "m1", maId: "anna-a", from: "dispo", text: "Hallo", rm: false },
                                    { id: "m2", maId: "bert-b", from: "ma", text: "Bert" }]);
    ok(await aendern(db, "anna", "state:msgs", (l) => [...l.map((m) => (m.id === "m1" ? { ...m, rm: true } : m)),
      { id: "m3", maId: "anna-a", from: "ma", text: "Danke" }, { id: "bday-anna-a-2026", maId: "anna-a", from: "dispo", text: "🎂" }]));
    nein(await aendern(db, "anna", "state:msgs", (l) => l.map((m) => (m.id === "m1" ? { ...m, text: "gefälscht" } : m))));
    nein(await aendern(db, "anna", "state:msgs", (l) => [...l, { id: "m4", maId: "anna-a", from: "dispo", text: "Du bist befördert" }]));
    // r35 : le fil d'un autre n'est pas dans sa vue — le retirer ne change rien ;
    // l'écrire tel quel avec une autre valeur est refusé (trg_15).
    ok(await aendern(db, "anna", "state:msgs", (l) => l.filter((m) => m.id !== "m2")));
    expect((await lesen(db, "state:msgs")).value.find((m) => m.id === "m2")).toEqual({ id: "m2", maId: "bert-b", from: "ma", text: "Bert" });
    nein(await eigenAendern(db, "anna", "state:msgs", (l) => [...l, { id: "m2", maId: "bert-b", from: "ma", text: "gefälscht" }]));
  });
  it("state:qualis, state:verf : les siennes", async () => {
    await setzen(db, "state:qualis", [{ id: "q1", maId: "bert-b", name: "Schweißer" }]);
    ok(await aendern(db, "anna", "state:qualis", (l) => [...l, { id: "q2", maId: "anna-a", name: "Kran" }]));
    // DROITS-FUITES B1 : la qualification d'un autre n'est plus dans sa vue — la retirer ne change rien.
    ok(await aendern(db, "anna", "state:qualis", (l) => l.filter((x) => x.id !== "q1")));
    expect((await lesen(db, "state:qualis")).value.find((x) => x.id === "q1")).toEqual({ id: "q1", maId: "bert-b", name: "Schweißer" });
    nein(await aendern(db, "anna", "state:qualis", (l) => [...l, { id: "q1", maId: "bert-b", name: "gefälscht" }]));
    ok(await aendern(db, "anna", "state:verf", (v) => ({ ...v, "anna-a": { "2026-10-22": "nein" } }), {}));
    nein(await aendern(db, "anna", "state:verf", (v) => ({ ...v, "bert-b": { "2026-10-22": "nein" } }), {}));
  });
  it("state:ist, state:psaq : sa cellule ; celle d'un collègue du même bloc, non", async () => {
    ok(await aendern(db, "anna", "state:ist", (m) => ({ ...m, "KW43_0_1_0": { von: "07:00", bis: "15:00" } }), {}));
    nein(await aendern(db, "anna", "state:ist", (m) => ({ ...m, "KW43_0_1_1": { von: "07:00", bis: "23:00" } }), {}));
    ok(await aendern(db, "anna", "state:psaq", (m) => ({ ...m, "KW43_0_1_0": { ts: "x", name: "Anna Arndt" } }), {}));
    nein(await aendern(db, "anna", "state:psaq", (m) => ({ ...m, "KW43_1_1_0": { ts: "x" } }), {}));
  });
  it("state:anwesen, state:ln : son Block-Tag (l'équipe, Sakra) ; pas un autre bloc", async () => {
    ok(await aendern(db, "anna", "state:anwesen", (m) => ({ ...m, "KW43_0_1_1": { st: "anwesend", name: "Anna Arndt", von: "sakra" } }), {}));
    nein(await aendern(db, "anna", "state:anwesen", (m) => ({ ...m, "KW43_1_1_0": { st: "abwesend" } }), {}));
    ok(await aendern(db, "anna", "state:ln", (m) => ({ ...m, "KW43|0|1": { st: "hochgeladen", wer: "Anna Arndt", fileId: "f-ln" } }), {}));
    nein(await aendern(db, "anna", "state:ln", (m) => ({ ...m, "KW43|1|1": { st: "hochgeladen", wer: "Anna Arndt" } }), {}));
  });
  it("plan:week : la quantité de son bloc est prise, le reste de la semaine reste celui de la base", async () => {
    ok(await aendern(db, "anna", "plan:week:KW43", (w) => {
      w.blocks[0].m[0][2] = 7;           // son bloc
      w.blocks[0].a = "Umbenannt";       // bruit/forgerie : ignoré
      return w;
    }));
    const w = (await lesen(db, "plan:week:KW43")).value;
    expect(w.blocks[0].m[0][2]).toBe(7);
    expect(w.blocks[0].a).toBe("Baustelle A");
    // r35 : le bloc 1 est vide dans sa vue (pas son Block-Tag) ; y poser du matériel reste refusé.
    const fremdM = (await lesen(db, "plan:week:KW43")).value.blocks[1].m;
    nein(await aendern(db, "anna", "plan:week:KW43", (x) => { x.blocks[1].m = fremdM.map((m, i) => (i ? m : [m[0], m[1], 99, ...m.slice(3)])); return x; }));
    nein(await upsert(db, "anna", "plan:week:KW43", { tag: "KW43", blocks: [] }));
    nein(await aendern(db, "anna", "plan:week:KW44", () => WOCHE));
  });
  it("app:stammdaten : ses six champs passent, le reste du blob reste celui de la base", async () => {
    // 27.10.2026 — app:stammdaten est projetée (W4 RLS-Lesen 040750) : le MA écrit par la RPC, trg_15 juge.
    ok(await eigenAendern(db, "anna", "app:stammdaten", (sd) => ({
      ...sd, firma: "Gefälscht", verbrauch: 8,
      mitarbeiter: [...sd.mitarbeiter].reverse().map((m) => (m.id === "anna-a" ? { ...m, tel: "0170", notfallName: "Mama" } : m)),
    })));
    const sd = (await lesen(db, "app:stammdaten")).value;
    expect(sd.firma).toBe("Josan");
    expect(sd.mitarbeiter.map((m) => m.id)).toEqual(["anna-a", "bert-b"]);
    expect(sd.mitarbeiter[0]).toMatchObject({ tel: "0170", notfallName: "Mama" });
    nein(await eigenAendern(db, "anna", "app:stammdaten", (x) => ({ ...x, mitarbeiter: x.mitarbeiter.map((m) => (m.id === "bert-b" ? { ...m, tel: "666" } : m)) })));
    nein(await eigenAendern(db, "anna", "app:stammdaten", (x) => ({ ...x, mitarbeiter: x.mitarbeiter.map((m) => (m.id === "anna-a" ? { ...m, name: "Chefin" } : m)) })));
    nein(await upsert(db, "anna", "app:stammdaten", { mitarbeiter: [] }));
  });
  it("foto: et file: : les siens", async () => {
    ok(await schreiben(db, "anna", "foto:anna-a", "data:image/png;base64,AA"));
    nein(await schreiben(db, "anna", "foto:bert-b", "data:image/png;base64,AA"));
    await setzen(db, "file:fremd", { name: "Vertrag.pdf", data: "x" });
    ok(await schreiben(db, "anna", "file:neu-a", { name: "ln.pdf", data: "y" }));
    ok(await schreiben(db, "anna", "file:neu-a", null));
    verweigert(await schreiben(db, "anna", "file:fremd", null));
    // un fichier déposé avant la migration, désigné par SON LN : il peut le vider (App.jsx:21078)
    await setzen(db, "file:f-ln", { name: "alt.pdf", data: "z" });
    ok(await schreiben(db, "anna", "file:f-ln", null));
  });
});

describe("cloche, journal, chat", () => {
  it("state:notifstatus : son espace ; chez un autre seulement l'oubli", async () => {
    await setzen(db, "state:notifstatus", { "ma:bert-b": { n1: { g: "t" } }, "dispo:chefin": { n2: { g: "t" } } });
    ok(await aendern(db, "anna", "state:notifstatus", (s) => ({ ...s, "ma:anna-a": { n3: { g: "t" } } })));
    // KV-DROITS A10 (07.11.2026, 20261108100300) : la MA ne lit plus que SA sous-carte — l'espace d'autrui
    // n'est plus dans sa part ; son écriture le laisse intact (l'« oubli » chez autrui ne passe plus par elle).
    ok(await aendern(db, "anna", "state:notifstatus", (s) => { expect(Object.keys(s)).toEqual(["ma:anna-a"]); return s; }));
    expect(Object.keys((await lesen(db, "state:notifstatus")).value).sort()).toEqual(["dispo:chefin", "ma:anna-a", "ma:bert-b"]);
    nein(await aendern(db, "anna", "state:notifstatus", (s) => ({ ...s, "ma:bert-b": { n1: { g: "t", b: "t" } } })));
  });
  it("state:notifv2 : émettre ; retirer ceux de ses gestes ; pas les autres", async () => {
    await setzen(db, "state:notifv2", [{ id: "beleg-fehlt:bl-a", an: "ma:anna-a" }, { id: "antrag:a2", an: "dispo:chefin" },
                                       { id: "lohn-x", an: "dispo:lohn", titel: "Lohn" }]);
    ok(await aendern(db, "anna", "state:notifv2", (l) => [...l.filter((n) => n.id !== "antrag:a2"), { id: "nx-1", an: "dispo", titel: "Neu" }]));
    nein(await aendern(db, "anna", "state:notifv2", (l) => l.filter((n) => n.id !== "lohn-x")));
    nein(await aendern(db, "anna", "state:notifv2", (l) => l.map((n) => (n.id === "lohn-x" ? { ...n, titel: "gefälscht" } : n))));
  });
  it("state:eventlog : ajouter ; pas réécrire ni retirer au milieu", async () => {
    await setzen(db, "state:eventlog", [{ id: "e1", ts: "2026-10-26" }, { id: "e2", ts: "2026-10-27" }]);
    if (await s1Ein()) {
      // S1 : verlauf = tables — le MA écrit le journal par verlauf_anhaengen ; le KV du journal lui est fermé.
      verweigert(await aendern(db, "anna", "state:eventlog", (l) => [...l, { id: "e3", ts: "2026-10-27", akteur: "Anna Arndt" }]));
      return;
    }
    ok(await aendern(db, "anna", "state:eventlog", (l) => [...l, { id: "e3", ts: "2026-10-27", akteur: "Anna Arndt" }]));
    ok(await aendern(db, "anna", "state:eventlog", (l) => l.slice(1)));   // rotation : la plus ancienne part
    nein(await aendern(db, "anna", "state:eventlog", (l) => l.filter((e) => e.id !== "e3")));
    nein(await aendern(db, "anna", "state:eventlog", (l) => l.map((e) => (e.id === "e2" ? { ...e, akteur: "x" } : e))));
  });
  it("chat:konv : son message ; sur ceux d'autrui seulement sa lecture", async () => {
    const K = "chat:konv:s_kw43_b0_t1";
    await setzen(db, K, { messages: [{ id: "c-1", vonId: "bert-b", text: "Hallo", gelesenVon: [] }], archiviertAm: "2026-10-01" });
    ok(await aendern(db, "anna", K, (k) => ({
      messages: [...k.messages.map((m) => ({ ...m, gelesenVon: [...m.gelesenVon, "anna-a"] })), { id: "c-2", vonId: "anna-a", text: "Hi", gelesenVon: [] }],
    })));
    nein(await aendern(db, "anna", K, (k) => ({ ...k, messages: k.messages.map((m) => (m.id === "c-1" ? { ...m, text: "" } : m)) })));
    nein(await aendern(db, "anna", K, (k) => ({ ...k, messages: k.messages.map((m) => (m.id === "c-1" ? { ...m, gelesenVon: ["bert-b"] } : m)) })));
  });
});

describe("modules MA", () => {
  it("state:sonstige_antraege : déposer, retirer le sien, répondre au Tausch qui le vise", async () => {
    await setzen(db, "state:sonstige_antraege", { antraege: [
      { id: "s1", mitarbeiterId: "bert-b", zielMitarbeiterId: "anna-a", typ: "tausch", status: "kollege" },
      { id: "s2", mitarbeiterId: "bert-b", typ: "vorschuss", status: "beantragt" }], checkins: [] });
    const K = "state:sonstige_antraege";
    // 27.10.2026 — projetée (W4 RLS-Lesen 040770) : le MA écrit par la RPC ; le Vorschuss de Bert ne lui arrive plus.
    ok(await eigenAendern(db, "anna", K, (s) => ({ ...s, antraege: [...s.antraege, { id: "s3", mitarbeiterId: "anna-a", typ: "vorschuss", status: "beantragt" }] })));
    ok(await eigenAendern(db, "anna", K, (s) => ({ ...s, antraege: s.antraege.map((a) => (a.id === "s1" ? { ...a, status: "beantragt", kollegeAntwort: "ja" } : a)) })));
    ok(await eigenAendern(db, "anna", K, (s) => ({ ...s, antraege: s.antraege.map((a) => (a.id === "s3" ? { ...a, status: "entfallen" } : a)) })));
    expect((await eigenLesen(db, "anna", K)).value.antraege.map((a) => a.id)).not.toContain("s2");
    // une entrée qu'il ne voit pas garde la valeur du serveur (app_state_eigen_mischen ①)
    await eigenAendern(db, "anna", K, (s) => ({ ...s, antraege: [...s.antraege, { id: "s2", mitarbeiterId: "bert-b", typ: "vorschuss", status: "genehmigt" }] }));
    expect((await lesen(db, K)).value.antraege.find((a) => a.id === "s2").status).toBe("beantragt");
    nein(await eigenAendern(db, "anna", K, (s) => ({ ...s, antraege: s.antraege.map((a) => (a.id === "s3" ? { ...a, status: "genehmigt" } : a)) })));
  });
  it("state:fuhrpark : prendre un véhicule à son nom ; pas pour un autre", async () => {
    const K = "state:fuhrpark";
    await setzen(db, K, { fahrzeuge: [{ id: "fz1", mitarbeiterId: null }], zuordnungen: [], protokolle: [] });
    // par SA part (app_state_eigen_schreiben), comme pour state:fuelreq
    ok(await eigenAendern(db, "anna", K, (f) => ({ ...f, fahrzeuge: [{ id: "fz1", mitarbeiterId: "anna-a" }],
      zuordnungen: [{ id: "z1", fahrzeugId: "fz1", mitarbeiterId: "anna-a" }], protokolle: [{ id: "p1", maId: "anna-a", art: "uebernahme", unterschriftId: "sig-p1" }] })));   // audit L6 (30.11) : un PV neuf porte sa signature (20261130160000 refuse le PV sans Unterschrift)
    nein(await eigenAendern(db, "anna", K, (f) => ({ ...f, fahrzeuge: [{ id: "fz1", mitarbeiterId: "bert-b" }] })));
  });
  it("state:material : sa sortie ; l'inventaire non", async () => {
    const K = "state:material";
    await setzen(db, K, { inventar: [{ id: "i1", bestand: 10 }], bewegungen: [], audit: [] });
    ok(await aendern(db, "anna", K, (m) => ({ ...m, bewegungen: [{ id: "b1", typ: "ausgabe", empfaengerId: "anna-a", wer: "Anna Arndt" }], audit: [{ id: "au1", aktion: "material_nicht_erhalten_gemeldet", wer: "Anna Arndt" }] })));   // KV-DROITS (20261108100100) : une ligne de journal porte son auteur
    nein(await aendern(db, "anna", K, (m) => ({ ...m, inventar: [{ id: "i1", bestand: 999 }] })));
    nein(await aendern(db, "anna", K, (m) => ({ ...m, bewegungen: [...m.bewegungen, { id: "b2", typ: "ausgabe", empfaengerId: "bert-b", wer: "Bert Brandt" }] })));
  });
  it("state:dokumente : sa signature est reportée ; le reste reste celui de la base", async () => {
    const K = "state:dokumente";
    await setzen(db, K, [{ id: "d1", titel: "LN", zustand: "offen", unterschriften: [], umlauf: [] },
                         { id: "d2", titel: "Vertrag Bert", zustand: "offen", unterschriften: [] }]);
    ok(await aendern(db, "anna", K, (l) => l.map((d) => (d.id === "d1"
      ? { ...d, titel: "gefälscht", unterschriften: [{ zone: "z1", maId: "anna-a", name: "Anna Arndt" }], zustand: "unterschrieben", geaendertAm: "t" }
      : { ...d, zustand: "storniert" }))));
    const docs = (await lesen(db, K)).value;
    expect(docs[0]).toMatchObject({ titel: "LN", zustand: "unterschrieben", unterschriften: [{ maId: "anna-a" }] });
    expect(docs[1].zustand).toBe("offen");
    nein(await upsert(db, "anna", K, []));
  });
});

describe("state:nichtkonformitaeten (correction phase 2)", () => {
  it("signaler ; répondre à SA question ; pas à celle d'un autre ; pas bewerten", async () => {
    const K = "state:nichtkonformitaeten";
    await setzen(db, K, [{ id: "NK-1", erklaerungen: [
      { id: "NK-1-E01", name: "Anna Arndt", maId: "anna-a", antwort: null },
      { id: "NK-1-E02", name: "Bert Brandt", maId: "bert-b", antwort: null }] }]);
    ok(await aendern(db, "anna", K, (l) => [...l, { id: "NK-2", erfasstVon: "Anna Arndt", erfasstRolle: "mitarbeiter" }]));
    ok(await aendern(db, "anna", K, (l) => l.map((n) => (n.id !== "NK-1" ? n : { ...n,
      erklaerungen: n.erklaerungen.map((e) => (e.maId === "anna-a" ? { ...e, antwort: "Stau", antwortAm: "t" } : e)) }))));
    // KV-DROITS A10 (20261108100300) : la question de Bert n'est plus dans sa part — elle la FORGE (même id) : refusée.
    nein(await aendern(db, "anna", K, (l) => l.map((n) => (n.id !== "NK-1" ? n : { ...n,
      erklaerungen: [...n.erklaerungen, { id: "NK-1-E02", name: "Bert Brandt", maId: "bert-b", antwort: "x" }] }))));
    nein(await aendern(db, "anna", K, (l) => l.map((n) => ({ ...n, bewertung: "gering" }))));
  });
});

describe("garde-fous généraux", () => {
  it("une clé sans règle est refusée au MA, pas à la Dispo", async () => {
    nein(await schreiben(db, "anna", "state:projekte", [{ id: "p" }]));
    ok(await schreiben(db, "dispo", "state:hinweise", { x: 1 }));
  });
  it("la version ne saute pas (CAS de tous les postes)", async () => {
    // DROITS-FUITES B1 (06.11.2026) : state:verf est cachée au MA (part « ma ») ; la garde se prouve
    // sur une clé qu'il lit et écrit encore.
    // KV-DROITS A10 (07.11.2026) : state:notifstatus aussi (part « ma ») — state:notifv2, lue et écrite.
    if (!(await lesen(db, "state:notifv2"))) await setzen(db, "state:notifv2", []);
    const vor = await lesen(db, "state:notifv2");
    let fehler = null;
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U.anna, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { await db.query("update public.app_state set version = 999999 where key = 'state:notifv2'"); } catch (e) { fehler = e; }
    finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
    expect(fehler && fehler.code).toBe("42501");
    expect((await lesen(db, "state:notifv2")).version).toBe(vor.version);
  });
  it("leviers : la règle éteinte, puis la garde entière", async () => {
    await q("update public.app_state_ma_schreibregel set scharf = false where muster = 'state:qualis'");
    ok(await upsert(db, "anna", "state:qualis", []));
    await q("update public.app_state_ma_schreibregel set scharf = true where muster = 'state:qualis'");
    await q("update public.app_state_ma_schalter set unbekannt_sperren = false");
    // 27.10.2026 — state:projekte n'est plus lisible au MA (W4 RLS-Lesen 040780) : une autre clé sans règle.
    ok(await schreiben(db, "anna", "state:hinweise", [{ id: "p" }]));
    await q("update public.app_state_ma_schalter set unbekannt_sperren = true, scharf = false");
    ok(await upsert(db, "anna", "state:tankbelegzuordnung", {}));
    await q("update public.app_state_ma_schalter set scharf = true");
  });
});

describe("ROUGE sans la migration", () => {
  it("le MA remplace la carte entière de state:tankbelegzuordnung", async () => {
    const roh = await baseAufbauen({ ohne: [MIGRATION, "20261107132500_notation_ma_vorschlag_server_barem.sql", "20261027050000_w4_rls_schreiben_teilrechte.sql", "20261027110100_w4_ma_dokumentregister.sql", ...R32_MIGRATIONEN, EXT20_MIGRATION, "20261101566100_r3638_dokumente_ma_beteiligt.sql", "20261103160000_kraftstoff_lesematrix_luecken.sql"] });   // 03.11.2026 : + 160000 (cache la ligne au MA : sans elle, le rouge d'avant reste mesurable). 02.11.2026 : + 566100 (r363.8, ruft app_state_ma_namensschluessel der Phase 1 auf — gleiche Lage wie EXT-20). 28.10.2026 : + EXT-20 (dépend de la phase 1, voir _ma-schreiben.js) — l'assertion ne change pas
    try {
      await setzen(roh, "state:tankbelegzuordnung", { "bl-b": { baustelleKey: "KW43|1" } });
      expect((await upsert(roh, "anna", "state:tankbelegzuordnung", {})).ok).toBe(true);
      expect((await lesen(roh, "state:tankbelegzuordnung")).value).toEqual({});
    } finally { await roh.close(); }
  }, 300000);
});
