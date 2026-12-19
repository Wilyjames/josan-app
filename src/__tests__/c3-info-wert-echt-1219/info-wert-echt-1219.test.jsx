// ============================================================
//  c3 · K-INFO-WERT-ECHT (19.12.2026) — « Welche Auskunft entscheidet? » dans « Jemand fällt aus », sur la SEMAINE RÉELLE.
//
//  CE QUE LE BANC TIENT.
//   ① la clé concept:v2_info_wert_echt_1219 : lue « an » seulement, et seulement avec szenarien_echt ET echte_daten AN ;
//   ② AUS à l'octet : clé absente / « aus » / AN sans szenarien_echt → aucun bouton, aucun calcul ; et le rendu AN, carte
//     « auskunft » retirée, EST le rendu AUS (rien d'autre ne bouge) ;
//   ③ AN : le cas « entscheidet » sur le monde de banc (_echtWelt, jeudi sans personne disponible) — wenn ja / wenn nein,
//     « West · Do 17.12.2026 », « 100 SI », « Preis nicht festgelegt » ; aucune date sans année ; aucun id ; aucun montant ;
//   ④ le modèle : plan absent → « nicht gelesen » ; aucune Schicht ouverte → pas de calcul ; double affectation → pas de
//     bouton ; un identifiant qui resterait → « Eine offene Bestätigung » ; questions « Aus dem Auftrag » non montrées ;
//     deux postes identiques → « (2 ×) » ; remarque A3 : infoWert ne lève plus quand `vorne`/`hinten` n'ont pas de variante ;
//   ⑤ aucune écriture : l'état de l'app, gelé en profondeur, ressort identique ;
//   ⑥ la source : sans lookbehind, sans px, sans <select>, sans supabase, sans montant.
//  Pas de BASIS figé : tout est comparé dans le même passage (AUS contre AN).
// ============================================================
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { SzenarienEcht } from "../../modules/v2/ansicht/szenarienEcht/SzenarienEcht.jsx";
import * as M from "../../modules/v2/ansicht/szenarienEcht/modell.js";
import * as I from "../../modules/v2/ansicht/szenarienEcht/infoWertEcht.js";

