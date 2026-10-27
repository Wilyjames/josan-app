// ============================================================
//  r33 · VERWALTUNG › Mein Konto › Team & Rollen — dieselbe E-Mail zweimal.
//
//  Gemessen im Browser (Demo-Welt, Administrator, 27.10.2026): „Einladen“ mit
//  einer schon eingeladenen Adresse legte eine ZWEITE Zeile an (zweimal
//  test.qm@… ⏳ Eingeladen). Der Server lehnt das ab (Auth « already
//  registered » → 409 `konto_besteht`, admin-accounts) — die Demo, an der die
//  Abnahme läuft, zeigte das Gegenteil und verbrauchte dabei ein Versand-Kontingent.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mailGleich } from "../einladung.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

function demoTor() {
  const von = APP.indexOf("let DEMO_KONTEN=null;");
  const bis = APP.indexOf("\n  return{ok:true};\n}", von) + "\n  return{ok:true};\n}".length;
  expect(von).toBeGreaterThan(0);
  const quelle = APP.slice(von, bis);
  let n = 0;
  // eslint-disable-next-line no-new-func
  return new Function("mailGleich", "uid", "slug", quelle + "\nreturn demoAdmin;")(mailGleich, () => "x" + (++n), (s) => s);
}

describe("die zweite Einladung an dieselbe Adresse", () => {
  it("wird wie vom Server abgelehnt (409 konto_besteht), es entsteht keine zweite Zeile", async () => {
    const demoAdmin = demoTor();
    const sd = { mitarbeiter: [] };
    await demoAdmin({ action: "invite", email: "test.qm@example.org", role: "disposition", drole: "qm" }, sd);
    const zweite = demoAdmin({ action: "invite", email: " Test.QM@example.org ", role: "disposition", drole: "qm" }, sd);
    await expect(zweite).rejects.toMatchObject({ status: 409, grund: "konto_besteht" });
    const { profiles } = await demoAdmin({ action: "list" }, sd);
    expect(profiles.filter((p) => mailGleich(p.email, "test.qm@example.org"))).toHaveLength(1);
  });

  it("eine neue Adresse geht weiter durch", async () => {
    const demoAdmin = demoTor();
    const sd = { mitarbeiter: [] };
    await demoAdmin({ action: "invite", email: "a@example.org", role: "disposition", drole: "qm" }, sd);
    await expect(demoAdmin({ action: "invite", email: "b@example.org", role: "disposition", drole: "lohn" }, sd)).resolves.toMatchObject({ ok: true });
  });
});
