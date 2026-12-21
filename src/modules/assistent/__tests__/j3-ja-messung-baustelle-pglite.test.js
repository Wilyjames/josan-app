// ============================================================
//  Z1 · J3 (13.12.2026) — 20261213153000_josan_voll_messung_baustelle, sur l'arbre ENTIER des migrations (PGlite, base
//  modèle src/__tests__/_pglite-modell.js). Clé josan:voll_handeln_1213.
//   ① le fichier : additif (aucune ligne effacée), RLS sur le journal ; inverse sans effacement
//   ② les « Ja » mesurés : clé AUS 55000 ; droit (bureau / compte actif) ; ligne déduite par le serveur ; un fait une fois ;
//      korrigiert seulement sur SON Ja réussi
//   ③ après 10 « Ja » réussis, Erinnern (8636d4653c) PEUT monter au niveau 3 — mais rien ne monte seul : le niveau reste 2
//      tant que la Geschäftsführung ne le règle pas dans le Regler ; 9 ne suffisent pas ; les autres profils sont refusés
//   ④ le simulateur commun connaît « baustelle_stopp » : vorschau, bornes, profils touchés ; speichern seulement en Übung
//   ⑤ inverse : portes fermées, lignes intactes
//  DONNÉES INVENTÉES (comptes de banc _welt.js) ; aucune personne réelle, aucune donnée de paie ni de santé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213153000_josan_voll_messung_baustelle.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const CLE = "josan:voll_handeln_1213";
const REGLER = "zwilling:regler_1213";
const ERINNERN = "8636d4653c";
const sub = (k) => KONTEN[k].sub;
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      if (k === "service") await db.exec("set local role service_role");
      else {
        await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: sub(k), role: "authenticated" })]);
        await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      }
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  const ja = (k, auftrag, lauf, ausgang = "ausgefuehrt", vorbereitet = false) =>
    als(k, "select public.zwilling_josan_ja_messen($1, $2, $3, $4) r", [auftrag, lauf, ausgang, vorbereitet]);
  return { q, als, schalter, ohne, ja };
};

const STOPP = (x = {}) => ({ baustelle: "Bahnhof Muster", von: "2026-12-14", bis: "2027-01-10",
  plan: { beauftragt: 120, geplant: 96, schichten: 12, personen: 3 }, lv: [{ anr: "4711", stunden: 80 }, { anr: "4712", stunden: 40 }],
  unterkunft: { haeuser: 1, betten: 4, belegungen: 3 }, fahrzeuge: { frei: 2 }, ...x });

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("aucune ligne effacée, RLS sur le journal, aucune paie lue ; inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+(table|function|column|policy)\b/i);
    expect(code).toContain("alter table public.zwilling_josan_ja enable row level security");
    expect(code).toContain("revoke all on table public.zwilling_josan_ja from public, anon, authenticated");
    // le seul objet existant retouché : la contrainte élargie d'une valeur
    expect([...code.matchAll(/alter table ([\w.]+) (drop|add) constraint/gi)].map((m) => m[1])).toEqual(["public.zwilling_szenario", "public.zwilling_szenario"]);
    expect(code).not.toMatch(/public\.lohn|zwilling_autonomie_setzen\s*\(/i);   // aucune paie ; la mesure ne règle jamais le niveau
    expect(INV).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\s+(table|function|column|policy)\b/i);
  });
});

