// ============================================================
//  BUGS-947 · L01 · JOSAN-V2-F02 — LE MOTIF OBLIGATOIRE N'ARRIVAIT PAS.
//
//  La boîte de storno exige un motif (`eingabe:{…,pflicht:true}`), le
//  recueille dans `r.text`… et appelait `setStatus(a.id,"storniert")`
//  sans lui. Or `setStatus=async(id,status,grund)` l'attend en troisième
//  argument : le motif était saisi devant l'utilisateur puis jeté, et le
//  journal gardait un storno sans raison.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("JOSAN-V2-F02 · le motif du storno voyage jusqu'a la porte", () => {
  it("setStatus prend bien un troisieme argument `grund`", () => {
    expect(APP).toContain("const setStatus=async(id,status,grund)=>{");
  });

  it("l'appel du bouton stornieren le passe, nettoye", () => {
    expect(APP).not.toContain('setStatus(a.id,"storniert");}}>{tt("→ stornieren")}</button>}');
    expect(APP).toContain('setStatus(a.id,"storniert",(r.text||"").trim());}}>{tt("→ stornieren")}</button>}');
  });

  it("le motif reste exige par la boite qui le recueille", () => {
    const i = APP.indexOf('okLabel:tt("Ja, stornieren")');
    expect(i).toBeGreaterThan(-1);
    // TRAIN 3 : la borne se derive — jusqu a la fermeture de l appel frage.
    expect(APP.slice(i, APP.indexOf("}});", i) + 4)).toContain("pflicht:true");
  });
});
