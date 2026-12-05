// ============================================================
//  M9 · 05.12.2026 — DÉFAUT « LA DATE ADAC NE S'ENREGISTRE JAMAIS » (Fuhrpark).
//  Constat M3/M10 (t15) : `tSpeichern` (repository.js, la main du double écrivain) pose kennzeichen, typ,
//  verbrauch, tuev_bis, status, notiz — et AUCUN champ ADAC ; la colonne fahrzeuge.adac_bis n'est donc
//  jamais tenue par le navigateur, et la clé fuhrpark:adac_frist_1204 reste muette.
//  ① le KV : `speichern` d'un véhicule AVEC ADAC pose adac / adacNummer / adacBis ; SANS ADAC rien ne bouge ;
//     les autres champs du véhicule restent ceux d'avant, l'autre véhicule reste à l'octet.
//  ② la ligne `fahrzeuge` : l'upsert porte adac (booléen), adac_nummer, adac_bis (AAAA-MM-JJ) — lus comme le
//     miroir serveur les lit (20261105010100) ; ROUGE sur la base 92fc1205c6.
//  ③ le miroir (PGlite, toutes les migrations) : le KV écrit par ① alimente fahrzeuge.adac / adac_nummer / adac_bis.
//  DONNÉES INVENTÉES (plaques « XX-A … »).
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const gerufen = [];
vi.mock("../../supabase.js", () => ({ supabase: { from: (t) => ({
  upsert: (daten, opt) => { gerufen.push({ tisch: t, daten, opt }); return Promise.resolve({ error: null }); },
  update: () => ({ eq: () => Promise.resolve({ error: null }) }),
  select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: null }) }) }),
}) } }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), dualSchreiben: () => true }));
vi.mock("../../lib/umzug/d5Zeilen.js", async (orig) => ({ ...(await orig()), d5EinSchreiber: () => false }));

const { MEM, setDemo } = await import("../../lib/storage.js");
const { fuhrparkRepository, adacSpalten } = await import("../../modules/fuhrpark/repository.js");

const lies = () => { const v = MEM["state:fuhrpark"]; return JSON.parse(JSON.stringify(typeof v === "string" ? JSON.parse(v) : v)); };
const fz = (id) => lies().fahrzeuge.find((f) => f.id === id);
const zeile = (id) => gerufen.filter((g) => g.tisch === "fahrzeuge" && g.daten.source_key === id).pop();
const A1 = { id: "fz-a1", kennzeichen: "XX-A 1", name: "Kombi", typ: "auto", verbrauch: 7.5, tuevBis: "2027-05-31", status: "verfuegbar", notiz: "Muster" };
const A2 = { id: "fz-a2", kennzeichen: "XX-A 2", name: "Bus", typ: "bus", status: "verfuegbar", adac: true, adacNummer: "T-0002", adacBis: "2027-01-31" };

async function grund() {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await fuhrparkRepository.speichern(A1);
  await fuhrparkRepository.speichern(A2);
  gerufen.length = 0;
}

describe("① le KV : l'ADAC du formulaire s'enregistre", () => {
  beforeEach(grund);
  it("véhicule AVEC ADAC : adac / adacNummer / adacBis posés, rien d'autre ne bouge", async () => {
    const vor = fz("fz-a1"), anderer = fz("fz-a2");
    // le geste du formulaire : la fiche ouverte (`vorher`) + la case, le n°, la date
    await fuhrparkRepository.speichern({ ...vor, vorher: vor, adac: true, adacNummer: "T-0001", adacBis: "2027-03-31" });
    const nach = fz("fz-a1");
    expect({ adac: nach.adac, adacNummer: nach.adacNummer, adacBis: nach.adacBis }).toEqual({ adac: true, adacNummer: "T-0001", adacBis: "2027-03-31" });
    const ohne = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !/^adac|^fassung|^version|^geaendert/i.test(k)));
    expect(ohne(nach)).toEqual(ohne(vor));
    expect(fz("fz-a2")).toEqual(anderer);
  });
  it("véhicule SANS ADAC, enregistré sans changement : la fiche reste à l'octet", async () => {
    const vor = lies();
    await fuhrparkRepository.speichern({ ...fz("fz-a1"), vorher: fz("fz-a1") });
    expect(lies()).toEqual(vor);
  });
});

