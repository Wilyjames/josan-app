// ============================================================
//  DOKUMENTE-TETES (LAUF 4, 06.11.2026) — LES LISTES LISENT LES TÊTES EN kv.
//
//  Avant : `listenLeser.koepfeAktiv` n'ouvrait les têtes que sous
//  read_from["kvs:dokumente"] = tables. La prod est en kv : neuf vues (LnPostfach,
//  LnwTab, ln/hooks, useLnDossiers, BaustellenPostfach, AkteAnsicht,
//  MitteilungenZentrale, GlobalSearch, Zeiterfassung) relisaient la ligne
//  ENTIÈRE `state:dokumente` à chaque écriture de document (["dokumente"]
//  invalidée par ablage.js), plus la veille du Datencenter, l'Erfahrung, le
//  paquet de preuves et le geste « Checkliste mit Akte ». (Le dupB des Kästen,
//  kastenNummern.js, garde sGet : un geste, rendu par la version gardée de sGet.)
//
//  Règle tenue ici, comptée sur `dokumentAblage.liste()` et `sGet("state:dokumente")` :
//   ① kv et dual, mode équipe : les têtes (["dokumente","koepfe"]), JAMAIS la ligne ;
//   ② octets relus par écriture de document, vues montées : 0 octet de la ligne ;
//   ③ le contenu d'une fiche (grappe, envoi, PDF) : la porte serveur
//      (einDokument `server: true`) ; porte tombée → le catalogue ; aucune écriture ;
//   ④ secours sans redéploiement : read_from["dokumente:koepfe"] = "aus" → la
//      ligne, comme avant ; hors mode équipe (démo, poste seul) → la ligne, comme avant ;
//   ⑤ les lecteurs directs passent par le listenLeser (texte des sources).
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import { Buffer } from "node:buffer";

const h = vi.hoisted(() => ({ modus: "kv", karte: {}, team: true, inFile: [], erfasst: [], katalog: [], koepfe: [],
  zaehler: { katalog: 0, koepfe: 0, sGetZeile: 0, schreiben: 0, tuer: 0 } }));

// La porte serveur (dokument_lesen / dokument_kette_lesen) : comptée ; elle rend la fiche d'AVANT (ALT).
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, a) => {
  h.zaehler.tuer += 1;
  if (name === "dokument_lesen") return { data: { da: true, dokument: { id: a.p_id, zustand: "ALT" }, version: 1, quelle: "kv" }, error: null };
  if (name === "dokument_kette_lesen") return { data: { kette: [{ id: a.p_wurzel, wurzel: a.p_wurzel, zustand: "ALT" }], version: 1, quelle: "kv" }, error: null };
  return { data: null, error: { message: "nein" } };
} } }));

vi.mock("@tanstack/react-query", async (orig) => {
  const m = await orig();
  const leer = { data: undefined, isFetching: false, isLoading: true, isSuccess: false, isError: false, error: null, refetch: () => {} };
  return {
    ...m,
    useQuery: (o) => { h.erfasst.push(o); return leer; },
    useQueries: ({ queries = [] } = {}) => queries.map((o) => { h.erfasst.push(o); return leer; }),
    useQueryClient: () => ({ invalidateQueries() {}, setQueryData() {}, getQueryData() {}, refetchQueries() {} }),
  };
});
vi.mock("../../data/backendFlag.js", async (orig) => {
  const m = await orig();
  return { ...m, modusFuer: (d) => (d === "kvs:dokumente" ? h.modus : m.modusFuer(d)), readFromKarte: () => ({ ...h.karte }) };
});
vi.mock("../../lib/dokument/koepfe.js", async (orig) => {
  const m = await orig();
  return { ...m, dokumenteKoepfe: async () => { h.zaehler.koepfe += 1; return h.koepfe; } };
});
vi.mock("../../lib/storage.js", async (orig) => {
  const m = await orig();
  return {
    ...m,
    DEMO: false,
    istTeamModus: () => h.team,
    ausstehendeSchreibungen: () => { if (h.inFile === "wirft") throw new Error("file illisible"); return h.inFile; },
    sGet: async (k, d) => { if (k === "state:dokumente") { h.zaehler.sGetZeile += 1; return h.katalog; } return d === undefined ? null : d; },
    sSet: async () => { h.zaehler.schreiben += 1; return true; },
  };
});

