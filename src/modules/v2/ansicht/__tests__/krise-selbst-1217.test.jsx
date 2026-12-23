// ============================================================
//  V2 · ÉCRANS · Krise A·B·C et Selbstständigkeit (plan 1217, fenêtre V2).
//  Krise : 4 événements, 32/48 Std., 2 équipes complètes, plans P0/P1/P2, repli P0, lit « zu bestätigen » avec la recherche
//    (Josan ne réserve jamais) ; outils Unterkunft chargés seulement au clic (aucun import statique de entscheidung.js).
//  Selbstständigkeit : domaines réels, exécutions du jour par la trace, « beantwortet » / « geschlossen » « nicht gemessen »,
//    Stopp = niveau 1 du domaine par la porte existante, Wieder starten = la valeur d'avant ; Geschäftsführung seule ;
//    Lohn et Geld · Lexoffice exclus, sans Stopp. Clés AUS : rien rendu, rien lu. Données INVENTÉES.
// ============================================================
import { ohneRechte1223 } from "../../../zwillingRegler/etape7/__tests__/_rechte1223.js";   // RECHTE-1223 : deux lignes nommées
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { kriseBild, EREIGNISSE } from "../krise.js";
import { selbstZeilen, heuteJeBereich, stoppGeste, STOPP_STUFE } from "../selbst.js";
import { V2_ECRAN_KRISE, V2_ECRAN_SELBST } from "../schalter.js";
import { V2Krise } from "../V2Krise.jsx";
import { V2Selbst } from "../V2Selbst.jsx";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => schalterLeserSetzen(null));
const AUS = [[undefined], ["aus"], ["AN"], ["true"], [""], ["ein"]];

