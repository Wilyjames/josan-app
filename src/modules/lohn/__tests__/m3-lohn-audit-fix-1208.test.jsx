// ============================================================
//  M3 · 08.12.2026 — AUDIT LOHN, CÔTÉ ÉCRANS ET PORTES (n°4, 5, 10-13,
//  18, 27, 29-33 ; n°3, 21 et 28 retirés après revue : leurs bancs gardent l'ancien comportement). Aucun montant de paie n'est calculé ici : on mesure les
//  refus, les mois choisis, les gardes et les textes. Semis de banc, aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { AUDIT_FIX_1208_SCHALTER } from "../auditFix1208.js";
import { abzugBestaetigenMitAusweg, auswegAusMonatsRefus } from "../abzugFolgeMonat.js";
import { abzugSperreVon, ABZUG_SPERRE_FEHLER } from "../abzugSperre.js";
import { abzugVerfuegbar } from "../abzugVerfuegbar.js";
import { lohnbuch } from "../../dokumentation/buecher/lohn.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { kraftstoffRepository } = await import("../../kraftstoff/repository.js");
const { abschlussRepository } = await import("../../abschluss/repository.js");
const { fuhrparkAbzugRepository } = await import("../fuhrparkAbzug.js");
const { lohnKlaerungRepository } = await import("../klaerung.js");
const { useLohnabzuege } = await import("../../kraftstoff/hooks.js");
const { default: FuhrparkAbzuegeTeil } = await import("../components/FuhrparkAbzuegeTeil.jsx");

const quelle = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const MA = { id: "p-m3-1208-ma", name: "P-M3-1208 Testperson" };
const karte = (k = {}) => _readFromFuerBank(k);
const zu = (monat) => abschlussRepository.schliessen({ monat, akteur: "P-GF", rolle: "chefin" });

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; karte({}); });
afterEach(() => { karte({}); });

// ------------------------------------------------------------
describe("Gate Sweep ④ — le refus d'une retenue carburant garde son verrou de mois (n°3 retiré)", () => {
  it("refuser sur un mois clos est refusé comme avant ; la confirmation garde aussi son verrou", async () => {
    await sSet("state:fuelreq", { lohnabzuege: [
      { id: "la-1", maId: MA.id, maName: MA.name, betrag: 12.5, monat: "2026-10", status: "vorgeschlagen", grund: "Differenz", createdAt: "2026-10-20T10:00:00.000Z" }] });
    await zu("2026-10");
    await expect(kraftstoffRepository.lohnabzugAblehnen({ id: "la-1", grund: "falsche Person", bearbeiter: "P-LOHN" })).rejects.toThrow(/2026-10 ist abgeschlossen/);
    await expect(kraftstoffRepository.lohnabzugBestaetigen({ id: "la-1", bearbeiter: "P-LOHN" })).rejects.toThrow(/2026-10 ist abgeschlossen/);
    expect((await kraftstoffRepository.lohnabzuege()).find((l) => l.id === "la-1").status).toBe("vorgeschlagen");
  });
});

