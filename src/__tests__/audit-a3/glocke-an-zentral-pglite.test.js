// AUDIT A3 (30.11) · HF-GLOCKE-AN-ZENTRAL (20261130010000) — notification_upsert pose lui-même l'adresse
// personnelle du destinataire (konto:<empfaenger_id>), et la migration reprend SEULEMENT les lignes sans adresse
// des 7 derniers jours, non lues et non retirées (glocke:keine_auferstehung_1064), hors push_probe.
// Monde Team (team-t2k), joué SANS la migration, puis la migration jouée par-dessus des lignes posées à la main.
// DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../team-t2k/_welt.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { wirdGeliefert } from "../../modules/notifications/logic.js";
import { zeileAlsMeldung } from "../../modules/notifications/repository.js";

const MIG = "20261130010000_hf_glocke_an_zentral.sql";
const id = (n) => KONTEN[n].sub;
const wer = (n) => (KONTEN[n].role === "mitarbeiter" ? { art: "ma", id: KONTEN[n].maId, kontoId: id(n) } : { art: "dispo", drole: KONTEN[n].drole || "master", kontoId: id(n) });
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const zeile = async (quelle) => (await q(`select id, empfaenger_id, quelle_id, an, typ, prioritaet::text prioritaet, titel, text, ziel,
  created_at, gelesen_am, zurueckgezogen_am from public.notifications where quelle_id = $1`, [quelle]))[0] || null;
