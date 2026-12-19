// ============================================================
//  V2 · concept 16.6 « Compatibilité et réversibilité » SUR LE CHEMIN RÉEL (audit final §16-38, correction A3, fenêtre DOSSIER 19.12).
//  « Une désactivation retire les nouvelles propositions et empêche les nouveaux départs. Elle ne doit ni annuler automatiquement
//    une prestation réelle ni faire disparaître les décisions déjà lancées. La reprise des dossiers ouverts doit rester possible. »
//  Le banc ② de src/modules/v2/__tests__/rueckweg-16-6-1219.test.js (compte 2) le prouve sur ausfuehrung/ausfuehren.js, un moteur
//  SANS appelant. Ici : le dossier stocké R6 (20261218490000, dossier/speicher.js) et l'ordre de l'exécuteur UNIQUE, la Vernetzung
//  (20261217120400 zwilling_auftrag_*), dans le monde PGlite (toutes les migrations), par les fonctions du client.
//   ① clé concept:v2_dossier_1218 AN : deux dossiers stockés ; D1 décidé → un ordre « wartet_ja » de la Vernetzung
//   ② clé AUS (désactivation) : plus aucune proposition (lecture « aus », aucun appel), aucun nouveau départ (client « aus » sans
//      appel ; serveur 55000 sur stocker / décider / lire) ; l'ordre lancé N'EST NI annulé NI effacé, les deux dossiers restent en
//      base ; l'exécuteur commun continue de le mener (Ja → faellig) — la désactivation du dossier ne touche pas la Vernetzung
//   ③ clé de nouveau AN : D1 relu avec l'état de son ordre À LA SOURCE (faellig), D2 toujours ouvert et décidable : reprise
//   ④ exécuteur de la Vernetzung coupé (vernetzung:ausfuehrer_1217 AUS) : D2 ne part pas (aucun ordre créé, dossier ouvert),
//      l'ordre de D1 reste tel quel
//  Données inventées (comptes de banc _welt.js). Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";
import { dossierLesen, entscheiden, auftragSchluessel, SPEICHER_SCHALTER } from "../speicher.js";

const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
/** Un appel comme PostgREST : rôle authenticated, compte chefin ; rend la donnée, ou { fehler, code }. */
const aufrufe = [];
const rpc = async (name, args = {}) => {
  aufrufe.push(name);
  const namen = Object.keys(args);
  const werte = namen.map((n) => (args[n] !== null && typeof args[n] === "object" ? J(args[n]) : args[n]));
  const cast = (v) => (v !== null && typeof v === "object" ? "::jsonb" : "");
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(`select public.${name}(${namen.map((n, i) => `${n} => $${i + 1}${cast(args[n])}`).join(", ")}) as r`, werte))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return { fehler: true, code: String(e.code || "") }; }
};
/** La main de la Vernetzung telle que l'app la passe au dossier : un ordre au niveau 3 (« wartet_ja »), clé du dossier. */
const handeln = async ({ geste, ablauf, schritt, schluessel }) => {
  const a = await rpc("zwilling_auftrag_anlegen", { p_geste: geste, p_ablauf: ablauf, p_schritt: schritt || null, p_entwurf: {}, p_stufe: 3, p_schluessel: schluessel });
  return !a || a.fehler ? { lief: false, grund: "server" } : { lief: true, stufe: 3, effekt: "wartet_ja", auftrag: a };
};
const AN = (k) => k === SPEICHER_SCHALTER;
const AUS = () => false;
const D1 = "ent-0016600000000001"; const D2 = "ent-0016600000000002";
const OPT = [{ id: "var-erinnern", name: "Erinnern", geste: "zeuge.erinnern", ablauf: "D9.r6.zeuge" }, { id: "var-abwarten", name: "Abwarten" }];
const speichern = (id) => rpc("zwilling_entscheidung_speichern", { p_id: id, p_objekt: "Baustelle B-7", p_diagnose: { stichtag: 1 }, p_mandat: {}, p_optionen: OPT });
const auftraege = () => q("select schluessel, status from public.zwilling_auftraege where schluessel like 'v2dossier:%' order by schluessel");
const dossiers = () => q("select id, phase, gewaehlt from public.zwilling_entscheidungen order by id");