describe("Krise A · B · C", () => {
  const k = kriseBild();
  it("4 événements ; 32 Std. fermes, 48 avec C, 2 équipes complètes au plus", () => {
    expect(k.ereignisse).toEqual(EREIGNISSE.map((e) => ({ ...e })));
    expect(k.bedeutung).toEqual([{ was: "Fest (A + B)", wert: "32 Std." }, { was: "Mit C", wert: "48 Std." }, { was: "Ohne Verstärkung höchstens", wert: "2 vollständige Teams" }]);
    expect(k.bedeutungSatz).not.toMatch(/\.\./);
  });
  it("le lit de C : « zu bestätigen », 1 von 2, une recherche humaine, Josan ne réserve pas", () => {
    expect(k.bett.zustand).toBe("zu_bestaetigen");
    expect(k.bett.satz).toBe("1 von 2 Betten belegt. Für 1 Person fehlt 1 Nacht.");
    expect(k.bett.suche).toMatchObject({ anreise: "2026-12-15", abreise: "2026-12-16", naechte: 1, personen: 1, bucht: false });
  });
  it("plans : P1 par défaut, P0 et P2 sur demande ; repli P0 dit", () => {
    expect(k.plan.id).toBe("P1");
    expect(kriseBild("P0").plan.stunden).toBe("32 Std.");
    expect(kriseBild("P2").plan.teams).toContain("B: R-B + E-B");
    expect(k.rueckfall).toMatch(/^P0 · A und B halten, C absagen/);
  });
  it.each(AUS)("clé %s : rien", (v) => { schalterLeserSetzen(() => (v === undefined ? {} : { [V2_ECRAN_KRISE]: v })); expect(r(h(V2Krise))).toBe(""); });
  it("AN : Simulation, Kopie, neu · V2, Booking / Airbnb / Suchfiche, « Josan bucht nie selbst »", () => {
    schalterLeserSetzen(() => ({ [V2_ECRAN_KRISE]: "an" }));
    const html = r(h(V2Krise));
    for (const t of ["Simulation · keine Änderungen am Einsatzplan", "neu · V2", "Was passiert ist", "Was das bedeutet", "Drei Pläne", "Booking", "Airbnb", "Suchfiche kopieren", "Josan bucht nie selbst."]) expect(html).toContain(t);
    expect(html).not.toMatch(/https?:\/\//);   // aucun lien externe tant qu'on n'a pas cliqué
  });
  it("entscheidung.js n'est chargé qu'au clic (import dynamique), jamais en statique", () => {
    const s = lies("src/modules/v2/ansicht/V2Krise.jsx");
    expect(s).not.toMatch(/^import .*entscheidung\.js/m);
    expect(s).not.toMatch(/entscheidung\.js["']\s*\)/);   // A61 (C) : plus d'import() non plus — la V2 n'atteint plus roles → paie
    expect(s).toMatch(/const oeffnen = async[^\n]*\n\s*const m = await werkzeuge\(\);/);   // chargé au clic seulement
    expect(s).toContain('appTorTeil("unterkunft")');   // par la porte kern/appTor.js…
    expect(lies("src/supabase.js")).toContain('unterkunft: () => import("./modules/unterkunft/entscheidung.js")');   // …déposée hors V2, à la demande
  });
});

const D = { global: 3, darf: true, bereiche: [
  { bereich: "planung", stufe: null, wirksam: 3 }, { bereich: "terrain", stufe: 4, wirksam: 4 }, { bereich: "geld", stufe: 1, wirksam: 1 },
  { bereich: "kommunikation", stufe: 1, wirksam: 1 }, { bereich: "ablaeufe", stufe: null, wirksam: 3 }, { bereich: "leistung", stufe: null, wirksam: 3 },
] };
const HEUTE = { automatisch_heute: 3, alle: { terrain: 44, geld: 0, kommunikation: 2, planung: 1 } };

describe("Selbstständigkeit · le modèle", () => {
  it("exécutions du jour par domaine depuis la trace ; rien de lu : rien", () => {
    expect(heuteJeBereich(HEUTE)).toEqual({ ablaeufe: 3, terrain: 44, kommunikation: 2, planung: 1 });
    expect(heuteJeBereich(null)).toEqual({});
    expect(heuteJeBereich({ fehler: true })).toEqual({});
  });
  it("lignes : Geld n'est pas une ligne à Stopp (exclu) ; beantwortet / geschlossen « nicht gemessen » ; non lu = null, jamais 0", () => {
    const m = selbstZeilen(D, HEUTE);
    expect(m.zeilen.map((z) => z.bereich)).toEqual(["planung", "terrain", "kommunikation", "ablaeufe", "leistung"]);
    expect(m.zeilen.find((z) => z.bereich === "terrain")).toMatchObject({ wirksam: 4, losgeschickt: 44, beantwortet: null, geschlossen: null, gestoppt: false });
    expect(m.zeilen.find((z) => z.bereich === "leistung").losgeschickt).toBeNull();
    expect(m.zeilen.find((z) => z.bereich === "kommunikation").gestoppt).toBe(true);
    expect(m.ausgeschlossen.map((x) => x.key)).toEqual(["lohn", "geld"]);
    expect(selbstZeilen({ fehler: true })).toBeNull();
  });
  it("Stopp = niveau 1 et l'on garde la valeur d'avant ; Wieder starten la rend (sinon « wie überall »)", () => {
    const z = selbstZeilen(D, HEUTE).zeilen.find((x) => x.bereich === "terrain");
    expect(stoppGeste(z)).toEqual({ stufe: STOPP_STUFE, bereich: "terrain", vorher: 4 });
    const k = selbstZeilen(D, HEUTE).zeilen.find((x) => x.bereich === "kommunikation");
    expect(stoppGeste(k, 3)).toEqual({ stufe: 3, bereich: "kommunikation" });
    expect(stoppGeste(k)).toEqual({ stufe: null, bereich: "kommunikation" });
  });
});

describe("Selbstständigkeit · l'écran", () => {
  it.each(AUS)("clé %s : rien rendu, rien lu", (v) => {
    schalterLeserSetzen(() => (v === undefined ? {} : { [V2_ECRAN_SELBST]: v }));
    let gelesen = 0;
    expect(r(h(V2Selbst, { porten: { lesen: () => { gelesen += 1; return D; }, setzen: () => ({}) } }))).toBe("");
    expect(gelesen).toBe(0);
  });
  it("le montage : ReglerSeite.jsx sans ligne de plus, sous les cinq choix d'aujourd'hui", () => {
    const p = "src/modules/zwillingRegler/etape7/ReglerSeite.jsx";
    const basis = execFileSync("git", ["show", `5c0eafa262:${p}`], { cwd: WURZEL, encoding: "utf8" });
    const WC = (s) => (s.match(/\n/g) || []).length;
    expect(WC(ohneRechte1223(lies(p)))).toBe(WC(basis));
    expect(lies(p)).toContain("<V2Selbst nurLesen={!!P.uebung} />");
    expect(lies(p)).toContain("<V2Krise />");
  });
  it("les fiches disent leur Rückweg, l'index les porte", () => {
    const idx = JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys;
    for (const k of [V2_ECRAN_KRISE, V2_ECRAN_SELBST]) { expect(lies(`docs/schalter/${k.replace(":", "-").replace(/_/g, "-")}.md`)).toMatch(/Rückweg/); expect(idx[k]).toBe(true); }
  });
});
