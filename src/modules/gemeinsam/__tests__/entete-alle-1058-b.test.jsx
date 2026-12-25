// n°1058-b · ENTÊTES — Fahrgemeinschaft, plus les RESTES de Kraftstoff et d'Unterkunft (ui:entete_alle_1123).
//  ① Fahrgemeinschaft (vue sous enteteVueAn) : sous AN, ni ModulKopf ni ModulBereiche ; les Bereiche partent à la bande.
//  ② Kraftstoff (n°1055 AN) : sous 1058 AN, la barre `ks-ansicht` quitte l'écran ; « Auswertung » devient une pastille.
//  ③ Unterkunft (n°1055 AN) : sous 1058 AN, le bloc « Neue Anfragen » ne coiffe plus l'écran ; il suit les onglets.
//  Sous AUS (carte prod d'aujourd'hui, 1055 an, 1058 absente) : le rendu de la BASE (de1b1cdadb), octet pour octet,
//  comparé à __fixtures__/entete-1058-b-basis.json (écrit sur la base par ENTETE_1058B_SCHREIBEN=1).
//  ROUGE sur la base de1b1cdadb, VERT avec le correctif.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const PROD = { "ui:entete_modell_1123": "an", "ui:bereich_pastille_ziel": "an" };
const AN = { ...PROD, "ui:entete_alle_1123": "an" };
const FIX = new URL("./__fixtures__/entete-1058-b-basis.json", import.meta.url);

async function lade(karte) {
  vi.resetModules(); globalThis.__meld = [];
  vi.doMock("../enteteModell.js", async (orig) => {   // capte les annonces (un rendu serveur ne joue pas les effets)
    const m = await orig();
    return { ...m, useModulBandMelden: (view, daten) => { globalThis.__meld.push([view, daten]); return m.useModulBandMelden(view, daten); } };
  });
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js"); F._readFromFuerBank(karte);
  const S = await import("../../../lib/storage.js"); S.setDemo(true); Object.keys(S.MEM).forEach((k) => delete S.MEM[k]);
  const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
  const qc = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const mit = (client, el) => h(QueryClientProvider, { client }, el);
  return { qc, mit };
}
async function fg(karte) {
  const { qc, mit } = await lade(karte);
  const FG = (await import("../../fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx")).default;
  return { html: r(mit(qc(), h(FG, { toast: () => {}, drole: "fahrgemeinschaft" }))), meld: globalThis.__meld.filter((m) => m[0] === "fahrgemeinschaft") };
}
async function uk(karte, seg) {
  const { qc, mit } = await lade(karte);
  const UK = (await import("../../unterkunft/components/UnterkunftBereich.jsx")).default;
  const { UNTERKUNFT_QK } = await import("../../unterkunft/repository.js");
  const c = qc();
  c.setQueryData(UNTERKUNFT_QK, [{ id: "h1", name: "Haus Probe", status: "Aktiv", plaetze: 3 }]);
  for (const k of ["zuordnungen", "vertraege", "zahlungen"]) c.setQueryData(["unterkunft", k], []);
  c.setQueryData(["unterkunft", "regeln"], {});
  let html = r(mit(c, h(UK, { toast: () => {}, drole: "unterkunft" })));
  const meld = globalThis.__meld.filter((m) => m[0] === "unterkunft");
  if (seg) { const d = meld[meld.length - 1][1]; expect(d, "sous AN, l'écran annonce").toBeTruthy(); }
  return { html, meld };
}
async function ks(karte, ziel) {
  const { qc, mit } = await lade(karte);
  if (ziel) (await import("../../kraftstoff/ksAuswertung.js")).ksAuswertungSetzen(ziel);   // ce que pose KraftstoffFuelView (App.jsx) sous AN
  const KL = (await import("../../kraftstoff/components/KraftstoffLeitstand.jsx")).default;
  return { html: r(mit(qc(), h(KL, { wer: "Probe", drole: "kraftstoff", toast: () => {}, kaesten: [], zuordnung: {} }))), meld: globalThis.__meld.filter((m) => m[0] === "fuel") };
}
const neueAnfragenVorReitern = (html) => { const a = html.indexOf('data-anker="unterkunft.neue-anfragen"'), b = html.indexOf('data-reiter="uk"'); return a >= 0 && a < b; };

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-23T10:00:00Z")); });
afterEach(() => { vi.doUnmock("../enteteModell.js"); vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); });

