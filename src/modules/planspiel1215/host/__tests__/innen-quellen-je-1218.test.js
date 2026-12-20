// QUELLEN · 19.12.2026 — banc de planspiel:innen_quellen_1218 (host/innenQuellenJe.js) : les sources d'un intérieur lues à
// son ouverture, par domaine, seulement avec une vue du lecteur ; AUS = le même objet, rien n'est lu. DONNÉES INVENTÉES.
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { innenQuellenJe, innenStempel, JE_DOMAENE, INNEN_QUELLEN_SCHALTER } from "../innenQuellenJe.js";
import { innenLesen, innenQuellen, INNEN_MODULE } from "../innen.js";

const nurAus = (k) => k !== INNEN_QUELLEN_SCHALTER;          // tout AN sauf la clé de ce lot
const alleAn = () => true;
const kraftId = { domaene: "kraftstoff" };   // l'univers du domaine (un objet), comme le clic sur un objet
const ng = (r) => ((r && r.modell && r.modell.nichtGelesen) || []).map((x) => x.id);

describe("planspiel:innen_quellen_1218", () => {
  it("① AUS : le même objet, aucune lecture ; innenLesen = celui d'avant (jeLaden identité)", async () => {
    const spion = vi.fn(async () => ({}));
    const basis = { karte: {} };
    expect(await innenQuellenJe("kraftstoff", basis, { an: nurAus, rechte: ["fuel"], mod: { ANSICHTEN: ["fuel"] }, je: { kraftstoff: { leitstand: spion } } })).toBe(basis);
    expect(spion).not.toHaveBeenCalled();
    for (const profil of ["kraftstoff", "chefin", "einsatzleiter"]) {
      const o = { profil, heute: "2026-12-18", an: nurAus, quellen: { karte: {} } };
      const neu = await innenLesen(kraftId, o);
      const alt = await innenLesen(kraftId, { ...o, jeLaden: async (d, b) => b });
      expect(neu).toEqual(alt);
    }
    expect(innenStempel({ stand: { quellen: {} } }, { karte: {} })).toEqual({ stand: { quellen: {} } });
  });

  it("② AN + vue du lecteur : la lecture de l'écran est passée sous le nom du lecteur, avec son heure", async () => {
    const je = { kraftstoff: { leitstand: vi.fn(async () => ({ offen: [], belege: [] })), fahrzeuge: vi.fn(async () => [{ id: "f1", kennzeichen: "B-X 1" }]) } };
    const q = await innenQuellenJe("kraftstoff", { karte: {} }, { an: alleAn, rechte: ["fuel"], mod: { ANSICHTEN: ["fuel"] }, je, jetzt: () => "2026-12-19T09:00:00.000Z" });
    expect(je.kraftstoff.leitstand).toHaveBeenCalledTimes(1);
    expect(q.fahrzeuge).toEqual([{ id: "f1", kennzeichen: "B-X 1" }]);
    expect(q.quellenAm).toEqual({ leitstand: "2026-12-19T09:00:00.000Z", fahrzeuge: "2026-12-19T09:00:00.000Z" });
    const r = await innenLesen(kraftId, { profil: "kraftstoff", heute: "2026-12-18", an: alleAn, quellen: { karte: {} },
      jeLaden: (d, b, o) => innenQuellenJe(d, b, { ...o, je, jetzt: () => "2026-12-19T09:00:00.000Z" }) });
    expect(r.art).toBe("innen");
    expect(ng(r)).not.toContain("leitstand");
    expect(r.modell.stand.quellen.leitstand).toBe("gelesen");
    expect(r.modell.stand.gelesenAm).toEqual({ leitstand: "2026-12-19T09:00:00.000Z", fahrzeuge: "2026-12-19T09:00:00.000Z" });
  });

  it("③ AN sans vue du lecteur : rien n'est lu", async () => {
    const spion = vi.fn(async () => ({}));
    const basis = {};
    expect(await innenQuellenJe("kraftstoff", basis, { an: alleAn, rechte: ["material"], mod: { ANSICHTEN: ["fuel"] }, je: { kraftstoff: { leitstand: spion } } })).toBe(basis);
    expect(await innenQuellenJe("kraftstoff", basis, { an: alleAn, rechte: ["fuel"], mod: null, je: { kraftstoff: { leitstand: spion } } })).toBe(basis);
    expect(await innenQuellenJe("signale", basis, { an: alleAn, rechte: ["fuel"], mod: { ANSICHTEN: ["fuel"] } })).toBe(basis);
    expect(spion).not.toHaveBeenCalled();
  });

  it("④ lecture en échec, null ou { fehler } → source non posée → « nicht gelesen » (jamais 0)", async () => {
    const je = { kraftstoff: { leitstand: async () => { throw new Error("x"); }, fahrzeuge: async () => ({ fehler: "403" }) } };
    const q = await innenQuellenJe("kraftstoff", {}, { an: alleAn, rechte: ["fuel"], mod: { ANSICHTEN: ["fuel"] }, je });
    expect("leitstand" in q).toBe(false);
    expect("fahrzeuge" in q).toBe(false);
    expect(q.quellenAm).toEqual({});
    const r = await innenLesen(kraftId, { profil: "kraftstoff", heute: "2026-12-18", an: alleAn, quellen: {}, jeLaden: (d, b, o) => innenQuellenJe(d, b, { ...o, je }) });
    expect(ng(r)).toContain("leitstand");
    expect(r.modell.stand.quellen.leitstand).toBe("nicht gelesen");
    expect(r.modell.stand.gelesenAm).toBeUndefined();
  });

  it("⑤ par domaine : la source d'un domaine ne traverse pas vers un autre", async () => {
    const je = { fuhrpark: { uebersicht: async () => ({ fahrzeuge: [] }) }, material: { uebersicht: async () => ({ artikel: [] }) } };
    const m = await innenQuellenJe("material", {}, { an: alleAn, rechte: ["material"], mod: { ANSICHTEN: ["material"] }, je });
    expect(m.uebersicht).toEqual({ artikel: [] });
    const f = await innenQuellenJe("fuhrpark", {}, { an: alleAn, rechte: ["fzliste"], mod: { ANSICHTEN: ["fzliste"] }, je });
    expect(f.uebersicht).toEqual({ fahrzeuge: [] });
  });

  it("⑥ chaque nom lu est une source que le lecteur nomme (QUELLEN) ; chaque domaine a un lecteur", async () => {
    for (const [d, plan] of Object.entries(JE_DOMAENE)) {
      expect(typeof INNEN_MODULE[d], d).toBe("function");
      const mod = await INNEN_MODULE[d]();
      for (const n of Object.keys(plan)) expect(mod.QUELLEN, `${d}.${n}`).toContain(n);
      expect(Array.isArray(mod.ANSICHTEN) && mod.ANSICHTEN.length > 0, d).toBe(true);
    }
  });

  it("⑧ chaque lecture nommée existe : le module, le dépôt exporté, sa fonction de lecture", async () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../innenQuellenJe.js"), "utf8");
    const appels = [...src.matchAll(/import\("([^"]+)"\)\.then\(\(m\) => m\.(\w+)(\(\))?\.(\w+)\(/g)];
    expect(appels.length).toBe(11);   // 7 domaines, 11 lectures
    for (const [, chemin, dep, aufruf, fn] of appels) {
      const m = await import(path.resolve(__dirname, "..", chemin));
      const r = aufruf ? m[dep]() : m[dep];
      expect(typeof (r && r[fn]), `${chemin} ${dep}.${fn}`).toBe("function");
    }
  }, 60000);

  it("⑦ la source : aucune paie, aucune écriture ; innenQuellen inchangé (rien de plus posé)", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../innenQuellenJe.js"), "utf8");
    expect(src).not.toMatch(/import\([^)]*lohn|from "[^"]*lohn/);
    expect(src).not.toMatch(/\.(speichern|anlegen|setzen|loeschen|schreiben|update|insert|upsert)\(/);
    expect(Object.keys(innenQuellen({}))).toEqual(["profilNamen"]);
  });
});