describe("② les « Ja » mesurés : clé, droits, un fait une fois", () => {
  it("clé AUS : 55000, rien n'est écrit", async () => {
    const H = helfer(W);
    await H.ohne(CLE);
    expect(await H.ja("teamleiter", "erinnern", "aus-1")).toBe("55000");
    expect((await H.q("select count(*)::int n from public.zwilling_josan_ja"))[0].n).toBe(0);
  });
  it("droits : anonyme, sans profil, inactif, Mitarbeiter sur une ligne du bureau → 42501 ; ni lecture directe ni aide interne", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    expect(await H.ja("anon", "erinnern", "x1")).toBe("42501");
    for (const k of ["ohne", "inaktiv", "ma"]) expect(await H.ja(k, "erinnern", `x-${k}`), k).toBe("42501");
    expect(await H.ja("inaktiv", "krank-melden", "x-ik")).toBe("42501");
    expect(await H.als("teamleiter", "select count(*) r from public.zwilling_josan_ja")).toBe("42501");
    expect(await H.als("teamleiter", "select public.zwilling_josan_auftrag_zeile('erinnern') r")).toBe("42501");
    // le Mitarbeiter mesure ses propres lignes (Antrag) ; une Auftrag inconnue ou une issue inventée : 22023
    expect(await H.ja("ma", "krank-melden", "ma-1")).toMatchObject({ zeile: "9b376beb9c", neu: true });
    expect(await H.ja("teamleiter", "loeschen-alles", "x2")).toBe("22023");
    expect(await H.ja("teamleiter", "erinnern", "x3", "gelungen")).toBe("22023");
  });
  it("la ligne vient du serveur ; un même lauf ne compte qu'une fois ; abgebrochen compte en erreur", async () => {
    const H = helfer(W);
    const r1 = await H.ja("einsatzleiter", "plan-schreiben", "pl-1");
    expect(r1).toMatchObject({ zeile: "7b889101aa", neu: true, stufe: 2 });
    expect(await H.ja("einsatzleiter", "plan-schreiben", "pl-1")).toMatchObject({ neu: false });
    expect((await H.ja("einsatzleiter", "plan-schreiben", "pl-2", "abgebrochen")).verlauf).toMatchObject({ ausgefuehrt: 1, fehler: 1 });
    const m = await H.q("select ergebnis, count(*)::int n from public.zwilling_autonomie_messung where katalog_id = '7b889101aa' group by 1 order by 1");
    expect(m).toEqual([{ ergebnis: "ausgefuehrt", n: 1 }, { ergebnis: "fehler", n: 1 }]);
  });
  it("korrigiert : seulement SON Ja réussi, du même Auftrag ; une seule fois", async () => {
    const H = helfer(W);
    expect(await H.ja("unterkunft", "unterkunft-buchen", "uk-1")).toMatchObject({ neu: true });
    expect(await H.ja("teamleiter", "unterkunft-buchen", "uk-1", "korrigiert")).toBe("22023");   // pas le sien
    expect(await H.ja("unterkunft", "erinnern", "uk-1", "korrigiert")).toBe("22023");            // pas le même Auftrag
    expect(await H.ja("einsatzleiter", "plan-schreiben", "pl-2", "korrigiert")).toBe("22023");   // un Ja annulé ne se corrige pas
    expect((await H.ja("unterkunft", "unterkunft-buchen", "uk-1", "korrigiert")).verlauf).toMatchObject({ ausgefuehrt: 1, korrigiert: 1 });
    expect(await H.ja("unterkunft", "unterkunft-buchen", "uk-1", "korrigiert")).toMatchObject({ neu: false });
  });
});

