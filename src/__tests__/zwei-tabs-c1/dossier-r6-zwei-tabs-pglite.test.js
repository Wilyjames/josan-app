// ============================================================
//  19.12.2026 · C2-ZWEI-TABS-C1 (F48) — DOSSIER R6 (src/modules/v2/dossier/speicher.js + 20261218490000) à DEUX ONGLETS.
//  Aucun écran de la pose m n'appelle encore `entscheiden` (l'écran Ausführung lit et mesure seulement) : le banc rejoue
//  donc deux onglets au niveau du MOTEUR, chacun avec le dossier qu'il a lu, contre le serveur PGlite partagé (toutes les
//  migrations). `handeln` = l'appel serveur de stufeHandeln (ausfuehren.js l. 55 : zwilling_auftrag_anlegen avec la clé
//  v2dossier:<id>:<option>), niveau 3.
//   ① ORDRE ORPHELIN MUET (it.fails) : A décide « var-a » ; B, écran d'avant (phase « gespeichert »), décide « var-b ».
//      Le serveur refuse bien le second choix (« Schon entschieden »), MAIS l'ordre de B est déjà créé par la Vernetzung
//      (status « wartet_ja ») : un ordre vivant, hors du dossier, qu'un « Ja » ailleurs exécuterait. B ne lit que
//      { grund: "server" }.
//   ② double clic (même option deux fois) : un seul ordre, dossier idempotent — écarté.
//   ③ hors ligne puis en ligne : rien créé hors ligne ; en ligne, décidé avec son ordre — écarté.
//  CORRIGÉ (fenêtre DOSSIER, 18.12) : migration 20261218590000 (réservation « for update » avant l'ordre) + speicher.js (retrait
//  de l'ordre si le serveur refuse ensuite), clé fix:v2_dossier_zwei_tabs_1218 AN ici ; ① est un `it` vert ; + ④ réservation concurrente.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { serverBauen } from "./_zwei-tabs.js";
import { dossierLesen, entscheiden, auftragSchluessel } from "../../modules/v2/dossier/speicher.js";

const belegt = it;   // CORRIGÉ par 20261218590000 + speicher.js (fenêtre DOSSIER, 18.12, clé fix:v2_dossier_zwei_tabs_1218) : it.fails → it
const KARTE = (k) => k === "concept:v2_dossier_1218" || k === "fix:v2_dossier_zwei_tabs_1218";
let S;
/** Un onglet : son propre client (hors ligne ou non), le même serveur. */
const onglet = () => {
  const t = { offline: false };
  t.rpc = async (n, a) => { if (t.offline) return { fehler: true, code: "" }; const r = await S.rpc(n, a); return r && r.__fehler !== undefined ? { fehler: true, code: r.__fehler } : r; };
  t.handeln = async ({ geste, ablauf, schritt, schluessel }) => {
    const a = await t.rpc("zwilling_auftrag_anlegen", { p_geste: geste, p_ablauf: ablauf, p_schritt: schritt, p_entwurf: {}, p_stufe: 3, p_schluessel: schluessel });
    return !a || a.fehler ? { lief: false, grund: "server" } : { lief: true, stufe: 3, effekt: "wartet_ja", auftrag: a };
  };
  t.lesen = async (id) => (await dossierLesen(id, { rpc: t.rpc, karte: KARTE })).dossiers[0];
  t.nein = async (a, grund) => { const r = await t.rpc("zwilling_auftrag_nein", { p_id: a.id, p_grund: grund || null }); return r && !r.fehler ? { lief: true, status: r.status } : { lief: false }; };
  t.entscheiden = (d, opt) => entscheiden(d, opt, { handeln: t.handeln, rpc: t.rpc, karte: KARTE, nein: t.nein });
  return t;
};
const OPT = [{ id: "var-a", name: "Erinnern", geste: "banc.zaehler", ablauf: "D9.r6.zeuge" }, { id: "var-b", name: "Umplanen", geste: "banc.zaehler", ablauf: "D9.r6.zeuge" }];
const speichern = (id) => S.rpc("zwilling_entscheidung_speichern", { p_id: id, p_objekt: "Baustelle T-R6", p_diagnose: { stichtag: 1 }, p_mandat: {}, p_optionen: OPT });
const auftraege = async (id) => S.q("select schluessel, status from public.zwilling_auftraege where schluessel like $1 order by schluessel", [`v2dossier:${id}:%`]);

