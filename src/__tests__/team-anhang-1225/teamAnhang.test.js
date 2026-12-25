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