const { dokumentAblage } = await import("../../lib/dokument/ablage.js");
const { dokumentKopf } = await import("../../lib/dokument/koepfe.js");
const { normDokument } = await import("../../lib/dokument/objekt.js");
dokumentAblage.liste = async () => { h.zaehler.katalog += 1; return h.katalog; };
for (const f of ["speichern", "nachfuehren", "entfernen"]) if (typeof dokumentAblage[f] === "function") dokumentAblage[f] = async () => { h.zaehler.schreiben += 1; return { ok: false }; };

const LL = await import("../../lib/dokument/listenLeser.js");
const { einDokument, einDokumentAnbinden } = await import("../../lib/dokument/einDokument.js");
const { useLnManagement } = await import("../../modules/ln/hooks.js");
const { datencenterRepository } = await import("../../modules/datencenter/repository.js");
const { erfahrungsQuellenLesen } = await import("../../lib/erfahrung/lesen.js");

const fiche = (i) => normDokument({
  id: `dok-${i}`, wurzel: `dok-${i}`, version: 1, vorlage: i % 3 ? "LNW-INFRAGO" : "baustellen-checkliste",
  zustand: i % 2 ? "unterschrieben" : "Entwurf", akte: `AKTE-${i % 5}`, baustelle: `2026-W44|${i % 4}`, sids: [`s-${i}`],
  zeitraum: { von: "2026-10-26", bis: "2026-11-01" }, anr: `A-${i}`,
  felder: { anr: { wert: `A-${i}` }, lnNr: { wert: `LN-${i}` }, baustelle: { wert: "Muster" }, bemerkung: { wert: "x".repeat(300) } },
  tabellen: { zeilen: Array.from({ length: 20 }, (_, t) => ({ tag: t, menge: 130, text: "Gleisbau ".repeat(6) })) },
  zuErgaenzen: [], entscheidungen: i % 2 ? [] : [{ art: "zuordnung" }],
});
h.katalog = Array.from({ length: 40 }, (_, i) => fiche(i));
h.koepfe = h.katalog.map((d) => normDokument(dokumentKopf(d)));
const ZEILE_OCTETS = Buffer.byteLength(JSON.stringify(h.katalog));

beforeEach(() => { for (const k of Object.keys(h.zaehler)) h.zaehler[k] = 0; h.modus = "kv"; h.karte = {}; h.team = true; h.inFile = []; });
const zeileGelesen = () => h.zaehler.katalog + h.zaehler.sGetZeile;
const istDok = (o) => o && Array.isArray(o.queryKey) && o.queryKey[0] === "dokumente";
function LnM() { useLnManagement({ weeks: [], stammdaten: { mitarbeiter: [] } }, null, 0, {}); return null; }
function lnAbfragen() {
  h.erfasst = [];
  try { renderToStaticMarkup(createElement(LnM)); } catch { /* la requête est déjà posée */ }
  return h.erfasst.filter(istDok);
}

describe("① kv et dual, mode équipe : les têtes, jamais la ligne", () => {
  for (const modus of ["kv", "dual", "tables"]) {
    it(`${modus} : dokumenteListeAbfrage() et useLnManagement → ["dokumente","koepfe"]`, async () => {
      h.modus = modus;
      expect(LL.koepfeAktiv()).toBe(true);
      const a = LL.dokumenteListeAbfrage();
      expect(a.queryKey).toEqual(["dokumente", "koepfe"]);
      expect(await a.queryFn()).toBe(h.koepfe);
      const q = lnAbfragen();
      expect(q.map((o) => o.queryKey)).toEqual([["dokumente", "koepfe"]]);
      await q[0].queryFn();
      expect(zeileGelesen(), "aucune lecture de state:dokumente").toBe(0);
    });
  }
  it("kv : la veille du Datencenter et l'Erfahrung lisent les têtes", async () => {
    const dc = await datencenterRepository.quellen({ nur: ["state:dokumente"] });
    expect(dc.ausgangsdokumente).toEqual(h.koepfe);
    const er = await erfahrungsQuellenLesen({ mitLn: true });
    expect(er.dokumente).toBe(h.koepfe);
    expect(zeileGelesen(), "aucune lecture de state:dokumente").toBe(0);
    expect(h.zaehler.koepfe).toBe(2);
  });
});

