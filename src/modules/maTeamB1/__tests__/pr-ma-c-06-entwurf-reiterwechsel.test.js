// ============================================================
//  t-mateam · PR-ma-c-06 (M2.p-ma-c, MAJEUR) — le brouillon d'un fil de Team survit au changement d'onglet.
//  ① lu / écrit / effacé par fil (« team:entwurf:<fil> »), un fil n'écrase pas l'autre ; ② sans fil (Nur-Ansicht) ou sans
//  stockage : rien, sans erreur ; ③ les quatre fils (TeamFil, DispoFaden, groupe, SAKRA) gardent leur saisie par useTeamEntwurf,
//  avec la clé du fil, et SANS fil en Nur-Ansicht.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { entwurfLesen, entwurfSchreiben, ENTWURF_PRAEFIX } from "../teamEntwurf.js"; import { entwurfPerson } from "../entwurfPerson.js";

const fake = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

describe("PR-ma-c-06 · brouillon par fil", () => {
  it("① par fil", () => {
    const s = fake();
    entwurfSchreiben("konv:a", "Hallo", s); entwurfSchreiben("konv:b", "Servus", s);
    expect(entwurfLesen("konv:a", s)).toBe("Hallo"); expect(entwurfLesen("konv:b", s)).toBe("Servus");
    expect(s.m.has(ENTWURF_PRAEFIX + "konv:a")).toBe(true);
    entwurfSchreiben("konv:a", "   ", s); expect(entwurfLesen("konv:a", s)).toBe(""); expect(s.m.has(ENTWURF_PRAEFIX + "konv:a")).toBe(false);
  });
  it("② sans fil ou sans stockage : rien", () => {
    const s = fake(); entwurfSchreiben(null, "x", s); expect(s.m.size).toBe(0); expect(entwurfLesen(null, s)).toBe("");
    const kaputt = { getItem: () => { throw new Error("q"); }, setItem: () => { throw new Error("q"); }, removeItem: () => {} };
    expect(entwurfLesen("konv:a", kaputt)).toBe(""); expect(() => entwurfSchreiben("konv:a", "x", kaputt)).not.toThrow();
  });
  it("③ les quatre fils gardent leur saisie, sans fil en Nur-Ansicht", () => {
    expect(lies("../TeamFil.jsx")).toMatch(/useTeamEntwurf\(nurLesen \? null : "konv:" \+ aktiv\.konvId \+ entwurfPerson\(michId\), aktiv\.vorlage \|\| ""\)/);   /* AUDIT2-1113 (OUI M1 08:10Z) : la clé du fil + la personne sous EIN */ expect([entwurfPerson("ma-1", false), entwurfPerson("ma-1", true), entwurfPerson("", true)]).toEqual(["", ":ma-1", ""]);
    expect(lies("../DispoFaden.jsx")).toMatch(/useTeamEntwurf\(nurLesen \|\| !maId \? null : "dispo:" \+ maId\)/);
    const b2 = lies("../../maTeamB2/MaTeamUnterSchirm.jsx");
    expect(b2).toMatch(/useTeamEntwurf\(nurLesen \|\| !id \? null : "gruppe:" \+ id\)/);
    expect(b2).toMatch(/useTeamEntwurf\(nurLesen \|\| !meId \? null : "sakra:" \+ meId\)/);
    for (const q of [lies("../TeamFil.jsx"), lies("../DispoFaden.jsx"), b2]) expect(q).not.toMatch(/const \[(txt|text), set(Txt|Text)\] = useState\(/);
  });
});
