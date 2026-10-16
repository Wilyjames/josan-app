// ============================================================
//  BUGS-947 / L10 · S125-7 — LE SEMIS ECRIVAIT L'ETAT D'IL Y A DIX AWAITS.
//
//  `SaatPanel` sème et purge les donnees de test. Entre le clic et ses
//  ecritures d'etat il attend une dizaine d'ecritures reseau (`await`) :
//  `setIst({ ...(ist || {}), ... })` et `setQualis(qualisOhneSaat(qualis))`
//  partaient alors des props CAPTUREES au clic. Tout ce qui avait change
//  pendant la cascade — un Schein ajoute dans Stammdaten, une heure reelle
//  saisie dans la Disposition — etait ecrase par la version perimee.
//
//  Les portes de l'hote n'acceptent PAS de fonction de mise a jour : `setQualis`
//  refuse ce qui n'est pas un tableau (App.jsx l.2000), et `setIst` ecrirait
//  la fonction dans le miroir (l.2066). La forme possible dans ce perimetre
//  est donc la RELECTURE de la derniere valeur rendue — le motif que
//  `AbwesenheitenView` tient deja pour ses demandes (S089-6).
//
//  CE QUI RESTE A ROUTER : des portes `setIst`/`setQualis` qui accepteraient
//  une fonction demanderaient `src/legacy/App.jsx`, hors du perimetre L10.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(
  new URL("../../../modules/einsatzsteuerung/components/SaatPanel.jsx", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

// Le harnais : la cascade, avec un `ref` qui suit les rendus.
function cascade({ mitRef }) {
  let ist = { "a:0": "07:00" };
  const istJetzt = { current: ist };
  const setIst = (v) => { ist = v; istJetzt.current = v; };
  const geklickt = ist;                      // la prop capturee au clic
  return {
    lauf: async (zwischendurch) => {
      await Promise.resolve();
      zwischendurch((v) => setIst(v));       // la Disposition ecrit pendant la cascade
      await Promise.resolve();
      setIst({ ...((mitRef ? istJetzt.current : geklickt) || {}), "b:1": "08:00" });
    },
    lire: () => ist,
  };
}

describe("S125-7 · le semis ecrit ce qui est, pas ce qui etait au clic", () => {
  it("l'ancienne forme ecrasait la saisie faite pendant la cascade", async () => {
    const c = cascade({ mitRef: false });
    await c.lauf((set) => set({ "a:0": "07:00", "c:2": "06:30" }));
    expect(c.lire()["c:2"]).toBeUndefined();
  });

  it("la relecture la garde", async () => {
    const c = cascade({ mitRef: true });
    await c.lauf((set) => set({ "a:0": "07:00", "c:2": "06:30" }));
    expect(c.lire()).toEqual({ "a:0": "07:00", "c:2": "06:30", "b:1": "08:00" });
  });

  it("les portes de l'hote refusent bien une fonction — la relecture est la seule forme ici", () => {
    expect(APP).toMatch(/const setQualis=\(v\)=>\{if\(!Array\.isArray\(v\)\)return;/);
    // `setIst` ecrit `v` tel quel dans le miroir : une fonction y partirait.
    expect(APP).toMatch(/return spiegelSchreiben\("state:ist",v\);/);
  });

  it("le panneau tient ses deux refs et les trois ecritures les lisent", () => {
    expect(SRC).toMatch(/const istJetzt = useRef\(ist\);/);
    expect(SRC).toMatch(/const qualisJetzt = useRef\(qualis\);/);
    expect(SRC).toMatch(/useEffect\(\(\) => \{ istJetzt\.current = ist; \}, \[ist\]\);/);
    expect(SRC).toMatch(/useEffect\(\(\) => \{ qualisJetzt\.current = qualis; \}, \[qualis\]\);/);
    expect(SRC).toMatch(/setIst\(\{ \.\.\.\(istJetzt\.current \|\| ist \|\| \{\}\), \.\.\.saatIst\(/);
    expect(SRC).toMatch(/setQualis\(qualisMitSaat\(qualisJetzt\.current \|\| qualis, new Date\(\)\)\);/);
    expect(SRC).toMatch(/setQualis\(qualisOhneSaat\(qualisJetzt\.current \|\| qualis\)\);/);
  });
});
