// ============================================================
//  M8 · NUIT 22.11.2026 · E2 — interrupteur `rechte:matrix_sicher_1122` (AUS).
//
//  Source : a/wagon-4-1-1111 (mod-rechte-1111 ①②③⑤, rev-rechte-1111 ①). Ces
//  bancs, rejoués sur la prod 1b24a72e31, étaient ROUGES : la partie écran est
//  sortie avec la migration 303000 (train 32, 662479e7c7). Ici, les mêmes cas,
//  sous la clé posée à « an » ; et, clé absente, l'écran d'hier tel quel.
//  Hors champ : ④ (Vorschau netto, déjà dans vorschauBerechnen), ⑥ et rev ②
//  (langue), D2/D3 (phrases d'information).
//  Monde inventé : un serveur en mémoire, aucun droit réel n'est posé.
// ============================================================
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach, afterAll } from "vitest";

vi.mock("react", async (orig) => (await import("./spiel.js")).reactSpiel(await orig()));
vi.mock("../../../modules/gemeinsam/JosanWahl.jsx", async () => (await import("./spiel.js")).josanWahlSpiel());

const { default: RechteMatrix } = await import("../../../modules/rechte/RechteMatrix.jsx");
const { default: ModuleJeProfil } = await import("../../../modules/rechte/ModuleJeProfil.jsx");
const { setRechteZeilen, setRechteKatalog, DROLE_ZU_ROLLE } = await import("../../../lib/rechteSpeicher.js");
const { rollenMitRecht, rechteLaden } = await import("../../../lib/rechte.js");
const { rechteKatalog } = await import("../../../lib/rechteKatalog.js");
const { modusVon, rechteVonRolle } = await import("../../../lib/rechteModule.js");
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const { RECHTE_MATRIX_SICHER_SCHALTER, matrixSicherAn } = await import("../../../modules/rechte/matrixSicher1122.js");
const { rendern, anker, neuesSpiel, serverSpiel, kurz } = await import("./spiel.js");

const R = "teamleiter";
const AN = () => _readFromFuerBank({ [RECHTE_MATRIX_SICHER_SCHALTER]: "an" });
const AUS = () => _readFromFuerBank({});
const haken = (k) => k.filter((x) => x.type === "input" && x.props.type === "checkbox" && String(x.props["data-anker"] || "").startsWith("recht."));
const rechte = (k) => haken(k).map((x) => x.props["data-anker"].slice(6, -(R.length + 1)));
const sucheFeld = (k) => k.find((x) => x.type === "input" && x.props.type === "search");
const optionen = (feld) => [].concat(feld.props.children).map((o) => o.props.value);

async function welt() {
  const zeilen = [];
  for (const e of rechteKatalog()) for (const d of rollenMitRecht(e.recht)) if (DROLE_ZU_ROLLE[d]) zeilen.push({ rolle: DROLE_ZU_ROLLE[d], permission: e.recht });
  const server = serverSpiel(zeilen, rechteKatalog().map((e) => ({ ...e })));
  expect(await rechteLaden(server.supabase)).toBe(true);
  return server;
}

beforeAll(() => { setRechteZeilen([]); setRechteKatalog(null); });
beforeEach(() => { neuesSpiel(); AUS(); });
afterEach(() => AUS());
afterAll(() => { setRechteZeilen([]); setRechteKatalog(null); AUS(); });

describe("la clé : seul « an » allume", () => {
  it("absente, vide, « aus », « ein », true, « AN » → AUS ; « an » → AN", () => {
    for (const v of [undefined, "", "aus", "ein", true, "AN"]) {
      _readFromFuerBank(v === undefined ? {} : { [RECHTE_MATRIX_SICHER_SCHALTER]: v });
      expect(matrixSicherAn(), String(v)).toBe(false);
    }
    AN(); expect(matrixSicherAn()).toBe(true);
  });
});

