// ============================================================
//  T01 · ARBEITSUNFALL MELDEN + VERBANDBUCH — le serveur (20261113432240) sous un vrai Postgres (PGlite,
//  TOUTES les migrations). Rouge sans la migration (aucune porte), vert avec.
//   ① AUS (sans le schalter) : toute porte refuse, rien n'est écrit
//   ② déclaration complète enregistrée, sous l'id de fiche de l'appelant (jamais un autre)
//   ③ une Baustelle PASSÉE et une date d'il y a trois mois sont acceptées ; le futur, un champ manquant : refusés
//   ④ un autre MA ne la lit pas (ni par sa liste, ni par le registre, ni par la table), ne la lie pas
//   ⑤ Verwaltung et Lohn lisent le Verbandbuch ; Teamleiter, Einsatzleitung, MA : 42501
//   ⑥ le même envoi rejoué : une seule déclaration ; la case Krankmeldung lie SA déclaration
//   ⑦ la table porte sa classe, aucun droit retiré, aucune policy ouverte
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261113432240_t01_arbeitsunfall_verbandbuch.sql";
// t7 (13.12.2026) : 20261213200200_n3_bg_frist (lot N3) s'arrête si les colonnes de 20261130160200 manquent — et 160200 ne
// pose rien sans la table de MIG. Le monde « sans MIG » laisse donc N3 de côté : c'est le monde de ce banc avant N3.
const N3 = migrationsListe().includes("20261213200200_n3_bg_frist.sql") ? ["20261213200200_n3_bg_frist.sql"] : [];
let db, rechteVorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'ma:arbeitsunfall') || excluded.value`,
  [JSON.stringify(an ? { "ma:arbeitsunfall": "an" } : {})]);
const ID = (n) => "00000000-0000-4000-8000-00000000000" + n;
const melden = (wer, o = {}) => als(db, wer, () => q(
  "select public.arbeitsunfall_melden($1, $2, $3, $4, $5, $6, $7, $8, $9) r",
  [o.id || ID(1), o.am || new Date(Date.now() - 3600e3).toISOString(), o.baustelle ?? "Bahnhof Probe Gleis 4",
    o.hergang ?? "Beim Schottern ausgerutscht", o.koerperteil ?? "linkes Knie", o.zeuge ?? "Ben Bauer",
    o.ersteHilfe ?? true, o.au ?? false, o.foto ?? null])).then((r) => r[0].r);
const eigene = (wer) => als(db, wer, () => q("select public.arbeitsunfaelle_eigene() r")).then((r) => r[0].r);
const buch = (wer) => als(db, wer, () => q("select public.verbandbuch_lesen() r")).then((r) => r[0].r);
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: [MIG, ...N3] });   // rouge-t4 / t7 (13.12) : 20261213200200 (N3, cloche BG) exige la table de MIG — la base est aussi sans elle
  rechteVorher = await q(RECHTE);
  await spielen(db, MIG);
  await q("update public.profiles set aktiv = true where id = $1", [KONTEN.alt.sub]);   // une Verwaltung active
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("T01 · Arbeitsunfall melden et Verbandbuch, au serveur", () => {
  it("① AUS : déclarer, lire les siennes, lire le registre → 42501 ; rien n'est écrit", async () => {
    await schalter(false);
    expect(await code(melden("anna"))).toBe("42501");
    expect(await code(eigene("anna"))).toBe("42501");
    expect(await code(buch("alt"))).toBe("42501");
    expect((await q("select count(*)::int n from public.arbeitsunfaelle"))[0].n).toBe(0);
  });

  it("② EIN : la déclaration complète est enregistrée, sous SA fiche", async () => {
    await schalter(true);
    const r = await melden("anna", { foto: "file-unfall-1" });
    expect(r).toMatchObject({ id: ID(1), ma_id: "anna-a", ma_name: "Anna Arndt", baustelle: "Bahnhof Probe Gleis 4",
      hergang: "Beim Schottern ausgerutscht", koerperteil: "linkes Knie", zeuge: "Ben Bauer",
      erste_hilfe: true, arbeitsunfaehig: false, foto_datei: "file-unfall-1", profil: KONTEN.anna.sub });
    const [z] = await q("select ma_id, profil from public.arbeitsunfaelle where id = $1", [ID(1)]);
    expect(z).toEqual({ ma_id: "anna-a", profil: KONTEN.anna.sub });
  });

  it("③ Baustelle passée et date ancienne acceptées ; futur et champ manquant refusés", async () => {
    const alt = new Date(Date.now() - 90 * 86400e3).toISOString();
    const r = await melden("anna", { id: ID(2), am: alt, baustelle: "Altbaustelle Probe (abgeschlossen 2026-08)" });
    expect(r.baustelle).toBe("Altbaustelle Probe (abgeschlossen 2026-08)");
    expect(new Date(r.unfall_am).toISOString()).toBe(alt);
    expect(await code(melden("anna", { id: ID(3), am: new Date(Date.now() + 86400e3).toISOString() }))).toBe("22023");
    expect(await code(melden("anna", { id: ID(3), koerperteil: "  " }))).toBe("22023");
    expect(await code(melden("anna", { id: ID(3), baustelle: "" }))).toBe("22023");
    expect(await code(melden("anna", { id: ID(3), hergang: "" }))).toBe("22023");
    expect((await q("select count(*)::int n from public.arbeitsunfaelle where id = $1", [ID(3)]))[0].n).toBe(0);
  });

  it("④ un autre MA ne la lit pas et ne la lie pas", async () => {
    expect((await eigene("anna")).map((x) => x.id).sort()).toEqual([ID(1), ID(2)]);
    expect(await eigene("ben")).toEqual([]);
    expect(await code(buch("ben"))).toBe("42501");
    expect(await code(als(db, "ben", () => q("select * from public.arbeitsunfaelle")))).toBe("42501");
    expect(await code(als(db, "ben", () => q("select public.arbeitsunfall_krank_verknuepfen($1, 'krank-ben') r", [ID(1)])))).toBe("42501");
    expect(await code(melden("ben", { id: ID(1) })), "réutiliser l'id d'une autre : refusé").toBe("42501");
    expect(await code(melden(null))).toBe("42501");   // anon
  });

  it("⑤ Verwaltung et Lohn lisent le Verbandbuch ; Teamleiter, Einsatzleitung, MA : 42501", async () => {
    const v = await buch("alt");
    expect(v.map((x) => x.id).sort()).toEqual([ID(1), ID(2)]);
    expect(v.find((x) => x.id === ID(1))).toMatchObject({ koerperteil: "linkes Knie", erste_hilfe: true });
    expect((await buch("probe")).length).toBe(2);
    for (const w of ["tom", "eva", "anna"]) expect(await code(buch(w)), w).toBe("42501");
    for (const w of ["tom", "eva"]) expect(await code(melden(w, { id: ID(4) })), w).toBe("42501");
  });

  it("⑥ le même envoi rejoué : une déclaration ; la case Krankmeldung lie SA déclaration", async () => {
    await melden("anna"); await melden("anna");
    expect((await q("select count(*)::int n from public.arbeitsunfaelle where id = $1", [ID(1)]))[0].n).toBe(1);
    const r = await als(db, "anna", () => q("select public.arbeitsunfall_krank_verknuepfen($1, 'krank-anna-1') r", [ID(1)]));
    expect(r[0].r.krank_antrag_id).toBe("krank-anna-1");
  });

  it("⑦ classe posée, aucun droit retiré, aucune policy ouverte", async () => {
    expect((await q("select klasse from public.tabellen_klassen where tabelle = 'arbeitsunfaelle'"))[0]).toEqual({ klasse: "betrieb" });
    const nachher = await q(RECHTE);
    const schl = (x) => x.permission + "|" + x.r;
    const n = new Set(nachher.map(schl));
    expect(rechteVorher.filter((x) => !n.has(schl(x)))).toEqual([]);
    expect(nachher.filter((x) => x.permission === "lesen.verbandbuch").map((x) => x.r).sort())
      .toEqual(["administrator", "geschaeftsfuehrung", "lohn", "verwaltung"]);
    expect((await q("select count(*)::int n from pg_policies where tablename = 'arbeitsunfaelle'"))[0].n).toBe(0);
  });
});
