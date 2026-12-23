//  ma:profil_ohne_akte_1223 — un compte sans fiche apprend quoi faire et garde son mot de passe. Monde inventé, aucun réseau.
//  Même doublure que profil-maquette.test.jsx (pas de jsdom ici) : crochets minimaux, l'arbre rendu est parcouru.
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const karte = vi.hoisted(() => ({ an: false }));
const H = vi.hoisted(() => ({ vals: [], i: 0 }));
vi.mock("react", async (orig) => ({ ...(await orig()),
  useState: (v) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = v; return [H.vals[k], (x) => { H.vals[k] = x; }]; },
  useRef: (v) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = { current: v }; return H.vals[k]; },
}));
vi.mock("../../../ma/../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: () => karte.an }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { updateUser: vi.fn() } } }));
const { ProfilOhneAkte } = await import("../ProfilOhneAkte.jsx");
const { ohneAkteHilfeAn } = await import("../../../ma/profilHilfen.js");

let props = null;
const baum = () => { H.i = 0; return ProfilOhneAkte(props); };
const alle = (n, aus = []) => { if (Array.isArray(n)) n.forEach((x) => alle(x, aus)); else if (n && typeof n === "object") { aus.push(n); alle(n.props && n.props.children, aus); } else if (typeof n === "string") aus.push(n); return aus; };
const nach = (typ) => alle(baum()).filter((x) => x.type === typ);
const text = () => alle(baum()).filter((x) => typeof x === "string").join(" ");
const zeigen = (p) => { H.vals = []; props = p; };
const tippen = (i, value) => nach("input")[i].props.onChange({ target: { value } });
const klick = () => nach("button")[0].props.onClick();
afterEach(() => { karte.an = false; });

describe("la clé et son point de montage", () => {
  it("AUS par défaut ; seule la clé allumée ouvre l'écran", () => {
    expect(ohneAkteHilfeAn()).toBe(false); karte.an = true; expect(ohneAkteHilfeAn()).toBe(true);
  });
  it("ProfilMaquette : sous la clé seulement, l'avis à la Diagnose d'abord, le texte d'hier sinon", () => {
    const q = readFileSync(new URL("../ProfilMaquette.jsx", import.meta.url), "utf8");
    const neu = q.indexOf('if (!me && ohneAkteHilfeAn()) { kontoOhneAkteMelden("ma-profil", meId); return <ProfilOhneAkte toast={toast} nurLesen={!!viewAs} />; }');
    expect(neu).toBeGreaterThan(0);
    expect(q.indexOf('if (!me) { kontoOhneAkteMelden("ma-profil", meId); return <div')).toBeGreaterThan(neu);
  });
});

describe("l'écran", () => {
  it("dit quoi faire, sans affirmer que la fiche n'existe pas", async () => {
    zeigen({ toast: vi.fn(), aendern: vi.fn() });
    expect(text()).toContain("keine Mitarbeiter-Akte gefunden. Bitte sag der Disposition Bescheid.");
  });
  it("vue empruntée : la phrase, aucun champ", async () => {
    zeigen({ toast: vi.fn(), aendern: vi.fn(), nurLesen: true });
    expect(text()).toContain("Disposition"); expect(nach("input").length + nach("button").length).toBe(0);
  });
  it("trop court ou différent : refusé, rien ne part", async () => {
    const toast = vi.fn(), aendern = vi.fn(); zeigen({ toast, aendern });
    tippen(0, "neunstell"); tippen(1, "neunstell"); await klick();
    expect(toast).toHaveBeenLastCalledWith("Passwort: mindestens 10 Zeichen", "warn");
    tippen(0, "zehnstellig"); await klick();
    expect(toast).toHaveBeenLastCalledWith("Passwörter stimmen nicht überein", "warn");
    expect(aendern).not.toHaveBeenCalled();
  });
  it("juste : un seul appel, champs vidés, succès dit", async () => {
    const toast = vi.fn(), aendern = vi.fn(async () => ({ error: null })); zeigen({ toast, aendern });
    tippen(0, "zehnstellig"); tippen(1, "zehnstellig"); await klick();
    expect(aendern.mock.calls).toEqual([["zehnstellig"]]); expect(toast).toHaveBeenLastCalledWith("Passwort geändert");
    expect(nach("input").map((f) => f.props.value)).toEqual(["", ""]);
  });
  it("panne : jamais le texte anglais, la saisie reste, le bouton revient", async () => {
    const toast = vi.fn(); zeigen({ toast, aendern: vi.fn(async () => { throw new Error("Failed to fetch"); }) });
    tippen(0, "zehnstellig"); tippen(1, "zehnstellig"); await klick();
    expect(toast.mock.calls.at(-1)[0]).toMatch(/^Keine Verbindung/); expect(nach("input")[0].props.value).toBe("zehnstellig");
    expect(nach("button")[0].props.disabled).toBe(false);
  });
});
