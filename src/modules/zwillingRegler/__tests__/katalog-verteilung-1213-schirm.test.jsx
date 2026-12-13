// ============================================================
//  Z1 · ÉTAPE 1 (13.12.2026) — LES ÉCRANS sous zwilling:katalog_verteilung_1213 (rendu serveur, données INVENTÉES).
//   ① Lage : « Alles erledigt » / « Alles im grünen Bereich » seulement si les portes du plan ET la file du Kompass sont à
//      zéro, la file lue, aucune source muette. AUS : la ligne d'hier (les portes seules).
//   ② Mein Zwilling (Fokus) : les étapes du catalogue sont listées « Zur Kenntnis » (sans « Erledigt »), comptées ; une
//      seule suffit à ôter « Alles erledigt » ; une étape déjà portée n'entre pas deux fois.
//   ③ la carte « Verteilung nach Katalog » : Geschäftsführung et Administrator seulement ; AUS : jamais.
//   ④ le panneau : 1535 lignes, filtres à puces (aucun <select>, aucun champ date), refus en allemand simple.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const JETZT = "2026-12-13T08:00:00.000Z";
const CLE = "zwilling:katalog_verteilung_1213";

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  return F;
}
vi.setConfig({ testTimeout: 90000 });   // premier chargement de la Lage : lourd sur une machine chargée
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const HEUTE = { tag: "2026-12-13", kw: 50, wocheTag: "2026-12-07", plan: true, schichten: 2, leute: 2, beginn: "06:00", ende: "14:00", unbestaetigt: 0,
  baustellen: [{ id: "b1", name: "Baustelle A", von: "06:00", bis: "14:00", leute: 1, unbestaetigt: 0, namen: ["Person (erfunden)"] },
    { id: "b2", name: "Baustelle B", von: "07:00", bis: "13:00", leute: 1, unbestaetigt: 0, namen: ["Person (erfunden)"] }] };
const FERTIG = [{ id: "plan", fertig: true, schwere: "ok", ic: "plan", verb: "Plan senden", teile: [], zahl: 0, view: "plan" }];
const kompass = (aufgaben, stumm = [], gelesen = true) => ({ gelesen, aufgaben, stumm });
const AUFGABE = { id: "einweisung_fehlt:s1", regel: "einweisung_fehlt", text: "Einweisung fehlt", aktion: { view: "plan" }, schwere: "rot" };

async function lageHtml(karte, k) {
  await lade(karte);
  const Lage = (await import("../../smart/components/Lage.jsx")).default;
  const { lageFuer } = await import("../../../lib/smart/lage.js");
  const basis = lageFuer("einsatzleiter", { jetzt: JETZT }, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: {} });
  const lage = { ...basis, kompass: { ...(basis.kompass || {}), ...k } };
  return r(h(Lage, { drole: "einsatzleiter", jetzt: JETZT, name: "", lage, heute: HEUTE, erledigen: FERTIG,
    radarLaden: async () => null, relaisLaden: async () => null }));
}

describe("① Lage — une seule vérité", () => {
  it("AUS : les portes seules décident (la ligne d'hier, même avec une tâche au Kompass)", async () => {
    const html = await lageHtml({}, kompass([AUFGABE]));
    expect(html).toContain("Alles im grünen Bereich.");
    expect(html).toContain("Alles erledigt");
  });
  it("AN, une tâche au Kompass : « 1 Punkt wartet auf dich », pas de « Alles erledigt »", async () => {
    const html = await lageHtml({ [CLE]: "an" }, kompass([AUFGABE]));
    expect(html).toContain("Punkt wartet auf dich.");
    expect(html).not.toContain("Alles erledigt");
    expect(html).not.toContain("Alles im grünen Bereich.");
  });
  it("AN, file non lue ou source muette : « Noch nicht alles gemessen. », jamais « Alles erledigt »", async () => {
    for (const k of [kompass([], [], false), kompass([], [{ text: "Leistungsnachweise" }])]) {
      const html = await lageHtml({ [CLE]: "an" }, k);
      expect(html).toContain("Noch nicht alles gemessen.");
      expect(html).not.toContain("Alles erledigt");
    }
  });
  it("AN, tout est vrai : « Alles im grünen Bereich. » et « Alles erledigt »", async () => {
    const html = await lageHtml({ [CLE]: "an" }, kompass([]));
    expect(html).toContain("Alles im grünen Bereich.");
    expect(html).toContain("Alles erledigt");
  });
});

const FOKUS_KARTE = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "zwilling:mein_fokus_1208": "an", "tagesbericht:design": "an" };
const H = "2026-12-13";
const KAT = (n, extra = {}) => ({ kette_id: `funktion_folge:m:k${n}`, aufgabe_id: `kette:funktion_folge:m:k${n}:folge_1`, name: "Ablauf M", nr: 1, anzahl: 2,
  titel: `Schritt aus dem Katalog ${n}`, funktion: "Einsatzleitung", frist: "2026-12-14", via: "katalog", profil: "master", vertretung: false, ...extra });

async function fokusHtml(karte, { schritte = [], katalog = null, drole = "chefin" } = {}) {
  await lade(karte);
  const Fokus = (await import("../../tagesbericht/components/MeinZwillingFokus.jsx")).default;
  const { verteilungAn } = await import("../stand.js");
  const { VerteilungKarte, LEITUNG } = await import("../components/VerteilungRegler.jsx");
  const daten = { heute: H, funktionen: [{ funktion_id: "f", name: "Lager & Fuhrpark", als: "haupt" }], schritte, schritte_gelesen: true, auftraege: [], signale: [], vertretung: {} };
  const props = verteilungAn() ? { katalog: katalog || [], zusatz: LEITUNG.includes(drole) ? h(VerteilungKarte, { lesen: async () => ({ fehler: true }) }) : null } : {};
  return r(h(Fokus, { daten, heute: H, titel: "Mein digitaler Zwilling", satz: "", leerText: "", netzStart: [], ...props }));
}

