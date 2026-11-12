// ============================================================
//  AUDIT G4b · 04.11.2026 — AUD-D14-001 / AUD-D14-006 sous un vrai Postgres
//  (PGlite, toutes les migrations ; 20261104070000_audit_g4b_…).
//
//  AUD-D14-001 : la décision « genehmigt/abgelehnt » d'un Nachtrag n'était
//    gardée que dans le navigateur — un porteur de schreiben.projekte
//    (projektmanager) posait « genehmigt » par une écriture directe.
//    ① projektmanager : erfasst → pruefung → eingereicht passe ;
//    ② projektmanager : eingereicht → genehmigt REFUSÉ (42501), valeur intacte ;
//      idem abgelehnt, un Nachtrag NEUF déjà genehmigt, eingereicht → abgerechnet,
//      le betrag d'un genehmigt changé, genehmigt → erfasst ;
//    ③ chefin (le droit nommé) : la décision passe ; projektmanager :
//      genehmigt → abgerechnet passe (le circuit) ; le service n'est pas jugé.
//  AUD-D14-006 : supprimer un projet effaçait ses Nachträge sans Papierkorb.
//    ④ une perte non annoncée de state:nachtraege / state:projekte est
//      refusée ; la geste (ids annoncés) dépose chaque entrée au Papierkorb.
//  ROUGE SANS LA MIGRATION : AUD_G4B_OHNE=1. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const MIGRATION = "20261104070000_audit_g4b_nachtrag_entscheiden_papierkorb.sql";
const OHNE = process.env.AUD_G4B_OHNE === "1";
const KEY = "state:nachtraege";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(drole, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U[drole], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
const version = async (key) => Number((await q("select version from public.app_state where key = $1", [key]))[0].version);
async function patchAls(drole, key, wert) {
  const v = await version(key);
  return als(drole, async () => {
    const r = await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [key, JSON.stringify(wert), v]);
    if (!r.length) { const e = new Error("0 Zeilen (RLS)"); e.code = "0ROWS"; throw e; }
    return r;
  });
}
const nt = (id, status, betrag = 950, projektId = "p-a") => ({ id, nr: "N-" + id, projektId, status, betrag, betreff: "AUDIT Mehrstunden" });
const mit = (liste, id, aend) => liste.map((n) => (n.id === id ? { ...n, ...aend } : n));

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUD-D14-001 · la décision d'un Nachtrag se juge au serveur", () => {
  it("le décor : projektmanager écrit la domaine projekte, ne tient PAS nachtrag_entscheiden ; chefin le tient", async () => {
    const recht = async (d, r) => (await als(d, () => q("select public.hat_recht($1) h", [r])))[0].h;
    expect(await recht("projektmanager", "schreiben.projekte")).toBe(true);
    expect(await recht("projektmanager", "schreiben.nachtrag_entscheiden")).toBe(false);
    expect(await recht("chefin", "schreiben.nachtrag_entscheiden")).toBe(true);
  });

  it("① projektmanager : erfasst → pruefung → eingereicht passe", async () => {
    let V = [nt("n1", "erfasst")];
    await setzen(db, KEY, V);
    V = mit(V, "n1", { status: "pruefung" });
    expect(await fehler(patchAls("projektmanager", KEY, V))).toBeNull();
    V = mit(V, "n1", { status: "eingereicht" });
    expect(await fehler(patchAls("projektmanager", KEY, V))).toBeNull();
    expect((await lesen(db, KEY)).value[0].status).toBe("eingereicht");
  });

  const VERBOTEN = [
    ["eingereicht → genehmigt", [nt("n1", "eingereicht")], (V) => mit(V, "n1", { status: "genehmigt" })],
    ["eingereicht → abgelehnt", [nt("n1", "eingereicht")], (V) => mit(V, "n1", { status: "abgelehnt" })],
    ["Nachtrag NEU, schon genehmigt", [nt("n1", "erfasst")], (V) => [...V, nt("n2", "genehmigt", 5000)]],
    ["eingereicht → abgerechnet (ohne Genehmigung)", [nt("n1", "eingereicht")], (V) => mit(V, "n1", { status: "abgerechnet" })],
    ["genehmigt : Betrag geändert", [nt("n1", "genehmigt")], (V) => mit(V, "n1", { betrag: 95000 })],
    ["genehmigt → erfasst (Entscheidung zurücknehmen)", [nt("n1", "genehmigt")], (V) => mit(V, "n1", { status: "erfasst" })],
  ];
  for (const [name, start, schritt] of VERBOTEN) {
    it(`② projektmanager : ${name} → refusé (42501), la valeur ne bouge pas`, async () => {
      await setzen(db, KEY, start);
      const r = await fehler(patchAls("projektmanager", KEY, schritt(start)));
      expect(r, "le serveur a laissé passer la décision d'un non-GF").not.toBeNull();
      expect(r.code, r.message).toBe("42501");
      expect(r.message).toMatch(/nachtrag_entscheiden_verweigert/);
      expect((await lesen(db, KEY)).value).toEqual(start);
    });
  }

  it("③ chefin décide ; projektmanager facture l'accepté ; le service n'est pas jugé", async () => {
    let V = [nt("n1", "eingereicht")];
    await setzen(db, KEY, V);
    V = mit(V, "n1", { status: "genehmigt" });
    expect(await fehler(patchAls("chefin", KEY, V))).toBeNull();
    V = mit(V, "n1", { status: "abgerechnet" });
    expect(await fehler(patchAls("projektmanager", KEY, V))).toBeNull();
    await setzen(db, KEY, [nt("n9", "genehmigt")]);
    expect((await lesen(db, KEY)).value[0].status).toBe("genehmigt");
  });

  it("③b abgelehnt → pruefung (le refus se retravaille) reste au projektmanager", async () => {
    const V = [nt("n1", "abgelehnt")];
    await setzen(db, KEY, V);
    expect(await fehler(patchAls("projektmanager", KEY, mit(V, "n1", { status: "pruefung" })))).toBeNull();
  });
});

