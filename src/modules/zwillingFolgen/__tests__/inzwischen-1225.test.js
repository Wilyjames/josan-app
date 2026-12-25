// ZWILLING-SMART-4 (25.12.2026) · quelqu'un a pris la place pendant que la fenêtre était ouverte. Monde inventé, vrai moteur, aucune base.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { voll, KARTE, materialWerkzeuge, SUED, MI } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js"; import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../v2/anschluss/werkzeugTor.js"; import { fahrzeugNutzungssperre } from "../../fuhrpark/logic.js";
import { _workerFabrik } from "../rechnen.js"; import { ersatzWege } from "../ersatzLoesen.js"; import { inzwischen, inzwischenSatz, GELESEN } from "../inzwischen.js";
import { ersatzWissenSetzen, wissenVon } from "../../../lib/zwilling/loesen/u-ersatz.js"; import { knoepfeFuer } from "../../../lib/zwilling/loesen/register.js";
import { empfangNeu } from "../../planspielFassung/loesen/empfang.js";
const JETZT = Date.parse("2026-12-21T08:00:00Z"), EL = { drole: "einsatzleiter", name: "Test", jetzt: new Date(JETZT) }, D = { id: "schicht:1-2", name: "Süd", tag: MI };
let z; beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, ...materialWerkzeuge }); z = _workerFabrik(null); }); afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); z(); });
const setz = (st, von, zu, maId = "") => { for (const p of st.weeks[0].blocks[1].pers) for (const c of p.perDay) if (c && c.gemeldet === von) { c.gemeldet = zu; c.maId = maId; } return st; };
const wege = (st) => ersatzWege([D], { standVon: () => st, jetzt: JETZT, absagen: async () => ({}) });