describe("① « Alle Rechte » : deux Haken coup sur coup", () => {
  let server, A, B;
  const spiel = () => rendern(RechteMatrix, { supabase: server.supabase, rolleStart: R, c15Scharf: [], toast: () => {} });
  const h = (k, recht) => anker(k, `recht.${recht}.${R}`);
  beforeEach(async () => {
    server = await welt();
    [A, B] = rechteKatalog().filter((e) => e.art === "sonder" && e.recht !== "rechte.write" && !rollenMitRecht(e.recht).includes(R)).map((e) => e.recht);
    expect(A && B, "deux Sonderrechte libres").toBeTruthy();
  });

  it("AUS (hier) : B en vol libère A, encore en vol", async () => {
    let k = spiel();
    const pa = h(k, A).props.onChange({ target: { checked: true } });
    k = spiel(); expect(h(k, A).props.disabled).toBe(true);
    const pb = h(k, B).props.onChange({ target: { checked: true } });
    k = spiel();
    expect(h(k, B).props.disabled).toBe(true);
    expect(h(k, A).props.disabled, "A redevient cliquable : le défaut d'hier").toBe(false);
    server.rufe[0].antworten(); server.rufe[1].antworten(); await pa; await pb;
  });

  it("AN : A reste verrouillé jusqu'à SA réponse, B aussi ; un appel par Haken", async () => {
    AN();
    let k = spiel();
    expect(h(k, A).props.disabled).toBe(false);
    const pa = h(k, A).props.onChange({ target: { checked: true } });
    k = spiel();
    expect(h(k, A).props.disabled, "A en vol").toBe(true);
    const pb = h(k, B).props.onChange({ target: { checked: true } });
    k = spiel();
    expect(h(k, B).props.disabled, "B en vol").toBe(true);
    expect(h(k, A).props.disabled, "A toujours en vol").toBe(true);
    await h(k, A).props.onChange({ target: { checked: true } });   // un second geste sur A pendant son vol : rien ne part
    server.rufe[0].antworten(); await pa; k = spiel();
    expect(h(k, A).props.disabled, "A fini").toBe(false);
    expect(h(k, A).props.checked).toBe(true);
    expect(h(k, B).props.disabled, "B toujours en vol").toBe(true);
    server.rufe[1].antworten(); await pb; k = spiel();
    expect(h(k, B).props.disabled).toBe(false);
    expect(h(k, B).props.checked).toBe(true);
    expect(server.rufe.map((r) => r.aenderungen.map((a) => a.recht).join())).toEqual([A, B]);
  });

  it("AN : une erreur libère le Haken, l'état reste l'ancien", async () => {
    AN();
    let k = spiel();
    const pa = h(k, A).props.onChange({ target: { checked: true } });
    await kurz(); server.rufe[0].antworten("Die letzte Rolle eines Rechts lässt sich nicht entfernen (x)."); await pa;
    k = spiel();
    expect(h(k, A).props.disabled).toBe(false);
    expect(h(k, A).props.checked).toBe(false);
  });
});

describe("② « Alle Rechte » : les espaces au bord de la recherche", () => {
  const spiel = () => rendern(RechteMatrix, { supabase: null, rolleStart: R, c15Scharf: [] });
  const suchen = (wort) => { sucheFeld(spiel()).props.onChange({ target: { value: wort } }); return spiel(); };
  const recht = rechteKatalog().find((e) => e.art === "lesen" || e.art === "schreiben").recht;
  const zu = (k) => k.filter((x) => x.type === "details").map((x) => !!x.props.open);

  it("AUS (hier) : « recht␣ » ne trouve rien, « ␣␣␣ » vide la liste", () => {
    expect(rechte(suchen(recht))).toContain(recht);
    expect(rechte(suchen(recht + " "))).toEqual([]);
    expect(rechte(suchen("   "))).toEqual([]);
  });
  it("AN : « recht␣ » et « ␣␣recht » trouvent ce que « recht » trouve", () => {
    AN();
    const ohne = rechte(suchen(recht));
    expect(ohne).toContain(recht);
    expect(rechte(suchen(recht + " "))).toEqual(ohne);
    expect(rechte(suchen("  " + recht))).toEqual(ohne);
    for (const wort of ["Rechte", "Lohn", "ändern"]) {
      const o = rechte(suchen(wort));
      expect(o.length, wort).toBeGreaterThan(0);
      expect(rechte(suchen(wort + " ")), wort + "␣").toEqual(o);
    }
  });
  it("AN : des espaces seuls ne sont pas une recherche (groupes fermés comme sans saisie)", () => {
    AN();
    neuesSpiel();
    const leer = zu(spiel());
    expect(leer.length).toBeGreaterThan(0);
    expect(leer.some(Boolean)).toBe(false);
    expect(zu(suchen("   "))).toEqual(leer);
  });
  it("AN : le milieu reste exact", () => {
    AN();
    const e = rechteKatalog().find((x) => /\S \S/.test(x.label));
    expect(rechte(suchen(" " + e.label + " "))).toContain(e.recht);
    expect(rechte(suchen("zzz qqq"))).toEqual([]);
  });
});

