// P031-F5 — un compte sans profil lisait « 🔑 Master » dans « Mein Konto ». Attendu : « Kein Profil ».
import { describe, it, expect } from "vitest";
import { zeile, jsxAusfuehren } from "./_app.js";
import { DROLE_LABEL } from "../../lib/roles.js";

const z = zeile('<span className="role-chip rf-verwaltung-konto-rolle"');
const a = z.indexOf('<span className="role-chip rf-verwaltung-konto-rolle"');
const SPAN = z.slice(a, z.indexOf("</span>", a) + "</span>".length);
const chip = (drole) => jsxAusfuehren(SPAN, { tt: (x) => x, drole, DROLE_LABEL, DROLE_IC: {} })
  .then((el) => el.kinder.flat().join(""));

describe("LOT C · P031-F5 — la puce de rôle de « Mein Konto »", () => {
  it("sans profil : « Kein Profil », jamais « Master »", async () => {
    expect(await chip(undefined)).toBe("🔑 Kein Profil");
    expect(await chip("")).toBe("🔑 Kein Profil");
  });
  it("avec un profil : son nom (inchangé)", async () => {
    expect(await chip("master")).toBe("🔑 Administrator");
    expect(await chip("teamleiter")).toBe("🔑 Teamleiter");
  });
});
