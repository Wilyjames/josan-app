// C2-UEBUNG O5 (24.12.2026) : l'app comptait 10, la ville 7, et la ville disait « noch nicht geantwortet » d'une personne qui a refusé.
import { describe, it, expect } from "vitest";
import { personUrteil } from "../modules/planspiel1215/lesen/innen/modell1222/domaenen/_w1.js";
import { zusagenOffen } from "../modules/planspielFassung/direkt/faelle/regeln.js";
import { faelleWelt, faelleLauf } from "../modules/planspielFassung/direkt/__tests__/_faelleWelt.js";

const K = { q: {}, g: { von: "2026-12-21" }, bestaetigungen: true, durchfuehrung: true, darf: () => false };
const s = (n, vorbei) => ({ id: `schicht:2026-12-21:0-${n}`, datum: `2026-12-2${1 + n}`, montag: "2026-12-21", bi: 0, baustelle: "Musterheim", je: 7.5, vorbei, ln: {}, personen: [] });
const p = (bestaetigt) => ({ bestaetigt, abwesend: false });
const urteil = (...e) => personUrteil(K, { maId: "m", name: "Alba Test", anzeige: "Alba Test", einsaetze: e });

describe("O5 : qui n'a pas encore répondu, et combien de Zusagen", () => {
  it("seules les Schichten à venir attendent une réponse", () => {
    const u = urteil([s(0, true), p("offen")], [s(1, true), p("offen")], [s(3, false), p("offen")], [s(4, false), p("geaendert")]);
    expect(u.grund).toBe("Bestätigt: 0 von 4."); expect(u.antwortFehlt).toEqual(["schicht:2026-12-21:0-3", "schicht:2026-12-21:0-4"]);
  });
  it("refuser est une réponse ; réponses pas lues : rien n'est affirmé", () => {
    expect(urteil([s(1, true), p("abgelehnt")], [s(4, false), p("bestaetigt")]).antwortFehlt).toEqual([]);
    expect(personUrteil({ ...K, bestaetigungen: null }, { maId: "m", name: "A", anzeige: "A", einsaetze: [[s(3, false), p(null)]] })).not.toHaveProperty("antwortFehlt");
    const o = (id, antwortFehlt) => ({ id, stufe: "bestaetigung", zustand: "offen", ...(antwortFehlt ? { antwortFehlt } : {}) });
    expect(zusagenOffen([o("a", []), o("b", ["x"]), o("c")]).map((x) => x.id)).toEqual(["b", "c"]);
  });
  it("une Schicht refusée et déjà passée ne laisse rien d'ouvert ; à venir, elle bloque (JUMEAU-2, 25.12.)", () => {
    expect(urteil([s(1, true), p("abgelehnt")], [s(4, false), p("bestaetigt")]).zustand).toBe("ok");
    expect(urteil([s(1, true), p("abgelehnt")], [s(4, false), p("offen")]).zustand).toBe("offen");
    expect(urteil([s(1, true), p("bestaetigt")], [s(4, false), p("abgelehnt")]).zustand).toBe("blockiert");
  });
  it("le cas dit les Zusagen et les Schichten", async () => {
    const w = faelleWelt("2026-12-22"), leute = w.werte.BAU.mitarbeiter.m.objekte, otto = leute.find((x) => x.name === "Otto Offen"), sid = otto.links[0];
    otto.antwortFehlt = [sid]; leute.push({ ...otto, id: "mitarbeiter:p2", name: "Ida Offen", stunden: 5 });
    const h = w.werte.BAU["profil/einsatzleiter"].m.objekte.find((x) => x.id.endsWith("2-4")); h.punkte = [{ titel: "Zusage fehlt" }];
    const f = (await faelleLauf(w)).FAELLE_A.find((x) => x.sorteId === "zusage");
    expect(f.titel).toBe("1 Schicht ohne Zusage"); expect(f.was).toBe("2 Personen haben auf den Wochenplan noch nicht geantwortet: 2 Zusagen fehlen in 1 Schicht. Am meisten offen: 1 Schicht einer Person.");
  });
});
