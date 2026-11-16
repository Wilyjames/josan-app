// ============================================================
//  08.11.2026 · LAUF 4 · B.ks2 — lot komm-serveur-2, DELTA B5 (décision B 10:14Z) — 20261108270400 :
//  les DM de la Disposition (state:dispomsgs) dans « Markierte Nachrichten », sous PGlite, monde team-t2k.
//  ① seul un participant (expéditeur, destinataire par toIds OU par e-mail) marque ; chacun lit les siennes
//  ② refus : non-participant, MA, Testkonto, inactif ; la marque d'autrui reste invisible (RPC et table)
//  ③ bulle retirée, Erinnerung encore planifiée (pour le destinataire) : pas de marque, plus de texte
//  Mutants à la fin (chacun tué). Rouge sans 270400 (KS2_ROT=1). Tout est INVENTÉ.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";
import { MARKIERT } from "../team-dispo-server-k7/_vertrag.js";

export const DM = "20261108270400_team_markierte_dm.sql";
const ROT = process.env.KS2_ROT === "1";
// Un compte Dispo de plus, INVENTÉ, qui n'est dans aucun DM.
const NORA = { sub: "00000000-0000-4000-8000-000027040001", email: "nora.niemand@ks2.test", name: "Nora Niemand" };
const id = (n) => (n === "nora" ? NORA.sub : KONTEN[n].sub);
let db;
async function alsX(name, fn) {
  if (name !== "nora") return als(db, name, fn);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: NORA.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const r1 = (wer, sql, p = []) => alsX(wer, () => db.query(sql, p)).then((x) => x.rows[0].r, (e) => e.code);
const mark = (wer, mid) => r1(wer, "select public.team_nachricht_markieren('dm', $1) r", [mid]);
const liste = (wer) => r1(wer, "select public.team_markierte_lesen() r");
const iso = (ms) => new Date(Date.now() + ms).toISOString();
const DMS = () => [
  { id: "dm-ks2-0001", from: KONTEN.tom.email, fromId: id("tom"), fromName: "Tom", to: [], toIds: [id("eva")], text: "Kannst du morgen Tor 2?", ts: iso(-3600e3), readBy: [] },
  { id: "dm-ks2-0002", from: KONTEN.eva.email, fromName: "Eva", to: [KONTEN.tom.email], text: "Bitte LN prüfen", ts: iso(-1800e3), readBy: [] },  // adressé par e-mail
  { id: "dm-ks2-0003", from: KONTEN.tom.email, fromId: id("tom"), toIds: [id("eva")], text: "", zurueckgezogen: true, ts: iso(-900e3), readBy: [] },
  { id: "dm-ks2-0004", from: KONTEN.tom.email, fromId: id("tom"), toIds: [id("eva")], art: "erinnerung", sichtbarAb: iso(86400e3), text: "Morgen Übergabe", ts: iso(-600e3), readBy: [] },
  { id: "dm-ks2-0005", from: KONTEN.tom.email, fromId: id("tom"), toIds: [id("alt")], text: "An Alt", ts: iso(-300e3), readBy: [] },
  { id: "dm-ks2-0006", from: KONTEN.tom.email, fromId: id("tom"), toIds: [id("probe")], text: "An den Testkonto", ts: iso(-200e3), readBy: [] },
];

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(DM);
  db = await weltAufbauen({ ohne: ROT ? [DM] : [] });
  await db.query("insert into auth.users (id, email) values ($1, $2)", [NORA.sub, NORA.email]);
  await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', 'einsatzleiter', $3, true)", [NORA.sub, NORA.email, NORA.name]);
  // posé hors session (maintenance, sans JWT) : la garde de state:dispomsgs le permet, comme un semis
  await db.query("insert into public.app_state (key, value, version) values ('state:dispomsgs', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(DMS())]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① un participant marque ; chacun lit les siennes", () => {
  it("Eva (destinataire par toIds) et Tom (expéditeur) marquent le même DM ; chacun le voit une fois", async () => {
    expect(await mark("eva", "dm-ks2-0001")).toMatchObject({ quelle: "dm", id: "dm-ks2-0001", markiert: true });
    expect((await mark("tom", "dm-ks2-0001")).markiert).toBe(true);
    const e = await liste("eva");
    expect(e.map((x) => [x.quelle, x.id, x.verfuegbar])).toEqual([["dm", "dm-ks2-0001", true]]);
    expect(Object.keys(e[0].nachricht).sort()).toEqual(MARKIERT.NACHRICHT);
    expect(e[0].nachricht).toMatchObject({ text: "Kannst du morgen Tor 2?", wer: "Tom Leiter", ort: null });
    expect((await liste("tom")).map((x) => x.id)).toEqual(["dm-ks2-0001"]);
  });
  it("Tom, destinataire par e-mail seulement (sans toIds), marque ; retirer puis relister", async () => {
    expect((await mark("tom", "dm-ks2-0002")).markiert).toBe(true);
    expect((await liste("tom")).map((x) => x.id)).toEqual(["dm-ks2-0002", "dm-ks2-0001"]);
    expect(await r1("tom", "select public.team_nachricht_entmarkieren('dm', 'dm-ks2-0002') r")).toEqual({ quelle: "dm", id: "dm-ks2-0002", markiert: false });
    expect((await liste("tom")).map((x) => x.id)).toEqual(["dm-ks2-0001"]);
    expect(MARKIERT.QUELLEN).toContain("dm");
  });
});

describe("② non-participant → refus ; la marque d'autrui → invisible", () => {
  it("Nora (Dispo hors du DM), Anna (MA), Testkonto, inactif (même destinataire), anon", async () => {
    expect(await mark("nora", "dm-ks2-0001")).toBe("22023");
    expect(await mark("anna", "dm-ks2-0001")).toBe("22023");
    expect(await mark("probe", "dm-ks2-0001")).toBe("42501");
    expect(await mark("alt", "dm-ks2-0005")).toBe("42501");
    expect(await mark(null, "dm-ks2-0001")).toBe("42501");
    expect(await mark("eva", "dm-inconnu")).toBe("22023");
  });
  it("Nora et Anna ne voient pas les marques DM d'Eva et de Tom, ni par la RPC ni par la table", async () => {
    expect(await liste("nora")).toEqual([]);
    expect(await liste("anna")).toEqual([]);
    for (const n of ["nora", "anna"]) {
      const rows = await alsX(n, () => db.query("select count(*)::int c from public.team_markierungen where quelle = 'dm'")).then((x) => x.rows[0].c);
      expect(rows, n).toBe(0);
    }
    const eva = await alsX("eva", () => db.query("select profil from public.team_markierungen where quelle = 'dm'")).then((x) => x.rows.map((r) => r.profil));
    expect(eva).toEqual([id("eva")]);
  });
});

describe("②bis DM-test (C.aud-droits 3sig) : un Testkonto Dispo qui participe au DM ne le lit pas", () => {
  it("team_markierung_lesbar('dm', …, Testkonto destinataire) → null ; marquer → refus", async () => {
    expect((await eins(db, "select public.team_markierung_lesbar('dm', 'dm-ks2-0006', $1) r", [id("probe")])).r).toBeNull();
    expect((await eins(db, "select public.team_markierung_lesbar('dm', 'dm-ks2-0006', $1) r", [id("tom")])).r).toMatchObject({ text: "An den Testkonto" });
    expect(await mark("probe", "dm-ks2-0006")).toBe("42501");
  });
});

describe("③ ce qui ne se lit pas ne se marque pas", () => {
  it("bulle retirée : refus ; Erinnerung planifiée : refus pour la destinataire, permis à l'expéditeur", async () => {
    expect(await mark("eva", "dm-ks2-0003")).toBe("22023");
    expect(await mark("eva", "dm-ks2-0004")).toBe("22023");
    expect((await mark("tom", "dm-ks2-0004")).markiert).toBe(true);
  });
  it("un DM marqué puis retiré par son auteur : la marque reste, le texte part (verfuegbar:false)", async () => {
    const l = DMS().map((m) => (m.id === "dm-ks2-0001" ? { ...m, text: "", zurueckgezogen: true } : m));
    await db.query("update public.app_state set value = $1 where key = 'state:dispomsgs'", [JSON.stringify(l)]);
    try {
      expect((await liste("eva")).map((x) => [x.id, x.verfuegbar, x.nachricht])).toEqual([["dm-ks2-0001", false, null]]);
    } finally {
      await db.query("update public.app_state set value = $1 where key = 'state:dispomsgs'", [JSON.stringify(DMS())]);
    }
  });
  it("la ligne state:dispomsgs n'est jamais écrite par le marquage", async () => {
    const v1 = (await eins(db, "select value, version from public.app_state where key = 'state:dispomsgs'"));
    await mark("eva", "dm-ks2-0001");
    await r1("eva", "select public.team_nachricht_entmarkieren('dm', 'dm-ks2-0001') r");
    await mark("eva", "dm-ks2-0001");
    expect(await eins(db, "select value, version from public.app_state where key = 'state:dispomsgs'")).toEqual(v1);
  });
});

const mutant = async (fn, alt, neu, wer, sql, p) => {
  const def = (await eins(db, `select pg_get_functiondef('${fn}'::regprocedure) as d`)).d;
  expect(def).toContain(alt);
  await db.exec("begin");
  try {
    await db.exec(def.replace(alt, neu));
    await db.query("savepoint s");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: id(wer), role: "authenticated" })]);
    await db.exec("set local role authenticated");
    let r;
    try { r = (await db.query(sql, p)).rows[0].r; } catch (e) { r = e.code; await db.query("rollback to savepoint s"); }
    await db.exec("reset role");
    return r;
  } finally { await db.exec("rollback"); }
};
const LESBAR = "public.team_markierung_lesbar(text, text, uuid)";
const MSQL = "select public.team_nachricht_markieren('dm', $1) r";

