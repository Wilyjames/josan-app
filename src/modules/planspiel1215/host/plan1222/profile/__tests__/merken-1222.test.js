// La carte demande l'état commun et le modèle pour CHAQUE étiquette (lot c2-vitesse) : rien n'a changé → le même objet, calculé une fois ; quelque chose a changé → refait.
import { describe, it, expect, vi, beforeEach } from "vitest";
const Z = vi.hoisted(() => ({ n: 0 }));
vi.mock("../modell.js", async (echt) => { const m = await echt(); return { ...m, profileModell: (...a) => { Z.n += 1; return m.profileModell(...a); } }; });
import { standSammeln } from "../../register.js";
import { modellFuer } from "../quellen1222.js";
import { handFensterMelden } from "../../hand/fenster.js";
import { profileModell } from "../modell.js";
import { quellenAus, istLeitung, darfNamen } from "../quellen1222.js";
import { probeStand } from "../../stunde/_probe.js";

describe("standSammeln : le même état → le même objet", () => {
  const a = { stand: (app) => ({ kw: app.kw }) }, b = { stand: (app) => app.mehr || null }, L = [a, b];
  it("rien n'a changé : la même référence ; un champ change, arrive ou part : un nouvel objet juste", () => {
    const app = { kw: 52 }, eins = standSammeln(app, L); expect(eins).toEqual({ kw: 52 }); expect(standSammeln(app, L)).toBe(eins);
    app.kw = 53; const zwei = standSammeln(app, L); expect(zwei).not.toBe(eins); expect(zwei).toEqual({ kw: 53 }); expect(eins).toEqual({ kw: 52 });
    app.mehr = { x: undefined }; const drei = standSammeln(app, L); expect(Object.keys(drei)).toEqual(["kw", "x"]); expect(standSammeln(app, L)).toBe(drei);
    app.mehr = { y: undefined }; expect(Object.keys(standSammeln(app, L))).toEqual(["kw", "y"]);
    app.mehr = null; expect(standSammeln(app, L)).toEqual({ kw: 53 });
  });
  it("deux villes et deux listes ne se mélangent pas ; sans app ou sans état : comme avant", () => {
    const x = { kw: 1 }, y = { kw: 1 }; expect(standSammeln(x, L)).not.toBe(standSammeln(y, L));
    expect(standSammeln(x, [a])).toEqual({ kw: 1 }); expect(standSammeln(x, [])).toBe(null); expect(standSammeln(null, [{ stand: () => ({ z: 1 }) }])).toEqual({ z: 1 });
  });
});

describe("modellFuer : une fois par lecture, même quand plusieurs écrans demandent à tour de rôle", () => {
  const FAELLE = [{ id: "f1", regel: "ausfall", tag: "2026-12-22" }];
  const bauen = () => ({ app: { _q: { katalog: { zeilen: [] } }, _profil: "chefin", _heute: "2026-12-22", faelleLesen: () => [...FAELLE] }, stand: probeStand() });
  const k = (w, id) => ({ app: w.app, profil: w.app._profil, stand: w.stand, zoom: { stufe: "profil", id } });
  beforeEach(() => { Z.n = 0; });
  it("cent étiquettes, trois profils à tour de rôle : trois calculs", () => {
    const w = bauen(); const m = modellFuer(k(w, "chefin")); Z.n = 1;
    for (let i = 0; i < 100; i++) for (const p of ["chefin", "disponentin", "lager"]) modellFuer(k(w, p));
    expect(Z.n).toBe(3); expect(modellFuer(k(w, "chefin"))).toBe(m);
  });
  it("le modèle gardé est celui qu'on calculerait à neuf", () => {
    const w = bauen(); modellFuer(k(w, "chefin")); const m = modellFuer(k(w, "chefin"));
    const neu = profileModell({ stand: w.stand, quellen: { ...quellenAus(w.app, { stand: w.stand }), darfPlan: istLeitung("chefin"), namenErlaubt: darfNamen("chefin") }, profil: "chefin", heute: "2026-12-22", spiel: null });
    expect(JSON.stringify(m)).toBe(JSON.stringify(neu));
  });
  it("chaque entrée qui change le refait : lecture, état, écran, jeu, fonctions, jour, compte, cas, Stamm de la fenêtre", () => {
    const w = bauen(); let n = 0; const neu = (f = () => modellFuer(k(w, "chefin"))) => { f(); n += 1; expect(Z.n).toBe(n); f(); expect(Z.n).toBe(n); };
    neu(); w.app._q = { ...w.app._q }; neu(); w.stand = { ...w.stand }; neu(); w.app._p22Schirme = { je: {} }; neu();
    const spiel = { abwesend: ["disponentin"] }, fn = { stamm: [] }; neu(() => modellFuer(k(w, "chefin"), spiel)); neu(() => modellFuer(k(w, "chefin"), spiel, fn));
    w.app._heute = "2026-12-23"; neu(); const kx = () => modellFuer({ ...k(w, "chefin"), profil: "lager" }); neu(kx); w.app._profil = "teamleiter"; neu();
    w.app.faelleLesen = () => [...FAELLE, { id: "f2", regel: "ausfall" }]; neu(); w.app.faelleLesen = () => null; neu();
    handFensterMelden({ stammdaten: { mitarbeiter: [{ id: "m1", name: "Muster" }] } }, () => true); neu(); handFensterMelden(null);
  });
  it("la mémoire est petite : au-delà de six, le plus ancien est refait", () => {
    const w = bauen(), P = ["chefin", "teamleiter", "disponentin", "lager", "personal", "fuhrpark", "material"]; for (const p of P) modellFuer(k(w, p)); expect(Z.n).toBe(7);
    modellFuer(k(w, "material")); expect(Z.n).toBe(7); modellFuer(k(w, "chefin")); expect(Z.n).toBe(8);
  });
});
