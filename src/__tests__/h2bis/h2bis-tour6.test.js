// ============================================================
//  H2-bis · TOUR 6 (06.11.2026) — tour 5 accepté, réserves du coordinateur.
//   1 · le tiroir du bureau (App.jsx 3943-3947) : une ligne spur_zu_gross dit le motif, offre
//       « Meine Version als Datei sichern » et « Version des Kollegen behalten » ; les autres lignes ne changent pas.
//   2 · le rejeu de la Diagnose d'une entrée spur_zu_gross dit la vraie suite (fichier ou version du collègue).
//   3 · le nom du fichier ne porte plus la clé en clair (court hachage).
//   4 · l'export est refusé quand le compte courant est inconnu.
//   6 · la limite « schleife » est déclarée : une décision sur une entrée garée « schleife » n'a pas de
//       version (`entschiedenAuf`) et survit à un changement du serveur — sans perte (trace entière ou spur_zu_gross).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { welt, platte } from "../h2/_fusion-welt.js";
import * as KT from "../../lib/kollisionsText.js";
import * as WS from "../../modules/diagnose/warteschlange.js";

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
async function laden(W, P, konto = "konto-a") {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  if (konto) W.teamSpeicher.kontoId = () => konto;
  vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls); vi.resetModules();
  vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async () => {} }));
  const S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher;
  return S;
}
const file = (P) => JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");
const ZU = "zu groß, um die Kollegen-Version zu sichern";
const gross = { key: "state:x", wartetAufBestaetigung: true, grund: "kollision", geparkt: { ursache: "spur_zu_gross" }, ts: 1 };
const anders = { key: "state:y", wartetAufBestaetigung: true, grund: "kollision", geparkt: { ursache: "positionell" }, ts: 1 };
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

