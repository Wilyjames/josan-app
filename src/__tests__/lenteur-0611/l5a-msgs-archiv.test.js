// LENTEUR 06.11 · point 5a — l'archive des envois remplacés (lib/msgsArchiv.js) : on ajoute, on n'efface jamais.
import { describe, it, expect } from "vitest";
import { msgsArchivieren, MSGS_ARCHIV_KEY } from "../../lib/msgsArchiv.js";

function magasin(start) {
  const w = { werte: { [MSGS_ARCHIV_KEY]: start }, schreibungen: 0, seriell: [] };
  w.dep = {
    sGet: async (k, fb) => (w.werte[k] === undefined ? fb : JSON.parse(JSON.stringify(w.werte[k]))),
    sSet: async (k, v) => { w.schreibungen++; w.werte[k] = v; },
    sSeriell: async (k, fn) => { w.seriell.push(k); return fn(); },
    jetzt: () => "2026-11-06T19:00:00.000Z",
  };
  return w;
}
const m = (id) => ({ id, maId: "ma-1", from: "dispo", planTag: "2026-11-02", text: "Plan " + id, rm: false });

describe("lenteur · 5a · archive des envois remplacés", () => {
  it("ajoute à la suite, avec la date et le motif, par la file sérialisée de la clé", async () => {
    const w = magasin([{ id: "ancien" }]);
    expect(await msgsArchivieren([m("a"), m("b")], w.dep)).toBe(2);
    expect(w.seriell).toEqual([MSGS_ARCHIV_KEY]);
    expect(w.werte[MSGS_ARCHIV_KEY].map((x) => x.id)).toEqual(["ancien", "a", "b"]);
    expect(w.werte[MSGS_ARCHIV_KEY][1]).toMatchObject({ archiviertAm: "2026-11-06T19:00:00.000Z", archivGrund: "plan_ersetzt", text: "Plan a" });
  });
  it("rien à archiver → aucune lecture ni écriture", async () => {
    const w = magasin([]);
    expect(await msgsArchivieren([], w.dep)).toBe(0);
    expect(await msgsArchivieren(null, w.dep)).toBe(0);
    expect(w.seriell).toEqual([]); expect(w.schreibungen).toBe(0);
  });
  it("un id déjà archivé ne l'est pas deux fois (rejeu)", async () => {
    const w = magasin([{ id: "a" }]);
    expect(await msgsArchivieren([m("a"), m("c")], w.dep)).toBe(1);
    expect(w.werte[MSGS_ARCHIV_KEY].map((x) => x.id)).toEqual(["a", "c"]);
    expect(await msgsArchivieren([m("a")], w.dep)).toBe(0); expect(w.schreibungen).toBe(1);
  });
  it("archive absente → part d'une liste vide ; archive qui n'est pas une liste → refus, rien n'est écrasé", async () => {
    const w = magasin(undefined);
    expect(await msgsArchivieren([m("a")], w.dep)).toBe(1);
    expect(w.werte[MSGS_ARCHIV_KEY].map((x) => x.id)).toEqual(["a"]);
    const v = magasin({ kaputt: true });
    await expect(msgsArchivieren([m("b")], v.dep)).rejects.toThrow("keine Liste");
    expect(v.werte[MSGS_ARCHIV_KEY]).toEqual({ kaputt: true }); expect(v.schreibungen).toBe(0);
  });
  it("une écriture refusée remonte (l'appelant le sait), rien n'est perdu en silence", async () => {
    const w = magasin([]); w.dep.sSet = async () => { throw Object.assign(new Error("refus"), { code: "42501" }); };
    await expect(msgsArchivieren([m("a")], w.dep)).rejects.toThrow("refus");
  });
});
