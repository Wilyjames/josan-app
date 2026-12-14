// ============================================================
//  ULTRA (14.12.2026) · 20261214180000 — LES UPLOADS ENTRENT DANS L'ÉTAT UNIQUE DU ZWILLING (clé zwilling:uploads_verbunden_1214).
//  Monde = toutes les migrations + seed (droits de prod) ; la nôtre jouée à part pour mesurer avant / après. DONNÉES INVENTÉES
//  « (erfunden) ».
//   ① AUS (aucune clé, ou une seule des deux) : app_state s'écrit comme en prod, aucun fait, aucune fonction existante touchée
//   ② l'empreinte du serveur = kurzHash du poste (mêmes objets que le Verbunden du client)
//   ③ TÜV-Bericht déposé (Fahrzeug-Postfach, art « tuev ») → fait « Neues TÜV-Datum eintragen » (ligne 5419ac8929), au
//     Fuhrpark ; une autre pièce → rien ; réécriture → pas de doublon ; tuevBis changé → le fait se ferme ; pièce retirée → fermé
//   ③b ADAC-Ausweis déposé (art « adac ») → « Neues ADAC-Datum eintragen » (ligne 42e3dce656) ; adacBis changé → fermé
//   ④ Nachweis déposé par le MA (state:qualis, avec fichier) → fait « Nachweis eingereicht — prüfen und übernehmen »
//     (ligne 79d494a15d), à la Verwaltung ; sans fichier → rien ; Datei nachgereicht → fait ; Übernahme (dok-q-<id>) → fermé
//   ⑤ la file du poste (zwilling_fakten_lesen) : le Fuhrpark voit le fait TÜV, la Lohnbuchhaltung ne voit rien
//   ⑥ clé éteinte après coup : plus rien n'est ouvert, ce qui était ouvert se ferme encore ; une écriture illisible passe
//   ⑦ inverse : déclencheur et fonctions retirés, aucun DELETE, faits gardés (les ouverts fermés) ; re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { kurzHash } from "../../modules/zwillingZustand/kurzHash.js";

const MIG_F = "20261214180000_zwilling_uploads_verbunden.sql";
const lies = (d, f) => { const p = path.join(process.cwd(), "supabase", d, f); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : ""; };
const MIG = lies("migrations", MIG_F);
const INV = lies("rollback", MIG_F.replace(".sql", "_inverse.sql"));
const UPL = "zwilling:uploads_verbunden_1214";
const ZUST = "zwilling:ein_zustand_1213";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const ex = async (sql, p) => { try { if (p) await db.query(sql, p); else await db.exec(sql); return "ok"; } catch (e) { return e.code || String(e.message || e); } };
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0];
    await db.exec("commit");
    return r ? r.r : null;
  } catch (e) { await db.exec("rollback"); return e.code || String(e.message); }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const ohne = (...k) => q("update public.app_config set value = value - $1::text[] where key = 'read_from'", [k]);
const kvSetzen = (key, wert) => q(`insert into public.app_state (key, value) values ($1, $2)
  on conflict (key) do update set value = excluded.value, updated_at = now()`, [key, typeof wert === "string" ? wert : JSON.stringify(wert)]);
const kvLesen = async (key) => { const r = await eins("select value from public.app_state where key = $1", [key]); return r ? r.value : null; };
const fakten = (herkunft) => q(`select id, quelle, herkunft, regel, katalog_id, objekt_art, objekt_ref, titel, daten, schwere, inhaber, offen
  from public.zwilling_fakten where herkunft = $1 order by erste_am, id`, [herkunft]);
const alleUpload = () => q("select id, offen from public.zwilling_fakten where herkunft like 'upload\\_%' order by id");
const fnMd5 = async () => Object.fromEntries((await q(`select p.oid::regprocedure::text f, md5(p.prosrc) m from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'
   and (p.proname like 'zwilling\\_%' or p.proname like 'kv\\_%' or p.proname like 'app\\_state%') order by 1`)).map((r) => [r.f, r.m]));
const NEU = ["zwilling_uploads_an", "zwilling_uploads_kurz", "zwilling_uploads_fakt", "zwilling_uploads_fahrzeug", "zwilling_uploads_nachweis",
  "zwilling_uploads_folgen"];

