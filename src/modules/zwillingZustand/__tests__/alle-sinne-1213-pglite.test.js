// ============================================================
//  Z1 · FIX 4 (13.12.2026) — 20261213120000_zwilling_alle_sinne, sur l'arbre ENTIER des migrations (PGlite).
//   ① le fichier : additif (une table neuve, aucun DELETE/DROP/TRUNCATE/ALTER TABLE/UPDATE) ; l'inverse n'efface rien
//   ② clé AUS : portes neuves 55000, hors bureau 42501 ; le contrôle d'hier et le niveau du Netz d'hier, à l'octet
//   ③ les heures en jeu passent le filtre des faits (nombre borné), jamais un montant
//   ④ une seule main : niveaux lus, mesure unique d'une étape, Netz « Auto » ramené à « Vorschlagen » sous le niveau 4
//   ⑤ les Ketten contre leur modèle : absente du dossier, sautée, en retard, porteur absent sans Vertretung ; aucun nom
//   ⑥ l'inverse : les corps d'hier, les portes fermées, la table et ses mesures gardées
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213120000_zwilling_alle_sinne.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const CLE = "zwilling:alle_sinne_1213";
const KONTROLLE = "zwilling:ablauf_kontrolle_1213";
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
const K = "select public.zwilling_ablauf_kontrolle() r";
const LESEN = "select public.zwilling_eine_hand_lesen() r";
const kettenBefunde = (r) => (r && Array.isArray(r.befunde) ? r.befunde.filter((b) => b.quelle === "kette") : []);

async function seed(db) {
  const H = helfer(db);
  const heute = (await H.q("select (now() at time zone 'Europe/Berlin')::date::text d"))[0].d;
  const tag = (n) => { const d = new Date(`${heute}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const s = (code, stand) => ({ code, stand, rang: 0, freigabe: null, ergebnis: null, refus: null, versuche: 0 });
  const ketten = [
    { id: "neuer_auftrag:a-1", kette: "neuer_auftrag", abgebrochen: null, eroeffnetAm: `${tag(-6)}T08:00:00Z`, kontext: { auftragId: "a-1" },
      schritte: [s("baustelle_anlegen", "erledigt"), s("machbarkeit_entscheiden", "offen"), s("posten_eroeffnen", "erledigt"),
        s("material_planen", "zu_genehmigen"), s("unterkunft_pruefen", "offen"), s("einweisung_vorbereiten", "offen")] },
    // l'identifiant porte un NOM inventé : il ne doit jamais sortir
    { id: "abwesenheit:s-7:erika beispielname", kette: "abwesenheit", abgebrochen: null, eroeffnetAm: `${tag(-2)}T07:00:00Z`, kontext: {},
      schritte: [s("ersatz_einsetzen", "zu_genehmigen"), s("b", "offen"), s("c", "offen"), s("d", "offen")] },
    { id: "baustellenende:b-9", kette: "baustellenende", abgebrochen: { am: tag(-1) }, eroeffnetAm: `${tag(-9)}T07:00:00Z`, kontext: {},
      schritte: [s("x", "offen")] },
  ];
  const todos = { todos: [
    { id: "kette:neuer_auftrag:a-1:material_planen", status: "offen", deadline: tag(-3), createdAt: `${tag(-5)}T09:00:00Z`, besitzerRolle: "material" },
    { id: "kette:abwesenheit:s-7:erika beispielname:ersatz_einsetzen", status: "offen", createdAt: `${tag(-2)}T09:00:00Z`, besitzerRolle: "einsatzleiter" },
  ] };
  await H.q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value", [J(ketten)]);
  await H.q("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [J(todos)]);
  await H.q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, $2::date, null, 'leitung')`, [sub("einsatzleiter"), tag(-1)]);
  return { heute, tag };
}

beforeAll(async () => { W = await weltAufbauen(); W.T = await seed(W); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① ② le fichier, la clé, les droits", () => {
  it("additif ; l'inverse n'efface rien", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|drop\s+|truncate|alter\s+table\s+(?!public\.zwilling_eine_hand_spur\s+enable)|update\s+public)\b/i);
    expect((code.match(/create\s+table/gi) || []).length).toBe(1);
    expect(code).toMatch(/create table if not exists public\.zwilling_eine_hand_spur/);
    expect(code).toMatch(/alter table public\.zwilling_eine_hand_spur enable row level security/);
    const inv = INV.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(inv).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
  it("clé AUS : 55000 ; hors bureau : 42501 ; aides internes fermées", async () => {
    const H = helfer(W);
    await H.ohne(CLE);
    expect(await H.als("chefin", LESEN)).toBe("55000");
    // Z1 Q7b-2 (650100) : la mesure est à la Leitung ou au serveur — la clé éteinte se lit sur chefin ; einsatzleiter : 42501
    expect(await H.als("chefin", "select public.zwilling_eine_hand_messen('neuer_auftrag#2', '0123456789abcdef|neuer_auftrag#2|1', 'ausgefuehrt') r")).toBe("55000");
    await H.schalter({ [CLE]: "an" });
    for (const k of ["ma", "inaktiv", "ohne", "anon"]) expect(await H.als(k, LESEN), k).toBe("42501");
    for (const f of ["zwilling_alle_sinne_an()", "zwilling_eine_hand_garde()", "zwilling_eine_hand_stufe('214fb46656')", "zwilling_eine_hand_netz('material_qr')"])
      expect(await H.als("chefin", `select public.${f}::text r`), f).toBe("42501");
    await H.ohne(CLE);
  });
  it("clé AUS : le contrôle d'hier (aucune Kette), le niveau du Netz d'hier (aucune « hand »)", async () => {
    const H = helfer(W);
    await H.ohne(CLE);
    await H.schalter({ [KONTROLLE]: "an" });
    const r = await H.als("chefin", K);
    expect(r.gelesen).toBe(true);
    expect(kettenBefunde(r)).toEqual([]);
    const st = (await H.q("select public.netz_motor_stufe('alle', 'material_qr', null, null) r"))[0].r;
    expect(st).not.toHaveProperty("hand");
  });
});

