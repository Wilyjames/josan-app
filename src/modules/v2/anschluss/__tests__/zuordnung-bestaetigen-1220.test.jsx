// 12.2 (§ « un rapprochement fondé sur un texte semblable reste proposé ») et 16.5 — lot c3/v2-zuordnung-bestaetigen-1220.
// Clé concept:v2_zuordnung_bestaetigen_1220 AUS = le dossier d'hier, à l'octet (gold = af681c95c5) ; AN = le bouton « Zuordnung bestätigen »,
// puis l'état après le geste (local, ce navigateur). Aucun nom, aucun motif, aucun montant.
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { echtStand } from "./_echtWelt.js";
import { alsProfil } from "./_rechte.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

vi.mock("../signale.js", async (orig) => {
  const m = await orig();
  return { ...m, v2Signale: (...a) => { const x = m.v2Signale(...a); const zb = globalThis.__ZB; return zb ? { ...x, dossiers: x.dossiers.map((d) => ({ ...d, zuBestaetigen: zb })) } : x; } };
});
const { SignalMarken } = await import("../SignalMarken.jsx");
const { zuordnungBestaetigen, zuordnungStandZuruecksetzen } = await import("../ZuordnungBestaetigen1220.jsx");
const { dossiersBilden, textVorschlaege, vorschlaegeFuerDossier, V2_ZUORDNUNG_BESTAETIGEN } = await import("../../propagation/dossier.js");
const { zuordnungFuer } = await import("../../propagation/sichtbarkeit.js");

alsProfil("chefin");
afterEach(() => { schalterLeserSetzen(null); globalThis.__ZB = undefined; zuordnungStandZuruecksetzen(); });
const GOLD = JSON.parse(readFileSync(new URL("./zuordnung-bestaetigen-1220.gold.json", import.meta.url), "utf8"));
const S = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const ZU = { "concept:v2_signal_zustaende_1218": "an" };
const mit = (k) => schalterLeserSetzen(() => k);
const html = (profil = "chefin") => r(h(SignalMarken, { stand: S(), engagementId: "KW51-2026|2|2", profil }));
const VS = [{ a: "ereignis:panne:fahrzeug:v1", b: "ereignis:panne:fahrzeug:v2", stand: "zu_bestaetigen", grund: "Nur ähnlicher Text — Zuordnung bitte bestätigen" }];
const filt = (s) => s.replace(/[0-9][0-9.,]*[\s]*(€|EUR|Std\.?|h)([^A-Za-z]|$)/g, "###$2");

describe("AUS : à l'octet", () => {
  it("clé absente : ni bouton ni bloc, même avec une proposition sous la main — sortie identique à af681c95c5", () => {
    mit({}); expect(html()).toBe(GOLD["{}"]);
    mit(ZU); globalThis.__ZB = VS; expect(html()).toBe(GOLD[JSON.stringify(ZU)]);   // Meine Signale allumé, notre clé non
    mit({ ...ZU, [V2_ZUORDNUNG_BESTAETIGEN]: "aus" }); expect(html()).toBe(GOLD[JSON.stringify(ZU)]);
  });
  it("dossiersBilden AUS : même tableau que sans la clé, aucun champ ajouté", () => {
    mit({}); const e = [{ typ: "nicht_verfuegbar", objektArt: "schicht", objektRef: "a", engagementIds: ["x"], segmente: [], kanal: "v2" }];
    const d = dossiersBilden({ ereignisse: e }); expect(d.dossiers.every((x) => !("zuBestaetigen" in x))).toBe(true);
  });
});