describe("mutants (chacun tué)", () => {
  it("M1 sans la participation : Nora marque — et lit — un DM entre Tom et Eva", async () => {
    const r = await mutant(LESBAR, "and public._dispo_nachricht_beteiligt(m, v_id, v_email, 'wer')\n", "\n", "nora", MSQL, ["dm-ks2-0001"]);
    expect(r.markiert).toBe(true);
  });
  it("M2 sans la porte « compte Dispo » : Anna (MA, absente du DM) passe la première barrière — la participation la retient encore", async () => {
    const r = await mutant(LESBAR, "where p.id = p_profil and p.role = 'disposition' and coalesce(p.aktiv, false)", "where p.id = p_profil",
      "anna", MSQL, ["dm-ks2-0001"]);
    expect(r).toBe("22023");
    // la même porte ôtée ET la participation ôtée : Anna lirait le DM — les deux gardes comptent
    const def = (await eins(db, `select pg_get_functiondef('${LESBAR}'::regprocedure) as d`)).d;
    await db.exec("begin");
    try {
      await db.exec(def.replace("where p.id = p_profil and p.role = 'disposition' and coalesce(p.aktiv, false)", "where p.id = p_profil")
        .replace("and public._dispo_nachricht_beteiligt(m, v_id, v_email, 'wer')\n", "\n"));
      const t = (await db.query("select public.team_markierung_lesbar('dm', 'dm-ks2-0001', $1) r", [id("anna")])).rows[0].r;
      expect(t.text).toBe("Kannst du morgen Tor 2?");
    } finally { await db.exec("rollback"); }
  });
  it("DM-test sans « not ist_testkonto » dans la branche dm : le Testkonto lit le DM", async () => {
    const def = (await eins(db, `select pg_get_functiondef('${LESBAR}'::regprocedure) as d`)).d;
    const alt = "and coalesce(btrim(p.email), '') <> '' and not public.ist_testkonto(p.email);";
    expect(def.split(alt).length - 1).toBe(1);
    await db.exec("begin");
    try {
      await db.exec(def.replace(alt, "and coalesce(btrim(p.email), '') <> '';"));
      const r = (await db.query("select public.team_markierung_lesbar('dm', 'dm-ks2-0006', $1) r", [id("probe")])).rows[0].r;
      expect(r).toMatchObject({ text: "An den Testkonto" });
    } finally { await db.exec("rollback"); }
  });
  it("M3 sans le filtre « retiré » : Eva marque une bulle vidée", async () => {
    const r = await mutant(LESBAR, "and coalesce((m ->> 'zurueckgezogen')::boolean, false) is false\n", "\n", "eva", MSQL, ["dm-ks2-0003"]);
    expect(r.markiert).toBe(true);
  });
  it("M4 sans sichtbarAb : Eva lit une Erinnerung avant l'heure", async () => {
    const r = await mutant(LESBAR, "or coalesce(m ->> 'sichtbarAb', '') = ''", "or true", "eva", MSQL, ["dm-ks2-0004"]);
    expect(r.markiert).toBe(true);
  });
  it("M5 la liste sans « m.profil = ich » : Nora voit la marque DM d'Eva", async () => {
    const r = await mutant("public.team_markierte_lesen()", "where m.profil = ich and m.entfernt_am is null", "where m.entfernt_am is null",
      "nora", "select public.team_markierte_lesen() r");
    expect(r.some((x) => x.quelle === "dm")).toBe(true);
  });
  it("M6 la source 'dm' absente de markieren : le DM n'est plus marquable (le delta est nécessaire)", async () => {
    const r = await mutant("public.team_nachricht_markieren(text, text)", "'dispo_gruppe', 'dm')", "'dispo_gruppe')", "eva", MSQL, ["dm-ks2-0001"]);
    expect(r).toBe("22023");
  });
});
