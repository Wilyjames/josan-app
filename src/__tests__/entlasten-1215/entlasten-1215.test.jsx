// ============================================================
//  REPRISE · U (15.12.2026) — hotfix:entlasten_1215 (« l'app est bonne mais surchargée », demande de la propriétaire).
//   ① le module pur : le salut à l'heure de Berlin (jamais celle de l'appareil), le prénom seul, la ligne résumé tirée
//      des mots du bloc, la bande sans heures sous la protection de la paie, le choix gardé (un oui / non par bloc) ;
//   ② AUS (clé absente, « aus », « AN », vide) : À L'OCTET l'app d'avant — chaque fichier touché est rendu contre sa
//      version de la base 2cfbe7e8a3 (copie temporaire à côté de lui, effacée ensuite), sous la carte de prod ;
//   ③ AN : le salut « Guten Tag, <Vorname> » revient en tête de la Lage ; un bloc replié garde UNE ligne (titre, ses
//      chiffres, « Mehr anzeigen ») et son contenu reste monté ; <button aria-expanded aria-controls> ; Kosten : le titre
//      seul (aucun chiffre de paie relu) ; Kette der Stunde, héros et quatre tuiles jamais repliés ;
//   ④ les fichiers épinglés : nombre de lignes inchangé ; App.jsx : aucune ligne ajoutée ; aucun <select>, date, px.
//  Carte : la carte de prod (fixtures/carte-prod-zpkey-plus5.json, 1617 clés) + les clés du train. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { vorParcours } from "../c2-parcours-1222/_komplemente.js";
import { ohneHerkunft } from "../c2-parcours-1222/_komplementeMaKopf1223.js";   // MaKopfTor.jsx : sa seule liste fermée

vi.setConfig({ testTimeout: 180000 });
const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../..");
const lies = (f) => fs.readFileSync(path.join(WURZEL, f), "utf8");
const SCHALTER = "hotfix:entlasten_1215";
const BASIS_SHA = "2cfbe7e8a3";
// REPRISE K8/9/12 (fusion reprise/pose-1215c, 15.12) : LeitstandPremium porte sous hotfix:lesbar_1215 (AN en prod) le cadre
// R52 de la correction 8. Sa base devient 429a83a5f6 = 2cfbe7e8a3 + les seules lignes K8/9/12 de ce fichier (git diff
// 2cfbe7e8a3 429a83a5f6 -- ce fichier : l'import lageRahmen, le cadre du héros, le clic sans écriture).
const BASIS_FUER = { "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx": "429a83a5f6" };
// REPRISE K8c (registre Z · E8, 15.12) : la ligne de KetteResteKarte passe en plus la KW du curseur (kw=…), lue seulement
// sous hotfix:lesbar_1215. Ce complément de ligne est posé sur la copie de base — remplacement exact, présent une seule fois.
// WILY-1224 (ordre du Chef, 24.12.) : la ligne « Mehr » et le titre des Aufträge portent le nouveau nom de l'assistant.
const ALT = ["Jo", "san"].join("");   // le nom dans la copie de base ; en deux morceaux, un remplacement de texte dans tout le dépôt ne l'emporte plus
const BASIS_ZUSATZ = { "src/modules/smart/components/Lage.jsx": [["{tt(\"Vorschau, Dossiers, " + ALT + "\")}", "{tt(\"Vorschau, Dossiers, Wily\")}"], ["aria-label={tt(\"Deine Aufträge an " + ALT + "\")}", "aria-label={tt(\"Deine Aufträge an Wily\")}"], [">{tt(\"Deine Aufträge an " + ALT + "\")}<", ">{tt(\"Deine Aufträge an Wily\")}<"]], "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx": [["kette={kette} soll={soll} /> : null}{/* AUTO-LN", "kette={kette} soll={soll} kw={kwText(r.fenster ? r.fenster.montag : null, r.fenster ? r.fenster.bis : null)} /> : null}{/* AUTO-LN"]] };
const PROD = JSON.parse(fs.readFileSync(path.join(HIER, "fixtures/carte-prod-zpkey-plus5.json"), "utf8"));
for (const k of ["hotfix:machbarkeit_paar_1215", "hotfix:lesbar_1215", "hotfix:regler_messung_1215"]) PROD[k] = "an";
const AUS_WERTE = [undefined, "aus", "AN", ""];
const karte = (v) => { const k = { ...PROD }; if (v !== undefined) k[SCHALTER] = v; return k; };

