// ============================================================
//  ROUGES · 19.12.2026 — banc de fix:sget_ehrlich_1219 (AUS). Cause commune (DOSSIER) : `sGet` rend son repli quand la
//  lecture tombe, jamais une erreur. Le registre des Lesefehler (simulé ici par nom) dit la chute ; aucune lecture réseau.
//   ① AUS (absente, « aus », « AN », « true ») : HTML identique à l'octet à la prod b1eebe51f3, avec ET sans chute ;
//   ② AN + lecture tombée : « nicht gelesen » au lieu du faux vert (Kraftstoff-Abweichungen, Erlös-Zuordnung,
//      Kraftstoff-Wochenarchiv) ; l'autopilote d'archivage n'est pas prêt (aucune écriture sur un repli) ;
//   ③ contre-épreuve : AUS + chute → le faux vert d'avant est bien là (« ✓ Keine Abweichungen », autopilote prêt) ;
//   ④ AN sans chute : identique à AUS ;
//   ⑤ source : lignes complétées seulement (nombre gardé), fiche, aucun lookbehind.
// ============================================================
import { vorMa3Zeilen } from "../../__tests__/_ma3-nicht-gelesen-1223.js"; import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, afterAll, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const T = vi.hoisted(() => ({ gefallen: new Set(), lt: null, auto: [], daten: {} }));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: (o) => {
  const k = JSON.stringify(o && o.queryKey);
  return { isSuccess: true, isError: false, isLoading: false, data: k in T.daten ? T.daten[k] : undefined, refetch: async () => {} };
} }));
vi.mock("../leseFehler.js", async (orig) => ({ ...(await orig()), leseFehlerFuer: (k) => ((Array.isArray(k) ? k : [k]).some((x) => T.gefallen.has(x)) ? { key: String(k) } : null) }));
vi.mock("../../modules/kraftstoff/hooks.js", async (orig) => ({ ...(await orig()), useLeitstand: () => T.lt,
  useVerbrauchsWochen: () => ({ wochen: [], laedt: false, fehler: false }) }));
vi.mock("../../modules/kraftstoff/geldAutopilotLauf1214.js", async (orig) => ({ ...(await orig()), useGeldAutopilot: (o) => { T.auto.push(o); } }));

import { schalterLeserSetzen } from "../schalterKarte.js";
import { SGET_EHRLICH_SCHALTER as K, sgetEhrlichAn, sgetGefallen } from "../sgetEhrlich1219.js";
import { FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { ERLOES_SCHICHT_KEY, ERLOES_SCHICHT_QK } from "../../modules/ln/erloesSchicht.js";
import { WOCHEN_ARCHIV_QK } from "../../modules/kraftstoff/wochenArchiv.js";

const WURZEL = path.resolve(__dirname, "../../..");
const PROD = "b1eebe51f3";
const DATEIEN = {
  abw: "src/modules/kraftstoff/components/KraftstoffAbweichungen.jsx",
  erloes: "src/modules/ln/components/ErloesSchirm.jsx",
  dossier: "src/modules/kraftstoff/components/KraftstoffDossier.jsx",
};
const KOPIEN = [];
async function prodVersion(rel) {   // la version prod, posée à côté (mêmes imports relatifs), retirée à la fin
  const ziel = path.join(WURZEL, rel.replace(/([^/]+)\.jsx$/, ".$1.prod-sget-1219.jsx"));
  fs.writeFileSync(ziel, execFileSync("git", ["show", `${PROD}:${rel}`], { cwd: WURZEL, encoding: "utf8" }));
  KOPIEN.push(ziel);
  return (await import(/* @vite-ignore */ ziel)).default;
}
afterAll(() => { for (const k of KOPIEN) fs.rmSync(k, { force: true }); });
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); T.gefallen.clear(); T.auto.length = 0; T.daten = {}; });

// Lecture tombée du magasin des Anfragen : sGet rend son repli → anfragen vides, fehler du hook (lf sans anfragen)
const LT_GEFALLEN = { laedt: false, fehler: true, gelesen: false, anfragen: [] };
const LT_LEER = { laedt: false, fehler: false, gelesen: true, anfragen: [] };
const WEEK = { tag: "w-2026-11-02", monday: "2026-11-02" };   // une semaine passée (forme : monday + tag)
const ERLOES_PROPS = { data: { weeks: [WEEK] }, week: WEEK, rechnreg: { rechnungen: [] }, fin: null, drole: "chefin" };
const DOSSIER_PROPS = { lt: LT_LEER, weeks: [WEEK], drole: "chefin", an: true };

