// 24.12 — ordre du Chef : « un seul Ja suffit dans Josan ». La phrase part au Planungsassistent AVEC le Ja déjà donné ; le plan rend ce que le geste est devenu.
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
import { satzAblegen, satzAbholen, satzAbholenMitJa, planErgebnisMelden, planErgebnisAbwarten } from "../../lib/planung/satzPost.js";
import { mitBueroTueren, BUERO_TUER } from "../../modules/assistent/handelnBuero.js"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

beforeEach(() => { satzAbholen(); schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); }); afterAll(() => schalterLeserSetzen(null));

describe("la boîte aux lettres porte le Ja", () => {
  it("sans marque : comme hier", () => { satzAblegen("Kopiere die Woche"); expect(satzAbholenMitJa()).toEqual({ text: "Kopiere die Woche", ja: false }); expect(satzAbholenMitJa()).toEqual({ text: "", ja: false }); });
  it("avec la marque, une seule fois", () => { satzAblegen("Kopiere die Woche", { ja: true }); expect(satzAbholenMitJa()).toEqual({ text: "Kopiere die Woche", ja: true }); expect(satzAbholenMitJa().ja).toBe(false); });
  it("une phrase sans marque efface la marque d'avant", () => { satzAblegen("A", { ja: true }); satzAblegen("B"); expect(satzAbholenMitJa()).toEqual({ text: "B", ja: false }); });
  it("l'ancien retrait rend la phrase seule et vide la marque", () => { satzAblegen("A", { ja: true }); expect(satzAbholen()).toBe("A"); satzAblegen("B"); expect(satzAbholenMitJa().ja).toBe(false); });
  it("le retour du plan arrive à qui attend ; sans retour : null", async () => {
    const p = planErgebnisAbwarten(1000); planErgebnisMelden({ getan: true, text: "ok" }); expect(await p).toEqual({ getan: true, text: "ok" });
    vi.useFakeTimers(); const q = planErgebnisAbwarten(500); vi.advanceTimersByTime(600); expect(await q).toBeNull(); vi.useRealTimers();
  });
});

const kurz = () => new Promise((r) => setTimeout(r, 30));
describe("la porte PLAN de Josan", () => {
  const tuer = (gehZu = () => true) => mitBueroTueren({ gehZu, planWarten: 400 })[BUERO_TUER.PLAN];
  it("geste + retour « getan » : exécuté, avec ce que le plan a dit", async () => {
    const p = tuer()({ satz: "Kopiere die Woche", ja: true }); await kurz(); expect(satzAbholenMitJa()).toEqual({ text: "Kopiere die Woche", ja: true });
    planErgebnisMelden({ getan: true, text: "Die Woche ist auf die nächste kopiert." }); expect(await p).toEqual({ ok: true, dort: true, hinweis: "Die Woche ist auf die nächste kopiert." });
  });
  it("le plan dit qu'il manque quelque chose : pas exécuté, avec la raison", async () => {
    const p = tuer()({ satz: "Plane Hanau", ja: true }); await kurz(); planErgebnisMelden({ offen: true, text: "Es fehlt noch: die Uhrzeit (von … bis …)." });
    const r = await p; expect(r.ok).toBe(false); expect(JSON.stringify(r)).toContain("Es fehlt noch");
  });
  it("le plan ne dit rien (panneau fermé) : ouvert, comme hier", async () => { expect(await tuer()({ satz: "Kopiere die Woche", ja: true })).toEqual({ ok: true }); });
  it("une question : pas de marque, pas d'attente", async () => { expect(await tuer()({ satz: "Wie weit ist es von A nach B?" })).toEqual({ ok: true }); expect(satzAbholenMitJa().ja).toBe(false); });
  it("la porte fermée : refus", async () => { expect((await tuer(() => false)({ satz: "Kopiere die Woche", ja: true })).ok).toBe(false); });
});
