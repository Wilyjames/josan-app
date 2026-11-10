// ============================================================
//  REV-COMPONENTS 15 (11.11.2026) — revue de mod-components 10 (ZahlFeld).
//  Défaut voisin, d'avant l'audit : une frappe hors bornes (« 1000 » pour
//  max 500, KraftstoffEinstellungen) annonce `onGueltig(false)` ; au blur le
//  champ RENDRAIT la valeur enregistrée (« 20 ») — mais l'écran restait sur
//  « ungültig » : « Speichern » grisé sous une valeur juste, sans issue sinon
//  retaper. Au blur qui défait la frappe, le champ annonce de nouveau `true`.
// ============================================================
import { it, expect, vi } from "vitest";
import { hakenLauf, finde } from "../mod-components-1111/hakenLauf.js";

const lauf = { jetzt: hakenLauf() };
vi.mock("react", async (orig) => {
  const R = await orig();
  const durch = (n) => (...a) => lauf.jetzt.haken[n](...a);
  return { ...R, useState: durch("useState"), useRef: durch("useRef"), useEffect: durch("useEffect") };
});

it("hors bornes puis blur : la valeur enregistrée revient, et elle est annoncée valable", async () => {
  const { default: ZahlFeld } = await import("../../components/ZahlFeld.jsx");
  const gueltig = [];
  const props = { value: "20", min: "1", max: "500", nachkomma: 1, onGueltig: (g) => gueltig.push(g), onChange: () => {} };
  let baum = lauf.jetzt.rendern(ZahlFeld, props);
  const feld = () => finde(baum, (e) => e.type === "input");
  feld().props.onFocus({ target: { value: "20" } });
  baum = lauf.jetzt.rendern(ZahlFeld, props);
  feld().props.onChange({ target: { value: "1000" } });
  baum = lauf.jetzt.rendern(ZahlFeld, props);
  expect(gueltig.at(-1)).toBe(false);
  feld().props.onBlur({ target: { value: "1000" } });
  baum = lauf.jetzt.rendern(ZahlFeld, props);
  expect(feld().props.value).toBe("20");
  expect(gueltig.at(-1), "« Speichern » n'est plus grisé sous une valeur juste").toBe(true);
});
