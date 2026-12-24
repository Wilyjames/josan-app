// Z3, 24.12.2026 — l'Einsatzleitung demande au serveur si une personne a ses Nachweise. Tant qu'il n'a pas répondu, la porte dit « nein » : ce n'est pas un refus.
import { describe, it, expect } from "vitest";
import { handPlan, handAusfuehren } from "../index.js";
import { urteilGefragt } from "../form.js";
import { falscheWelt, AKTIONEN, ZELLE } from "./_falsch.js";

const OFFEN = { erlaubt: false, gruende: [{ code: "dokument", text: "Pflichtnachweis", pruef: "wird geprüft", nichtMoeglich: true }] };
const NEIN = { erlaubt: false, gruende: [{ code: "dokument", text: "Pflichtnachweis", fehlt: true }] };
const besetzen = { id: "a", art: "plan.besetzen", werte: { ...ZELLE, name: "Berta Muster", maId: "m2", statt: "Anton Beispiel" } };
/** `antwort` : ce que le serveur dira ; il ne le dit que si on le lui demande. */
const welt = (antwort) => { const x = falscheWelt(); let da = null; x.fenster.week.blocks = [{ titles: ["", "Halle", "", "", "", "", ""], pers: [] }]; x.fenster.darf = () => da || OFFEN; x.gefragt = 0; x.p.nachweise = async (f) => { x.gefragt += 1; f(); await null; if (antwort) da = antwort; return f(); }; return x; };
const ERSATZ = Object.values(AKTIONEN).find((a) => a.art === "plan.ersatz");

describe("Nachweise: erst die Antwort, dann das Urteil", () => {
  for (const [n, a] of [["Person einplanen", besetzen], ["Ersatz einsetzen", ERSATZ]]) {
    it(`${n} : la réponse arrive, la personne passe`, async () => {
      const x = welt({ erlaubt: true, gruende: [] }), plan = await handPlan([a], { porten: x.p }); expect(plan.schritte[0].stand).toBe("bereit");
      expect((await handAusfuehren(plan, { ja: true, porten: x.p })).stand).toBe("ganz"); expect(x.gefragt).toBe(1);
    });
    it(`${n} : la réponse est non, le refus reste un refus`, async () => {
      const s = (await handPlan([a], { porten: welt(NEIN).p })).schritte[0]; expect(s.stand).toBe("gesperrt"); expect(s.grund).toContain("darf für diese Schicht nicht eingeplant werden: Pflichtnachweis");
    });
    it(`${n} : pas de réponse, « nicht gelesen », rien ne part`, async () => {
      const x = welt(null), plan = await handPlan([a], { porten: x.p }), s = plan.schritte[0]; expect(s.stand).toBe("nicht_gelesen"); expect(s.grund).toContain("noch nicht geprüft"); expect(s.grund).not.toContain("darf für diese Schicht nicht");
      await handAusfuehren(plan, { ja: true, porten: x.p }); expect(x.namen()).toEqual([]);
      const zwei = await handPlan([a, { id: "s", art: "plan.senden", werte: { weekTag: "KW52" } }], { porten: x.p }); expect(zwei.schritte[1]).toMatchObject({ stand: "nicht_gelesen", grund: "Wartet auf den Schritt davor." }); expect(zwei.darfStarten).toBe(false);
    });
  }
  it("un serveur muet n'arrête pas la feuille", async () => { let n = 0; const r = await urteilGefragt({ nachweise: () => new Promise(() => {}) }, () => { n += 1; return { ok: false, offen: true }; }, 20); expect(r.offen).toBe(true); expect(n).toBe(2); });
});
