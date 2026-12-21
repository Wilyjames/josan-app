// ============================================================
//  NUIT 1121 · M8.lnw (verdict de M6, point b) — LE CHEMIN DE LA PROD.
//
//  La lecture qui referme la carte du Mitarbeiter est `sGet("state:ln")`. En prod, `state:ln`
//  est servi par les lignes (read_from : schreib_zeile.ln / lies_zeile.ln = "ein") et le
//  Mitarbeiter n'en lit que SA part (`app_state_eigen_lesen` : ses propres Schichten).
//  Question : voit-il SON dépôt, avec sa date, par cette porte ? Ici : PGlite, toutes les
//  migrations, le vrai client (`lib/storage.js` → `supabase.js`), le compte Mitarbeiter.
//   ① la carte de la prod posée, la demande lui est adressée : il la lit (1) ;
//   ② il dépose par la porte du client ; sa lecture de state:ln rend son rec, avec `ts` ;
//   ③ clé AN : sa carte n'est plus « offen » (0) — ROUGE sur la base (1) ;
//   ④ témoin, clé AUS : comme sur la base (1) ;
//   ⑤ le dépôt d'un AUTRE chantier, où il n'est pas planifié, ne lui est pas rendu et ne referme rien.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { G, MA, U, admin, schalter, aufbauen, abbauen } from "../umzug-u5/_u5-pglite.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const LK = "state:ln", AK = "state:lnanfragen", SCHALTER = "ln:anfrage_ma_erfuellt_1121";
const PROD = { "schreib_zeile.ln": "ein", "lies_zeile.ln": "ein", "schreib_zeile.lnanfragen": "ein", "lies_zeile.lnanfragen": "ein", ln: "kv" };
const ICH = { id: "u5-ma", name: "Probe Person" };
const zelle = (name, id) => ["Monteur", name, "", "", id, ""];
const leer = () => ["", "", "", ""];
const jetzt = new Date();
const WOCHE = {   // forme packWeek ; une semaine à venir, bloc 0 : lui le mardi (d=1) ; bloc 1 : un autre
  tag: "KW43", monday: new Date(Date.UTC(jetzt.getUTCFullYear(), jetzt.getUTCMonth(), jetzt.getUTCDate() + 8 - (jetzt.getUTCDay() || 7))).toISOString(),
  blocks: [
    { a: "Baustelle A", rn: "", t: ["", "A", "", "", "", "", ""], d: [], m: [], p: [[leer(), zelle(ICH.name, ICH.id), leer(), leer(), leer(), leer(), leer()]] },
    { a: "Baustelle B", rn: "", t: ["", "B", "", "", "", "", ""], d: [], m: [], p: [[leer(), zelle("Andere Person", "u5-x"), leer(), leer(), leer(), leer(), leer()]] },
  ],
};
const VOR = new Date(Date.now() - 3600e3).toISOString();
const ANFRAGEN = [
  { id: "a-1", key: "KW43|0", tag: "KW43", bi: 0, titel: "Baustelle A", status: "offen", mahnungen: 0, createdAt: VOR, empfaenger: [{ id: ICH.id, name: ICH.name }] },
  { id: "a-2", key: "KW43|1", tag: "KW43", bi: 1, titel: "Baustelle B", status: "offen", mahnungen: 0, createdAt: VOR, empfaenger: [{ id: ICH.id, name: ICH.name }] },
];
const vergessen = () => { U.S.kontoWerteVergessen && U.S.kontoWerteVergessen(); U.S._resetFuerTests && U.S._resetFuerTests();
  window.storage._lesePufferFuerBank && window.storage._lesePufferFuerBank(); window.storage._eintragFuerBank && window.storage._eintragFuerBank(); };
let R;
const meine = async () => { vergessen(); return (await R.lnAnfrageRepository.fuerMitarbeiter(ICH.id, ICH.name)).map((a) => a.id).sort(); };

beforeAll(async () => {
  await aufbauen({ [LK]: {}, [AK]: ANFRAGEN, "plan:week:KW43": WOCHE, "app:stammdaten": { firma: "J", schreibrechte: {}, mitarbeiter: [{ id: ICH.id, name: ICH.name }, { id: "u5-x", name: "Andere Person" }] } });
  await import("../../lib/umzug/d7Zeilen.js");   // comme main.jsx : ln déclare sa porte de lignes
  R = await import("../../modules/ln/anfrageRepository.js");
  await schalter({ ...PROD, [SCHALTER]: "an" });
  for (const d of ["ln", "lnanfragen"])
    if ((await admin("select count(*)::int n from public.kv_zeilen_domaenen where domaene = $1", [d]))[0].n) await admin("select public.kv_zeilen_rueckfuellen($1, true)", [d]);
  G.sub = MA; vergessen();
}, 600000);
afterAll(abbauen);

describe("le Mitarbeiter lit son dépôt par la porte de la prod", { timeout: 300000 }, () => {
  it("① avant le dépôt : ses deux demandes sont ouvertes", async () => {
    expect(await meine()).toEqual(["a-1", "a-2"]);
  });

  it("② il dépose ; sa lecture de state:ln rend SON rec, avec sa date — et pas celui d'un chantier où il n'est pas", async () => {
    // hors session : le Nachweis d'un AUTRE chantier (bloc 1), déposé par un autre, après la demande
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2",
      [JSON.stringify({ "KW43|1|1": { st: "hochgeladen", wer: "Andere Person", fileId: "f-x", fname: "X.pdf", ts: new Date().toISOString() } }), LK]);
    vergessen();
    const vor = await U.S.sGet(LK, {}, { frisch: true });
    expect(Object.keys(vor || {}), "il ne lit pas le chantier d'un autre").toEqual([]);
    await U.S.sSet(LK, { ...(vor || {}), "KW43|0|1": { st: "hochgeladen", wer: ICH.name, fileId: "f-1", fname: "LN.pdf", ts: new Date().toISOString() } });
    vergessen();
    const nach = await U.S.sGet(LK, {}, { frisch: true });
    expect(Object.keys(nach || {})).toEqual(["KW43|0|1"]);
    expect(Date.parse(nach["KW43|0|1"].ts)).toBeGreaterThan(Date.parse(VOR));
    // au serveur, les deux recs sont là : le sien s'est ajouté, celui de l'autre n'a pas été écrasé
    const ganz = JSON.parse((await admin("select value from public.app_state where key = $1", [LK]))[0].value);
    expect(Object.keys(ganz).sort()).toEqual(["KW43|0|1", "KW43|1|1"]);
  });

  it("③ clé AN : la demande de SA box n'est plus « offen » ; celle de l'autre box le reste", async () => {
    expect(await meine()).toEqual(["a-2"]);
  });

  it("④ témoin, clé AUS : comme sur la base, les deux restent", async () => {
    await schalter({ ...PROD });
    expect(await meine()).toEqual(["a-1", "a-2"]);
    await schalter({ ...PROD, [SCHALTER]: "an" });
    expect(await meine()).toEqual(["a-2"]);
  });
});