const geliefert = (z, n) => wirdGeliefert(zeileAlsMeldung(z), wer(n));
// une ligne posée à la main, telle que l'ancien notification_upsert la laissait (an NULL sauf mention)
async function legen(quelle, { an = null, wem = "anna", tage = 2, gelesen = false, zurueck = false, typ = "team_anforderung", titel = "Neue Anfrage der Disposition" } = {}) {
  const r = await q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, created_at,
      gelesen_am, zurueckgezogen_am, push_gesendet_am, push_ergebnis)
    values ($1, $2, $3, 'wichtig', $4, 'Frist morgen', '{"tab":"team"}'::jsonb, $5, now() - make_interval(days => $6),
      case when $7 then now() end, case when $8 then now() end, now(), 'gesendet') returning id`,
  [id(wem), an, typ, titel, quelle, tage, gelesen, zurueck]);
  return r[0].id;
}
const upsert = (wem, quelle, { titel = "Neue Anfrage der Disposition", text = "Frist morgen" } = {}) =>
  q(`select public.notification_upsert($1, 'team_anforderung', 'wichtig'::public.notification_prioritaet, $2, $3, '{"tab":"team"}'::jsonb, $4, null, false) v`,
    [id(wem), titel, text, quelle]).then((r) => r[0].v);

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`,
  [JSON.stringify({ "glocke:keine_auferstehung_1064": "an" })]);
  await legen("a3r:frisch");                                   // 2 j, non lue, vivante → reprise
  await legen("a3r:frisch-buero", { wem: "eva" });             // idem, au bureau
  await legen("a3r:alt", { tage: 10 });                        // 10 j → reste telle quelle
  await legen("a3r:grenze", { tage: 8 });                      // 8 j → reste telle quelle
  await legen("a3r:gelesen", { gelesen: true });               // lue → reste
  await legen("a3r:zurueck", { zurueck: true });               // retirée → reste (1064)
  await legen("a3r:dispo", { an: "dispo:verwaltung", wem: "eva" });   // adresse déjà posée → inchangée
  const lp = await legen("a3r:lesestand");                     // lue par Lesestand (notification_gelesen) → reste
  await q("insert into public.notification_gelesen (notification_id, profil, gelesen_am) values ($1, $2, now())", [lp, "ma:" + KONTEN.anna.maId]);
  await q(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, ziel, created_at)
    values ($1, 'push_probe', 'info', 'Josan Cockpit', '', '{}'::jsonb, now() - interval '2 days')`, [id("anna")]);
}, 600000);
afterAll(async () => { await db?.close?.(); });

describe("HF-GLOCKE-AN-ZENTRAL · avant la migration (constat)", () => {
  it("une ligne sans adresse n'est livrée à aucun panneau", async () => {
    expect(geliefert(await zeile("a3r:frisch"), "anna")).toBe(false);
    expect(geliefert(await zeile("a3r:frisch-buero"), "eva")).toBe(false);
  });
});

describe("HF-GLOCKE-AN-ZENTRAL · reprise (7 jours, non lues, non retirées)", () => {
  beforeAll(async () => { await spielen(db, MIG); }, 120000);

  it("7 jours, non lue, vivante : l'adresse konto:<destinataire> est posée — rien d'autre ne bouge", async () => {
    for (const [quelle, n] of [["a3r:frisch", "anna"], ["a3r:frisch-buero", "eva"]]) {
      const z = await zeile(quelle);
      expect(z.an, quelle).toBe("konto:" + id(n));
      expect(geliefert(z, n), quelle).toBe(true);
      expect(z.gelesen_am, quelle).toBeNull();
      expect(z.zurueckgezogen_am, quelle).toBeNull();
      expect(Date.now() - new Date(z.created_at).getTime(), "la date ne bouge pas").toBeGreaterThan(1.5 * 864e5);
    }
  });

  it("plus vieille que 7 jours, lue, retirée, lue par Lesestand, push_probe : restent telles quelles", async () => {
    for (const quelle of ["a3r:alt", "a3r:grenze", "a3r:gelesen", "a3r:zurueck", "a3r:lesestand"]) expect((await zeile(quelle)).an, quelle).toBeNull();
    expect((await zeile("a3r:zurueck")).zurueckgezogen_am, "1064 : la cloche retirée ne revit pas").not.toBeNull();
    const p = await q("select an from public.notifications where typ = 'push_probe'");
    expect(p).toEqual([{ an: null }]);
    expect((await zeile("a3r:dispo")).an).toBe("dispo:verwaltung");
  });

  it("rejouable : la 2e passe ne change rien", async () => {
    const vor = await q("select id, an, updated_at from public.notifications order by id");
    await spielen(db, MIG);
    const nach = await q("select id, an, updated_at from public.notifications order by id");
    expect(nach.map((z) => [z.id, z.an])).toEqual(vor.map((z) => [z.id, z.an]));
  });
});

describe("HF-GLOCKE-AN-ZENTRAL · notification_upsert pose l'adresse (toutes les fonctions qui l'appellent)", () => {
  it("une cloche neuve naît konto:<destinataire>, au Mitarbeiter comme au bureau", async () => {
    await upsert("anna", "a3u:neu-ma");
    await upsert("eva", "a3u:neu-buero");
    expect((await zeile("a3u:neu-ma")).an).toBe("konto:" + id("anna"));
    expect(geliefert(await zeile("a3u:neu-ma"), "anna")).toBe(true);
    expect((await zeile("a3u:neu-buero")).an).toBe("konto:" + id("eva"));
    expect(geliefert(await zeile("a3u:neu-buero"), "eva")).toBe(true);
  });

  it("sans quelle_id (branche N1) : konto:<destinataire> aussi", async () => {
    const v = (await q(`select public.notification_upsert($1, 'team_anforderung', 'info'::public.notification_prioritaet, 'Ohne Kennung', null, null, null, null, false) v`, [id("ben")]))[0].v;
    expect((await q("select an from public.notifications where id = $1", [v]))[0].an).toBe("konto:" + id("ben"));
  });

  it("vieille ligne sans adresse réémise À L'IDENTIQUE : rien ne s'écrit (pas de résurrection)", async () => {
    const vor = await zeile("a3r:alt");
    await upsert("anna", "a3r:alt");
    const nach = await zeile("a3r:alt");
    expect(nach.an).toBeNull();
    expect(new Date(nach.created_at).getTime()).toBe(new Date(vor.created_at).getTime());
  });

  it("ligne retirée réémise à l'identique (1064 an) : reste retirée, sans adresse", async () => {
    await upsert("anna", "a3r:zurueck");
    const z = await zeile("a3r:zurueck");
    expect(z.zurueckgezogen_am).not.toBeNull();
    expect(z.an).toBeNull();
  });

  it("vieille ligne sans adresse réémise avec un contenu NEUF : cloche neuve, adressée", async () => {
    await upsert("anna", "a3r:alt", { text: "Frist übermorgen" });
    const z = await zeile("a3r:alt");
    expect(z.an).toBe("konto:" + id("anna"));
    expect(geliefert(z, "anna")).toBe(true);
  });

  it("une adresse déjà posée (dispo:…) ne bouge pas à la réémission", async () => {
    await upsert("eva", "a3r:dispo", { text: "Frist neu" });
    const z = await zeile("a3r:dispo");
    expect(z.text).toBe("Frist neu");
    expect(z.an).toBe("dispo:verwaltung");
  });
});

describe("HF-GLOCKE-AN-ZENTRAL · liste complète des écrivains", () => {
  it("tout INSERT direct dans notifications nomme « an », sauf push_probe_anfordern (sonde voulue sans adresse)", async () => {
    const fns = await q(`select p.proname, p.prosrc from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname = 'public' and p.prosrc ~* 'insert\\s+into\\s+public\\.notifications\\M'`);
    const ohne = [];
    for (const f of fns) {
      const re = /insert\s+into\s+public\.notifications(?:\s+as\s+\w+)?\s*\(([^)]*)\)/gi;
      let m;
      while ((m = re.exec(f.prosrc))) {
        const spalten = m[1].split(",").map((x) => x.trim().toLowerCase());
        if (!spalten.includes("an")) ohne.push(f.proname);
      }
    }
    expect([...new Set(ohne)].sort()).toEqual(["push_probe_anfordern"]);
  });
});
