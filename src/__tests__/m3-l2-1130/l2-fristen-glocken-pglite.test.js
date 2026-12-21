// ============================================================
//  M3 · LOT L2 (30.11.2026) — les rappels serveur Mietmaterial (C15) et Stellungnahme (C39) :
//  l2_fristen_glocken_ticken() (migration 20261130110000_l2_fristen_glocken_server.sql), PGlite,
//  toutes les migrations. DONNÉES INVENTÉES (locations, affaires, comptes, ids).
//   ① la migration est là (rouge sur la base train49 : aucun rappel serveur)
//   ② AUS (clés absentes) : le tick ne pose et ne retire RIEN ; waechter_uhr.aktiv = false → « aus »
//   ③ PARITÉ Miete : les paliers du serveur sont ceux de l'écran (miete.js#mieteHinweise, sans
//      « Baustelle beendet ») ; la Kaution due est celle de « Kaution offen » (kautionStand) rendue ≥ 14 j
//   ④ Miete AN : cloches dispo:material, `an` renseigné ; la Kaution SEULEMENT aux comptes material.miete_geld
//   ⑤ rejouer = 0 ligne ; un retour confirmé, une Kaution erstattet, un palier passé → retirés, sans DELETE
//   ⑥ PARITÉ Stellungnahme (logic.js#unbeantwortetVon) : MA relancé à 3 j, Disposition à 7 j ;
//      répondue / tranchée / récente / close : rien ; répondre → la relance est retirée
//   ⑦ la nuit (02:00 Berlin) : rien n'est posé, le retrait continue ; source illisible : aucun balayage
//   ⑧ waechter:glocken_recht = an : la relance Dispo et le retour suivent le droit du domaine
//   ⑨ personne n'exécute ces fonctions
//   ⑩ une date impossible (2026-02-30) ou un instant illisible ne fait sauter que SA ligne : le tick et l'autre
//      famille tournent ; le juge de date est celui de l'écran (mieteTag)
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { mieteHinweise, mieteTag } from "../../modules/material/miete.js";
import { kautionStand } from "../../modules/material/mieteKaution.js";
import { unbeantwortetVon } from "../../modules/notation/logic.js";

const MIG = "20261130110000_l2_fristen_glocken_server.sql";
const J = "2026-11-30T09:00:00.000Z";            // 10:00 à Berlin
const HEUTE = "2026-11-30";
const NACHT = "2026-12-01T01:00:00.000Z";        // 02:00 à Berlin
const MAT = "00000000-0000-4000-8000-0000000c1501", MAT2 = "00000000-0000-4000-8000-0000000c1502",
  EL = "00000000-0000-4000-8000-0000000c1503", MA1 = "00000000-0000-4000-8000-0000000c1504",
  MA2 = "00000000-0000-4000-8000-0000000c1505";

