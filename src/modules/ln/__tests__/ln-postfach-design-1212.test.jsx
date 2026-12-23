// ============================================================
//  BANC · M3 12.12.2026 — ln:postfach_design_1212 (le LN-Postfach refait + trois corrections de lecture +
//  l'onglet « Projekte »). Fiche : docs/schalter/ln-postfach-design-1212.md
//
//  ① AUS (carte vide, « aus », « ein », true, carte qui jette) : le balisage du Postfach (quatre onglets) et
//    de la tafel Eingang est celui d'AVANT, à l'octet — empreintes prises sur c09a5b870c avec ce même monde
//    (_ln-postfach-1212-welt.js), même horloge ; aucune classe nouvelle.
//  ② AN : racines `ln-p1212`, onglet « Projekte », ligne en colonnes (numéro de LN, période, KW, zustand,
//    source…, action alignée) ; la feuille : chaque sélecteur passe par `.ln-p1212`.
//  ③ (a) une Baustelle de projet (sans A-Nr) se regroupe par Projekt-Nr / lnProjekt / lettre du numéro ;
//    plus de « Name oder A-Nummer fehlt » pour elle. AUS : la phrase d'hier.
//  ④ (b) un LN né dans l'app « zu ergänzen » / « Entwurf », sans signature ni papier ni Einreichung =
//    « Vorbereitet · zu ergänzen », pas « Eingegangen, zu prüfen » ; il n'est plus « offen ».
//  ⑤ (c) le numéro de LN (F/K/L/M-…) en tête de ligne.
//  ⑥ séparation : un LN de projet n'est QUE dans l'onglet Projekte ; un LN hors projet n'y est JAMAIS.
//  ERFUNDENE DATEN (P-…).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
const WELT = vi.hoisted(() => ({ dokumente: [], projekte: [] }));
vi.mock("@tanstack/react-query", () => ({
  onlineManager: { isOnline: () => true, subscribe: () => () => {} },   // 23.12 : data/queryClient.js les lit au chargement (reprise après une coupure)
  useQuery: ({ queryKey, enabled }) => {
    const k = (queryKey || []).map(String);
    if (enabled === false) return { data: undefined };
    if (k[0] === "dokumente") return { data: WELT.dokumente };
    if (k[0] === "projekte" && k[1] === "buero_1203") return { data: WELT.projekte };
    if (k[0] === "ln" && k[2] === "stand") return { data: { kwAbschluesse: [], erwartungen: [], ausnahmen: [], prioritaeten: {} } };
    return { data: [] };
  },
  useQueryClient: () => ({ invalidateQueries: () => {} }),
  QueryClient: class { getQueryCache() { return { subscribe: () => () => {} }; } invalidateQueries() {} },
  QueryClientProvider: ({ children }) => children,
  useMutation: () => ({ mutate: () => {}, mutateAsync: async () => {}, isPending: false }),
}));

const { default: LnPostfach } = await import("../components/LnPostfach.jsx");
const { default: LnEingangTafel } = await import("../components/LnEingangTafel.jsx");
const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");
const { lnProjektBueroSetzen } = await import("../projektBuero.js");
const { lnOrdreZutunSetzen } = await import("../lnOrdre.js");
const { LNW_VORLAGE_ID } = await import("../../../lib/lnwVordruck.js");
const { postfachRechnen } = await import("../postfachLage.js");
const { baustelleIdent, eingangsZustand, eingangOffen, eingangsListen, gruppenNachBaustelleUndZeitraum } = await import("../eingangNavigation.js");
const { LN_POSTFACH_DESIGN_1212, lnPostfachDesign1212An, istVorbereitet, lnNummerVon, projektRepere, dossiersAnreichern, pnrAusPlan } = await import("../lnPostfachDesign1212.js");
const { projektTeilen, istProjektLn, projektZustand, projektGruppen } = await import("../lnProjektPostfach.js");
const { welt } = await import("./_ln-postfach-1212-welt.js");
const { default: LnProjektTafel } = await import("../components/LnProjektTafel.jsx");

