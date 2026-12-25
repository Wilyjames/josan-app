import { describe, it, expect } from "vitest";
import { anhangDatei, anhangFehlerText, ohneDateiname, ortVon, textFuerDatei } from "../../modules/chat/teamAnhang1225.js";
describe("photo dans un groupe : ce qui part au serveur", () => {
  it("le type est celui des octets, le nom suit", () => {
    expect(anhangDatei({ name: "IMG_1.png", type: "image/png", data: "data:image/jpeg;base64,/9j/AA==" })).toEqual({ name: "IMG_1.jpg", mime: "image/jpeg", daten: "/9j/AA==" });
    expect(anhangDatei({ name: "Plan.pdf", data: "data:application/octet-stream;base64,JVBERg==" }).mime).toBe("application/pdf");
    expect(anhangDatei({ name: "a/b\\c.pdf", data: "data:application/pdf;base64,JVBERg==" }).name).toBe("a b c.pdf");
  });
  it("un type que le serveur refuse se dit avant l'envoi", () => {
    let e; try { anhangDatei({ name: "x.zip", data: "data:application/zip;base64,UEs=" }); } catch (x) { e = x; }
    expect(anhangFehlerText(e)).toMatch(/Dateityp/);
  });
  it("nom non répété, porte du fil", () => {
    expect(ohneDateiname("a.jpg", { name: "a.jpg" })).toBe(""); expect(ohneDateiname("Hallo", { name: "a.jpg" })).toBe("Hallo");
    expect(ohneDateiname(textFuerDatei({ type: "image/png", name: "1.png" }), { name: "1.jpg" })).toBe(""); expect(textFuerDatei({ type: "application/pdf", name: "Plan.pdf" })).toBe("Plan.pdf");
    expect([ortVon({ team: true }), ortVon({ alle: true }), ortVon({ gruppe: "u" }), ortVon()]).toEqual(["dispo", "alle", "gruppe:u", ""]);
  });
});
describe("Z3 25.12. : das Gespräch mit einem Mitarbeiter und der Sakra-Kanal", () => {
  it("die Nachricht trägt nur den Verweis ; ohne Datei bleibt sie Zeichen für Zeichen wie vorher", async () => {
    const { maNachricht } = await import("../../modules/dispoteam/komm/maFaeden.js"), jetzt = new Date("2026-12-25T18:00:00Z"), x = { ma: { id: "p1", name: "Enno" }, text: "Hallo", topic: "allgemein", von: "Büro", id: "m1", jetzt };
    const anhang = { id: "aaaaaaaa-0000-4000-8000-000000000001", name: "a.jpg", mime: "image/jpeg", groesse: 3 };
    expect(maNachricht({ ...x, anhang }).anhang).toBe(anhang); expect("anhang" in maNachricht(x)).toBe(false);
  });
  it("nur ein ganzer Verweis zählt ; der Kanal zeigt seine Dateien, die alten Verweise des LN bleiben draußen", async () => {
    const { fadenAnhangVon, fadenOrt } = await import("../../modules/chat/teamAnhang1225.js"), { maSakraAnsicht } = await import("../../modules/maTeamB2/maSakraAnsicht.js");
    const a = { id: "aaaaaaaa-0000-4000-8000-000000000001", name: "a.jpg", mime: "image/jpeg" };
    expect([null, undefined, "x", {}, { ...a, id: "kurz" }, { ...a, name: "" }, { fileId: "f1", fname: "alt.pdf" }].map(fadenAnhangVon)).toEqual(Array(7).fill(null)); expect(fadenOrt("p1")).toBe("ma:p1");
    const n = maSakraAnsicht({ messages: [{ id: "k1", text: "Plan", vonName: "LN", ts: "2026-12-25T10:00:00Z", dateien: [a, { fileId: "f1", fname: "alt.pdf" }] }, { id: "k2", text: "ohne", vonName: "LN", ts: "2026-12-25T10:01:00Z" }] }, { michId: "p1", michName: "Enno" }).nachrichten;
    expect(n.map((m) => m.anhaenge)).toEqual([[a], []]);
  });
});