async function alle() {
  const [Abw, Erloes, Dossier] = await Promise.all([import("../../modules/kraftstoff/components/KraftstoffAbweichungen.jsx"),
    import("../../modules/ln/components/ErloesSchirm.jsx"), import("../../modules/kraftstoff/components/KraftstoffDossier.jsx")]);
  return { abw: Abw.default, erloes: Erloes.default, dossier: Dossier.default };
}
function rendern(C, welche, { gefallen }) {
  T.gefallen.clear(); T.auto.length = 0;
  if (gefallen) { T.gefallen.add(FUELREQ_KEY); T.gefallen.add(ERLOES_SCHICHT_KEY); }
  T.lt = gefallen ? LT_GEFALLEN : LT_LEER;
  T.daten = { [JSON.stringify(ERLOES_SCHICHT_QK)]: {}, [JSON.stringify(WOCHEN_ARCHIV_QK)]: [] };   // le repli de sGet : vide, en SUCCÈS
  const props = welche === "erloes" ? ERLOES_PROPS : welche === "dossier" ? { ...DOSSIER_PROPS, lt: T.lt } : {};
  const html = renderToStaticMarkup(h(C, props));
  return { html, auto: T.auto.map((o) => !!o.bereit) };
}
const text = (s) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("fix:sget_ehrlich_1219", () => {
  it("① AUS : HTML identique à l'octet à la prod, avec et sans chute", async () => {
    const neu = await alle();
    const alt = { abw: await prodVersion(DATEIEN.abw), erloes: await prodVersion(DATEIEN.erloes), dossier: await prodVersion(DATEIEN.dossier) };
    for (const w of [undefined, "aus", "AN", "true"]) for (const gefallen of [false, true]) for (const x of Object.keys(DATEIEN)) {
      karte(w === undefined ? {} : { [K]: w });
      const a = rendern(alt[x], x, { gefallen }), b = rendern(neu[x], x, { gefallen });
      expect(b.html, `${x} ${w} ${gefallen}`).toBe(a.html);
      expect(b.auto, `${x} ${w} ${gefallen} autopilote`).toEqual(a.auto);
    }
    karte({}); expect(sgetEhrlichAn()).toBe(false);
    T.gefallen.add(FUELREQ_KEY); expect(sgetGefallen(FUELREQ_KEY)).toBe(false);
  });

  it("③ contre-épreuve AUS + chute : le faux vert d'avant est là", async () => {
    const neu = await alle();
    karte({});
    const abw = rendern(neu.abw, "abw", { gefallen: true });
    expect(text(abw.html)).toContain("Keine Abweichungen — jeder gesendete Betrag entspricht dem Vorschlag.");
    expect(text(abw.html)).toContain("(0)");
    const d = rendern(neu.dossier, "dossier", { gefallen: true });
    expect(d.auto).toEqual([true]);                                  // l'autopilote d'archivage est prêt sur un repli
    expect(text(d.html)).toContain("abgelaufene Woche noch nicht archiviert");
  });

  it("② AN + chute : « nicht gelesen », plus de faux vert, autopilote pas prêt", async () => {
    const neu = await alle();
    karte({ [K]: "an" });
    const abw = rendern(neu.abw, "abw", { gefallen: true });
    expect(text(abw.html)).toContain("Kraftstoff-Anfragen nicht gelesen — keine Abweichung geprüft.");
    expect(text(abw.html)).not.toContain("Keine Abweichungen");
    expect(text(abw.html)).toContain("(—)");
    const e = rendern(neu.erloes, "erloes", { gefallen: true });
    expect(text(e.html)).toContain("Erlös-Zuordnung nicht gelesen — keine Schicht wird als nicht zugeordnet gezeigt.");
    const d = rendern(neu.dossier, "dossier", { gefallen: true });
    expect(d.auto).toEqual([false]);
    expect(text(d.html)).toContain("Das Wochenarchiv konnte nicht gelesen werden.");
    expect(text(d.html)).not.toContain("noch nicht archiviert");
  });

  it("④ AN sans chute : identique à AUS", async () => {
    const neu = await alle();
    for (const x of Object.keys(DATEIEN)) {
      karte({}); const a = rendern(neu[x], x, { gefallen: false });
      karte({ [K]: "an" }); const b = rendern(neu[x], x, { gefallen: false });
      expect(b.html, x).toBe(a.html); expect(b.auto, x).toEqual(a.auto);
    }
  });

  it("⑤ source : lignes complétées (nombre gardé), fiche, aucun lookbehind", () => {
    for (const rel of Object.values(DATEIEN)) {
      const jetzt = vorMa3Zeilen(rel, fs.readFileSync(path.join(WURZEL, rel), "utf8")), vorher = execFileSync("git", ["show", `${PROD}:${rel}`], { cwd: WURZEL, encoding: "utf8" });
      expect(jetzt.split("\n").length, rel).toBe(vorher.split("\n").length);
      expect(/\(\?<[!=]/.test(jetzt), rel).toBe(false);
      // 23.12.2026 (C2-BAUSTELLE-GANZ) : ErloesSchirm montre le netto de la facture et la date TT.MM.JJJJ — quatre lignes nommées.
      const eigene = rel === DATEIEN.erloes ? ['import { ausgangNummern, rechnungBetragText } from "../rechnung.js";', '${anzeigeTag(s.datum)}`}</td>', '`Nr. ${r.nr} · ${rechnungBetragText(r)}${r.baustelle', 'const rechnreg = useRechnregEineQuelle(regRoh);',
        "style={geld.zeilen.length > 4 ? undefined : " /* 24.12., ordre du Chef : une longue liste défile dans sa boîte */, 'const inZeit = (i) => (zeit ? wocheInZeit(', 'data-anker="erloes-woche-nicht-geladen"' /* 25.12., Chef « changer les dates » : die Woche folgt der Wahl oben */] : [];   // + dieselbe Zahlung auf jedem Schirm
      for (const e of eigene) expect(jetzt, e).toContain(e);
      for (const z of jetzt.split("\n").filter((l, i) => l !== vorher.split("\n")[i] && !eigene.some((e) => l.includes(e)))) expect(z, rel).toMatch(/sgetGefallen|sgetEhrlich|ungelesen|archivGefallen|zuordnungQ\.isSuccess|r\.kommt \? "noch nicht begonnen"/);
    }
    const fiche = fs.readFileSync(path.join(WURZEL, "docs/schalter/fix-sget-ehrlich-1219.md"), "utf8");
    expect(fiche.split("\n").slice(0, 8).join("\n")).toContain(`\`read_from["${K}"] = "an"\``);
    expect(fiche).toMatch(/Rückweg/);
  });
});