describe("n°1058-b · ① Fahrgemeinschaft", () => {
  it("AN : ni ModulKopf ni ModulBereiche ; les onglets (cibles des gros boutons) restent", async () => {
    const { html } = await fg(AN);
    expect(html).not.toContain('class="mod-kopf"');
    expect(html).not.toContain('data-anker="fg.bereiche"');
    for (const z of ["vorschlaege", "fahrten", "probleme", "nichtoptimiert", "statistik"]) expect(html).toContain(`data-anker="fg.reiter-${z}"`);
  });
  it("AN : l'écran annonce ses Bereiche à la bande ; le clic d'une pastille ouvre son onglet", async () => {
    const { meld } = await fg(AN);
    const d = meld.length && meld[meld.length - 1][1];
    expect(d && d.bereiche.map((b) => b.id)).toEqual(["planen", "fahrten", "probleme", "statistik"]);
    expect(d.aktiv).toBe("planen");
    expect(typeof d.onWahl).toBe("function");
  });
  it("AUS (carte prod) : rien d'annoncé, et ModulKopf + ModulBereiche comme aujourd'hui", async () => {
    const { html, meld } = await fg(PROD);
    expect(meld.every((m) => m[1] === null)).toBe(true);
    expect(html).toContain('class="mod-kopf"'); expect(html).toContain('data-anker="fg.bereiche"');
  });
});

