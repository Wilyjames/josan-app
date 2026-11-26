// ============================================================
//  TAGESBERICHT · C4 — moins de cloches (client : vorratRuhe.js, les trois sentinelles, la TodoEcke).
//   ① clé AUS : useVorratRuhe → RUHE_LEER (le même tableau gelé, aucune requête) ; les filtres rendent LEUR ENTRÉE
//     (même objet) ; la TodoEcke garde ses Vorschläge (même liste)
//   ② (a) une famille au repos : seule la cloche AU GESTIONNAIRE sort ; jamais une cloche à une personne ;
//     les familles reconnues sont celles des vrais producteurs (texte de ereignisse.js / FuhrparkWaechter) ;
//     k97p R2 : le Tankbeleg (beleg_fehlt) ne se tait jamais ; k97p R3 : la Leitung se tait au palier TÜV de 30 jours SEUL
//   ③ (b) clé AN : les 5 familles qui doublent la file sortent des Vorschläge ; Rechnung et Kosten restent
//   ④ câblage : Material, Fuhrpark (avec le palier) et la TodoEcke passent par vorratRuhe.js ; Kraftstoff = hier (R2)
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const Z = vi.hoisted(() => ({ karte: {} }));
vi.mock("../../../lib/schalterKarte.js", async (original) => ({ ...(await original()), schalterAn: (k) => Z.karte[k] === "an" }));

import { RUHE_LEER, RUHE_FAMILIEN, VORSCHLAG_DOPPEL, ruheFamilie, ruheMeldungen, ruheEmpfaenger, RUHE_TUEV_STUFE, vorratRuheVorschlaege, useVorratRuhe } from "../vorratRuhe.js";
import { tagesberichtVorratRuheAn, VORRAT_RUHE_SCHALTER } from "../schalter.js";
import { FUHRPARK_GLOCKE_BUERO } from "../../fuhrpark/logic.js";

const AN = { "tagesbericht:modul": "an", "tagesbericht:vorrat": "an", [VORRAT_RUHE_SCHALTER]: "an" };
beforeEach(() => { Z.karte = {}; });
const KF = { id: "ks-beleg-mahnung:b1:14:kf", an: "dispo:kraftstoff" }, KF_MA = { id: "ks-beleg-mahnung:b1:14", an: "ma:m1" };
const RG = { id: "material-rg-faellig:a1:nord:2026-11-20:dispo", an: "dispo:material" }, RG_MA = { id: "material-rg-faellig:a1:nord:2026-11-20:ma:m1", an: "ma:m1" };
const DRAFTS = ["auto:ln:x", "auto:beleg:x", "auto:dok:x", "auto:anfrage:x", "auto:unbest:2026-11-23", "auto:re:x", "auto:kosten:x"].map((vorschlagKey) => ({ vorschlagKey }));

describe("① clé AUS = hier", () => {
  it("le hook rend RUHE_LEER sans requête ; les filtres rendent la même entrée ; Vorschläge inchangés", () => {
    const qc = new QueryClient(); const raus = [];
    function S() { raus.push(useVorratRuhe()); return null; }
    for (const k of [{}, { ...AN, [VORRAT_RUHE_SCHALTER]: "aus" }, { ...AN, "tagesbericht:vorrat": "aus" }]) {
      Z.karte = k;
      renderToStaticMarkup(<QueryClientProvider client={qc}><S /></QueryClientProvider>);
      expect(tagesberichtVorratRuheAn()).toBe(false);
      expect(vorratRuheVorschlaege(DRAFTS)).toBe(DRAFTS);
    }
    expect(raus.every((r) => r === RUHE_LEER)).toBe(true);
    expect(Object.isFrozen(RUHE_LEER) && RUHE_LEER.length === 0).toBe(true);
    expect(qc.getQueryCache().getAll().every((x) => x.state.fetchStatus === "idle" && x.state.data === undefined)).toBe(true);
    const m = [RG, RG_MA], e = [...FUHRPARK_GLOCKE_BUERO, "ma:m1"];
    expect(ruheMeldungen(m, RUHE_LEER)).toBe(m);
    expect(ruheEmpfaenger(e, RUHE_LEER, { stufe: 30 })).toBe(e);
  });
});

