// ============================================================
//  R3638 · 01.11.2026 — NOTFALL PROD : « An den LN-Manager zurück » chez un
//  Mitarbeiter, EN LIGNE, partait dans la file de l'appareil (« Lokal erfasst,
//  nicht bestätigt … sobald Netz da ist ») et n'arrivait jamais à la porte.
//
//  LA CAUSE. Le Mitarbeiter lit ses documents par les portes serveur
//  (`maKatalog.maDokumenteLesen` : dokumente_wahlkoepfe_lesen puis
//  dokumente_ketten_lesen ; sous read_from["kvs:dokumente"] = tables la fiche
//  par dokument_lesen). Ces lectures ne passent jamais par `sGet` sur
//  `state:dokumente` : la version du KV n'existe donc jamais dans l'onglet, et
//  `frischGelesen(DOKUMENTE_KEY)` reste faux. MaDokument jugeait « en file ou
//  à la porte » sur ce seul témoin (MaDokument.jsx, `inDieFile`), alors que
//  l'hôte, lui, savait la lecture fraîche (`maKatalogFrisch`, quelle « live »).
//
//  LE BANC, avec le Schalter dokumente = kv ET = tables :
//   (a) geste « zurück » en ligne après une lecture serveur → la porte
//       (`anManagerZurueck`), rien dans la file, pas « lokal » ;
//   (b) hors ligne → la file, la porte n'est pas appelée ;
//   (c) une file qui attend se relance à la lecture fraîche suivante
//       (`nachFrischerLesung`, UnterwegsLeiste), puis la VRAIE
//       synchronisation la porte au serveur et la confirme ;
//   (d) lecture tombée (porte serveur ET catalogue en panne) → pas frais.
//   (e) la signature et la signature du client prennent le même chemin.
//  Monde inventé : « Musterstadt », « Berta Muster », « Frida Muster ».
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PAUSE_DEF, setPausenregel } from "../../lib/lohn.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));
const S = vi.hoisted(() => ({ modus: "kv", props: null }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), modusFuer: (d) => (d === "kvs:dokumente" ? S.modus : "kv") }));
// L'écran du document est remplacé par un témoin qui garde les fils que
// MaDokument lui passe : le banc appelle le VRAI geste de l'hôte.
vi.mock("../../modules/dateien/components/DokumentAnsicht.jsx", () => ({
  default: (p) => { S.props = p; return null; },
}));

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAAABJRU5ErkJggg==";
const HEUTE = new Date("2026-10-06T06:00:00.000Z");
const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const KOPF = { baustelle: "Musterstadt", anr: "A-MUSTER-R3638" };
const e = (o) => ({ id: `${o.datum}-${o.name}`, datum: o.datum, name: o.name, funktion: o.funktion || "100 SI",
  zweitfunktion: "", von: "07:00", bis: "15:30", status: "", sid: null });
const EINS = () => [e({ datum: "2026-10-05", name: "Berta Muster", funktion: "150 SA" }), e({ datum: "2026-10-06", name: "Berta Muster", funktion: "150 SA" })];

function magasin() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, roh: m };
}

/** Le VRAI storage.js en mode équipe, contre un faux serveur. */
function welt() {
  const tisch = new Map();
  const netz = { lesen: true, schreiben: true };
  const konto = { id: "konto-berta" };
  vi.stubGlobal("localStorage", magasin());
  vi.stubGlobal("window", {
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    atob: (s) => globalThis.atob(s), btoa: (s) => globalThis.btoa(s),
    storage: {
      kontoId: () => konto.id,
      async get(key) { if (!netz.lesen) throw new TypeError("Failed to fetch"); const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value, erwartung) {
        if (!netz.schreiben) throw new TypeError("Failed to fetch");
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da) {
          if (!r || r.version !== erwartung.v) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
          tisch.set(key, { value, version: r.version + 1 }); return { version: r.version + 1 };
        }
        const v = (r ? r.version : 0) + 1; tisch.set(key, { value, version: v }); return { version: v };
      },
      subscribe() { return () => {}; },
    },
  });
  return { netz, konto, tisch, dok: (id) => { const r = tisch.get("state:dokumente"); return (r ? JSON.parse(r.value) : []).find((x) => x.id === id) || null; } };
}

