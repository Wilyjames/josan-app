// OF-3 (M12) — les modèles embarqués dans la fonction de bord sont ceux de supabase/email-templates, octet pour octet.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { EINLADUNG_HTML, PASSWORT_HTML } from "../../../supabase/functions/_shared/einladungVorlagen.gen.js";

const lies = (n) => fs.readFileSync(path.join(process.cwd(), "supabase/email-templates", n), "utf8");
describe("einladungVorlagen.gen.js = supabase/email-templates", () => {
  it("invite.html et reset-password.html identiques (relancer scripts/of3/einladung-vorlagen-gen.mjs sinon)", () => {
    expect(EINLADUNG_HTML).toBe(lies("invite.html"));
    expect(PASSWORT_HTML).toBe(lies("reset-password.html"));
  });
});
