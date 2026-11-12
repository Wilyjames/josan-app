// ============================================================
//  n°474 — « ERZEUGT AM 10:29 » : UN LIBELLÉ QUI PROMET UNE DATE ÉTAIT
//  FORMATÉ PAR UN FORMATEUR QUI L'OMET.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (constat VT2609
//  n°81). La maison avait DÉJÀ rencontré ce défaut le 13.09.2026 et l'avait
//  réparé dans son coin : la Statistik explique en commentaire que `tsLabel`
//  omet la date quand le dépôt est du jour même, et que le propriétaire avait lu
//  « Erzeugt am 10:29 » comme un 29 octobre. Mais la réparation du 13.09 a
//  RECOPIÉ le formateur à la main au lieu d'appeler celui de la maison, et le
//  tableau du Gate Sweep, lui, est resté sur `tsLabel` : deux cartouches
//  « Erzeugt am » y montraient l'heure seule tout au long du jour du tirage.
//
//  LE CORRECTIF n'ajoute aucun formateur. `berlinZeit` (lib/dates.js) est
//  l'autorité de la maison pour un horodatage ENTIER — jour, mois, année,
//  heure, fuseau de Berlin, « — » quand il n'y a rien à lire — et c'est déjà
//  elle qui signe le contrôle d'un document. Les deux cartouches du Gate Sweep
//  l'appellent, et la copie à la main de la Statistik disparaît.
//
//  `tsLabel` NE CHANGE PAS, et c'est délibéré : son raccourci est juste là où
//  il vit, à côté d'une ligne de liste ou d'un message, où le jour se lit dans
//  le contexte. Ce qui était faux n'est pas le formateur, c'est son emploi
//  sous un libellé qui promet une date.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { berlinZeit } from "../lib/dates.js";
import { tsLabel } from "../lib/format.js";

const RACINE = join(import.meta.dirname, "..", "..");
const lis = (p) => readFileSync(join(RACINE, p), "utf8");
const TAFEL = "src/modules/diagnose/components/GateSweepTafel.jsx";
const STATISTIK = "src/modules/statistik/components/StatistikBereich.jsx";

afterEach(() => { vi.useRealTimers(); });

describe("n°474 · un libellé qui promet une date en reçoit une", () => {
  it("① LE DÉFAUT, mesuré : le jour même, `tsLabel` ne rend que l'heure", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-12T08:29:00.000Z"));
    const heute = tsLabel("2026-10-12T08:29:00.000Z");
    expect(heute, "l'heure seule — « Erzeugt am 10:29 »").toMatch(/^\d{2}:\d{2}$/);
    expect(heute, "et pas un chiffre de jour").not.toMatch(/\d{2}\.\d{2}\.\d{4}/);
    // La veille, il rend bien la date : le raccourci ne vaut que pour le jour même.
    expect(tsLabel("2026-10-11T08:29:00.000Z")).toMatch(/^11\.10\.2026 /);
  });

  it("② l'autorité de la maison nomme toujours le jour, l'année et l'heure", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-12T08:29:00.000Z"));
    expect(berlinZeit("2026-10-12T08:29:00.000Z"), "le jour même aussi").toBe("12.10.2026, 10:29");
    expect(berlinZeit("2026-10-11T23:30:00.000Z"), "et le fuseau de Berlin, pas celui du lecteur")
      .toBe("12.10.2026, 01:30");
    expect(berlinZeit(null), "rien à lire se dit « — », pas « Invalid Date »").toBe("—");
    expect(berlinZeit("pas une date")).toBe("—");
  });

  it("③ les deux cartouches « Erzeugt am » du Gate Sweep passent par elle", () => {
    const src = lis(TAFEL);
    expect(src, "le formateur qui omet la date n'est plus importé ici")
      .not.toMatch(/import \{[^}]*tsLabel/);
    expect(src, "et le motif du changement se lit sur place").toContain("PAS `tsLabel` ICI");
    expect(src).toContain('import { berlinZeit } from "../../../lib/dates.js";');
    expect(src).toContain("const ts = (iso) => berlinZeit(iso);");
    // Les deux cartouches existent toujours, et elles emploient `ts`.
    const stellen = src.split('{tt("Erzeugt am")}').length - 1;
    expect(stellen, "deux cartouches, comme avant").toBe(2);
    for (const m of src.matchAll(/\{tt\("Erzeugt am"\)\} \{ts\(([^)]+)\)\}/g))
      expect(m[1], "l'horodatage du dépôt lu").toMatch(/erzeugtAm/);
  });

  it("④ la copie à la main de la Statistik a disparu, et le mot de 13.09 reste", () => {
    const src = lis(STATISTIK);
    expect(src).toContain('{agregatTs ? " (" + berlinZeit(agregatTs) + ")" : ""}');
    expect(src, "plus de formateur recopié")
      .not.toMatch(/toLocaleString\("de-DE",\s*\n?\s*\{ timeZone: BERLIN_TZ/);
    expect(src, "et le relevé du 13.09 reste lisible dans le code")
      .toContain("que le propriétaire a lu comme un 29 octobre");
  });

  it("⑤ `tsLabel` garde son raccourci là où il vit — rien ne lui est retiré", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-12T08:29:00.000Z"));
    expect(tsLabel("2026-10-12T08:29:00.000Z")).toMatch(/^\d{2}:\d{2}$/);
    expect(tsLabel(""), "rien ne rend rien").toBe("");
    // Et il reste employé là où le jour se lit dans le contexte (une ligne de
    // liste du Kraftstoff), sans libellé qui promette une date.
    const belege = lis("src/modules/kraftstoff/components/LeitstandBelege.jsx");
    expect(belege).toContain("tsLabel(");
    expect(belege, "aucun « Erzeugt am » ici").not.toContain('tt("Erzeugt am")');
  });
});
