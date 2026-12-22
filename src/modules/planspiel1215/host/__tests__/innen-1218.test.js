// ============================================================
//  INTÉRIEURS 1218 — le branchement dans l'hôte (host/innen.js) : la table, les clés, les lecteurs, les sources.
//   ① une clé par intérieur de la table, littérale, ÉGALE à celle que le lecteur exporte ;
//   ② chaque élément de la table trouve son lecteur (le fichier et l'export que la table nomme) ;
//   ③ « kein Inneres » : la raison telle quelle ; un élément hors table : null (sa fiche d'aujourd'hui) ;
//   ④ clé du domaine AUS : rien n'est chargé ; AN : le lecteur reçoit les droits du profil (ansichtenVon) et rend le modèle ;
//      « verweigert » passe tel quel ; un lecteur qui tombe : « fehler », jamais une valeur inventée ;
//   ⑤ les sources : seulement des lectures déjà faites ; des Stammdaten, seulement { id, name } (aucun champ de paie) ;
//   ⑥ de vrais lecteurs : le Zwilling (« kat »), un profil, un élément de paie (« kein Inneres (Lohn) »).
//  DONNÉES INVENTÉES (« (erfunden) »).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import ZUORDNUNG from "../../lesen/innen/zuordnung.gen.json";
import { INNEN_SCHALTER, INNEN_MODULE, innenDomaeneAn, innenEintrag, innenLesen, innenQuellen, mitarbeiterAus } from "../innen.js";
import { ansichtenVon } from "../../../../lib/roles.js";

const E = ZUORDNUNG.elemente;
const domaenen = [...new Set(Object.values(E).filter((e) => e.domaene).map((e) => e.domaene))].sort();
const alleAn = () => true;

describe("INTÉRIEURS 1218 · la table et les clés", () => {
  it("① une clé par intérieur de la table, et aucune de plus (ABLÄUFE 1218 : + « ablauf », ouvert hors de la table)", () => {
    const alle = [...new Set([...domaenen, "ablauf"])].sort();
    expect(Object.keys(INNEN_SCHALTER).sort()).toEqual(alle);
    expect(Object.keys(INNEN_MODULE).sort()).toEqual(alle);
    for (const [d, k] of Object.entries(INNEN_SCHALTER)) expect([d, k]).toEqual([d, d === "ablauf" ? "planspiel:ablauf_innen_1218" : expect.stringMatching(/^planspiel:innen_[a-z]+_1218$/)]);
  });
  it("① chaque clé est celle que le lecteur exporte", async () => {
    for (const d of domaenen) {
      const m = await INNEN_MODULE[d]();
      const k = d === "profil" ? (await import("../../lesen/innen/profil/kern.js")).INNEN_PROFILE_SCHALTER : Object.entries(m).find(([n]) => /^INNEN_[A-Z]+_SCHALTER$/.test(n))?.[1];
      expect([d, k]).toEqual([d, INNEN_SCHALTER[d]]);
    }
  });
  it("② chaque élément trouve le fichier et l'export que la table nomme", async () => {
    const mods = Object.fromEntries(await Promise.all(domaenen.map(async (d) => [d, await INNEN_MODULE[d]()])));
    let n = 0;
    for (const [id, e] of Object.entries(E)) {
      if (!e.domaene) continue;
      n += 1;
      const pfad = String(INNEN_MODULE[e.domaene]).match(/lesen\/innen\/[a-z/]+\.js/)[0];
      expect([id, pfad]).toEqual([id, e.datei]);
      if (e.domaene === "profil") expect([id, typeof mods.profil.PROFIL_INNEN[e.ziel]]).toEqual([id, "function"]);
      else expect([id, typeof mods[e.domaene][e.leser]]).toEqual([id, "function"]);
    }
    expect(n + Object.values(E).filter((e) => typeof e.keinInneres === "string").length).toBe(ZUORDNUNG.anzahl);   // la table de PLANSPIEL-3 bouge : servis + « kein » = tous
  });
  it("③ « kein Inneres » : la raison telle quelle ; hors table : null", () => {
    const kein = Object.entries(E).filter(([, e]) => typeof e.keinInneres === "string");
    expect(kein.length).toBeGreaterThan(0);
    for (const [id, e] of kein) expect(innenEintrag(id)).toEqual({ art: "kein", text: e.keinInneres });
    expect(innenEintrag("gibt.es.nicht")).toBeNull();
    expect(innenEintrag("")).toBeNull();
    const [id, e] = Object.entries(E).find(([, x]) => x.domaene === "kraftstoff");
    expect(innenEintrag(id)).toMatchObject({ art: "innen", domaene: "kraftstoff", leser: e.leser, anker: e.anker });
  });
});