// des données INVENTÉES (erfunden) — aucun nom réel, aucune plaque réelle
const FZ = { id: "fz-erfunden-1", kennzeichen: "XX-ER 1 (erfunden)", tuevBis: "2026-12-20", adac: true, adacBis: "2026-12-31", status: "verfuegbar" };
const FZ2 = { id: "fz-erfunden-2", kennzeichen: "XX-ER 2 (erfunden)", tuevBis: "2027-05-01", status: "verfuegbar" };
const dok = (id, art, fahrzeugId = FZ.id) => ({ id, fahrzeugId, art, titel: `Bericht ${id} (erfunden)`, dateiId: `file-${id}`, dateiName: `${id}.pdf`, wer: "Disponent (erfunden)", ts: "2026-12-14T09:00:00.000Z" });
const fuhrpark = (dokumente, fahrzeuge = [FZ, FZ2]) => ({ fahrzeuge, dokumente, ereignisse: [], protokolle: [] });
const quali = (id, maId, fileId = null) => ({ id, maId, name: "Staplerschein (erfunden)", ablauf: "2028-01-31", fileId, fname: fileId ? `${fileId}.pdf` : null, von: maId });

let HIER_FN;
let OHNE_MIG = {};
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG_F] });
  // la prod d'aujourd'hui (sans notre migration), clés allumées : ce que les mêmes écritures laissent derrière elles
  await schalter({ [UPL]: "an", [ZUST]: "an" });
  await kvSetzen("state:fuhrpark", fuhrpark([dok("d-0", "tuev")]));
  await kvSetzen("state:qualis", [quali("q-0", "ma-erfunden-0", "f-q-0")]);
  OHNE_MIG = { fuhrpark: await kvLesen("state:fuhrpark"), qualis: await kvLesen("state:qualis"), fakten: (await alleUpload()).length };
  await ohne(UPL, ZUST);
  await kvSetzen("state:fuhrpark", fuhrpark([]));
  await kvSetzen("state:qualis", []);
  HIER_FN = await fnMd5();
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("ULTRA · 20261214180000 · uploads → Zwilling", () => {
  it("⓪ la migration existe et la prod d'aujourd'hui n'ouvre aucun fait d'upload", async () => {
    expect(OHNE_MIG.fakten, "prod d'aujourd'hui : aucun fait d'upload").toBe(0);
    expect(MIG, "migration 20261214180000 présente").not.toBe("");
    expect(INV, "inverse présent").not.toBe("");
    expect(await ex(MIG)).toBe("ok");
    expect(await ex(MIG), "rejouable").toBe("ok");
  });

  it("① posée : additive ; definer + search_path '' ; aucune fonction existante redéfinie ; ni DELETE, ni paie, ni santé", async () => {
    const nachher = await fnMd5();
    for (const [f, m] of Object.entries(HIER_FN)) expect(nachher[f], f).toBe(m);
    const neu = await q(`select p.proname, p.prosecdef d, array_to_string(p.proconfig, ',') c,
      has_function_privilege('anon', p.oid, 'execute') a, has_function_privilege('authenticated', p.oid, 'execute') u
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = any($1) order by 1`, [NEU]);
    expect(neu.map((r) => r.proname).sort()).toEqual([...NEU].sort());
    for (const r of neu) {
      expect(r.d, r.proname).toBe(true);
      expect(r.c, r.proname).toBe('search_path=""');
      expect(r.a, r.proname).toBe(false);
      expect(r.u, r.proname).toBe(false);
    }
    const code = MIG.replace(/--[^\n]*/g, "");
    expect(code).not.toMatch(/\bdelete\s+from\b|\btruncate\b/i);
    expect(code).not.toMatch(/lohn|stundenzettel|abwesen|krank|arbeitsunfall|gesundheit/i);
    expect(INV.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\btruncate\b|drop\s+table/i);
    const trg = await q("select tgname, pg_get_triggerdef(oid) d from pg_trigger where tgname = 'trg_98_zwilling_uploads'");
    expect(trg.length).toBe(1);
    expect(trg[0].d).toMatch(/AFTER INSERT OR UPDATE OF value ON public\.app_state/);
  });

  it("② l'empreinte du serveur est celle du poste (kurzHash)", async () => {
    for (const s of ["fahrzeug-id:fz-erfunden-1", "person|ma-erfunden-0", "", "Prüfung (erfunden) äöü ß", "Zeichen 😀 (erfunden)"]) {
      expect((await eins("select public.zwilling_uploads_kurz($1) r", [s])).r, s).toBe(kurzHash(s));
    }
  });

  it("③ AUS (aucune clé, une seule des deux) : app_state comme en prod, aucun fait", async () => {
    for (const k of [{}, { [UPL]: "an" }, { [ZUST]: "an" }]) {
      await ohne(UPL, ZUST);
      await schalter(k);
      await kvSetzen("state:fuhrpark", fuhrpark([dok("aus-1", "tuev")]));
      await kvSetzen("state:qualis", [quali("aus-q", "ma-erfunden-0", "f-aus")]);
      expect(await alleUpload(), JSON.stringify(k)).toEqual([]);
    }
    await ohne(UPL, ZUST);
    // l'octet d'hier : la même écriture laisse la même valeur que sans la migration
    await kvSetzen("state:fuhrpark", JSON.parse(OHNE_MIG.fuhrpark));
    await kvSetzen("state:qualis", JSON.parse(OHNE_MIG.qualis));
    expect(await kvLesen("state:fuhrpark")).toBe(OHNE_MIG.fuhrpark);
    expect(await kvLesen("state:qualis")).toBe(OHNE_MIG.qualis);
    expect(await alleUpload()).toEqual([]);
    await kvSetzen("state:fuhrpark", fuhrpark([]));
    await kvSetzen("state:qualis", []);
  });

  describe("clés AN", () => {
    beforeAll(async () => { await schalter({ [UPL]: "an", [ZUST]: "an" }); });

    it("③ TÜV-Bericht déposé → « Neues TÜV-Datum eintragen » au Fuhrpark ; tuevBis changé → fermé", async () => {
      await kvSetzen("state:fuhrpark", fuhrpark([dok("t-1", "tuev"), dok("v-1", "versicherung")]));
      let f = await fakten("upload_tuev");
      expect(f.length, "une pièce TÜV = un fait ; Versicherung : rien").toBe(1);
      expect(f[0]).toMatchObject({ quelle: "ereignis", regel: "upload_tuev_eingegangen", katalog_id: "5419ac8929", objekt_art: "fahrzeug",
        objekt_ref: kurzHash("fahrzeug-id:" + FZ.id), schwere: "orange", inhaber: ["fuhrpark"], offen: true });
      expect(f[0].titel).toBe("TÜV-Bericht eingegangen — neues TÜV-Datum eintragen");
      expect(JSON.stringify(f[0]), "ni plaque ni nom").not.toMatch(/erfunden|XX-ER|Disponent/);
      // réécriture du même état, et une écriture sans rapport : pas de doublon
      await kvSetzen("state:fuhrpark", fuhrpark([dok("t-1", "tuev"), dok("v-1", "versicherung")]));
      expect((await fakten("upload_tuev")).length).toBe(1);
      // le second véhicule reçoit son rapport : un second fait, sur SON objet
      await kvSetzen("state:fuhrpark", fuhrpark([dok("t-1", "tuev"), dok("v-1", "versicherung"), dok("t-2", "tuev", FZ2.id)]));
      f = await fakten("upload_tuev");
      expect(f.length).toBe(2);
      expect(f[1].objekt_ref).toBe(kurzHash("fahrzeug-id:" + FZ2.id));
      // le nouveau TÜV-Datum est saisi pour le premier : SON fait se ferme, l'autre reste ouvert
      await kvSetzen("state:fuhrpark", fuhrpark([dok("t-1", "tuev"), dok("v-1", "versicherung"), dok("t-2", "tuev", FZ2.id)],
        [{ ...FZ, tuevBis: "2028-12-20" }, FZ2]));
      f = await fakten("upload_tuev");
      expect(f.map((x) => x.offen)).toEqual([false, true]);
      expect(f[0].daten.zu).toBe("erledigt");
      // la pièce du second est retirée : son fait se ferme aussi
      await kvSetzen("state:fuhrpark", fuhrpark([dok("t-1", "tuev"), dok("v-1", "versicherung")], [{ ...FZ, tuevBis: "2028-12-20" }, FZ2]));
      expect((await fakten("upload_tuev")).map((x) => x.offen)).toEqual([false, false]);
      // la règle existante suit d'elle-même : le TÜV du premier n'est plus « läuft ab » (tuevBis est ce qu'elle lit)
      expect(JSON.parse(await kvLesen("state:fuhrpark")).fahrzeuge[0].tuevBis).toBe("2028-12-20");
    });

    it("③b ADAC-Ausweis déposé → « Neues ADAC-Datum eintragen » au Fuhrpark ; adacBis changé → fermé ; TÜV intouché", async () => {
      const tuevVorher = (await fakten("upload_tuev")).length;
      await kvSetzen("state:fuhrpark", fuhrpark([dok("t-1", "tuev"), dok("v-1", "versicherung"), dok("a-1", "adac")], [{ ...FZ, tuevBis: "2028-12-20" }, FZ2]));
      let f = await fakten("upload_adac");
      expect(f.length).toBe(1);
      expect(f[0]).toMatchObject({ quelle: "ereignis", regel: "upload_adac_eingegangen", katalog_id: "42e3dce656", objekt_art: "fahrzeug",
        objekt_ref: kurzHash("fahrzeug-id:" + FZ.id), schwere: "orange", inhaber: ["fuhrpark"], offen: true });
      expect(f[0].titel).toBe("ADAC-Ausweis eingegangen — neues ADAC-Datum eintragen");
      expect((await fakten("upload_tuev")).length, "une pièce ADAC n'ouvre pas de fait TÜV").toBe(tuevVorher);
      // le TÜV-Datum bouge : le fait ADAC reste ouvert ; l'ADAC-Datum bouge : il se ferme
      await kvSetzen("state:fuhrpark", fuhrpark([dok("t-1", "tuev"), dok("v-1", "versicherung"), dok("a-1", "adac")], [{ ...FZ, tuevBis: "2029-01-01" }, FZ2]));
      expect((await fakten("upload_adac")).map((x) => x.offen)).toEqual([true]);
      await kvSetzen("state:fuhrpark", fuhrpark([dok("t-1", "tuev"), dok("v-1", "versicherung"), dok("a-1", "adac")], [{ ...FZ, tuevBis: "2028-12-20", adacBis: "2027-12-31" }, FZ2]));
      f = await fakten("upload_adac");
      expect(f.map((x) => x.offen)).toEqual([false]);
      expect(f[0].daten.zu).toBe("erledigt");
    });

    it("④ Nachweis déposé par le MA → « prüfen und übernehmen » à la Verwaltung ; Übernahme → fermé", async () => {
      await kvSetzen("state:qualis", [quali("n-1", "ma-erfunden-1", "f-n-1"), quali("n-2", "ma-erfunden-2")]);
      let f = await fakten("upload_nachweis");
      expect(f.length, "avec fichier : un fait ; sans fichier : rien").toBe(1);
      expect(f[0]).toMatchObject({ quelle: "ereignis", regel: "upload_nachweis_eingegangen", katalog_id: "79d494a15d", objekt_art: "person",
        objekt_ref: kurzHash("person|ma-erfunden-1"), schwere: "orange", inhaber: ["verwaltung"], offen: true });
      expect(f[0].titel).toBe("Nachweis eingereicht — prüfen und übernehmen");
      expect(JSON.stringify(f[0]), "ni nom ni type de pièce").not.toMatch(/erfunden|Stapler/);
      // Datei nachgereicht sur la seconde pièce → son fait
      await kvSetzen("state:qualis", [quali("n-1", "ma-erfunden-1", "f-n-1"), quali("n-2", "ma-erfunden-2", "f-n-2")]);
      f = await fakten("upload_nachweis");
      expect(f.length).toBe(2);
      // l'Übernahme de la première (dok-q-n-1 dans maDokumente) la ferme ; la seconde reste
      const verw = JSON.parse((await kvLesen("state:verwaltung")) || "{}");
      await kvSetzen("state:verwaltung", { ...verw, maDokumente: [...(verw.maDokumente || []), { id: "dok-q-n-1", mitarbeiterId: "ma-erfunden-1", typId: "t-erfunden" }] });
      f = await fakten("upload_nachweis");
      expect(f.map((x) => x.offen)).toEqual([false, true]);
      // la seconde est retirée par le MA : fermée
      await kvSetzen("state:qualis", [quali("n-1", "ma-erfunden-1", "f-n-1")]);
      expect((await fakten("upload_nachweis")).map((x) => x.offen)).toEqual([false, false]);
    });

    it("⑤ la file du poste : le Fuhrpark voit le fait TÜV, la Lohnbuchhaltung non", async () => {
      await kvSetzen("state:fuhrpark", fuhrpark([dok("t-1", "tuev"), dok("v-1", "versicherung"), dok("t-3", "tuev", FZ2.id)], [{ ...FZ, tuevBis: "2028-12-20" }, FZ2]));
      const id = (await fakten("upload_tuev")).find((x) => x.offen).id;
      const fp = await als("fuhrpark", "select public.zwilling_fakten_lesen() r");
      expect(fp.fakten.map((x) => x.id)).toContain(id);
      const lohn = await als("lohn", "select public.zwilling_fakten_lesen() r");
      expect(typeof lohn === "object" ? lohn.fakten.map((x) => x.id) : []).not.toContain(id);
    });
  });

  it("⑥ clé éteinte après coup : rien de neuf ; l'ouvert se ferme encore ; une écriture illisible passe", async () => {
    await ohne(UPL);
    const vorher = (await alleUpload()).length;
    await kvSetzen("state:fuhrpark", fuhrpark([dok("t-1", "tuev"), dok("v-1", "versicherung"), dok("t-3", "tuev", FZ2.id), dok("t-4", "tuev")],
      [{ ...FZ, tuevBis: "2028-12-20" }, { ...FZ2, tuevBis: "2029-05-01" }]));
    const f = await alleUpload();
    expect(f.length, "aucun fait neuf, clé éteinte").toBe(vorher);
    expect(f.filter((x) => x.offen), "le TÜV du second saisi : fermé même clé éteinte").toEqual([]);
    expect(await ex("update public.app_state set value = '{kaputt' where key = 'state:fuhrpark'"), "jamais bloquant").toBe("ok");
    await schalter({ [UPL]: "an" });
    expect(await ex("update public.app_state set value = '{kaputt2' where key = 'state:fuhrpark'"), "jamais bloquant, clé AN").toBe("ok");
    await kvSetzen("state:fuhrpark", fuhrpark([]));
  });

  it("⑦ inverse : déclencheur et fonctions retirés, faits gardés (ouverts fermés), aucun DELETE ; re-aller", async () => {
    await kvSetzen("state:qualis", [quali("n-9", "ma-erfunden-9", "f-n-9")]);
    const n = (await alleUpload()).length;
    expect((await alleUpload()).some((x) => x.offen)).toBe(true);
    expect(await ex(INV)).toBe("ok");
    expect(await q("select tgname from pg_trigger where tgname = 'trg_98_zwilling_uploads'")).toEqual([]);
    expect((await eins("select count(*)::int n from pg_proc where proname = any($1)", [NEU])).n).toBe(0);
    const f = await alleUpload();
    expect(f.length, "aucun fait effacé").toBe(n);
    expect(f.filter((x) => x.offen), "les ouverts sont fermés (rien ne reste dans la file)").toEqual([]);
    await kvSetzen("state:qualis", [quali("n-9", "ma-erfunden-9", "f-n-9"), quali("n-10", "ma-erfunden-9", "f-n-10")]);
    expect((await alleUpload()).length, "sans déclencheur : rien").toBe(n);
    const fn = await fnMd5();
    for (const [k, m] of Object.entries(HIER_FN)) expect(fn[k], k).toBe(m);
    expect(await ex(MIG), "re-aller").toBe("ok");
    expect((await eins("select count(*)::int n from pg_proc where proname = any($1)", [NEU])).n).toBe(NEU.length);
  });
});
