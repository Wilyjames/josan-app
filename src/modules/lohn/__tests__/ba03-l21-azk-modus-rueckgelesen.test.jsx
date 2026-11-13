// M1.ba-03b · L21 (audit M2 docs/AUDIT-1111/lohn.md, BLOQUANTE ; volet écran AzkModusJeMa.jsx:25-27) —
// le serveur rend « ok » sur app:stammdaten et n'écrit rien (porteur serveur : chef-serveur-2). Avant : l'écran
// disait succès sans relire. Attendu : « gespeichert » seulement si la valeur relue est la valeur posée.
// Sans DOM : on appelle le composant (useState doublé) et on clique le bouton dans l'arbre rendu. DONNÉES INVENTÉES.
import { describe, it, expect, vi } from "vitest";
vi.mock("react", async (orig) => { const R = await orig(); return { ...R, useState: (v) => [v, () => {}] }; });
import AzkModusJeMa from "../components/AzkModusJeMa.jsx";
import { stammdatenRueckpruefen } from "../stammdatenRueckleser.js";

const sd = { mitarbeiter: [{ id: "ma-t1", name: "Testperson Eins", funktion: "150" }] };
const finde = (el, id) => { if (!el || typeof el !== "object") return null; if (Array.isArray(el)) { for (const x of el) { const r = finde(x, id); if (r) return r; } return null; }
  if (el.props && el.props["data-testid"] === id) return el; return finde(el.props && el.props.children, id); };
const klick = async (rueck) => {
  const toasts = [];
  const baum = AzkModusJeMa({ sd, setStammdaten: () => Promise.resolve(), toast: (t, art) => toasts.push([t, art]), rueck });
  const b = finde(baum, "lohn-azk-modus-ma-t1-auszahlen");
  expect(b, "bouton Auszahlen").toBeTruthy();
  const st = await b.props.onClick();
  return { st, toasts };
};

describe("L21 · AZK-Aufbau je MA : relu avant « gespeichert »", () => {
  it("serveur muet (rien écrit) : pas de succès, le dire en rouge", async () => {
    const { st, toasts } = await klick(async () => ({ ...sd }));
    expect(st).toBe("verloren");
    expect(toasts).toHaveLength(1);
    expect(toasts[0][1]).toBe("err");
    expect(toasts[0][0]).toContain("NICHT gespeichert");
  });
  it("valeur relue = valeur posée : succès", async () => {
    const { st, toasts } = await klick(async () => ({ ...sd, azkModus: { "ma-t1": "auszahlen" } }));
    expect(st).toBe("ok");
    expect(toasts[0][1]).toBeUndefined();
    expect(toasts[0][0]).toContain("Auszahlen im Folgemonat");
  });
  it("relecture tombée : « nicht prüfbar », jamais un succès affirmé", async () => {
    expect(await stammdatenRueckpruefen(Promise.resolve(), () => true, { lesen: async () => null })).toBe("unpruefbar");
    expect(await stammdatenRueckpruefen(Promise.reject(new Error("x")), () => true, { lesen: async () => ({}) })).toBe("verloren");
  });
});