describe("② octets relus par écriture de document, vues de liste montées", () => {
  it("kv : 0 octet de la ligne (avant : la ligne entière)", async () => {
    // Une écriture invalide ["dokumente"] : chaque requête montée de préfixe "dokumente" repart, une fois par clé.
    const montees = [...lnAbfragen(), LL.dokumenteListeAbfrage(), LL.dokumenteListeAbfrage()];
    const parCle = new Map(montees.map((o) => [JSON.stringify(o.queryKey), o]));
    let octetsZeile = 0;
    for (const o of parCle.values()) {
      const avant = zeileGelesen();
      const r = await o.queryFn();
      if (zeileGelesen() > avant) octetsZeile += Buffer.byteLength(JSON.stringify(r));
    }
    expect(ZEILE_OCTETS).toBeGreaterThan(40000);
    expect(octetsZeile, "octets de state:dokumente relus").toBe(0);
  });
});

describe("③ le contenu d'une fiche : la porte serveur, repli catalogue, aucune écriture", () => {
  const fake = (o = {}) => {
    const z = { rpc: 0, katalog: 0 };
    const e = einDokumentAnbinden({
      lesenRpc: async (id) => { z.rpc += 1; if (o.faellt) throw new Error("netz"); return { da: true, dokument: h.katalog.find((d) => d.id === id), version: 7, quelle: "kv" }; },
      ketteRpc: async (w) => { z.rpc += 1; if (o.faellt) throw new Error("netz"); return { kette: h.katalog.filter((d) => d.wurzel === w), version: 7, quelle: "kv" }; },
      katalog: async () => { z.katalog += 1; return h.katalog; },
      modus: () => o.modus || "kv",
    });
    return { e, z };
  };
  it("einDokument server:true en kv : la porte, pas le catalogue ; sans server : le catalogue (comme avant)", async () => {
    const { e, z } = fake();
    expect((await e.lesen("dok-3", { server: true })).dokument).toEqual(h.katalog[3]);
    expect((await e.kette("dok-3", { server: true })).kette.map((d) => d.id)).toEqual(["dok-3"]);
    expect(z).toEqual({ rpc: 2, katalog: 0 });
    await e.lesen("dok-3");
    expect(z).toEqual({ rpc: 2, katalog: 1 });
  });
  it("porte tombée : le catalogue, la même fiche, aucune écriture", async () => {
    const { e, z } = fake({ faellt: true });
    const r = await e.lesen("dok-4", { server: true });
    expect(r).toMatchObject({ da: true, quelle: "katalog" });
    expect(r.dokument).toEqual(h.katalog[4]);
    expect(z.katalog).toBe(1);
    expect(h.zaehler.schreiben).toBe(0);
  });
  it("dual reste dual (le catalogue fait foi)", async () => {
    const { e, z } = fake({ modus: "dual" });
    await e.lesen("dok-1", { server: true });
    expect(z).toEqual({ rpc: 1, katalog: 1 });
  });
  it("listenLeser : volleLaden et vollesDokument demandent la porte serveur", async () => {
    const appels = [];
    const alt = einDokument.lesen;
    einDokument.lesen = async (id, o) => { appels.push([id, o]); return { da: true, dokument: h.katalog.find((d) => d.id === id) }; };
    try {
      const l = await LL.volleLaden(h.koepfe, (d) => d.id === "dok-2");
      expect(l[2]).toEqual(h.katalog[2]);
      expect(await LL.vollesDokument("dok-5", h.koepfe)).toEqual(h.katalog[5]);
    } finally { einDokument.lesen = alt; }
    expect(appels).toEqual([["dok-2", { server: true }], ["dok-5", { server: true }]]);
    expect(zeileGelesen()).toBe(0);
    expect(h.zaehler.schreiben).toBe(0);
  });
});

