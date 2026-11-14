// ============================================================
//  P3 P102 (train 42) — SUR UN REFUS NON NOMMÉ, LA PORTE NE REND PLUS
//  L'ÉTAT QU'ELLE N'A PAS ÉCRIT.
//
//  Constat. `abwesenheitTor.zurueckziehen` passe sa liste à l'écrivain et
//  lit son verdict. Si l'écrivain refuse pour une raison QU'IL NE NOMME PAS
//  (hors ligne, 42501, conflit de version) et que la demande est restée
//  ouverte, la porte rendait quand même `antrag: neu` (storniert) et
//  `antraege: liste` — l'état qu'elle VOULAIT écrire. Rien n'était au
//  magasin, mais tout lecteur qui peint depuis ces deux champs sans
//  regarder `ok` montrait une demande retirée qui ne l'est pas.
//
//  Les refus NOMMÉS n'ont jamais eu ce défaut : `aus`, `fehlt`, `fremd`,
//  `monatZu` et `entschieden` rendent déjà `antrag: null` et la liste
//  fraîche. C'est le refus muet, le seul qui reste, qui mentait.
//
//  La règle : quand `ok` est faux, la porte rend ce qu'elle a LU —
//  `antrag` tel qu'il est au magasin, `antraege` la liste fraîche.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { _abwesenheitTorRoh as tor, ABWESENHEIT_KEY as K } from "../repository.js";

const offen = { id: "a1", typ: "urlaub", name: "Anna Arndt", status: "eingereicht",
  von: "2026-12-01", bis: "2026-12-03" };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet(K, [offen]);
});

describe("P102 · refus non nommé de l'écrivain", () => {
  const refuse = async () => false;

  it("rend la demande TELLE QU'ELLE EST, pas celle qu'elle voulait écrire", async () => {
    const r = await tor.zurueckziehen({ id: "a1", wer: "Anna Arndt", grund: "Doch gearbeitet",
      schreibe: refuse, schalter: true });
    expect(r.ok, "l'écrivain a refusé").toBe(false);
    expect(r.antrag.status, "la demande reste ouverte").toBe("eingereicht");
    expect(r.antrag.zurueckGrund, "aucun motif de reprise n'est inventé").toBeUndefined();
    expect(r.antraege.find((x) => x.id === "a1").status).toBe("eingereicht");
  });

  it("le magasin n'a pas bougé non plus", async () => {
    await tor.zurueckziehen({ id: "a1", wer: "Anna Arndt", grund: "Doch gearbeitet",
      schreibe: refuse, schalter: true });
    const l = await (await import("../../../lib/storage.js")).sGet(K, []);
    expect(l[0].status).toBe("eingereicht");
  });

  it("écriture tenue : la porte rend bien la demande retirée", async () => {
    const r = await tor.zurueckziehen({ id: "a1", wer: "Anna Arndt", grund: "Doch gearbeitet",
      schreibe: async (liste) => { await sSet(K, liste); return true; }, schalter: true });
    expect(r.ok).toBe(true);
    expect(r.antrag.status).toBe("storniert");
    expect(r.antrag.zurueckGrund).toBe("Doch gearbeitet");
  });

  it("les refus NOMMÉS continuent de rendre null et la liste fraîche", async () => {
    const fremd = await tor.zurueckziehen({ id: "a1", wer: "Bert Brandt", grund: "x",
      schreibe: refuse, schalter: true });
    expect(fremd.fremd).toBe(true);
    expect(fremd.antrag).toBe(null);
    expect(fremd.antraege.find((x) => x.id === "a1").status).toBe("eingereicht");
  });
});