const CLE = "concept:v2_info_wert_echt_1219";
const SZ = "concept:v2_szenarien_echt_1219";
const ECHT = "concept:v2_echte_daten_1217";
const H = "2026-12-15";
const WURZEL = path.resolve(__dirname, "../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const TECHNISCH = /KW51-2026\||extern:|v2·|\be0[1-6]\b|engagementId|ressourceId|undefined|NaN/;
const OHNE_JAHR = /\b\d{1,2}\.\d{1,2}\.(?!\d{4})/;

/** Le monde de banc sans la double affectation du lundi ; `donnerstagLeer` : personne n'est disponible le jeudi 17.12. */
function welt({ donnerstagLeer = true } = {}) {
  const st = structuredClone(echtStand()); st.weeks[0].blocks[1].pers[0].perDay[0] = { funktion: "SIPO", gemeldet: "MA-04", maId: "e04" }; st.week = st.weeks[0];
  if (donnerstagLeer) for (const id of Object.keys(st.verf)) st.verf[id]["2026-12-17"] = "nein";
  return st;
}
const zeige = (st, wahl, info) => renderToStaticMarkup(createElement(SzenarienEcht, { stand: st, heute: H, profil: "chefin", start: { frage: "ausfall", wahl, info } }));
const ohneKarte = (html) => html.replace(/<div class="v2e-karte" data-antwort="auskunft">[\s\S]*?<\/button>(?:[\s\S]*?)<\/div>(?=<\/div><\/section>|<p class="v2e-leise" data-quellen)/, "");

beforeEach(() => _readFromFuerBank(null));
afterAll(() => _readFromFuerBank(null));

describe("① la clé", () => {
  it("son nom ; lue « an » seulement ; seulement avec szenarien_echt ET echte_daten", () => {
    expect(I.V2_INFO_WERT_ECHT).toBe(CLE);
    for (const v of [undefined, "aus", "AN", "true", true, 1, "an "]) { _readFromFuerBank({ [SZ]: "an", [ECHT]: "an", ...(v === undefined ? {} : { [CLE]: v }) }); expect(I.v2InfoWertEchtAn(), String(v)).toBe(false); }
    _readFromFuerBank({ [CLE]: "an", [SZ]: "an", [ECHT]: "an" }); expect(I.v2InfoWertEchtAn()).toBe(true);
    _readFromFuerBank({ [CLE]: "an", [ECHT]: "an" }); expect(I.v2InfoWertEchtAn()).toBe(false);
    _readFromFuerBank({ [CLE]: "an", [SZ]: "an" }); expect(I.v2InfoWertEchtAn()).toBe(false);
  });
});

describe("② AUS à l'octet", () => {
  it("clé absente / « aus » / « AN » / sans szenarien_echt : même rendu, aucun bouton, aucun calcul", () => {
    const st = welt();
    const rechnen = vi.spyOn(I, "auskunftBeiAusfall");
    _readFromFuerBank({ [SZ]: "an", [ECHT]: "an" }); const ref = zeige(st, "e05", true);
    expect(ref).not.toContain("Welche Auskunft entscheidet");
    expect(ref).toContain("West · Do 17.12.2026");   // la réponse Ausfall est bien là
    for (const v of ["aus", "AN"]) { _readFromFuerBank({ [SZ]: "an", [ECHT]: "an", [CLE]: v }); expect(zeige(st, "e05", true), v).toBe(ref); }
    rechnen.mockRestore();
  });
  it("AN : la carte « auskunft » retirée, le rendu EST celui d'AUS (rien d'autre ne bouge)", () => {
    const st = welt();
    _readFromFuerBank({ [SZ]: "an", [ECHT]: "an" }); const aus = zeige(st, "e05", true);
    _readFromFuerBank({ [SZ]: "an", [ECHT]: "an", [CLE]: "an" }); const an = zeige(st, "e05", true);
    expect(an).not.toBe(aus);
    expect(an).toContain('data-antwort="auskunft"');
    expect(ohneKarte(an)).toBe(aus);
    const zu = zeige(st, "e05", false);   // fermée : seul le bouton
    expect(zu).toContain("Welche Auskunft entscheidet?");
    expect(zu).not.toContain("Diese Auskunft");
    expect(ohneKarte(zu)).toBe(aus);
  });
});

describe("③ AN sur le monde de banc", () => {
  it("jeudi sans personne disponible : la confirmation du renfort ENTSCHEIDET", () => {
    _readFromFuerBank({ [SZ]: "an", [ECHT]: "an", [CLE]: "an" });
    const html = zeige(welt(), "e05", true);
    expect(html).toContain("Eine Auskunft entscheidet; heute vorne: „Sparsam“.");
    expect(html).toContain("Wird eine Verstärkung (100 SI) für West · Do 17.12.2026 bestätigt?");
    expect(html).toContain("Diese Auskunft entscheidet: wenn ja „Sparsam“, wenn nein „Bestehende Zusagen halten“");
    expect(html).toContain('data-wirkung="entscheidet"');
    expect(html).toContain("Preis einer Verstärkung: Preis nicht festgelegt.");
    expect(html).not.toMatch(TECHNISCH);
    expect(html).not.toMatch(OHNE_JAHR);
    expect(html).not.toMatch(/€|\bEUR\b|\d+,\d\d\s*€/);
    expect(html).not.toContain("Aus dem Auftrag");
  });
  it("contre-épreuve : jeudi avec personnes disponibles → la même question ne décide plus (« Ändert die Variante »)", () => {
    _readFromFuerBank({ [SZ]: "an", [ECHT]: "an", [CLE]: "an" });
    const html = zeige(welt({ donnerstagLeer: false }), "e05", true);
    expect(html).toContain("Wird eine Verstärkung (100 SI) für West · Do 17.12.2026 bestätigt?");
    expect(html).not.toContain('data-wirkung="entscheidet"');
    expect(html).toContain("Keine offene Auskunft ändert die Wahl");
    expect(html).not.toMatch(TECHNISCH);
  });
  it("chaque personne de la semaine : aucun id, aucune date sans année, aucun montant", () => {
    _readFromFuerBank({ [SZ]: "an", [ECHT]: "an", [CLE]: "an" });
    const st = welt();
    const w = M.wocheLesen(st, { heute: H, profil: "chefin" });
    const alle = M.personenDerWoche(w).map((p) => zeige(st, p.schluessel, true)).join("\n");
    expect(alle).toContain('data-antwort="auskunft"');
    expect(alle).not.toMatch(TECHNISCH);
    expect(alle).not.toMatch(OHNE_JAHR);
    expect(alle).not.toMatch(/€/);
  });
});

describe("④ le modèle", () => {
  it("plan absent → « nicht gelesen » ; personne hors semaine → aucune Schicht ouverte, aucun calcul", () => {
    expect(I.auskunftBeiAusfall({ gelesen: false }, "e01")).toEqual({ gelesen: false, text: "Wochenplan: nicht gelesen", fragen: [], preis: "" });
    const w = M.wocheLesen(welt(), { heute: H, profil: "chefin" });
    const moteur = vi.fn();
    expect(I.auskunftBeiAusfall(w, "niemand", { rechnen: moteur })).toEqual({ gelesen: true, text: "Keine Schicht bleibt offen: keine Auskunft nötig.", fragen: [], preis: "" });
    expect(moteur).not.toHaveBeenCalled();
  });
  it("double affectation dans le plan : la phrase de szenarien-echt, pas de bouton", () => {
    _readFromFuerBank({ [SZ]: "an", [ECHT]: "an", [CLE]: "an" });
    const html = zeige(structuredClone(echtStand()), "e04", true);   // e04 : MA-01 reste doublement inscrite (retirer MA-01 lèverait la double affectation)
    expect(html).toContain("Im Plan ist jemand doppelt eingeteilt");
    expect(html).not.toContain("Welche Auskunft entscheidet");
  });
  it("le moteur ne mesure pas → dit, rien d'inventé", () => {
    const w = M.wocheLesen(welt(), { heute: H, profil: "chefin" });
    expect(I.auskunftBeiAusfall(w, "e05", { rechnen: () => ({ gemessen: false }) }).text).toBe("Für diese Auswahl kann die Simulation nicht rechnen. Nichts wird angenommen.");
    expect(I.auskunftBeiAusfall(w, "e05", { rechnen: () => { throw new Error("x"); } }).fragen).toEqual([]);
  });
  it("un identifiant qui resterait → « Eine offene Bestätigung » ; « Aus dem Auftrag » non montré ; postes identiques → 2 ×", () => {
    const w = M.wocheLesen(welt(), { heute: H, profil: "chefin" });
    const a = I.ausfallAuftrag(w, "e05");
    const ext = a.zustand.ressourcen.find((r) => String(r.id).startsWith("extern:")).id;
    const eng = a.ziel[0];
    const zeuge = () => ({ gemessen: true, sieger: { key: "sparsam", titel: "Sparsam" }, fragen: [
      { art: "bestaetigung", wirkung: "entscheidet", frage: `Wird ${ext} bestätigt?`, text: "x" },
      { art: "auftrag", wirkung: "entscheidet", frage: "Gegen welche Störung?", text: "Aus dem Auftrag: Gegen welche Störung?" },
      { art: "bestaetigung", wirkung: "aendert", frage: `Wird eine Verstärkung (100) für ${eng} bestätigt?`, text: "Ändert die Variante." },
      { art: "bestaetigung", wirkung: "aendert", frage: `Wird eine Verstärkung (100) für ${eng} bestätigt?`, text: "Ändert die Variante." },
    ] });
    const r = I.auskunftBeiAusfall(w, "e05", { rechnen: zeuge });
    expect(r.fragen).toEqual([
      { wirkung: "entscheidet", frage: I.OFFENE_BESTAETIGUNG, text: "Eine offene Bestätigung: Diese Auskunft entscheidet.", anzahl: 1 },
      { wirkung: "aendert", frage: "Wird eine Verstärkung (100 SI) für West · Do 17.12.2026 bestätigt?", text: "Ändert die Variante.", anzahl: 2 },
    ]);
    expect(JSON.stringify(r)).not.toMatch(TECHNISCH);
  });
  it("remarque A3 : infoWert ne lève plus quand `vorne`/`hinten` n'ont pas de variante (critère Kosten)", async () => {
    vi.resetModules();
    vi.doMock("../../modules/v2/ziel/abwaegung.js", async (orig) => {
      const echt = await orig();
      return { ...echt, abwaegen: (E, o) => { const a = echt.abwaegen(E, o); return { ...a, vergleiche: [{ kriterium: "Kosten", vorne: a.reihenfolge[0].key, hinten: "gibt-es-nicht" }] }; } };   // vorne = la vraie gagnante (postes sans prix), hinten = aucune variante
    });
    const { infoWert } = await import("../../modules/v2/ziel/infoWert.js");
    const w = M.wocheLesen(welt(), { heute: H, profil: "chefin" });
    const a = I.ausfallAuftrag(w, "e05");
    // la gagnante a bien des postes sans prix (renfort « Preis nicht festgelegt ») : sans la garde, `b.titel` lèverait
    expect(a.zustand.ressourcen.some((x) => x.eigenschaften && x.eigenschaften.hebel === "verstaerkung" && x.eigenschaften.kosten.betrag === null)).toBe(true);
    let r; expect(() => { r = infoWert(a.mandat, a.zustand); }).not.toThrow();
    expect(r.fragen.some((f) => f.art === "preis")).toBe(false);
    vi.doUnmock("../../modules/v2/ziel/abwaegung.js"); vi.resetModules();
  });
});

describe("⑤ aucune écriture", () => {
  const gel = (o) => { if (o && typeof o === "object" && !Object.isFrozen(o)) { Object.freeze(o); for (const v of Object.values(o)) gel(v); } return o; };
  it("l'état de l'app, gelé en profondeur, ressort identique", () => {
    _readFromFuerBank({ [SZ]: "an", [ECHT]: "an", [CLE]: "an" });
    const st = gel(welt());
    const vor = JSON.stringify(st);
    const w = M.wocheLesen(st, { heute: H, profil: "chefin" });
    for (const p of M.personenDerWoche(w)) I.auskunftBeiAusfall(w, p.schluessel);
    zeige(st, "e05", true);
    expect(JSON.stringify(st)).toBe(vor);
  });
});

describe("⑥ la source", () => {
  it("infoWertEcht.js et SzenarienEcht.jsx : sans lookbehind, sans px, sans <select>, sans supabase, sans montant ni paie", () => {
    for (const n of ["src/modules/v2/ansicht/szenarienEcht/infoWertEcht.js", "src/modules/v2/ansicht/szenarienEcht/SzenarienEcht.jsx"]) {
      const code = lies(n).split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
      expect(code.includes("(?<!") || code.includes("(?<="), n).toBe(false);
      expect(code, n).not.toMatch(/\b(?:[2-9]|\d\d+)px\b/);
      expect(code, n).not.toMatch(/<select|supabase|kriseWelt|stundenKette|from\s+["'][^"']*lohn/i);
    }
    expect(lies("src/modules/v2/ziel/infoWert.js")).toMatch(/if \(a && b\) \{/);
  });
});
