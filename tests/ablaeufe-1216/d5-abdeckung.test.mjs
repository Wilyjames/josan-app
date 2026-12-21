// DISSECTION-5 (16.12.2026) — banc docs-only : relit le code du périmètre D5 et exige que CHAQUE appel d'écriture
// trouvé (motifs de docs/ablaeufe-1216/dissection/d5-muster.mjs) figure dans D5.json, et que D5.json tienne debout
// (lignes existantes, Abläufe sur des gestes connus, un profil par pas, aucun nom de personne).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { treffer, d5Lesen, fehlende } from "../../docs/ablaeufe-1216/dissection/d5-pruefen.mjs";

const d5 = d5Lesen();
const t = treffer();

describe("DISSECTION-5", () => {
  it("le code contient des appels d'écriture (le scanner lit vraiment)", () => {
    expect(t.length).toBeGreaterThan(150);
  });
  it("chaque appel d'écriture trouvé par grep figure dans D5.json", () => {
    expect(fehlende(d5, t).map((h) => `${h.wo} ${h.t}`)).toEqual([]);
  });
  it("chaque ligne citée existe dans le code", () => {
    const tot = [];
    for (const w of [...d5.gestes.flatMap((g) => g.wo), ...d5.techniques.flatMap((x) => x.wo)]) {
      const i = w.lastIndexOf(":"); const f = w.slice(0, i); const n = Number(w.slice(i + 1));
      if (!fs.existsSync(f) || fs.readFileSync(f, "utf8").split("\n").length < n) tot.push(w);
    }
    expect(tot).toEqual([]);
  });
  it("les Abläufe n'enchaînent que des gestes du catalogue, chaque pas a un profil", () => {
    const ids = new Set(d5.gestes.map((g) => g.id));
    const faux = [];
    for (const a of d5.ablaeufe) for (const s of a.schritte) {
      if (!ids.has(s.geste) || !s.profil) faux.push(`${a.id}:${s.geste}`);
      for (const x of s.teile || []) if (!ids.has(x)) faux.push(`${a.id}:${x}`);
    }
    expect(faux).toEqual([]);
  });
  it("chaque geste porte un profil et la ligne de son droit", () => {
    expect(d5.gestes.filter((g) => !g.profil || !/:\d+/.test(g.recht)).map((g) => g.id)).toEqual([]);
  });
});
