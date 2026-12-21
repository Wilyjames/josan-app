// ============================================================
//  Z1 · ÉTAPE 2 (13.12.2026) — 20261213050000_zwilling_ein_zustand, sur l'arbre ENTIER des migrations (PGlite).
//   ① additif (ni DELETE ni DROP ni ALTER d'une table existante), RLS ; inverse sans effacement
//   ② clé AUS : 55000 partout ; aucune lecture directe ; Mitarbeiter, inactif, sans profil, anonyme : refus
//   ③ un fait = une ligne (id déterministe) ; un fait mesuré par deux témoins ne se ferme qu'au silence des deux
//   ④ aucun montant : seuls les champs d'affichage passent ; un fait protégé ne va qu'à ses titulaires (pas à la Vertretung)
//   ⑤ un fait ne sonne qu'une fois par personne
//   ⑥ un événement (ch. 13) prévient d'un coup ses profils ; le Netz entre dans la même file
//   ⑦ inverse : portes fermées, faits intacts
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213050000_zwilling_ein_zustand.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const CLE = "zwilling:ein_zustand_1213";
const sub = (k) => KONTEN[k].sub;
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: sub(k), role: "authenticated" })]);
      await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, als, schalter, ohne };
};
const melden = (H, k, quelle, herkunft, fakten) => H.als(k, "select public.zwilling_fakten_melden($1, $2::text[], $3::jsonb) r", [quelle, herkunft, J(fakten)]);
const lesen = (H, k) => H.als(k, "select public.zwilling_fakten_lesen() r");
const KRAFT = "4a1d1b18d8";   // ligne du catalogue de kraftstoff_offen (étape 1)

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① ② fichier, clé, droits", () => {
  it("additif, RLS, inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\bdrop\s+(table|function|policy|column)\b/i);
    expect([...code.matchAll(/alter table ([\w.]+)/gi)].map((m) => m[1]).every((t) => /^public\.zwilling_/.test(t))).toBe(true);
    expect(code).toContain("alter table public.zwilling_fakten enable row level security");
    expect(code).toContain("alter table public.zwilling_fakt_klingel enable row level security");
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
  it("clé AUS : 55000 ; aucune lecture directe ; hors bureau : refus", async () => {
    const H = helfer(W);
    await H.ohne(CLE);
    expect(await lesen(H, "chefin")).toBe("55000");
    expect(await melden(H, "chefin", "kompass", ["kraftstoff_offen"], [])).toBe("55000");
    await H.schalter({ [CLE]: "an" });
    expect(await H.als("chefin", "select count(*) r from public.zwilling_fakten")).toBe("42501");
    for (const k of ["ma", "inaktiv", "ohne", "anon"]) expect(await lesen(H, k), k).toBe("42501");
    expect(await melden(H, "chefin", "netz", ["x1"], [])).toBe("22023");
  });
});

describe("③ ④ ⑤ une file, des témoins, aucun montant, une sonnerie", () => {
  it("un fait mesuré par deux témoins ne se ferme qu'au silence des deux ; montants filtrés ; sonnerie unique", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const fakt = { id: "kraftstoff_offen:gesamt", herkunft: "kraftstoff_offen", regel: "kraftstoff_offen", katalog_id: KRAFT, titel: "3 Tankbelege offen",
      schwere: "orange", frist: "2026-12-15", daten: { text: "Tankbelege offen", anzahl: 3, betrag: 1234.5, brutto: "99", person: "Person (erfunden)" } };
    expect(await melden(H, "einsatzleiter", "kompass", ["kraftstoff_offen"], [fakt])).toMatchObject({ neu: 1 });
    expect(await melden(H, "kraftstoff", "kompass", ["kraftstoff_offen"], [fakt])).toMatchObject({ bestaetigt: 1 });
    const zeile = (await H.q("select daten, melder, offen from public.zwilling_fakten where id = 'kompass:kraftstoff_offen:gesamt'"))[0];
    expect(Object.keys(zeile.daten).sort()).toEqual(["anzahl", "person", "text"]);
    expect(zeile.melder).toHaveLength(2);
    // les profils que la ligne du catalogue nomme le lisent ; il sonne une fois
    const kp = (await H.q("select profile from public.zwilling_katalog where id = $1", [KRAFT]))[0].profile;
    const leser = kp.includes("cockpit") ? "qm" : kp.find((p) => p !== "mitarbeiter" && p !== "sakra");
    const r1 = await lesen(H, leser);
    const f1 = r1.fakten.find((f) => f.id === "kompass:kraftstoff_offen:gesamt");
    expect(f1).toMatchObject({ titel: "3 Tankbelege offen", neu: true, frist: "2026-12-15" });
    expect((await lesen(H, leser)).fakten.find((f) => f.id === f1.id).neu).toBe(false);
    // un témoin se tait : le fait reste ouvert ; le second se tait : il se ferme
    expect(await melden(H, "einsatzleiter", "kompass", ["kraftstoff_offen"], [])).toMatchObject({ geschlossen: 0 });
    expect(await melden(H, "kraftstoff", "kompass", ["kraftstoff_offen"], [])).toMatchObject({ geschlossen: 1 });
    expect((await lesen(H, leser)).fakten.find((f) => f.id === f1.id)).toBeUndefined();
    expect((await H.q("select count(*)::int n from public.zwilling_fakten where id = $1", [f1.id]))[0].n).toBe(1);   // jamais effacé
  });
  it("un groupe NON mesuré ne ferme rien ; un fait hors des groupes annoncés est refusé", async () => {
    const H = helfer(W);
    const fakt = { id: "beleg_fehlt:gesamt", herkunft: "beleg_fehlt", regel: "beleg_fehlt", titel: "Belege fehlen" };
    await melden(H, "chefin", "kompass", ["beleg_fehlt"], [fakt]);
    expect(await melden(H, "chefin", "kompass", ["kraftstoff_offen"], [])).toMatchObject({ geschlossen: 0 });
    expect((await H.q("select offen from public.zwilling_fakten where id = 'kompass:beleg_fehlt:gesamt'"))[0].offen).toBe(true);
    expect(await melden(H, "chefin", "kompass", ["kraftstoff_offen"], [fakt])).toBe("22023");
  });
  it("un fait protégé ne va qu'à ses titulaires — un témoin ne peut nommer que lui-même ; jamais à la Vertretung", async () => {
    const H = helfer(W);
    const f = { id: "lohn_pruefung:p1", herkunft: "lohn_pruefassistent", regel: "lohn_pruefung", titel: "Stundenzettel fehlt", inhaber: ["lohn", "qm"], daten: { rolle: "Einsatzleitung", typ: "stundenzettel_fehlt" } };
    expect(await melden(H, "einsatzleiter", "assistent", ["lohn_pruefassistent"], [f])).toMatchObject({ neu: 0 });   // pas titulaire : refusé
    expect(await melden(H, "lohn", "assistent", ["lohn_pruefassistent"], [f])).toMatchObject({ neu: 1 });
    expect((await H.q("select inhaber, geschuetzt from public.zwilling_fakten where id = 'assistent:lohn_pruefung:p1'"))[0]).toEqual({ inhaber: ["lohn"], geschuetzt: true });
    await H.q("insert into public.zwilling_vertretung (profil, vertretung) values ('lohn', 'qm') on conflict (profil) do update set vertretung = 'qm'");
    await H.q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, (now() at time zone 'Europe/Berlin')::date - 1, null, 'leitung')", [sub("lohn")]);
    expect((await lesen(H, "lohn")).fakten.some((x) => x.id === "assistent:lohn_pruefung:p1")).toBe(true);
    expect((await lesen(H, "qm")).fakten.some((x) => x.id === "assistent:lohn_pruefung:p1")).toBe(false);
    expect((await lesen(H, "chefin")).fakten.some((x) => x.id === "assistent:lohn_pruefung:p1")).toBe(false);
  });
});

