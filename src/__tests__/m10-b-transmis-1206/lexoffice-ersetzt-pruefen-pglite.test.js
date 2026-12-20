// ============================================================
//  M10-L (06.12.2026) · mission 21 point 6 — audit des circuits B2, défaut transmis T3 (migration 20261206100500,
//  clé SERVEUR kraftstoff:lexoffice_ersetzt_pruefen_1206, AUS).
//  Beleg envoyé (50 €, pièces f-…-1/2) → Prüfung rouverte (retrait : statut gardé, marque posée) → redéposé avec un AUTRE
//  ticket de MÊME montant → Prüfung : kraftstoff_lexoffice_eintragen (005140 l. 69-94) effaçait la marque → « gesendet »
//  vert, Lexware garde le ticket refusé, rien ne demande de vérifier.
//   ① témoin, corps de 005140 (monde SANS 20261206100500) : le défaut, mesuré ;
//   ② 20261206100500 posée, clé absente puis « aus » : la ligne d'hier, champ par champ (AUS = hier) ;
//   ③ clé AN : la marque reste → « Nicht mehr angenommen — in Lexoffice prüfen » ; statut, pièces, voucher inchangés ;
//   ④ clé AN, mêmes pièces réacceptées, ou rien n'a pu partir (Testlauf) : la marque s'efface, comme hier ;
//   ⑤ garde (corps inconnu → 55000, rien d'écrit), rejouable, definer + search_path '' ; inverse (55000 sous la clé AN,
//      puis corps de 005140 à l'octet) ; ETAT-CIBLE.json.
//  Monde de la matrice RLS (toutes les migrations sauf celle-ci, posée en cours de banc). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";
import { lexofficeAnzeige } from "../../modules/kraftstoff/lexofficeStatus.js";

const MIG_F = "20261206100500_kraftstoff_lexoffice_ersetzt_pruefen.sql";
const lies = (d, f) => { const p = path.join(process.cwd(), "supabase", d, f); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : ""; };
const MIG = lies("migrations", MIG_F);
const INV = lies("rollback", MIG_F.replace(".sql", "_inverse.sql"));
const CLE = "kraftstoff:lexoffice_1201";
const NEU = "kraftstoff:lexoffice_ersetzt_pruefen_1206";
const MD5_005140 = "c459bcb5d0dadea1d4c275386d11a237";
const SIG = "public.kraftstoff_lexoffice_eintragen(text, text, text, text, text, text[])";
const Q = "state:fuelreq";
const VOUCHER = "0a739052-ce80-4ae6-a276-34524eec4306";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const ex = async (sql) => { try { await db.exec(sql); return "ok"; } catch (e) { return e.code || String(e.message || e); } };
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const ohneSchalter = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const spiegel = (teil, id, daten) => q(`insert into public.kraftstoff_kv_eintraege (quelle, teil, eintrag_id, daten, kv_version)
  values ($1, $2, $3, $4::jsonb, 1) on conflict (quelle, teil, eintrag_id) do update set daten = excluded.daten, updated_at = now()
  where public.kraftstoff_kv_eintraege.daten is distinct from excluded.daten`, [Q, teil, id, JSON.stringify(daten)]);
const BASIS = (id, x = {}) => ({ id, transaktionId: "tx-" + id, dateiId: "f-" + id + "-1", dateien: ["f-" + id + "-1", "f-" + id + "-2"],
  belegBetrag: 50, betragGesendet: 50, status: "eingereicht", ocrTickets: [{ datum: "2026-11-28", betrag: 50 }],
  createdAt: "2026-11-28T09:00:00Z", ...x });
const md5 = async () => (await eins(`select md5(p.prosrc) m from pg_proc p where p.oid = to_regprocedure('${SIG}')`)).m;
const zeile = (id) => eins("select * from public.kraftstoff_lexoffice_belege where beleg_id = $1 and teil_id is null", [id]);

