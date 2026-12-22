// Sans navigateur ici : les vrais clics (lien, clavier, groupes) sont dans scripts/planspiel-ville-passation-1222/app.mjs.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { farbe, schildText } from "../stadt.js";
import { passationLesen, ausStadt } from "../lesen.js";
import * as Lot from "../../compte4/lots/ville-passation.js";
import { LOTS, compte4Anlegen } from "../../compte4/tor.js";
import { villePassationAn, VILLE_PASSATION_SCHALTER } from "../schalter.js";
import * as Pied from "../../../pied1221/villePassation.js";
import PassationFiche from "../Fiche.jsx";

const name = (p) => ({ fuhrpark: "Fuhrpark", material: "Materialwirtschaft" }[p] || p);
const st = (stand) => ["Übergabe", "Gelesen", "Vertretung", "Rückgabe", "Zurück"].map((titel) => ({ titel, stand, text: "t" }));
const P = (o = {}) => ({ id: "fuhrpark|x", von: "fuhrpark", an: "material", beginn: "2026-12-21", ende: "2026-12-24", phase: "laeuft", lohn: false, offen: 1, warnungen: [], stationen: st("offen"), ausgeschlossen: ["Lohn wird nie übertragen"],
  dossiers: [{ id: "a#2", name: "Schaden", schritt: "Prüfen", nr: 2, von: 3, frist: "2026-12-21", fristLage: "ueberfaellig" }], erledigt: [], entschieden: null, ...o });

describe("ville-passation · clé", () => {
  it("AUS (absente, illisible, autre valeur) : l'app elle-même, rien n'est chargé", () => {
    const laden = vi.fn(), app = {}; expect(VILLE_PASSATION_SCHALTER).toBe("planspiel:ville_passation_1222");
    for (const an of [() => false, () => villePassationAn(() => { throw new Error("x"); }), () => villePassationAn(() => "an")]) expect(compte4Anlegen(app, { lots: [{ an, laden }] })).toBe(app);
    expect(laden).not.toHaveBeenCalled(); expect(Lot.an()).toBe(false); expect(app).toEqual({});
  });
  it("AN : le branchement commun trouve le lot et monte l'app", async () => {
    expect(LOTS).toContain(Lot); const montieren = vi.fn(), app = {}; compte4Anlegen(app, { lots: [{ an: () => true, laden: async () => ({ montieren }) }] });
    await vi.waitFor(() => expect(montieren).toHaveBeenCalledWith(app)); expect(typeof (await Lot.laden()).montieren).toBe("function");
  });
});
describe("ville-passation · le pied des intérieurs", () => {
  it("seulement les bâtiments des profils ; clé AUS : non", () => {
    expect(Pied.passt("prof.fuhrpark")).toEqual({ profil: "fuhrpark" });
    for (const x of ["prof.mitarbeiter", "prof.sakra", "prof.toString", "bau.1", null]) expect(Pied.passt(x)).toBe(null);
    expect(Pied.an((k) => k === VILLE_PASSATION_SCHALTER)).toBe(true); expect(Pied.an(() => false)).toBe(false);
  });
});
describe("ville-passation · la ville", () => {
  it("la couleur dit l'état ; un avertissement prime", () => { expect(farbe(P({ warnungen: ["x"] }))).toBe("#FFD08A"); expect(new Set([P(), P({ phase: "geplant" }), P({ phase: "zurueck" })].map(farbe)).size).toBe(3); });
  it("les mots : en cours, prévu, revenu, personne, pas lu", () => {
    expect(schildText(P(), name)).toEqual(["Vertretung: Materialwirtschaft", "bis 24.12. · 1 offen"]);
    expect(schildText(P({ phase: "geplant" }), name)[1]).toBe("ab 21.12. · 1 offen");
    expect(schildText(P({ phase: "zurueck" }), name)[0]).toBe("Fuhrpark ist zurück");
    expect(schildText(P({ an: null, offen: null }), name)).toEqual(["Vertretung: niemand", "bis 24.12. · Dossiers nicht gelesen"]);
  });
});
describe("ville-passation · la fiche", () => {
  const m = (p, ungelesen = []) => ({ gelesen: true, passationen: p, ungelesen });
  const zeigen = (props) => renderToStaticMarkup(<PassationFiche m={m([P()])} ich="chefin" name={name} springen={() => {}} {...props} />);
  it("cinq pièces, la date, le relais ; ce qui n'est pas lu se dit", () => {
    const h = zeigen({ profil: "fuhrpark" });
    expect(h.match(/data-raum=/g)).toHaveLength(5); expect(h).toMatch(/bis 24\.12\.2026/); expect(h).toMatch(/Fuhrpark → Materialwirtschaft/); expect(h).toMatch(/entschieden<\/b> <span>nicht gelesen/);
    expect(zeigen({ profil: "fuhrpark", m: m([P()], ["Entscheidungen"]) })).toMatch(/Nicht gelesen: Entscheidungen/);
  });
  it("ce qui manque ferme la porte de sa pièce", () => { expect(zeigen({ profil: "fuhrpark", m: m([P({ stationen: st("fehlt") })]) }).match(/data-tuer="zu"/g)).toHaveLength(4); expect(zeigen({ profil: "fuhrpark" })).not.toMatch(/data-tuer="zu"/); });
  it("un profil sans passation : rien n'est ajouté", () => { expect(zeigen({ profil: "qm" })).toBe(""); expect(zeigen({ profil: "fuhrpark", m: null })).toBe(""); });
});
describe("ville-passation · les lectures", () => {
  const ein = { vertretungAn: () => true, uebergabeAn: () => true, quittungAn: () => true, rueckgabeAn: () => true };
  const t = (o = {}) => ({ ...ein, plan: vi.fn(async () => ({ fenster: [] })), konten: vi.fn(async () => ({ konten: [] })), uebergabe: async () => ({ fehler: "x" }), quittungen: async () => { throw new Error("x"); }, rueckgabe: async () => ({}), bis: async () => [], entscheidungen: async () => ({ lief: false }), ich: async () => "k", ...o });
  it("refus et panne valent null ; un profil hors Leitung ne demande jamais le plan de tous", async () => {
    const g = t(), r = await passationLesen({ profil: "chefin", heute: "2026-12-22" }, g);
    expect(g.plan).toHaveBeenCalledWith({ von: "2026-12-15", bis: "2027-01-19" }); expect(r).toMatchObject({ uebergabe: null, quittungen: null, entscheidungen: null, bisListe: [] });
    const h = t(); await passationLesen({ profil: "material", heute: "2026-12-22" }, h); expect(h.plan).not.toHaveBeenCalled(); expect(h.konten).not.toHaveBeenCalled();
  });
  it("ce que la ville a lu, sous les deux formes de Mein Zwilling", () => {
    expect(ausStadt({ meinZwilling: { vertretung: { a: 1 } } }).vertretung).toEqual({ a: 1 }); expect(ausStadt({ meinZwilling: { antwort: { vertretung: { a: 2 } } } }).vertretung).toEqual({ a: 2 });
    expect(ausStadt(null)).toEqual({ regler: null, ketten: null, vertretung: null });
  });
});
