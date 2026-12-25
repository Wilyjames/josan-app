// ============================================================
//  C2-NICHT-GELESEN P2 (22.12.2026) — fix:v2_tafel_bestaetigung_lage_1221 : la ligne « Bestätigung des Plans » de la Tafel
//  lit les Schichten que la Lage lit déjà (résultat de l'hôte, `einsaetze[].stufen[3]`).
//  ① AUS (clé ou echte_daten) : null → la ligne reste « nicht gelesen » ; tafelBild sans `schichten` = l'objet d'hier.
//  ② AN : les Schichten planifiées → Zähler / Nenner / quote mesurés ; même règle que lage/modell.js#offeneSchichten.
//  ③ porte de confirmation non chargée (fix:v2_bestaetigt_ungelesen_1219 AN, appTor sans bestaetigungsTorGeladen) → null :
//     « nicht gelesen », jamais 100 % ni 0 ; aucune Schicht planifiée lue → liste vide, lue et vide (jamais inventée).
//  ④ l'hôte : tafelDazu(el) sans 2e argument = comme hier ; V2Tafel rendu AUS = rendu sans `lage`.
//  Données INVENTÉES, aucune I/O, aucun nom, aucun montant.
// ============================================================
import { vorMa3Tafel, vorMa3Zeilen } from "../../../../../__tests__/_ma3-nicht-gelesen-1223.js"; import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { appTorSetzen, _appTorLeeren } from "../../../kern/appTor.js";
import { tafelSchichtenAusLage, bestaetigungTafelBild, TAFEL_BESTAETIGUNG_SCHALTER } from "../bestaetigungLage1221.js";
import { tafelBild } from "../../tafel/tafelWelt.js";
import { offeneSchichten } from "../../lage/modell.js";

const ECHT = "concept:v2_echte_daten_1217";
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); try { _appTorLeeren(); } catch { /* */ } });

const LAGE = { kette: { glieder: [{ nr: 3, gemessen: true, wirksam: 7.5 }] }, einsaetze: [
  { sid: "s1", iso: "2026-12-21", stunden: 7.5, baustelle: "Ort A", geplant: true, stufen: { 2: true, 3: true } },
  { sid: "s2", iso: "2026-12-22", stunden: 8, baustelle: "Ort B", geplant: true, stufen: { 2: true, 3: false } },
  { sid: "s3", iso: "2026-12-23", stunden: 6, baustelle: "Ort C", geplant: true, stufen: { 2: true } },
  { sid: "s4", iso: "2026-12-23", stunden: 4, baustelle: "Ort D", geplant: false, stufen: {} },
] };
const zeile = (bild, k) => bild.zeilen.find((z) => z.key === k);
const QUELLE = (extra = {}) => ({ verdikte: [], kopie: false, jetzt: 29e6, stand: "22.12.2026", quellen: {}, gelesenAm: 29e6, ...extra });

describe("① AUS : rien ne change", () => {
  it("clé absente, ou sans echte_daten : null", () => {
    karte({ [ECHT]: "an" }); expect(tafelSchichtenAusLage(LAGE)).toBeNull();
    karte({ [TAFEL_BESTAETIGUNG_SCHALTER]: "an" }); expect(tafelSchichtenAusLage(LAGE)).toBeNull();
  });
  it("tafelBild sans `schichten` : « Bestätigung des Plans » nicht gelesen, comme hier", () => {
    karte({});
    const b = tafelBild(QUELLE());
    expect(zeile(b, "bestaetigung").zustand).toBe("nicht_gelesen");
    expect(JSON.stringify(tafelBild(QUELLE({ schichten: undefined })))).toBe(JSON.stringify(b));
  });
});