/** Le parcours du défaut : envoyé (ou Testlauf) → Prüfung rouverte → redéposé (autre ticket, même montant, ou le même). */
async function parcours(id, { gesendet = true, gleicheDateien = false } = {}) {
  await spiegel("anfragen", "an-" + id, { id: "an-" + id, maId: "ma-x-" + id, name: "Testperson " + id.toUpperCase(), status: "beleg_erhalten" });
  await spiegel("transaktionen", "tx-" + id, { id: "tx-" + id, anfrageId: "an-" + id, betrag: 50 });
  await spiegel("belege", id, BASIS(id));
  await spiegel("belege", id, BASIS(id, { status: "geprueft", geprueftAm: "2026-12-01T10:00:00Z" }));
  // l'envoi (ce que font Freigabe, holen en mode réel et ergebnis) — ou un Testlauf, rien de parti
  if (gesendet) await q(`update public.kraftstoff_lexoffice_belege set status = 'gesendet', lexoffice_voucher_id = $2, post_versucht = true,
    versuche = 1, hochgeladen = jsonb_build_object('f-' || $1 || '-1', true, 'f-' || $1 || '-2', true), datei_hochgeladen = true,
    freigegeben_am = '2026-12-01T10:05:00Z', gesendet_am = '2026-12-01T10:06:00Z' where beleg_id = $1`, [id, VOUCHER]);
  else await q(`update public.kraftstoff_lexoffice_belege set status = 'trocken', versuche = 1, trocken_am = '2026-12-01T10:06:00Z',
    freigegeben_am = '2026-12-01T10:05:00Z' where beleg_id = $1`, [id]);
  await spiegel("belege", id, BASIS(id, { status: "eingereicht", notiz: "Prüfung wieder geöffnet" }));   // le retrait
  const retrait = await zeile(id);
  const neu = gleicheDateien ? {} : { dateiId: "f-" + id + "-neu", dateien: ["f-" + id + "-neu"] };
  await spiegel("belege", id, BASIS(id, { status: "geprueft", geprueftAm: "2026-12-02T10:00:00Z", ...neu }));
  return { retrait, nachher: await zeile(id) };
}
/** La ligne sans ce qui dépend de l'id ou de l'horloge : ce qui doit être identique d'un monde à l'autre. */
const form = (z, id) => {
  const o = { ...z };
  for (const k of ["id", "eingereiht_am", "aktualisiert_am", "naechster_versuch", "voucher_nummer"]) delete o[k];
  o.zurueckgezogen_am = o.zurueckgezogen_am == null ? null : "gesetzt";
  return JSON.parse(JSON.stringify(o).split(id).join("ID"));
};

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG_F] });
  await schalter({ [CLE]: "an" });
}, 900_000);
afterAll(async () => { await db?.close(); });

let TEMOIN;
describe("T3 · ① témoin, corps de 20261201005140", () => {
  it("le ticket remplacé de même montant efface la marque : « gesendet » vert, pièces d'hier, aucun avertissement", async () => {
    expect(await md5()).toBe(MD5_005140);
    const { retrait, nachher } = await parcours("t3a");
    expect(retrait).toMatchObject({ status: "gesendet" });
    expect(retrait.zurueckgezogen_am).not.toBeNull();
    expect(lexofficeAnzeige(retrait).zurueckgezogen).toBe("Nicht mehr angenommen — in Lexoffice prüfen");
    expect(nachher).toMatchObject({ status: "gesendet", datei_ids: ["f-t3a-1", "f-t3a-2"], zurueckgezogen_am: null });
    expect(lexofficeAnzeige(nachher)).toMatchObject({ text: "an Lexoffice gesendet", farbe: "gruen", zurueckgezogen: null, geaendert: null });
    TEMOIN = form(nachher, "t3a");
  });
});