describe("⑥ événements et Netz", () => {
  it("Planänderung : un fait, ses cinq profils ; un titulaire le ferme, un tiers non (Krankmeldung : refusée, migration 20261213110000)", async () => {
    const H = helfer(W);
    expect(await H.als("einsatzleiter", "select public.zwilling_ereignis_melden('krankmeldung', 'schicht', 's-0815', 'Krankmeldung: Schicht Mo neu besetzen', null) r")).toBe("42501");
    const r = await H.als("einsatzleiter", "select public.zwilling_ereignis_melden('planaenderung', 'projekt', 's-0815', 'frei', null) r");
    expect(r.profile).toEqual(["unterkunft", "material", "fahrgemeinschaft", "fuhrpark", "projektmanager"]);
    for (const k of ["material", "fuhrpark", "unterkunft"]) expect((await lesen(H, k)).fakten.some((f) => f.id === r.id), k).toBe(true);
    expect((await lesen(H, "unterkunft")).fakten.find((f) => f.id === r.id).titel).not.toContain("frei");
    expect((await lesen(H, "lohn")).fakten.some((f) => f.id === r.id)).toBe(false);
    expect(await H.als("lohn", "select public.zwilling_fakt_schliessen($1) r", [r.id])).toBe("42501");
    expect(await H.als("unterkunft", "select public.zwilling_fakt_schliessen($1) r", [r.id])).toMatchObject({ offen: false });
    expect(await H.als("chefin", "select public.zwilling_ereignis_melden('gibtsnicht', 'schicht', 's1', 'x', null) r")).toBe("22023");
  });
  it("le Netz : une étape ouverte devient un fait de la même file, fermée quand l'étape est faite", async () => {
    const H = helfer(W);
    const ketten = [{ id: "funktion_folge:abwesenheit_ersatz:k9", kette: "funktion_folge",
      kontext: { folge: { modell: { id: "abwesenheit_ersatz" }, schritte: [{ nr: 1, titel: "Ersatz suchen" }] } } }];
    const todos = (status) => J({ todos: [{ id: "kette:funktion_folge:abwesenheit_ersatz:k9:folge_1", status, deadline: "2026-12-15T10:00" }] });
    await H.q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value", [J(ketten)]);
    await H.q("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [todos("offen")]);
    const kp = (await H.q("select k.profile from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id where a.art = 'modell' and a.element = 'abwesenheit_ersatz'"))[0].profile;
    const leser = kp.find((p) => !["cockpit", "mitarbeiter", "sakra"].includes(p)) || "chefin";
    const id = "netz:funktion_folge:abwesenheit_ersatz:k9#1";
    expect((await lesen(H, leser)).fakten.find((f) => f.id === id)).toMatchObject({ quelle: "netz", titel: "Ersatz suchen", frist: "2026-12-15" });
    await H.q("update public.app_state set value = $1 where key = 'state:koordination'", [todos("erledigt")]);
    expect((await lesen(H, leser)).fakten.find((f) => f.id === id)).toBeUndefined();
  });
});

describe("⑦ inverse", () => {
  it("ferme les portes, garde les faits", async () => {
    const H = helfer(W);
    const n = (await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n;
    await W.exec(INV);
    expect(await lesen(H, "chefin")).toBe("42501");
    expect((await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n).toBe(n);
  });
});