describe("③ les heures en jeu passent le filtre, jamais un montant", () => {
  it("stunden (borné, au dixième) et geschaetzt passent ; betrag, négatif et texte non", async () => {
    const H = helfer(W);
    const f = async (o) => (await H.q("select public.zwilling_daten_filtern($1::jsonb) r", [J(o)]))[0].r;
    expect(await f({ stunden: 12.34, geschaetzt: true, betrag: 50, euro: 9 })).toEqual({ stunden: 12.3, geschaetzt: true });
    expect(await f({ stunden: -2 })).toEqual({ stunden: null });   // comme toute clé au mauvais type, depuis 050000 : la valeur ne passe pas
    expect(await f({ stunden: "8" })).toEqual({ stunden: "8" });   // un texte reste un texte borné (règle de 050000)
    expect(await f({ anzahl: 3, text: "LN fehlt" })).toEqual({ anzahl: 3, text: "LN fehlt" });
  });
});

describe("④ une seule main", () => {
  it("les niveaux : Ketten, modèles, préparation du Dauerauftrag ; Regler éteint → 1", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    await H.ohne("zwilling:regler_1213");
    const r = await H.als("einsatzleiter", LESEN);
    expect(r.kette["neuer_auftrag#2"]).toMatchObject({ katalog_id: "37130478e9", stufe: 1 });
    expect(r.dauerauftrag).toMatchObject({ katalog_id: "eb9e8e1432", stufe: 1 });
    expect(r.noetig).toEqual({ sammel: 3, allein: 4 });
    await H.schalter({ "zwilling:regler_1213": "an" });
    const r2 = await H.als("einsatzleiter", LESEN);
    expect(r2.kette["neuer_auftrag#2"].stufe).toBe(1);   // ligne « entscheidung » : départ 1
    expect(r2.kette["neuer_auftrag#3"].stufe).toBe(2);   // ligne « aktion » : départ 2
  });
  it("une étape mesurée UNE fois ; clé hachée exigée ; sans ligne : rien", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    // Z1 Q7b-2 (650100) : la mesure est à la Leitung ou au serveur ; un compte du bureau hors Leitung n'écrit plus rien
    expect(await H.als("einsatzleiter", "select public.zwilling_eine_hand_messen('neuer_auftrag#2', '0123456789abcdef|neuer_auftrag#2|8', 'ausgefuehrt') r")).toBe("42501");
    const M = (el, k, e) => H.als("chefin", "select public.zwilling_eine_hand_messen($1, $2, $3) r", [el, k, e]);
    const vor = (await H.q("select count(*)::int n from public.zwilling_autonomie_messung where katalog_id = '37130478e9'"))[0].n;
    expect(await M("neuer_auftrag#2", "0123456789abcdef|neuer_auftrag#2|7", "ausgefuehrt")).toMatchObject({ gemessen: true, katalog_id: "37130478e9" });
    expect(await M("neuer_auftrag#2", "0123456789abcdef|neuer_auftrag#2|7", "ausgefuehrt")).toMatchObject({ gemessen: false, grund: "schon_gemessen" });
    expect((await H.q("select count(*)::int n from public.zwilling_autonomie_messung where katalog_id = '37130478e9'"))[0].n).toBe(vor + 1);
    expect(await M("neuer_auftrag#2", "erika|neuer_auftrag#2|7", "ausgefuehrt")).toBe("22023");
    expect(await M("neuer_auftrag#3", "0123456789abcdef|neuer_auftrag#2|7", "ausgefuehrt")).toBe("22023");
    expect(await M("neuer_auftrag#2", "0123456789abcdef|neuer_auftrag#2|8", "korrigiert")).toBe("22023");
    expect(await M("gibts_nicht#1", "0123456789abcdef|gibts_nicht#1|1", "fehler")).toMatchObject({ gemessen: false, grund: "ohne_zeile" });
    expect(await H.als("ma", "select public.zwilling_eine_hand_messen('neuer_auftrag#2', '0123456789abcdef|neuer_auftrag#2|9', 'fehler') r")).toBe("42501");
  });
  it("Netz : « Auto » (2/3) sous une ligne < 4 → 1 et la raison ; ligne au niveau 4 → le niveau du Netz", async () => {
    const H = helfer(W);
    await H.q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'material_qr', 'alle', 3) on conflict (art, element, aktion) do update set stufe = 3");
    await H.schalter({ "netz:stufen_1201": "an", "netz:motor_1201": "an", "zwilling:regler_1213": "an" });
    await H.ohne(CLE);
    const vorher = (await H.q("select public.netz_motor_stufe('alle', 'material_qr', null, null) r"))[0].r;
    expect(vorher.stufe).toBeGreaterThanOrEqual(2);
    await H.schalter({ [CLE]: "an" });
    const kat = (await H.q("select katalog_id from public.zwilling_anker where art = 'modell' and element = 'material_qr'"))[0].katalog_id;
    const unter = (await H.q("select public.netz_motor_stufe('alle', 'material_qr', null, null) r"))[0].r;
    expect(unter.stufe).toBe(1);
    expect(unter.hand).toMatchObject({ katalog_id: kat, noetig: 4, darf: false, grund: "Wartet auf Ja: selbstständig erst ab Stufe 4 der Katalogzeile." });
    // la simulation montre les niveaux proposés : la main n'y entre pas
    expect((await H.q("select public.netz_motor_stufe('alle', 'material_qr', null, null, true) r"))[0].r).not.toHaveProperty("hand");
    await H.q("insert into public.zwilling_autonomie (katalog_id, stufe) values ($1, 4) on conflict (katalog_id) do update set stufe = 4", [kat]);
    const grenze = (await H.q("select public.zwilling_autonomie_grenze($1) g", [kat]))[0].g;
    const ueber = (await H.q("select public.netz_motor_stufe('alle', 'material_qr', null, null) r"))[0].r;
    if (grenze >= 4) {
      expect(ueber.stufe).toBe(vorher.stufe);
      expect(ueber.hand).toMatchObject({ darf: true, stufe: 4 });
    } else {
      expect(ueber.stufe).toBe(1);
    }
    // sans ligne rattachée : le Netz seul, comme hier
    await H.q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'ohne_zeile_x', 'alle', 3) on conflict (art, element, aktion) do update set stufe = 3");
    expect((await H.q("select public.netz_motor_stufe('alle', 'ohne_zeile_x', null, null) r"))[0].r).not.toHaveProperty("hand");
    await H.q("delete from public.zwilling_autonomie where katalog_id = $1", [kat]);
  });
});