const W = welt({ vorlage: LNW_VORLAGE_ID("InfraGO") });
const karte = (k) => schalterLeserSetzen(() => k);
const AN = { [LN_POSTFACH_DESIGN_1212]: "an" };
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
function postfach(sicht) {
  WELT.dokumente = W.DOKS; WELT.projekte = W.PROJEKTE;
  return renderToStaticMarkup(createElement(LnPostfach, { data: { weeks: W.WEEKS }, week: W.WEEKS[3], lnState: W.LN_STATE, schichten: null, drole: "lnb", akteur: "P-Büro A", sichtAnfang: sicht }));
}
function rechnung() { return postfachRechnen({ dokumente: W.DOKS, lnState: W.LN_STATE, weeks: W.WEEKS }); }
function tafel() { const r = rechnung(); return renderToStaticMarkup(createElement(LnEingangTafel, { lesung: r.lesung, kaesten: r.kaesten, onOeffnen: () => {} })); }
const SICHTEN = ["zutun", "zeitraum", "deckung", "eingang"];

// Empreintes d'AVANT (c09a5b870c, même monde, même horloge, mêmes interrupteurs forcés) — UTC et Berlin.
const AUS_EMPREINTE = {
  zutun: "e996185f723931d609284e70e28671f49d91b5265ab8bf834bf55493d42ec54f",
  zeitraum: "edabc5199a541137e681c4875cd8349befb6a6f8de490c161790514b3c6ef0ed",
  deckung: "9aa29ae3645dd9ac5f30902670047493e364bcae97389e9fe12f53748521da97",
  eingang: "58083252d7e1e790e1d64825d7f616acc97b59447d77dc9395d5339d032c5b1b",
  tafel: "f8bd72b5fe02d251de39f87d6597c45a50b649d0f2efa5ea80972ea69b114137",
};

