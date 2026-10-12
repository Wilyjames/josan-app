// Tests des liens de contact partagés (P6, Wortlaut §16 : appels dans l'app).
import { describe, it, expect } from "vitest";
import { telHref, mailHref, waHref } from "../kontakt.js";

describe("telHref", () => {
  it("normalise en tel: (garde le + international)", () => {
    expect(telHref("0170 5551212")).toBe("tel:01705551212");
    expect(telHref("+49 170 111-22")).toBe("tel:+4917011122");
  });
  it("vide si pas de numéro", () => {
    expect(telHref("")).toBe("");
    expect(telHref(null)).toBe("");
  });
});

describe("mailHref", () => {
  it("préfixe mailto:", () => {
    expect(mailHref("fk@fwd.de")).toBe("mailto:fk@fwd.de");
  });
  it("vide si pas d'adresse", () => {
    expect(mailHref("")).toBe("");
  });
});

describe("waHref — WhatsApp", () => {
  // 12.10.2026 : le lien direct api.whatsapp.com/send (wa.me cassait les émoticônes)
  it("construit un lien WhatsApp vers le numéro E.164 sans +", () => {
    expect(waHref("+49 170 1234567")).toContain("https://api.whatsapp.com/send?phone=491701234567");
    expect(waHref("0170 1234567")).toContain("https://api.whatsapp.com/send?phone=491701234567");
  });
  it("encode le message", () => {
    expect(waHref("0170 1234567", "Hallo Welt")).toContain("text=Hallo%20Welt");
  });
  it("vide sans numéro (WhatsApp exige un destinataire ciblé)", () => {
    expect(waHref("")).toBe("");
    expect(waHref(null)).toBe("");
  });
});
