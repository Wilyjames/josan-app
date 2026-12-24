// ============================================================
//  F1 · VT2609 #26, part de l'HÔTE (M3, 22.11.2026) — GF › Zahlen-Cockpit › clic sur une ligne Mitarbeiter :
//  les Stammdaten doivent s'ouvrir sur CETTE personne (recherche = son nom), pas sur la liste entière.
//  La ligne envoie bien `oeffne(...stammZielFuer(m))` ; c'est l'hôte (src/legacy/App.jsx, Dispo) qui perdait
//  le but : `go` ne lisait pas le nom, et `<Stammdaten …/>` était rendu sans `startSuche` ni `key`.
//  Sous read_from["stammdaten:start_suche"] = "an" : recherche = la personne. AUS : octet pour octet comme avant.
//  Ce banc EXÉCUTE les vraies lignes d'App.jsx (tête de Dispo, `go`, attributs de `<Stammdaten`), trouvées
//  par leur contenu. Monde inventé ; aucun nom réel.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const schalter = { an: false };
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an && d === "stammdaten:start_suche" }));
const { stammZielFuer, stammdatenStartSucheAn, stammStartSuche } = await import("../stammZiel.js");

const APP = readFileSync("src/legacy/App.jsx", "utf8").split("\n");
const eine = (stueck) => {
  const t = APP.filter((l) => l.includes(stueck));
  if (t.length !== 1) throw new Error(`« ${stueck} » : ${t.length} lignes dans App.jsx (attendu : 1)`);
  return t[0];
};
/** L'expression entre accolades qui suit `debut` dans `s` (accolades équilibrées), ou null. */
const ausdruck = (s, debut) => {
  const i = s.indexOf(debut);
  if (i < 0) return null;
  const r = s.slice(i + debut.length);
  let t = 0;
  for (let k = 0; k < r.length; k++) { if (r[k] === "{") t++; if (r[k] === "}") { if (t === 0) return r.slice(0, k); t--; } }
  throw new Error(debut);
};

// La tête de Dispo (ce qui suit « function Dispo(props){ » sur sa ligne), la fonction `go`, la balise des Stammdaten.
const kopfZeile = eine("function Dispo(props){");
const DISPO_KOPF = kopfZeile.slice(kopfZeile.indexOf("function Dispo(props){") + "function Dispo(props){".length);
const goVon = APP.findIndex((l) => l.includes("const go=(v,ziel)=>{if(ziel&&ziel.genau&&allow.includes(v)){"));
const goBis = APP.findIndex((l, i) => i >= goVon && l.includes("menueGo.current=go;"));
const GO = APP.slice(goVon, goBis + 1).join("\n").replace(/menueGo\.current=go;.*$/s, "");
const stammZeile = eine('{view==="stamm"&&<Stammdaten ');
const TAG = stammZeile.slice(stammZeile.indexOf('{view==="stamm"&&<Stammdaten '));
const STAMM_TAG = TAG.slice(0, TAG.indexOf("/>}") + 3);
const KEY = ausdruck(STAMM_TAG, "key={") ?? "undefined";
const START = ausdruck(STAMM_TAG, "startSuche={") ?? "undefined";

/** Un Dispo minimal : les vraies lignes, un useState de banc qui garde l'état d'un rendu à l'autre. */
function dispo() {
  const zustand = []; const anker = []; const vu = [];
  const rendu = () => {
    let i = 0;
    const useState = (init) => { const k = i++; if (!(k in zustand)) zustand[k] = typeof init === "function" ? init() : init;
      return [zustand[k], (n) => { zustand[k] = typeof n === "function" ? n(zustand[k]) : n; }]; };
    const code = `${DISPO_KOPF}\n${GO}\nreturn { go, key: (${KEY}), startSuche: (${START}) };`;
    return new Function("useState", "stammdatenStartSucheAn", "stammStartSuche", "rechtNochDa", "allow", "setView", "setTabZiel",
      "tabZielFuer", "zumAnker", "props", "tt", "DROLE_LABEL", "drole", "oeffneZiel", code)(
      useState, stammdatenStartSucheAn, stammStartSuche, () => true, ["stamm", "gfcockpit", "monat"], (v) => vu.push(v), () => {},
      () => null, (a) => anker.push(a), { toast: () => {} }, (x) => x, {}, "chefin", () => {});
  };
  return { rendu, anker, vu };
}
const PERSON = { id: "t-1", name: "Testperson Eins" };

beforeEach(() => { schalter.an = false; });

describe("F1 · VT2609 #26 — l'hôte : le clic Cockpit ouvre les Stammdaten sur la personne", () => {
  it("le GF-Cockpit passe à l'hôte une porte qui garde le 2ᵉ argument (le but)", () => {
    const zeile = APP[APP.findIndex((l) => l.includes("<GfCockpit view={view} gfReiter")) + 3];
    expect(ausdruck(zeile, "goto={")).toBe("go");
    expect(GO).toMatch(/^\s*const go=\(v,ziel\)=>/);
  });

  it("AN : goto('stamm', {maId, name}) → Stammdaten, recherche = la personne, champ en vue", () => {
    schalter.an = true;
    const d = dispo();
    const avant = d.rendu();
    avant.go(...stammZielFuer(PERSON));
    const apres = d.rendu();
    expect(d.vu).toEqual(["stamm"]);
    expect(apres.startSuche).toBe("Testperson Eins");
    expect(apres.key).not.toBe(avant.key);                       // l'écran se remonte : maSuche repart de startSuche
    expect(d.anker).toEqual(["stammdaten.mitarbeiter-suche"]);
  });

  it("AN : la même personne cliquée deux fois remonte l'écran à chaque fois ; le menu ensuite rend la liste entière", () => {
    schalter.an = true;
    const d = dispo();
    d.rendu().go(...stammZielFuer(PERSON));
    const eins = d.rendu();
    eins.go(...stammZielFuer(PERSON));
    const zwei = d.rendu();
    expect(zwei.startSuche).toBe("Testperson Eins");
    expect(zwei.key).not.toBe(eins.key);
    zwei.go("stamm");                                              // le menu : pas de but
    const menu = d.rendu();
    expect(menu.startSuche).toBe("");
    expect(menu.key).not.toBe(zwei.key);
    menu.go("stamm");                                              // encore le menu : rien ne bouge (pas de remontée)
    expect(d.rendu().key).toBe(menu.key);
  });

  it("AN : une autre vue ne touche pas la recherche", () => {
    schalter.an = true;
    const d = dispo();
    const avant = d.rendu();
    avant.go("monat", { name: "Testperson Eins" });
    const apres = d.rendu();
    expect(apres.key).toBe(avant.key);
    expect(apres.startSuche).toBe(avant.startSuche);
    expect(d.anker).toEqual([]);
  });

  it("AUS : comme aujourd'hui — ni key ni startSuche, recherche vide, aucun défilement", () => {
    const d = dispo();
    d.rendu().go(...stammZielFuer(PERSON));
    const apres = d.rendu();
    expect(d.vu).toEqual(["stamm"]);
    expect(apres.key).toBeUndefined();
    expect(apres.startSuche).toBeUndefined();                    // Stammdaten garde son défaut : startSuche="" → maSuche ""
    expect(d.anker).toEqual([]);
  });
});
