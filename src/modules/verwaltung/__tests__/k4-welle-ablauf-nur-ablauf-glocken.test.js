// ============================================================
//  K4-GPT-PERF-WELLE · 30.10.2026 (Koordinator #43 6517876057, Punkt 6) —
//  DIE ABLAUF-PRÜFUNG BEIM BOOT LIEST NUR IHRE EIGENEN GLOCKEN.
//
//  Audit 29 (M, `ablaufBestand.js:39`) : `ablaufBestandLesen` rief
//  `meldungenVomTyp()` OHNE Typ — im Modus tables/kv-aus geht das als
//  `glocke_meldungen(p_typen = null)` an den Server und liefert ALLE Glocken
//  des Hauses (Staging 3 020 Zeilen, ≈ 1,28 MB je Dispo-Profil und Tag),
//  gebraucht werden nur `dokument_ablauf` (99). Die Ids `dok-ablauf:*` und
//  `dok-ablauf-ma:*` entstehen nur mit diesem Typ (verwaltung/repository.js).
//   ① der Aufruf nennt den Typ (ROT VORHER : ohne Argument) ;
//   ② Gegenprobe : was zurückkommt, wird wie vorher verteilt (Büro / Träger),
//     eine fremde Glocke mit `dok-ablauf`-Id zählt nicht mehr — sie kommt gar
//     nicht erst an.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const aufrufe = vi.hoisted(() => ({ typen: [], antwort: [] }));
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    async meldungenVomTyp(typen) {
      aufrufe.typen.push(typen);
      const arten = typen && typen.length ? new Set(typen) : null;
      return aufrufe.antwort.filter((n) => !arten || arten.has(n.typ));
    },
  },
}));

afterEach(() => { aufrufe.typen = []; aufrufe.antwort = []; vi.resetModules(); });

describe("K4-WELLE · Ablauf-Bestand mit Typfilter", () => {
  it("① meldungenVomTyp bekommt [\"dokument_ablauf\"] (nicht alle Glocken)", async () => {
    const { ablaufBestandLesen } = await import("../ablaufBestand.js");
    await ablaufBestandLesen(["ma-1"]);
    expect(aufrufe.typen).toEqual([["dokument_ablauf"]]);
  });

  it("② Gegenprobe : Büro- und Träger-Glocken wie vorher", async () => {
    aufrufe.antwort = [
      { id: "dok-ablauf:d1:2026-11-01:0", typ: "dokument_ablauf", an: "dispo:verwaltung" },
      { id: "dok-ablauf-ma:d1:2026-11-01:0", typ: "dokument_ablauf", an: "ma:ma-1" },
      { id: "dok-ablauf:fremd", typ: "chat_neu", an: "dispo:verwaltung" },
    ];
    const { ablaufBestandLesen } = await import("../ablaufBestand.js");
    const r = await ablaufBestandLesen(["ma-1"]);
    expect([...r.schonDa]).toEqual(["dok-ablauf:d1:2026-11-01:0"]);
    expect([...r.maSchonDa.get("ma-1")]).toEqual(["dok-ablauf-ma:d1:2026-11-01:0"]);
    expect(r.fehler).toBe(false);
  });
});