describe("③bis une écriture de documents de CE poste encore en file : le catalogue, jamais la porte (VERDICT C.rel-doktet, Majeur)", () => {
  // Sans cela : la porte rend la fiche d'AVANT la saisie en file, LnwTab la prend pour
  // complète, quittierenGeste la range par ablage.speichern → la saisie est perdue sans bruit.
  it("kv, server:true, state:dokumente en file : einDokument lit le catalogue (la valeur en file), pas la porte", async () => {
    h.inFile = [{ key: "state:dokumente" }];
    const r = await einDokument.lesen("dok-6", { server: true });
    expect(r).toMatchObject({ da: true, quelle: "katalog" });
    expect(r.dokument).toEqual(h.katalog[6]);
    expect(h.zaehler.katalog).toBe(1);
    const k = await einDokument.kette("dok-6", { server: true });
    expect(k).toMatchObject({ da: true, quelle: "katalog" });
    expect(h.zaehler.katalog).toBe(2);
    expect(h.zaehler.tuer, "la porte ne doit pas être lue").toBe(0);
    expect(h.zaehler.schreiben).toBe(0);
  });
  it("file illisible (ausstehendeSchreibungen lève) : au moindre doute, le catalogue (mutant Y3)", async () => {
    h.inFile = "wirft";
    const r = await einDokument.lesen("dok-7", { server: true });
    expect(r).toMatchObject({ da: true, quelle: "katalog" });
    expect(h.zaehler.tuer).toBe(0);
    expect(h.zaehler.katalog).toBe(1);
  });
  it("rien en file : la porte (témoin du compteur)", async () => {
    const r = await einDokument.lesen("dok-6", { server: true });
    expect(h.zaehler.tuer).toBe(1);
    expect(r.quelle).toBe("kv");   // la réponse de la porte, pas le catalogue
    expect(h.zaehler.katalog).toBe(0);
  });
  it("une autre clé en file ne change rien : la porte (anbinden, compté)", async () => {
    let rpc = 0, kat = 0;
    const e = einDokumentAnbinden({
      lesenRpc: async (id) => { rpc += 1; return { da: true, dokument: h.katalog.find((d) => d.id === id), version: 1 }; },
      ketteRpc: async () => { rpc += 1; return { kette: [] }; },
      katalog: async () => { kat += 1; return h.katalog; },
      modus: () => "kv",
      dokumenteInFile: () => false,
    });
    await e.lesen("dok-6", { server: true });
    expect({ rpc, kat }).toEqual({ rpc: 1, kat: 0 });
    const f = einDokumentAnbinden({
      lesenRpc: async () => { rpc += 1; return { da: false }; }, ketteRpc: async () => { rpc += 1; return { kette: [] }; },
      katalog: async () => { kat += 1; return h.katalog; }, modus: () => "kv", dokumenteInFile: () => true,
    });
    await f.lesen("dok-6", { server: true });
    await f.kette("dok-6", { server: true });
    expect({ rpc, kat }).toEqual({ rpc: 1, kat: 2 });
  });
});

describe("④ secours et bords : la ligne, comme avant", () => {
  it('read_from["dokumente:koepfe"] = "aus" : kv et dual → ["dokumente"], la ligne ; tables garde les têtes', async () => {
    h.karte = { [LL.KOEPFE_NOTAUS]: "aus" };
    for (const modus of ["kv", "dual"]) {
      h.modus = modus;
      expect(LL.koepfeAktiv()).toBe(false);
      const a = LL.dokumenteListeAbfrage();
      expect(a.queryKey).toEqual(["dokumente"]);
      expect(await a.queryFn()).toBe(h.katalog);
      expect(await LL.vollesDokument("dok-1", h.katalog)).toBe(h.katalog[1]);
    }
    h.modus = "tables";
    expect(LL.koepfeAktiv()).toBe(true);
  });
  it("une autre valeur du secours n'éteint rien", () => {
    h.karte = { [LL.KOEPFE_NOTAUS]: "an" };
    expect(LL.koepfeAktiv()).toBe(true);
  });
  it("hors mode équipe (démo, poste seul) : la ligne, comme avant", async () => {
    h.team = false;
    expect(LL.koepfeAktiv()).toBe(false);
    expect(LL.dokumenteListeAbfrage().queryKey).toEqual(["dokumente"]);
  });
});

describe("⑤ les lecteurs directs passent par le listenLeser", () => {
  const src = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
  it("nachweisPaketVorbereiten, PhaseCSchirme (geste Checkliste mit Akte)", () => {
    const np = src("../../modules/datencenter/nachweisPaketVorbereiten.js");
    expect(np).not.toMatch(/dokumentAblage\.liste\(\)\.then/);
    expect(np).toMatch(/dokumenteListeAbfrage\(\)\.queryFn\(\)/);
    const pc = src("../../modules/phasec/PhaseCSchirme.jsx");
    const geste = pc.slice(pc.indexOf("const checklisteMitAkte"), pc.indexOf("dokumentAblage.nachfuehren", pc.indexOf("const checklisteMitAkte")));
    expect(geste).not.toMatch(/dokumentAblage\.liste\(\)/);
    expect(geste).toMatch(/dokumenteListeAbfrage\(\)\.queryFn\(\)/);
  });
});