describe("② AN : la ligne est mesurée avec les Schichten de la Lage", () => {
  it("geplant seulement ; bestätigt = stufen[3] ; mêmes heures que offeneSchichten", () => {
    karte({ [ECHT]: "an", [TAFEL_BESTAETIGUNG_SCHALTER]: "an" });
    const s = tafelSchichtenAusLage(LAGE);
    expect(s).toHaveLength(3);
    expect(s.filter((x) => x.bestaetigt).map((x) => x.stunden)).toEqual([7.5]);
    expect(s.every((x) => Number.isFinite(x.beginn))).toBe(true);
    const z = zeile(tafelBild(QUELLE({ schichten: s })), "bestaetigung");
    expect(z.zustand).toBe("gemessen");
    expect(z.zaehler).toMatch(/7,5/);
    expect(z.nenner).toMatch(/21,5/);
    expect(JSON.stringify(z)).not.toMatch(/nicht gelesen/);
    // la Lage dit la même chose (gesamt) pour le même résultat
    expect(offeneSchichten(LAGE.einsaetze, { heute: "2026-12-22" }).gesamt).toBe("34,9 %");
    expect(z.quote).toBe("34,9 %");
  });
});

describe("②b tafelWelt : `schichten` posée par V2Tafel remplace la seule ligne « bestaetigung »", () => {
  it("AN : seule cette ligne change (mêmes options), l'axe ne dit plus « Quelle nicht gelesen »", () => {
    karte({ [ECHT]: "an", [TAFEL_BESTAETIGUNG_SCHALTER]: "an" });
    const s = tafelSchichtenAusLage(LAGE);
    for (const opt of [{ luecke: false }, { luecke: true, umfang54: true }, { luecke: false, quellenFrische: true }]) {
      const alt = tafelBild(QUELLE(), opt), neu = tafelBild(QUELLE({ schichten: s }), opt);
      expect(neu.zeilen.map((z) => z.key)).toEqual(alt.zeilen.map((z) => z.key));
      neu.zeilen.forEach((z, i) => { if (z.key !== "bestaetigung") expect(z).toEqual(alt.zeilen[i]); });
      expect(zeile(neu, "bestaetigung").quote).toBe("34,9 %");
      expect(neu.achsen.find((a) => a.key === "bestaetigung").text).not.toMatch(/Quelle nicht gelesen/);
      expect(neu.quellen).toEqual(alt.quellen);
    }
  });
});

describe("②c useTafelZusatz : la Tafel recalculée avec les options de la porte (quelle.tafelOptionen)", () => {
  it("AN : = tafelBild(quelle + schichten, options de la porte) ; AUS / copie / sans Lage : null", () => {
    karte({ [ECHT]: "an", [TAFEL_BESTAETIGUNG_SCHALTER]: "an" });
    for (const opt of [{ luecke: false }, { luecke: true, umfang54: true }, { luecke: false, quellenFrische: true }]) {
      const q = { ...QUELLE(), tafelOptionen: opt };
      const neu = bestaetigungTafelBild(q, LAGE);
      expect(neu).toEqual(tafelBild(QUELLE({ schichten: tafelSchichtenAusLage(LAGE) }), opt));
      expect(zeile(neu, "bestaetigung").quote).toBe("34,9 %");
    }
    expect(bestaetigungTafelBild({ ...QUELLE(), kopie: true }, LAGE)).toBeNull();
    expect(bestaetigungTafelBild(QUELLE(), null)).toBeNull();
    karte({ [ECHT]: "an" }); expect(bestaetigungTafelBild(QUELLE(), LAGE)).toBeNull();
  });
});

describe("③ jamais un faux chiffre", () => {
  it("porte de confirmation non chargée (fix:v2_bestaetigt_ungelesen_1219 AN) → null : « nicht gelesen »", () => {
    karte({ [ECHT]: "an", [TAFEL_BESTAETIGUNG_SCHALTER]: "an", "fix:v2_bestaetigt_ungelesen_1219": "an" });
    appTorSetzen({});
    expect(tafelSchichtenAusLage(LAGE)).toBeNull();
    appTorSetzen({ bestaetigungsTorGeladen: true });
    expect(tafelSchichtenAusLage(LAGE)).toHaveLength(3);
  });
  it("sans résultat d'hôte ou sans einsaetze → null ; aucune Schicht planifiée → [] (lu et vide)", () => {
    karte({ [ECHT]: "an", [TAFEL_BESTAETIGUNG_SCHALTER]: "an" });
    expect(tafelSchichtenAusLage(null)).toBeNull();
    expect(tafelSchichtenAusLage({ kette: null, einsaetze: null })).toBeNull();
    expect(tafelSchichtenAusLage({ einsaetze: [LAGE.einsaetze[3]] })).toEqual([]);
  });
});

