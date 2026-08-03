// ============================================================
//  LA TRACE UNIVERSELLE — cahier §1 (Bloc 1.2)
//
//  « chaque opération doit apparaître dans un Verlauf clair avec : date
//    complète ; heure ; utilisateur ; ancien et nouveau statut ; motif ;
//    documents associés » — et « aucune entrée ne doit afficher uniquement
//    le nom de la Baustelle : chaque événement doit être précisément daté ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../storage.js";
import { logEreignis, verlaufListe, EVENTLOG_KEY } from "../verlauf.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../baustelleCascade.js";

const block = (titel) => ({ titles: [titel, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("logEreignis — la forme canonique du cahier", () => {
  it("chaque entrée porte date+heure, acteur, ancien→nouveau, motif et pièces", async () => {
    const ev = await logEreignis({
      domaene: "material", aktion: "status_geaendert", akteur: "Lagerchef",
      vorher: "unterwegs", nachher: "abgelehnt", grund: "Lieferung unvollständig",
      dateien: ["f-77"], ref: "KW1|0",
    });
    expect(ev.ts, "① précisément daté — jamais un nom seul").toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(ev.akteur, "② qui").toBe("Lagerchef");
    expect([ev.vorher, ev.nachher], "③ ancien → nouveau").toEqual(["unterwegs", "abgelehnt"]);
    expect(ev.grund, "④ motif").toBe("Lieferung unvollständig");
    expect(ev.dateien, "⑤ justificatifs").toEqual(["f-77"]);
    const liste = await verlaufListe("material");
    expect(liste).toHaveLength(1);
  });

  it("dix traces SIMULTANÉES : aucune n'écrase l'autre (leçon du scénario 16)", async () => {
    await Promise.all(Array.from({ length: 10 }, (_, i) =>
      logEreignis({ domaene: "test", aktion: `a${i}`, akteur: "X" })));
    expect((await verlaufListe("test")).length, "les dix sont là").toBe(10);
  });
});

describe("le protocole de suppression SURVIT aux cascades suivantes", () => {
  it("supprimer un chantier homonyme plus tard ne purge pas l'acte précédent", async () => {
    // 1ʳᵉ suppression : « Ziel » part, l'acte entre au Verlauf universel.
    const w1 = [{ tag: "KW1", blocks: [block("Nord"), block("Ziel")] }];
    await baustelleSidecarsLoeschen(baustellenLoeschplan(w1, { weekTag: "KW1", bi: 1, baustelle: "Ziel" }), { wer: "Dispo", grund: "Auftrag storniert" });
    const v1 = await verlaufListe("planung");
    expect(v1, "① l'acte est tracé").toHaveLength(1);
    expect(v1[0].details.geloescht).toContain("Ziel");
    expect(v1[0].grund).toBe("Auftrag storniert");

    // 2ᵉ suppression du MÊME nom (le chantier renaît puis repart) : la
    // cascade filtre l'eventlog — l'acte n° 1 doit rester.
    const w2 = [{ tag: "KW2", blocks: [block("Ziel")] }];
    await baustelleSidecarsLoeschen(baustellenLoeschplan(w2, { weekTag: "KW2", bi: 0, baustelle: "Ziel" }), { wer: "Dispo", grund: "Erneut storniert" });
    const v2 = await verlaufListe("planung");
    expect(v2.length, "② les DEUX actes vivent — l'historique de suppression est éternel").toBe(2);
  });

  it("le journal est borné — il ne gonfle pas sans fin", async () => {
    await sSet(EVENTLOG_KEY, Array.from({ length: 500 }, (_, i) => ({ id: "e" + i, ts: "t", domaene: "x", aktion: "a" })));
    await logEreignis({ domaene: "x", aktion: "neu", akteur: "X" });
    const log = await sGet(EVENTLOG_KEY, []);
    expect(log.length, "toujours 500 — le plus ancien est parti").toBe(500);
    expect(log[log.length - 1].aktion).toBe("neu");
  });
});
