// R3.3 · Koordinator-Entscheid c.
//  ① « RE setzen ✓ » schrieb direkt in den Plan — ohne Recht `ln` (auch der
//    Teamleiter) und ohne Monatssperre.
//  ② Die LN-Glocken (Postfach, Rücklauf) gingen an die feste Code-Liste
//    DISPO_ALLOW statt an die Halter von `ansicht.ln` aus role_permissions.
import { it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { profileMitAnsicht } from "../../../lib/roles.js";
import { setRechteZeilen } from "../../../lib/rechteSpeicher.js";
import { lmvQuelle } from "./_ln-struktur-a.js";   // M9 (03.12) LN-STRUKTUR A : le source de l'écran = la vue + ses deux cartes (EintragKarte, BoxKarte), mêmes motifs

afterEach(() => setRechteZeilen(null));

it("② die Glocken folgen der Live-Matrix : neu freigegeben bekommt sie, entzogen nicht mehr", () => {
  const vorher = profileMitAnsicht("ln");
  expect(vorher).toContain("lnb");
  expect(vorher).not.toContain("fuhrpark");
  // Die Matrix gibt « ln » nur noch Administrator und Fuhrpark (mit ln.select).
  setRechteZeilen([
    { rolle: "administrator", permission: "ansicht.ln" }, { rolle: "fuhrpark", permission: "ansicht.ln" },
    { rolle: "administrator", permission: "ln.select" }, { rolle: "fuhrpark", permission: "ln.select" },
  ]);
  const jetzt = profileMitAnsicht("ln");
  expect(jetzt).toContain("fuhrpark");
  expect(jetzt).not.toContain("lnb");
});

it("① RE setzen : Knopf nur mit Recht `ln`, die Geste prüft Recht und Monatssperre", () => {
  const view = lmvQuelle();
  expect(view).toMatch(/const darfLnSchreiben = darfSchreiben\("ln", drole \|\| null,/);
  expect(view).toMatch(/\{e\.needsRe && darfLnSchreiben &&/);
  expect(view).toMatch(/mgmt\.reSetzen\(e, true, drole \|\| null,/);
  const hook = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
  const f = hook.slice(hook.indexOf("const reSetzen = async"), hook.indexOf("const sakraAnschreiben"));
  expect(f).toMatch(/if \(!darfSchreiben\("ln", rolle, schreibRechte\)\)/);
  expect(f).toMatch(/await lnMonatVerriegeltFuer\(/);
  expect(f.indexOf("lnMonatVerriegeltFuer(")).toBeLessThan(f.indexOf('setHaken(e, "re", on)'));
});