async function lade(k) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (x) => (ls.has(x) ? ls.get(x) : null), setItem: (x, v) => ls.set(x, String(v)), removeItem: (x) => ls.delete(x), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
  return ls;
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

// La version de la base d'un fichier, posée à côté de lui (ses imports relatifs restent justes), effacée à la fin.
const KOPIEN = [];
let gitOk = true;
try { for (const x of [BASIS_SHA, ...Object.values(BASIS_FUER)]) execFileSync("git", ["cat-file", "-e", x + "^{commit}"], { cwd: WURZEL, stdio: "ignore" }); } catch { gitOk = false; }
function basisKopie(rel) {
  let alt = execFileSync("git", ["show", `${BASIS_FUER[rel] || BASIS_SHA}:${rel}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
  for (const [vor, nach] of BASIS_ZUSATZ[rel] || []) { if (alt.split(vor).length !== 2) throw new Error(`${rel} : complément K8c introuvable ou multiple`); alt = alt.replace(vor, nach); }
  const ext = path.extname(rel);
  const ziel = path.join(WURZEL, path.dirname(rel), `.basis-entlasten-${process.pid}-${path.basename(rel, ext)}${ext}`);
  fs.writeFileSync(ziel, alt);
  KOPIEN.push(ziel);
  return ziel;
}
afterAll(() => { for (const f of KOPIEN) try { fs.unlinkSync(f); } catch { /* déjà effacée */ } });

// ------------------------------------------------------------------------------------------------
describe("① le module pur", () => {
  it("le salut suit l'heure de Berlin, hiver et été, quel que soit le fuseau de la machine", async () => {
    const M = await import("../../lib/hotfixEntlasten1215.js");
    const fall = [["2026-12-15T05:30:00Z", "Guten Morgen", 6], ["2026-12-15T09:59:00Z", "Guten Morgen", 10], ["2026-12-15T10:00:00Z", "Guten Tag", 11],
      ["2026-12-15T13:30:00Z", "Guten Tag", 14], ["2026-12-15T16:59:00Z", "Guten Tag", 17], ["2026-12-15T17:00:00Z", "Guten Abend", 18],
      ["2026-12-15T23:30:00Z", "Schöne Nacht", 0], ["2026-12-16T03:59:00Z", "Schöne Nacht", 4], ["2026-07-15T03:30:00Z", "Guten Morgen", 5],
      ["2026-07-15T09:30:00Z", "Guten Tag", 11], ["2026-07-15T15:30:00Z", "Guten Tag", 17], ["2026-07-15T16:30:00Z", "Guten Abend", 18]];
    for (const [iso, wort, stunde] of fall) {
      expect(M.berlinStunde(new Date(iso)), iso).toBe(stunde);
      expect(M.grussWort(new Date(iso)), iso).toBe(wort);
    }
    expect(M.grussWort(new Date("x"))).toBe("Guten Tag");
    expect(M.grussDatum(new Date("2026-12-15T13:30:00Z"))).toBe("Dienstag, 15. Dezember · KW 51");
    expect(M.grussDatum(new Date("2026-12-31T23:30:00Z"))).toMatch(/^Freitag, 1\. Januar · KW 53$/);
  });
  it("le prénom seul ; jamais une adresse, un identifiant ou un rôle", async () => {
    const M = await import("../../lib/hotfixEntlasten1215.js");
    expect(M.vornameAus("Ilka Brandhorst (erfunden)")).toBe("Ilka");
    expect(M.vornameAus("Maren (erfunden)")).toBe("Maren");
    for (const x of ["", null, "ilka@example.invalid", "3f2a7c1e-0b9d-4f6e-9a1c-2b3d4e5f6a7b", "master", "Admin", "Dispo", "Mitarbeiter"]) expect(M.vornameAus(x), String(x)).toBe("");
    expect(M.gruss({ jetzt: new Date("2026-12-15T13:30:00Z"), name: "Maren (erfunden)" })).toMatchObject({ wort: "Guten Tag", vorname: "Maren" });
  });
  it("la ligne résumé : les mots du bloc, sans gestes ni sur-titres ni titre redit ; au plus trois lignes", async () => {
    const M = await import("../../lib/hotfixEntlasten1215.js");
    expect(M.kurzAusZeilen(["ZWILLING · ABLAUF", "Mein Regelkreis · Geschäftsführung", "3 Aufgaben offen · KW 51", "Warum?", "KW 52 im Plan öffnen", "3 Aufgaben offen · KW 51", "12 Std. gebunden", "noch eine"], { titel: "Mein Regelkreis" }))
      .toBe("Geschäftsführung · 3 Aufgaben offen · KW 51 · 12 Std. gebunden");
    expect(M.kurzAusZeilen(["x".repeat(300)]).length).toBe(220);
    expect(M.istEinzeiler(["Kein Sonderfall offen"])).toBe(true);
    expect(M.istEinzeiler(["a", "b"])).toBe(false);
  });
  it("la bande : « Std. », jamais « h » ; sous la paie, aucune heure ; le détail du Leitstand avec sa semaine", async () => {
    const M = await import("../../lib/hotfixEntlasten1215.js");
    expect(M.bandKurz({ anzahl: 17, stunden: 197.5, ungemessen: 2 })).toBe("17 Punkte warten · 197,5 Std. im Spiel · 2 nicht gemessen");
    expect(M.bandKurz({ anzahl: 1, stunden: 4, schutz: "lohn" })).toBe("1 Punkt wartet");
    expect(M.bandKurz(null)).toBe("");
    expect(M.leitstandDetailKurz({ ausnahmen: 6, blockaden: 5, woche: "KW 51" })).toBe("6 Sonderfälle mit Handlung offen · 5 Blockaden offen · KW 51");
    expect(M.leitstandDetailKurz({ ausnahmen: 0, blockaden: 1 })).toBe("Kein Sonderfall offen · 1 Blockade offen");
  });
  it("le choix gardé : un oui / non par bloc, rien d'autre ; le registre vide ne fait rien", async () => {
    const ls = await lade(karte("an"));
    const M = await import("../../lib/hotfixEntlasten1215.js");
    expect(M.falteGemerkt("lage.ziele")).toBe(null);
    M.falteMerken("lage.ziele", true); M.falteMerken("plan.kosten.kosten", false);
    expect(M.falteGemerkt("lage.ziele")).toBe(true);
    expect(M.falteGemerkt("plan.kosten.kosten")).toBe(false);
    expect([...ls.keys()]).toEqual([M.FALTEN_SPEICHER]);
    expect(JSON.parse(ls.get(M.FALTEN_SPEICHER))).toEqual({ "lage.ziele": true, "plan.kosten.kosten": false });
    expect(M.faltenOeffnenFuer("lage.ziele")).toBe(0);
    let auf = 0; const weg = M.falteAnmelden({ enthaelt: (a) => a === "x.y", oeffnen: () => { auf += 1; } });
    expect(M.faltenOeffnenFuer("x.y")).toBe(1); expect(auf).toBe(1); weg();
    expect(M.faltenImRegister()).toBe(0);
  });
  it("la clé : seul « an » allume ; carte absente ou illisible : éteinte", async () => {
    for (const v of AUS_WERTE) { await lade(karte(v)); expect((await import("../../lib/hotfixEntlasten1215.js")).entlastenAn(), String(v)).toBe(false); }
    await lade(karte("an")); expect((await import("../../lib/hotfixEntlasten1215.js")).entlastenAn()).toBe(true);
  });
});

// ------------------------------------------------------------------------------------------------
//  ② AUS à l'octet : chaque fichier touché contre sa version de la base, même carte, mêmes données.
// ------------------------------------------------------------------------------------------------
const JETZT = "2026-12-15T13:30:00.000Z";
const befund = () => ({ ueber: "Zwilling · Test", titel: "Zwei Dinge", zahlen: [{ n: 2, text: "offen" }, { n: 4, text: "Std. gebunden" }], zeilen: [{ tag: "Mo", wer: "Person A (erfunden)", grund: "weil" }] });
const fall = (id, ziel) => ({ id, regel: "einweisung_fehlt", schwere: "orange", impakt: "sicherheit", text: "Einweisung fehlt", ursache: "Für die Schicht ist keine Einweisung eingetragen.",
  ziel, anker: `${ziel}.x`, anzahl: 1, beleg: {}, nichtGemessen: false, baustelle: "Baustelle Nord (erfunden)" });
const kinder = () => [h("div", { key: "a", "data-x": "1" }, "Plan A (erfunden) · 12 Std."), h("p", { key: "b" }, "zwei")];

/** Les rendus de chaque fichier, pour un module donné (base ou aujourd'hui). */
const RENDUS = {
  "src/modules/einsatzsteuerung/components/DispoFalten.jsx": async (p) => {
    const { DispoFalte, DispoFalten } = await import(/* @vite-ignore */ p);
    const out = [];
    for (const telefon of [false, true]) {
      out.push(r(h(DispoFalte, { k: "qualitaet", titel: "Planungsqualität", zahl: 3, telefon, offen: false }, kinder())));
      out.push(r(h(DispoFalte, { k: "kosten", titel: "Kosten", telefon, offen: true }, kinder())));
      out.push(r(h(DispoFalte, { k: "assistent", titel: "Planungsassistent", telefon }, null)));
      out.push(r(h(DispoFalten, { telefon }, h(DispoFalte, { k: "kosten", titel: "Kosten", telefon }, "K"), h("div", { falteK: "assistent" }, "Assistent"), h("section", null, "frei"))));
    }
    return out.join("\n");
  },
  "src/modules/zwillingRegler/verhalten/ZwillingBefund.jsx": async (p) => {
    const Z = (await import(/* @vite-ignore */ p)).default;
    return [r(h(Z, { an: true, rechne: befund, daten: {}, ueber: "Zwilling · Test" })), r(h(Z, { an: true, rechne: () => ({ titel: "Nichts", ruhig: true }), daten: {} })), r(h(Z, { rechne: befund, daten: {} }))].join("\n");
  },
  "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx": async (p) => {
    const B = (await import(/* @vite-ignore */ p)).default;
    return ["plan", "lage", "personal", "lohn"].map((v) => r(h(B, { view: v, drole: "chefin", ansichten: [v], jetzt: JETZT, faelle: [fall("a", v), fall("b", v)] }))).join("\n");
  },
  "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx": async (p) => {
    const W = await import("../../modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js");
    const { PROJEKTE, daten } = await import("../../modules/zwillingRegler/__tests__/kette-im-leitstand-1214.welt.js");
    const woche = await import("../../lib/woche.js");
    woche.setBestaetigungsTor(W.bestaetigungsTor()); woche.setDurchfuehrung({});
    (await import("../../modules/zwillingRegler/q3/SchichtLv.jsx")).schichtLvLeserSetzen(async () => ({ projekte: PROJEKTE(), sd: null }));
    const { LeitstandPremiumAnsicht } = await import(/* @vite-ignore */ p);
    return [null, 3, 7].map((o) => r(h(LeitstandPremiumAnsicht, { daten: daten(), faelle: [], heute: W.HEUTE, jetzt: new Date(W.JETZT), darf: true, onGehZu: () => {}, offenStart: o }))).join("\n");
  },
  "src/modules/zwillingRegler/leitstand/Leitstand.jsx": async (p) => {
    const W = await import("../../modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js");
    const { daten } = await import("../../modules/zwillingRegler/__tests__/kette-im-leitstand-1214.welt.js");
    const woche = await import("../../lib/woche.js");
    woche.setBestaetigungsTor(W.bestaetigungsTor()); woche.setDurchfuehrung({});
    const { LeitstandAnsicht } = await import(/* @vite-ignore */ p);
    return [null, 4].map((o) => r(h(LeitstandAnsicht, { daten: daten(), faelle: [], heute: W.HEUTE, jetzt: new Date(W.JETZT), darf: true, onGehZu: () => {}, offenStart: o }))).join("\n");
  },
  "src/modules/smart/components/Lage.jsx": async (p) => {
    const Lage = (await import(/* @vite-ignore */ p)).default;
    const { lageFuer } = await import("../../lib/smart/lage.js");
    const out = [];
    for (const drole of ["chefin", "einsatzleiter"]) {
      const lage = lageFuer(drole, { jetzt: JETZT }, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: {} });
      out.push(r(h(Lage, { drole, jetzt: JETZT, name: "Maren (erfunden)", lage, radarLaden: async () => null, relaisLaden: async () => null })));
    }
    return out.join("\n");
  },
  "src/modules/ma-design/MaKopfTor.jsx": async (p) => {
    const K = (await import(/* @vite-ignore */ p)).default;
    const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
    return ["heute", "plan", "zeit"].flatMap((tab) => [false, true].map((nurLesen) => r(h(QueryClientProvider, { client: new QueryClient() }, h(K, { name: "Linus Tannreich (erfunden)", tab, nurLesen, daten: { schichten: [] }, meId: "m1", alt: false }))))).join("\n");
  },
};

describe("② AUS : à l'octet, contre la base " + BASIS_SHA, () => {
  for (const [rel, rendu] of Object.entries(RENDUS)) {
    it.skipIf(!gitOk)(rel.split("/").pop() + " : clé absente / « aus » / « AN » / vide = la version de la base", async () => {
      const kopie = basisKopie(rel);
      await lade(karte(undefined));
      const alt = await rendu(kopie);
      expect(alt.length).toBeGreaterThan(20);
      for (const v of AUS_WERTE) {
        await lade(karte(v));
        expect(await rendu(path.join(WURZEL, rel)), `${rel} · ${String(v)}`).toBe(alt);
      }
      // AN change bien quelque chose (sinon le banc ne prouverait rien) — sauf MaKopfTor sans titre
      if (rel.endsWith("leitstand/Leitstand.jsx")) return;   // ses deux plis sont dans l'export par défaut (lecture des données) : AUS seul ici
      await lade(karte("an"));
      expect(await rendu(path.join(WURZEL, rel))).not.toBe(alt);
    });
  }
  it("App.jsx et kachelHf1214 : les seules lignes touchées appellent le registre, vide sous AUS", () => {
    const app = lies("src/legacy/App.jsx").split("\n");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(app[4685]).toMatch(/^\s*faltenOeffnenFuer\(a\);const el=document\.querySelector/);
    expect(app[522]).toContain('import { faltenOeffnenFuer } from "../lib/hotfixEntlasten1215.js"; // 06.11 hotfix');
    expect(lies("src/modules/zwillingRegler/premium/kachelHf1214.jsx")).toContain("if (vorher) vorher(); faltenOeffnenFuer(anker);");
  });
});

// ------------------------------------------------------------------------------------------------
describe("③ AN : accueil, blocs repliés avec une ligne, rien de retiré", () => {
  it("EntlastenFalte : <button aria-expanded aria-controls>, une ligne résumé, « Mehr anzeigen », contenu monté", async () => {
    await lade(karte("an"));
    const F = await import("../../components/EntlastenFalte.jsx");
    const html = r(h(F.default, { id: "lage.ziele", titel: "Ziele", kurz: "3 Ziele · 2 erreicht · KW 51" }, kinder()));
    expect(html).toMatch(/<section class="ef"[^>]*data-falte="lage\.ziele">/);         // replié : sans data-offen
    expect(html).toMatch(/<button type="button" class="ef-kopf"[^>]*aria-expanded="false"[^>]*aria-controls="([^"]+)"/);
    const id = html.match(/aria-controls="([^"]+)"/)[1];
    expect(html).toContain(`id="${id}"`);
    expect(html).toContain("3 Ziele · 2 erreicht · KW 51");
    expect(html).toContain("Mehr anzeigen");
    expect(html).toContain("Plan A (erfunden) · 12 Std.");       // replié ≠ retiré : le contenu reste là (hidden)
    expect(html).toMatch(/class="ef-koerper"[^>]*hidden=""/);
    const offen = r(h(F.default, { id: "plan.x", titel: "X", standardOffen: true }, kinder()));
    expect(offen).toContain('aria-expanded="true"'); expect(offen).toContain("Weniger"); expect(offen).not.toMatch(/class="ef-koerper"[^>]*hidden/);
    expect(r(h(F.default, { id: "leer", titel: "Leer" }, null))).toBe("");
    for (const v of AUS_WERTE) { await lade(karte(v)); const G = await import("../../components/EntlastenFalte.jsx"); expect(r(h(G.default, { id: "a", titel: "A" }, kinder()))).toBe(r(h("div", null, kinder())).slice(5, -6)); }
  });
  it("Kosten (Wochenplan) : le titre seul, aucun chiffre relu", async () => {
    await lade(karte("an"));
    const { DispoFalte } = await import("../../modules/einsatzsteuerung/components/DispoFalten.jsx");
    const html = r(h(DispoFalte, { k: "kosten", titel: "Kosten", telefon: false }, h("div", null, "Lohnkosten 1.234 € (erfunden)")));
    const kopf = html.slice(html.indexOf(">", html.indexOf('class="ef-kopf"')) + 1, html.indexOf("</button>")).replace(/<[^>]*>/g, " ");   // le texte de la ligne repliée
    expect(kopf).toContain("Kosten"); expect(kopf).not.toMatch(/\d/); expect(html).not.toContain("ef-kurz");
  });
  it("la Lage : « Guten Tag, Maren » en tête ; héros, Kette et tuiles du Leitstand jamais repliés ; le reste replié", async () => {
    await lade(karte("an"));
    const Lage = (await import("../../modules/smart/components/Lage.jsx")).default;
    const { lageFuer } = await import("../../lib/smart/lage.js");
    const lage = lageFuer("chefin", { jetzt: JETZT }, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: {} });
    const chefin = r(h(Lage, { drole: "chefin", jetzt: JETZT, name: "Maren (erfunden)", lage, radarLaden: async () => null, relaisLaden: async () => null }));
    expect(chefin).toMatch(/data-anker="entlasten\.gruss\.text"[^>]*>Guten Tag, <span[^>]*>Maren<\/span>/);
    expect(chefin).not.toContain("erfunden)</span>");
    expect(chefin).toContain("Dienstag, 15. Dezember · KW 51");
    expect(chefin.indexOf("entlasten.gruss")).toBeLessThan(chefin.indexOf('data-anker="lage.schirm"') + 400);
    for (const f of ["lage.ablauf-kontrolle", "lage.vorausblick", "lage.ziele", "lage.relais", "lage.radar"]) if (chefin.includes(`data-falte="${f}"`)) expect(chefin).toContain(`data-falte="${f}"><button`);
    expect((chefin.match(/data-falte="lage\./g) || []).length).toBeGreaterThanOrEqual(1);
  });
  it("le Leitstand premium : la Kette et les quatre tuiles avant le pli « Leitstand im Detail », qui garde sa ligne", async () => {
    await lade(karte("an"));
    const html = await RENDUS["src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx"](path.join(WURZEL, "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx"));
    const falte = html.indexOf('data-falte="leitstand.detail"');
    expect(falte).toBeGreaterThan(0);
    expect(html.indexOf("zls-kacheln")).toBeLessThan(falte);
    expect(html.indexOf('data-anker="zwilling.leitstand.kette"')).toBeLessThan(falte);
    expect(html.slice(falte, falte + 1500)).toMatch(/Leitstand im Detail.*(Sonderf[äa]ll|Blockade).*Mehr anzeigen/s);
  });
  it("le Mitarbeiter : « Guten Tag, Linus » sur la petite ligne de chaque onglet ; en lecture seule, rien", async () => {
    await lade(karte("an"));
    const html = await RENDUS["src/modules/ma-design/MaKopfTor.jsx"](path.join(WURZEL, "src/modules/ma-design/MaKopfTor.jsx"));
    expect(html).toMatch(/data-anker="ma-kopf-datum"><span class="ef-ma-gruss"[^>]*><b class="ef-ma-gruss-t">(?:Guten (?:Morgen|Tag|Abend)|Gute Nacht|Hallo), <span class="ef-gruss-name">Linus<\/span><\/b><span class="ef-ma-gruss-tag"><span class="ef-ma-sep"> · <\/span>/);   // l'heure réelle de la machine : seul le mot change
    expect(html).not.toContain("Tannreich ·");
  });
});

// ------------------------------------------------------------------------------------------------
describe("④ les règles du dépôt", () => {
  const ZEILEN = { "src/legacy/App.jsx": 22520, "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx": 236, "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx": 195,
    "src/modules/einsatzsteuerung/components/DispoFalten.jsx": 67, "src/modules/smart/components/Lage.jsx": 600, "src/modules/zwillingRegler/leitstand/Leitstand.jsx": 350,
    "src/modules/zwillingRegler/verhalten/ZwillingBefund.jsx": 131, "src/modules/ma-design/MaKopfTor.jsx": 154, "src/modules/zwillingRegler/premium/kachelHf1214.jsx": 112 };
  it("fichiers touchés : nombre de lignes de la base, aucune ligne ajoutée", () => {
    for (const [f, n] of Object.entries(ZEILEN)) expect((f.endsWith("/MaKopfTor.jsx") ? ohneHerkunft(lies(f)) : vorParcours(f, lies(f))).split("\n").length - 1, f).toBe(n);   // les compléments nommés du 22.12 retirés mot pour mot
  });
  it("le neuf : aucun <select>, aucun champ date / time, aucun px hors 1px, aucun #000, aucun « h » pour les heures", () => {
    for (const f of ["src/components/EntlastenFalte.jsx", "src/lib/hotfixEntlasten1215.js"]) {
      const t = lies(f);
      expect(t, f).not.toMatch(/<select|type=["'](date|time)/);
      expect(t.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+px/);
      expect(t, f).not.toMatch(/#000\b/);
      expect(t, f).not.toMatch(/\d\s?h\b/);
    }
  });
  it("la fiche dit la clé et son retour", () => {
    const t = lies("docs/schalter/hotfix-entlasten-1215.md");
    expect(t.split("\n")[0]).toBe("# hotfix:entlasten_1215");
    expect(t).toMatch(/Rückweg/);
  });
});
