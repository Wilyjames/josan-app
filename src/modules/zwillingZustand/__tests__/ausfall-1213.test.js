// ============================================================
//  Z1 · CORRECTIFS 13.12 — LE PONT « AUSFALL » ET LA PLANÄNDERUNG (clé zwilling:ein_zustand_1213). Données inventées.
//   ① Ausfall : une réconciliation d'absence → un appel par Schicht découverte : référence hachée, date, profil qui agit ;
//      AUCUN nom, motif, diagnostic ni type d'absence dans ce qui part (Krank, Urlaub, Arbeitsunfall : le même appel)
//   ② le résultat d'hier est rendu tel quel ; AUS : aucun appel ; une Schicht ne part qu'une fois
//   ③ Planänderung : après un envoi réussi, un événement pour la semaine (référence hachée, aucun nom) ; AUS : rien
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ausfaelleAusAbgleich, ausfallBrueckeSetzen, ausfallEinmal, _ausfallZuruecksetzen } from "../ausfall.js";
import { planAenderungEreignis, planGesendetMelden } from "../planAenderung.js";
import { _bruckeZuruecksetzen } from "../assistenten.js";

const WEEK = { tag: "14.12-20.12.26", monday: "2026-12-14T00:00:00.000Z", blocks: [] };
const fall = (name, grund, day, schichtKey) => ({ id: `f-${name}`, tag: WEEK.tag, name, schichtKey, day, status: "offen", quelle: "abwesenheit",
  beschreibung: `${name} ist abwesend (${grund})` });
const FAELLE = [fall("Person Erfunden", "Krank", 1, "b0:s0"), fall("Andere Erfunden", "Arbeitsunfall", 2, "b1:s0"), fall("Dritte Erfunden", "Urlaub genehmigt", 2, "b1:s0")];
const VERBOTEN = /erfunden|krank|unfall|urlaub|abwesend|grund|diagnos/i;
const AN = () => true;
const AUS = () => false;

beforeEach(() => { _ausfallZuruecksetzen(); _bruckeZuruecksetzen(); });

describe("① ② Ausfall sans motif", () => {
  it("une Schicht découverte → { schichtRef haché, tag, handelt } ; deux absences sur la même Schicht = un fait", () => {
    const a = ausfaelleAusAbgleich(WEEK, FAELLE);
    expect(a).toHaveLength(2);
    expect(a[0]).toEqual({ schichtRef: expect.stringMatching(/^[0-9a-f]{16}$/), tag: "2026-12-15", handelt: "einsatzleiter" });
    expect(a[1].tag).toBe("2026-12-16");
    expect(JSON.stringify(a)).not.toMatch(VERBOTEN);
  });
  it("le pont : le résultat d'hier rendu tel quel ; l'appel serveur ne porte ni nom, ni motif, ni type", async () => {
    const rpc = vi.fn(async () => ({ id: "x" }));
    const ergebnis = { faelle: FAELLE, notifs: [] };
    const repo = { abwesenheitAbgleichen: vi.fn(async () => ergebnis) };
    expect(ausfallBrueckeSetzen(repo, { an: AN, rpc })).toBe(true);
    expect(ausfallBrueckeSetzen(repo, { an: AN, rpc })).toBe(false);   // une fois
    expect(await repo.abwesenheitAbgleichen({ week: WEEK })).toBe(ergebnis);
    await new Promise((r) => setTimeout(r, 0));
    const calls = rpc.mock.calls.filter((c) => c[0] === "zwilling_ausfall_melden");
    expect(calls).toHaveLength(2);
    for (const [, args] of calls) {
      expect(Object.keys(args).sort()).toEqual(["p_handelt", "p_schicht_ref", "p_tag"]);
      expect(JSON.stringify(args)).not.toMatch(VERBOTEN);
    }
    await repo.abwesenheitAbgleichen({ week: WEEK });   // même Schicht, même date : ne repart pas
    await new Promise((r) => setTimeout(r, 0));
    expect(rpc.mock.calls.filter((c) => c[0] === "zwilling_ausfall_melden")).toHaveLength(2);
  });
  it("AUS : aucun appel, et ausfallEinmal ne part pas", async () => {
    const rpc = vi.fn(async () => ({}));
    const repo = { abwesenheitAbgleichen: async () => ({ faelle: FAELLE, notifs: [] }) };
    ausfallBrueckeSetzen(repo, { an: AUS, rpc });
    await repo.abwesenheitAbgleichen({ week: WEEK });
    expect(await ausfallEinmal({ schichtRef: "0123456789abcdef", tag: "2026-12-15" }, { an: AUS, rpc })).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("un refus se retente au passage suivant ; une erreur du pont ne casse jamais la réconciliation", async () => {
    let n = 0;
    const rpc = vi.fn(async () => { n += 1; if (n === 1) throw Object.assign(new Error("x"), { code: "55000" }); return {}; });
    const a = { schichtRef: "0123456789abcdef", tag: "2026-12-15", handelt: "einsatzleiter" };
    expect(await ausfallEinmal(a, { an: AN, rpc })).toMatchObject({ fehler: true, code: "55000" });
    expect(await ausfallEinmal(a, { an: AN, rpc })).toEqual({});
    const repo = { abwesenheitAbgleichen: async () => ({ faelle: [{ day: 1, schichtKey: "s" }] }) };
    ausfallBrueckeSetzen(repo, { an: () => { throw new Error("kaputt"); }, rpc });
    expect(await repo.abwesenheitAbgleichen({ week: WEEK })).toEqual({ faelle: [{ day: 1, schichtKey: "s" }] });
  });
});

describe("③ Planänderung", () => {
  it("après un envoi : un événement pour la semaine, aucun nom ; un autre envoi = une autre référence", async () => {
    const e = planAenderungEreignis(WEEK, ["Person Erfunden", "Andere Erfunden"]);
    expect(e).toMatchObject({ art: "planaenderung", objektArt: "projekt", frist: "2026-12-14" });
    expect(JSON.stringify(e)).not.toMatch(/erfunden/i);
    expect(planAenderungEreignis(WEEK, ["Andere Erfunden", "Person Erfunden"]).objektRef).toBe(e.objektRef);
    expect(planAenderungEreignis(WEEK, ["Person Erfunden"]).objektRef).not.toBe(e.objektRef);
    expect(planAenderungEreignis(WEEK, [])).toBeNull();
    const rpc = vi.fn(async () => ({ id: "y" }));
    await planGesendetMelden(WEEK, ["Person Erfunden"], { an: AN, rpc });
    const c = rpc.mock.calls.find((x) => x[0] === "zwilling_ereignis_melden");
    expect(c[1]).toMatchObject({ p_art: "planaenderung", p_objekt_art: "projekt", p_frist: "2026-12-14" });
    expect(JSON.stringify(c[1])).not.toMatch(/erfunden/i);
    const rpc2 = vi.fn();
    expect(await planGesendetMelden(WEEK, ["Neu Erfunden"], { an: AUS, rpc: rpc2 })).toBeNull();
    expect(rpc2).not.toHaveBeenCalled();
  });
  it("PlanSendenKnopf : l'événement part après un envoi RÉUSSI (ok === true), le reste de la ligne inchangé", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync("src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx", "utf8");
    expect(src).toContain(".then((ok) => { if (ok === true) planGesendetMelden(week, lage.zuSenden); return ok; }).catch(");
  });
});