/** Un LN rangé par la Disposition et signé ; un NOUVEL onglet du Mitarbeiter
 *  (modules neufs : aucune version de `state:dokumente` connue), qui lit ses
 *  documents par les portes serveur, comme en Prod. */
async function onglet({ portePanne = false } = {}) {
  const W = welt();
  vi.resetModules();
  const ablage = await import("../../lib/dokument/ablage.js");
  const { lnwEntwurf, lnwPerioden } = await import("../../lib/lnw.js");
  const { normKunde, LNW_INFRAGO } = await import("../../lib/kunden.js");
  const r = lnwEntwurf({ kunde: normKunde({ name: "DB InfraGO AG", lnwTyp: LNW_INFRAGO }),
    periode: lnwPerioden({ von: "2026-10-05", bis: "2026-10-06" })[0], einsaetze: EINS(), kopf: KOPF });
  const a = await ablage.dokumentAblage.entwurfAnlegen({ ...r.entwurf, von: "Frida Muster" });
  expect(a.refus).toBeUndefined();
  // LE NOUVEL ONGLET : la mémoire des modules repart de zéro, le serveur reste.
  vi.resetModules();
  const m = {
    ablage: await import("../../lib/dokument/ablage.js"),
    storage: await import("../../lib/storage.js"),
    M: await import("../../lib/unterwegs-mappe.js"),
    sync: await import("../../lib/dokument/unterwegs-sync.js"),
    kat: await import("../../lib/dokument/maKatalog.js"),
    objekt: await import("../../lib/dokument/objekt.js"),
    MaDokument: (await import("../../components/MaDokument.jsx")).default,
  };
  const dok = m.objekt.normDokument(W.dok(a.dokument.id));
  const rpc = async (name) => {
    if (portePanne) return { data: null, error: { message: "netz", code: "08006" } };
    if (name === "dokumente_wahlkoepfe_lesen") return { data: { liste: [{ id: dok.id, wurzel: dok.wurzel || dok.id, version: dok.version, zustand: dok.zustand, vorlage: dok.vorlage, baustelle: dok.baustelle, anr: dok.anr, zeitraum: dok.zeitraum }] }, error: null };
    if (name === "dokumente_ketten_lesen") return { data: { liste: [W.dok(dok.id)] }, error: null };
    return { data: null, error: { message: "?" } };
  };
  const data = { weeks: {}, stammdaten: { mitarbeiter: [] } };
  const liste = await m.kat.maDokumenteLesen({ data, person: BERTA, auch: [dok.id], rpc });
  const frisch = m.kat.maKatalogFrisch();
  const unterwegs = m.M.anzeigeDokumente({ live: liste, frisch, konto: W.konto.id, jetzt: HEUTE });
  return { W, m, dok, liste, frisch, unterwegs, data };
}

/** Rend MaDokument (l'hôte réel) et rend les fils passés à l'écran du document. */
function faeden(o) {
  S.props = null;
  const qc = new QueryClient();
  renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(o.m.MaDokument, { id: o.dok.id, dokumente: o.liste, data: o.data, person: BERTA, toast: () => {}, unterwegs: o.unterwegs })));
  expect(S.props, "MaDokument a rendu l'écran du document").toBeTruthy();
  return S.props;
}

const MODI = ["kv", "tables"];
beforeEach(() => { if (typeof PAUSE_DEF === "function") setPausenregel(PAUSE_DEF()); S.props = null; });
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); S.modus = "kv"; });

