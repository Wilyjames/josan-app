// ============================================================
//  notif-bout-en-bout · A12, mineurs m1 et m2 du verdict (A.rel-dispo
//  20261106T221508Z cdk8, passation 20261107T011128Z 2eh2). PROTOCOLE 2 de
//  l'hôte (schichtGruppe.js) :
//   m1 — en « Ablehnen », un refus de l'hôte (Schicht passée) n'arrête plus les
//        autres Schichten ; seul l'abandon de la boîte du motif (ABGEBROCHEN) arrête ;
//   m2 — le motif est saisi UNE fois pour l'avis, pas une fois par Schicht.
//  Hôte simulé = la forme du correctif App.jsx proposé (BLOQUÉ sans jeton,
//  NOTIF-BOUT-EN-BOUT/A12-HOTE-PROTOKOLL2.md). L'hôte d'avant garde sa règle.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { zuweisungAvise } from "../../modules/einsatzsteuerung/planStille.js";
import { gruppeEntscheiden, ABGEBROCHEN } from "../../modules/notifications/schichtGruppe.js";

const TAG = "09.11-15.11.26";
const EINS = [0, 1, 2].map((t) => ({ id: `${TAG}_0_${t}_0`, name: "P-AUD Anna", maId: "p-aud-anna", block: 0, tag: t, pi: 0,
  baustelle: "P-AUD-B1", weekTag: TAG }));
const avis = () => zuweisungAvise(EINS, { wi: 0 })[0];

/** L'hôte du protocole 2 : `vorbei` = tags refusés (Schicht passée) ; `antworten` = réponses successives de la boîte. */
function hote2({ vorbei = [], antworten = ["krank"] } = {}) {
  const log = { boxen: 0, geschrieben: [] };
  const fn = async (n, kind, opt = {}) => {
    opt.protokoll = 2;
    const z = n.ziel;
    if (vorbei.includes(z.tag)) return false;
    let grund = null;
    if (kind === "ablehnen") {
      if (opt.grund) grund = opt.grund;
      else { log.boxen++; const a = antworten.shift(); if (a == null) return ABGEBROCHEN; grund = a; opt.grund = a; }
    }
    log.geschrieben.push({ tag: z.tag, kind, grund });
    return true;
  };
  return { fn, log };
}

describe("A12 m1/m2 · protocole 2 de l'hôte", () => {
  it("m1 : « Ablehnen », la 2e Schicht est passée → la 1re et la 3e sont refusées quand même ; l'avis reste offen", async () => {
    const { fn, log } = hote2({ vorbei: [1] });
    const ok = await gruppeEntscheiden(avis(), "ablehnen", fn);
    expect(log.geschrieben.map((g) => g.tag)).toEqual([0, 2]);
    expect(ok).toBe(false);
  });
  it("m1 : la boîte fermée (abandon) arrête le geste, rien n'est écrit, rien n'est accusé", async () => {
    const { fn, log } = hote2({ antworten: [] });
    const ok = await gruppeEntscheiden(avis(), "ablehnen", fn);
    expect(log.boxen).toBe(1);
    expect(log.geschrieben).toEqual([]);
    expect(ok).toBe(false);
  });
  it("m2 : trois Schichten refusées → la boîte du motif s'ouvre UNE fois, le même motif sur les trois", async () => {
    const { fn, log } = hote2({ antworten: ["krank", "autre", "encore"] });
    const ok = await gruppeEntscheiden(avis(), "ablehnen", fn);
    expect(ok).toBe(true);
    expect(log.boxen).toBe(1);
    expect(log.geschrieben.map((g) => g.grund)).toEqual(["krank", "krank", "krank"]);
  });
  it("m2 : la Schicht passée en tête ne consomme pas la boîte ; le motif se saisit à la 1re Schicht ouverte", async () => {
    const { fn, log } = hote2({ vorbei: [0] });
    await gruppeEntscheiden(avis(), "ablehnen", fn);
    expect(log.boxen).toBe(1);
    expect(log.geschrieben.map((g) => [g.tag, g.grund])).toEqual([[1, "krank"], [2, "krank"]]);
  });
  it("« Bestätigen » au protocole 2 : aucune boîte, toutes les Schichten partent", async () => {
    const { fn, log } = hote2();
    expect(await gruppeEntscheiden(avis(), "bestaetigen", fn)).toBe(true);
    expect(log.boxen).toBe(0);
    expect(log.geschrieben.map((g) => g.tag)).toEqual([0, 1, 2]);
  });
  it("avis à UNE Schicht : ABGEBROCHEN n'est jamais lu comme un succès (la chaîne est « vraie » en JS)", async () => {
    const [seul] = zuweisungAvise(EINS.slice(0, 1), { wi: 0 });
    expect(await gruppeEntscheiden(seul, "ablehnen", async () => ABGEBROCHEN)).toBe(false);
    expect(await gruppeEntscheiden(seul, "ablehnen", async () => true)).toBe(true);
  });
  it("hôte d'AVANT (pas de opt.protokoll) : en « Ablehnen », un false arrête toujours (abandon et refus ne s'y distinguent pas)", async () => {
    const vu = [];
    const ok = await gruppeEntscheiden(avis(), "ablehnen", async (n) => { vu.push(n.ziel.tag); return n.ziel.tag !== 1; });
    expect(vu).toEqual([0, 1]);
    expect(ok).toBe(false);
  });
  it("le même `opt` passe d'une Schicht à l'autre, pour un seul geste ; un nouveau geste repart à neuf", async () => {
    const vus = [];
    const fn = async (n, k, opt) => { vus.push(opt); return true; };
    await gruppeEntscheiden(avis(), "bestaetigen", fn);
    await gruppeEntscheiden(avis(), "bestaetigen", fn);
    expect(vus[0]).toBe(vus[1]); expect(vus[1]).toBe(vus[2]);
    expect(vus[3]).not.toBe(vus[0]);
  });
  it("l'hôte réel (App.jsx, jeton 36wy) parle le protocole 2 : déclaré, abandon dit, motif repris", () => {
    const src = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const i = src.indexOf("onEntscheidung={async(n,kind,opt={})=>{opt.protokoll=2;");
    expect(i, "l'hôte ne déclare plus le protocole 2 : m1/m2 retombent").toBeGreaterThan(0);
    const corps = src.slice(i, src.indexOf("onOpen=", i));
    expect(corps).toContain('const a=opt.grund?{ok:true,text:opt.grund}:await frage({titel:tt("Schicht ablehnen?"),');
    expect(corps).toContain('if(!a.ok)return "abgebrochen";opt.grund=a.text.trim();');
    expect(corps, "l'abandon ne doit plus rendre false").not.toContain("if(!a.ok)return false;");
  });
});
