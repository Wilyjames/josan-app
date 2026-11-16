// ============================================================
//  MOD-COMPONENTS 3 (11.11.2026) — EIN GELEERTES FORMULAR LEERT AUCH DAS DATUM.
//  Der Fehler (DatumFeld, ZeitFeld, MonatFeld) : `value` null/undefined hieß
//  « nicht kontrolliert » — auch wenn das Feld eben noch einen Wert TRUG.
//  Viele Wirte reichen den rohen Wert (`value={form.austritt}`) : nach dem
//  Speichern (`setForm({})`) oder beim Wechsel auf einen Datensatz OHNE dieses
//  Datum blieb das alte Datum im Feld und im Calque stehen — angezeigt, aber
//  nicht im Formular : « 31.12.2026 » auf dem Schirm, nichts gespeichert.
//  Jetzt : wer einmal kontrolliert war, bleibt es ; null/undefined = leer.
//  Ein nie kontrolliertes Feld (`defaultValue`) bleibt, wie es war.
// ============================================================
import { it, expect, vi, beforeEach } from "vitest";
import { hakenLauf, finde } from "./hakenLauf.js";

const lauf = { jetzt: null };
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (...a) => lauf.jetzt.haken.useState(...a) };
});
beforeEach(() => { lauf.jetzt = hakenLauf(); });

const input = (b) => finde(b, (e) => e.type === "input").props;
const calque = (b) => finde(b, (e) => e.type === "span" && /-anzeige$/.test(e.props.className || "")).props.children;
const huelle = (b) => finde(b, (e) => e.type === "span" && / ?(datum|zeit)-feld/.test(e.props.className || "")).props.className;

const FAELLE = [
  ["DatumFeld", "2026-12-31", "2027-01-15", "Datum wählen", /31\.12\.2026/],
  ["ZeitFeld", "06:30", "22:15", "Uhrzeit wählen", /06:30/],
  ["MonatFeld", "2026-12", "2027-01", "Monat wählen", /2026/],
];

for (const [name, wert, anderer, leerText, gefuellt] of FAELLE) {
  it(`${name} : value → undefined/null leert Feld und Calque`, async () => {
    const { default: Feld } = await import(`../../components/${name}.jsx`);
    const r = (p) => lauf.jetzt.rendern(Feld, { onChange: () => {}, ...p });
    let b = r({ value: wert });
    expect(input(b).value).toBe(wert);
    expect(String(calque(b))).toMatch(gefuellt);
    for (const leer of [undefined, null]) {
      b = r({ value: leer });
      expect(input(b).value, "das native Feld wird geleert, nicht losgelassen").toBe("");
      expect(calque(b)).toBe(leerText);
      expect(huelle(b)).toContain("leer");
    }
    b = r({ value: anderer });
    expect(input(b).value).toBe(anderer);
  });

  it(`${name} : erst leer, dann gewählt, dann vom Wirt geleert`, async () => {
    const { default: Feld } = await import(`../../components/${name}.jsx`);
    const r = (p) => lauf.jetzt.rendern(Feld, { onChange: () => {}, ...p });
    let b = r({ value: undefined });
    expect("value" in input(b), "nie kontrolliert : das Feld bleibt frei").toBe(false);
    input(b).onChange({ target: { value: wert } });     // die Person wählt …
    r({ value: wert });                                     // … der Wirt übernimmt
    b = r({ value: undefined });                          // … und leert nach dem Speichern
    expect(input(b).value).toBe("");
    expect(calque(b)).toBe(leerText);
  });

  it(`${name} : nicht kontrolliert (defaultValue) bleibt unverändert`, async () => {
    const { default: Feld } = await import(`../../components/${name}.jsx`);
    const r = (p) => lauf.jetzt.rendern(Feld, p);
    let b = r({ defaultValue: wert });
    expect("value" in input(b)).toBe(false);
    expect(input(b).defaultValue).toBe(wert);
    expect(String(calque(b))).toMatch(gefuellt);
    input(b).onChange({ target: { value: anderer } });
    b = r({ defaultValue: wert });
    expect("value" in input(b)).toBe(false);
    expect(String(calque(b))).not.toBe(leerText);
  });
}
