// 24.12.2026 — « nichts mehr offen » : une cloche par personne et par passe, qui nomme toutes les Baustellen. Backend mémoire, DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fgVorschlagRepository, FG_VORSCHLAG_EMPFAENGER, _fgGlockenRuhe } from "../repository.js";
import { PASSE_KEY, PASSE_RUHE_MS, passeGlocke, passeSammler } from "../vorschlagPasse1224.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const TAG = "2026-12-10", ORTE = ["BS-Nord", "BS-Süd", "BS-West"];
const V = (baustelle) => ({ datum: TAG, baustelle, fahrzeugId: "privat", kmErsparnis: 40, fahrer: { maId: "F1", name: "P-Fahrer", start: "x", startQuelle: "wohnort" }, mitfahrer: [{ maId: "M1", name: "P-Mit", umweg: 2 }] });
const stelle = (baustelle, vorschlaege) => fgVorschlagRepository.speichern({ datum: TAG, baustelle, vorschlaege }, "EL");
const glocken = async (drole) => (await notificationsRepository.list({ art: "dispo", drole })).filter((n) => n.typ === "fahrgemeinschaft_vorschlag");
const ruhe = async () => { await new Promise((r) => setTimeout(r, PASSE_RUHE_MS + 200)); await _fgGlockenRuhe(); };
beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });

describe("une passe, une cloche", () => {
  it("clé allumée : trois fins, une seule cloche chez chacun ; les « möglich » sont parties", async () => {
    _readFromFuerBank({ [PASSE_KEY]: "an" }); for (const o of ORTE) await stelle(o, [V(o)]); await _fgGlockenRuhe(); for (const d of FG_VORSCHLAG_EMPFAENGER) expect(await glocken(d)).toHaveLength(3);
    for (const o of ORTE) await stelle(o, []); await ruhe();
    for (const d of FG_VORSCHLAG_EMPFAENGER) { const g = await glocken(d); expect(g.map((n) => n.titel), d).toEqual(["Fahrgemeinschaft: 3 Baustellen — nichts mehr offen"]); for (const o of ORTE) expect(g[0].text).toContain(o); }
  }, 20000);
  it("rouverte dans la même passe : elle n'est pas dite « nichts mehr offen »", async () => {
    _readFromFuerBank({ [PASSE_KEY]: "an" }); for (const o of ORTE) await stelle(o, [V(o)]);
    await stelle(ORTE[0], []); await stelle(ORTE[1], []); await stelle(ORTE[0], [V(ORTE[0])]); await ruhe();
    const g = await glocken(FG_VORSCHLAG_EMPFAENGER[0]); expect(g.filter((n) => /nichts mehr/.test(n.titel)).map((n) => n.titel)).toEqual(["Fahrgemeinschaft: BS-Süd — nichts mehr offen"]); expect(g.filter((n) => /möglich/.test(n.titel)).map((n) => n.titel).sort()).toEqual(["Fahrgemeinschaft möglich: BS-Nord", "Fahrgemeinschaft möglich: BS-West"]);
  }, 20000);
  it("clé absente : hier, une cloche par Baustelle", async () => {
    _readFromFuerBank({}); for (const o of ORTE) await stelle(o, [V(o)]); for (const o of ORTE) await stelle(o, []); await _fgGlockenRuhe();
    expect((await glocken(FG_VORSCHLAG_EMPFAENGER[0])).filter((n) => /nichts mehr/.test(n.titel))).toHaveLength(3);
  });
  it("le texte : une Baustelle sur deux jours est dite une fois ; deux passes, deux cloches", () => {
    expect(passeGlocke([{ datum: "2", baustelle: "A" }, { datum: "1", baustelle: "A" }], (t) => `Tag ${t}`)).toEqual({ titel: "Fahrgemeinschaft: A — nichts mehr offen", text: "A (Tag 1, Tag 2): keine offenen Vorschläge mehr." });
    let ab = null, n = 0; const aus = [], s = passeSammler({ fertig: (l) => aus.push(l.length), warte: (f) => { ab = f; return 1; }, lass: () => { n++; } }); s.leer("1", "A"); s.leer("1", "B"); ab(); s.leer("1", "A"); ab(); expect([aus, n]).toEqual([[2, 1], 1]);
  });
});
