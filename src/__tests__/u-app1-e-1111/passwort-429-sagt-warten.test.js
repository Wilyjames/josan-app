// u-app1-e (11.11) — FAUTE de A.l-revue-b, routée par A.chef-lib : « Passwort ändern » (PasswordModal, App.jsx) a sa
// propre manière de dire un refus (le texte brut du serveur) au lieu de la table unique de src/lib/fehlerKlartext.js.
// Sur un 429, l'écran ne dit pas d'attendre. Attendu : la même phrase que partout ailleurs. Rouge sur la prod ce9a01c266.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
const i = APP.findIndex((l) => l.startsWith("function PasswordModal("));
const k = APP.findIndex((l, j) => j > i && l.includes("const save=async()=>{"));
const save = APP.slice(k, k + 5).join("\n");

async function speichern(error) {
  const errs = [];
  const fn = new Function("p1", "p2", "demo", "setErr", "setBusy", "supabase", "tt", "toast", "onClose", "fehlerKlartext",
    `${save.slice(0, save.lastIndexOf("};") + 2)}\nreturn save;`)("geheim123", "geheim123", false, (t) => errs.push(t), () => {},
    { auth: { updateUser: async () => ({ error }) } }, (s) => s, () => {}, () => {}, fehlerKlartext);
  await fn();
  return errs;
}
describe("u-app1-e · Passwort ändern dit le refus avec la table unique", () => {
  it("429 : « Zu viele Versuche — bitte einen Moment warten … »", async () => {
    const e = { status: 429, code: "over_request_rate_limit", message: "Request rate limit reached" };
    expect(await speichern(e)).toEqual([fehlerKlartext(e)]);
    expect((await speichern(e))[0]).toMatch(/warten/);
  });
  it("mot de passe faible et sans réseau : la phrase allemande, jamais le texte brut", async () => {
    for (const e of [{ code: "weak_password", message: "Password should be at least 6 characters." }, { message: "Failed to fetch" }]) {
      const r = await speichern(e);
      expect(r).toEqual([fehlerKlartext(e)]);
      expect(r[0]).not.toBe(e.message);
    }
  });
});