describe("n°1058-b · ② Kraftstoff (Leitstand)", () => {
  it("AN : sous l'Auswertung posée par App.jsx, la bande porte « Auswertung » ; son clic rend la main à l'Auswertung", async () => {
    let auf = 0;
    const { meld } = await ks(AN, { oeffnen: () => { auf++; } });
    const d = meld[meld.length - 1][1];
    expect(d.bereiche.map((b) => b.id)).toEqual(["eingang", "belege", "analyse", "einstellungen", "auswertung"]);
    d.onWahl("v1"); expect(auf).toBe(1);
  });
  it("AN : l'onglet choisi depuis l'Auswertung ouvre le Leitstand sur cet onglet", async () => {
    const { meld } = await ks(AN, { oeffnen: () => {}, start: "belege" });
    expect(meld[meld.length - 1][1].aktiv).toBe("belege");
  });
  it("App.jsx : la barre ks-ansicht ne quitte l'écran que sous 1055 ET 1058 AN ; sous Auswertung l'écran annonce", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("const ksModell=enteteModellAn()&&enteteAlleAn();");
    expect(app).toContain('{ksModell?null:<div className="seg2 wide no-print ks-ansicht">');
    expect(app).toMatch(/useModulBandMelden\("fuel",ksModell&&siehtLeitstand&&seg==="v1"\?\{bereiche:KF_BEREICHE_AUSWERTUNG,aktiv:"auswertung"/);
    expect(app).toContain("useKsAuswertungPosen(ksModell&&siehtLeitstand,ksStart,setKsStart,setSeg);");
    expect(app).not.toContain("ksAuswertungSetzen(");   // qz66 : plus aucune écriture de l'état pendant le rendu
  });
});

describe("n°1058-b · ② bis — qz66 : l'état Auswertung se pose dans un effet et revient à null au démontage", () => {
  // React simulé : useLayoutEffect joue son effet et garde son nettoyage (= le démontage de KraftstoffFuelView).
  async function posen(aktiv, start) {
    vi.resetModules(); const effekte = [];
    vi.doMock("react", async (orig) => { const R = await orig(); return { ...R, useLayoutEffect: (f) => { effekte.push(f); }, useSyncExternalStore: (a, l) => l() }; });
    const KA = await import("../../kraftstoff/ksAuswertung.js");
    const gesetzt = []; const setStart = (x) => gesetzt.push(["start", x]), setSeg = (x) => gesetzt.push(["seg", x]);
    KA.useKsAuswertungPosen(aktiv, start, setStart, setSeg);
    const vorEffekt = KA.ksAuswertung();                       // le rendu seul n'écrit rien
    const aufraeumen = effekte.map((f) => f()).filter(Boolean);
    return { KA, vorEffekt, aufraeumen, gesetzt };
  }
  afterEach(() => { vi.doUnmock("react"); });
  it("AN : rien pendant le rendu ; l'effet pose { start, oeffnen } ; oeffnen ramène à l'Auswertung", async () => {
    const { KA, vorEffekt, gesetzt } = await posen(true, "belege");
    expect(vorEffekt).toBe(null);
    expect(KA.ksAuswertung().start).toBe("belege");
    KA.ksAuswertung().oeffnen(); expect(gesetzt).toEqual([["start", undefined], ["seg", "v1"]]);
  });
  it("AN : au démontage, l'état revient à null ; la bande d'un autre écran ne reçoit aucune pastille Auswertung", async () => {
    const { KA, aufraeumen } = await posen(true, "belege");
    let rufe = 0;
    aufraeumen.forEach((f) => f());
    expect(KA.ksAuswertung()).toBe(null);
    expect(KA.ksAuswertungBand(KA.ksAuswertung(), () => { rufe++; })).toEqual({});
    expect(rufe).toBe(0);
  });
  it("AUS : l'effet ne pose rien et n'a rien à nettoyer", async () => {
    const { KA, aufraeumen } = await posen(false, "belege");
    expect(KA.ksAuswertung()).toBe(null); expect(aufraeumen).toEqual([]);
  });
  it("le Leitstand rendu APRÈS le démontage annonce les 4 Bereiche seuls (aucune annonce fantôme)", async () => {
    const { meld } = await ks(AN, null);
    const d = meld[meld.length - 1][1];
    expect(d.bereiche.map((b) => b.id)).toEqual(["eingang", "belege", "analyse", "einstellungen"]);
  });
});

describe("n°1058-b · ③ Unterkunft", () => {
  it("AN : « Neue Anfragen » ne précède plus les onglets ; il suit, dans « Entscheidung & Bedarf »", async () => {
    const { html } = await uk(AN, true);
    expect(html).toContain('data-anker="unterkunft.neue-anfragen"');
    expect(neueAnfragenVorReitern(html)).toBe(false);
    expect(html).toContain('data-anker="unterkunft.seg-bedarf"');   // la cible de « Alle … im Bedarf öffnen » reste un onglet
  });
  it("AUS (carte prod) : « Neue Anfragen » coiffe l'écran, comme aujourd'hui", async () => {
    const { html } = await uk(PROD);
    expect(neueAnfragenVorReitern(html)).toBe(true);
  });
});

describe("n°1058-b · AUS = la base, octet pour octet", () => {
  const faelle = async () => ({
    fg_prod: (await fg(PROD)).html, fg_leer: (await fg({})).html,
    uk_prod: (await uk(PROD)).html, uk_leer: (await uk({})).html,
    ks_prod: (await ks(PROD)).html, ks_leer: (await ks({})).html,
  });
  it("le rendu AUS de chaque écran est celui de la base de1b1cdadb", async () => {
    const jetzt = await faelle();
    if (process.env.ENTETE_1058B_SCHREIBEN === "1") { writeFileSync(FIX, JSON.stringify(jetzt, null, 1)); return; }
    expect(existsSync(FIX)).toBe(true);
    const basis = JSON.parse(readFileSync(FIX, "utf8"));
    // Z1 audit-fix 13.12 (audit B HAUT 1) : un Leitstand pas encore lu dit « — » (phrase et chiffre), plus « Alles erledigt. » / « 0 offen » ;
    // ces deux endroits, et seulement eux, ramenés ici (chacun une fois) — le reste octet pour octet.
    const rueck = (h) => { const p = [['<p class="mod-kopf-satz">—</p>', '<p class="mod-kopf-satz">Alles erledigt.</p>'], ['aria-label="— offen"><b>—</b>', 'aria-label="0 offen"><b>0</b>']];
      for (const [neu, alt] of p) { expect(h.split(neu).length - 1, neu).toBe(1); h = h.replace(neu, alt); } return h; };
    jetzt.ks_leer = rueck(jetzt.ks_leer);
    // 25175be92a8 (25.12., Chef : « comme c'était avant ») : le bloc du haut de l'Unterkunft porte de nouveau son nom du 17.12. ; ces trois endroits, chacun une fois
    const NAME = [['aria-label="Neue Anfragen von Mitarbeitern"', 'aria-label="Eingeplant, noch ohne Unterkunft"'], ['<span class="ukb-anfragen-titel">Neue Anfragen von Mitarbeitern ', '<span class="ukb-anfragen-titel">Eingeplant, noch ohne Unterkunft '],
      ["Aus dem Plan: eingeplant, noch ohne Unterkunft — diese und die nächsten 3 KW, nach Baustelle und KW.", "Aus dem Plan: diese und die nächsten 3 KW, nach Baustelle und KW."]];
    for (const k of ["uk_prod", "uk_leer"]) for (const [neu, alt] of NAME) { expect(jetzt[k].split(neu).length - 1, neu).toBe(1); jetzt[k] = jetzt[k].replace(neu, alt); }
    for (const k of Object.keys(basis)) expect(jetzt[k], k).toBe(basis[k]);
    expect(Object.keys(jetzt).sort()).toEqual(Object.keys(basis).sort());
  });
});
