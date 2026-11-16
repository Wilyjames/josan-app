// ============================================================
//  REV-COMPONENTS 14 (11.11.2026) — revue de mod-components 9 (dateiAnsicht.js).
//  mod 9 fait gagner le DERNIER geste : une lecture dépassée ne pose plus son
//  fichier, et n'éteint plus « laedt » (finally gardé par le numéro de geste).
//  Mais `schliessen` avance aussi le numéro : fermer PENDANT une lecture
//  laissait « laedt » sur l'id pour toujours — la ligne du fichier tournait
//  « wird geladen » sans fin. Fermer éteint maintenant aussi le chargement.
// ============================================================
import { it, expect, vi } from "vitest";
import { hakenLauf } from "../mod-components-1111/hakenLauf.js";

const lauf = { jetzt: hakenLauf() };
vi.mock("react", async (orig) => {
  const R = await orig();
  const durch = (n) => (...a) => lauf.jetzt.haken[n](...a);
  return { ...R, useState: durch("useState"), useRef: durch("useRef"), useCallback: durch("useCallback") };
});
let loslassen;
vi.mock("../../lib/files.js", () => ({ getFile: () => new Promise((r) => { loslassen = () => r({ data: "data:text/plain;base64,QQ==", name: "a.txt" }); }) }));

it("fermer pendant la lecture : plus de « wird geladen » éternel, et rien ne se rouvre", async () => {
  const { useDateiAnsicht } = await import("../../components/dateiAnsicht.js");
  const H = () => useDateiAnsicht({});
  let h = lauf.jetzt.rendern(H);
  const p = h.oeffnen("f1", "Plan.pdf");
  h = lauf.jetzt.rendern(H);
  expect(h.laedt).toBe("f1");
  h.schliessen();
  loslassen(); await p;
  h = lauf.jetzt.rendern(H);
  expect(h.laedt).toBe("");
  expect(h.datei).toBeNull();
});