const MIETE = [
  { id: "r-bald", bezeichnung: "Leitbake", baustelle: "BS-A", beginn: "2026-11-01", rueckgabeGeplant: "2026-12-02" },
  { id: "r-heute", bezeichnung: "Absperrgitter", baustelle: "BS-A", beginn: "2026-11-01", rueckgabeGeplant: "2026-11-30" },
  { id: "r-ueber", bezeichnung: "Ampel", baustelle: "BS-B", beginn: "2026-11-01", rueckgabeGeplant: "2026-11-27" },
  { id: "r-spaet", bezeichnung: "Tafel", baustelle: "BS-B", beginn: "2026-11-01", rueckgabeGeplant: "2026-12-10" },
  { id: "r-arch", bezeichnung: "Kegel", baustelle: "BS-C", beginn: "2026-10-01", rueckgabeGeplant: "2026-11-01", archiv: { art: "storniert" } },
  { id: "r-kaution", bezeichnung: "Anhänger", baustelle: "BS-C", beginn: "2026-10-01", rueckgabeGeplant: "2026-11-10",
    rueckgabeIst: "2026-11-10", status: "zurueckgegeben", nebenkosten: [{ id: "nk1", art: "kaution", betrag: 500 }] },
  { id: "r-jung", bezeichnung: "Leuchte", baustelle: "BS-C", beginn: "2026-10-01", rueckgabeGeplant: "2026-11-25",
    rueckgabeIst: "2026-11-25", status: "zurueckgegeben", nebenkosten: [{ id: "nk1", art: "kaution", betrag: 100 }] },
  { id: "r-erstattet", bezeichnung: "Schild", baustelle: "BS-C", beginn: "2026-10-01", rueckgabeGeplant: "2026-11-01",
    rueckgabeIst: "2026-11-01", status: "zurueckgegeben", nebenkosten: [{ id: "nk1", art: "kaution", betrag: 200 }], kautionErstattet: { am: "2026-11-05" } },
  { id: "r-ohne", bezeichnung: "Pfosten", baustelle: "BS-C", beginn: "2026-10-01", rueckgabeGeplant: "2026-11-01",
    rueckgabeIst: "2026-11-01", status: "zurueckgegeben", nebenkosten: [{ id: "nk1", art: "lieferung", betrag: 50 }] },
];
const STELL = [
  { id: "st1", status: "offen", betreff: "Warnweste", baustelle: "BS-A", createdAt: "2026-11-26T08:00:00.000Z",
    verursacher: ["m-1", "m-2"], antworten: { "m-2": { text: "Version" } }, schuldfrage: {}, erstelltVon: "einsatzleiter" },
  { id: "st2", status: "offen", betreff: "Verspätung", createdAt: "2026-11-20T08:00:00.000Z",
    verursacher: ["m-1"], antworten: {}, schuldfrage: {}, erstelltVon: "einsatzleiter" },
  { id: "st3", status: "offen", betreff: "Neu", createdAt: "2026-11-29T08:00:00.000Z", verursacher: ["m-1"], antworten: {} },
  { id: "st4", status: "erledigt", betreff: "Alt", createdAt: "2026-11-01T08:00:00.000Z", verursacher: ["m-1"], antworten: {} },
  { id: "st5", status: "offen", betreff: "Entschieden", createdAt: "2026-11-01T08:00:00.000Z",
    verursacher: ["m-2"], antworten: {}, schuldfrage: { "m-2": { status: "verschuldet" } } },
];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const ticken = async (jetzt = J) => (await eins("select public.l2_fristen_glocken_ticken($1::timestamptz) r", [jetzt])).r;
const setzen = (key, s) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [key, JSON.stringify(s)]);
const schalter = (k, v) => q(v == null
  ? "update public.app_config set value = value - $1::text where key = 'read_from'"
  : "update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text) where key = 'read_from'", v == null ? [k] : [k, v]);
const glocken = (typen) => q(`select empfaenger_id e, an, typ, quelle_id, prioritaet::text p, ziel, zurueckgezogen_am is not null weg
  from public.notifications where typ = any($1) order by quelle_id, empfaenger_id`, [typen]);
const MIETE_TYPEN = ["material_miete_rueckgabe_faellig", "material_miete_kaution_offen"];
const STELL_TYPEN = ["stellungnahme_erinnerung", "stellungnahme_ohne_antwort"];

beforeAll(async () => {
  const alle = migrationsListe();
  if (!alle.includes(MIG)) return;
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of alle) if (f < MIG) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'mat@l2.test'), ($2, 'mat2@l2.test'), ($3, 'el@l2.test'), ($4, 'm1@l2.test'), ($5, 'm2@l2.test')", [MAT, MAT2, EL, MA1, MA2]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'mat@l2.test', 'disposition', 'material', 'Mat Eins', true), ($2, 'mat2@l2.test', 'disposition', 'master', 'Mat Zwei', true), ($3, 'el@l2.test', 'disposition', 'einsatzleiter', 'Ein Satz', true)", [MAT, MAT2, EL]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'm1@l2.test', 'mitarbeiter', 'm-1', 'Ma Eins', true), ($2, 'm2@l2.test', 'mitarbeiter', 'm-2', 'Ma Zwei', true)", [MA1, MA2]);
  await spielen(db, MIG);
  await spielen(db, MIG);   // rejouable
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await setzen("state:material", { inventar: [], bewegungen: [], miete: MIETE });
  await setzen("state:notation", { regeln: null, stellungnahmen: STELL, bewertungEreignisse: [], notenVorschlaege: [] });
}, 900_000);
afterAll(async () => { if (db) await db.close(); });

