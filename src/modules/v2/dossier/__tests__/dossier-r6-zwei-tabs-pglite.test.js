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
//  VERSION ROUGE : ZWEI_TABS_ROT=1 lance ① en it(...).
//  C2-ZUGANG-ROUGES (I49) : banc déplacé de src/__tests__/zwei-tabs-c1/ ici — hors de la V2, il citait v2/dossier et faisait
//  tomber reinheit.test.js (« aucun fichier hors de la V2 n'importe v2/dossier ») ; le banc lui-même est inchangé.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { serverBauen } from "../../../../__tests__/zwei-tabs-c1/_zwei-tabs.js";
import { dossierLesen, entscheiden, auftragSchluessel } from "../speicher.js";

const ROT = process.env.ZWEI_TABS_ROT === "1";
const belegt = ROT ? it : it.fails;
const KARTE = (k) => k === "concept:v2_dossier_1218";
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
  t.entscheiden = (d, opt) => entscheiden(d, opt, { handeln: t.handeln, rpc: t.rpc, karte: KARTE });
  return t;
};
const OPT = [{ id: "var-a", name: "Erinnern", geste: "banc.zaehler", ablauf: "D9.r6.zeuge" }, { id: "var-b", name: "Umplanen", geste: "banc.zaehler", ablauf: "D9.r6.zeuge" }];
const speichern = (id) => S.rpc("zwilling_entscheidung_speichern", { p_id: id, p_objekt: "Baustelle T-R6", p_diagnose: { stichtag: 1 }, p_mandat: {}, p_optionen: OPT });
const auftraege = async (id) => S.q("select schluessel, status from public.zwilling_auftraege where schluessel like $1 order by schluessel", [`v2dossier:${id}:%`]);

beforeAll(async () => {
  S = await serverBauen();
  await S.q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'D9.r6.zeuge', 'alle', 2)");
  await S.schalter({ "zwilling:regler_1213": "an", "concept:v2_dossier_1218": "an", "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an" });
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
    expect(rB).toMatchObject({ lief: false, grund: "server" });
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
});