describe("③ 10 « Ja » réussis : la ligne PEUT monter au niveau 3 — la Geschäftsführung décide", () => {
  it("9 ne suffisent pas ; 10 rendent le niveau 3 possible, jamais automatique ; seule la Geschäftsführung le pose", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an", [REGLER]: "an" });
    const set = (k, st) => H.als(k, "select public.zwilling_autonomie_setzen($1, $2, 'Banc J3') r", [ERINNERN, st]);
    for (let i = 1; i <= 9; i++) await H.ja("teamleiter", "erinnern", `er-${i}`);
    let r = await H.ja("teamleiter", "nachricht-senden", "er-9");   // même fait (lauf, compte) : ne compte pas deux fois
    expect(r).toMatchObject({ neu: false, stufe: 2 });
    expect(r.verlauf).toMatchObject({ ausgefuehrt: 9, erlaubt: 2 });
    expect(await set("chefin", 3)).toBe("23P01");   // trop peu de verlauf
    r = await H.ja("verwaltung", "nachricht-senden", "nm-1");   // la 10e, par un autre compte du bureau
    expect(r.verlauf).toMatchObject({ ausgefuehrt: 10, korrigiert: 0, fehler: 0, erlaubt: 3 });
    // RIEN n'a monté : le niveau reste celui de départ, et un exécuteur n'a toujours pas le droit d'agir au niveau 3
    expect(r.stufe).toBe(2);
    expect((await H.q("select count(*)::int n from public.zwilling_autonomie where katalog_id = $1", [ERINNERN]))[0].n).toBe(0);
    expect(await H.als("service", "select public.zwilling_autonomie_darf($1, 3) r", [ERINNERN])).toBe(false);
    const lesen = await H.als("teamleiter", "select public.zwilling_autonomie_lesen() r");
    expect(lesen.zeilen.find((z) => z.id === ERINNERN)).toMatchObject({ stufe: 2, gesetzt: false, verlauf: { erlaubt: 3 } });
    // la décision : jamais un autre profil, ni l'Administrator
    for (const k of ["teamleiter", "master", "einsatzleiter", "ma"]) expect(await set(k, 3), k).toBe("42501");
    // la Geschäftsführung, dans le Regler : niveau 3, tracé au journal
    expect(await set("chefin", 3)).toMatchObject({ id: ERINNERN, stufe: 3, vorher: 2 });
    expect(await H.als("service", "select public.zwilling_autonomie_darf($1, 3) r", [ERINNERN])).toBe(true);
    const v = await H.q("select vorher, nachher, von_profil from public.zwilling_regler_verlauf where art = 'autonomie' and ziel = $1", [ERINNERN]);
    expect(v).toEqual([{ vorher: { stufe: 2 }, nachher: { stufe: 3 }, von_profil: "chefin" }]);
    // clé du Regler éteinte : la décision elle-même est fermée
    await H.ohne(REGLER);
    expect(await set("chefin", 2)).toBe("55000");
  });
  it("trop de corrections : la porte reste fermée (≤ 10 % corrigées ou annulées)", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an", [REGLER]: "an" });
    for (let i = 1; i <= 10; i++) await H.ja("einsatzleiter", "verfuegbarkeit-fragen", `vf-${i}`);
    await H.ja("einsatzleiter", "verfuegbarkeit-fragen", "vf-1", "korrigiert");
    const r = await H.ja("einsatzleiter", "verfuegbarkeit-fragen", "vf-2", "korrigiert");
    expect(r.verlauf).toMatchObject({ ausgefuehrt: 10, korrigiert: 2, erlaubt: 2 });
    expect(await H.als("chefin", "select public.zwilling_autonomie_setzen('5cea2bb215', 3, 'Banc') r")).toBe("23P01");
  });
});

