// ============================================================
//  30.10.2026 · K4-QCM-LUECKEN — Lücke 3 und 5 des Berichts K4-QCM-STAND.
//
//  Lücke 3 : Inhaber-QCM ① (27.10.2026) — « Verdienst € je Person » NUR für
//  master / chefin / lohn (`LOHN_JE_PERSON`). Drei Garden ließen die Beträge
//  OFFEN, solange kein Profil geladen war (`!drole || siehtLohnJePerson(drole)`).
//  Eine Liste weißer Rollen heißt : kein Profil, kein Betrag (dieselbe Doktrin
//  wie BILANZ_SECS und `schulungBetraege.js`). Die App reicht nie ein leeres
//  Profil durch (Dispo : `session.drole || KEIN_PROFIL`, Demo-Konten tragen
//  `drole`, die PIN-Tür ist seit R3.2 aus) — der leere Fall war nur der Banc.
//
//  Lücke 5 : `docs/W4-RECHTE-EINHEIT.md` nannte `akte` noch unter den
//  QM-Schreibbereichen ; `20261029144000_r33_qm_ohne_akte.sql` hat es entzogen.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { gehaltMaskieren } from "../modules/verlauf/lohnMaske.js";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const E = { aktion: "buero_kondition", vorher: JSON.stringify({ modus: "fix", fixgehalt: 2400 }),
  nachher: JSON.stringify({ modus: "fix", fixgehalt: 2600 }) };

describe("Lücke 3 · ohne Profil kein Betrag je Person", () => {
  for (const leer of ["", null, undefined, "   "]) {
    it(`Verlauf : Fixgehalt maskiert bei drole=${JSON.stringify(leer)}`, () => {
      const m = gehaltMaskieren(E, leer);
      expect(JSON.parse(m.vorher).fixgehalt).toBe("—");
      expect(JSON.parse(m.nachher).fixgehalt).toBe("—");
      expect(JSON.parse(m.nachher).modus, "die Zeile bleibt, nur der Betrag schweigt").toBe("fix");
    });
  }
  it("Verlauf : master sieht den Betrag weiter", () => {
    expect(gehaltMaskieren(E, "master")).toBe(E);
  });
  const STELLEN = [
    ["src/modules/lohn/components/BueroTab.jsx", "const euroJePerson = siehtLohnJePerson(drole);"],
    ["src/modules/zeitbefund/components/Zeiterfassung.jsx", "const euroJePerson = siehtLohnJePerson(eigeneRolle);"],
  ];
  for (const [p, garde] of STELLEN) {
    it(`${p} : die €-Garde ist geschlossen ohne Profil`, () => {
      const S = lies(p);
      expect(S).toContain(garde);
      expect(S).not.toMatch(/!\s*\w+\s*\|\|\s*siehtLohnJePerson\(/);
    });
  }
  it("lohnMaske.js : kein offener Zweig bei leerem Profil", () => {
    expect(lies("src/modules/verlauf/lohnMaske.js")).not.toMatch(/!\s*drole\s*\|\|\s*siehtLohnJePerson\(/);
  });
});

describe("Lücke 5 · W4-RECHTE-EINHEIT : QM schreibt nicht mehr in `akte`", () => {
  const DOC = lies("docs/W4-RECHTE-EINHEIT.md");
  it("die Liste der QM-Schreibbereiche nennt `akte` nicht mehr als Bereich", () => {
    const z = DOC.split("\n").find((l) => l.includes("QM schreibt in seinen Bereichen"));
    expect(z).toBeTruthy();
    const liste = z.slice(0, z.indexOf(" und `nachfassen`"));
    expect(liste).not.toContain("`akte`");
    expect(z).toContain("20261029144000_r33_qm_ohne_akte.sql");
  });
  it("kein « (QM hat es) » für `akte` mehr", () => {
    expect(DOC).not.toContain("über `akte` (QM hat es)");
  });
});