describe("AN : propositions du dossier", () => {
  it("dossiersBilden AN : zuBestaetigen par dossier (a ou b), deux dossiers voient la même proposition ; le reste identique", () => {
    const ev = (ref) => ({ typ: "nicht_verfuegbar", objektArt: "schicht", objektRef: ref, engagementIds: [ref], segmente: [], kanal: "v2", text: "Gleicher Text" });
    mit({}); const aus = dossiersBilden({ ereignisse: [ev("e1"), ev("e2")] });
    mit({ [V2_ZUORDNUNG_BESTAETIGEN]: "an" }); const an = dossiersBilden({ ereignisse: [ev("e1"), ev("e2")] });
    expect(an.vorschlaege).toEqual(aus.vorschlaege); expect(an.vorschlaege.length).toBe(1);
    expect(an.dossiers.map(({ zuBestaetigen, ...x }) => x)).toEqual(aus.dossiers);
    expect(an.dossiers.map((d) => d.zuBestaetigen.length)).toEqual([1, 1]);
    expect(vorschlaegeFuerDossier({ ursachen: [] }, an.vorschlaege)).toEqual([]);
    expect(textVorschlaege([])).toEqual([]);
  });
  it("sichtbarkeit : seulement la Leitung ; ni identifiant d'événement ni texte", () => {
    for (const p of ["chefin", "einsatzleiter", "teamleiter"]) expect(zuordnungFuer(VS, p).length).toBe(1);
    for (const p of ["statistiker", "fuhrpark", "lohn", ""]) expect(zuordnungFuer(VS, p)).toEqual([]);
    const z = zuordnungFuer(VS, "chefin")[0]; expect(Object.keys(z).sort()).toEqual(["grund", "schluessel"]);
    expect(JSON.stringify(z)).not.toMatch(/ereignis|fahrzeug|v1|v2/);
    expect(zuordnungFuer(VS, "chefin")[0].schluessel).toBe(zuordnungFuer([{ ...VS[0], a: VS[0].b, b: VS[0].a }], "chefin")[0].schluessel);
  });
});

describe("AN : le bouton et l'état après le geste", () => {
  it("bouton visible, puis « bestätigt » après le geste, pour ce profil seulement ; geste local, une seule fois", () => {
    mit({ ...ZU, [V2_ZUORDNUNG_BESTAETIGEN]: "an" }); globalThis.__ZB = VS;
    const vor = html();
    expect(vor).toContain('data-v2-zuordnung-zeile="zu_bestaetigen"'); expect(vor).toContain(">Zuordnung bestätigen</button>");
    expect(vor).toContain("Nur ähnlicher Text — Zuordnung bitte bestätigen"); expect(vor).not.toContain("disabled");
    const sk = zuordnungFuer(VS, "chefin")[0].schluessel;
    expect(zuordnungBestaetigen("chefin", sk, "2026-12-20T10:00:00.000Z")).toBe(true);
    expect(zuordnungBestaetigen("chefin", sk, "2026-12-20T11:00:00.000Z")).toBe(false);
    const nach = html();
    expect(nach).toContain('data-v2-zuordnung-zeile="bestaetigt"'); expect(nach).toContain("Zuordnung bestätigt ✓"); expect(nach).toContain("nur bei dir gemerkt");
    expect(nach).toMatch(/data-v2-zuordnung-knopf=""[^>]*disabled/);
    expect(nach.replace(/data-v2-zuordnung="".*?<\/div><\/div>/, "")).not.toContain("Zuordnung bestätigen<");
  });
  it("sans proposition : rien de plus que AUS ; un profil hors Leitung : rien", () => {
    mit({ ...ZU, [V2_ZUORDNUNG_BESTAETIGEN]: "an" }); globalThis.__ZB = [];
    expect(html()).toBe(GOLD[JSON.stringify(ZU)]);
  });
  it("aucun nom, motif ni montant dans la sortie AN", () => {
    mit({ ...ZU, [V2_ZUORDNUNG_BESTAETIGEN]: "an" }); globalThis.__ZB = VS;
    const x = filt(html()); expect(x).not.toMatch(/Krank|Urlaub|Lohn|€|EUR|ereignis:/i);
  });
});