beforeAll(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-12T10:00:00Z")); lnProjektBueroSetzen(true); lnOrdreZutunSetzen(true); });
afterAll(() => { vi.useRealTimers(); lnProjektBueroSetzen(null); lnOrdreZutunSetzen(null); });
afterEach(() => { schalterLeserSetzen(null); });

describe("ln:postfach_design_1212 · ① AUS : le Postfach d'hier, à l'octet", () => {
  it("carte vide : les cinq empreintes d'avant, aucune classe nouvelle", () => {
    karte({});
    expect(lnPostfachDesign1212An()).toBe(false);
    const got = Object.fromEntries([...SICHTEN.map((s) => [s, postfach(s)]), ["tafel", tafel()]]);
    if (process.env.LNP1212_DRUCK === "1") console.log(JSON.stringify(Object.fromEntries(Object.entries(got).map(([k, v]) => [k, sha(v)]))));
    for (const [k, html] of Object.entries(got)) {
      expect(html, k).not.toMatch(/ln-p1212|p12-|ln-postfach\.sicht-projekte/);
      expect(sha(html), k).toBe(AUS_EMPREINTE[k]);
    }
  });
  it("AN doit être explicite : « aus », « ein », true, 1, une carte qui jette = AUS", () => {
    karte({});
    const ref = postfach("eingang");
    for (const v of ["aus", "ein", "AN", true, 1]) {
      karte({ [LN_POSTFACH_DESIGN_1212]: v });
      expect(lnPostfachDesign1212An(), String(v)).toBe(false);
      expect(postfach("eingang")).toBe(ref);
    }
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    expect(postfach("eingang")).toBe(ref);
  });
  it("« projekte » demandé sous AUS : l'écran retombe sur « Zu tun », comme tout mot inconnu", () => {
    karte({});
    expect(postfach("projekte")).toBe(postfach("zutun"));
  });
  it("AUS : la lecture ne pose aucun champ (pnr, lnNummer, lnProjekt) et les règles d'hier tiennent", () => {
    karte({});
    const r = rechnung();
    for (const d of r.lesung.dossiers) { expect(d.pnr).toBeUndefined(); expect(d.lnNummer).toBeUndefined(); expect(d.lnProjekt).toBeUndefined(); }
    const vb = r.lesung.dossiers.find((d) => d.id === "dok-p-0");
    expect(eingangsZustand(vb)).toBe("eingegangen");
    expect(baustelleIdent(vb).identGenau).toBe(false);
  });
});

describe("ln:postfach_design_1212 · ② AN : les racines, les onglets, la ligne", () => {
  it("la section porte ln-p1212, la tafel ln-d1211 ln-p1212, l'onglet Projekte et sa puce-lien", () => {
    karte(AN);
    const html = postfach("eingang");
    expect(html).toMatch(/<section class="lnp ln-p1212" data-sicht="eingang"/);
    expect(html).toContain('class="lnp-liste ln-d1211 ln-p1212" data-testid="ln-eingang"');
    expect(html).toContain('data-testid="ln-postfach.sicht-projekte"');
    expect(html).toMatch(/data-testid="ln-postfach\.projekt-link"[^>]*><b>6<\/b>/);
  });
  it("la ligne : bande de zustand, période, KW, source ; l'action alignée dans sa colonne", () => {
    karte(AN);
    const html = postfach("eingang");
    const zeilen = html.split('class="lnp-zeile p12-zeile"').length - 1;
    expect(zeilen).toBeGreaterThan(0);
    expect(html.split('data-testid="ln-eingang-pruefen"').length - 1).toBe(zeilen);
    for (const k of ["p12-z1", "p12-zeit", "p12-z2", "p12-quelle", "p12-datei", "p12-akt", "p12-dot"]) expect(html, k).toContain(k);
    expect(html).not.toContain("⏳ Eingegangen");   // plus d'emoji dans les titres de section
  });
  it("la feuille : chaque sélecteur passe par .ln-p1212 ; ni la feuille commune ni styles.js ne sont touchés", () => {
    const css = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ln/lnPostfachDesign1212.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/@keyframes [\w-]+ \{[^{}]*(\{[^{}]*\}[^{}]*)*\}/g, "");
    const sel = [];
    const re = /([^{}]+)\{/g; let m;
    const teile = (s) => { const out = []; let tiefe = 0, cur = ""; for (const c of s) { if (c === "(") tiefe += 1; if (c === ")") tiefe -= 1; if (c === "," && !tiefe) { out.push(cur); cur = ""; } else cur += c; } out.push(cur); return out.map((x) => x.trim()).filter(Boolean); };
    while ((m = re.exec(css))) { const s = m[1].trim(); if (!s.startsWith("@")) sel.push(...teile(s)); }
    expect(sel.length).toBeGreaterThan(100);
    for (const s of sel) expect(s, s).toContain(".ln-p1212");
    for (const k of ["p12-zeile", "p12-lnnr", "p12-zustand", "p12-projekt", "p12-prow", "p12-projekt-link", "p12-tab-n"]) expect(css, k).toContain("." + k);
    expect(css).toMatch(/@media \(max-width: 640px\)/);
    expect(css).toMatch(/\[data-theme=dark\] \.ln-p1212/);
  });
});

describe("ln:postfach_design_1212 · ③ (a) Baustelle de projet : regroupée, sans la phrase fausse", () => {
  it("le repère : Projekt-Nr du plan, sinon lnProjekt, sinon la lettre du numéro", () => {
    expect(pnrAusPlan(W.WEEKS, `${W.WEEKS[4].tag}|4`)).toBe("G000000011");
    expect(pnrAusPlan(W.WEEKS, `${W.WEEKS[4].tag}|0`)).toBe(null);
    expect(projektRepere({ pnr: "G1" })).toBe("pnr:g1");
    expect(projektRepere({ lnProjekt: "prj-9" })).toBe("projekt:prj-9");
    expect(projektRepere({ nummer: "K-2026-0001" })).toBe("ln:k");
    expect(projektRepere({ nummer: "LN-0001" })).toBe(null);
  });
  it("AN : deux semaines du même site de projet = UNE Baustelle, identGenau, sans identSatz", () => {
    karte(AN);
    const r = rechnung();
    const nord = r.lesung.dossiers.filter((d) => d.baustelle === "P-Nordufer");
    expect(nord.length).toBe(2);
    expect(new Set(nord.map((d) => d.baustelleKey)).size).toBe(2);   // deux Kästen (KW 50, KW 51)
    const g = gruppenNachBaustelleUndZeitraum(nord);
    expect(g.gruppen.length).toBe(1);
    expect(g.gruppen[0].identGenau).toBe(true);
    expect(g.gruppen[0].identSatz).toBeUndefined();
    karte({});
    const g0 = gruppenNachBaustelleUndZeitraum(rechnung().lesung.dossiers.filter((d) => d.baustelle === "P-Nordufer"));
    expect(g0.gruppen.length).toBe(2);
    expect(g0.gruppen[0].identSatz).toMatch(/Name oder A-Nummer fehlt/);
  });
  it("AN : une Baustelle sans A-Nr ET sans repère garde la phrase (rien n'est deviné)", () => {
    karte(AN);
    const x = baustelleIdent({ baustelle: "P-Ohne", baustelleKey: "w|9" });
    expect(x.identGenau).toBe(false);
  });
});

describe("ln:postfach_design_1212 · ④ (b) « Vorbereitet · zu ergänzen » n'est pas « eingegangen »", () => {
  it("les quatre LN préparés de KW 51 : vorbereitet sous AN, plus offen ; la donnée stockée reste « zu ergänzen »", () => {
    karte(AN);
    const r = rechnung();
    const vb = r.lesung.dossiers.filter((d) => /^dok-p-\d$/.test(d.id));
    expect(vb.length).toBe(4);
    for (const d of vb) { expect(istVorbereitet(d)).toBe(true); expect(eingangsZustand(d)).toBe("vorbereitet"); expect(eingangOffen(d)).toBe(false); expect(d.zustand).toBe("zu ergänzen"); }
    const l = eingangsListen(r.lesung.dossiers);
    expect(l.zaehler.vorbereitet).toBe(4);
    expect(l.listen.map((x) => x.zustand)).toEqual(["eingegangen", "zuzuordnen", "in_korrektur", "abgelehnt", "vorbereitet", "akzeptiert", "archiviert", "unbekannt"]);
    karte({});
    expect(eingangsListen(r.lesung.dossiers).zaehler.vorbereitet).toBeUndefined();
  });
  it("signé, papier rendu, Einreichung ou décision : plus « vorbereitet »", () => {
    karte(AN);
    const basis = { herkunft: "dokument", zustand: "zu ergänzen", eingang: null, nachweise: { unterschriften: [], papier: false }, kontrolle: { stand: "offen" } };
    expect(istVorbereitet(basis)).toBe(true);
    expect(istVorbereitet({ ...basis, zustand: "Entwurf" })).toBe(true);
    expect(istVorbereitet({ ...basis, zustand: "gesendet" })).toBe(false);
    expect(istVorbereitet({ ...basis, nachweise: { unterschriften: [{ zone: "ln_management" }] } })).toBe(false);
    expect(istVorbereitet({ ...basis, nachweise: { unterschriften: [], papier: true } })).toBe(false);
    expect(istVorbereitet({ ...basis, eingang: { quelle: "ln_manager" } })).toBe(false);
    expect(istVorbereitet({ ...basis, kontrolle: { stand: "angenommen" } })).toBe(false);
    expect(istVorbereitet({ ...basis, herkunft: "klassisch" })).toBe(false);
  });
});

describe("ln:postfach_design_1212 · ⑤ (c) le numéro de LN en tête", () => {
  it("lnNummerVon : lnNummer, sinon un `nummer` de la forme ; une autre Nummer n'en est pas un", () => {
    expect(lnNummerVon({ lnNummer: "K-2026-0001" })).toBe("K-2026-0001");
    expect(lnNummerVon({ nummer: "M-2026-0012" })).toBe("M-2026-0012");
    expect(lnNummerVon({ nummer: "LN-0001" })).toBe(null);
  });
  it("AN : les numéros F/K/L/M-2026-… sont lus et montrés dans l'onglet Projekte", () => {
    karte(AN);
    const r = rechnung();
    expect(r.lesung.dossiers.find((d) => d.id === "dok-p-1").lnNummer).toBe("K-2026-0012");
    const html = postfach("projekte");
    for (const n of ["F-2026-0011", "K-2026-0012", "L-2026-0013", "M-2026-0014", "F-2026-0007"]) expect(html, n).toMatch(new RegExp(`data-testid="ln-projekt-lnnummer">${n}<`));
  });
  it("AN : dossiersAnreichern n'écrit que sous la clé", () => {
    const d = [{ dokumentId: "x", baustelleKey: `${W.WEEKS[4].tag}|4` }];
    dossiersAnreichern(d, { weeks: W.WEEKS, dokumente: [{ id: "x", lnNummer: "F-2026-0001", lnProjekt: "p" }], an: false });
    expect(d[0]).toEqual({ dokumentId: "x", baustelleKey: `${W.WEEKS[4].tag}|4` });
    dossiersAnreichern(d, { weeks: W.WEEKS, dokumente: [{ id: "x", lnNummer: "F-2026-0001", lnProjekt: "p" }], an: true });
    expect(d[0]).toMatchObject({ pnr: "G000000011", lnNummer: "F-2026-0001", lnProjekt: "p" });
  });
});

describe("ln:postfach_design_1212 · ⑥ les LN de projets, à part", () => {
  const ids = (html, attr) => [...html.matchAll(new RegExp(`${attr}="([^"]+)"`, "g"))].map((m) => m[1]);
  it("la teilung : un LN de projet (lnProjekt OU Kasten d'un projet Büro) est dans `projekt`, jamais dans `ohne`", () => {
    karte(AN);
    const r = rechnung();
    const t = projektTeilen(r.lesung, { weeks: W.WEEKS, bueroProjekte: W.PROJEKTE });
    const pIds = t.projekt.map((d) => d.id).sort();
    expect(pIds.length).toBe(6);   // 5 LN nés dans l'app + 1 dépôt classique sur un Kasten de projet
    expect(pIds.filter((x) => x.startsWith("dok-p-")).length).toBe(5);
    for (const d of t.ohne.dossiers) expect(istProjektLn(d, t.kaesten), d.id).toBe(false);
    for (const d of t.projekt) expect(istProjektLn(d, t.kaesten), d.id).toBe(true);
    expect(t.ohne.dossiers.length + t.projekt.length).toBe(r.lesung.dossiers.length);
    expect(t.ohne.zaehler.gesamt).toBe(t.ohne.dossiers.length);
    // sans la liste des projets : seul `lnProjekt` sépare (le dépôt classique reste aux autres)
    expect(projektTeilen(r.lesung, { weeks: W.WEEKS, bueroProjekte: null }).projekt.length).toBe(5);
  });
  it("le rendu : les LN de projets ne sont dans AUCUN des quatre autres onglets ; l'onglet Projekte n'a qu'eux", () => {
    karte(AN);
    const r = rechnung();
    const t = projektTeilen(r.lesung, { weeks: W.WEEKS, bueroProjekte: W.PROJEKTE });
    const projekt = new Set(t.projekt.map((d) => d.id));
    for (const s of SICHTEN) {
      const html = postfach(s);
      for (const id of projekt) expect(html.includes(`"${id}"`) || html.includes(id + "\""), `${s} montre ${id}`).toBe(false);
      for (const n of ["F-2026-0011", "K-2026-0012"]) expect(html, `${s} : ${n}`).not.toContain(n);
    }
    const p = postfach("projekte");
    const zeilen = ids(p, 'data-testid="ln-projekt-zeile" data-dossier');
    expect(zeilen.sort()).toEqual([...projekt].sort());
    expect(p).not.toContain('data-testid="ln-eingang"');
    expect(ids(p, 'data-testid="ln-projekt" data-projekt').length).toBe(4);
    expect(p).toMatch(/data-testid="ln-projekt-pnr">Projekt-Nr\.(<!-- -->)? (<!-- -->)?G000000011</);
  });
  it("le zustand d'un LN de projet, en mots du parcours Büro", () => {
    expect(projektZustand({ zustand: "zu ergänzen", kontrolle: { stand: "offen" } })).toBe("vorbereitet");
    expect(projektZustand({ zustand: "Entwurf", offenePflicht: [], kontrolle: { stand: "offen" } })).toBe("entwurf");
    expect(projektZustand({ zustand: "Entwurf", nachweise: { unterschriften: [{ zone: "ln_management" }] } })).toBe("buero");
    expect(projektZustand({ zustand: "Entwurf", freigabe: { am: "x" } })).toBe("freigegeben");
    expect(projektZustand({ zustand: "gesendet" })).toBe("versendet");
    expect(projektZustand({ zustand: "unterschrieben" })).toBe("unterschrieben");
    expect(projektZustand({ zustand: "gesendet", kontrolle: { stand: "angenommen" } })).toBe("akzeptiert");
    expect(projektZustand({ zustand: "archiviert" })).toBe("archiviert");
  });
  it("les groupes : projet (titre, Projekt-Nr), puis KW décroissante, puis numéro", () => {
    karte(AN);
    const t = projektTeilen(rechnung().lesung, { weeks: W.WEEKS, bueroProjekte: W.PROJEKTE });
    const g = projektGruppen(t.projekt, { bueroProjekte: W.PROJEKTE, kaesten: t.kaesten });
    const nord = g.find((x) => x.pnr === "G000000011");
    expect(nord.titel).toBe("P-Projekt Nordufer");
    expect(nord.wochen.map((w) => w.schluessel)).toEqual(["2026-W51", "2026-W50"]);
    expect(nord.zaehler.vorbereitet).toBe(1);
    expect(nord.zaehler.versendet).toBe(1);
  });
});

describe("ln:postfach_design_1212 · ⑦ hotfix 12.12 (capture 28) : colonne de 930 px, numéro cohérent, archivés repliés", () => {
  const CSS = () => fs.readFileSync(path.resolve(process.cwd(), "src/modules/ln/lnPostfachDesign1212.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  it("la feuille suit la COLONNE (container queries), sans marge négative ni action positionnée", () => {
    const css = CSS();
    expect(css).toMatch(/container: p12-lnp \/ inline-size/);
    expect(css).toMatch(/container: p12-col \/ inline-size/);
    expect(css).toMatch(/@container p12-col \(max-width: 1100px\)/);
    expect(css).toMatch(/@container p12-col \(max-width: 720px\)/);
    expect(css).not.toMatch(/margin[^;{}]*:\s*-\d|margin[^;{}]*\s-\d/);
    // la ligne de projet : des zones de grille, l'action n'est jamais en position absolue
    expect(css).toMatch(/grid-template-areas: "nr site zeit zst akt"/);
    expect(css).toMatch(/grid-template-areas: "nr site zeit zeit" ". . zst akt"/);
    expect(css).toMatch(/\.p12-prow > \* \{ min-width: 0; \}/);
    const akt = css.match(/\.p12-prow > \.p12-akt \{[^}]*\}/g) || [];
    for (const r of akt) expect(r).not.toMatch(/position:\s*absolute/);
    // la règle des lignes de projet ne dépend plus de la fenêtre
    for (const m of css.matchAll(/@media[^{]*\{([\s\S]*?)\n\}/g)) expect(m[1], m[0].slice(0, 40)).not.toContain(".p12-prow");
    // un conteneur de requête est étiré (sinon il retombe à 0 px dans la grille « start » de la maison)
    expect(css).toMatch(/\.p12-projekte, \.ln-p1212\.ln-p1212\[data-testid="ln-eingang"\] \{[^}]*width: 100%/);
  });
  it("la carte ouverte lit le numéro comme la ligne (lnNummerVon), plus « ohne Nummer » sous AN", () => {
    const jsx = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ln/components/LnPostfach.jsx"), "utf8");
    expect(jsx).toContain('{p12 && lnNummerVon(d) ? lnNummerVon(d) : d.nummer ? d.nummer : tt("ohne Nummer")}');
    karte(AN);
    const d = rechnung().lesung.dossiers.find((x) => x.id === "dok-p-1");
    expect(d.nummer).toBe(null);            // le champ d'en-tête est vide…
    expect(lnNummerVon(d)).toBe("K-2026-0012");   // …le numéro du LN est là, et la carte le montre
  });
  it("les LN archivés d'un projet : repliés par défaut, hors des semaines", () => {
    karte(AN);
    const arch = (i) => ({ id: "arch-" + i, herkunft: "dokument", zustand: "archiviert", lnProjekt: "prj-1", lnNummer: "K-2026-000" + i,
      baustelle: "P-Hafenkante", zeitraum: { von: "2026-11-2" + i, bis: "2026-11-2" + i }, zeitraumBestaetigt: true, kontrolle: { stand: "offen" } });
    const offen = { id: "offen-1", herkunft: "dokument", zustand: "zu ergänzen", lnProjekt: "prj-1", lnNummer: "K-2026-0009",
      baustelle: "P-Hafenkante", zeitraum: { von: "2026-12-14", bis: "2026-12-18" }, zeitraumBestaetigt: true, kontrolle: { stand: "offen" } };
    const html = renderToStaticMarkup(createElement(LnProjektTafel, { dossiers: [offen, arch(1), arch(2)], bueroProjekte: W.PROJEKTE, onOeffnen: () => {} }));
    expect(html).toMatch(/<details class="p12-archiv" data-testid="ln-projekt-archiv"><summary>/);   // sans « open »
    const archivTeil = html.slice(html.indexOf('data-testid="ln-projekt-archiv"'));
    expect(archivTeil).toContain('data-dossier="arch-1"');
    expect(archivTeil).toContain('data-dossier="arch-2"');
    const wochenTeil = html.slice(0, html.indexOf('data-testid="ln-projekt-archiv"'));
    expect(wochenTeil).not.toContain("arch-");
    expect(wochenTeil).toContain('data-dossier="offen-1"');
    // ouvert si le LN choisi est archivé
    const auf = renderToStaticMarkup(createElement(LnProjektTafel, { dossiers: [offen, arch(1)], bueroProjekte: W.PROJEKTE, gewaehlt: "arch-1", onOeffnen: () => {}, detail: () => "DETAIL" }));
    expect(auf).toMatch(/<details class="p12-archiv" data-testid="ln-projekt-archiv" open="">/);
    expect(auf).toContain("DETAIL");
  });
});

