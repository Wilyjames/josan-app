// N4 (13.12) — DatumZeitFeld : onChange rend « JJJJ-MM-TTTHH:MM » quand les deux moitiés sont là, "" sinon,
// et la moitié manquante passe à l'état d'erreur. (moteur de hooks node : _haken.js)
import { describe, it, expect, vi } from "vitest";
import { hakenReact, haken } from "./_haken.js";
vi.mock("react", async (orig) => hakenReact(await orig()));
const { default: DZ } = await import("../../components/DatumZeitFeld.jsx");
const kinder = (el) => [].concat(el.props.children).filter(Boolean);

describe("DatumZeitFeld · valeur", () => {
  it("date seule → \"\" et l'heure en erreur ; puis l'heure → valeur complète", () => {
    const werte = []; let wert = "";
    const h = haken(() => DZ({ value: wert, onChange: (e) => { werte.push(e.target.value); wert = e.target.value; } }));
    let [d] = kinder(h.wert);
    d.props.onChange({ target: { value: "2026-11-12" } });
    expect(werte.at(-1)).toBe("");
    let [, z] = kinder(h.render());
    expect(z.props.fehler).toBe(true);
    z.props.onChange({ target: { value: "07:40" } });
    expect(werte.at(-1)).toBe("2026-11-12T07:40");
    [d, z] = kinder(h.render());
    expect(d.props.value).toBe("2026-11-12"); expect(z.props.value).toBe("07:40"); expect(z.props.fehler).toBe(false);
    wert = "";   // formulaire vidé par l'appelant → les deux champs repartent vides
    [d, z] = kinder(h.render());
    expect(d.props.value).toBe(""); expect(z.props.value).toBe("");
  });
});
