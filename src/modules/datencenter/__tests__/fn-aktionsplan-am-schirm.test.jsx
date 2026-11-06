// ============================================================
//  BANC K3/fn-datencenter (1) — LE PLAN D'ACTION « UN OUI PAR ÉTAPE » EST
//  ATTEIGNABLE PAR UN BOUTON du Datencenter (regard « Zu klären »).
//
//  ROUGE avant le branchement : `planAusfuehren` n'avait aucun importeur de
//  production, `aktionsplan.js` n'était lu que par lui. VERT après : une
//  ligne « Vorschlag » ou « Pflicht nicht gedeckt » ouvre son plan ; chaque
//  étape a SON bouton et SA question (`frage`) ; rien ne part sans clic ;
//  les portes gardent leurs droits, leur motif et leur trace.
//  Aucun appel réseau : magasin en mémoire (MEM/DEMO).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { normRegisterDokument } from "../../../lib/dokument/register.js";
import { planFuerVorschlag, planFuerFehlendeDeckung } from "../../../lib/dokument/aktionsplan.js";
import { registerRepository } from "../registerRepository.js";
import { vorschlaegeErzeugen } from "../vorschlagLauf.js";
import { planSchrittAusfuehren, schrittZustand } from "../planSchritt.js";
import DatencenterPlan from "../components/DatencenterPlan.jsx";
import DatencenterSituationen from "../components/DatencenterSituationen.jsx";

const ICI = dirname(fileURLToPath(import.meta.url));
const SRC = join(ICI, "..", "..", "..");
function dateien(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") dateien(p, out); }
    else if (/\.(jsx?|mjs)$/.test(n) && !/\.test\./.test(n)) out.push(p);
  }
  return out;
}
const PROD = dateien(SRC).map((p) => ({ p, s: readFileSync(p, "utf8") }));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Verwaltung Muster", rolle: "Verwaltung", drole: "chefin" });
});

const WEEKS = [{ tag: "28.09-04.10.26", monday: "2026-09-28T00:00:00.000Z", blocks: [
  { titles: ["Baustelle Muster", "", "", "", "", "", ""], days: [{ uhrzeit: "22:00 - 06:00", kunde: "K", anr: "A-MUSTER-40" }, {}, {}, {}, {}, {}, {}], pers: [], mat: [] }] }];
const fiche = () => registerRepository.ablegen(normRegisterDokument({ wurzel: "dr:q:scan-1", kategorie: "ln", name: "LN A-MUSTER-40.pdf",
  versionen: [{ versionId: "dr:q:scan-1#v1", eingangAm: "2026-09-28T08:00:00Z", dateien: [{ dateiId: "f-scan", rolle: "original" }] }],
  herkunft: { modul: "ln", quelleIds: ["scan-1"] } }), { von: "Verwaltung Muster", jetzt: "2026-10-01T06:00:00Z" });
async function vorschlag() {
  await fiche();
  await vorschlaegeErzeugen({ weeks: WEEKS, von: "Verwaltung Muster", jetzt: "2026-10-01T06:01:00Z" });
  return (await registerRepository.zeiger("dr:q:scan-1"))[0];
}