describe("AUD-D14-006 · un projet supprimé et ses Nachträge passent par le Papierkorb", () => {
  for (const [key, domaene, V, weg] of [
    // G25 (le propriétaire 09.11.2026) : un Nachtrag genehmigt/abgerechnet ne part plus du tout (il s'archive,
    // banc g25-nachtrag-archiv-pglite) ; le chemin du Papierkorb se montre avec des Nachträge NON décidés.
    ["state:nachtraege", "nachtraege", [nt("n1", "erfasst"), nt("n2", "eingereicht"), nt("n9", "genehmigt", 111, "p-b")], ["n1", "n2"]],
    ["state:projekte", "projekte", [{ id: "p-a", titel: "AUDIT-PROJEKT-A" }, { id: "p-b", titel: "AUDIT-PROJEKT-B" }], ["p-a"]],
  ]) {
    it(`④ ${key} : perte non annoncée refusée ; la geste dépose chaque entrée au Papierkorb`, async () => {
      await setzen(db, key, V);
      const rest = V.filter((e) => !weg.includes(e.id));
      const r = await fehler(patchAls("chefin", key, rest));
      expect(r, "une perte silencieuse est passée").not.toBeNull();
      expect(r.code).toBe("P0001");
      expect((await lesen(db, key)).value).toEqual(V);
      const g = await als("chefin", async () => (await q("select public.app_state_setzen_mit_entfernen($1, $2, $3, $4, $5) r",
        [key, JSON.stringify(rest), await version(key), weg, "AUDIT Testdaten"]))[0].r);
      expect(g).toMatchObject({ ok: true });
      const korb = await q("select eintrag_id, grund, daten from public.papierkorb where domaene = $1 and schluessel = $2 and quelle = 'eintraege_entfernen' order by eintrag_id", [domaene, key]);
      expect(korb.map((z) => z.eintrag_id)).toEqual([...weg].sort());
      expect(korb.every((z) => z.grund === "AUDIT Testdaten")).toBe(true);
    });
  }
});
