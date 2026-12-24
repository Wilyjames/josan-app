// P011-3 (MAJEUR) — « ✓ x/y bestätigt » : y était le nombre de NOMS bruts de toutes les Einsätze
// (une personne dont la seule Schicht est stornierte comptait) ; l'écran Bestätigungen disait 0/5, le plan 0/6.
// P071-4 (mineur) — le même mot « bestätigt » pour deux unités : ici ce sont des PERSONNES → « Leute bestätigt ».
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren, jsxAusfuehren } from "./_app.js";

const text = (k) => (Array.isArray(k) ? k.map(text).join("") : k && typeof k === "object" && "kinder" in k ? text(k.kinder) : k == null ? "" : String(k));

describe("LOT C · P011-3 / P071-4 — la pastille « bestätigt »", () => {
  it("Wochenplan : 0/5 Leute bestätigt quand 6 noms bruts mais 5 personnes comptées", async () => {
    const i = zeile("{bilanzP.gruen}/");
    const jsx = i.slice(i.indexOf('<div className="conf-pill"'), i.indexOf("</div>") + 6);
    const pille = async (ungelesen) => text((await jsxAusfuehren(jsx, { tt: (x) => x, fmtH: () => "0:00", bilanzP: { gruen: 0, gesamt: 5, minuten: 0 },
      withE: ["a", "b", "c", "d", "e", "f"], antwortenUngelesen: () => ungelesen })).kinder);
    expect(await pille(false)).toBe("✓ 0/5 Leute bestätigt · 0:00 h");
    expect(await pille(true), "réponses pas lues : jamais un faux 0/5").toBe("✓ Antworten nicht gelesen");
  });
  it("Cockpit : l'anneau dit « Leute bestätigt »", async () => {
    const i = zeile("<Ring pct={confGesamt?confN/confGesamt:0}");
    const el = await jsxAusfuehren(i.slice(i.indexOf("<Ring"), i.indexOf("/>") + 2), { tt: (x) => x, confN: 0, confGesamt: 5, Ring: "Ring" });
    expect(el.props.label).toBe("0/5 Leute bestätigt");
  });
  it("Wochenabschluss : « bestätigt » est vrai seulement si toutes les personnes COMPTÉES sont vertes", () => {
    const z = zeile("const ok={gesendet:sent,bestaetigt:");
    const ok = (confN, confGesamt, withE) => ausfuehren(`${z}\nreturn ok;`, { sent: true, confN, confGesamt, withE, S: { oLN: 0, oRE: 0 } }).bestaetigt;
    expect(ok(5, 5, ["a", "b", "c", "d", "e", "storno"]), "5 comptées, toutes vertes ; le 6ᵉ nom n'a qu'une Schicht stornierte").toBe(true);
    expect(ok(4, 5, ["a", "b", "c", "d", "e"])).toBe(false);
    expect(ok(0, 0, [])).toBe(false);
  });
});