describe("④ le simulateur commun : « baustelle_stopp »", () => {
  it("vorschau : les nombres bornés, les profils touchés depuis le catalogue", async () => {
    const H = helfer(W);
    await H.schalter({ [REGLER]: "an" });
    const r = await H.als("einsatzleiter", "select public.zwilling_szenario_vorschau('baustelle_stopp', $1::jsonb) r", [J(STOPP())]);
    expect(r).toMatchObject({ art: "baustelle_stopp", baustelle: "Bahnhof Muster", fenster: { von: "2026-12-14", bis: "2027-01-10" },
      plan: { beauftragt: 120, geplant: 96, schichten: 12, personen: 3 }, lv: { positionen: 2 }, unterkunft: { haeuser: 1, betten: 4, belegungen: 3 }, fahrzeuge: { frei: 2 },
      bereiche: ["plan", "ln", "projekte", "unterkunft", "fuhrpark"] });
    expect(r.profile.zeilen).toBeGreaterThan(0);
    for (const p of ["einsatzleiter", "lnb", "projektmanager", "unterkunft", "fuhrpark"]) expect(r.profile.je_profil[p], p).toBeGreaterThan(0);
    // sans maison ni Fahrzeug libérés (ou non lus) : ces domaines ne sont pas touchés
    const r2 = await H.als("einsatzleiter", "select public.zwilling_szenario_vorschau('baustelle_stopp', $1::jsonb) r", [J(STOPP({ lv: [], unterkunft: null, fahrzeuge: { frei: 0 } }))]);
    expect(r2.bereiche).toEqual(["plan", "ln"]);
    expect(r2.profile.je_profil.unterkunft || 0).toBeLessThan(r.profile.je_profil.unterkunft);
  });
  it("bornes : fenêtre > 28 jours, geplant > beauftragt, nombres négatifs ou non entiers, texte vide → 22023", async () => {
    const H = helfer(W);
    const v = (e) => H.als("einsatzleiter", "select public.zwilling_szenario_vorschau('baustelle_stopp', $1::jsonb) r", [J(e)]);
    expect(await v(STOPP({ bis: "2027-01-11" }))).toBe("22023");
    expect(await v(STOPP({ plan: { beauftragt: 10, geplant: 20, schichten: 1, personen: 1 } }))).toBe("22023");
    expect(await v(STOPP({ plan: { beauftragt: 10, geplant: 5, schichten: 1.5, personen: 1 } }))).toBe("22023");
    expect(await v(STOPP({ fahrzeuge: { frei: -1 } }))).toBe("22023");
    expect(await v(STOPP({ baustelle: "  " }))).toBe("22023");
    expect(await v(STOPP({ lv: Array.from({ length: 51 }, (_, i) => ({ anr: `${i}`, stunden: 1 })) }))).toBe("22023");
    // les deux sortes d'hier répondent comme hier
    expect(await H.als("einsatzleiter", "select public.zwilling_szenario_vorschau('vertretung', '{\"abwesend\":[\"lnb\"]}'::jsonb) r")).toMatchObject({ art: "vertretung" });
    expect(await H.als("einsatzleiter", "select public.zwilling_szenario_vorschau('irgendwas', '{}'::jsonb) r")).toBe("22023");
    expect(await H.als("ma", "select public.zwilling_szenario_vorschau('baustelle_stopp', $1::jsonb) r", [J(STOPP())])).toBe("42501");
  });
  it("speichern : en Übung pour tout le bureau ; jamais en Entwurf ; une Übung ne s'applique jamais", async () => {
    const H = helfer(W);
    const s = await H.als("chefin", "select public.zwilling_szenario_speichern('Szenario: Stopp Bahnhof Muster', 'baustelle_stopp', 'training', $1::jsonb) r", [J(STOPP())]);
    expect(s.id).toBeTruthy();
    expect(s.ergebnis.art).toBe("baustelle_stopp");
    expect(await H.als("chefin", "select public.zwilling_szenario_speichern('Stopp', 'baustelle_stopp', 'entwurf', $1::jsonb) r", [J(STOPP())])).toBe("0A000");
    expect(await H.als("chefin", "select public.zwilling_szenario_annehmen($1::uuid) r", [s.id])).toBe("0A000");
    expect(await H.als("chefin", "select public.zwilling_szenario_verwerfen($1::uuid) r", [s.id])).toMatchObject({ verworfen: true });
    const l = await H.als("chefin", "select public.zwilling_regler_lesen() r");
    expect(l.szenarien.find((x) => x.id === s.id)).toMatchObject({ art: "baustelle_stopp", modus: "training" });
  });
});

describe("⑤ inverse", () => {
  it("ferme les portes, garde le journal, les mesures et les scénarios", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an", [REGLER]: "an" });
    const avant = (await H.q("select (select count(*) from public.zwilling_josan_ja)::int j, (select count(*) from public.zwilling_autonomie_messung)::int m, (select count(*) from public.zwilling_szenario where art = 'baustelle_stopp')::int s"))[0];
    await W.exec(INV);
    expect(await H.ja("teamleiter", "erinnern", "nach-inverse")).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_szenario_vorschau('baustelle_stopp', $1::jsonb) r", [J(STOPP())])).toBe("22023");
    expect(await H.als("chefin", "select public.zwilling_szenario_speichern('Stopp', 'baustelle_stopp', 'training', $1::jsonb) r", [J(STOPP())])).toBe("22023");
    expect(await H.als("chefin", "select public.zwilling_szenario_vorschau('vertretung', '{\"abwesend\":[\"lnb\"]}'::jsonb) r")).toMatchObject({ art: "vertretung" });
    const nach = (await H.q("select (select count(*) from public.zwilling_josan_ja)::int j, (select count(*) from public.zwilling_autonomie_messung)::int m, (select count(*) from public.zwilling_szenario where art = 'baustelle_stopp')::int s"))[0];
    expect(nach).toEqual(avant);
    expect(avant.s).toBeGreaterThan(0);
  });
});
