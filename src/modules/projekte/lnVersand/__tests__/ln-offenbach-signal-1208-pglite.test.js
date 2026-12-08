// ============================================================
//  M3-LN (08.12.2026) — LN Offenbach : la cloche du retour signé et le SIGNAL de sa confirmation, au serveur.
//  Migration 20261208003400_ln_offenbach_signal.sql, clé read_from["ln:offenbach_signal_1208"] (absente = AUS).
//   ① AUS (absente, « AN », « aus ») : le monde avec la migration = le monde SANS elle (mêmes cloches, mêmes retours) ;
//   ② AN, ARRIVÉE (ln_mail_eingang_ablegen, l'appel de la fonction de bord ln-mail) : une cloche « Rücklauf eingegangen —
//     zuordnen » vers dispo:lnb (lnb + master), une seule par retour, même si la boîte est relue ;
//   ③ AN, CONFIRMATION (ln_mail_eingang_erledigen « bestaetigt », le geste de LnVersandSchirm après dokumentAblage.rueckgabe) :
//     le fait glocke:ln_ruecklauf_bestaetigt (objet « ln-ruecklauf-ok:<LN> »), la cloche d'arrivée retirée ; « verworfen » :
//     retirée, aucun fait ;
//   ④ le fait est lu par le jumeau : tagesbericht_netz_lage (glocken) et netz_motor_fakt_da ;
//   ⑤ l'inverse : refuse 55000 sous la clé ; AUS, il rend la base ;
//   ⑥ la migration : aucun DELETE, aucune table de paie, aucun droit neuf hors service ;
//   ⑦ le filet « LN der KW noch nicht erzeugt » (ln_offenbach_ln_fehlt_pruefen, tic du lundi avant ln-mail 08:00) : projet Büro
//      actif × Kasten planifié de la semaine écoulée × jour sans LN né → une cloche vers dispo:lnb ET dispo:chefin qui nomme le
//      projet, la KW et le chantier ; Ausfall, projet Standard ou archivé : rien ; relancé : rien de neuf ; LN né depuis :
//      retirée ; AUS (l'une des deux clés) : rien lu.
//  Monde = toutes les migrations + seed + droits de PRODUCTION (droits-fuites/_basis.js). DONNÉES INVENTÉES (@example.com).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../../../../__tests__/droits-fuites/_basis.js";

const MIG = "20261208003400_ln_offenbach_signal.sql";
const SCHALTER = "ln:offenbach_signal_1208";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
let W; let B;   // W : toutes les migrations ; B : la base (sans MIG)

