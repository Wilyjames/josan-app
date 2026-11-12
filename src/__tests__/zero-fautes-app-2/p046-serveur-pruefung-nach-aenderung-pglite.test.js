// ============================================================
//  p046 ① SERVEUR — la pièce CHANGÉE après son contrôle perd son
//  Bestandsschutz aussi côté serveur (12.11.2026, M2.reste-partiel).
//
//  Le client (verwaltung/logic.js dokumentPruefung, interrupteur
//  verwaltung:pruefung_nach_aenderung) rend « ungeprueft » pour une pièce
//  qui porte `pruefungOffenSeit`, même antérieure au Stichtag 2026-08-04.
//  Le serveur porte DEUX copies de la même règle : planbar_medizinisch(jsonb)
//  et dok_ablauf_ma_soll(date). Ce banc les joue AVANT et APRÈS la migration
//  (20261112431140), interrupteur AUS
//  et EIN, et compare au client.
//
//  Rouge avant (sans la migration : le serveur garde le Bestandsschutz d'une
//  pièce changée, EIN ou pas) ; vert après. AUS : au bit près d'avant.
//  Monde inventé. PGlite seulement : AUCUN réseau, AUCUN navigateur.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";
import { dokumentPruefung } from "../../modules/verwaltung/logic.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const MIG_NEU = "20261112431140_p046_pruefung_nach_aenderung_serveur.sql";
const DATEI = path.join(process.cwd(), "supabase/migrations", MIG_NEU);
const SCHALTER = "verwaltung:pruefung_nach_aenderung";
const ALT = "2026-01-15T08:00:00.000Z";          // avant le Stichtag : Bestand
const NEU = "2026-09-01T08:00:00.000Z";          // après : jamais contrôlée
const GEAENDERT = "2026-11-10T10:00:00.000Z";
const tag = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

const TYPEN = [{ id: "t-ba", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true, warnungTage: [60, 30, 7] }];
const D = (id, ma, x = {}) => ({ id, mitarbeiterId: ma, typId: "t-ba", createdAt: ALT, ablaufAm: tag(400), ...x });
const DOK = {
  bestand: D("d1", "p-bestand"),
  geaendert: D("d2", "p-geaendert", { pruefungOffenSeit: GEAENDERT }),
  neu: D("d3", "p-neu", { createdAt: NEU }),
  geprueftOffen: D("d4", "p-gepr", { pruefungOffenSeit: GEAENDERT, pruefung: { status: "geprueft" } }),
};
// La cloche : une pièce Bestand CHANGÉE, valable longtemps, et une neuve qui expire bientôt.
// AUS : la Bestand couvre ⇒ pas de cloche. EIN : aucune ne couvre ⇒ la pièce qui alarme sonne.
const GLOCKE = [D("g1", "p-glocke", { pruefungOffenSeit: GEAENDERT }), D("g2", "p-glocke", { createdAt: NEU, ablaufAm: tag(5) })];
const LEUTE = ["p-bestand", "p-geaendert", "p-neu", "p-gepr", "p-glocke"];
const REGELN = ["nur_abgelaufen", "auch_fehlend"];

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const schalter = (an) => q(an
  ? "update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'"
  : "update public.app_config set value = value - $1::text where key = 'read_from'", [SCHALTER]);

const messen = async () => {
  const planbar = {};
  for (const regel of REGELN) {
    await setzen("app:stammdaten", { mitarbeiter: LEUTE.map((id) => ({ id, name: id })), dokumentRegel: regel });
    const fragen = LEUTE.map((maId) => ({ maId, datum: tag(1) }));
    const r = await als(db, "teamleiter", async () => (await q("select public.planbar_medizinisch($1::jsonb) r", [JSON.stringify(fragen)]))[0].r);
    planbar[regel] = Object.fromEntries(r.map((a) => [a.maId, { planbar: a.planbar, gruende: a.gruende.map((g) => JSON.stringify(g)).sort() }]));
  }
  const glocken = (await q("select quelle_id, an, typ from public.dok_ablauf_ma_soll(current_date) order by quelle_id")).map((x) => x.quelle_id);
  return { planbar, glocken };
};
const beide = async () => { await schalter(false); const aus = await messen(); await schalter(true); const ein = await messen(); await schalter(false); return { aus, ein }; };