describe("inzwischen", () => {
  it("la place est prise : qui, rien d'écrasé, plus de bouton qui ne peut rien", async () => {
    const st = setz(voll(), "Person p3", ""), a = await wege(st), nicht = [[D.id, "Die App findet dafür keinen eindeutigen Platz im Wochenplan."]], gelesen = []; expect(a.je[D.id].wege.length).toBeGreaterThan(0);
    const b = setz(st, "", "Petra Anders", "p99"), x = await inzwischen({ nicht, vor: a.je, rechnen: () => wege(b), lesen: async (w) => { gelesen.push(...w); } });
    expect(gelesen).toEqual([SUED.split("|")[0]]); expect(x.nicht).toEqual([[D.id, "Inzwischen ist Petra Anders am Mi. 23.12. in Süd eingeteilt. Es wurde nichts überschrieben. Neu gerechnet: Alle Zeilen dieser Schicht sind jetzt besetzt."]]);
    ersatzWissenSetzen("", null); ersatzWissenSetzen("person", x.je); expect(wissenVon("person", D.id).da[SUED]).toContain("Petra Anders"); expect(knoepfeFuer("person", [D], EL).knoepfe.map((k) => k.id)).toEqual(["aufgabe-person"]);
  });
  it("une personne de la maison l'a prise : « Hier fehlt niemand mehr »", async () => {
    const st = setz(voll(), "Person p3", ""), a = await wege(st), wer = a.je[D.id].wege[0].g.schichten[0].personen[0], x = await inzwischen({ nicht: [[D.id, "x"]], vor: a.je, rechnen: () => wege(setz(st, "", wer.name, wer.id)), lesen: async () => {} });
    expect(x.nicht[0][1]).toBe(`Inzwischen ist ${wer.name} am Mi. 23.12. in Süd eingeteilt. Es wurde nichts überschrieben. Neu gerechnet: Dort fehlt niemand mehr.`);
  });
  it("quelqu'un est venu mais il manque encore quelqu'un : la solution suivante est nommée, et le bouton la porte", () => {
    const vor = { da: { a: ["Ada"] }, wege: [{ namen: ["Bea"] }] }; expect(inzwischenSatz(vor, { da: { a: ["ada ", "Bea"] }, wege: [{ namen: ["Cem"] }] })).toBe("Inzwischen ist Bea dort eingeteilt. Es wurde nichts überschrieben. Neu gerechnet: Cem ist frei, ein Druck genügt.");
    expect(inzwischenSatz(vor, { da: { a: ["Ada", "Bea", "Cem"] }, wege: [], grund: "Dafür ist gerade niemand frei." })).toBe("Inzwischen sind Bea und Cem dort eingeteilt. Es wurde nichts überschrieben. Neu gerechnet: Dafür ist gerade niemand frei.");
    expect(inzwischenSatz(vor, { da: {}, wege: [], grund: "Dieser Eintrag ist keine kommende Schicht im Plan." })).toMatch(/^Der Plan hat sich inzwischen geändert\./);
  });
  it("le lieu et le jour sont dits : la ligne peut avoir quitté l'écran", () => {
    const vor = { da: { a: [], b: [] } }, wo = { a: ["Probe Nord", "2026-12-26"], b: ["Probe Nord", "2026-12-27"], c: ["Probe Süd", "2026-12-27"] }, s = (da, w = wo) => inzwischenSatz(vor, { da, wo: w, wege: [], grund: "Hier fehlt niemand mehr." }).split(". Es wurde")[0];
    expect(s({ a: ["Ada"], b: [] })).toBe("Inzwischen ist Ada am Sa. 26.12. in Probe Nord eingeteilt"); expect(s({ a: ["Ada"], b: ["Ada"] })).toBe("Inzwischen ist Ada in Probe Nord eingeteilt"); expect(s({ a: ["Ada"], b: [], c: ["Ada"] })).toBe("Inzwischen ist Ada dort eingeteilt"); expect(s({ a: ["Ada"], b: [] }, {})).toBe("Inzwischen ist Ada dort eingeteilt");
  });
  it("rien n'a bougé, pas relu, panne : la raison d'origine reste", async () => {
    const vor = { [D.id]: { da: { [SUED]: ["Ada"] }, wege: [] } }, nicht = [[D.id, "Nachweis fehlt."]], lesen = async () => {};
    expect(await inzwischen({ nicht, vor, lesen, rechnen: async () => ({ je: vor }) })).toBe(null); expect(await inzwischen({ nicht, vor, lesen, rechnen: async () => null })).toBe(null); expect(await inzwischen({ nicht, vor, lesen: async () => { throw new Error("Netz"); }, rechnen: async () => ({ je: {} }) })).toBe(null);
    expect(await inzwischen({ nicht, vor: {}, lesen, rechnen: async () => ({ je: vor }) })).toBe(null);
  });
  it("le plan a changé : la maison l'apprend tout de suite, avec la semaine ; rien n'a changé : silence", async () => {
    const f = new EventTarget(), l = []; f.addEventListener(GELESEN, (e) => l.push(e.detail.keys)); vi.stubGlobal("window", f); expect(GELESEN).toBe("josan:plan-gelesen");
    try { const vor = { [D.id]: { da: { "KW 52|a": ["Ada"] }, wege: [] } }, o = { nicht: [[D.id, "x"]], vor, lesen: async () => {} };
      await inzwischen({ ...o, rechnen: async () => ({ je: vor }) }); expect(l).toEqual([]); await inzwischen({ ...o, rechnen: async () => ({ je: { [D.id]: { da: { "KW 52|a": ["Ada", "Bea"] }, wege: [] } } }) }); expect(l).toEqual([["plan:week:KW 52"]]); } finally { vi.unstubAllGlobals(); }
  });
  it("la ville : les boutons refaits d'abord, pour toute la liste montrée, la phrase ensuite", async () => {
    const D2 = { id: "schicht:2-3", name: "Nord", tag: MI }, l = [], w = (n, id) => ({ wege: [{ kennung: id, namen: [n], folgen: [], rest: 0, schichten: [id] }] }); ersatzWissenSetzen("", null); ersatzWissenSetzen("person", { [D.id]: w("Ada Alt", "a"), [D2.id]: w("Bea Blau", "b") });
    const E = empfangNeu({ wer: () => EL, darf: () => true, erinnert: async () => ({}), wissen: async () => false, machbar: async () => null, tun: async () => { ersatzWissenSetzen("person", { [D.id]: { wege: [], grund: "Hier fehlt niemand mehr." } }); return { ok: false, getan: [], nicht: [[D.id, "x"]], text: "Inzwischen …", neu: true }; } }), ruf = (d) => E({ kanal: "josan-planspiel", v: 1, ursache: "person", ...d }, (m) => l.push(m));
    await ruf({ art: "loesung-lesen", nr: 1, dinge: [D, D2] }); l.length = 0; await ruf({ art: "loesung-tun", nr: 2, loesung: "person-beste-loesung", dinge: [D] });
    expect(l.map((m) => m.art)).toEqual(["loesung-knoepfe", "loesung-stand"]); expect(l[0].nr).toBe("2"); expect(l[0].zeilen[D.id].some((k) => k.id === "person-beste-loesung")).toBe(false); expect(l[0].zeilen[D2.id][0].kurz).toBe("Bea einsetzen"); expect(l[0].knoepfe[0].knopf).toBe("Bea Blau einsetzen");
  });
});