describe("③ « Alle Rechte » : le nom des Haken et du champ de recherche", () => {
  const spiel = () => rendern(RechteMatrix, { supabase: null, rolleStart: R, c15Scharf: [] });
  it("AUS (hier) : aucun aria-label, ni sur les Haken ni sur la recherche", () => {
    const k = spiel();
    expect(haken(k).length).toBe(rechteKatalog().length);
    for (const x of haken(k)) expect("aria-label" in x.props && x.props["aria-label"] !== undefined).toBe(false);
    expect(sucheFeld(k).props["aria-label"]).toBeUndefined();
  });
  it("AN : chaque Haken porte le libellé de son droit ; la recherche a un nom", () => {
    AN();
    const k = spiel();
    const label = new Map(rechteKatalog().map((e) => [e.recht, e.label]));
    expect(haken(k).length).toBe(rechteKatalog().length);
    for (const x of haken(k)) {
      const recht = x.props["data-anker"].slice(6, -(R.length + 1));
      expect(x.props["aria-label"], recht).toBe(label.get(recht));
    }
    expect(sucheFeld(k).props["aria-label"]).toBe("Rechte suchen");
  });
});

describe("rev ① « Alle Rechte » : la réponse tardive d'un ANCIEN client", () => {
  const langsam = (zeilen) => {
    let los;
    const p = new Promise((r) => { los = () => r({ data: zeilen, error: null }); });
    const k = { select: () => k, then: (f, g) => p.then(f, g) };
    return { sb: { from: () => k, rpc: () => Promise.resolve({ data: null, error: null }) }, los };
  };
  const eintrag = (recht) => ({ recht, art: "sonder", gruppe: "Testwelt", label: "Erfunden " + recht, erklaerung: "x", standard: [], unentziehbar: [] });
  const ablauf = async () => {
    await welt();
    const alt = langsam([eintrag("test.alt")]), neu = langsam([eintrag("test.neu")]);
    const p = (sb) => ({ supabase: sb, rolleStart: R, c15Scharf: [] });
    rendern(RechteMatrix, p(alt.sb));
    rendern(RechteMatrix, p(neu.sb));
    neu.los(); await kurz(); alt.los(); await kurz();
    return rendern(RechteMatrix, p(neu.sb)).map((x) => x.props && x.props["data-anker"]).filter(Boolean);
  };
  it("AUS (hier) : la dernière réponse arrivée gagne — l'ancien catalogue s'affiche", async () => {
    const a = await ablauf();
    expect(a).toContain("recht.test.alt.teamleiter");
    expect(a).not.toContain("recht.test.neu.teamleiter");
  });
  it("AN : seul le client actuel compte", async () => {
    AN();
    const a = await ablauf();
    expect(a).toContain("recht.test.neu.teamleiter");
    expect(a).not.toContain("recht.test.alt.teamleiter");
  });
});

describe("⑤ « Module je Profil » : l'état actuel est dans la liste", () => {
  let server;
  beforeEach(async () => { server = await welt(); server.sofort = true; });
  const spiel = (r) => rendern(ModuleJeProfil, { supabase: server.supabase, rolleStart: r });

  it("AUS (hier) : Mitarbeiter › Mein Konto vaut « kein », la liste n'offre que « lesen »", () => {
    expect(modusVon("konto", rechteVonRolle("mitarbeiter")), "prémisse : le profil n'a pas le menu").toBe("kein");
    const feld = anker(spiel("mitarbeiter"), "module.konto.mitarbeiter");
    expect(feld.props.value).toBe("kein");
    expect(optionen(feld)).toEqual(["lesen"]);
  });
  it("AN : « kein » est dans la liste et choisi ; « lesen » puis retour à « kein » = aucune modification", () => {
    AN();
    let k = spiel("mitarbeiter");
    let feld = anker(k, "module.konto.mitarbeiter");
    expect(feld.props.value).toBe("kein");
    expect(optionen(feld)).toEqual(["kein", "lesen"]);
    feld.props.onChange({ target: { value: "lesen" } });
    k = spiel("mitarbeiter");
    expect(anker(k, "module.speichern").props.disabled).toBe(false);
    anker(k, "module.konto.mitarbeiter").props.onChange({ target: { value: "kein" } });
    k = spiel("mitarbeiter");
    expect(k.filter((x) => x.props && x.props.className === "err")).toEqual([]);
    expect(anker(k, "module.speichern").props.disabled).toBe(true);
  });
});
