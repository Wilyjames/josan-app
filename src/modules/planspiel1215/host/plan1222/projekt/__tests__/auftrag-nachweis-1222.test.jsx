// ============================================================
//  C2-KONZEPT-RECHTE P3 (22.12.2026) — le justificatif de faisabilité (§7.7, §7.9). Semaine INVENTÉE de _wennEinsWelt.js, valeurs à la main.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as M from "../../../wennEinsModell1222.js";
import { gesamtPruefen } from "../../../../../v2/szenario/gesamt.js";
import { weltStand, H, LESER } from "../../../__tests__/_wennEinsWelt.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { nachweiseAus, kern, probeAusAuftrag, andereTage, meldungAus, anDisposition } from "../auftragNachweis1222.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import AuftragNachweis from "../AuftragNachweis.jsx";

beforeAll(() => schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" }))); afterAll(() => schalterLeserSetzen(null));   // comme en prod : sans le titre, jamais proposé
const JETZT = berlinMinuten(H, "10:00"), MS = JETZT * 60000;
const basis = (st = weltStand()) => M.basisLesen(st, { heute: H, jetzt: JETZT, profil: "chefin", leser: LESER });
const auftrag = (tag, von, bis, posten) => M.ereignis("auftrag", `${tag}|${von}|${JSON.stringify(posten)}`, { tag, uhr: { von, bis }, posten, fahrzeug: false });
const nacht = (n) => auftrag("2026-12-15", "22:00", "06:00", [{ funktion: "100", anzahl: n }]);
const rechnen = async (w) => gesamtPruefen(w);
const eins = (E, b = basis()) => nachweiseAus(E, M.durchspielen(b, E), MS)[0];

describe("① le justificatif", () => {
  it("nuit du 15 : les trois SI sont prises → non couvert, 8 Std., réserve 0", () => {
    const n = eins([nacht(1)]);
    expect(n).toMatchObject({ tag: "Di 15.12.2026", uhr: "22:00–06:00 Uhr", stunden: "8 Std.", ergebnis: "nicht_moeglich", gebraucht: 1, team: [], reserve: 0, stand: "Di 15.12.2026, 10:00 Uhr", zusammen: false });
    expect(n.fehlt.length).toBeGreaterThan(0); expect(n.risiko.wann).toContain("15.12.2026");
  });
  it("samedi : trois SI libres → une prise, deux en réserve, aucune Schicht plus difficile", () => {
    const n = eins([auftrag("2026-12-19", "06:00", "14:00", [{ funktion: "100", anzahl: 1 }])]);
    expect(n.team).toHaveLength(1); expect(n.reserve).toBe(2); expect(n.schlechter).toEqual([]); expect(n.ergebnis).not.toBe("nicht_moeglich");
  });
  it("sans Auftrag, en erreur : rien", () => { expect(nachweiseAus([M.ereignis("person", "p01")], { zeilen: [] }, MS)).toEqual([]); expect(nachweiseAus([nacht(1)], { fehler: "x", zeilen: [] }, MS)).toEqual([]); });
});

describe("② autre jour (date négociable)", () => {
  it("rejoue la même demande chaque autre jour encore possible ; l'original ne bouge pas", async () => {
    const b = basis(), e = nacht(1), t = await andereTage(b, [e], e, rechnen);
    expect(t.map((x) => x.id)).toEqual(["2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"]);
    expect(t.find((x) => x.id === "2026-12-18")).toMatchObject({ schlechter: 0, fehlt: [] }); expect(t.find((x) => x.id === "2026-12-18").ergebnis).not.toBe("nicht_moeglich");
    expect(e.tag).toBe("2026-12-15");
  });
});

describe("③ la remise à la Disposition", () => {
  it("à l'Einsatzleitung, avec l'heure du contrôle, sans un nom", async () => {
    const n = eins([auftrag("2026-12-19", "06:00", "14:00", [{ funktion: "100", anzahl: 1 }])]), senden = vi.fn(async () => {});
    expect(await anDisposition(n, { senden })).toEqual({ ok: true, grund: null });
    const m = senden.mock.calls[0][0];
    expect(m).toMatchObject({ an: "dispo:einsatzleiter", titel: "Machbarkeit: Neuer Auftrag Sa 19.12.2026" });
    expect(m.text).toContain("Team: 1 von 1 gefunden, 2 weitere frei."); expect(m.text).toContain("Stand: Di 15.12.2026, 10:00 Uhr"); expect(JSON.stringify(m)).not.toMatch(/Bernd|Cem|Detlef|SI-\d|€/);
    expect(meldungAus(n).id).toBe(m.id);
  });
  it("échec : dit", async () => { expect((await anDisposition(eins([nacht(1)]), { senden: async () => { throw new Error("x"); } })).ok).toBe(false); });
  it("ce qui change le rend à revoir ; l'heure seule non", () => {
    const E = [auftrag("2026-12-19", "06:00", "14:00", [{ funktion: "100", anzahl: 1 }])], r = M.durchspielen(basis(), E);
    expect(kern(nachweiseAus(E, r, MS)[0])).toBe(kern(nachweiseAus(E, r, MS + 3600000)[0]));
    const E2 = [...E, M.ereignis("person", "p01"), M.ereignis("person", "p02")]; expect(kern(eins(E2))).not.toBe(kern(eins(E)));
  });
});

describe("④ l'écran", () => {
  let b, r; const E = [nacht(1)]; beforeAll(() => { b = basis(); r = M.durchspielen(b, E); });
  const html = (p) => renderToStaticMarkup(<AuftragNachweis b={b} E={E} r={r} rechnen={rechnen} jetztMs={MS} an={() => true} {...p} />);
  it("AUS : rien", () => { expect(html({ an: () => false })).toBe(""); expect(html({ an: undefined })).toBe(""); });
  it("AN : les trois gestes, aucun <select>, aucune date ISO", () => {
    const h = html(); for (const g of ["nachweis-geben", "nachweis-tage", "nachweis-projekt"]) expect(h).toContain(`data-nachweis-knopf="${g}"`);
    expect(h).not.toContain("data-geste"); // la ville capte [data-geste] dans son tiroir
    expect(h).toContain("Zuerst klären"); expect(h).not.toMatch(/<select/); expect(h.replace(/data-nachweis="[^"]*"/g, "")).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });
  it("remis puis changé : à revoir", () => {
    const n = eins(E); expect(html({ merk: { nachweise: { [n.id]: { kern: kern(n), stand: "S" } } } })).toContain("data-nachweis-gegeben"); expect(html({ merk: { nachweise: { [n.id]: { kern: "alt", stand: "S" } } } })).toContain("gilt nicht mehr");
  });
  it("vers le projet : le jour, 1 Tag, les personnes, les heures", () => { expect(probeAusAuftrag(nacht(2))).toEqual({ von: "2026-12-15", tage: 1, personen: 2, stundenJeTag: 8 }); });
});
