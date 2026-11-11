// ============================================================
//  11.11.2026 · AUDIT dispoteam · K1, K3, K5 — der Team-Schirm (KommTeam.jsx), an seinen reinen Bausteinen.
//
//  K1  « Dringend » im Ganzen Team : der Schalter war da, der Inhalt ging OHNE das Feld zum Server
//      (gruppeInhalt kannte es nicht) — die Nachricht kam als gewöhnliche an. Der Server nimmt
//      `dringend: true` seit 20261108260500 ; ein älterer Server wirft das Feld weg (wie bisher).
//  K3  Eine Zeile ohne lesbare Zeit (Termin, Umfrage, alte Nachricht) warf beim Sortieren
//      « Invalid time value » — mitten im Rendern : weißer Schirm bei jedem Öffnen von Team.
//  K5  « Verweis → Baustelle » : 60 Kandidaten (Baustellen UND ihre Schichten) wurden geholt und
//      DANN auf Baustellen gefiltert — nach den ersten Wochen war keine mehr wählbar.
// ============================================================
import { describe, it, expect } from "vitest";
import { gruppeInhalt, dispoGruppeRepository, gruppeNormalisieren } from "../../modules/dispoteam/gruppe.js";
import { nachZeitSicher } from "../../modules/dispoteam/komm/kommAnsicht.js";
import { baustellenKandidaten, verweisKandidaten } from "../../modules/dispoteam/logic.js";
import { setDemo } from "../../lib/storage.js";

describe("dispoteam K1 · « Dringend » kommt im Ganzen Team an", () => {
  it("der Inhalt trägt dringend:true — und nur true, nur wenn gewählt", () => {
    expect(gruppeInhalt({ text: "Gleis 3 gesperrt", dringend: true })).toEqual({ text: "Gleis 3 gesperrt", dringend: true });
    expect(gruppeInhalt({ text: "Hallo" })).toEqual({ text: "Hallo" });
    expect("dringend" in gruppeInhalt({ text: "Hallo", dringend: "ja" })).toBe(false);
  });
  it("der ganze Weg (Demo-Magazin) : gesendet als dringend, gelesen als dringend", async () => {
    setDemo(true);
    try {
      const ich = { email: "ada@beispiel.test", id: "k-ada", name: "Ada Beispiel" };
      const profile = { "ada@beispiel.test": { email: "ada@beispiel.test", id: "k-ada", name: "Ada Beispiel", drole: "dispo" } };
      await dispoGruppeRepository.senden(ich, "k1-a", { text: "Gleis 3 gesperrt", dringend: true });
      await dispoGruppeRepository.senden(ich, "k1-b", { text: "Kaffee ist da" });
      const r = await dispoGruppeRepository.lesen(ich, profile);
      const je = Object.fromEntries(r.nachrichten.map((m) => [m.id, m.dringend === true]));
      expect(je).toMatchObject({ "k1-a": true, "k1-b": false });
    } finally { setDemo(false); }
  });
  it("die Lesung reicht das Feld des Servers durch", () => {
    const r = gruppeNormalisieren({ nachrichten: [{ id: "n", von: "k-ada", ts: "2026-11-10T09:00:00Z", inhalt: { text: "x", dringend: true } }], mitglieder: [] });
    expect(r.nachrichten[0].dringend).toBe(true);
  });
});

describe("dispoteam K3 · das Sortieren nach Zeit wirft nie", () => {
  it("fehlende, leere und unlesbare Zeiten : kein Wurf, die lesbaren in der richtigen Reihenfolge", () => {
    const l = [{ id: "c", ts: "2026-11-10T10:00:00Z" }, { id: "x" }, { id: "a", ts: "2026-11-09T08:00:00+01:00" }, { id: "y", ts: "bald" }, { id: "b", ts: "2026-11-10T09:59:59.500Z" }, null];
    let aus;
    expect(() => { aus = nachZeitSicher(l); }).not.toThrow();
    expect(aus.filter((m) => m && m.ts && m.ts !== "bald").map((m) => m.id)).toEqual(["a", "b", "c"]);
    expect(aus).toHaveLength(6);
    expect(l[0].id).toBe("c");   // die Eingabe bleibt unberührt
    expect(nachZeitSicher(null)).toEqual([]);
  });
  it("verschiedene Schreibweisen derselben Zeit (Z, +01:00, Mikrosekunden) sortieren nach dem AUGENBLICK", () => {
    const l = [{ id: "spaet", ts: "2026-11-10T10:00:00.000001+00:00" }, { id: "frueh", ts: "2026-11-10T10:30:00+01:00" }];
    expect(nachZeitSicher(l).map((m) => m.id)).toEqual(["frueh", "spaet"]);
  });
});

describe("dispoteam K5 · jede Baustelle ist als Verweis wählbar", () => {
  const weeks = Array.from({ length: 6 }, (_, w) => ({ tag: "KW" + (40 + w), monday: "2026-10-0" + (w + 1),
    blocks: Array.from({ length: 5 }, (_, b) => ({ titles: Array.from({ length: 7 }, () => "BS-" + w + "-" + b) })) }));
  it("6 Wochen × 5 Kästen × 7 Tage : alle 30 Baustellen, keine Schicht (vorher : 8)", () => {
    const alt = verweisKandidaten({ data: { weeks } }, "", 60).filter((k) => k.typ === "baustelle");
    expect(alt.length).toBeLessThan(30);   // das alte Vorgehen, zum Vergleich
    const neu = baustellenKandidaten({ data: { weeks } });
    expect(neu).toHaveLength(30);
    expect(neu.every((k) => k.typ === "baustelle")).toBe(true);
    expect(neu[neu.length - 1].tag).toBe("KW45");
  });
  it("ohne Daten : leer ; die Liste bleibt begrenzt", () => {
    expect(baustellenKandidaten(null)).toEqual([]);
    expect(baustellenKandidaten({ data: { weeks } }, 4)).toHaveLength(4);
  });
});
