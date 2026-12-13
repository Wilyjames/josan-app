// ============================================================
//  Z1 · CORRECTIF 13.12 (audit B 9) — LES TRACES DU REGLER AU VERLAUF DE L'APP (clé zwilling:regler_1213).
//  Chaque changement de Frist, d'autonomie ou de scénario (enregistré, retenu, écarté) s'écrit AUSSI par logEreignis,
//  comme le catalogue (laden.js) ; un refus du serveur n'écrit rien. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const LOG = [];
vi.mock("../../../../lib/verlauf.js", () => ({
  logEreignis: vi.fn(async (e) => { LOG.push(e); }),
  verlaufAkteur: () => ({ name: "Leitung (erfunden)", drole: "chefin" }),
}));
import { reglerPorten } from "../stand.js";

beforeEach(() => { LOG.length = 0; });
const ok = (antwort) => vi.fn(async () => antwort);
const nein = vi.fn(async () => { throw Object.assign(new Error("x"), { code: "42501" }); });

describe("les traces du Regler", () => {
  it("Frist, Soll, autonomie, scénario enregistré / retenu / écarté : une ligne au Verlauf chacun", async () => {
    const p = reglerPorten(ok({ id: "sz-1", vorher: 2, wert: 3 }));
    await p.fristSetzen({ art: "schritt", element: "m1#2", wert: 3, grund: "Banc" });
    await p.sollSetzen({ objektiv: "gesamt", wert: 90 });
    await p.autonomieSetzen({ id: "abc", stufe: 2 });
    await p.speichern({ titel: "Szenario erfunden", art: "fristen", modus: "echt", eingaben: {} });
    await p.annehmen("sz-1");
    await p.verwerfen("sz-2");
    expect(LOG.map((e) => e.aktion)).toEqual(["zwilling_frist", "zwilling_regler_soll", "zwilling_autonomie", "zwilling_szenario", "zwilling_szenario", "zwilling_szenario"]);
    for (const e of LOG) expect(e).toMatchObject({ domaene: "system", akteur: "Leitung (erfunden)", rolle: "chefin" });
    expect(LOG[3]).toMatchObject({ ref: "sz-1", nachher: { gespeichert: true, art: "fristen", modus: "echt" } });
    expect(LOG[5]).toMatchObject({ ref: "sz-2", nachher: { verworfen: true } });
  });
  it("un refus du serveur n'écrit rien au Verlauf", async () => {
    const p = reglerPorten(nein);
    await p.fristSetzen({ art: "schritt", element: "m1#2", wert: 3 });
    await p.autonomieSetzen({ id: "abc", stufe: 2 });
    await p.speichern({ titel: "x", art: "fristen", modus: "echt", eingaben: {} });
    await p.verwerfen("sz-2");
    expect(LOG).toHaveLength(0);
  });
});
