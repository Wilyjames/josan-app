// HOTFIX 18.12.2026 — « le lien est toujours abgelaufen » : le scanner de la
// messagerie usait le jeton. Lien vers l'app (token_hash), échange au clic.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { einladungsLink, EINLADUNG_TOKENHASH_SCHALTER } from "../../../supabase/functions/_shared/einladungMs.js";
import { ankunftLesen } from "../../lib/ankunft.js";

describe("hotfix Einladung 18.12 — token_hash", () => {
  it("clé AN : le lien mène à l'app avec token_hash et type", () => {
    expect(EINLADUNG_TOKENHASH_SCHALTER).toBe("auth:einladung_tokenhash_1218");
    expect(einladungsLink({ tokenLink: true, actionLink: "A", hashedToken: "h1", redirectTo: "https://josan-cockpit.de", typ: "invite" }))
      .toBe("https://josan-cockpit.de/?token_hash=h1&type=invite");
    expect(einladungsLink({ tokenLink: true, actionLink: "A", hashedToken: "h2", redirectTo: "https://josan-cockpit.de/", typ: "recovery" }))
      .toBe("https://josan-cockpit.de/?token_hash=h2&type=recovery");
  });
  it("AUS, sans jeton ou sans retour : le lien d'hier, mot pour mot", () => {
    expect(einladungsLink({ tokenLink: false, actionLink: "A", hashedToken: "h", redirectTo: "https://x.de", typ: "invite" })).toBe("A");
    expect(einladungsLink({ tokenLink: true, actionLink: "A", hashedToken: "", redirectTo: "https://x.de", typ: "invite" })).toBe("A");
    expect(einladungsLink({ tokenLink: true, actionLink: "A", hashedToken: "h", redirectTo: undefined, typ: "invite" })).toBe("A");
    expect(einladungsLink({ tokenLink: true, actionLink: "A", hashedToken: "h", redirectTo: "javascript:alert(1)", typ: "invite" })).toBe("A");
  });
  it("l'app lit l'arrivée et le jeton dans la query, rien sans type", () => {
    expect(ankunftLesen("", "?token_hash=abc&type=invite")).toEqual({ art: "invite", fehler: null, th: "abc" });
    expect(ankunftLesen("", "?token_hash=abc&type=recovery").art).toBe("recovery");
    expect(ankunftLesen("", "?token_hash=abc")).toEqual({ art: null, fehler: null });
    expect(ankunftLesen("#type=invite&access_token=x", "")).toEqual({ art: "invite", fehler: null });
  });
  it("AuthGate : le jeton n'est échangé qu'au clic « Passwort speichern », l'écran s'ouvre sans session", () => {
    const s = readFileSync(new URL("../../AuthGate.jsx", import.meta.url), "utf8");
    expect(s).toMatch(/const th = !session && ankunftTokenHash\(\); if \(th\) \{ const v = await supabase\.auth\.verifyOtp\(/);
    expect(s).toMatch(/if \(recovery && \(session \|\| ankunftTokenHash\(\)\)\) return \(/);
    expect(s.match(/verifyOtp/g).length).toBe(1);
  });
});
