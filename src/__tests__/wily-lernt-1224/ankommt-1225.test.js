// « wily_lernt » était vide en production (COORD, 25.12.2026) : chaque façon qu'a l'app de dire « pas compris » doit compter. Les réponses viennent des vrais modules. Noms inventés.
import { expect, it, vi } from "vitest"; import { urteil } from "../../modules/assistent/lernt1224/useWilyLernt.js"; import { auswahlAntwort, fehltAntwort, nachbarnZeigen } from "../../modules/assistent/kiFluss.js"; import { offeneAntwort } from "../../modules/assistent/alltag1224.js"; import { musterVon, merkbar, gelerntSatz, lernKern } from "../../lib/assistent/wilyLernt1224.js"; import { lerntMelden, lerntVergessen } from "../../modules/assistent/lernt1224/speicher.js";
const E = (frage) => ({ erkannt: true, frage, verstanden: [] }), an = () => true;
it("jede Antwort « nicht verstanden » der App zählt", async () => {
  const k = { drole: "einsatzleiter" }, nah = await nachbarnZeigen({ q: "wat mutt dat hier nu mit dem krams", w0: {}, kontext: k, sprache: "de" });
  for (const x of [{ e: E("ki:unklar"), f: nah }, { e: E("ki:auswahl"), f: auswahlAntwort(["Wer fehlt heute?", "Wer hat frei?"], "de") }, { e: E("ki:fehlt"), f: fehltAntwort("Den Kran bestellen", "de") }, { e: { erkannt: false, frage: null, refus: { code: "nicht_erkannt" } }, f: offeneAntwort({ sprache: "de", art: "refus" }, "bude dicht") },
    { e: E("wissen:frage_nah"), f: { art: "praezisierung", saetze: [{ text: "Das habe ich nicht sicher verstanden. Meintest du:", kopf: true }] } }, { befehl: { auftrag: { id: "x" }, blockiert: true, antwort: { saetze: [{ text: "Da bin ich nicht sicher. Es ist nichts passiert." }] } } }]) expect(urteil(x), JSON.stringify(x).slice(0, 160)).toBe("offen");
});
it("was kein Fehlschlag ist, zählt nicht", () => {
  const s = (text, m = {}) => ({ art: "antwort", saetze: [{ text, kopf: true, ...m }] });
  expect(urteil({ denkt: true, e: { erkannt: false }, f: s("Wily denkt nach …") })).toBeNull(); expect(urteil({ e: { refus: { code: "kein_recht" } }, f: { ...s("Das darf ich dir nicht zeigen."), art: "refus" } })).toBeNull();
  expect(urteil({ e: { erkannt: false, refus: { code: "nicht_erkannt" } }, f: s("Auszug", { quelle: "handbuch" }) })).toBeNull(); expect(urteil({ befehl: { auftrag: {}, blockiert: true, antwort: { saetze: [{ text: "Welchen Tag meinst du?" }] } } })).toBeNull(); expect(urteil({ e: E("plan-f1"), f: s("Max Muster arbeitet.") })).toBe("gut");
});
it("eine Zahl am Wort ist eine Zahl, und der gelernte Satz bekommt sie zurück", () => {
  const m = musterVon("mach den A-9001 klar, 50€ und 6h.").muster; expect(m).toBe("mach den ⟦N1⟧ klar, ⟦G1⟧ und ⟦N2⟧"); expect(merkbar("mach den A-9001 klar", m)).toBe(true); expect(m.replace(/⟦[A-Z]\d+⟧/gu, "")).not.toMatch(/\d/u);
  expect(gelerntSatz("mach den A-9001 klar", new Map([[lernKern("mach den ⟦N1⟧ klar"), "Schließ den Auftrag ⟦N1⟧ ab"]]))).toBe("Schließ den Auftrag A-9001 ab"); expect(musterVon("Kombi 3 um 6:30 frei").muster).toBe("Kombi ⟦N1⟧ um ⟦N2⟧ frei");
});
it("ohne Netz wartet der Satz und geht mit dem nächsten mit ; ein Nein des Servers wartet nicht", async () => {
  lerntVergessen(); const W = { personen: [], baustellen: [], kunden: [] }; await lerntMelden("bude mal dicht", W, { an, rpc: async () => { throw new TypeError("Failed to fetch"); } }); const rpc = vi.fn(async () => ({ ok: true })); await lerntMelden("wat nu denn", W, { an, rpc }); await new Promise((r) => setTimeout(r, 5));
  expect(rpc.mock.calls.map((c) => c[1].p_satz)).toEqual(["wat nu denn", "bude mal dicht"]); rpc.mockClear(); const w = vi.spyOn(console, "warn").mockImplementation(() => {}); await lerntMelden("noch so einer", W, { an, rpc: async () => { throw Object.assign(new Error("nein"), { code: "42501" }); } }); await lerntMelden("und noch einer", W, { an, rpc }); await new Promise((r) => setTimeout(r, 5)); expect(rpc).toHaveBeenCalledTimes(1); w.mockRestore();
});
it("« Jan von der Probe » im Haus : « der » und « von » bleiben Wörter, der Name bleibt draußen", () => {
  const W = { personen: ["Jan von der Probe"], baustellen: [], kunden: [] }; expect(musterVon("wo ist der Bus von gestern", W).muster).toBe("wo ist der Bus von ⟦Z1⟧"); expect(musterVon("wo ist der Probe", W).muster).toBe("wo ist der ⟦P1⟧"); expect(musterVon("wo ist Jan von der Probe", W).muster).toBe("wo ist ⟦P1⟧");
});