describe("erreichbar : planAusfuehren a un importeur de production", () => {
  it("un fichier non-test importe planAusfuehren et aktionsplan", () => {
    const rufer = PROD.filter((f) => /planAusfuehrung\.js/.test(f.s) && /import[^;]*planAusfuehren/.test(f.s)
      && !/planAusfuehrung\.js$/.test(f.p));
    expect(rufer.map((f) => f.p.replace(SRC, ""))).not.toEqual([]);
  });
  it("Situationen monte le panneau et les plans pour vorschlag et deckung", () => {
    const s = readFileSync(join(ICI, "..", "components", "DatencenterSituationen.jsx"), "utf8");
    expect(s).toMatch(/<DatencenterPlan\s/);
    expect(s).toMatch(/planFuerVorschlag\(/);
    expect(s).toMatch(/planFuerFehlendeDeckung\(/);
    expect(s).toContain("datencenter.vorschlag.plan");
    expect(s).toContain("datencenter.deckung.plan");
  });
});

const FALL = { id: "fall-1", person: "Anna Muster", bezeichnung: "G25", ergebnis: "abgelaufen", belege: ["md:m1"], blockierend: true,
  ersteSchicht: { tag: "2026-10-05", baustelle: "B" }, schichten: [1] };
const SIT = (zeiger) => ({ vorschlaege: zeiger ? [{ zeiger, eintrag: { name: "LN A-MUSTER-40.pdf", wurzel: zeiger.wurzel } }] : [],
  deckung: [FALL], ohneZeiger: [], fehlendeQuellen: [], anzahl: 1 });
const sit = (darf, zeiger) => renderToStaticMarkup(createElement(DatencenterSituationen, {
  situationen: SIT(zeiger), zielName: () => "Ziel", akteur: "V", weeks: [], toast: () => {}, onFiche: () => {}, darfSchreiben: darf }));

describe("droits : le bouton « Plan » n'apparaît que pour qui écrit au registre", () => {
  it("avec le droit : un bouton par ligne vorschlag et deckung", async () => {
    const z = await vorschlag();
    const html = sit(true, z);
    expect(html).toContain('data-anker="datencenter.vorschlag.plan"');
    expect(html).toContain('data-anker="datencenter.deckung.plan"');
  });
  it("sans le droit (QM lit) : aucun bouton", async () => {
    const z = await vorschlag();
    const html = sit(false, z);
    expect(html).not.toContain("datencenter.vorschlag.plan");
    expect(html).not.toContain("datencenter.deckung.plan");
  });
});

describe("le panneau : un bouton par étape, seule la prochaine est armée", () => {
  it("étape 1 armée, étape 2 fermée tant que la 1 n'est pas faite", async () => {
    const z = await vorschlag();
    const plan = planFuerVorschlag(z);
    const html = renderToStaticMarkup(createElement(DatencenterPlan, { plan, erledigt: [], onSchritt: () => {}, onSchliessen: () => {} }));
    expect(html).toContain('data-anker="datencenter.plan"');
    expect((html.match(/data-anker="datencenter\.plan\.schritt"/g) || []).length).toBe(2);
    expect(html).toContain("Rückweg: Zeiger schließen");
    const knoepfe = html.match(/<button[^>]*datencenter\.plan\.schritt-ja[^>]*>/g) || [];
    expect(knoepfe.length).toBe(2);
    expect(knoepfe[0]).not.toContain("disabled");
    expect(knoepfe[1]).toContain("disabled");
  });
  it("schrittZustand : erledigt / bereit / wartet", async () => {
    const z = await vorschlag();
    const p = planFuerVorschlag(z);
    expect(p.schritte.map((s) => schrittZustand(p, s, []))).toEqual(["bereit", "wartet"]);
    expect(p.schritte.map((s) => schrittZustand(p, s, [p.schritte[0].id]))).toEqual(["erledigt", "bereit"]);
  });
});

describe("le geste : un oui, une étape, une trace", () => {
  it("sans oui, aucune écriture", async () => {
    const z = await vorschlag();
    const p = planFuerVorschlag(z);
    const r = await planSchrittAusfuehren({ plan: p, schritt: p.schritte[0], von: "V", drole: "chefin",
      fragen: async () => ({ ok: false }) });
    expect(r.ausgefuehrt).toBe(false);
    expect((await registerRepository.zeiger("dr:q:scan-1"))[0].bestaetigt).toBeFalsy();
  });
  it("le oui de l'étape 1 confirme le Zeiger, SEULEMENT lui, et le Verlauf le dit", async () => {
    const z = await vorschlag();
    const p = planFuerVorschlag(z);
    let recalc = 0;
    const r = await planSchrittAusfuehren({ plan: p, schritt: p.schritte[0], von: "Verwaltung Muster", drole: "chefin",
      neuBerechnen: async () => { recalc++; }, fragen: async () => ({ ok: true }) });
    expect(r).toMatchObject({ ausgefuehrt: true, stand: "fertig" });
    expect(recalc).toBe(0);
    expect((await registerRepository.zeiger("dr:q:scan-1"))[0].bestaetigt).toBe(true);
    expect((await verlaufListe()).length).toBeGreaterThan(0);
  });
  it("l'étape 2 recalcule par la fonction fournie, et dit « nicht gemessen » sans elle", async () => {
    const z = await vorschlag();
    const p = planFuerVorschlag(z);
    let recalc = 0;
    const a = await planSchrittAusfuehren({ plan: p, schritt: p.schritte[1], von: "V", drole: "chefin",
      neuBerechnen: async () => { recalc++; return "x"; }, fragen: async () => ({ ok: true }) });
    expect(a.ausgefuehrt).toBe(true); expect(recalc).toBe(1);
    const b = await planSchrittAusfuehren({ plan: p, schritt: p.schritte[1], von: "V", drole: "chefin",
      fragen: async () => ({ ok: true }) });
    expect(b.text).toMatch(/nicht gemessen/i);
  });
  it("une précondition tombée est nommée, rien n'est écrit", async () => {
    const z = await vorschlag();
    const p = planFuerVorschlag(z);
    await registerRepository.vorschlagBestaetigen(z.id, { von: "Autre" });
    const r = await planSchrittAusfuehren({ plan: p, schritt: p.schritte[0], von: "V", drole: "chefin", fragen: async () => ({ ok: true }) });
    expect(r.ausgefuehrt).toBe(false);
    expect(r.stand).toBe("vorbedingung_entfallen");
    expect(r.text).toMatch(/Voraussetzung/);
  });
  it("le refus de la porte (exception du droit) est nommé, sans exception qui fuit", async () => {
    const z = await vorschlag();
    const p = planFuerVorschlag(z);
    const r = await planSchrittAusfuehren({ plan: p, schritt: p.schritte[0], von: "V", drole: "chefin",
      fragen: async () => ({ ok: true }),
      ausfuehren: async () => { throw new Error("Keine Berechtigung für dateien"); } });
    expect(r.ausgefuehrt).toBe(false);
    expect(r.text).toContain("Keine Berechtigung");
  });
  it("le plan de deckung demande la pièce au porteur : étape 1 = unterlageAnfordern", () => {
    expect(planFuerFehlendeDeckung(FALL).schritte[0].tor).toBe("unterlageAnfordern");
  });
});
