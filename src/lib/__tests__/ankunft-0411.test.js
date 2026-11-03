import { describe, it, expect } from "vitest";
import { ankunftLesen } from "../ankunft.js";

describe("04.11 · l'arrivée par un lien d'e-mail", () => {
  it("reconnaît le lien de réinitialisation et l'invitation", () => {
    expect(ankunftLesen("#access_token=x&refresh_token=y&type=recovery", "")).toEqual({ art: "recovery", fehler: null });
    expect(ankunftLesen("#access_token=x&type=invite", "")).toEqual({ art: "invite", fehler: null });
    expect(ankunftLesen("", "?type=recovery&code=abc")).toEqual({ art: "recovery", fehler: null });
  });
  it("reconnaît le lien déjà consommé (scanner de messagerie, second clic)", () => {
    expect(ankunftLesen("#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid", ""))
      .toEqual({ art: null, fehler: "otp_expired" });
  });
  it("une arrivée ordinaire ne porte rien", () => {
    expect(ankunftLesen("", "")).toEqual({ art: null, fehler: null });
    expect(ankunftLesen("#plan", "?dev=dispo")).toEqual({ art: null, fehler: null });
  });
});