beforeAll(async () => {
  S = await serverBauen();
  await S.q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'D9.r6.zeuge', 'alle', 2)");
  await S.schalter({ "zwilling:regler_1213": "an", "concept:v2_dossier_1218": "an", "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "fix:v2_dossier_zwei_tabs_1218": "an" });
}, 1_800_000);
afterAll(async () => { if (S) await S.db.close(); });

describe("Dossier R6 · deux onglets (pose m, niveau moteur)", () => {
  belegt("① B décide une autre option sur l'écran d'avant : refusé, et AUCUN ordre vivant n'est laissé derrière", async () => {
    const ID = "ent-00000000000000a1";
    expect(await speichern(ID)).toMatchObject({ phase: "gespeichert" });
    const A = onglet(); const B = onglet();
    const dA = await A.lesen(ID); const dB = await B.lesen(ID);      // les deux onglets ont lu « gespeichert »
    expect((await A.entscheiden(dA, "var-a")).lief).toBe(true);
    const rB = await B.entscheiden(dB, "var-b");                       // B ne relit pas
    expect(rB).toMatchObject({ lief: false, grund: "inzwischen_geaendert", text: "Inzwischen geändert — bitte neu laden." });   // avant : { grund: "server" }
    const l = await auftraege(ID);
    const ergebnis = { auftraege: l, gewaehlt: (await A.lesen(ID)).gewaehlt, bLiest: rB.grund };
    expect(ergebnis.gewaehlt).toBe("var-a");
    // Attendu : l'ordre de « var-b » n'existe pas, ou n'est plus vivant (verworfen) — sinon un « Ja » l'exécute hors dossier.
    const lebend = l.filter((x) => x.schluessel === auftragSchluessel(ID, "var-b") && ["vorschlag", "wartet_ja", "einspruch_frist", "faellig"].includes(x.status));
    expect(lebend, JSON.stringify(ergebnis)).toEqual([]);
  });

  it("② double clic (même option deux fois) : un seul ordre, le dossier dit « neu: false »", async () => {
    const ID = "ent-00000000000000a2";
    await speichern(ID);
    const A = onglet(); const d = await A.lesen(ID);
    const [r1, r2] = await Promise.all([A.entscheiden(d, "var-a"), A.entscheiden(d, "var-a")]);
    expect(r1.lief && r2.lief).toBe(true);
    expect(await auftraege(ID)).toEqual([{ schluessel: auftragSchluessel(ID, "var-a"), status: "wartet_ja" }]);
  });

  it("③ hors ligne : rien créé ; en ligne : décidé avec son ordre", async () => {
    const ID = "ent-00000000000000a3";
    await speichern(ID);
    const A = onglet(); const d = await A.lesen(ID);
    A.offline = true;
    expect(await A.entscheiden(d, "var-a")).toMatchObject({ lief: false, grund: "vernetzung" });
    expect(await auftraege(ID)).toEqual([]);
    expect((await (onglet()).lesen(ID)).phase).toBe("gespeichert");
    A.offline = false;
    expect((await A.entscheiden(d, "var-a")).lief).toBe(true);
    expect(await auftraege(ID)).toEqual([{ schluessel: auftragSchluessel(ID, "var-a"), status: "wartet_ja" }]);
  });
  it("④ A a réservé « var-a » (pas encore décidé) : B ne peut ni réserver ni poser d'ordre pour « var-b » ; A décide ensuite", async () => {
    const ID = "ent-00000000000000a4";
    await speichern(ID);
    const A = onglet(); const B = onglet();
    const dA = await A.lesen(ID); const dB = await B.lesen(ID);
    expect(await A.rpc("zwilling_entscheidung_reservieren", { p_id: ID, p_option: "var-a" })).toMatchObject({ option: "var-a", neu: true });
    expect(await B.entscheiden(dB, "var-b")).toMatchObject({ lief: false, grund: "inzwischen_geaendert" });
    expect(await auftraege(ID)).toEqual([]);
    expect((await A.entscheiden(dA, "var-a")).lief).toBe(true);
    expect(await auftraege(ID)).toEqual([{ schluessel: auftragSchluessel(ID, "var-a"), status: "wartet_ja" }]);
  });
  it("⑤ sans réservation, le serveur refuse le choix (PT409 depuis 20261219640000, plus jamais 40001) ; clé AUS : il décide comme avant", async () => {
    const ID = "ent-00000000000000a5";
    await speichern(ID);
    expect(await S.rpc("zwilling_entscheidung_entscheiden", { p_id: ID, p_option: "var-a", p_effekt: "nichts" })).toEqual({ __fehler: "PT409" });
    await S.schalter({ "fix:v2_dossier_zwei_tabs_1218": "aus" });
    expect(await S.rpc("zwilling_entscheidung_entscheiden", { p_id: ID, p_option: "var-a", p_effekt: "nichts" })).toMatchObject({ phase: "entschieden", neu: true });
    expect(await S.rpc("zwilling_entscheidung_reservieren", { p_id: ID, p_option: "var-a" })).toEqual({ __fehler: "55000" });
    await S.schalter({ "fix:v2_dossier_zwei_tabs_1218": "an" });
  });
  it("⑥ la table de réservation : classée « betrieb » (tabellen_klassen), RLS active sans politique, illisible pour authenticated", async () => {
    expect(await S.q("select klasse from public.tabellen_klassen where tabelle = 'zwilling_entscheidung_reservierung'")).toEqual([{ klasse: "betrieb" }]);
    expect(await S.q("select relrowsecurity as rls from pg_class where oid = 'public.zwilling_entscheidung_reservierung'::regclass")).toEqual([{ rls: true }]);
    expect(await S.q("select count(*)::int as n from pg_policies where schemaname = 'public' and tablename = 'zwilling_entscheidung_reservierung'")).toEqual([{ n: 0 }]);
    expect(await S.q("select has_table_privilege('authenticated', 'public.zwilling_entscheidung_reservierung', 'select') as s, has_table_privilege('anon', 'public.zwilling_entscheidung_reservierung', 'select') as a")).toEqual([{ s: false, a: false }]);
  });
});