describe("② la ligne fahrzeuge du double écrivain porte l'ADAC", () => {
  beforeEach(grund);
  it("avec ADAC : adac = true, adac_nummer, adac_bis en AAAA-MM-JJ", async () => {
    const vor = fz("fz-a1");
    await fuhrparkRepository.speichern({ ...vor, vorher: vor, adac: true, adacNummer: " T-0001 ", adacBis: "2027-03-31" });
    const z = zeile("fz-a1");
    expect(z, "aucun upsert fahrzeuge").toBeTruthy();
    expect({ adac: z.daten.adac, adac_nummer: z.daten.adac_nummer, adac_bis: z.daten.adac_bis }).toEqual({ adac: true, adac_nummer: "T-0001", adac_bis: "2027-03-31" });
    expect(z.opt).toEqual({ onConflict: "source_key" });
    // les colonnes d'hier, inchangées
    expect(z.daten).toMatchObject({ source_key: "fz-a1", kennzeichen: "XX-A 1", typ: "auto", verbrauch_l_100km: 7.5, tuev_bis: "2027-05-31", status: "verfuegbar", notiz: "Muster" });
  });
  it("sans ADAC : adac = false, adac_nummer et adac_bis vides", async () => {
    const vor = fz("fz-a1");
    await fuhrparkRepository.speichern({ ...vor, vorher: vor, notiz: "Muster 2" });
    expect(zeile("fz-a1").daten).toMatchObject({ adac: false, adac_nummer: null, adac_bis: null });
  });
  it("lecture du miroir : horodatage → jour, texte illisible → null, « ja » n'est pas un booléen", () => {
    expect(adacSpalten({ adac: true, adacBis: "2027-03-31T00:00:00.000Z" }).adac_bis).toBe("2027-03-31");
    expect(adacSpalten({ adac: true, adacBis: "kaputt" }).adac_bis).toBe(null);
    expect(adacSpalten({ adac: "ja" }).adac).toBe(false);
    expect(adacSpalten({ adac: true, adacNummer: "   " }).adac_nummer).toBe(null);
  });
});

describe("③ le miroir PGlite alimente fahrzeuge.adac_bis depuis ce KV", () => {
  let db; let v = 9100;
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  beforeAll(async () => {
    db = new PGlite({ extensions: { pgcrypto } });
    await db.exec(DECOR);
    for (const f of migrationsListe()) await spielen(db, f);
    await db.exec(fs.readFileSync(SEED, "utf8"));
    await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"fuhrpark":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || '{"fuhrpark":"an"}'::jsonb`);
  }, 300000);
  afterAll(async () => { if (db) await db.close(); });
  it("le KV du formulaire → adac, adac_nummer, adac_bis ; le véhicule sans ADAC reste false / null", async () => {
    await grund();
    const vor = fz("fz-a1");
    await fuhrparkRepository.speichern({ ...vor, vorher: vor, adac: true, adacNummer: "T-0001", adacBis: "2027-03-31" });
    const kv = lies(); kv.fahrzeuge.push({ id: "fz-a3", kennzeichen: "XX-A 3", typ: "auto", status: "verfuegbar", adac: false, adacNummer: null, adacBis: null });
    v += 1;
    await db.query(`insert into public.app_state (key, value, version) values ('state:fuhrpark', $1, $2)
      on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(kv), v]);
    const rows = await q("select source_key, adac, adac_nummer, to_char(adac_bis, 'YYYY-MM-DD') adac_bis from public.fahrzeuge where source_key like 'fz-a%' order by source_key");
    expect(rows).toEqual([
      { source_key: "fz-a1", adac: true, adac_nummer: "T-0001", adac_bis: "2027-03-31" },
      { source_key: "fz-a2", adac: true, adac_nummer: "T-0002", adac_bis: "2027-01-31" },
      { source_key: "fz-a3", adac: false, adac_nummer: null, adac_bis: null },
    ]);
  }, 120000);
});
