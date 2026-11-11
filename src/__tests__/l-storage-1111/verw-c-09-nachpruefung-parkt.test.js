// PR-verw-c-09 (M2.p-verw-c, branche m2/p-verw-c-1111 @a785372c31) — part de src/lib/storage.js.
// LE FAIT : le rejeu de la file hors ligne fusionne à trois voies (listes unies par `id`) et ne rejoue AUCUNE
// règle du métier. A confirme hors ligne une Fahrgemeinschaft avec Bruno ; B, en ligne, en confirme une autre
// avec Bruno le même jour ; au retour du réseau la fusion passe : Bruno est dans 2 Fahrgemeinschaften
// « Bestätigt » le même jour — ce que `pruefeKollision` (modules/fahrgemeinschaft/repository.js:1670) refuse en ligne.
// LA PORTE (storage.js) : `nachPruefungSetzen({ name, passt(key), pruefe({ key, wert, server, meins, basis }) })`.
// Quand la fusion a dû tenir compte d'une écriture d'un autre, la règle annoncée par le module juge la valeur
// FUSIONNÉE ; si elle rend un motif, l'entrée est GARÉE (`geparkt.ursache` « regel », `geparkt.regel` = le motif),
// visible, jamais envoyée seule. La règle elle-même s'annonce dans le module (son propriétaire).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage } from "../h2/_fusion-welt.js";

const K = "state:fahrgemeinschaften";
const fg = (id, fahrer, mit) => ({ id, datum: "2026-08-10", status: "Bestätigt", fahrer: { maId: fahrer }, mitfahrer: mit.map((maId) => ({ maId })) });
/** La règle du métier, comme le module l'annoncerait : une personne, une Fahrgemeinschaft confirmée par jour. */
const einePersonEinTag = ({ wert }) => {
  const sitz = new Map();
  for (const f of (wert && wert.fahrgemeinschaften) || []) {
    if (f.status !== "Bestätigt") continue;
    for (const id of [f.fahrer && f.fahrer.maId, ...(f.mitfahrer || []).map((m) => m.maId)]) {
      const k = f.datum + "|" + id;
      if (sitz.has(k)) return "Person " + id + " ist am " + f.datum + " schon in einer bestätigten Fahrgemeinschaft";
      sitz.set(k, f.id);
    }
  }
  return null;
};
let W, P, S;
const file = () => JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");
beforeEach(async () => {
  W = welt(); P = platte(); S = await ladeStorage(W, P);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

/** A lit (liste vide), confirme hors ligne ; B confirme en ligne entre-temps. */
async function aOfflineBOnline(vonB) {
  W.legeAn(K, { fahrgemeinschaften: [] });
  await S.sGet(K, null);
  W.wirf(new TypeError("Failed to fetch"));
  await S.sSet(K, { fahrgemeinschaften: [fg("fg-A", "ma-a", ["ma-b"])] }).catch(() => {});
  W.heile();
  W.fremdSchreibt(K, { fahrgemeinschaften: [vonB] });
}

describe("PR-verw-c-09 · la règle du module rejuge la fusion du rejeu", () => {
  it("① la règle rend un motif : rien n'est écrit, l'entrée est garée « regel » avec le motif, visible", async () => {
    S.nachPruefungSetzen({ name: "fahrgemeinschaft", passt: (k) => k === K, pruefe: einePersonEinTag });
    await aOfflineBOnline(fg("fg-B", "ma-d", ["ma-b"]));
    await S.ausstandSenden();
    expect(W.wert(K).fahrgemeinschaften.map((f) => f.id), "Bruno n'est que dans celle de B").toEqual(["fg-B"]);
    const e = file()[K];
    expect(e.geparkt.ursache).toBe("regel");
    expect(e.geparkt.regel).toContain("ma-b");
    const z = S.ausstehendeSchreibungen().find((x) => x.key === K);
    expect(z && z.wartetAufBestaetigung).toBe(true);
  });

  it("② la règle ne trouve rien (B a pris quelqu'un d'autre) : la fusion part, les deux restent", async () => {
    S.nachPruefungSetzen({ name: "fahrgemeinschaft", passt: (k) => k === K, pruefe: einePersonEinTag });
    await aOfflineBOnline(fg("fg-B", "ma-d", ["ma-e"]));
    await S.ausstandSenden();
    expect(W.wert(K).fahrgemeinschaften.map((f) => f.id).sort()).toEqual(["fg-A", "fg-B"]);
    expect(file()[K]).toBeUndefined();
  });

  it("③ témoin : sans règle annoncée, le chemin d'avant (la fusion part) — aucune clé n'est retenue par défaut", async () => {
    await aOfflineBOnline(fg("fg-B", "ma-d", ["ma-b"]));
    await S.ausstandSenden();
    expect(W.wert(K).fahrgemeinschaften).toHaveLength(2);
  });

  it("④ personne n'a écrit entre-temps : la règle n'est pas rejouée (le geste l'a jugée), la saisie part", async () => {
    const pruefe = vi.fn(() => "jamais");
    S.nachPruefungSetzen({ name: "fahrgemeinschaft", passt: (k) => k === K, pruefe });
    W.legeAn(K, { fahrgemeinschaften: [] });
    await S.sGet(K, null);
    W.wirf(new TypeError("Failed to fetch"));
    await S.sSet(K, { fahrgemeinschaften: [fg("fg-A", "ma-a", ["ma-b"])] }).catch(() => {});
    W.heile();
    await S.ausstandSenden();
    expect(pruefe).not.toHaveBeenCalled();
    expect(W.wert(K).fahrgemeinschaften.map((f) => f.id)).toEqual(["fg-A"]);
  });

  it("⑤ une règle qui JETTE ferme : garée « regel », rien n'est écrit", async () => {
    S.nachPruefungSetzen({ name: "fahrgemeinschaft", passt: (k) => k === K, pruefe: () => { throw new Error("kaputt"); } });
    await aOfflineBOnline(fg("fg-B", "ma-d", ["ma-e"]));
    await S.ausstandSenden();
    expect(W.wert(K).fahrgemeinschaften.map((f) => f.id)).toEqual(["fg-B"]);
    expect(file()[K].geparkt.ursache).toBe("regel");
  });

  it("⑥ la règle d'une AUTRE clé ne juge pas celle-ci ; la même règle annoncée deux fois ne compte qu'une fois", async () => {
    const pruefe = vi.fn(() => null);
    S.nachPruefungSetzen({ name: "autre", passt: (k) => k === "state:fuhrpark", pruefe: () => "non" });
    S.nachPruefungSetzen({ name: "fahrgemeinschaft", passt: (k) => k === K, pruefe: () => "ancien" });
    S.nachPruefungSetzen({ name: "fahrgemeinschaft", passt: (k) => k === K, pruefe });
    await aOfflineBOnline(fg("fg-B", "ma-d", ["ma-b"]));
    await S.ausstandSenden();
    expect(pruefe).toHaveBeenCalledTimes(1);
    expect(W.wert(K).fahrgemeinschaften).toHaveLength(2);
  });

  it("⑦ « Prüfen & senden » : la personne décide, la saisie garée par la règle part", async () => {
    S.nachPruefungSetzen({ name: "fahrgemeinschaft", passt: (k) => k === K, pruefe: einePersonEinTag });
    await aOfflineBOnline(fg("fg-B", "ma-d", ["ma-b"]));
    await S.ausstandSenden();
    expect(S.ausstandBestaetigen(K)).toBe(true);
    await S.ausstandSenden();
    expect(W.wert(K).fahrgemeinschaften.map((f) => f.id).sort()).toEqual(["fg-A", "fg-B"]);
  });
});
