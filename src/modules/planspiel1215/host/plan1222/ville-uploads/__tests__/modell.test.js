// K4 1222 — planspiel:ville_uploads_1222 : le bâtiment des Belege. Données inventées.
import { describe, expect, it } from "vitest";
import { belegeModell, lageVon, wegStand, IN_FICHE } from "../modell.js";
import { haus, ortVon } from "../haeuser.js";
import { BELEG_WEGE } from "../../belege/wege.js";
import { vertragFehler } from "../../../../lesen/innen/modell1222/_vertrag.js";

const W = Object.fromEntries(BELEG_WEGE.map((w) => [w.id, w]));
const s = (id, x = {}) => ({ id, am: "2026-12-20", zugeordnet: true, geprueft: null, angenommen: null, ...x });
const bau = (wege, gelesen) => belegeModell({ wege: wege.map((i) => W[i]), gelesen, heute: "2026-12-22" });

describe("où se tient une pièce", () => {
  it("quatre états, jamais sautés ; refusé = porte fermée", () => {
    const ln = W["ln-mitarbeiter"], tank = W.tankbeleg;
    expect(lageVon(ln, s("1", { zugeordnet: false })).raum).toBe("eingang");
    expect(lageVon(ln, s("1"))).toMatchObject({ raum: "zuordnung", zustand: "offen", fehlt: "Prüfung" });
    expect(lageVon(ln, s("1", { angenommen: true }))).toMatchObject({ raum: "ablage", kurz: "Angenommen" });
    expect(lageVon(ln, s("1", { geprueft: false }))).toMatchObject({ raum: "pruefung", zustand: "blockiert" });
    expect(lageVon(tank, s("1", { geprueft: true }))).toMatchObject({ raum: "ablage", kurz: "Geprüft" });   // un Tankbeleg n'a pas d'« angenommen »
    expect(lageVon(ln, s("1", { zugeordnet: false, geprueft: true, angenommen: true })).raum).toBe("eingang");
    expect(lageVon(ln, s("1", { geprueft: undefined }))).toMatchObject({ zustand: "ohne" });
    expect(lageVon(W["bautagebuch-foto"], s("1")).grund).toContain("Niemand prüft");
  });
});
describe("le bâtiment", () => {
  it("contrat tenu, chaque pièce comptée une fois, paquet au-delà de deux", () => {
    const l = Array.from({ length: 30 }, (_, i) => s(`t${i}`));
    const m = bau(["tankbeleg", "ln-mitarbeiter", "notfall-tankung"], { tankbeleg: l, "ln-mitarbeiter": [s("a", { geprueft: false }), s("b", { am: "2026-12-22" })], "notfall-tankung": null });
    expect(vertragFehler(m)).toEqual([]);
    expect(m.objekte.reduce((a, o) => a + o.anzahl, 0)).toBe(32); expect(m.zahlen).toEqual({ gesamt: 32, wartet: 31, abgelehnt: 1, neu: 1 });
    expect(m.antwort).toBe("1 abgelehnt, 31 Belege warten"); expect(m.nichtGelesen).toEqual(["Notfall-Tankung (Beleg)"]);
    const p = m.objekte.find((o) => o.anzahl === 30); expect(p.inhalte.length).toBe(IN_FICHE + 1); expect(p.inhalte.at(-1).name).toBe("und 18 weitere");
    expect(p.weg.map((x) => x.zustand)).toEqual(["ja", "ja", "ja", "offen", "entfaellt"]);
    expect(m.objekte.find((o) => o.zustand === "blockiert").tuer).toBeTruthy();
  });
  it("pas lu ≠ 0 ≠ pas comptable", () => {
    expect(bau(["tankbeleg"], { tankbeleg: null }).antwort).toBe("Die Belege sind nicht gelesen");
    expect(bau(["tankbeleg"], { tankbeleg: [] }).antwort).toBe("Noch kein Beleg erfasst");
    expect(bau(["tankbeleg"], {}).antwort).toContain("nicht zählbar");
    expect([wegStand(W.tankbeleg, undefined), wegStand(W.tankbeleg, null), wegStand(W.tankbeleg, []), wegStand(W["betra-la"], undefined)]).toEqual(["in der App nicht zählbar", "nicht gelesen", "noch nichts erfasst", "Die Datei wird gelesen und nicht aufbewahrt"]);
  });
  it("les maisons : les 53 chemins sont chez la direction, un lieu sans dépôt n'en a pas", () => {
    expect(haus("alle").wege.length).toBe(BELEG_WEGE.length); expect(haus("signale")).toBeNull(); expect(haus("wochenplan")).toBeNull();
    expect(ortVon({ art: "innen", domaene: "profil", ziel: "lnb" })).toBe("berichte"); expect(ortVon({ art: "kein" })).toBeNull(); expect(ortVon(null)).toBeNull();
    const orte = new Set(BELEG_WEGE.filter((w) => w.bleibt).map((w) => w.domaene)); for (const o of orte) expect(haus(o), o).toBeTruthy();
  });
});
