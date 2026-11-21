// ============================================================
//  NUIT 21.11.2026 (M8.material, n°234, repris de lnw — M6 ojns ; constat ukqc) — LE REFUS PAR LA CLOCHE ÉCRIT
//  AU FIL LA MÊME LIGNE « ✕ ABGELEHNT » QUE LA CARTE DU PLAN.
//  La carte (MaPlan.jsx `antworte`) ajoute la ligne au fil Dispo ; la cloche (App.jsx, composant MA,
//  `onEntscheidung`) écrivait la Bestätigung et AUCUNE ligne. Fonction COMMUNE `abgelehntZeile`
//  (src/modules/ma/abgelehntZeile.js) : elle reproduit la ligne de la carte octet pour octet, et la cloche
//  l'appelle sous la clé NEUVE `ma:refus_glocke_msgs_1121` ("an" seul allume). MaPlan.jsx n'est PAS touché :
//  il est figé (j1 : nombre de lignes ; t36/e1 : empreinte du texte ; citations par ligne dans kontrollen et
//  mq2) — le banc tient l'expression de la carte et la fonction commune ensemble.
//  Le composant MA d'App.jsx n'est pas rendable seul : le banc juge la fonction commune, et à la SOURCE les
//  deux appelants (arguments, place après l'écriture de la Bestätigung, garde de la clé). MONDE INVENTÉ.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { tt } = await import("../../i18n.js");
const { DAYS, dateLabel, dayDate } = await import("../../lib/dates.js");
const lade = () => import("../../modules/ma/abgelehntZeile.js").catch(() => ({}));
const quelle = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

const KLE = "ma:refus_glocke_msgs_1121";
const MONTAG = "2026-11-23T00:00:00.000Z";
afterEach(() => { _readFromFuerBank(null); });

/** La ligne telle que la carte du plan l'écrivait AVANT le lot (expression d'hier, recopiée). */
const gestern = ({ maId, name, baustelle, tag, monday, grund, id, ts }) => {
  const dd2 = dayDate(monday, tag);
  return { id, maId, name, from: "ma", topic: "allgemein",
    text: `✕ ABGELEHNT · ${baustelle} · ${tt(DAYS[tag])}${dd2 ? " " + dateLabel(dd2) : ""}${grund ? ": " + grund : ""}`,
    ts, rd: false, rm: true };
};

describe("NUIT 21.11 · n°234 — le refus par la cloche écrit la ligne « ✕ ABGELEHNT »", () => {
  it("la fonction commune rend la ligne de la carte, octet pour octet (avec et sans motif)", async () => {
    const M = await lade();
    expect(typeof M.abgelehntZeile, "la fonction commune existe").toBe("function");
    for (const grund of ["Arzttermin", "", null]) {
      const a = { maId: "ma-234", name: "Probe (erfunden)", baustelle: "BST-234", tag: 2, monday: MONTAG, grund, id: "fix", ts: "2026-11-21T10:00:00.000Z" };
      expect(M.abgelehntZeile(a)).toEqual(gestern(a));
    }
    const l = M.abgelehntZeile({ maId: "m", name: "n", baustelle: "B", tag: 0, monday: MONTAG, grund: "x" });
    expect(l.id).toBeTruthy(); expect(l.ts).toMatch(/^\d{4}-\d\d-\d\dT/);
    expect(l.text.startsWith("✕ ABGELEHNT · B · ")).toBe(true);
  });

  it("À LA SOURCE : la carte du plan (MaPlan, figée par j1/t36 — nombre de lignes et empreinte) garde l'expression que la fonction commune reproduit", () => {
    const s = quelle("../../modules/ma/MaPlan.jsx");
    expect(s, "si l'une change, l'autre doit suivre : ce banc rougit").toContain('text:`✕ ABGELEHNT · ${e2.baustelle} · ${tt(DAYS[e2.tag])}${dd2?" "+dateLabel(dd2):""}${grund?": "+grund:""}`,');
    expect(s).toContain('setMsgs(p=>[...(p||[]),{id:uid(),maId:me?.id,name,from:"ma",topic:"allgemein",');
    expect(s).toContain("ts:new Date().toISOString(),rd:false,rm:true}]);}");
  });

  it("À LA SOURCE : la cloche (App.jsx, MA › onEntscheidung) écrit la ligne APRÈS la Bestätigung, pour un refus seulement, sous la clé", () => {
    const app = quelle("../../legacy/App.jsx");
    const ent = app.indexOf("onEntscheidung={async(n,kind,opt={})=>{");
    expect(ent).toBeGreaterThan(0);
    const ende = app.indexOf("onOpen={(n)=>", ent);
    const koerper = app.slice(ent, ende);
    const antwort = koerper.indexOf("await bestaetigungRepository.antwort(");
    const ruf = koerper.indexOf('if(kind==="ablehnen"&&refusGlockeMsgsAn())setMsgsSicht(p=>[...(p||[]),abgelehntZeile({maId:me?.id,name,baustelle:e.baustelle,tag:e.tag,monday:w.monday,grund})]);');
    expect(antwort).toBeGreaterThan(0);
    expect(ruf, "la cloche écrit la ligne commune").toBeGreaterThan(antwort);
    expect(koerper.indexOf("}catch(err){", ruf), "dans le try : une Bestätigung refusée n'écrit pas de ligne").toBeGreaterThan(ruf);
    expect(app).toMatch(/import \{ abgelehntZeile, refusGlockeMsgsAn \} from "\.\.\/modules\/ma\/abgelehntZeile\.js";/);
  });

  it("clé AN : la garde est allumée", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const M = await lade();
    expect(M.refusGlockeMsgsAn && M.refusGlockeMsgsAn()).toBe(true);
  });

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : la garde est fermée, la cloche n'écrit aucune ligne — l'app d'hier`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [KLE]: wert });
      const M = await lade();
      expect(M.refusGlockeMsgsAn ? M.refusGlockeMsgsAn() : false).toBe(false);
    });
});