let VOR, NACH, GESPIELT = false;
beforeAll(async () => {
  db = await basisAufbauen({ ohne: [MIG_NEU] });   // le monde d'avant : toutes les migrations SAUF celle-ci
  await setzen("state:verwaltung", { dokumentTypen: TYPEN, maDokumente: [...Object.values(DOK), ...GLOCKE], maFunktionen: {} });
  // la cloche ne sonne que pour une fiche Mitarbeiter vivante (source_key = l'id du dossier)
  await db.exec("set session_replication_role = replica");
  await q("insert into public.mitarbeiter (id, name, source_key) values ('e0000000-0000-4000-8000-000000004601', 'Testperson Glocke', 'p-glocke')");
  await db.exec("set session_replication_role = origin");
  VOR = await beide();
  if (fs.existsSync(DATEI)) { await db.exec(fs.readFileSync(DATEI, "utf8")); GESPIELT = true; }
  NACH = await beide();
}, 1800000);
afterAll(async () => { _readFromFuerBank(null); if (db) await db.close(); });
afterEach(() => _readFromFuerBank(null));

const urteil = (m, regel, ma) => m.planbar[regel][ma];

describe("p046 ① serveur — la pièce changée n'est plus couverte par le Bestandsschutz", () => {
  it("① précondition mesurée : sur ce monde, une pièce Bestand et une pièce jamais contrôlée ne donnent pas le même jugement", () => {
    const verschieden = REGELN.some((r) => JSON.stringify(urteil(VOR.aus, r, "p-bestand")) !== JSON.stringify(urteil(VOR.aus, r, "p-neu")));
    expect(verschieden, "le monde du banc doit distinguer « geprüft » de « ungeprüft »").toBe(true);
  });

  it("② la migration est jouée", () => {
    expect(GESPIELT, DATEI).toBe(true);
  });

  it("③ EIN : planbar_medizinisch juge la pièce changée comme une pièce jamais contrôlée (comme le client)", () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    expect(dokumentPruefung(DOK.geaendert), "le client").toBe("ungeprueft");
    expect(dokumentPruefung(DOK.neu)).toBe("ungeprueft");
    for (const r of REGELN) {
      expect(urteil(NACH.ein, r, "p-geaendert"), r).toEqual(urteil(NACH.ein, r, "p-neu"));
    }
  });

  it("④ EIN : une pièce au statut posé garde son statut ; une pièce Bestand non changée garde son Bestandsschutz", () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    expect(dokumentPruefung(DOK.geprueftOffen)).toBe("geprueft");
    expect(dokumentPruefung(DOK.bestand)).toBe("geprueft");
    for (const r of REGELN) {
      expect(urteil(NACH.ein, r, "p-gepr"), r).toEqual(urteil(VOR.aus, r, "p-gepr"));
      expect(urteil(NACH.ein, r, "p-bestand"), r).toEqual(urteil(VOR.aus, r, "p-bestand"));
    }
  });

  it("⑤ EIN : dok_ablauf_ma_soll sonne pour la pièce qui expire, puisque la Bestand changée ne couvre plus", () => {
    expect(VOR.aus.glocken.filter((g) => g.includes("g2")), "avant : la Bestand couvre, pas de cloche").toEqual([]);
    expect(NACH.ein.glocken.filter((g) => g.includes("g2")).length, "après, EIN : la cloche de la pièce qui expire").toBeGreaterThan(0);
  });

  it("⑥ AUS : les deux fonctions répondent au bit près comme avant la migration", () => {
    expect(NACH.aus).toEqual(VOR.aus);
    expect(VOR.ein, "avant la migration, l'interrupteur ne change rien côté serveur").toEqual(VOR.aus);
  });

  it("⑦ les droits et attributs des deux fonctions ne bougent pas", async () => {
    const r = await q(`select p.proname, p.prosecdef, p.provolatile, p.proconfig::text cfg, p.proacl::text acl
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname in ('planbar_medizinisch', 'dok_ablauf_ma_soll') order by 1`);
    expect(r.length).toBe(2);
    for (const x of r) expect(x.prosecdef, x.proname).toBe(true);
    expect(r.find((x) => x.proname === "planbar_medizinisch").acl).toMatch(/authenticated=X/);
    expect(r.find((x) => x.proname === "dok_ablauf_ma_soll").acl).not.toMatch(/authenticated=X/);
  });
});