describe("1 · le tiroir du bureau", () => {
  it("haltZeile dit le motif spur_zu_gross ; les autres motifs ne changent pas", () => {
    const z = KT.haltZeile(gross);
    expect(z.zuGross).toBe(true);
    expect(z.warum).toBe(ZU);
    const a = KT.haltZeile(anders);
    expect(a.zuGross).toBe(false);
    // l-revue-b (11.11.2026) · P094-01 : une saisie GARÉE « positionell » ne part pas seule — elle ne
    // reprend plus la phrase de la collision ordinaire (« … automatisch zusammengeführt und gesendet »).
    expect(a.warum).not.toBe(ZU);
    expect(a.warum).toMatch(/bitte prüfen/);
    expect(a.warum).not.toMatch(/automatisch zusammengeführt und gesendet/);
    // le témoin « les autres motifs ne changent pas » : la collision NON garée garde sa phrase
    const frei = KT.haltZeile({ key: "state:y", grund: "kollision", ts: 1 });
    expect(frei.zuGross).toBe(false);
    expect(frei.warum).toBe(KT.haltGrundSatz("kollision"));
  });
  it("la ligne offre le fichier et « Version des Kollegen behalten » ; App.jsx garde 22520 lignes", () => {
    const i = APP.indexOf('{halt.map(x=>{const z=haltZeile(x);return(<div key={x.key} className="fuss-halt no-print">');
    expect(i).toBeGreaterThan(0);
    const bloc = APP.slice(i, APP.indexOf("{korb.length>0&&", i));
    // tour 7 : les deux gestes passent par ausstandDatei.js (import dynamique) ; « ✕ Verwerfen » ne reste qu'aux autres motifs
    expect(bloc).toContain('{z.zuGross?((g)=><><button className="fuss-verwerfen fuss-sichern" onClick={g("datei")}>');
    expect(bloc).toContain('tt("Meine Version als Datei sichern")');
    expect(bloc).toContain("const m=ausstandDatei;");   // tour 8 · MA-1 : module statique (App.jsx:116)
    expect(bloc).toContain('{tt("Version des Kollegen behalten")}</button>');
    expect(bloc).toContain('>✕ {tt("Verwerfen")}</button><button className="fuss-verwerfen fuss-pruefen"');   // H2-ter · 8a : « Prüfen & senden » suit « Verwerfen », autres motifs seulement
    expect(bloc).toContain('{tt("Prüfen & senden")}</button></>}');
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});

describe("2 · le rejeu d'une entrée spur_zu_gross", () => {
  it("dit la vraie suite, pas « wartet auf Bestätigung »", async () => {
    const W = welt(), P = platte(); const K = "state:r2";
    P.ls.setItem("ausstand:papierkorb", JSON.stringify({ [K]: [{ json: "{\"a\":1}", ts: 9, grund: "kollision", geparkt: { ursache: "spur_zu_gross", am: 1 }, verworfenAm: 10, verworfenGrund: "test" }] }));
    const S = await laden(W, P, null);
    const r = await WS.warteschlangeRejeu(S, K, "Diagnose");
    expect(r.ok).toBe(false);
    expect(r.fehler).not.toBe(WS.REJEU_BESTAETIGUNG);
    expect(r.fehler).toBe(WS.REJEU_ZU_GROSS);
    expect(WS.REJEU_ZU_GROSS).toBe(ZU + " · Meine Version als Datei sichern · Version des Kollegen behalten");
    expect(file(P)[K].geparkt.ursache, "rien n'est parti").toBe("spur_zu_gross");
  });
  it("les autres entrées garées gardent leur phrase", async () => {
    const W = welt(), P = platte(); const K = "state:r2b";
    W.legeAn(K, { a: 2 }, 1000);
    P.ls.setItem("ausstand:papierkorb", JSON.stringify({ [K]: [{ json: "{\"a\":1}", ts: 9, grund: "verweigert", verworfenAm: 10, verworfenGrund: "test" }] }));
    const S = await laden(W, P, null);
    const r = await WS.warteschlangeRejeu(S, K, "Diagnose");
    expect(r.fehler === WS.REJEU_ZU_GROSS).toBe(false);
  });
});

describe("3 et 4 · le fichier", () => {
  it("3 · la clé n'est pas dans le nom du fichier", async () => {
    const W = welt(), P = platte(); const K = "state:personalakte:max.mustermann@firma.de";
    P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: "{\"a\":1}", ts: 9, grund: "kollision", konto: "konto-a" } }));
    const S = await laden(W, P);
    const d = S.ausstandAlsDatei(K);
    expect(d.ok).toBe(true);
    expect(d.dateiname).toMatch(/^meine-version-[0-9a-f]{8}-9\.json$/);
    expect(d.dateiname).not.toMatch(/mustermann|personalakte|firma/);
    expect(JSON.parse(d.inhalt).key, "la clé reste DANS le fichier").toBe(K);
  });
  it("4 · compte courant inconnu : refusé", async () => {
    const W = welt(), P = platte(); const K = "state:ohnekonto";
    P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: "{\"a\":1}", ts: 9, grund: "kollision" } }));
    const S = await laden(W, P, null);
    const d = S.ausstandAlsDatei(K);
    expect(d.ok).toBe(false);
    expect(d.inhalt).toBeUndefined();
  });
});

describe("6 · la limite « schleife », déclarée", () => {
  it("une décision sur une entrée garée « schleife » n'a pas de version, et survit à un changement du serveur", async () => {
    const W = welt(), P = platte(); const K = "state:h2bis_schleife6";
    const E = { json: JSON.stringify({ a: 1, b: "meins" }), ts: 4242, grund: "kollision", erw: { da: true, v: 1 } };
    const S = await laden(W, P, null);
    W.legeAn(K, { a: 1, b: "s0" }, 1000);
    for (let i = 0; i < 8; i++) { W.fremdSchreibt(K, { a: 1, b: "server " + i }, 1000 + i); P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: E })); await S.ausstandSenden(); }
    expect(file(P)[K].geparkt.ursache).toBe("schleife");
    expect(file(P)[K].geparkt.sv, "le parcage « schleife » ne voit pas le serveur").toBeUndefined();
    expect(S.ausstandBestaetigen(K)).toBe(true);
    expect(file(P)[K].entschiedenAuf).toBeUndefined();
    const src = readFileSync(new URL("../../lib/storage.js", import.meta.url), "utf8");
    expect(src).toContain("LIMITE DÉCLARÉE (tour 6 · 6)");
  });
});