describe("② (a) la cloche au gestionnaire se tait, jamais celle à une personne", () => {
  it("familles reconnues ; Mitarbeiter jamais ; hors repos rien ne bouge", () => {
    expect(ruheFamilie(RG.id, RG.an)).toBe("material_rueckgabe_ueberfaellig");
    expect(ruheFamilie("fz-tuev:f1:2026-12-01:30:dispo:chefin", "dispo:chefin")).toBe("fahrzeug_tuev_laeuft_ab");
    for (const x of [KF, KF_MA, RG_MA, { id: "fz-tuev:f1:2026-12-01:30:ma:m1", an: "ma:m1" }, { id: "fz-tuev:f1:x:dispo:fuhrpark", an: "dispo:fuhrpark" }])
      expect(ruheFamilie(x.id, x.an), x.id).toBe(null);
    expect(ruheMeldungen([KF, KF_MA, RG, RG_MA], ["material_rueckgabe_ueberfaellig"])).toEqual([KF, KF_MA, RG_MA]);
    expect(ruheEmpfaenger([...FUHRPARK_GLOCKE_BUERO, "ma:m1"], ["fahrzeug_tuev_laeuft_ab"], { stufe: 30 })).toEqual(["dispo:fuhrpark", "ma:m1"]);
    expect(ruheEmpfaenger([...FUHRPARK_GLOCKE_BUERO], ["material_rueckgabe_ueberfaellig"], { stufe: 30 })).toEqual([...FUHRPARK_GLOCKE_BUERO]);
    expect(RUHE_FAMILIEN).toEqual(["material_rueckgabe_ueberfaellig", "fahrzeug_tuev_laeuft_ab"]);
  });
  it("k97p R2 : le Tankbeleg ne se tait jamais — ni la cloche :kf au gestionnaire, ni celle au MA, même « beleg_fehlt » au repos", () => {
    expect(RUHE_FAMILIEN).not.toContain("beleg_fehlt");
    expect(ruheFamilie(KF.id, KF.an)).toBe(null);
    const m = [KF, KF_MA];
    expect(ruheMeldungen(m, ["beleg_fehlt", "material_rueckgabe_ueberfaellig", "fahrzeug_tuev_laeuft_ab"])).toEqual(m);
  });
  it("k97p R3 : la Leitung se tait au palier de 30 jours SEUL — à 60, à 7 et expiré elle est prévenue", () => {
    const e = [...FUHRPARK_GLOCKE_BUERO, "ma:m1"], R = ["fahrzeug_tuev_laeuft_ab"];
    expect(RUHE_TUEV_STUFE).toBe(30);
    expect(ruheEmpfaenger(e, R, { stufe: 30 })).toEqual(["dispo:fuhrpark", "ma:m1"]);
    for (const o of [{ stufe: 60 }, { stufe: 7 }, { stufe: 7, abgelaufen: true }, { stufe: 30, abgelaufen: true }, {}])
      expect(ruheEmpfaenger(e, R, o), JSON.stringify(o)).toBe(e);
  });
  it("les formes reconnues sont celles des vrais producteurs", () => {
    const ev = fs.readFileSync("src/modules/notifications/ereignisse.js", "utf8");
    expect(ev).toMatch(/id: basis \+ ":dispo",\s*\n\s*an: "dispo:material"/);
    expect(ev).toContain('export const RUECKGABE_FAELLIG_PRAEFIX = "material-rg-faellig:";');
    expect(FUHRPARK_GLOCKE_BUERO).toContain("dispo:chefin");
    expect(fs.readFileSync("src/modules/fuhrpark/components/FuhrparkWaechter.jsx", "utf8")).toContain("const key = `fz-tuev:${f.id}");
  });
});

describe("③ (b) TodoEcke : clé AN", () => {
  it("les 5 familles qui doublent la file sortent ; Rechnung et Kosten restent", () => {
    Z.karte = AN;
    expect(tagesberichtVorratRuheAn()).toBe(true);
    expect(vorratRuheVorschlaege(DRAFTS).map((d) => d.vorschlagKey)).toEqual(["auto:re:x", "auto:kosten:x"]);
    expect(VORSCHLAG_DOPPEL).toHaveLength(5);
  });
});

describe("④ câblage", () => {
  const lies = (p) => fs.readFileSync(p, "utf8");
  it("Material, Fuhrpark, TodoEcke passent par vorratRuhe.js ; Kraftstoff n'y passe pas (k97p R2)", () => {
    const k = lies("src/modules/kraftstoff/components/KraftstoffWaechter.jsx");
    expect(k).not.toMatch(/vorratRuhe|ruheMeldungen|ruheSoll|useVorratRuhe/);
    const m = lies("src/modules/material/components/MaterialWaechter.jsx");
    expect(m).toContain("const notifs = ruheMeldungen(rueckgabeFaelligNotifikationen(offen, traegerVon), ruhe);");
    expect(m).toContain("mitarbeiter, weeks, ruhe]);");
    const f = lies("src/modules/fuhrpark/components/FuhrparkWaechter.jsx");
    expect(f).toContain("const empfaenger = ruheEmpfaenger(fuhrparkGlockeEmpfaenger(f, fp.protokolle, { abgelaufen }), ruhe, { stufe, abgelaufen });");
    expect(f).toContain("const ruhe = useVorratRuhe(); const fp = useMitRuhe(useFuhrpark(), ruhe);");
    expect(f).toContain("}, [fp.fahrzeuge, fp.protokolle, fp.geladen, tag]);");
    expect(lies("src/modules/todo/components/TodoEcke.jsx")).toContain("return neueVorschlaege(vorschlaegeFuer(vorratRuheVorschlaege(drafts), drole), todos || []);");
  });
});
