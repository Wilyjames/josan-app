// ============================================================
//  HOTFIX 15.12.2026 — correction 10 (R21), la LECTURE de la trace (clé hotfix:hebel_beleg_1215) : la vraie boucle du
//  Leitstand (RegelSchleife), effets joués (moteur de hooks du dépôt, miniHooks.js), Verlauf posé par le banc.
//   ① R21 : ouvert, aucune action au Verlauf, l'écart baisse → « Vorgeschlagen », la baisse n'est pas attribuée ;
//   ② une action au Verlauf dans le module du levier, après l'ouverture → « Ausgeführt » (heure, action, module) ;
//      la mesure suivante → « Geprüft » (avant / après) ;
//   ③ Verlauf illisible → « nicht gelesen », jamais « ausgeführt » ; levier de paie : le Verlauf n'est pas lu ;
//   ④ clé AUS : le lecteur n'est jamais appelé, la boucle d'hier (« Wirkt »).
//  DONNÉES INVENTÉES. Aucune donnée de paie.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, text, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
vi.setConfig({ testTimeout: 180000 });
const R = await import("react");
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const SK = await import("../../../lib/schalterKarte.js");
const { ausnahmen } = await import("../leitstand/ausnahmen.js");
const S = await import("../q1Konzept/regelschleife.js");
const { RegelSchleife } = await import("../q1Konzept/RegelSchleife.jsx");
const L = await import("../q1Konzept/hebelBelegLesen1215.js").catch(() => ({ _hebelBelegLeserFuerBank: () => {} }));
await import("../../verlauf/aktionen.js");

const Q1 = "zwilling:q1_konzept_1213";
const HB = "hotfix:hebel_beleg_1215";
const LS = new Map();
vi.stubGlobal("localStorage", { getItem: (k) => (LS.has(k) ? LS.get(k) : null), setItem: (k, v) => LS.set(k, String(v)), removeItem: (k) => LS.delete(k), key: (i) => [...LS.keys()][i] ?? null, get length() { return LS.size; }, clear: () => LS.clear() });
const karte = (k) => { _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); };

const fall = (regel, view) => ({ id: `f-${regel}`, regel, text: regel, aktion: { view } });
const T0 = new Date("2026-12-14T08:00:00.000Z");
const plus = (std) => new Date(T0.getTime() + std * 3600000);
const LN = (luecke) => ({ engpass: 5, engpassLuecke: luecke, sollLuecke: luecke ? { 5: luecke } : {} });
const warten = async () => { for (let k = 0; k < 5; k++) await new Promise((x) => setTimeout(x, 10)); };

async function schleife(props) {
  zuruecksetzen();
  await rendern(R.createElement(RegelSchleife, props), R);
  await warten();
  const baum = await rendern(R.createElement(RegelSchleife, props), R);
  const sek = finden(baum, "data-anker", "zwilling.leitstand.regelschleife")[0];
  return { sek, t: text(baum), marke: text(finden(baum, "role", "status")[0]) };
}
const aus = ausnahmen([fall("ln_fehlt", "ailleurs"), fall("schicht_problem", "ailleurs")], { kette: LN(40) });
const gestartet = () => S.schleifeStarten(S.schleifeSchritt(null, { kette: LN(40), aus, jetzt: T0 }), T0);
const ablegen = (s) => { LS.clear(); LS.set(S.SCHLEIFE_SPEICHER, JSON.stringify(s)); };

beforeEach(() => { zuruecksetzen(); LS.clear(); L._hebelBelegLeserFuerBank(null); });

describe("① R21 : ouvert, rien fait, l'écart baisse tout seul", () => {
  it("clé AN : le Verlauf est lu (domaine ln, depuis le jour de l'ouverture) ; rien → « Vorgeschlagen », baisse non attribuée", async () => {
    karte({ [Q1]: "an", [HB]: "an" });
    const lu = [];
    L._hebelBelegLeserFuerBank(async (d, sp) => { lu.push([d, sp]); return [{ domaene: "plan", aktion: "plan_gespeichert", ts: plus(3).toISOString() }]; });
    ablegen(gestartet());
    const { sek, t, marke } = await schleife({ kette: LN(25), aus, onGehZu: () => {}, jetzt: plus(24) });
    expect(lu).toEqual([["ln", { von: "2026-12-14", bis: "2026-12-15" }]]);
    expect(marke).toBe("Vorgeschlagen");
    expect(sek.props["data-stand"]).toBe("laeuft");
    expect(sek.props["data-hebel"]).toBe("vorgeschlagen");
    expect(t).toContain("Noch nicht ausgeführt: im Verlauf steht seit dem Öffnen keine Aktion dazu.");
    expect(t).toContain("Dass jetzt weniger Stunden fehlen, wird dem Hebel nicht zugerechnet.");
    expect(t).not.toContain("Wirkt");
  });
});