// ------------------------------------------------------------
describe("n°4 — Fuhrpark-Abzug sur un mois clos : l'issue « Folgemonat »", () => {
  async function vorschlag(monat) {
    karte({ "fuhrpark:bussgeld_abzug": "an" });
    await sSet("state:fuhrpark", { ereignisse: [{ id: "er-1", typ: "bussgeld", fahrzeugId: "fz-1",
      abzug: { id: "fpa-1", art: "bussgeld", maId: MA.id, maName: MA.name, betrag: 30, grund: "Bußgeld", monat, status: "vorgeschlagen" } }] });
  }
  it("la porte refuse avec un mot que l'issue reconnaît, et l'issue réserve sur le mois suivant", async () => {
    await vorschlag("2026-10");
    await zu("2026-10");
    let fehler; try { await fuhrparkAbzugRepository.bestaetigen({ id: "fpa-1", bearbeiter: "P-LOHN" }); } catch (e) { fehler = e; }
    expect(auswegAusMonatsRefus(fehler && fehler.message)).toEqual({ zu: "2026-10", folge: "2026-11" });
    const r = await abzugBestaetigenMitAusweg({ l: { id: "fpa-1" },
      bestaetigen: ({ monat = null } = {}) => fuhrparkAbzugRepository.bestaetigen({ id: "fpa-1", monat: monat || "2026-10", bearbeiter: "P-LOHN" }),
      fragen: () => true });
    expect([r.monat, r.betrag, r.geschlossenVon]).toEqual(["2026-11", 30, "2026-10"]);
  });
  it("l'écran FuhrparkAbzuegeTeil passe par `abzugBestaetigenMitAusweg` (avant : toast d'erreur, ligne bloquée)", () => {
    const src = quelle("../components/FuhrparkAbzuegeTeil.jsx");
    const best = src.slice(src.indexOf("const bestaetigen = async"), src.indexOf("const ablehnen = async"));
    expect(best).toMatch(/abzugBestaetigenMitAusweg\(\{/);
  });
});

// ------------------------------------------------------------
describe("n°5 — correction d'Ist demandée par le Mitarbeiter après la clôture", () => {
  it("la porte de la Klärung refuse tout cas neuf dans un mois clos (le chemin d'avant ne pouvait pas aboutir)", async () => {
    await zu("2026-10");
    await expect(lohnKlaerungRepository.anlegen({ name: MA.name, monat: "2026-10", schicht: "s1", grund: "Ist" }, MA.name)).rejects.toThrow(/geschlossen/);
  });
  it("MaPlan n'appelle plus cette porte : la cloche dispo:lohn seule, et le toast dit la vérité", () => {
    const src = quelle("../../ma/MaPlan.jsx");
    const zweig = src.slice(src.indexOf("if(zu){"), src.indexOf("// S04 — la porte pure décide"));
    expect(zweig).not.toMatch(/await lohnKlaerungRepository\.anlegen\(/);
    expect(zweig).toMatch(/an:"dispo:lohn"/);
    expect(zweig).toMatch(/deine Ist-Zeit bleibt unverändert/);
    const glocke = zweig.slice(zweig.indexOf("notificationsRepository.sende("));
    const ruf = glocke.slice(0, glocke.indexOf("});"));
    expect(ruf).not.toMatch(/titel:tt\(/);   // la cloche au Lohn reste en allemand nu (NotificationCenter traduit au rendu)
    expect(ruf).toMatch(/\$\{tagDeutsch\(tagIso\)\}/);   // le jour, pas seulement le mois
    expect(ruf).toMatch(/ziel:\{view:"lohnauto",tab:"monat",monat:mon\}/);
    expect(zweig).toMatch(/logEreignis\(\{domaene:"lohn",aktion:"ist_korrektur_nach_abschluss"/);
  });
  it("n°28 retiré : la course de 800 ms reste (hors ligne la page attendrait ~7 s), sans import dynamique", () => {
    const src = quelle("../../ma/MaPlan.jsx");
    const zeile = src.split("\n").find((z) => z.includes("abschlussRepository.istGeschlossen(mon)"));
    expect(zeile).toMatch(/await Promise\.race\(\[abschlussRepository\.istGeschlossen\(mon\),new Promise\(r=>setTimeout\(\(\)=>r\(false\),800\)\)\]\)/);
    expect(zeile).not.toMatch(/import\(/);
    expect(src).not.toMatch(/auditFix1208/);   // plus d'import dynamique neuf (MAX_ASSETS) : MaPlan ne lit plus la clé
  });
});

// ------------------------------------------------------------
describe("n°10 / n°11 — pas d'export ni de clôture sans les retenues", () => {
  it("la garde : erreur > chargement > rien", () => {
    expect(abzugSperreVon([{ isLoading: false }, null, { isError: false }])).toBe(null);
    expect(abzugSperreVon([{ isLoading: true }, { isError: false }])).toMatchObject({ art: "laedt" });
    expect(abzugSperreVon([{ isLoading: true }, { isError: true, error: new Error("401") }])).toEqual({ art: "fehler", text: ABZUG_SPERRE_FEHLER, detail: "401" });
  });
  it("LohnBereich : csv, datev, gesamt, pdf et excel du Lohn-Monat demandent la garde ; la clôture la reçoit", () => {
    const src = quelle("../components/LohnBereich.jsx");
    for (const f of ["csv", "datev", "gesamt", "pdf", "excel"]) {
      const i = src.indexOf(`const ${f} = async () => {`);
      expect(src.slice(i, i + 400), f).toMatch(/if \(abzugGesperrt\(\)\) return;/);
    }
    expect(src).toMatch(/abzugSperreVon\(\[vorQ, \{ isError: !!az\.fehler/);
    expect(src).toMatch(/lohnRes=\{resA\} abzugSperre=\{abzugSperre\}/);
  });
  it("MonatsAbschluss : « Monat schließen » désactivé et refusé tant que la garde parle", () => {
    const src = quelle("../../abschluss/components/MonatsAbschluss.jsx");
    expect(src).toMatch(/disabled=\{busy \|\| !!abzugSperre\} title=\{abzugSperre \? tt\(abzugSperre\.text\) : undefined\} data-anker="lohn-abschluss-schliessen"/);
    const s = src.slice(src.indexOf("const schliessen = async"), src.indexOf("const ja = await frage({", src.indexOf("const schliessen = async")));
    expect(s).toMatch(/if \(abzugSperre\) \{/);
  });
});

// ------------------------------------------------------------
describe("n°12 — le livre du mois ne prend pas une lecture tombée pour « aucune retenue »", () => {
  const res = (extra = {}) => ({ rows: [{ name: MA.name, maId: MA.id, brutto: 1000, netMin: 600, count: 2, rows: [], abzugPositionen: [] }], ...extra });
  it("marqué « Abzüge nicht gelesen » (posten, hinweis, Auffälligkeit) ; sans marque : comme avant", () => {
    const spanne = { art: "monat", von: "2026-10-01", bis: "2026-10-31" };
    const mit = lohnbuch({ monate: { "2026-10": res({ abzuegeNichtGelesen: ["Kraftstoff"] }) } }, { spanne, jetzt: new Date("2026-11-05T10:00:00Z") }).buch;
    const ohne = lohnbuch({ monate: { "2026-10": res() } }, { spanne, jetzt: new Date("2026-11-05T10:00:00Z") }).buch;
    const txt = (b) => JSON.stringify(b);
    expect(txt(mit)).toMatch(/Abzüge nicht gelesen \(Kraftstoff\)/);
    expect(mit.auffaelligkeiten.some((a) => a.regel === "Abzüge nicht gelesen")).toBe(true);
    expect(txt(ohne)).not.toMatch(/nicht gelesen/);
  });
  it("le lecteur pose la marque au lieu de `[]` silencieux", () => {
    const src = quelle("../../dokumentation/repository.js");
    expect(src).toMatch(/catch \{ ks = \[\]; ksFehlt = true; \}/);
    expect(src).toMatch(/abzuegeNichtGelesen: nichtGelesen/);
  });
});

// ------------------------------------------------------------
describe("n°13 — une lecture tombée n'est pas « Kein Abzug vorgeschlagen »", () => {
  const mitFehler = (key) => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false, staleTime: Infinity } } });
    qc.getQueryCache().build(qc, { queryKey: key }).setState({ status: "error", error: new Error("401"), fetchStatus: "idle" });
    return qc;
  };
  it("useLohnabzuege expose `fehler`", () => {
    const qc = mitFehler(["kraftstoff", "lohnabzuege", "alle"]);
    let az;
    const Probe = () => { az = useLohnabzuege({}); return null; };
    renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, createElement(Probe)));
    expect(az.fehler && az.fehler.message).toBe("401");
    expect(az.liste).toEqual([]);
  });
  it("FuhrparkAbzuegeTeil affiche le message rouge, pas « Kein Abzug vorgeschlagen »", () => {
    karte({ "fuhrpark:bussgeld_abzug": "an" });
    const qc = mitFehler(["lohn", "fuhrpark_abzug", "uebersicht"]);
    const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, createElement(FuhrparkAbzuegeTeil, { darfAbzug: true })));
    expect(html).toMatch(/lohn-abzuege-fuhrpark-lesefehler/);
    expect(html).not.toMatch(/Kein Abzug vorgeschlagen/);
  });
  it("LohnabzuegeTab : la section Kraftstoff lit `az.fehler`", () => {
    const src = quelle("../components/LohnabzuegeTab.jsx");
    expect(src).toMatch(/!az\.laedt && az\.fehler &&/);
    expect(src).toMatch(/!az\.laedt && !az\.fehler && !az\.liste\.length/);
  });
});

// ------------------------------------------------------------
describe("n°18 — plafond : repli sur maId (clé)", () => {
  const zeilen = [{ name: "P-M3-1208 T. Person", maId: MA.id, brutto: 800 }];
  it("AUS : nom introuvable → null (aucun plafond, comme avant) ; AN : la ligne de cet homme par maId", () => {
    expect(abzugVerfuegbar({ name: MA.name, maId: MA.id, monat: "2026-10", zeilen })).toBe(null);
    karte({ [AUDIT_FIX_1208_SCHALTER]: "an" });
    expect(abzugVerfuegbar({ name: MA.name, maId: MA.id, monat: "2026-10", zeilen })).toBe(800);
    expect(abzugVerfuegbar({ name: MA.name, monat: "2026-10", zeilen })).toBe(null);
  });
});

// ------------------------------------------------------------
describe("n°21 retiré — le mois d'une retenue carburant reste celui d'avant (entrée de la paie)", () => {
  it("lohnabzuege(mois) : la clé exacte seule, clé d'audit AN ou AUS", async () => {
    await sSet("state:fuelreq", { lohnabzuege: [
      { id: "a", maId: MA.id, betrag: 1, monat: "2026-11", status: "bestaetigt" },
      { id: "b", maId: MA.id, betrag: 2, monat: "2026-11-15", status: "bestaetigt" }] });
    expect((await kraftstoffRepository.lohnabzuege("2026-11")).map((l) => l.id).sort()).toEqual(["a"]);
    karte({ [AUDIT_FIX_1208_SCHALTER]: "an" });
    expect((await kraftstoffRepository.lohnabzuege("2026-11")).map((l) => l.id).sort()).toEqual(["a"]);
    expect(quelle("../../kraftstoff/repository.js")).not.toMatch(/auditFix1208/);
  });
});

// ------------------------------------------------------------
describe("n°27 — verrou illisible ≠ mois clos, côté Fuhrpark (clé + sperre_failclosed)", () => {
  it("refus « Sperrstand nicht lesbar », que l'issue ne prend pas pour un mois clos", async () => {
    karte({ "fuhrpark:bussgeld_abzug": "an", "lohn:sperre_failclosed": "an", [AUDIT_FIX_1208_SCHALTER]: "an" });
    await sSet("state:fuhrpark", { ereignisse: [{ id: "er-1", typ: "bussgeld", fahrzeugId: "fz-1",
      abzug: { id: "fpa-1", art: "bussgeld", maId: MA.id, maName: MA.name, betrag: 30, grund: "Bußgeld", monat: "2026-10", status: "vorgeschlagen" } }] });
    const echt = abschlussRepository.sperrStand;
    abschlussRepository.sperrStand = async () => "unbekannt";
    try {
      let fehler; try { await fuhrparkAbzugRepository.bestaetigen({ id: "fpa-1", bearbeiter: "P-LOHN" }); } catch (e) { fehler = e; }
      expect(fehler && fehler.message).toMatch(/Sperrstand nicht lesbar/);
      expect(auswegAusMonatsRefus(fehler.message)).toBe(null);
    } finally { abschlussRepository.sperrStand = echt; }
  });
});

// ------------------------------------------------------------
describe("n°29 / 30 / 32 / 33 — textes (clé)", () => {
  it("n°30 : « vom nächsten Lohn » cède au mois réel sous la clé", () => {
    const src = quelle("../components/LohnabzuegeTab.jsx");
    expect(src).toMatch(/details: <>\{auditFix1208An\(\) && l\.monat/);
  });
  it("n°29 : les mois des toasts et puces Fuhrpark se lisent par leur nom sous la clé", () => {
    const src = quelle("../components/FuhrparkAbzuegeTeil.jsx");
    expect(src).toMatch(/auditFix1208An\(\) \? monatText\(x\.monat\) : x\.monat/);
    expect(quelle("../components/LohnabzuegeTab.jsx")).toMatch(/auditFix1208An\(\) \? anzeigeDatum\(r\.verschobenVon\) : r\.verschobenVon/);
  });
  it("n°32 : la cloche ist_nach_abrechnung porte un ziel sous la clé", () => {
    const src = quelle("../../zeitbefund/repository.js");
    const i = src.indexOf('typ: "ist_nach_abrechnung"');
    expect(src.slice(i, i + 400)).toMatch(/ziel: \{ view: "lohnauto", tab: "monat"/);
  });
  it("n°33 : sans mois, la liste des décisions Fuhrpark se borne aux mois en cours sous la clé", () => {
    const src = quelle("../components/FuhrparkAbzuegeTeil.jsx");
    expect(src).toMatch(/const entschiedenMonat = entschiedeneZeigen\(d\.entscheidungen, monat\);/);
    expect(src).toMatch(/if \(monat \|\| !auditFix1208An\(\)\) return liste;/);
  });
});
