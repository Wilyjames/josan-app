// VITESSE DU REGLER (24.12.2026, ordre du Chef : « comment le régleur encadre les moteurs, ça doit être optimisé »).
// Les index de modell.js et d'auskunft.js rendent EXACTEMENT ce que rendait la recherche ligne à ligne d'avant, recopiée ici.
import { describe, test, expect } from "vitest";
import GEN from "../../../planspiel1215/lesen/pupitre.gen.json";
import { daten, JETZT } from "./beispiel.js";
import { gruppeVon, ablaufVon, faelleVon, verlaufSicht } from "../modell.js";
import { werVon, seitWann, ablaufAuskunft, bereichAuskunft, faelleAblauf } from "../auskunft.js";
import { bereiche } from "../modell.js";
import { DROLE_LABEL } from "../../../../lib/roles.js";

const L = (x) => (Array.isArray(x) ? x : []);
const alleGruppen = (pult) => [...L(pult && pult.domaenen), ...(pult && pult.lohn && L(pult.lohn.ablaeufe).length ? [pult.lohn] : [])];
const ALT = {
  gruppeVon: (pult, id) => alleGruppen(pult).find((g) => g.id === id) || null,
  ablaufVon: (pult, id) => { for (const g of alleGruppen(pult)) { const a = g.ablaeufe.find((x) => x.id === id); if (a) return a; } return null; },
  faelleVon: (woche, gruppe) => { if (!woche || !Array.isArray(woche.faelle) || !gruppe) return null; const ids = new Set(gruppe.ablaeufe.map((a) => a.id)); return woche.faelle.filter((f) => ids.has(f.ablauf)); },
  werVon: (z, ids) => { if (!z) return null; const s = new Set(ids); return Object.entries(z).map(([p, l]) => [p, L(l).filter((x) => s.has(x)).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).map(([p]) => DROLE_LABEL[p] || p); },
  juengste: (verlauf, ziele) => verlauf.filter((v) => v && ziele.includes(v.ziel)).sort((a, b) => String(b.am).localeCompare(String(a.am)))[0],
};
const ids = Object.keys(GEN.ablaeufe);
const gross = () => {
  const faelle = ids.flatMap((id) => (GEN.ablaeufe[id].s || []).slice(0, 2).flatMap((s) => ["ausgefuehrt", "wartet_ja"].map((status, i) => ({ ablauf: id, schritt: s[0], stufe: 3, status, n: i + 1 }))));
  const verlauf = Array.from({ length: 120 }, (_, i) => ({ am: new Date(Date.parse(JETZT) - (i % 40) * 3600e3).toISOString(), ziel: i % 2 ? `ablauf:${ids[i % ids.length]}` : i % 4 ? "bereich:ressourcen" : "stopp:plan", vorher: { stufe: 2 }, nachher: { stufe: 3, version: i }, von_profil: "chefin", grund: `g${i}` }));
  return daten({ woche: { von: "2026-12-21", faelle }, verlauf });
};

describe("Regler : les index rendent ce que rendait la recherche", () => {
  const d = gross(), alle = alleGruppen(d.pult).flatMap((g) => g.ablaeufe);
  test("Bereich et Ablauf : le même objet, inconnu = null, Steuerpult pas lu = null", () => {
    for (const id of [...d.pult.domaenen.map((g) => g.id), "lohn", "nix", undefined]) expect(gruppeVon(d.pult, id)).toBe(ALT.gruppeVon(d.pult, id));
    for (const a of alle) expect(ablaufVon(d.pult, a.id)).toBe(a);
    expect(ablaufVon(d.pult, "nix")).toBe(null); expect(ablaufVon(null, ids[0])).toBe(null); expect(gruppeVon(undefined, "plan")).toBe(null);
  });
  test("les cas de la semaine : un Ablauf, un Bereich, semaine pas lue", () => {
    for (const a of alle) expect(faelleVon(d.woche, { ablaeufe: [{ id: a.id }] })).toEqual(ALT.faelleVon(d.woche, { ablaeufe: [{ id: a.id }] }));
    for (const g of alleGruppen(d.pult)) expect(faelleVon(d.woche, g)).toEqual(ALT.faelleVon(d.woche, g));
    expect(faelleVon(null, { ablaeufe: [{ id: ids[0] }] })).toBe(null); expect(faelleVon(d.woche, null)).toBe(null);
    expect(faelleVon(d.woche, { ablaeufe: [{ id: "nix" }] })).toEqual([]);
    const l = faelleVon(d.woche, { ablaeufe: [{ id: alle[0].id }] }); l.push("x");   // la liste rendue est à l'appelant : la suivante n'en garde rien
    expect(faelleVon(d.woche, { ablaeufe: [{ id: alle[0].id }] })).toEqual(ALT.faelleVon(d.woche, { ablaeufe: [{ id: alle[0].id }] }));
  });
  test("qui porte quoi : même liste, même ordre ; table pas lue = null", () => {
    for (const g of alleGruppen(d.pult)) expect(werVon(d.zustaendig, g.ablaeufe.map((a) => a.id))).toEqual(ALT.werVon(d.zustaendig, g.ablaeufe.map((a) => a.id)));
    for (const a of alle.filter((_, i) => i % 5 === 0)) expect(werVon(d.zustaendig, [a.id, a.id])).toEqual(ALT.werVon(d.zustaendig, [a.id, a.id]));
    const doppelt = { a: ["x", "x", "y"], b: ["y"], c: ["x", "y", "z"] };
    for (const l of [["x"], ["y"], ["x", "y"], ["z", "nix"], []]) expect(werVon(doppelt, l)).toEqual(ALT.werVon(doppelt, l));
    expect(werVon(null, ["x"])).toBe(null);
  });
  test("depuis quand : la ligne la plus récente, à égalité la première de la liste", () => {
    for (const ziele of [["bereich:ressourcen"], ["stopp:plan", "bereich:ressourcen"], [`ablauf:${ids[1]}`], ["nix"]]) {
      const z = ALT.juengste(d.verlauf, ziele), r = seitWann(d.verlauf, ziele, JETZT);
      expect(r.am).toBe(z ? z.am : null); if (z) expect(r.text).toContain(`Grund: ${z.grund}.`);
    }
    const n = verlaufSicht(d.verlauf, d.pult).length;
    expect(seitWann(d.verlauf, ["nix"], JETZT, "x", n).text).toBe(seitWann(d.verlauf, ["nix"], JETZT, "x", verlaufSicht(d.verlauf, d.pult)).text);
    expect(seitWann(null, [], JETZT).text).toBe("Nicht gelesen.");
  });
  test("une nouvelle lecture a son propre index : rien ne reste de la précédente", () => {
    const e = gross(), a = alle[3];
    expect(ablaufVon(e.pult, a.id)).not.toBe(a); expect(ablaufVon(e.pult, a.id)).toEqual(a);
    const ohne = { ...d.pult, domaenen: d.pult.domaenen.map((g) => ({ ...g, ablaeufe: g.ablaeufe.filter((x) => x.id !== a.id) })) };
    expect(ablaufVon(ohne, a.id)).toBe(null); expect(ablaufVon(d.pult, a.id)).toBe(a);
  });
  test("705 Abläufe : toutes les réponses d'un Bereich et d'un Ablauf en moins d'une demi-seconde (avant : près d'une seconde pour les seuls Abläufe)", () => {
    const ab = performance.now();
    for (const b of bereiche(d)) bereichAuskunft(d, b, JETZT);
    for (const a of alle) { faelleAblauf(d.woche, a.id); ablaufAuskunft(d, a.id, 3, JETZT); }
    expect(performance.now() - ab).toBeLessThan(500);
  });
});

import { uebernehmen } from "../tun.js";
import { planFuer } from "../modell.js";
describe("Regler : un geste fait un aller-retour de moins", () => {
  const D = () => daten(), ziel = (d) => { const g = d.pult.domaenen.find((x) => x.id === "plan"); return planFuer(d, { bereich: "plan" }, g.autopilot === 4 ? 2 : 4); };
  const porten = (spur) => ({ bereich: async () => { spur.push("schreiben"); return { stufe: 4 }; }, ablauf: async () => ({}), fertig: async () => { spur.push("fertig-ab"); await new Promise((r) => setTimeout(r, 20)); spur.push("fertig-ende"); } });
  test("sans liste : la relecture des niveaux partagés est attendue ici, comme avant", async () => {
    const spur = [], d = D(), r = await uebernehmen(ziel(d), { porten: porten(spur), frisch: async () => d });
    expect(r.ok).toBe(true); expect(spur).toEqual(["schreiben", "fertig-ab", "fertig-ende"]);
  });
  test("avec la liste de l'hôte : elle part après l'écriture et l'hôte l'attend avec sa relecture ; une panne de cette relecture ne casse rien", async () => {
    const spur = [], d = D(), spaeter = [], r = await uebernehmen(ziel(d), { porten: porten(spur), frisch: async () => d, spaeter });
    expect(r.ok).toBe(true); expect(spaeter).toHaveLength(1); expect(spur).not.toContain("fertig-ende"); expect(spur[0]).toBe("schreiben");
    await Promise.all(spaeter); expect(spur).toEqual(["schreiben", "fertig-ab", "fertig-ende"]);
    const kaputt = [], P = { ...porten([]), fertig: async () => { throw new Error("x"); } };
    expect((await uebernehmen(ziel(d), { porten: P, frisch: async () => d, spaeter: kaputt })).ok).toBe(true); await expect(Promise.all(kaputt)).resolves.toBeDefined();
  });
});
