// MA-3 (25.12.2026) — Rappels in klaren Worten : nur der Mitarbeiter, nur die Anzeige ; Art, Ziel und id bleiben.
import { it, expect } from "vitest"; import { klareGlocken, klareGlocke } from "../../modules/notifications/klareWorte1225.js";
import { schichtZuweisungNotif } from "../../modules/notifications/ereignisse.js"; import { AU_MAHN_STUFEN } from "../../modules/abwesenheit/logic.js";
const MA = { art: "ma" }, BUERO = { art: "dispo", drole: "gf" };
it("die drei Stufen zum Krankenschein sagen, was zu tun ist, und nennen das Fachwort", () => { for (const s of AU_MAHN_STUFEN) { const n = klareGlocke({ id: "a", typ: "au_fehlt", ...s }); expect(n.titel).toMatch(/^Dein Krankenschein \(AU\) fehlt/u); expect(n.text).toMatch(/Foto vom Krankenschein/u); } });
it("Art, Ziel und id bleiben ; ein Titel, den niemand kennt, bleibt Wort für Wort", () => {
  const alt = schichtZuweisungNotif("m1", "Musterstadt", { weekTag: "x", block: 0, tag: 1 }), n = klareGlocken([alt], MA)[0]; expect(n.titel).toBe("Neue Schicht für dich"); expect(n.text).toBe("Musterstadt. Schau sie dir an und sag Ja oder Nein."); expect([n.typ, n.ziel, n.id]).toEqual([alt.typ, alt.ziel, alt.id]);
  const fremd = { id: "x", titel: "Etwas Neues", text: "Ein Satz." }; expect(klareGlocke(fremd)).toBe(fremd);
});
it("eine geänderte Schicht in Stücken bleibt ganz : Ort und Uhrzeit stehen noch da", () => { const n = klareGlocke({ id: "g", titel: "Schicht geändert — neu bestätigen", textTeile: [{ v: "Musterstadt" }, { v: "—" }, { t: "Beginn" }, { v: ": 07:00 ·" }, { t: "bitte diesen Tag erneut bestätigen." }] }); expect(n.textTeile.map((p) => p.t || p.v).join(" ")).toBe("Musterstadt — Beginn : 07:00 · Bitte sag für diesen Tag noch einmal Ja oder Nein."); });
it("das Büro liest seine Worte wie bisher", () => { const l = [{ id: "1", titel: "Material-Rückgabe fällig", text: "x" }]; expect(klareGlocken(l, BUERO)).toBe(l); expect(klareGlocken(l, null)).toBe(l); });