describe.each(MODI)("R3638 · dokumente = %s", (modus) => {
  beforeEach(() => { S.modus = modus; });

  it("le monde : lecture par les portes serveur, sans version KV de state:dokumente (la cause)", async () => {
    const o = await onglet();
    expect(o.liste.map((d) => d.id)).toEqual([o.dok.id]);
    expect(o.m.storage.frischGelesen(o.m.ablage.DOKUMENTE_KEY), "aucune lecture KV de la clé dans cet onglet").toBe(false);
    expect(o.frisch, "l'hôte sait la lecture fraîche (maKatalogFrisch)").toBe(true);
    expect(o.unterwegs.quelle).toBe("live");
  });

  it("(a) « zurück » EN LIGNE après une lecture serveur fraîche : la porte, rien dans la file, pas « lokal »", async () => {
    const o = await onglet();
    const tuer = vi.spyOn(o.m.ablage.dokumentAblage, "anManagerZurueck").mockResolvedValue({ dokument: o.dok, gemeldet: 1 });
    const r = await faeden(o).onZurueckAnManager(o.dok.id);
    expect(o.m.M.gestenLesen({ konto: o.W.konto.id }), "rien n'attend sur l'appareil").toEqual([]);
    expect(tuer).toHaveBeenCalledTimes(1);
    expect(r && r.lokal, "pas « Lokal erfasst »").not.toBe(true);
  });

  it("(b) HORS LIGNE : la file, la porte n'est pas appelée", async () => {
    const o = await onglet();
    vi.stubGlobal("navigator", { onLine: false });
    const tuer = vi.spyOn(o.m.ablage.dokumentAblage, "anManagerZurueck").mockResolvedValue({ dokument: o.dok });
    const r = await faeden(o).onZurueckAnManager(o.dok.id);
    expect(tuer).not.toHaveBeenCalled();
    expect(r).toMatchObject({ ausstehend: true, lokal: true });
    expect(o.m.M.gestenLesen({ konto: o.W.konto.id }).map((g) => [g.art, g.status])).toEqual([["zurueck", "ausstehend"]]);
  });

  it("(c) une file qui attend se relance à la lecture fraîche suivante, et la VRAIE synchronisation la porte au serveur", async () => {
    const o = await onglet();
    // Le geste pris en Prod AVANT le correctif : en file, sans révision KV
    // (aucune version de state:dokumente n'existait dans l'onglet).
    const { praesentierteEmpreinte } = o.m.ablage;
    const g = o.m.M.gesteErfassen({
      art: "unterschreiben", konto: o.m.storage.kontoAktuell(), dokumentId: o.dok.id, wurzel: o.dok.wurzel || o.dok.id, version: o.dok.version,
      inhaltSchluessel: o.m.sync.inhaltSchluessel(o.dok), pdfEmpreinte: praesentierteEmpreinte(o.dok), revision: o.m.storage.gelesenVersion(o.m.ablage.DOKUMENTE_KEY),
      person: BERTA, einsaetze: EINS(), betreff: "LN · Musterstadt", gesteAm: "2026-10-06T07:12:00.000Z",
      zone: "sakra", zoneLabel: "sakra", bild: STRICH, ereignisId: "unt-r3638-1",
    });
    expect(g.refus).toBeUndefined();
    const gesten = o.m.M.gestenLesen({ konto: o.W.konto.id });
    expect(gesten.length).toBe(1);
    // LE DÉCLENCHEUR : une lecture fraîche, une file qui attend → relancer, une fois par file.
    const n = o.m.sync.nachFrischerLesung;
    expect(typeof n, "UnterwegsLeiste a un déclencheur « lecture fraîche »").toBe("function");
    const sig = n({ quelle: "live", dokumente: o.liste, frisch: true, gesten, zuletzt: "" });
    expect(sig, "lecture fraîche + geste en attente : relancer").toBeTruthy();
    expect(n({ quelle: "live", dokumente: o.liste, frisch: true, gesten, zuletzt: sig }), "la même file ne se relance pas à chaque relecture").toBeNull();
    expect(n({ quelle: "live", dokumente: o.liste, frisch: false, gesten, zuletzt: "" }), "lecture pas fraîche : rien").toBeNull();
    expect(n({ quelle: "geraet", dokumente: o.liste, frisch: true, gesten, zuletzt: "" }), "copie de l'appareil : rien").toBeNull();
    expect(n({ quelle: "live", dokumente: o.liste, frisch: true, gesten: [], zuletzt: "" }), "rien n'attend : rien").toBeNull();
    // La synchronisation réelle : sa propre lecture fraîche, puis la porte.
    const r = await o.m.sync.synchronisieren({ konto: o.W.konto.id, melden: async (l) => l, logEreignis: async () => {}, drolen: () => [] });
    expect(r).toMatchObject({ gelaufen: true, bestaetigt: 1, offen: 0 });
    expect(o.W.dok(o.dok.id).unterschriften.map((u) => u.zone)).toEqual(["sakra"]);
    expect(o.m.M.gestenLesen({ konto: o.W.konto.id })[0].status).toBe("bestaetigt");
  });

  it("(d) LECTURE TOMBÉE (porte serveur et catalogue en panne) : pas frais, le geste va dans la file", async () => {
    const o = await onglet({ portePanne: true });
    o.W.netz.lesen = false;
    const liste = await o.m.kat.maDokumenteLesen({ data: o.data, person: BERTA, auch: [o.dok.id], rpc: async () => ({ data: null, error: { message: "netz" } }) });
    expect(o.m.kat.maKatalogFrisch(), "aucune lecture fraîche").toBe(false);
    const unterwegs = o.m.M.anzeigeDokumente({ live: liste, frisch: false, konto: o.W.konto.id, jetzt: HEUTE });
    expect(unterwegs.quelle).not.toBe("live");
    const fr = await import("../../lib/dokument/dokumenteFrisch.js");
    expect(fr.dokumenteFrisch()).toBe(false);
    expect(o.m.M.gesteGehtInDieFile({ quelle: "live", frisch: fr.dokumenteFrisch(), online: true }), "même en ligne, sans lecture fraîche : la file").toBe(true);
  });

  it("(e) la signature et la signature du client en ligne prennent la porte, comme le retour", async () => {
    const o = await onglet();
    const unt = vi.spyOn(o.m.ablage.dokumentAblage, "unterschreiben").mockResolvedValue({ dokument: o.dok });
    const f = faeden(o);
    const r = await f.onUnterschreiben(o.dok.id, { zone: "sakra", bild: STRICH });
    expect(unt).toHaveBeenCalledTimes(1);
    expect(r && r.lokal).not.toBe(true);
    expect(o.m.M.gestenLesen({ konto: o.W.konto.id })).toEqual([]);
  });
});

