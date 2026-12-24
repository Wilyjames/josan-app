//  ma:start_ohne_akte_1224 — sans fiche dès la connexion : quoi faire, et le mot de passe. Monde inventé, aucun réseau.
//  Même doublure que profil-ohne-akte-1223.test.jsx (pas de jsdom ici) : crochets minimaux, l'arbre rendu est parcouru.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";

const H = vi.hoisted(() => ({ vals: [], i: 0 }));
vi.mock("react", async (orig) => ({ ...(await orig()),
  useState: (v) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = v; return [H.vals[k], (x) => { H.vals[k] = x; }]; },
  useRef: (v) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = { current: v }; return H.vals[k]; },
}));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { updateUser: vi.fn() } } }));
const { default: StartOhneAkte } = await import("../StartOhneAkte.jsx");

let props = null;
const baum = () => { H.i = 0; return StartOhneAkte(props); };
const alle = (n, aus = []) => { if (Array.isArray(n)) n.forEach((x) => alle(x, aus)); else if (n && typeof n === "object") { aus.push(n); alle(n.props && n.props.children, aus); } else if (typeof n === "string") aus.push(n); return aus; };
const zeigen = (p) => { H.vals = []; props = p; };
const felder = () => alle(baum()).filter((x) => x.type === "input" && x.props.type === "password");
const tippen = (i, value) => felder()[i].props.onChange({ target: { value } });
const senden = async () => { baum().props.onSubmit({ preventDefault() {} }); await new Promise((r) => setTimeout(r, 0)); };
const meldung = () => alle(alle(baum()).find((x) => x.props && x.props.role === "status")).filter((x) => typeof x === "string").join("");

describe("der Schirm", () => {
  it("zu kurz oder ungleich : gesagt im Schirm, nichts geht hinaus", async () => {
    const aendern = vi.fn(); zeigen({ aendern });
    tippen(0, "neunstell"); tippen(1, "neunstell"); await senden(); expect(meldung()).toBe("Passwort: mindestens 10 Zeichen");
    tippen(0, "zehnstellig"); await senden(); expect(meldung()).toBe("Passwörter stimmen nicht überein");
    expect(aendern).not.toHaveBeenCalled();
  });
  it("richtig : ein Aufruf, auch bei doppeltem Klick ; Felder leer, Erfolg gesagt", async () => {
    let fertig; const aendern = vi.fn(() => new Promise((r) => { fertig = r; })); zeigen({ aendern });
    tippen(0, "zehnstellig"); tippen(1, "zehnstellig"); await senden(); await senden();
    expect(aendern.mock.calls).toEqual([["zehnstellig"]]);
    fertig({ error: null }); await new Promise((r) => setTimeout(r, 0));
    expect(meldung()).toBe("Passwort geändert"); expect(felder().map((f) => f.props.value)).toEqual(["", ""]);
  });
  it("der Server lehnt ab : auf Deutsch, die Eingabe bleibt", async () => {
    zeigen({ aendern: async () => ({ error: { code: "same_password" } }) });
    tippen(0, "zehnstellig"); tippen(1, "zehnstellig"); await senden();
    expect(meldung()).toContain("vom bisherigen unterscheiden"); expect(felder().map((f) => f.props.value)).toEqual(["zehnstellig", "zehnstellig"]);
  });
});

describe("App.jsx : der Ort", () => {
  const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
  const i = app.indexOf("const maOhneAkte="), block = app.slice(i, app.indexOf("// Auto-connexion en cours", i));
  it("nur Mitarbeiter, nie in der Demo, nur mit dem Schalter ; ein Lesefehler behält Vorrang", () => {
    expect(block).toContain('const maStartHilfe=maOhneAkte&&account.role==="mitarbeiter"&&!demoOn&&authSchalterAn("ma:start_ohne_akte_1224");');
    expect(block.match(/maLeseFehler\?[\s\S]*?:maStartHilfe\?/g)).toHaveLength(2);
  });
  it("der Satz steht in App.jsx, nicht im nachgeladenen Stück ; der alte Text bleibt für AUS", () => {
    for (const t of ["Deine Akte fehlt noch.", "Bitte melde dich im Büro.", "Kein Mitarbeiter-Datensatz", "Dieses Konto ist mit keinem Mitarbeiter verknüpft. Bitte wende dich an die Disposition."]) expect(block).toContain(`tt("${t}")`);
  });
});