const q = async (db, sql, p) => (await db.query(sql, p)).rows;
async function probe(db, fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
async function als(db, wer, fn) {
  await db.exec("savepoint s1208");
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let r;
  try { r = await fn(); await db.exec("reset role"); }
  catch (e) { await db.exec("rollback to savepoint s1208"); await db.exec("reset role"); r = e.code || String(e.message || e); }
  await db.query("select set_config('request.jwt.claims', '', false)");
  return r;
}
const karte = (db, werte) => q(db, `insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`, [JSON.stringify(werte)]);
const PDF = "JVBERi0xLjQKJWJhbmMK";
const ablegen = (db, graph, { nummern = ["F-2026-0001"], dok = "lnf1", unbekannt = false, name = "ln.pdf" } = {}) => q(db,
  `select public.ln_mail_eingang_ablegen('z1@example.com', $1, $2, $3, null, $4::text[], $5, $6, '2026-12-21T08:00:00Z', $7) id`,
  [graph, name, PDF, nummern, dok, dok ? "dateiname" : null, unbekannt]).then((r) => r[0].id);
const erledigen = (db, id, status, dok = null) => als(db, "lnb", () => q(db, "select public.ln_mail_eingang_erledigen($1, $2, $3)", [id, status, dok]));
const glocken = (db) => q(db, `select n.typ, n.an, n.titel, n.text, n.prioritaet::text p, n.quelle_id, n.ziel, n.zurueckgezogen_am is not null weg, p.drole
  from public.notifications n join public.profiles p on p.id = n.empfaenger_id where n.typ like 'ln_ruecklauf%' order by n.typ, n.quelle_id, p.drole`);

async function vorbereiten(db) {
  await q(db, `insert into public.role_permissions (rolle, permission) values ('ln_manager', 'sonder.ln_mail_senden') on conflict do nothing`);
  await karte(db, { "ln:mail_ms_1203": "an" });
}

beforeAll(async () => {
  [W, B] = await Promise.all([basisAufbauen(), basisAufbauen({ ohne: [MIG] })]);
  await vorbereiten(W); await vorbereiten(B);
}, 1_800_000);
afterAll(async () => { await W?.close(); await B?.close(); });

/** Le même scénario dans un monde : arrivée de deux retours (l'un relu), confirmation de l'un, rejet de l'autre. */
async function szenario(db) {
  const a = await ablegen(db, "g-1");
  const doppelt = await ablegen(db, "g-1");
  const b = await ablegen(db, "g-2", { nummern: [], dok: null, unbekannt: true, name: "scan.pdf" });
  const r1 = await erledigen(db, a, "bestaetigt", "lnf1");
  const r2 = await erledigen(db, b, "verworfen");
  const eingang = await q(db, "select id, postfach, graph_id, anhang_name, nummern, dok_id, via, status, absender_unbekannt from public.ln_mail_eingang order by id");
  return { a, b, doppelt, r1, r2, eingang, glocken: await glocken(db), alle: (await q(db, "select count(*)::int n from public.notifications"))[0].n };
}

describe("① AUS : le monde avec la migration = la base", () => {
  for (const wert of [undefined, "AN", "aus", "true"]) {
    it(`clé ${wert === undefined ? "absente" : JSON.stringify(wert)} : mêmes retours, aucune cloche, aucun fait`, async () => {
      const lauf = (db) => probe(db, async () => { if (wert !== undefined) await karte(db, { [SCHALTER]: wert }); return szenario(db); });
      const [w, b] = [await lauf(W), await lauf(B)];
      expect(w.r1).toEqual(b.r1); expect(w.r2).toEqual(b.r2);
      expect(w.eingang).toEqual(b.eingang);
      expect(w.glocken).toEqual([]); expect(b.glocken).toEqual([]);
      expect(w.alle).toBe(b.alle);
    });
  }
});

describe("② AN : la cloche de l'arrivée", () => {
  it("un retour lu = une cloche « Rücklauf eingegangen — zuordnen » vers dispo:lnb (lnb + master), une seule même relu", async () => {
    const r = await probe(W, async () => {
      await karte(W, { [SCHALTER]: "an" });
      const a = await ablegen(W, "g-1");
      const nochmal = await ablegen(W, "g-1");
      return { a, nochmal, g: await glocken(W) };
    });
    expect(r.nochmal).toBeNull();
    expect(r.g.map((x) => x.drole)).toEqual(["lnb", "master"]);
    for (const x of r.g) {
      expect(x).toMatchObject({ typ: "ln_ruecklauf_eingegangen", an: "dispo:lnb", titel: "Rücklauf eingegangen — zuordnen", p: "wichtig",
        quelle_id: `ln-ruecklauf-eingang:${r.a}`, weg: false });
      expect(x.ziel).toEqual({ view: "projekte", bereich: "lnversand" });
      expect(x.text).toContain("F-2026-0001");
      expect(x.text).toContain("Zuordnung vorgeschlagen");
    }
  });
  it("sans numéro ni rattachement, expéditeur inconnu : la cloche le dit (et ne contient aucune adresse)", async () => {
    const g = await probe(W, async () => {
      await karte(W, { [SCHALTER]: "an" });
      await ablegen(W, "g-2", { nummern: [], dok: null, unbekannt: true, name: "scan.pdf" });
      return glocken(W);
    });
    expect(g.length).toBe(2);
    expect(g[0].text).toContain("Anhang ohne Nummer");   // revue 08.12 (5) : jamais le nom de la pièce
    expect(g[0].text).not.toContain("scan.pdf");
    expect(g[0].text).toContain("bitte zuordnen");
    expect(g[0].text).toContain("Absender unbekannt");
    expect(g[0].text).not.toMatch(/@/);
  });
  it("base (sans la migration), clé AN : aucune cloche — la lacune de l'audit du 07.12", async () => {
    const g = await probe(B, async () => { await karte(B, { [SCHALTER]: "an" }); await ablegen(B, "g-1"); return glocken(B); });
    expect(g).toEqual([]);
  });
});

describe("③ AN : le signal de la confirmation", () => {
  it("« bestaetigt » : le fait ln_ruecklauf_bestaetigt (objet ln-ruecklauf-ok:<LN>) ; la cloche d'arrivée est retirée", async () => {
    const r = await probe(W, async () => {
      await karte(W, { [SCHALTER]: "an" });
      const a = await ablegen(W, "g-1");
      const e = await erledigen(W, a, "bestaetigt", "lnf1");
      return { a, e, g: await glocken(W) };
    });
    expect(Array.isArray(r.e)).toBe(true);
    const ok = r.g.filter((x) => x.typ === "ln_ruecklauf_bestaetigt");
    expect(ok.map((x) => x.drole)).toEqual(["lnb", "master"]);
    for (const x of ok) {
      expect(x).toMatchObject({ an: "dispo:lnb", quelle_id: "ln-ruecklauf-ok:lnf1", p: "info", weg: false });
      expect(x.titel).toBe("Rücklauf bestätigt — LN zur Abrechnung");
      expect(x.text).toContain("F-2026-0001");
    }
    const ein = r.g.filter((x) => x.typ === "ln_ruecklauf_eingegangen");
    expect(ein.length).toBe(2);
    expect(ein.every((x) => x.weg)).toBe(true);
  });
  it("« verworfen » : la cloche d'arrivée est retirée, aucun fait", async () => {
    const g = await probe(W, async () => {
      await karte(W, { [SCHALTER]: "an" });
      const a = await ablegen(W, "g-1");
      await erledigen(W, a, "verworfen");
      return glocken(W);
    });
    expect(g.filter((x) => x.typ === "ln_ruecklauf_bestaetigt")).toEqual([]);
    expect(g.filter((x) => x.typ === "ln_ruecklauf_eingegangen").every((x) => x.weg)).toBe(true);
  });
  it("le droit du geste reste celui d'hier : un profil sans sonder.ln_mail_senden est refusé (42501), aucun fait", async () => {
    const r = await probe(W, async () => {
      await karte(W, { [SCHALTER]: "an" });
      const a = await ablegen(W, "g-1");
      const e = await als(W, "einsatzleiter", () => q(W, "select public.ln_mail_eingang_erledigen($1, 'bestaetigt', 'lnf1')", [a]));
      return { e, g: await glocken(W) };
    });
    expect(r.e).toBe("42501");
    expect(r.g.filter((x) => x.typ === "ln_ruecklauf_bestaetigt")).toEqual([]);
  });
  it("base (sans la migration), clé AN : la confirmation n'émet rien — la lacune de l'audit du 07.12", async () => {
    const g = await probe(B, async () => {
      await karte(B, { [SCHALTER]: "an" });
      const a = await ablegen(B, "g-1");
      await erledigen(B, a, "bestaetigt", "lnf1");
      return glocken(B);
    });
    expect(g).toEqual([]);
  });
});

describe("④ le fait est lu par le jumeau", () => {
  it("tagesbericht_netz_lage le rend (type + objet seulement) ; netz_motor_fakt_da le voit", async () => {
    const r = await probe(W, async () => {
      await karte(W, { [SCHALTER]: "an", "tagesbericht:netz": "an" });
      const a = await ablegen(W, "g-1");
      await erledigen(W, a, "bestaetigt", "lnf1");
      const lage = (await q(W, "select public.tagesbericht_netz_lage(now() + interval '1 minute') l"))[0].l;
      const da = (await q(W, "select public.netz_motor_fakt_da('glocke:ln_ruecklauf_bestaetigt', 'ln_ruecklauf_bestaetigt:ln-ruecklauf-ok:lnf1', '{}'::jsonb) d"))[0].d;
      const fremd = (await q(W, "select public.netz_motor_fakt_da('glocke:ln_ruecklauf_bestaetigt', 'ln_ruecklauf_bestaetigt:ln-ruecklauf-ok:lnf9', '{}'::jsonb) d"))[0].d;
      return { lage, da, fremd };
    });
    expect(r.lage.glocken).toContainEqual({ typ: "ln_ruecklauf_bestaetigt", objekt: "ln-ruecklauf-ok:lnf1" });
    expect(r.da).toBe(true);
    expect(r.fremd).toBe(false);
  });
});

describe("⑤ l'inverse", () => {
  const INV = () => lies("supabase/rollback/20261208003400_ln_offenbach_signal_inverse.sql");
  it("clé AN : refuse 55000, rien ne tombe", async () => {
    const r = await probe(W, async () => {
      await karte(W, { [SCHALTER]: "an" });
      await W.exec("savepoint inv");
      let code = "ok"; try { await W.exec(INV()); } catch (e) { code = e.code; }
      await W.exec("rollback to savepoint inv");
      const n = (await q(W, "select count(*)::int n from pg_trigger where tgname like 'trg_ln_mail_eingang_signal%'"))[0].n;
      return { code, n };
    });
    expect(r.code).toBe("55000");
    expect(r.n).toBe(2);
  });
  it("clé AUS : les deux déclencheurs et les sept fonctions tombent ; clé AN ensuite : rien ne sonne (= base) ; rejouable", async () => {
    const r = await probe(W, async () => {
      await W.exec(INV()); await W.exec(INV());
      const n = (await q(W, "select count(*)::int n from pg_trigger where tgname like 'trg_ln_mail_eingang_signal%'"))[0].n;
      const f = (await q(W, "select count(*)::int n from pg_proc where proname in ('ln_offenbach_signal_an', 'ln_offenbach_signal_glocke', 'ln_mail_eingang_signal_trg', 'ln_offenbach_ln_fehlt_pruefen', 'ln_offenbach_ln_fehlt_ticken', 'ln_offenbach_ln_fehlt_kaesten', 'ln_offenbach_js_clean')"))[0].n;
      await karte(W, { [SCHALTER]: "an" });
      const a = await ablegen(W, "g-1");
      await erledigen(W, a, "bestaetigt", "lnf1");
      return { n, f, g: await glocken(W) };
    });
    expect(r).toEqual({ n: 0, f: 0, g: [] });
  });
});

describe("⑥ la migration", () => {
  it("aucun DELETE, aucune table de paie, aucun grant à authenticated/anon ; la clé est lue, seul « an » allume", () => {
    const code = lies(`supabase/migrations/${MIG}`).split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
    expect(code).not.toMatch(/\bdelete\b/i);
    expect(code).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel/i);
    expect(code).not.toMatch(/grant [^;]* to [^;]*(authenticated|anon)/i);
    expect(code).toContain(`'${SCHALTER}'`);
    expect(code).toMatch(/= 'an'/);
  });
});