beforeAll(async () => {
  db = await weltAufbauen();
  await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'D9.r6.zeuge', 'alle', 2)");
  await schalter({ "zwilling:regler_1213": "an", [SPEICHER_SCHALTER]: "an", "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an" });
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("16.6 sur le chemin réel : dossier stocké R6 + ordre de la Vernetzung", () => {
  let d1; let d2; let auftrag1;
  it("① clé AN : deux dossiers stockés, D1 décidé → un ordre « wartet_ja » de la Vernetzung", async () => {
    expect(await speichern(D1)).toMatchObject({ id: D1, phase: "gespeichert" });
    expect(await speichern(D2)).toMatchObject({ id: D2, phase: "gespeichert" });
    const alle = await dossierLesen(null, { rpc, karte: AN });
    expect(alle.lief).toBe(true);
    d1 = alle.dossiers.find((d) => d.id === D1); d2 = alle.dossiers.find((d) => d.id === D2);
    const r = await entscheiden(d1, "var-erinnern", { handeln, rpc, karte: AN });
    expect(r).toMatchObject({ lief: true, wirkung: "wartet_ja" });
    auftrag1 = r.auftrag;
    expect(await auftraege()).toEqual([{ schluessel: auftragSchluessel(D1, "var-erinnern"), status: "wartet_ja" }]);
  });

  it("② clé AUS : plus de proposition ni de départ ; ce qui est lancé n'est ni annulé ni effacé ; la Vernetzung le mène", async () => {
    await q(`update public.app_config set value = value - '${SPEICHER_SCHALTER}' where key = 'read_from'`);
    aufrufe.length = 0;
    expect(await dossierLesen(null, { rpc, karte: AUS })).toEqual({ lief: false, grund: "aus" });                 // aucune proposition
    expect(await entscheiden(d2, "var-erinnern", { handeln, rpc, karte: AUS })).toEqual({ lief: false, grund: "aus" });   // aucun départ
    expect(aufrufe).toEqual([]);                                                                                // rien appelé
    // le serveur aussi : 55000 sur stocker / décider / lire, rien écrit
    expect(await speichern("ent-0016600000000003")).toEqual({ fehler: true, code: "55000" });
    expect(await rpc("zwilling_entscheidung_entscheiden", { p_id: D2, p_option: "var-abwarten", p_effekt: "signal" })).toEqual({ fehler: true, code: "55000" });
    expect(await rpc("zwilling_entscheidungen_lesen", { p_id: null })).toEqual({ fehler: true, code: "55000" });
    // les décisions lancées restent : deux dossiers en base, D1 décidé, son ordre intact
    expect(await dossiers()).toEqual([{ id: D1, phase: "entschieden", gewaehlt: "var-erinnern" }, { id: D2, phase: "gespeichert", gewaehlt: null }]);
    expect(await auftraege()).toEqual([{ schluessel: auftragSchluessel(D1, "var-erinnern"), status: "wartet_ja" }]);
    // l'exécuteur commun n'est pas coupé par la clé du dossier : « Ja » fait avancer l'ordre déjà lancé
    expect(await rpc("zwilling_auftrag_ja", { p_id: auftrag1.id })).toMatchObject({ status: "faellig" });
    expect(await auftraege()).toEqual([{ schluessel: auftragSchluessel(D1, "var-erinnern"), status: "faellig" }]);
  });

  it("③ clé de nouveau AN : D1 relu avec l'état de son ordre à la source ; D2 repris et décidé", async () => {
    await schalter({ [SPEICHER_SCHALTER]: "an" });
    const alle = await dossierLesen(null, { rpc, karte: AN });
    const l1 = alle.dossiers.find((d) => d.id === D1); const l2 = alle.dossiers.find((d) => d.id === D2);
    expect(l1).toMatchObject({ phase: "entschieden", gewaehlt: "var-erinnern", auftrag: { id: auftrag1.id, status: "faellig" } });
    expect(l2).toMatchObject({ phase: "gespeichert" });
    expect(await entscheiden(l2, "var-abwarten", { handeln, rpc, karte: AN })).toMatchObject({ lief: false, grund: "ohne_geste" });   // option sans geste : rien ne part
    d2 = l2;
  });

  it("④ exécuteur de la Vernetzung coupé : D2 ne part pas (aucun ordre créé, dossier ouvert) ; l'ordre de D1 reste tel quel", async () => {
    await q("update public.app_config set value = value - 'vernetzung:ausfuehrer_1217' where key = 'read_from'");
    const r = await entscheiden(d2, "var-erinnern", { handeln, rpc, karte: AN });
    expect(r.lief).toBe(false);
    expect(await auftraege()).toEqual([{ schluessel: auftragSchluessel(D1, "var-erinnern"), status: "faellig" }]);
    expect((await dossiers()).find((d) => d.id === D2)).toEqual({ id: D2, phase: "gespeichert", gewaehlt: null });
    await schalter({ "vernetzung:ausfuehrer_1217": "an" });
    expect(await entscheiden(d2, "var-erinnern", { handeln, rpc, karte: AN })).toMatchObject({ lief: true, wirkung: "wartet_ja" });   // reprise
    expect((await auftraege()).map((a) => a.status)).toEqual(["faellig", "wartet_ja"]);
  });
});
