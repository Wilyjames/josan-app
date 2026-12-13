// ============================================================
//  Z1 · D1 (13.12.2026) — BANC « ZWILLING PREMIUM ÜBERALL » (clé zwilling:premium_ueberall_1213).
//   ① les pièces communes : un « non mesuré » ne s'affiche jamais comme 0 ; statut = forme + couleur + mot
//   ② AUS = hier : chaque écran branché rend le rendu d'hier (aucune classe zp-, aucune feuille zp)
//   ③ AN : chaque écran passe au langage commun (racine .zp, en-tête, chiffre fort, action principale)
//   ④ textes : allemand, aucun <select>, aucun champ date, aucun texte technique ; App.jsx et Lage.jsx intouchés
//  Données INVENTÉES, aucune personne réelle.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const WURZEL = path.resolve(__dirname, "../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const P = { "zwilling:premium_ueberall_1213": "an" };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const sauber = (html) => {
  expect(html).not.toMatch(/<select|type="date"|undefined|NaN|null|\[object/);
  expect(html).not.toMatch(/Error|error|fehler:|42501|PGRST|rpc|tagesbericht_/);
};

describe("① les pièces communes", () => {
  it("ZpZahl / ZpHeld : wert null → « nicht gemessen », jamais 0 ; un vrai 0 reste 0", async () => {
    await lade({});
    const T = await import("../premium/Teile.jsx");
    const leer = r(h("ul", null, h(T.ZpZahl, { label: "Bei dir", wert: null })));
    expect(leer).toContain("nicht gemessen");
    expect(leer).toContain('data-ton="ungemessen"');
    expect(leer).not.toMatch(/>0</);
    const held = r(h(T.ZpHeld, { wert: undefined, einheit: "h", label: "blockiert" }));
    expect(held).toContain("nicht gemessen");
    expect(held).not.toMatch(/>0 h</);
    expect(r(h("ul", null, h(T.ZpZahl, { label: "x", wert: 0, ton: "ok" })))).toContain(">0<");
  });
  it("ZpStatus : chaque état a sa FORME (svg distinct) et sa couleur (data-stand)", async () => {
    await lade({});
    const T = await import("../premium/Teile.jsx");
    const formen = T.ZP_STAENDE.map((s) => r(h(T.ZpStatus, { stand: s }, "x")));
    expect(new Set(formen.map((f) => f.replace(/data-stand="[^"]*"/, ""))).size).toBe(T.ZP_STAENDE.length);
    for (const [i, s] of T.ZP_STAENDE.entries()) expect(formen[i]).toContain(`data-stand="${s}"`);
  });
  it("la feuille zp n'emploie que les jetons de l'app et l'échelle de police", async () => {
    const { ZP_CSS } = await import("../premium/stil.js");
    for (const [, v] of ZP_CSS.matchAll(/font-size:([^;}]+)/g)) expect(v).toMatch(/^(var\(--fs-[a-z0-9]+\)|38px|inherit)$/);
    expect([...new Set(ZP_CSS.match(/#[0-9a-f]{3,8}\b/gi) || [])]).toEqual(["#000"]);   // seule l'ombre du voile ; tout le reste : jetons
  });
});

describe("Mitarbeiter : bande et tiroir « Mein Zwilling » (raccord7/MaZwilling.jsx)", () => {
  const F = (id, titel, ton, am) => ({ id, bereich: "x", titel, detail: "15.12.2026", zustand: "offen", ton, am, wer: am === "ma" ? "Du" : "Büro", seit: "2026-12-12" });
  const SCH = F("schicht:1", "Schicht bestätigen", "orange", "ma");
  const S = { schicht: [SCH], aufgaben: [SCH, F("dok:1", "Unterweisung", "orange", "ma")], betrifft: [F("u1", "Urlaub", "blau", "buero")], naechste: SCH, nichtLesbar: ["Abläufe"], laedt: 0 };
  const N = { datum: "2026-12-15", baustelle: "Baustelle Nord", uhrzeit: "07:00-15:30" };
  it("AUS : le rendu d'hier (mzw-), aucune pièce zp", async () => {
    await lade({ "zwilling:raccord_7_1213": "an" });
    const { MaZwillingDarstellung } = await import("../raccord7/MaZwilling.jsx");
    const html = r(h(MaZwillingDarstellung, { s: S, naechste: N }));
    expect(html).toContain('class="mzw no-print"');
    expect(html).not.toContain("zp-");
  });
  it("AN : chiffre fort (prochaine Schicht), deux compteurs, UNE action principale ; état de chargement = « nicht gemessen », jamais 0", async () => {
    await lade({ "zwilling:raccord_7_1213": "an", ...P });
    const { MaZwillingDarstellung } = await import("../raccord7/MaZwilling.jsx");
    const html = r(h(MaZwillingDarstellung, { s: S, naechste: N }));
    expect(html).toContain('class="zp"');
    expect(html).toContain("Di 15.12.");
    expect(html).toMatch(/Bei dir<\/span><b>2<\/b>/);
    expect(html.match(/data-art="prim"/g)).toHaveLength(1);
    sauber(html);
    const laden = r(h(MaZwillingDarstellung, { s: null, naechste: N }));
    expect(laden).toContain("nicht gemessen");
    expect(laden).not.toMatch(/<b>0<\/b>/);
  });
  it("AN, tiroir : la tâche de la Schicht n'est plus répétée dans « Bei dir » ; « nicht lesbar » dit en clair", async () => {
    await lade({ "zwilling:raccord_7_1213": "an", ...P });
    const { MaZwillingDarstellung } = await import("../raccord7/MaZwilling.jsx");
    const html = r(h(MaZwillingDarstellung, { s: S, naechste: N, offen: true }));
    expect(html.match(/data-faden="schicht:1"/g)).toHaveLength(1);
    expect(html).toContain("Abläufe: gerade nicht lesbar");
    expect(html).not.toContain("Betrag");
    sauber(html);
  });
  it("carte sans fonction (MeinZwillingPlatz) : AUS = mx-card d'hier ; AN = la même vérité en premium", async () => {
    const karte = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "zwilling:mein_zwilling_ma_1205": "an" };
    await lade(karte);
    let M = await import("../../maHeute/components/MeinZwillingPlatz.jsx");
    expect(r(h(M.default))).toContain("mx-card mzma");
    await lade({ ...karte, ...P });
    M = await import("../../maHeute/components/MeinZwillingPlatz.jsx");
    const html = r(h(M.default));
    expect(html).toContain('class="zp"');
    expect(html).toContain("Dir ist keine Funktion zugeordnet.");
    sauber(html);
  });
});

describe("Mein digitaler Zwilling · Verteilung nach Katalog (VerteilungRegler.jsx)", () => {
  const V = (profil, vertretung, abwesend) => ({ profil, vertretung, abwesend, konten: 1 });
  const START = { zeilen: [{ id: "z1", d: "planung", m: "Plan", b: "Wochenplan", e: "Plan senden", fr: "", art: "aktion", v: ["einsatzleiter"], herkunft: "inhaberin", geaendert_am: null }],
    vertretungen: [V("qm", null, true), V("fuhrpark", "einsatzleiter", true), V("lohn", null, false), V("material", null, false)], verlauf: [], darf_regeln: true };
  it("AUS : la carte et le panneau d'hier (zvr-), aucune pièce zp", async () => {
    await lade({ "zwilling:katalog_verteilung_1213": "an" });
    const M = await import("../components/VerteilungRegler.jsx");
    expect(r(h(M.VerteilungKarte))).toContain('class="zvr-karte"');
    const p = r(h(M.VerteilungPanel, { start: START }));
    expect(p).toContain('class="zvr-zahlen"');
    expect(p).not.toContain("zp-");
  });
  it("AN : carte = en-tête + action principale ; panneau = tuiles chiffrées, dont « Heute ohne Vertretung » en danger", async () => {
    await lade({ "zwilling:katalog_verteilung_1213": "an", ...P });
    const M = await import("../components/VerteilungRegler.jsx");
    const k = r(h(M.VerteilungKarte));
    expect(k).toContain('class="zp"');
    expect(k).toContain('data-geste="verteilung-oeffnen"');
    const p = r(h(M.VerteilungPanel, { start: START }));
    expect(p).not.toContain('class="zvr-zahlen"');
    expect(p).toMatch(/Heute ohne Vertretung<\/span><b>1<\/b>/);
    expect(p).toContain('data-ton="gefahr"');
    sauber(p.replace(/<style>[\s\S]*?<\/style>/g, ""));
  });
  it("AN, onglet Vertretung : ce qui brûle en tête, puis le réglé, et « keine Vertretung » ×n replié en UNE ligne", async () => {
    await lade({ "zwilling:katalog_verteilung_1213": "an", ...P });
    const G = await import("../premium/VerteilungPremium.jsx");
    const html = r(h(G.VertretungGruppen, { liste: START.vertretungen, karten: (l) => h("ul", null, l.map((x) => h("li", { key: x.profil, "data-p": x.profil }, x.profil))) }));
    const pos = (p) => html.indexOf(`data-p="${p}"`);
    expect(pos("qm")).toBeLessThan(pos("fuhrpark"));
    expect(pos("fuhrpark")).toBeLessThan(pos("lohn"));
    expect(html).toMatch(/<details class="zp-ruhig"[^>]*><summary>.*2<\/span>Profile ohne eingetragene Vertretung/);
  });
});

describe("④ fichiers de la coque intouchés", () => {
  it("App.jsx ne cite pas la clé ; la clé a sa fiche", () => {
    expect(lies("src/legacy/App.jsx")).not.toContain("premium_ueberall_1213");
    expect(fs.existsSync(path.join(WURZEL, "docs/schalter/zwilling-premium-ueberall-1213.md"))).toBe(true);
  });
});
