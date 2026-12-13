// ============================================================
//  Z1 · ÉTAPE 2b (13.12.2026) — le miroir serveur de 20261213050000_zwilling_ein_zustand (PGlite, arbre entier).
//   ① clé AUS : la lecture refuse AVANT tout miroir — aucune ligne ne naît
//   ② les autres chaînes (≠ funktion_folge) entrent dans la file : l'étape qui attend, id HACHÉ, titre du catalogue
//   ③ les événements que le serveur voit : Krankmeldung, Arbeitsunfall, neuer_auftrag — aucun nom, aucune santé ;
//      refermés quand l'objet est fini ; un événement fermé à la main ne se rouvre pas
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "zwilling:ein_zustand_1213";
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const sub = (k) => KONTEN[k].sub;
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  const ketten = (v) => q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value", [J(v)]);
  return { q, als, schalter, ohne, ketten };
};
const lesen = (H, k) => H.als(k, "select public.zwilling_fakten_lesen() r");
const NAME = "person (erfunden)";
const AUFNAHME = (stand2) => ({ id: `aufnahme:${NAME}`, kette: "aufnahme", kontext: { person: NAME }, abgebrochen: null,
  schritte: [{ code: "a", stand: "erledigt" }, { code: "b", stand: stand2 }, { code: "c", stand: "offen" }] });
const AUFTRAG = (stand) => ({ id: "neuer_auftrag:A-77", kette: "neuer_auftrag", kontext: {}, abgebrochen: null, schritte: [{ code: "x", stand }] });

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① clé AUS", () => {
  it("la lecture refuse avant tout miroir : aucune ligne ne naît", async () => {
    const H = helfer(W);
    await H.ohne(CLE);
    await H.ketten([AUFNAHME("offen"), AUFTRAG("offen")]);
    expect(await lesen(H, "chefin")).toBe("55000");
    expect((await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n).toBe(0);
    expect(await H.als("chefin", "select public.zwilling_ereignisse_spiegeln() r")).toBe("42501");   // service_role seul
  });
});

describe("② les autres chaînes", () => {
  it("l'étape qui attend : id haché, titre du catalogue, fermée quand le dossier est fini", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    await H.ketten([AUFNAHME("offen")]);
    const ank = (await H.q("select a.katalog_id, k.eintrag, k.profile from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id where a.art = 'kette' and a.element = 'aufnahme#2'"))[0];
    const leser = ank.profile.find((p) => !["cockpit", "mitarbeiter", "sakra"].includes(p)) || "chefin";
    const id = `netz:kette:aufnahme:${md5(`aufnahme:${NAME}`)}#2`;
    const f = (await lesen(H, leser)).fakten.find((x) => x.id === id);
    expect(f).toMatchObject({ quelle: "netz", herkunft: "aufnahme", katalog_id: ank.katalog_id, titel: ank.eintrag, objekt_art: "ablauf" });
    const roh = J(await H.q("select * from public.zwilling_fakten"));
    expect(roh).not.toContain("erfunden");
    await H.ketten([AUFNAHME("erledigt")]);   // l'étape 2 est faite : l'étape 3 attend
    expect((await lesen(H, leser)).fakten.some((x) => x.id === id)).toBe(false);
    expect((await H.q("select offen from public.zwilling_fakten where id = $1", [id.replace("#2", "#3")]))[0].offen).toBe(true);
    await H.ketten([{ ...AUFNAHME("erledigt"), abgebrochen: { am: "2026-12-13" } }]);
    await lesen(H, leser);
    expect((await H.q("select count(*)::int n from public.zwilling_fakten where quelle = 'netz' and offen and herkunft = 'aufnahme'"))[0].n).toBe(0);
  });
});

describe("③ événements miroités", () => {
  it("neuer_auftrag : ses profils, fermé quand la chaîne est faite", async () => {
    const H = helfer(W);
    await H.ketten([AUFTRAG("offen")]);
    const id = `ereignis:neuer_auftrag:projekt:${md5("neuer_auftrag:A-77")}`;
    expect((await lesen(H, "projektmanager")).fakten.find((x) => x.id === id)).toMatchObject({ quelle: "ereignis", schwere: "orange" });
    expect((await lesen(H, "lohn")).fakten.some((x) => x.id === id)).toBe(false);
    await H.ketten([AUFTRAG("erledigt")]);
    expect((await lesen(H, "projektmanager")).fakten.some((x) => x.id === id)).toBe(false);
  });
  it("Krankmeldung : la période seule, protégée ; fermée quand la demande est réglée", async () => {
    const H = helfer(W);
    const daten = { id: "k-1", typ: "krank", status: "eingereicht", name: NAME, maId: "ma-x", von: "2026-12-14", bis: "2026-12-16", grund: "erfunden" };
    await H.q("insert into public.antraege_kv_eintraege (quelle, teil, eintrag_id, daten) values ('state:antraege', '', 'k-1', $1)", [J(daten)]);
    const id = `ereignis:krankmeldung:person:${md5("state:antraege||k-1")}`;
    const f = (await lesen(H, "lohn")).fakten.find((x) => x.id === id);
    expect(f).toMatchObject({ titel: "Ausfall gemeldet · 14.12.–16.12.", schwere: "rot", frist: "2026-12-14" });
    expect(J(await H.q("select * from public.zwilling_fakten where id = $1", [id]))).not.toMatch(/erfunden|ma-x/);
    expect((await lesen(H, "projektmanager")).fakten.some((x) => x.id === id)).toBe(false);
    await H.q("update public.antraege_kv_eintraege set daten = daten || '{\"status\":\"bestaetigt\"}' where eintrag_id = 'k-1'");
    expect((await lesen(H, "lohn")).fakten.some((x) => x.id === id)).toBe(false);
  });
  it("Arbeitsunfall : la date seule ; fermé à la main, il ne se rouvre pas", async () => {
    const H = helfer(W);
    const uid = crypto.randomUUID();
    await H.q(`insert into public.arbeitsunfaelle (id, profil, ma_id, ma_name, unfall_am, baustelle, hergang, koerperteil, erste_hilfe, arbeitsunfaehig)
      values ($1, $2, 'ma-x', $3, '2026-12-12T09:00:00Z', 'Ort (erfunden)', 'erfunden', 'erfunden', true, false)`, [uid, sub("ma"), NAME]);
    const id = `ereignis:arbeitsunfall:person:${md5(uid)}`;
    expect((await lesen(H, "qm")).fakten.find((x) => x.id === id)).toMatchObject({ titel: "Arbeitsunfall gemeldet · 12.12.2026", schwere: "rot" });
    expect(J(await H.q("select * from public.zwilling_fakten where id = $1", [id]))).not.toMatch(/erfunden|ma-x/);
    expect(await H.als("qm", "select public.zwilling_fakt_schliessen($1) r", [id])).toMatchObject({ offen: false });
    expect((await lesen(H, "qm")).fakten.some((x) => x.id === id)).toBe(false);   // traité : reste fermé
    await H.q("update public.arbeitsunfaelle set bearbeitet_am = now() where id = $1", [uid]);
    await lesen(H, "qm");
    expect((await H.q("select offen from public.zwilling_fakten where id = $1", [id]))[0].offen).toBe(false);
  });
});