describe("④ le relais Lage → Tafel", () => {
  it("AUS : rien gardé (null) ; AN : le résultat gardé, même objet → rien de nouveau", async () => {
    const { lageFuerTafelMelden, _lageFuerTafel, _relaisLeeren } = await import("../relais.js");
    _relaisLeeren();
    karte({ [ECHT]: "an" }); lageFuerTafelMelden(LAGE); expect(_lageFuerTafel()).toBeNull();
    karte({ [ECHT]: "an", [TAFEL_BESTAETIGUNG_SCHALTER]: "an" }); lageFuerTafelMelden(LAGE); expect(_lageFuerTafel()).toBe(LAGE);
    lageFuerTafelMelden(null); expect(_lageFuerTafel()).toBeNull();
    _relaisLeeren();
  });
  it("hôtes épinglés : V2Tafel.jsx, tafelWelt.js, V2LageVoll.jsx — même nombre de lignes, lignes COMPLÉTÉES seulement ; TafelZusatz.jsx intact", () => {
    const fs = require("node:fs"), path = require("node:path"), { execFileSync } = require("node:child_process");
    const W = path.resolve(__dirname, "../../../../../..");
    for (const p of ["src/modules/v2/ansicht/tafel/V2Tafel.jsx", "src/modules/v2/ansicht/tafel/tafelWelt.js", "src/modules/v2/ansicht/lage/V2LageVoll.jsx"]) {
      const neu = vorMa3Zeilen(p, fs.readFileSync(path.join(W, p), "utf8")).split("\n").map(vorMa3Tafel);
      const alt = execFileSync("git", ["show", `36289ec2303:${p}`], { cwd: W }).toString("utf8").split("\n");
      expect(neu.length, p).toBe(alt.length);
      // P7 (fix:v2_lage_horizont_1221) : DEUX lignes de V2LageVoll.jsx, nommées, changées en place ; toute autre ligne changée → rouge
      const p7 = (i) => p.endsWith("V2LageVoll.jsx") && ((/^ {2}const leiste = useMemo/.test(alt[i]) && /useLeisteHorizont\(leiste0,/.test(neu[i])) || (/role="listitem" data-key=\{h\.key\}/.test(alt[i]) && neu[i].replace("h.zeile ? tt(h.zeile) : ", "") === alt[i]));
      let n7 = 0;
      for (let i = 0; i < neu.length; i++) { if (neu[i] === alt[i] || /return <TafelAnsicht bild=/.test(alt[i])) continue; if (neu[i].replace("useLaufRuhig(useAppStand(), heuteIso())", "useAppStand()") === alt[i]) continue;   // C2-VITESSE (perf:app_tempo_1223) : la ligne nommée de `stand` (AUS : le même objet)
        if (neu[i].replace('q.ungelesen === "Stammdaten" ? "Einsätze nicht beurteilt: Die Mitarbeiter sind gerade nicht geladen." : ', "") === alt[i]) continue;   // C4 (23.12) : ein Satz mehr, wenn die Stammdaten nicht gelesen sind
        if (neu[i].replace('e.rolleTitel || "Offene Rolle"', '"Offene Rolle"') === alt[i]) continue;   // A1 (24.12) : fehlt Material, steht « Material fehlt » statt « Offene Rolle »
        if (/verdikteOhneAbwesende/.test(neu[i]) && neu[i].replace("lageWidersprueche, verdikteOhneAbwesende }", "lageWidersprueche }").replace("verdikteOhneAbwesende(l.verdikte, w)", "l.verdikte").startsWith(alt[i])) continue;   // 25.12 : une Schicht dont une personne est absente est « nicht möglich » (464c3d63a89)
        if (p7(i)) { n7 += 1; continue; } expect(neu[i].startsWith(alt[i]), `${p}:${i + 1}`).toBe(true); }
      expect(n7, p).toBe(p.endsWith("V2LageVoll.jsx") ? 2 : 0);
    }
  });
});
