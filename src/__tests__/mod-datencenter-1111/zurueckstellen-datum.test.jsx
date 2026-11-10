// ============================================================
//  MOD-DATENCENTER 1111 · ③ — « ZURÜCKSTELLEN BIS (TT.MM.JJJJ) » TIENT SA
//  PROPRE PROMESSE.
//
//  Trois fautes sur le même champ de la veille (« Zu klären ») :
//   · la boîte demandait TT.MM.JJJJ et proposait « 2026-11-17 » ;
//   · « 31.02.2027 » ou « 32.13.2026 » passaient : la date n'était jugée que
//     sur sa FORME. En mode partagé le serveur la refusait par « der Server
//     antwortet nicht » ; en mode local elle était rangée telle quelle et
//     l'anomalie restait garée jusqu'à un jour qui n'existe pas ;
//   · la ligne garée disait « zurückgestellt bis 2026-11-17 ».
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const frageRufe = vi.hoisted(() => ({ liste: [], antwort: null }));
vi.mock("react", async (orig) => {
  const { reactDoppel } = await import("./_werkbank.js");
  return reactDoppel(await orig());
});
vi.mock("../../lib/frage.js", () => ({
  frage: async (o) => { frageRufe.liste.push(o); return frageRufe.antwort; },
}));

const { krochenNeu, rendern, mitAnker, textVon } = await import("./_werkbank.js");
const { default: DatencenterAuffaelligkeiten } = await import("../../modules/datencenter/components/DatencenterAuffaelligkeiten.jsx");
const { faktVon } = await import("../../modules/datencenter/zurueckstellung.js");

const HEUTE = "2026-11-10";
const A = { id: "ohne_zeiger:md:banc-1", art: "ohne_zeiger", text: "Dokument ohne Zuordnung", vorschlag: { text: "Ziel zuordnen" }, wurzeln: ["md:banc-1"], werte: {} };

let toasts; let gestellt; let tuer;
beforeEach(() => {
  krochenNeu(); frageRufe.liste = []; frageRufe.antwort = null; toasts = []; gestellt = [];
  globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  tuer = {
    reportLesen: async () => ({ modus: "lokal", report: {} }),
    zurueckstellen: async (x) => { gestellt.push(x); return { ok: true, modus: "lokal" }; },
    zurueckholen: async () => ({ ok: true, modus: "lokal" }),
  };
});

const props = (zurueckgestellt = {}) => ({
  auffaelligkeiten: { anomalien: [A] }, vorschlaege: [], darfSchreiben: true, heute: HEUTE,
  zurueckgestellt, tuer, toast: (t, ton) => toasts.push([t, ton]),
});
const klick = async (antwortText) => {
  frageRufe.antwort = { ok: true, text: antwortText };
  const k = rendern(DatencenterAuffaelligkeiten, props());
  await mitAnker(k, "datencenter.auffaelligkeit.zurueckstellen")[0].el.props.onClick();
};

describe("Zurückstellen : la date", () => {
  it("la proposition suit le format que le libellé demande (TT.MM.JJJJ)", async () => {
    await klick("17.11.2026");
    expect(frageRufe.liste[0].eingabe.label).toContain("TT.MM.JJJJ");
    expect(frageRufe.liste[0].eingabe.vorgabe).toBe("17.11.2026");
  });

  it("la proposition acceptée telle quelle gare l'anomalie jusqu'au bon jour", async () => {
    await klick("17.11.2026");
    expect(gestellt).toEqual([{ id: A.id, bis: "2026-11-17", fakt: faktVon(A) }]);
  });

  it("un jour ISO reste accepté (les habitudes d'hier ne cassent pas)", async () => {
    await klick("2026-12-01");
    expect(gestellt.map((g) => g.bis)).toEqual(["2026-12-01"]);
  });

  for (const faux of ["31.02.2027", "32.13.2026", "2027-02-30", "00.01.2027"]) {
    it(`« ${faux} » n'existe pas : rien n'est garé, et l'écran le dit`, async () => {
      await klick(faux);
      expect(gestellt).toEqual([]);
      expect(toasts).toHaveLength(1);
      expect(toasts[0][1]).toBe("warn");
    });
  }

  it("le 29.02 d'une année bissextile existe, celui d'une autre non", async () => {
    await klick("29.02.2028");
    expect(gestellt.map((g) => g.bis)).toEqual(["2028-02-29"]);
    gestellt.length = 0; krochenNeu();
    await klick("29.02.2027");
    expect(gestellt).toEqual([]);
  });

  it("aujourd'hui ou avant reste refusé", async () => {
    await klick("10.11.2026");
    expect(gestellt).toEqual([]);
  });

  it("la ligne garée dit son jour en allemand", () => {
    const k = rendern(DatencenterAuffaelligkeiten, props({ [A.id]: { bis: "2026-11-17", fakt: faktVon(A) } }));
    const zeile = mitAnker(k, "datencenter.auffaelligkeit.geparkt")[0];
    expect(zeile, "l'anomalie garée a sa ligne").toBeTruthy();
    expect(textVon(zeile.el)).toContain("17.11.2026");
    expect(textVon(zeile.el)).not.toContain("2026-11-17");
  });
});
