// LINK KOPIEREN — la coque (App.jsx) écrit en ligne le lien copié et sa relecture ; adresse.js
// en porte la forme pure (linkAdresse, ortAusAdresse), que les bancs des parcours 020 et 070
// jouent. Ce banc tient les deux écritures ENSEMBLE : si l'une bouge seule, il rougit.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { linkAdresse, ortAusAdresse, adresseBauen, adresseLesen } from "../../lib/navigation/adresse.js";
import { startWaechter } from "../../lib/startAnsicht.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
const eine = (stueck) => { const z = APP.filter((l) => l.includes(stueck)); expect(z, stueck).toHaveLength(1); return z[0]; };

describe("Link kopieren · la coque et adresse.js disent la même chose", () => {
  it("le lien copié : origin + « /?ort= » + chemin encodé — linkAdresse rend la même chose", () => {
    const z = eine("const linkKopieren=()=>{");
    const roh = z.slice(z.indexOf("const url=") + "const url=".length, z.indexOf(";", z.indexOf("const url=")));
    // eslint-disable-next-line no-new-func
    const bau = new Function("window", "ortPfad", `return ${roh};`);
    for (const pfad of ["/verlauf", "/plan/kw45-2026", "/finanzen", "/konto"]) {
      expect(bau({ location: { origin: "https://x.test" } }, pfad)).toBe("https://x.test" + linkAdresse(pfad));
    }
  });
  it("la relecture au montage : même marque (chemin local, jamais //hôte), même repli sur le chemin", () => {
    const z = eine('new URLSearchParams(window.location.search).get("ort")');
    expect(z).toContain('if(q&&/^\\/(?!\\/)/.test(q)){ort=q;');
    expect(z).toContain('u.searchParams.delete("ort")');           // la marque est effacée après lecture
    expect(z).toContain("ortAnwendenRef.current(adresseLesen(ort||window.location.pathname))");   // puis jugée par go (ortAnwenden)
    const fall = (url) => { const u = new URL(url); return ortAusAdresse({ pathname: u.pathname, search: u.search }); };
    expect(fall("https://x.test/?ort=%2Fverlauf")).toEqual(adresseLesen("/verlauf"));
    expect(fall("https://x.test/?ort=%2F%2Fboese.example%2Fverlauf")).toBe(null);   // pas d'hôte étranger
    expect(fall("https://x.test/konto")).toEqual(adresseLesen("/konto"));
    expect(fall("https://x.test/")).toBe(null);
  });
  it("la relecture passe par go : un écran refusé ne s'ouvre pas, l'adresse revient à l'écran courant", () => {
    /* RÉÉCRITURE DÉCLARÉE (train 33, M2.train33, accord A.chef-train …k09v) : la prod porte P040-03 dans la même condition (« ((zurueck&&rechtNochDa()&&!allow.includes(a.view))||!go(a.view)) ») ; on exige la condition qui CONTIENT « if(a.view!==view&& » ET « !go(a.view) », et le même retour — aucune assertion retirée. */ { const z = APP.filter((l) => l.includes("if(a.view!==view&&") && l.includes("!go(a.view)")); expect(z, "if(a.view!==view&& … !go(a.view)").toHaveLength(1); const k = z[0].indexOf("if(a.view!==view&&"); const bed = z[0].slice(k, z[0].indexOf("){", k)); expect(bed, "!go(a.view) dans la condition elle-même").toContain("!go(a.view)"); expect(z[0].slice(k)).toContain("ortSchreiben(ortPfadRef.current,true);return;"); }
  });
  it("les deux gardes (démarrage, connexion) laissent passer la marque et ramènent le chemin nu à l'accueil", () => {
    const f = (url) => { const u = new URL(url); const s = { location: { pathname: u.pathname, search: u.search, hash: u.hash },
      history: { replaceState: (_a, _b, z) => { const n = new URL(z, u.origin); s.location = { pathname: n.pathname, search: n.search, hash: n.hash }; } } }; return s; };
    const lauf = (url) => { const s = f(url); const w = startWaechter(); w.beimStart({ fenster: s, art: null }); w.beiAnmeldung("k", { fenster: s, art: null }); return ortAusAdresse(s.location); };
    expect(lauf("https://x.test" + linkAdresse(adresseBauen({ view: "verlauf" })))).toEqual(adresseLesen("/verlauf"));
    expect(lauf("https://x.test/verlauf")).toBe(null);
  });
});