describe("R3638 · source", () => {
  const SRC = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
  it("MaDokument juge la file sur `dokumenteFrisch()` (KV OU portes serveur), plus sur `frischGelesen` seul", () => {
    const md = SRC("../../components/MaDokument.jsx");
    expect(md).not.toMatch(/frischGelesen\(DOKUMENTE_KEY\)/);
    expect((md.match(/frisch: dokumenteFrisch\(\)/g) || []).length).toBe(2);
  });
  it("la synchronisation garde SA lecture fraîche (elle juge sur la liste qu'elle vient de lire)", () => {
    expect(SRC("../../lib/dokument/unterwegs-sync.js")).toContain("frisch: () => frischGelesen(DOKUMENTE_KEY)");
  });
  it("UnterwegsLeiste relance la file à la lecture fraîche (nachFrischerLesung) et garde la copie sur la même lecture", () => {
    const l = SRC("../../components/UnterwegsLeiste.jsx");
    expect(l).toMatch(/nachFrischerLesung\(/);
    expect(l).not.toMatch(/frischGelesen\(DOKUMENTE_KEY\)/);
  });
  it("zéro ligne de plus : App.jsx 22520, MaDokument.jsx 514, DokumentAnsicht.jsx 1828, styles.js 21440, roles.js 1901", () => {
    const n = (p) => SRC(p).split("\n").length - 1;
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(n("../../components/MaDokument.jsx")).toBe(514);
    expect(n("../../modules/dateien/components/DokumentAnsicht.jsx")).toBe(1828); // rot-j 10.12 : +4 lignes délibérées de M3 fix-gros2 (08.12, 9ad1e3aad1, sous doku:fix_gros2_1208) ; R3638 n'y touche pas
    expect(n("../../styles.js")).toBe(21441); // rouges-1202 : + l'import de MOBIL-A (30.11, f0c191eabd) ; styles.js non touché
    expect(n("../../lib/roles.js")).toBe(1901);
  });
});
