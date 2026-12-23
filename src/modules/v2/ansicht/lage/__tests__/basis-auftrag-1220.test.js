// ============================================================
//  BANC C3 n°70 (20.12.2026) — concept 19.1c, l.1482 : une commande est ferme seulement avec une référence client ou un besoin
//  confirmé ; ce qui est inféré du plan porte une étiquette (concept:v2_basis_auftrag_1220).
//  · clé AUS (absente, « aus », « AN », « true », …) : kennzahlen rend EXACTEMENT ce qu'il rendait ; la référence « avant » est
//    CALCULÉE ICI, dans le même processus (clé absente), et recoupée avec bedarfsDeckung (zeit/zahlen.js) ; identité de la chaîne (toBe) ;
//  · clé AN : « Grundlage: Wochenplan, nicht der Auftrag » ; jamais « Auftrag » seul ni « fest » (aucun Auftrag lu, Projekte interdit) ;
//    les autres lignes et toutes les valeurs restent identiques ; données absentes = « nicht gemessen », jamais 0 ;
//  · le module est pur : aucune écriture, aucun import de Projekte ni de paie. Données INVENTÉES, aucun nom.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { bedarfsDeckung } from "../../../zeit/zahlen.js";
import { kennzahlen } from "../modell.js";
import { V2_BASIS_AUFTRAG, basisAuftragAn, basisText, BASIS_ABGELEITET } from "../basisAuftrag1220.js";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein", "1"];
const AN = { [V2_BASIS_AUFTRAG]: "an" };
const ECHT = { "concept:v2_echte_daten_1217": "an" };

const H = 60;
const v = (id, posten, extra = {}) => ({
  id, zustand: "bereit", fehlend: [], quellen: { Wochenplan: "gelesen", Stammdaten: "gelesen" },
  segment: { von: 0, bis: 8 * H }, detail: { teams: [{ team: "T", posten }] }, ...extra,
});
const fest = { funktion: "A", fest: true }, leer = { funktion: "B", fest: false };
const FAELLE = { leer: [], voll: [v("a", [fest, fest])], luecke: [v("b", [fest, leer])], gemischt: [v("a", [fest]), v("b", [fest, leer])] };
const bedarf = (k) => k.find((x) => x.key === "bedarf");

describe("la clé", () => {
  it("concept:v2_basis_auftrag_1220 : seulement « an » ; fiche et ligne du plan présentes", () => {
    expect(V2_BASIS_AUFTRAG).toBe("concept:v2_basis_auftrag_1220");
    for (const w of AUS_WERTE) { karte({ [V2_BASIS_AUFTRAG]: w }); expect(basisAuftragAn()).toBe(false); }
    karte(AN); expect(basisAuftragAn()).toBe(true);
    expect(fs.existsSync(path.resolve(process.cwd(), "docs/schalter/concept-v2-basis-auftrag-1220.md"))).toBe(true);
    expect(lies("src/modules/v2/pilot/plan.js")).toContain('key: "concept:v2_basis_auftrag_1220"');
  });
});

describe("clé AUS : identique à l'octet", () => {
  it("basisText rend son argument, la MÊME chaîne, quelle que soit la valeur de la clé", () => {
    for (const w of AUS_WERTE) { karte({ [V2_BASIS_AUFTRAG]: w }); expect(basisText("Basis Plan")).toBe("Basis Plan"); expect(basisText("Auftrag")).toBe("Auftrag"); expect(basisText("")).toBe(""); }
    karte({}); expect(basisText("Basis Plan")).toBe("Basis Plan");
  });
  for (const echt of [false, true]) for (const [nom, vd] of Object.entries(FAELLE)) {
    it(`kennzahlen(${nom}) · echte_daten ${echt ? "AN" : "AUS"} : le résultat de chaque valeur AUS = la référence (clé absente), calculée ici`, () => {
      karte(echt ? ECHT : {}); const ref = kennzahlen(vd);
      for (const w of AUS_WERTE) { karte({ ...(echt ? ECHT : {}), [V2_BASIS_AUFTRAG]: w }); expect(kennzahlen(vd)).toEqual(ref); }
      expect(bedarf(ref).basis).toBe("Basis Plan");   // l'étiquette d'avant, mot pour mot
      if (vd.length) { const gesamt = vd.length * 8; expect(bedarf(ref).basis).toBe(bedarfsDeckung({ zugeteiltZulaessig: 0, festBestellt: gesamt, quelleUnabhaengig: false }).basis); }
    });
  }
});

describe("clé AN : l'étiquette dit que la base est le plan, pas l'Auftrag", () => {
  for (const echt of [false, true]) for (const [nom, vd] of Object.entries(FAELLE)) {
    it(`kennzahlen(${nom}) · echte_daten ${echt ? "AN" : "AUS"} : seule la basis de Bedarfsdeckung change`, () => {
      karte(echt ? ECHT : {}); const aus = kennzahlen(vd);
      karte({ ...(echt ? ECHT : {}), ...AN }); const an = kennzahlen(vd);
      expect(bedarf(an).basis).toBe(BASIS_ABGELEITET);
      expect(BASIS_ABGELEITET).toBe("Grundlage: Wochenplan, nicht der Auftrag");   // LAGE KLAR 23.12 : le même fait, en mots clairs
      expect(an.map((x) => ({ ...x, basis: x.key === "bedarf" ? null : x.basis }))).toEqual(aus.map((x) => ({ ...x, basis: x.key === "bedarf" ? null : x.basis })));
      expect(bedarf(an).wert).toBe(bedarf(aus).wert);
    });
  }
  it("sans donnée : « nicht gemessen », jamais 0 ; et jamais « Auftrag » seul ni « fest » comme base (aucun Auftrag lu)", () => {
    karte({ ...ECHT, ...AN });
    for (const vd of Object.values(FAELLE)) { const b = bedarf(kennzahlen(vd)); expect(b.basis).not.toBe("Auftrag"); expect(b.basis).not.toMatch(/\bfest\b|bestätigt|Kundenreferenz/i); expect(b.basis).toMatch(/Wochenplan, nicht der Auftrag/); }
    expect(bedarf(kennzahlen([])).wert).toBe("nicht gemessen");
    expect(basisText("Auftrag")).toBe("Auftrag");   // une base déjà « Auftrag » (lecteur futur) n'est pas réécrite
  });
  it("aucun montant, aucun id, aucune ville dans l'étiquette", () => {
    expect(BASIS_ABGELEITET).not.toMatch(/€|\d|Lohn|Projekt|Abwesen/);
  });
});

describe("garde source : pur, sans Projekte ni paie, sans écriture, sans ligne ajoutée à l'hôte", () => {
  it("basisAuftrag1220.js : un seul import (le lecteur de clés), aucune I/O ; modell.js : 164 lignes, 1 import, 2 usages", () => {
    const s = lies("src/modules/v2/ansicht/lage/basisAuftrag1220.js");
    const code = s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
    expect([...code.matchAll(/^import .* from "(.+)";/gm)].map((m) => m[1])).toEqual(["../../../../lib/schalterKarte.js"]);
    expect(code).not.toMatch(/fetch|supabase|insert|upsert|update\(|delete\(|writeFile|localStorage|Date\.now|new Date/);
    expect(code).not.toMatch(/projekte|[Ll]ohn|woche/);
    const m = lies("src/modules/v2/ansicht/lage/modell.js").split("\n");
    expect(m.length).toBe(165);   // 164 lignes + le saut final
    expect(m.filter((l) => /basisAuftrag1220/.test(l))).toHaveLength(1);
    expect(m.filter((l) => /basisText\(/.test(l))).toHaveLength(2);
  });
});