describe("② ③ Mein Zwilling — les étapes du catalogue et la carte", () => {
  it("AUS : rien du catalogue, aucune carte (même si on en passait)", async () => {
    const html = await fokusHtml(FOKUS_KARTE, { katalog: [KAT(1)] });
    expect(html).toContain("Alles erledigt");
    expect(html).not.toContain("Zur Kenntnis");
    expect(html).not.toContain("Verteilung nach Katalog");
  });
  it("AN : une étape du catalogue — listée « Zur Kenntnis », comptée, et plus de « Alles erledigt »", async () => {
    const html = await fokusHtml({ ...FOKUS_KARTE, [CLE]: "an" }, { katalog: [KAT(1)] });
    expect(html).toContain("Schritt aus dem Katalog 1");
    expect(html).toContain("Zur Kenntnis");
    expect(html).toContain("aus dem Katalog");
    expect(html).not.toContain("Alles erledigt");
    expect(html).toMatch(/data-zahl="offen"><strong>1<\/strong>/);
    expect(html).not.toMatch(/data-art="katalog"[^]*?data-geste="erledigt"[^]*?<\/article>/);
  });
  it("AN : une étape que je porte déjà n'entre pas une seconde fois", async () => {
    const eigen = { kette_id: "funktion_folge:m:k1", aufgabe_id: "kette:funktion_folge:m:k1:folge_1", ablauf_id: "m", name: "Ablauf M", nr: 1, anzahl: 2,
      titel: "Schritt aus dem Katalog 1", funktion: "Lager & Fuhrpark", frist: "2026-12-14" };
    const html = await fokusHtml({ ...FOKUS_KARTE, [CLE]: "an" }, { schritte: [eigen], katalog: [KAT(1)] });
    expect(html.split('data-art="schritt"').length - 1).toBe(1);
    expect(html).not.toContain('data-art="katalog"');
    expect(html).not.toContain("Zur Kenntnis");
  });
  it("AN : la carte pour Geschäftsführung et Administrator seulement", async () => {
    expect(await fokusHtml({ ...FOKUS_KARTE, [CLE]: "an" }, { drole: "chefin" })).toContain("Verteilung nach Katalog");
    expect(await fokusHtml({ ...FOKUS_KARTE, [CLE]: "an" }, { drole: "master" })).toContain("Verteilung öffnen");
    expect(await fokusHtml({ ...FOKUS_KARTE, [CLE]: "an" }, { drole: "lohn" })).not.toContain("Verteilung nach Katalog");
  });
});

describe("④ le panneau de réglage", () => {
  const KATALOG = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/ZWILLING-1213/KATALOG-1213.json"), "utf8"));
  const START = { zeilen: KATALOG.map((z) => ({ ...z, herkunft: z.eig ? "inhaberin" : "vorschlag" })), vertretungen: [], verlauf: [], anker: [], darf_regeln: true };
  it("les lignes, les filtres à puces, aucun <select> ni champ date", async () => {
    await lade({ [CLE]: "an" });
    const { VerteilungPanel } = await import("../components/VerteilungRegler.jsx");
    const html = r(h(VerteilungPanel, { start: START }));
    expect(html).toContain("1535");
    expect(html).toContain("Ändern");
    expect(html).toContain("Entscheidung der Inhaberin");   // correctif 13.12 (audit A) : la marque sur chaque ligne
    expect(html).toContain(">Vorschlag<");
    expect(html).not.toMatch(/<select|type="date"/);
  });
  it("correctif 13.12 (audit A) : une ligne « Entscheidung der Inhaberin » ne s'ouvre que pour la Geschäftsführung", async () => {
    await lade({ [CLE]: "an" });
    const { VerteilungPanel } = await import("../components/VerteilungRegler.jsx");
    const zeile = (html, id) => html.slice(html.indexOf(`data-zeile="${id}"`), html.indexOf("</li>", html.indexOf('data-geste="zeile-aendern"', html.indexOf(`data-zeile="${id}"`))));
    const eig = START.zeilen.find((z) => z.herkunft === "inhaberin").id;
    const vor = START.zeilen.find((z) => z.herkunft === "vorschlag").id;
    const admin = r(h(VerteilungPanel, { start: { ...START, ich: ["master"] } }));
    expect(zeile(admin, eig)).toMatch(/data-geste="zeile-aendern" disabled="" title="Entscheidung der Inhaberin: nur die Geschäftsführung kann diese Zeile ändern\."/);
    expect(zeile(admin, vor)).not.toContain("disabled");
    const chefin = r(h(VerteilungPanel, { start: { ...START, ich: ["chefin"] } }));
    expect(zeile(chefin, eig)).not.toContain("disabled");
  });
  it("lecture seule sans le droit : aucun « Ändern »", async () => {
    await lade({ [CLE]: "an" });
    const { VerteilungPanel } = await import("../components/VerteilungRegler.jsx");
    const html = r(h(VerteilungPanel, { start: { ...START, darf_regeln: false } }));
    expect(html).toContain("Nur lesen");
    expect(html).not.toContain(">Ändern<");
  });
  it("les refus se disent en allemand simple, jamais le message brut", async () => {
    const { refusText } = await import("../laden.js");
    expect(refusText({ code: "42501" })).toBe("Nur die Geschäftsführung oder der Administrator kann die Verteilung ändern.");
    expect(refusText({ code: "XX000" })).toBe("Nicht gespeichert — bitte erneut versuchen.");
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler/components/VerteilungRegler.jsx"), "utf8");
    expect(src).not.toMatch(/\.message\b/);
  });
});
