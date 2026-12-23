// Z5 · 23.12.2026 — LE MOT DE PASSE NE RESTE PAS DERRIÈRE LA PORTE.
// Mesuré dans l'app montée : AuthGate reste en vie pendant la session, son champ aussi. Après 25 minutes sans geste (ou « Abmelden »), la porte
// revenait avec l'adresse ET le mot de passe : un appui sur « Anmelden » rouvrait la session, par n'importe qui. Une connexion réussie vide le champ ;
// une connexion refusée le garde, pour corriger une faute de frappe.
import fs from "node:fs";
import { expect, it } from "vitest";

const Q = fs.readFileSync("src/AuthGate.jsx", "utf8");
const zeile = Q.split("\n").find((z) => z.trimStart().startsWith("if (anmeldeFehler) setErr("));
const spiel = (anmeldeFehler) => {
  const s = { pw: "erfunden", err: "" };
  new Function("anmeldeFehler", "setErr", "setPw", "anmeldeFehlerText", zeile)(anmeldeFehler, (e) => { s.err = e; }, (p) => { s.pw = p; }, (e) => e.message);
  return s;
};
it("connexion réussie : le champ est vidé", () => { expect(spiel(null)).toEqual({ pw: "", err: "" }); });
it("connexion refusée : le message est dit, le champ reste", () => { expect(spiel({ message: "nein" })).toEqual({ pw: "erfunden", err: "nein" }); });
it("la ligne jouée est celle qui suit l'appel d'Auth, une seule fois", () => {
  expect(Q.split("if (anmeldeFehler) setErr(")).toHaveLength(2);
  expect(Q.indexOf("signInWithPassword({ email: email.trim(), password: pw })")).toBeLessThan(Q.indexOf(zeile));
});
