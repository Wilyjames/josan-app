// A61 (DOSSIER, 19.12.2026) — zwillingRegler/freigabe1216.js et zwillingRegler/stand.js lisent leurs clés par le lecteur
// PUR lib/schalterKarte.js au lieu de data/backendFlag.js (qui tire la paie). Preuve que la valeur lue est la même :
// la vraie carte de backendFlag (posée par _readFromFuerBank) est lue par les DEUX lecteurs, clé par clé, valeur par valeur ;
// même « an » strict ; et les trois fonctions des deux fichiers rendent ce que rendait backendFlag.schalterAn.
import { describe, it, expect, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { _readFromFuerBank, schalterAn as flagAn } from "../../../data/backendFlag.js";
import { schalterAn as karteAn } from "../../../lib/schalterKarte.js";
import { FREIGABE_SCHALTER, freigabeVorabAn } from "../freigabe1216.js";
import { VERTEILUNG_SCHALTER, verteilungAn, EINE_VERTEILUNG_SCHALTER, eineVerteilungAn } from "../stand.js";
import { paieSpur } from "../../v2/__tests__/_paieSpur.js";

const KLEINE = [[FREIGABE_SCHALTER, freigabeVorabAn], [VERTEILUNG_SCHALTER, verteilungAn], [EINE_VERTEILUNG_SCHALTER, eineVerteilungAn]];
const WERTE = [undefined, "an", "AN", "An", " an", "ein", "aus", "", true, 1, null, { an: true }];

afterAll(() => _readFromFuerBank(null));

describe("A61 — table AUS/AN sur les deux lecteurs", () => {
  it("carte absente (null) : tout AUS, partout", () => {
    _readFromFuerBank(null);
    for (const [k, f] of KLEINE) { expect(flagAn(k), k).toBe(false); expect(karteAn(k), k).toBe(false); expect(f(), k).toBe(false); }
  });
  it("chaque clé, chaque valeur : backendFlag.schalterAn = schalterKarte.schalterAn = la fonction du fichier", () => {
    for (const [k, f] of KLEINE) for (const v of WERTE) {
      _readFromFuerBank(v === undefined ? {} : { [k]: v });
      const erwartet = v === "an";   // « an » strict, rien d'autre
      expect(flagAn(k), `${k}=${JSON.stringify(v)}`).toBe(erwartet);
      expect(karteAn(k), `${k}=${JSON.stringify(v)}`).toBe(erwartet);
      expect(f(), `${k}=${JSON.stringify(v)}`).toBe(erwartet);
    }
  });
  it("les trois clés ensemble, toutes les combinaisons", () => {
    for (let m = 0; m < 8; m++) {
      const karte = Object.fromEntries(KLEINE.map(([k], i) => [k, m & (1 << i) ? "an" : "aus"]));
      _readFromFuerBank(karte);
      KLEINE.forEach(([k, f], i) => { const e = !!(m & (1 << i)); expect(flagAn(k)).toBe(e); expect(karteAn(k)).toBe(e); expect(f()).toBe(e); });
    }
  });
});

describe("A61 — ligne d'import seulement, et plus de paie", () => {
  const Z = join(process.cwd(), "src/modules/zwillingRegler");
  it("les deux fichiers importent le lecteur pur, plus backendFlag", () => {
    for (const f of ["freigabe1216.js", "stand.js"]) {
      const s = readFileSync(join(Z, f), "utf8");
      expect(s, f).toMatch(/^import \{ schalterAn \} from "\.\.\/\.\.\/lib\/schalterKarte\.js";/m);
      expect((s.match(/from\s+"[^"]+"/g) || []).filter((m) => /backendFlag/.test(m)), f).toEqual([]);
    }
  });
  it("traceur de paie : 0 pour freigabe1216.js et stand.js", () => {
    for (const f of ["freigabe1216.js", "stand.js"]) expect(paieSpur(join(Z, f)).paie, f).toEqual([]);
  });
});