describe("⑦ le filet « LN der KW noch nicht erzeugt »", () => {
  // DONNÉES FICTIVES (revue 08.12 (6)) : aucun vrai numéro de projet, chantier ni client.
  const J = (x) => JSON.stringify(x);
  // une journée compacte (packWeek) : 0 uhrzeit · 1 kunde · 2 anr · 6 status · 10 Projekt-Nr. ; une ligne d'Einsatz : [funktion, gemeldet, abgerechnet, auto]
  const tag = (pnr, status = "") => ["07:00-16:00", "Musterkunde", "", "", "", "", status, "", "", "", pnr, "", ""];
  const leer = () => ["", "", "", "", "", "", "", "", "", "", "", "", ""];
  const kasten = (titel, d, besetzt) => ({ a: "Musterweg 1", rn: "", t: Array.from({ length: 7 }, () => titel), d,
    p: [Array.from({ length: 7 }, (_, i) => (besetzt.includes(i) ? ["SiPo", "ma-fiktiv-1", "", false] : ["", "", "", false]))], m: [] });
  const P = (id, titel, pnr, mehr = {}) => ({ id, titel, kunde: "Musterkunde", pnr, anrs: [], ln_modus: "infrago_buero", ...mehr });
  const PROJEKTE = [P("proj-a", "Projekt Nord", "P-900001", { baustellen: ["Baustelle Alpha"] }), P("proj-b", "Projekt Süd", "P-900002"),
    P("proj-c", "Projekt West", "P-900003", { ln_modus: " infrago_buero " }),
    P("standard-1", "Standardprojekt", "P-STD", { ln_modus: null }), P("alt-1", "Altprojekt", "P-ALT", { archiviert: true })];
  // KW 51 : Kasten 0 (Alpha, projet A par le titre le lundi, par la Projekt-Nr. ensuite) : Mo–Mi besetzt, Do Ausfall besetzt (dû),
  // Fr Storniert besetzt (dispensé), Sa planifié SANS personne (ne compte pas) ; Kasten 1 projet B ; 2 Standard ; 3 archivé ; 4 projet C.
  const KW51 = { tag: "14.12-20.12.26", monday: "2026-12-14", blocks: [
    kasten("Baustelle Alpha", [tag(""), tag("P-900001"), tag("P-900001"), tag("P-900001", "Ausfall"), tag("P-900001", " storniert "), tag("P-900001"), leer()], [0, 1, 2, 3, 4]),
    kasten("Ort Beta", [tag("P-900002"), leer(), leer(), leer(), leer(), leer(), leer()], [0]),
    kasten("Ort Gamma", [tag("P-STD"), leer(), leer(), leer(), leer(), leer(), leer()], [0]),
    kasten("Ort Delta", [tag("P-ALT"), leer(), leer(), leer(), leer(), leer(), leer()], [0]),
    kasten("Ort Epsilon", [tag("P-900003"), leer(), leer(), leer(), leer(), leer(), leer()], [0]),
  ] };
  const KW1 = { tag: "04.01-10.01.27", monday: "2027-01-04", blocks: [kasten("Ort Zeta", [tag("P-900002"), leer(), leer(), leer(), leer(), leer(), leer()], [0])] };
  const ln = (id, projekt, von, bis, mehr = {}) => ({ id, vorlage: "LNW-INFRAGO", version: 1, variante: "infrago_buero", lnProjekt: projekt,
    zeitraum: { von, ...(bis ? { bis } : {}) }, zustand: "Entwurf", ...mehr });
  const DOKS = [
    // projet A : un LN HEBDOMADAIRE (von 14 bis 20) dont les einsatzTage couvrent Mo, Di — Mi et Do (Ausfall) restent dus
    ln("lna-w", "proj-a", "2026-12-14", "2026-12-20", { zeitraum: { von: "2026-12-14", bis: "2026-12-20", einsatzTage: ["2026-12-14", "2026-12-15"] } }),
    ln("lna-x", "proj-a", "2026-12-16", null, { zustand: "archiviert" }), ln("lna-p", "proj-a", "2026-12-16", null, { vorlage: "LNW-PAPIER" }),
    // projet B : un LN À CHEVAL sur deux semaines (10.12 → 16.12) couvre le lundi 14
    ln("lnb-2", "proj-b", "2026-12-10", "2026-12-16"),
  ];
  const setzen = (db, key, wert) => q(db, "insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, J(wert)]);
  async function welt(db, karteWerte, wochen = [KW51], doks = DOKS) {
    await karte(db, karteWerte);
    await setzen(db, "state:projekte", PROJEKTE);
    await setzen(db, "state:dokumente", doks);
    for (const w of wochen) {
      const r = await als(db, "chefin", async () => (await q(db, "select public.plan_woche_schreiben($1, $2::jsonb, null) r", [w.tag, J(w)]))[0].r);
      expect(r && r.ok !== false, J(r)).toBe(true);
    }
  }
  const pruefen = async (db, heute = "2026-12-21") => (await q(db, "select public.ln_offenbach_ln_fehlt_pruefen($1::date) r", [heute]))[0].r;
  const fehlt = (db) => q(db, `select n.typ, n.an, n.titel, n.text, n.prioritaet::text p, n.quelle_id, n.ziel, n.zurueckgezogen_am is not null weg, p.drole
    from public.notifications n join public.profiles p on p.id = n.empfaenger_id where n.typ = 'ln_kw_fehlt' order by n.quelle_id, p.drole`);
  const AN = { [SCHALTER]: "an", "ln:projekt_buero_1203": "an" };

  it("lundi 21.12 : LN hebdomadaire (einsatzTage) et LN à cheval couvrent ; le jour dû restant → LN-Management ET Leitung, projet + KW + chantier", async () => {
    const r = await probe(W, async () => { await welt(W, AN); return { r: await pruefen(W), g: await fehlt(W) }; });
    expect(r.r).toMatchObject({ kw: "2026-W51", kaesten: 2 });
    expect([...new Set(r.g.map((x) => x.quelle_id))]).toEqual(["ln-kw-fehlt:proj-a:2026-W51:b0", "ln-kw-fehlt:proj-c:2026-W51:b4"]);
    const a = r.g.filter((x) => x.quelle_id.includes("proj-a"));
    expect(a.map((x) => [x.drole, x.an])).toEqual([["chefin", "dispo:chefin"], ["lnb", "dispo:lnb"], ["master", "dispo:lnb"]]);
    for (const x of a) {
      expect(x).toMatchObject({ titel: "LN der KW 51 noch nicht erzeugt", p: "wichtig", weg: false });
      // Mi (hors einsatzTage) et Do (Ausfall : dû) ; Fr Storniert dispensé ; Sa sans personne ne compte pas
      expect(x.text).toBe("Projekt Nord · KW 51/2026 · Baustelle Alpha · 2 Tage ohne LN");
      expect(x.ziel).toEqual({ view: "ln" });
    }
  });
  it("le LN hebdomadaire SANS einsatzTage couvre toute la semaine : plus rien pour le projet A", async () => {
    const r = await probe(W, async () => {
      await welt(W, AN, [KW51], [ln("lna-v", "proj-a", "2026-12-14", "2026-12-20"), ...DOKS.slice(1)]);
      await pruefen(W); return fehlt(W);
    });
    expect(r.filter((x) => x.quelle_id.includes("proj-a"))).toEqual([]);
  });
  it("KW à un chiffre : « LN der KW 1 », sans zéro devant ; la clé garde AAAA-Wnn", async () => {
    const g = await probe(W, async () => { await welt(W, AN, [KW1], []); await pruefen(W, "2027-01-11"); return fehlt(W); });
    expect(g.length).toBe(3);
    expect(g[0]).toMatchObject({ titel: "LN der KW 1 noch nicht erzeugt", quelle_id: "ln-kw-fehlt:proj-b:2027-W01:b0" });
    expect(g[0].text).toBe("Projekt Süd · KW 1/2027 · Ort Zeta · 1 Tag ohne LN");
  });
  it("relancé : rien de neuf ; la semaine suivante, les LN nés depuis retirent les cloches de la KW d'avant (jamais effacées)", async () => {
    const r = await probe(W, async () => {
      await welt(W, AN);
      await pruefen(W);
      const zwei = await pruefen(W);
      await setzen(W, "state:dokumente", [...DOKS, ln("lna-3", "proj-a", "2026-12-16", "2026-12-17"), ln("lnc-1", "proj-c", "2026-12-14")]);
      const naechste = await pruefen(W, "2026-12-28");   // le passage suivant : KW 52 jugée, KW 51 rejugée
      return { zwei, naechste, g: await fehlt(W) };
    });
    expect(r.zwei).toMatchObject({ kaesten: 2, glocken: 0, zurueckgezogen: 0 });
    expect(r.naechste).toMatchObject({ kw: "2026-W52", kaesten: 0, glocken: 0, zurueckgezogen: 6 });
    expect(r.g.length).toBe(6);
    expect(r.g.every((x) => x.weg)).toBe(true);
  });
  for (const [name, werte] of [["clé absente", { "ln:projekt_buero_1203": "an" }], ["clé « AN »", { [SCHALTER]: "AN", "ln:projekt_buero_1203": "an" }],
    ["ln:projekt_buero_1203 absente", { [SCHALTER]: "an", "ln:projekt_buero_1203": "aus" }]]) {
    it(`AUS (${name}) : { aus: true }, rien lu, aucune cloche ; le tic rend « aus » sous la clé absente`, async () => {
      const r = await probe(W, async () => { await welt(W, werte); return { r: await pruefen(W), t: (await q(W, "select public.ln_offenbach_ln_fehlt_ticken() t"))[0].t, g: await fehlt(W) }; });
      expect(r.r).toEqual({ aus: true });
      expect(r.g).toEqual([]);
      if (!(werte[SCHALTER] === "an")) expect(r.t).toBe("aus");
    });
  }
  it("base (sans la migration) : aucun filet — la lacune", async () => {
    expect((await q(B, "select to_regprocedure('public.ln_offenbach_ln_fehlt_pruefen(date)') f"))[0].f).toBeNull();
  });
  it("le tic du lundi est planifié AVANT l'envoi ln-mail de 08:00 (05:30 UTC = 06:30 / 07:30 Berlin) ; aucun droit à authenticated", () => {
    const m = lies(`supabase/migrations/${MIG}`);
    expect(m).toContain("cron.schedule('ln-offenbach-ln-fehlt', '30 5 * * 1', 'select public.ln_offenbach_ln_fehlt_ticken()')");
    expect(m).toMatch(/revoke all on function public\.ln_offenbach_ln_fehlt_pruefen\(date\) from public, anon, authenticated;/);
  });
});
