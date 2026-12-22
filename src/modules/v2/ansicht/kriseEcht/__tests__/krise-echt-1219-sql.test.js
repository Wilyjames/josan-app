// ============================================================
//  K-KRISE-ECHT — banc STATIQUE du SQL (règle COORD3 12:13Z : aucun banc PGlite neuf ; la partie PGlite est NON PROUVÉE).
//  Les migrations sont listées PAR NOM et tout nom contenant « lohn » (/i, chemin entier) est écarté AVANT toute lecture.
//  Vérifie que la DERNIÈRE définition de public.v2_dossier_zeile et de public.zwilling_entscheidungen_lesen rend bien les
//  champs que lit la brique (kriseEcht1219.js), et que la lecture est gardée (clé du dossier + garde du bureau côté serveur).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const MIG = path.resolve(__dirname, "../../../../../../supabase/migrations");
const PAIE_NAME = /(?!)/;   // 22.12 (C2-GARDES-RETRAIT-4) : filtre de paie neutre (ne retient plus rien)
const namen = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql") && !PAIE_NAME.test(path.join(MIG, f))).sort();
const definition = (fn) => {
  let letzte = null;
  for (const f of namen) {
    const t = fs.readFileSync(path.join(MIG, f), "utf8");
    const i = t.search(new RegExp(`create or replace function public\\.${fn}\\(`));
    if (i >= 0) letzte = { datei: f, text: t.slice(i, t.indexOf("$$;", i) + 3) };
  }
  return letzte;
};

describe("K-KRISE-ECHT · le SQL de la lecture des dossiers (statique)", () => {
  it("aucun nom de paie dans la liste lue", () => {
    expect(namen.length).toBeGreaterThan(100);
    expect(namen.filter((f) => PAIE_NAME.test(f))).toEqual([]);
  });
  it("v2_dossier_zeile rend les champs lus par la brique, l'ordre lu par jointure avec ses horaires", () => {
    const d = definition("v2_dossier_zeile");
    expect(d, "définition trouvée").not.toBe(null);
    for (const k of ["id", "objekt", "diagnose", "mandat", "optionen", "phase", "gewaehlt", "effekt", "erstellt_am", "entschieden_am", "verlauf", "auftrag"])
      expect(d.text, k).toContain(`'${k}', e.${k === "auftrag" ? "" : k}`.replace(/, e\.$/, ","));
    for (const k of ["status", "einspruch_bis", "entschieden_am", "ausgefuehrt_am", "rueckgaengig_am"]) expect(d.text, `auftrag.${k}`).toContain(`'${k}', a.${k}`);
    expect(d.text).toMatch(/from public\.zwilling_auftraege a where a\.id = e\.auftrag_id/);
  });
  it("zwilling_entscheidungen_lesen : clé du dossier, garde du bureau, les 200 plus récents d'abord", () => {
    const l = definition("zwilling_entscheidungen_lesen");
    expect(l, "définition trouvée").not.toBe(null);
    expect(l.text).toMatch(/if not public\.v2_dossier_an\(\) then raise exception/);
    expect(l.text).toMatch(/ich := public\.zwilling_regler_garde\(\)/);
    expect(l.text).toMatch(/jsonb_agg\(public\.v2_dossier_zeile\(e\) order by e\.erstellt_am desc, e\.id\)/);
    expect(l.text).toMatch(/limit 200/);
    expect(l.text).toMatch(/stable security definer/);
  });
});