describe("② ausgeführt, puis geprüft", () => {
  const spur = [{ domaene: "ln", aktion: "ln_vorbereitet", ts: plus(2).toISOString(), akteur: "Erfunden Zwei", details: { geheim: 1 } }];
  it("une action au Verlauf après l'ouverture → « Ausgeführt » ; pas encore de mesure après elle → « wird geprüft »", async () => {
    karte({ [Q1]: "an", [HB]: "an" });
    L._hebelBelegLeserFuerBank(async () => spur);
    ablegen(gestartet());
    const { sek, t, marke } = await schleife({ kette: LN(40), aus, onGehZu: () => {}, jetzt: plus(3) });
    expect(marke).toBe("Ausgeführt");
    expect(sek.props["data-hebel"]).toBe("ausgefuehrt");
    expect(t).toMatch(/Ausgeführt am 14\.12\. um 11:00 · im Verlauf: .+ \(Leistungsnachweise\)/);
    expect(t).toContain("Geprüft wird mit der nächsten Messung.");
    expect(t).not.toContain("Erfunden Zwei");
  });
  it("la mesure prise après la trace → « Geprüft » : avant 40 Std., après 25 Std.", async () => {
    karte({ [Q1]: "an", [HB]: "an" });
    L._hebelBelegLeserFuerBank(async () => spur);
    ablegen(gestartet());
    const { sek, t, marke } = await schleife({ kette: LN(25), aus, onGehZu: () => {}, jetzt: plus(26) });
    expect(marke).toBe("Geprüft");
    expect(sek.props["data-stand"]).toBe("wirkt");
    expect(t).toContain("Geprüft am 15.12.: vor der Ausführung 40 Std., danach 25 Std. — weniger als vorher.");
  });
});

describe("③ jamais « ausgeführt » sans trace lisible", () => {
  it("Verlauf illisible → « nicht gelesen »", async () => {
    karte({ [Q1]: "an", [HB]: "an" });
    L._hebelBelegLeserFuerBank(async () => { throw new Error("aus"); });
    ablegen(gestartet());
    const { t, marke } = await schleife({ kette: LN(25), aus, onGehZu: () => {}, jetzt: plus(24) });
    expect(marke).toBe("Vorgeschlagen");
    expect(t).toContain("Nicht als ausgeführt gezählt: der Verlauf ist nicht gelesen.");
  });
  it("Verlauf lu en partie (`unvollstaendig`) sans trace → « nicht gelesen », jamais « keine Aktion »", async () => {
    karte({ [Q1]: "an", [HB]: "an" });
    L._hebelBelegLeserFuerBank(async () => { const a = []; Object.defineProperty(a, "unvollstaendig", { value: true, enumerable: false }); return a; });
    ablegen(gestartet());
    const { t, marke } = await schleife({ kette: LN(25), aus, onGehZu: () => {}, jetzt: plus(24) });
    expect(marke).toBe("Vorgeschlagen");
    expect(t).toContain("Nicht als ausgeführt gezählt: der Verlauf ist nicht gelesen.");
    expect(t).not.toContain("keine Aktion");
  });
  it("levier de paie (maillon 6, Lohnmonat) : le Verlauf n'est pas lu", async () => {
    karte({ [Q1]: "an", [HB]: "an" });
    const spion = vi.fn(async () => []);
    L._hebelBelegLeserFuerBank(spion);
    const K6 = (l) => ({ engpass: 6, engpassLuecke: l, sollLuecke: { 6: l } });
    const s = S.schleifeStarten(S.schleifeSchritt(null, { kette: K6(12), aus: [], jetzt: T0 }), T0);
    expect(s.hebel && s.hebel.view).toBe("lohnmonat");
    ablegen(s);
    const { t, marke } = await schleife({ kette: K6(8), aus: [], onGehZu: () => {}, jetzt: plus(24) });
    expect(spion).not.toHaveBeenCalled();
    expect(marke).toBe("Vorgeschlagen");
    expect(t).toContain("Nicht als ausgeführt gezählt: für diesen Bereich liest der Zwilling keinen Verlauf.");
  });
});

describe("④ clé AUS", () => {
  it("le lecteur n'est jamais appelé ; la boucle d'hier (« Wirkt »)", async () => {
    karte({ [Q1]: "an" });
    const spion = vi.fn(async () => []);
    L._hebelBelegLeserFuerBank(spion);
    ablegen(gestartet());
    const { sek, marke } = await schleife({ kette: LN(25), aus, onGehZu: () => {}, jetzt: plus(24) });
    expect(spion).not.toHaveBeenCalled();
    expect(marke).toBe("Wirkt");
    expect(sek.props["data-stand"]).toBe("wirkt");
    expect("data-hebel" in sek.props).toBe(false);
  });
});
