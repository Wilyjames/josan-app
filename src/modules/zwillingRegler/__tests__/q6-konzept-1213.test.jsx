// ============================================================
//  Z1 · Q6 (13.12.2026) — contre-audit du concept, ch. 15 « Leitstand » : chaque exception porte sa fraîcheur.
//   ① l'âge vient du plus ancien cas DATÉ de la règle (jamais inventé) ; ② AN : la pastille dans chaque exception datée ;
//   ③ AUS (absente / « aus » / « AN ») : le Leitstand de fix2 au caractère près.  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const LS = "zwilling:leitstand_voll_1213";
const Q6 = "zwilling:q6_konzept_1213";
const JETZT = "2026-12-13T08:00:00.000Z";
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const WOCHE = (() => {
  const tag = (i) => ({ uhrzeit: i < 2 ? "06:00-14:00" : "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `sid-${i}` });
  const pers = ["Person A (erfunden)", "Person B (erfunden)"].map((n) => ({ perDay: { 0: { gemeldet: n, funktion: "150" }, 1: { gemeldet: n, funktion: "150" } } }));
  return { tag: "KW50-erfunden", monday: "2026-12-07", blocks: [{ titles: ["Baustelle A", "Baustelle A", "", "", "", "", ""], days: Array.from({ length: 7 }, (_, i) => tag(i)), pers }] };
})();
const DATEN = { weeks: [WOCHE], lnState: {}, istState: {}, projekte: [], soll: { soll: [], darf_regeln: true }, historie: { zeilen: [] }, fristen: [], quellen: {}, stand: JETZT };
const FAELLE = [
  { id: "f1", regel: "einweisung_fehlt", text: "Einweisung fehlt", sid: "sid-0", aktion: { view: "durchfuehrung" }, stand: "2026-12-12" },
  { id: "f1b", regel: "einweisung_fehlt", text: "Einweisung fehlt", sid: "sid-1", aktion: { view: "durchfuehrung" }, createdAt: "2026-12-08T09:00:00Z" },
  { id: "f2", regel: "kraftstoff_offen", text: "Kraftstoff-Anfrage offen", aktion: { view: "fuel" }, anzahl: 4, tag: "2026-12-13" },
  { id: "f3", regel: "lv_alarm", text: "LV-Hülle fast erschöpft", aktion: { view: "projekte" } },
];
const html = async (karte) => {
  await lade(karte);
  const { LeitstandAnsicht } = await import("../leitstand/Leitstand.jsx");
  return r(h(LeitstandAnsicht, { daten: DATEN, faelle: FAELLE, heute: "2026-12-13", jetzt: new Date(JETZT), darf: true, onGehZu: () => {} }));
};

describe("① l'âge d'une exception", () => {
  it("le plus ancien cas daté de la règle ; sans date : rien ; date future : rien", async () => {
    const { aeltesterFall, alterText } = await import("../q6/alter.js");
    expect(aeltesterFall(FAELLE, "einweisung_fehlt")).toBe("2026-12-08");
    expect(aeltesterFall(FAELLE, "lv_alarm")).toBeNull();
    expect(alterText("2026-12-08", "2026-12-13")).toBe("seit 5 Tagen");
    expect(alterText("2026-12-12", "2026-12-13")).toBe("seit gestern");
    expect(alterText("2026-12-13", "2026-12-13")).toBe("seit heute");
    expect(alterText("2026-12-14", "2026-12-13")).toBeNull();
    expect(alterText(null, "2026-12-13")).toBeNull();
  });
});

describe("② AN : chaque exception datée porte son âge", () => {
  it("Einweisung « seit 5 Tagen » (mis en avant), Kraftstoff « seit heute », LV sans date : aucune pastille", async () => {
    const x = await html({ [LS]: "an", [Q6]: "an" });
    expect(x).toMatch(/data-regel="einweisung_fehlt"[\s\S]*?data-alter="5" data-ton="warn"[^>]*>seit 5 Tagen</);
    expect(x).toMatch(/data-regel="kraftstoff_offen"[\s\S]*?data-alter="0"[^>]*>seit heute</);
    const lv = x.slice(x.indexOf('data-regel="lv_alarm"'));
    expect(lv.slice(0, lv.indexOf("</li>"))).not.toContain("data-alter");
  });
});

describe("③ AUS : le Leitstand d'hier", () => {
  it("clé absente, « aus » ou mal écrite : HTML identique, aucune pastille d'âge", async () => {
    const ohne = await html({ [LS]: "an" });
    expect(ohne).not.toContain("data-alter");
    for (const v of ["aus", "AN"]) expect(await html({ [LS]: "an", [Q6]: v })).toBe(ohne);
  });
});