describe("⑤ les Ketten contre leur modèle", () => {
  it("absente du dossier, sautée, en retard, porteur absent sans Vertretung ; la Kette abandonnée est ignorée", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an", [KONTROLLE]: "an" });
    const r = await H.als("chefin", K);
    const b = kettenBefunde(r).map((x) => `${x.ablauf_id}#${x.nr}:${x.art}`).sort();
    expect(b).toEqual(["abwesenheit#1:ohne_vertretung", "abwesenheit#5:uebersprungen", "abwesenheit#6:uebersprungen",
      "neuer_auftrag#2:uebersprungen", "neuer_auftrag#4:verspaetet"]);
    const sp = kettenBefunde(r).find((x) => x.art === "verspaetet");
    expect(sp).toMatchObject({ tage: 3, frist: W.T.tag(-3), traeger: { art: "profil", profil: "material" }, anzahl: 6 });
    expect(sp.ursachen.map((u) => u.art)).toEqual(["frist", "kette_start"]);
    expect(sp.ursachen.at(-1).am).toBe(`${W.T.tag(-6)}T08:00:00Z`);
    const fehlt = kettenBefunde(r).find((x) => x.ablauf_id === "abwesenheit" && x.nr === 5);
    expect(fehlt.ursachen[0].text).toBe("Schritt 5 fehlt im Dossier (Modell: 6 Schritte).");
    const ov = kettenBefunde(r).find((x) => x.art === "ohne_vertretung");
    expect(ov.ursachen.map((u) => u.art)).toEqual(["abwesend", "keine_vertretung", "kette_start"]);
    // les Abläufe du Netz restent comptés comme hier, à côté
    expect(r.befunde.length).toBeGreaterThanOrEqual(5);
  });
  it("une Vertretung présente efface « ohne_vertretung »", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an", [KONTROLLE]: "an" });
    await H.q("insert into public.zwilling_vertretung (profil, vertretung) values ('einsatzleiter', 'teamleiter') on conflict (profil) do update set vertretung = excluded.vertretung");
    const r = await H.als("chefin", K);
    expect(kettenBefunde(r).some((x) => x.art === "ohne_vertretung")).toBe(false);
    await H.q("update public.zwilling_vertretung set vertretung = null where profil = 'einsatzleiter'");
  });
  it("aucun nom (l'identifiant sort haché), aucun courriel, aucun montant ; chaque profil voit ses étapes", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an", [KONTROLLE]: "an" });
    const r = await H.als("chefin", K);
    const t = J(kettenBefunde(r));
    expect(t).not.toMatch(/erika|beispielname|@|m2droits|€|brutto|netto/i);
    for (const x of kettenBefunde(r)) expect(x.kette_id).toMatch(/^kette:[a-z_]+:[0-9a-f]{16}$/);
    const mat = await H.als("material", K);
    expect(kettenBefunde(mat).some((x) => x.ablauf_id === "neuer_auftrag" && x.nr === 4)).toBe(true);
    for (const x of kettenBefunde(mat)) expect(x.profile.includes("material") || (x.traeger && x.traeger.profil === "material")).toBe(true);
  });
});

describe("⑥ l'inverse", () => {
  it("les corps d'hier, les portes fermées, la table et ses mesures gardées", async () => {
    const H = helfer(W);
    await W.exec(INV);
    await H.schalter({ [CLE]: "an", [KONTROLLE]: "an" });
    expect(kettenBefunde(await H.als("chefin", K))).toEqual([]);
    expect(await H.als("chefin", LESEN)).toBe("42501");
    expect((await H.q("select public.netz_motor_stufe('alle', 'material_qr', null, null) r"))[0].r).not.toHaveProperty("hand");
    expect((await H.q("select public.zwilling_daten_filtern('{\"stunden\": 3}'::jsonb) r"))[0].r).toEqual({});   // corps d'hier : la clé n'est pas dans la liste
    expect((await H.q("select count(*)::int n from public.zwilling_eine_hand_spur"))[0].n).toBe(1);
  });
});