describe("INTÉRIEURS 1218 · lire un intérieur", () => {
  const [kraftId] = Object.entries(E).find(([, x]) => x.domaene === "kraftstoff");
  it("④ clé AUS (ou illisible) : rien n'est chargé", async () => {
    const laden = vi.fn(async () => ({}));
    const module = Object.fromEntries(domaenen.map((d) => [d, laden]));
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) {
      expect(await innenLesen(kraftId, { profil: "chefin", an, module })).toEqual({ art: "aus", domaene: "kraftstoff" });
    }
    expect(laden).not.toHaveBeenCalled();
    expect(innenDomaeneAn("kraftstoff", () => true)).toBe(true);
    expect(innenDomaeneAn("gibtsnicht", () => true)).toBe(false);
  });
  it("④ clé AN : le lecteur reçoit les droits du profil et rend son modèle", async () => {
    const lesenInnenKraftstoff = vi.fn(() => ({ domaene: "kraftstoff", titel: "Kraftstoff", objekte: [] }));
    const module = { ...INNEN_MODULE, kraftstoff: async () => ({ lesenInnenKraftstoff }) };
    const r = await innenLesen(kraftId, { profil: "kraftstoff", heute: "2026-12-18", an: alleAn, module, quellen: { karte: {} } });
    expect(r).toMatchObject({ art: "innen", domaene: "kraftstoff", modell: { titel: "Kraftstoff" } });
    const [q, o] = lesenInnenKraftstoff.mock.calls[0];
    expect(q).toEqual({ karte: {} });
    expect(o).toMatchObject({ profil: "kraftstoff", heute: "2026-12-18", rechte: ansichtenVon("kraftstoff"), namen: true });
  });
  it("④ « verweigert » passe tel quel ; un lecteur qui tombe : « fehler »", async () => {
    const v = await innenLesen(kraftId, { profil: "kraftstoff", an: alleAn, module: { ...INNEN_MODULE, kraftstoff: async () => ({ lesenInnenKraftstoff: () => ({ domaene: "kraftstoff", verweigert: true }) }) } });
    expect(v).toMatchObject({ art: "verweigert", modell: { verweigert: true } });
    const f = await innenLesen(kraftId, { profil: "kraftstoff", an: alleAn, module: { ...INNEN_MODULE, kraftstoff: async () => ({ lesenInnenKraftstoff: () => { throw new Error("kaputt"); } }) } });
    expect(f).toEqual({ art: "fehler", domaene: "kraftstoff" });
    const g = await innenLesen(kraftId, { profil: "kraftstoff", an: alleAn, module: { ...INNEN_MODULE, kraftstoff: async () => { throw new Error("chunk"); } } });
    expect(g).toEqual({ art: "fehler", domaene: "kraftstoff" });
  });
  it("④ un Mitarbeiter s'ouvre par l'option « ma », jamais « ziel »", async () => {
    const lesenInnenMitarbeiter = vi.fn(() => ({ domaene: "mitarbeiter" }));
    await innenLesen({ domaene: "mitarbeiter", ziel: "ma-7" }, { profil: "chefin", an: alleAn, module: { ...INNEN_MODULE, mitarbeiter: async () => ({ lesenInnenMitarbeiter }) } });
    const o = lesenInnenMitarbeiter.mock.calls[0][1];
    expect(o.ma).toBe("ma-7");
    expect("ziel" in o).toBe(false);
  });
});