describe("T3 · 20261206100500 posée", () => {
  let pose = "absente";
  beforeAll(async () => { if (MIG) pose = await ex(MIG); });   // absente (base) : chaque cas ci-dessous est ROUGE, pas sauté


  it("② clé absente puis « aus » : la ligne d'hier, champ par champ", async () => {
    expect(pose, MIG_F).toBe("ok");
    expect(await md5()).not.toBe(MD5_005140);
    expect(form((await parcours("t3b")).nachher, "t3b")).toEqual(TEMOIN);
    await schalter({ [NEU]: "aus" });
    expect(form((await parcours("t3c")).nachher, "t3c")).toEqual(TEMOIN);
    await ohneSchalter(NEU);
  });

  it("③ clé AN : la marque reste → « in Lexoffice prüfen » ; statut, pièces, voucher, montants inchangés", async () => {
    await schalter({ [NEU]: "an" });
    const { retrait, nachher } = await parcours("t3d");
    expect(nachher.zurueckgezogen_am).toEqual(retrait.zurueckgezogen_am);
    expect(nachher).toMatchObject({ status: "gesendet", lexoffice_voucher_id: VOUCHER, datei_ids: ["f-t3d-1", "f-t3d-2"],
      betrag_gesendet: "50.00", betrag_aktuell: "50.00", post_versucht: true });
    expect(lexofficeAnzeige(nachher)).toMatchObject({ text: "an Lexoffice gesendet", zurueckgezogen: "Nicht mehr angenommen — in Lexoffice prüfen" });
    // seule la marque diffère de la ligne d'hier
    expect({ ...form(nachher, "t3d"), zurueckgezogen_am: null }).toEqual(TEMOIN);
    // une Prüfung de plus (rejeu geprueft → geprueft) n'efface rien
    await spiegel("belege", "t3d", BASIS("t3d", { status: "geprueft", geprueftAm: "2026-12-02T10:00:00Z", dateiId: "f-t3d-neu", dateien: ["f-t3d-neu"], notiz: "x" }));
    expect((await zeile("t3d")).zurueckgezogen_am).not.toBeNull();
    await ohneSchalter(NEU);
  });

  it("④ clé AN, le MÊME ticket réaccepté, ou un Testlauf (rien de parti) : la marque s'efface, comme hier", async () => {
    await schalter({ [NEU]: "an" });
    const gleich = await parcours("t3e", { gleicheDateien: true });
    expect(gleich.retrait.zurueckgezogen_am).not.toBeNull();
    expect(gleich.nachher).toMatchObject({ status: "gesendet", zurueckgezogen_am: null });
    // les mêmes pièces dans un autre ordre : pas un autre ticket → effacée
    await spiegel("belege", "t3e", BASIS("t3e", { status: "eingereicht", notiz: "noch einmal" }));
    expect((await zeile("t3e")).zurueckgezogen_am).not.toBeNull();
    await spiegel("belege", "t3e", BASIS("t3e", { status: "geprueft", geprueftAm: "2026-12-03T10:00:00Z", dateiId: "f-t3e-2", dateien: ["f-t3e-2", "f-t3e-1"] }));
    expect((await zeile("t3e")).zurueckgezogen_am).toBeNull();
    const trocken = await parcours("t3f", { gesendet: false });
    expect(trocken.retrait).toMatchObject({ status: "trocken" });
    expect(trocken.retrait.zurueckgezogen_am).not.toBeNull();
    expect(trocken.nachher).toMatchObject({ status: "trocken", zurueckgezogen_am: null });
    await ohneSchalter(NEU);
  });

  it("⑤ garde, rejeu, definer, inverse, ETAT-CIBLE.json", async () => {
    const neu = await md5();
    expect(await ex(MIG)).toBe("ok");   // rejouable
    expect(await md5()).toBe(neu);
    const p = await eins(`select p.prosecdef d, p.proconfig c from pg_proc p where p.oid = to_regprocedure('${SIG}')`);
    expect(p.d).toBe(true);
    expect(p.c).toEqual(["search_path=\"\""]);
    expect(MIG).not.toMatch(/\bdelete\s+from\b/i);
    // inverse : 55000 sous la clé AN, rien d'écrit ; puis le corps de 005140 à l'octet ; rejouable ; re-pose
    await schalter({ [NEU]: "an" });
    expect(await ex(INV)).toBe("55000");
    expect(await md5()).toBe(neu);
    await ohneSchalter(NEU);
    expect(await ex(INV)).toBe("ok");
    expect(await md5()).toBe(MD5_005140);
    expect(await ex(INV)).toBe("ok");
    expect(await ex(MIG)).toBe("ok");
    expect(await md5()).toBe(neu);
    // un corps inconnu : la migration et l'inverse refusent, rien n'est écrit
    await db.exec(`create or replace function ${SIG.replace("(text, text, text, text, text, text[])", "(p_beleg text, p_teil text, p_betrag_roh text, p_am_roh text, p_ocr text, p_dateien text[])")}
      returns void language plpgsql security definer set search_path = '' as $$ begin null; end; $$`);
    const fremd = await md5();
    expect(await ex(MIG)).toBe("55000");
    expect(await ex(INV)).toBe("55000");
    expect(await md5()).toBe(fremd);
    const etat = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/schalter/ETAT-CIBLE.json"), "utf8"));
    expect(etat.eintraege.find((e) => e.cle === NEU)).toMatchObject({ quelle: "read_from", prod: null, staging: null, valeur_ein: "an", migration: MIG_F });
  });
});