describe("M3 L2 · rappels serveur Mietmaterial et Stellungnahme", () => {
  it("① la migration existe (base train49 : aucun rappel serveur pour ces deux familles)", () => {
    expect(migrationsListe()).toContain(MIG);
  });

  it("② AUS : clés absentes → ni pose ni retrait ; waechter_uhr.aktiv = false → « aus »", async () => {
    const r = await ticken();
    expect(r.lauf).toBe("gelaufen");
    expect(r.miete).toBeUndefined(); expect(r.stellungnahme).toBeUndefined();
    expect(await glocken([...MIETE_TYPEN, ...STELL_TYPEN])).toEqual([]);
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    await schalter("material:miete_glocke_server_1130", "an");
    expect((await ticken()).lauf).toBe("aus");
    expect(await glocken(MIETE_TYPEN)).toEqual([]);
    await q("update public.waechter_uhr set aktiv = true where id = 1");
    await schalter("material:miete_glocke_server_1130", null);
  });

  it("③ PARITÉ Miete : paliers et Kaution du serveur = ceux de l'écran", async () => {
    const soll = (await q("select o_quelle from public._l2_miete_soll($1::jsonb, $2::timestamptz) order by 1", [JSON.stringify({ miete: MIETE }), J])).map((x) => x.o_quelle);
    const client = [];
    for (const m of MIETE) {
      for (const h of mieteHinweise(m, HEUTE, "")) if (h.art === "ueberfaellig" || h.art === "bald")
        client.push(`material-miete-faellig:${m.id}:${m.rueckgabeGeplant}:${h.art}`);
      const k = kautionStand(m);
      if (!m.archiv && k && k.status === "offen" && m.rueckgabeIst
        && (Date.parse(HEUTE) - Date.parse(m.rueckgabeIst)) / 86400000 >= 14)
        client.push(`material-miete-kaution:${m.id}:${m.rueckgabeIst}`);
    }
    expect(soll).toEqual(client.sort());
    expect(soll).toEqual([
      "material-miete-faellig:r-bald:2026-12-02:bald", "material-miete-faellig:r-heute:2026-11-30:bald",
      "material-miete-faellig:r-ueber:2026-11-27:ueberfaellig", "material-miete-kaution:r-kaution:2026-11-10",
    ]);
    const texte = (await q("select o_text from public._l2_miete_soll($1::jsonb, $2::timestamptz)", [JSON.stringify({ miete: MIETE }), J])).map((x) => x.o_text).join(" ");
    expect(texte).not.toMatch(/500|€/);   // jamais le montant
  });

  it("④ Miete AN : dispo:material ; la Kaution seulement chez material.miete_geld", async () => {
    await schalter("material:miete_glocke_server_1130", "an");
    const r = await ticken();
    expect(r.miete).toEqual({ soll: 4, gesetzt: 8, zurueckgezogen: 0 });
    const g = await glocken(MIETE_TYPEN);
    expect(new Set(g.map((x) => x.an))).toEqual(new Set(["dispo:material"]));
    expect(new Set(g.map((x) => x.e))).toEqual(new Set([MAT, MAT2]));
    expect(g.every((x) => x.p === "wichtig" && x.ziel.view === "material" && !x.weg)).toBe(true);
    // un compte du tronc dispo:material (ici le master) SANS material.miete_geld : retour oui, Kaution non
    await q("update public.role_permissions set permission = 'material.miete_geld_l2_banc' where permission = 'material.miete_geld' and rolle::text = any (public.rollen_von($1))", [MAT2]);
    await q("update public.notifications set zurueckgezogen_am = now() where empfaenger_id = $1", [MAT2]);
    await setzen("state:material", { inventar: [], bewegungen: [], miete: [...MIETE,
      { id: "r-k2", bezeichnung: "Bühne", baustelle: "BS-D", beginn: "2026-10-01", rueckgabeGeplant: "2026-11-01",
        rueckgabeIst: "2026-11-01", status: "zurueckgegeben", nebenkosten: [{ id: "nk1", art: "kaution", betrag: 80 }] },
      { id: "r-r2", bezeichnung: "Zaun", baustelle: "BS-D", beginn: "2026-11-01", rueckgabeGeplant: "2026-12-01" }] });
    await ticken();
    const k2 = (await glocken(MIETE_TYPEN)).filter((x) => x.quelle_id.includes(":r-k2:") || x.quelle_id.includes(":r-r2:"));
    expect(k2.filter((x) => x.quelle_id.includes(":r-k2:")).map((x) => x.e)).toEqual([MAT]);
    expect(k2.filter((x) => x.quelle_id.includes(":r-r2:")).map((x) => x.e).sort()).toEqual([MAT, MAT2].sort());
    await q("update public.role_permissions set permission = 'material.miete_geld' where permission = 'material.miete_geld_l2_banc'");
    await setzen("state:material", { inventar: [], bewegungen: [], miete: MIETE });
  });

  it("⑤ rejouer = 0 ligne ; retour confirmé, Kaution erstattet, palier passé → retirés (sans DELETE)", async () => {
    const vor = (await eins("select count(*)::int n from public.notifications")).n;
    const r = await ticken();
    expect(r.miete.gesetzt).toBe(0);
    const zuruck = MIETE.map((m) => (m.id === "r-ueber" ? { ...m, rueckgabeIst: "2026-11-29", status: "zurueckgegeben" }
      : m.id === "r-kaution" ? { ...m, kautionErstattet: { am: "2026-11-29" } } : m));
    await setzen("state:material", { inventar: [], bewegungen: [], miete: zuruck });
    await ticken();
    const g = (await glocken(MIETE_TYPEN)).filter((x) => x.e === MAT);
    for (const x of g) {
      const weg = x.quelle_id.includes(":r-ueber:") || x.quelle_id.includes(":r-kaution:")
        || x.quelle_id.includes(":r-k2:") || x.quelle_id.includes(":r-r2:");
      expect(x.weg, x.quelle_id).toBe(weg);
    }
    expect((await eins("select count(*)::int n from public.notifications")).n).toBe(vor);   // rien d'effacé
    // le palier passe : r-heute devient überfällig le lendemain → « bald » retiré, « ueberfaellig » posé
    await ticken("2026-12-01T09:00:00.000Z");
    const h = (await glocken(MIETE_TYPEN)).filter((x) => x.quelle_id.includes(":r-heute:"));
    expect(h.filter((x) => x.quelle_id.endsWith(":bald")).every((x) => x.weg)).toBe(true);
    expect(h.filter((x) => x.quelle_id.endsWith(":ueberfaellig")).every((x) => !x.weg)).toBe(true);
    expect(h.filter((x) => x.quelle_id.endsWith(":ueberfaellig")).length).toBe(2);
    await schalter("material:miete_glocke_server_1130", null);
  });

  it("⑥ PARITÉ Stellungnahme : MA à 3 j, Disposition à 7 j ; répondre retire la relance", async () => {
    const soll = (await q("select o_quelle, o_an from public._l2_stellungnahme_soll($1::jsonb, $2::timestamptz, true) order by 1", [JSON.stringify({ stellungnahmen: STELL }), J]));
    const client = STELL.filter((s) => s.status === "offen" && (Date.parse(HEUTE) - Date.parse(s.createdAt.slice(0, 10))) / 86400000 >= 3)
      .flatMap((s) => unbeantwortetVon(s).filter((ma) => !((s.schuldfrage || {})[ma]) || s.schuldfrage[ma].status === "offen")
        .map((ma) => `stellungnahme-erinnerung:${s.id}:${ma}`));
    expect(soll.filter((x) => x.o_quelle.startsWith("stellungnahme-erinnerung:")).map((x) => x.o_quelle)).toEqual(client.sort());
    expect(soll).toEqual([
      { o_quelle: "stellungnahme-erinnerung:st1:m-1", o_an: "ma:m-1" },
      { o_quelle: "stellungnahme-erinnerung:st2:m-1", o_an: "ma:m-1" },
      { o_quelle: "stellungnahme-ohne-antwort:st2:m-1", o_an: "dispo:einsatzleiter" },
    ]);
    await schalter("notation:stellungnahme_erinnerung_1130", "an");
    const r = await ticken();
    expect(r.stellungnahme).toEqual({ soll: 3, gesetzt: 4, zurueckgezogen: 0 });   // dispo:einsatzleiter = l'Einsatzleitung ET le master
    const g = await glocken(STELL_TYPEN);
    expect(g.map((x) => [x.quelle_id, x.e, x.p])).toEqual([
      ["stellungnahme-erinnerung:st1:m-1", MA1, "wichtig"],
      ["stellungnahme-erinnerung:st2:m-1", MA1, "wichtig"],
      ...[EL, MAT2].sort().map((e) => ["stellungnahme-ohne-antwort:st2:m-1", e, "info"]),
    ]);
    expect(g[0].ziel).toEqual({ tab: "antr", modal: "gespraech" });   // notation:bitte_zur_karte absent (AUS) : le formulaire
    // le MA répond à st2 : ses deux rappels de st2 tombent, st1 reste
    await setzen("state:notation", { stellungnahmen: STELL.map((s) => (s.id === "st2"
      ? { ...s, status: "erledigt", antworten: { "m-1": { text: "Meine Version" } } } : s)) });
    expect((await ticken()).stellungnahme).toEqual({ soll: 1, gesetzt: 0, zurueckgezogen: 3 });
    expect((await glocken(STELL_TYPEN)).map((x) => [x.quelle_id, x.weg])).toEqual([
      ["stellungnahme-erinnerung:st1:m-1", false], ["stellungnahme-erinnerung:st2:m-1", true], ["stellungnahme-ohne-antwort:st2:m-1", true], ["stellungnahme-ohne-antwort:st2:m-1", true]]);
  });

  it("⑦ la nuit rien n'est posé (le retrait continue) ; source illisible : aucun balayage", async () => {
    await setzen("state:notation", { stellungnahmen: [...STELL.filter((s) => s.id !== "st2"),
      { id: "st6", status: "offen", betreff: "Nacht", createdAt: "2026-11-25T08:00:00.000Z", verursacher: ["m-2"], antworten: {} }] });
    const r = await ticken(NACHT);
    expect(r.setzen).toBe(false);
    expect(r.stellungnahme.gesetzt).toBe(0);
    expect((await glocken(STELL_TYPEN)).some((x) => x.quelle_id.includes(":st6:"))).toBe(false);
    await q("update public.app_state set value = '[]' where key = 'state:notation'");
    const r2 = await ticken();
    expect(r2.stellungnahme).toBe("ohne_quelle");
    expect((await glocken(STELL_TYPEN)).find((x) => x.quelle_id === "stellungnahme-erinnerung:st1:m-1").weg).toBe(false);
    await setzen("state:notation", { stellungnahmen: STELL });
  });

  it("⑧ waechter:glocken_recht = an : la relance Dispo suit schreiben.notation", async () => {
    await schalter("waechter:glocken_recht", "an");
    await q("update public.role_permissions set permission = 'schreiben.notation_l2_banc' where permission = 'schreiben.notation' and rolle::text = any (public.rollen_von($1))", [EL]);
    await setzen("state:notation", { stellungnahmen: [{ id: "st7", status: "offen", betreff: "Recht", createdAt: "2026-11-10T08:00:00.000Z", verursacher: ["m-2"], antworten: {}, erstelltVon: "einsatzleiter" }] });
    await ticken();
    const g = (await glocken(STELL_TYPEN)).filter((x) => x.quelle_id.includes(":st7:"));
    // le MA oui ; la Disposition : le master (droit gardé) oui, l'Einsatzleitung sans le droit non
    expect(g.map((x) => [x.typ, x.e])).toEqual([["stellungnahme_erinnerung", MA2], ["stellungnahme_ohne_antwort", MAT2]]);
    await q("update public.role_permissions set permission = 'schreiben.notation' where permission = 'schreiben.notation_l2_banc'");
    await schalter("waechter:glocken_recht", null);
    await schalter("notation:stellungnahme_erinnerung_1130", null);
  });

  it("⑨ personne n'exécute le tick ni les règles", async () => {
    for (const f of ["public.l2_fristen_glocken_ticken(timestamptz)", "public._l2_miete_soll(jsonb, timestamptz)", "public._l2_stellungnahme_soll(jsonb, timestamptz, boolean)", "public._l2_tag(text)", "public._l2_berliner_tag(text)"])
      for (const r of ["anon", "authenticated", "service_role"])
        expect((await eins(`select has_function_privilege('${r}', '${f}', 'execute') d`)).d, `${r} ${f}`).toBe(false);
  });

  it("⑩ une date impossible ne fait sauter que SA ligne : le tick et l'autre famille tournent", async () => {
    const tage = ["2026-02-30", "2026-02-28", "2028-02-29", "2027-02-29", "2026-13-01", "2026-00-10", "2026-04-31", "2026-12-31",
      "0999-01-01", "2026-11-30T00:00", " 2026-11-30", "2026-1-01", "", null];
    for (const t of tage) {
      const r = (await eins("select public._l2_tag($1)::text d", [t])).d;
      expect(r || "", String(t)).toBe(mieteTag(t));
    }
    expect((await eins("select public._l2_berliner_tag('2026-11-26T23:30:00.000Z')::text d")).d).toBe("2026-11-27");
    for (const t of ["2026-02-30T08:00:00.000Z", "2026-11-26T25:00:00Z", "2026-11-26T08:61:00Z", "2026-11-26T08:00:00+99:00", "kein Datum", "2026-11-26"])
      expect((await eins("select public._l2_berliner_tag($1) d", [t])).d, t).toBe(null);
    await schalter("material:miete_glocke_server_1130", "an");
    await schalter("notation:stellungnahme_erinnerung_1130", "an");
    await setzen("state:material", { inventar: [], bewegungen: [], miete: [
      MIETE[0],
      { id: "r-kaputt", bezeichnung: "Kaputt", baustelle: "BS-X", beginn: "2026-11-01", rueckgabeGeplant: "2026-02-30" },
      { id: "r-kaputt2", bezeichnung: "Kaputt", baustelle: "BS-X", beginn: "2026-10-01", rueckgabeGeplant: "2026-11-01",
        rueckgabeIst: "2026-11-31", status: "zurueckgegeben", nebenkosten: [{ id: "nk1", art: "kaution", betrag: 10 }] },
      { id: "r-kaputt3", bezeichnung: "Kaputt", baustelle: "BS-X", beginn: "2026-10-01", rueckgabeGeplant: "2026-11-01",
        rueckgabeIst: "2026-11-01", status: "zurueckgegeben", nebenkosten: [{ id: "nk1", art: "kaution", betrag: 10 }], kautionErstattet: { am: "2026-11-31" } }] });
    await setzen("state:notation", { stellungnahmen: [STELL[0],
      { id: "st-kaputt", status: "offen", betreff: "Kaputt", createdAt: "2026-02-30T08:00:00.000Z", verursacher: ["m-2"], antworten: {} }] });
    const r = await ticken();
    expect(r.lauf).toBe("gelaufen");
    // r-kaputt3 : Kaution « erstattet am 31.11. » n'est pas un jour → offen, comme kautionStand à l'écran
    expect(kautionStand({ nebenkosten: [{ art: "kaution", betrag: 10 }], kautionErstattet: { am: "2026-11-31" } }).status).toBe("offen");
    const soll = (await q("select o_quelle from public._l2_miete_soll((select value::jsonb from public.app_state where key = 'state:material'), $1::timestamptz) order by 1", [J])).map((x) => x.o_quelle);
    expect(soll).toEqual(["material-miete-faellig:r-bald:2026-12-02:bald", "material-miete-kaution:r-kaputt3:2026-11-01"]);
    expect(r.miete.soll).toBe(2);
    expect(r.stellungnahme.soll).toBe(1);   // st1 seul ; st-kaputt saute
    await schalter("material:miete_glocke_server_1130", null);
    await schalter("notation:stellungnahme_erinnerung_1130", null);
  });
});