describe("INTÉRIEURS 1218 · les sources", () => {
  it("⑤ seulement des lectures déjà faites ; rien d'inventé quand elles manquent", () => {
    expect(innenQuellen({})).toEqual({ profilNamen: expect.any(Object) });
    const weeks = [{ monday: "2026-12-14", blocks: [] }];
    const q = innenQuellen({ karte: { a: "an" }, schalter: { x: true }, dossiers: { ketten: [] }, leitstand: { weeks, projekte: [] }, soll: { geheim: 1 } }, { stammdatenMitarbeiter: [{ id: "m1", name: "Person A (erfunden)" }], baustellenNamen: ["Nordring 12 (erfunden)", ""] });
    expect(Object.keys(q).sort()).toEqual(["baustellen", "dossiers", "karte", "mitarbeiter", "profilNamen", "schalter", "schichten", "weeks"]);
    expect(q.weeks).toBe(weeks);
    expect(q.schichten).toEqual([]);
    expect("sperren" in q).toBe(false);   // aucune lecture existante dans l'hôte : le Wochenplan dit « sperren: nicht gelesen »
    expect(q.baustellen).toEqual([{ id: "Nordring 12 (erfunden)", name: "Nordring 12 (erfunden)" }]);
    expect(innenQuellen({ dossiers: { fehler: "x" } }).dossiers).toBeUndefined();
  });
  it("⑤ des Stammdaten, seulement { id, name } : aucun taux, aucune adresse, aucun champ de paie", () => {
    const sd = { mitarbeiter: [{ id: "m2", name: "Person B (erfunden)", stundenlohn: 99.99, adresse: "Musterweg 1", iban: "DE00", lohnart: "x" }, { id: "", name: "ohne Id" }, { id: "m1", name: "Person A (erfunden)" }, null] };
    expect(mitarbeiterAus(sd)).toEqual([{ id: "m1", name: "Person A (erfunden)" }, { id: "m2", name: "Person B (erfunden)" }]);
    expect(mitarbeiterAus(null)).toBeNull();
    expect(mitarbeiterAus({})).toBeNull();
  });
});

describe("INTÉRIEURS 1218 · de vrais lecteurs", () => {
  it("⑥ le Zwilling (« kat ») s'ouvre pour la Geschäftsführung", async () => {
    const r = await innenLesen("kat", { profil: "chefin", heute: "2026-12-18", an: alleAn, q: {} });
    expect(r.art).toBe("innen");
    expect(r.domaene).toBe("zwilling");
    expect(r.modell).toMatchObject({ domaene: "zwilling" });
    expect(Array.isArray(r.modell.objekte)).toBe(true);
  });
  it("⑥ l'intérieur d'un profil : le sien s'ouvre, les sources absentes disent « nicht gelesen »", async () => {
    // la vue d'hier (planspiel:innen_modell_1222 AUS), puis le bâtiment dessiné qui la garde (AN) : aucune paie dans les deux
    const ohne1222 = (k) => k !== "planspiel:innen_modell_1222";
    const r = await innenLesen("prof.chefin", { profil: "chefin", heute: "2026-12-18", an: ohne1222, q: {} });
    expect(["innen", "verweigert"]).toContain(r.art);
    expect(r.domaene).toBe("profil");
    expect(JSON.stringify(r.modell)).not.toMatch(/"(stundenlohn|iban|lohnart)"/);
    const n = await innenLesen("prof.chefin", { profil: "chefin", heute: "2026-12-18", an: alleAn, q: {} });
    expect([n.domaene, n.modell.gestern1222]).toEqual(["modell1222", "profil"]); expect(n.modell).toMatchObject(r.modell);
    expect(JSON.stringify(n.modell)).not.toMatch(/"(stundenlohn|iban|lohnart)"/);
  });
  it("⑥ un élément de paie : « kein Inneres », sans lecteur", async () => {
    const [id, e] = Object.entries(E).find(([, x]) => /Lohn/.test(x.keinInneres || ""));
    const laden = vi.fn();
    expect(await innenLesen(id, { profil: "chefin", an: alleAn, module: Object.fromEntries(domaenen.map((d) => [d, laden])) })).toEqual({ art: "kein", id, text: e.keinInneres });
    expect(laden).not.toHaveBeenCalled();
  });
});
