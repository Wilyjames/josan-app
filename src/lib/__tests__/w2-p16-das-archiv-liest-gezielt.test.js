// ============================================================
//  26.10.2026 · W2 P16 — LES LECTEURS RÉSIDUELS DU JOURNAL NE LISENT PLUS
//  L'ARCHIVE ENTIÈRE, ET UNE RÉPONSE COUPÉE PAR LE SERVEUR SE REPREND.
//
//  ① la marque de rectification : MÊME paire qu'avec l'archive entière, pour
//     une fraction des octets (lecture ciblée `getPraefixMit`) ;
//  ② sans la porte ciblée (démo, poste seul, doublure), même résultat ;
//  ③ la carte Erfahrung : chaque code d'action que ses lecteurs comparent
//     est dans `ARCHIV_AKTIONEN`, et la lecture ciblée rend ce qu'ils
//     prenaient de l'archive entière ;
//  ④ supabase.js : un serveur plafonné à 1 000 lignes (max_rows) ne coupe
//     plus en silence — la lecture reprend après la dernière clef ;
//  ⑤ une lecture coupée se MARQUE sur le tableau (`unvollstaendig`).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const EVENTLOG_KEY = "state:eventlog";
const ARCHIV_KEY = "state:eventlog_archiv";
const ARCHIV_TAG = "state:eventlog_archiv_tag_";

let alterWindow, alterLocal, daten, gelesen, mitPorte, praefixAbgeschnitten;

const eintrag = (i, ts, extra = {}) => ({
  id: "e-" + String(i).padStart(7, "0"), ts, domaene: "planung", aktion: "schicht_bestaetigt",
  akteur: "M " + (i % 9), rolle: "Einsatzplanung", vorher: "offen", nachher: "bestaetigt",
  ref: { weekTag: "2026-W" + (10 + (i % 30)), bi: i % 5, tag: i % 7 },
  details: { notiz: "Zeile " + i + " — Bestätigung aus der Wochenplanung" }, demo: false, ...extra,
});
const tagPlus = (n) => new Date(Date.UTC(2026, 0, 1) + n * 86400000).toISOString().slice(0, 10);
const serveur = (key, wert) => daten.set(key, { value: JSON.stringify(wert), version: 3 });
const octets = () => gelesen.reduce((s, l) => s + l.octets, 0);
const trier = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);

beforeEach(() => {
  alterWindow = globalThis.window; alterLocal = globalThis.localStorage;
  daten = new Map(); gelesen = []; mitPorte = true; praefixAbgeschnitten = false;
  const lokal = new Map();
  globalThis.localStorage = {
    get length() { return lokal.size; }, key: (i) => [...lokal.keys()][i] ?? null,
    getItem: (k) => (lokal.has(k) ? lokal.get(k) : null), setItem: (k, v) => { lokal.set(k, String(v)); },
    removeItem: (k) => { lokal.delete(k); },
  };
  const servir = (e) => { for (const [k, r] of e) gelesen.push({ key: k, octets: String(r.value).length }); return e.map(([k, r]) => ({ key: k, value: r.value })); };
  const storage = {
    PRAEFIX_MAX: 20000,
    async get(key) { const r = daten.get(key); if (r) gelesen.push({ key, octets: r.value.length }); return r ? { value: r.value, version: r.version, da: true } : null; },
    async set(key, value) { daten.set(key, { value, version: 4 }); return { version: 4 }; },
    async getPraefix(p) { return { zeilen: servir([...daten.entries()].filter(([k]) => k.startsWith(p)).sort(trier)), abgeschnitten: praefixAbgeschnitten }; },
  };
  // La porte ciblée, telle que supabase.js la sert : un `~` sur `value`.
  storage.getPraefixMit = async (p, jetons) => {
    if (!mitPorte) throw new Error("hors service");
    const re = new RegExp(jetons.join("|"));
    return { zeilen: servir([...daten.entries()].filter(([k, r]) => k.startsWith(p) && re.test(r.value)).sort(trier)), abgeschnitten: false };
  };
  globalThis.window = { storage, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, localStorage: globalThis.localStorage };
});
afterEach(() => {
  if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
  if (alterLocal === undefined) delete globalThis.localStorage; else globalThis.localStorage = alterLocal;
});

/** 300 tranches d'archive ; une rectification vive vise une entrée très
 *  ancienne, une rectification ARCHIVÉE en vise une autre. */
function saat() {
  for (let j = 0; j < 300; j++) {
    const tag = tagPlus(j);
    serveur(ARCHIV_TAG + tag + "__08", [eintrag(j * 3, tag + "T08:10:00.000Z"), eintrag(j * 3 + 1, tag + "T08:20:00.000Z"), eintrag(j * 3 + 2, tag + "T08:30:00.000Z")]);
  }
  // l'ancienne clef unique, figée : elle porte la cible de la rectification vive
  serveur(ARCHIV_KEY, [eintrag(9000001, "2025-12-01T10:00:00.000Z", { ref: { weekTag: "2025-W49", bi: 1, tag: 2 } })]);
  // une rectification archivée (tranche 200) vise l'entrée e-0000030 (tranche 10)
  const t200 = ARCHIV_TAG + tagPlus(200) + "__08";
  const w = JSON.parse(daten.get(t200).value);
  w.push({ id: "k-arch", ts: tagPlus(200) + "T08:40:00.000Z", aktion: "eintrag_richtiggestellt", akteur: "GF", grund: "falsch erfasst", ref: { korrigiert: "e-0000030" }, vorher: "bestaetigt", nachher: "offen" });
  serveur(t200, w);
  serveur(EVENTLOG_KEY, [{ id: "k-vive", ts: "2026-10-26T07:00:00.000Z", aktion: "eintrag_richtiggestellt", akteur: "Admin", grund: "war nicht ausgefallen", ref: { korrigiert: "e-9000001" }, vorher: "Ausfall", nachher: "erfolgreich" }]);
}

async function frisch() {
  vi.resetModules();
  const storage = await import("../storage.js");
  storage.setDemo(false);
  return import("../verlauf.js");
}

describe("① la marque lit l'archive CIBLÉE et rend la même paire", () => {
  it("même réduction, même ordre, une fraction des octets", async () => {
    saat();
    let v = await frisch();
    gelesen = [];
    const vive = await v.verlaufListe();
    const voll = v.richtigstellungsArchiv(await v.verlaufArchiv(), vive);
    const octetsVoll = octets();
    v = await frisch(); gelesen = [];
    const gezielt = await v.richtigstellungsArchivGezielt(v.verlaufListe());
    const octetsGezielt = octets();
    expect(gezielt).toEqual(voll);
    expect(gezielt.map((e) => e.id).sort()).toEqual(["e-0000030", "e-9000001", "k-arch"]);
    expect(octetsGezielt * 10, `ciblé ${octetsGezielt} o contre ${octetsVoll} o`).toBeLessThan(octetsVoll);
  });

  it("richtigstellungenMitArchiv rend les deux rectifications, comme avant", async () => {
    saat();
    const v = await frisch();
    const alt = await v.richtigstellungenZu(await v.verlaufListe(), { weekTag: "2025-W49", bi: 1, tag: 2 }, await v.verlaufArchiv());
    const neu = await v.richtigstellungenMitArchiv({ weekTag: "2025-W49", bi: 1, tag: 2 });
    expect(neu).toEqual(alt);
    expect(neu.map((r) => r.id)).toEqual(["k-vive"]);
    const bezug2 = { weekTag: "2026-W10", bi: 0, tag: 2 };   // e-0000030
    const zweite = await v.richtigstellungenMitArchiv(bezug2);
    expect(zweite).toEqual(v.richtigstellungenZu(await v.verlaufListe(), bezug2, await v.verlaufArchiv()));
    expect(zweite.map((r) => r.id)).toEqual(["k-arch"]);
  });

  it("la marque de l'écran passe par la lecture ciblée (source)", () => {
    const src = readFileSync(fileURLToPath(new URL("../../components/RichtigstellungMarke.jsx", import.meta.url)), "utf8");
    expect(src).toMatch(/ARCHIV_CACHE = richtigstellungsArchivGezielt\(logHolen\(\)\)/);
    const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    expect(code, "plus aucun appel de l'archive entière").not.toMatch(/verlaufArchiv\(\)/);
  });
});

describe("② sans la porte ciblée, le même résultat (relecture entière)", () => {
  it("porte en panne → repli sur verlaufArchiv, même paire", async () => {
    saat();
    let v = await frisch();
    const voll = v.richtigstellungsArchiv(await v.verlaufArchiv(), await v.verlaufListe());
    mitPorte = false;
    v = await frisch();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await v.richtigstellungsArchivGezielt(v.verlaufListe())).toEqual(voll);
    warn.mockRestore();
  });
  it("porte absente du backend → lecture par préfixe, même paire", async () => {
    saat();
    let v = await frisch();
    const voll = v.richtigstellungsArchiv(await v.verlaufArchiv(), await v.verlaufListe());
    delete globalThis.window.storage.getPraefixMit;
    v = await frisch();
    expect(await v.richtigstellungsArchivGezielt(v.verlaufListe())).toEqual(voll);
  });
});

describe("③ la carte Erfahrung lit de l'archive ce que ses lecteurs prennent", () => {
  it("chaque code comparé par statistik.js / lesen.js est dans ARCHIV_AKTIONEN", async () => {
    const { ARCHIV_AKTIONEN, QUELLEN_AKTIONEN } = await import("../erfahrung/lesen.js");
    const stat = readFileSync(fileURLToPath(new URL("../erfahrung/statistik.js", import.meta.url)), "utf8");
    const codes = [...stat.matchAll(/\.aktion === "([a-z_]+)"/g)].map((m) => m[1]);
    expect(codes.length).toBeGreaterThanOrEqual(2);
    for (const c of [...codes, ...QUELLEN_AKTIONEN.unterkunft, ...QUELLEN_AKTIONEN.material]) expect(ARCHIV_AKTIONEN).toContain(c);
  });
  it("verlaufArchivGezielt = verlaufArchiv filtré, dans le même ordre", async () => {
    saat();
    const t = ARCHIV_TAG + tagPlus(50) + "__08";
    serveur(t, [...JSON.parse(daten.get(t).value), eintrag(5555, tagPlus(50) + "T08:35:00.000Z", { aktion: "ln_abgelehnt", ref: "2026-W08|1" })]);
    let v = await frisch();
    const ids = ["e-0000100", "e-9000001"];
    const voll = (await v.verlaufArchiv()).filter((e) => e.aktion === "ln_abgelehnt" || ids.includes(e.id));
    v = await frisch(); gelesen = [];
    const g = await v.verlaufArchivGezielt({ aktionen: ["ln_abgelehnt", "unterkunft_rueckblick_gesetzt"], ids });
    expect(g).toEqual(voll);
    expect(g.map((e) => e.id).sort()).toEqual(["e-0000100", "e-0005555", "e-9000001"]);
    expect(gelesen.length, "trois tranches, pas trois cents").toBeLessThanOrEqual(3);
  });
});

// ------------------------------------------------------------
//  ④ supabase.js, joué sur sa VRAIE source (bloc W2 P16 + getPraefix).
// ------------------------------------------------------------
const SUPA = readFileSync(fileURLToPath(new URL("../../supabase.js", import.meta.url)), "utf8");
function backend({ zeilen, maxRows = 1000 }) {
  const anfragen = [];
  const supabase = { from: () => {
    const q = { f: [] };
    const k = {
      select: () => k, order: () => k,
      like: (_c, m) => { q.f.push((z) => z.key.startsWith(m.replace(/%$/, ""))); return k; },
      gte: (_c, v) => { q.f.push((z) => z.key >= v); return k; },
      lte: (_c, v) => { q.f.push((z) => z.key <= v); return k; },
      gt: (_c, v) => { q.nach = v; q.f.push((z) => z.key > v); return k; },
      filter: (_c, op, m) => { q.muster = m; q.f.push((z) => new RegExp(m).test(z.value)); return k; },
      limit: (n) => {
        anfragen.push({ nach: q.nach ?? null, muster: q.muster ?? null });
        const data = zeilen.filter((z) => q.f.every((f) => f(z))).sort((a, b) => (a.key < b.key ? -1 : 1)).slice(0, Math.min(n, maxRows));
        return Promise.resolve({ data, error: null, status: 200 });
      },
    };
    return k;
  } };
  const methode = SUPA.match(/async getPraefix\(praefix\) \{([\s\S]*?)\n {2}\},/)[1];
  const block = SUPA.slice(SUPA.indexOf("SUPABASE_SPEICHER.SEITE_MIN"));
  const S = { PRAEFIX_MAX: 20000 };
  S.getPraefix = new Function("supabase", "mitStatus", "SUPABASE_SPEICHER", "return async function getPraefix(praefix) {" + methode + "\n};")(supabase, (e) => e, S);
  S.getBereich = async () => ({ zeilen: [], abgeschnitten: false, gelesen: 0, letzter: null });
  // M13 (03.12) : la fin du fichier porte aussi le branchement du compteur anonyme des refus (016386a208,
  // `fehlerZaehlerSenderSetzen(...)`, une liaison IMPORTÉE par supabase.js) : le bac à sable la reçoit comme les trois
  // autres, sinon le bloc jette ReferenceError avant d'avoir posé getPraefixAlle. Le branchement n'est pas l'objet du banc.
  new Function("supabase", "mitStatus", "SUPABASE_SPEICHER", "fehlerZaehlerSenderSetzen", block)(supabase, (e) => e, S, () => {});
  return { S, anfragen };
}

describe("④ supabase.js : le plafond max_rows ne coupe plus en silence", () => {
  const P = "state:eventlog_archiv_tag_";
  const viele = (n) => Array.from({ length: n }, (_, i) => ({ key: P + String(i).padStart(5, "0"), value: i === n - 1 ? "[\"dernier\"]" : "[]" }));
  it("2 500 tranches sur un serveur plafonné à 1 000 : toutes rendues, en trois pages", async () => {
    const { S, anfragen } = backend({ zeilen: viele(2500) });
    const r = await S.getPraefix(P);
    expect(r.zeilen.length).toBe(2500);
    expect(r.abgeschnitten).toBe(false);
    expect(anfragen.length).toBe(3);
    expect(r.zeilen[2499].value).toBe("[\"dernier\"]");
  });
  it("une famille de moins de mille lignes ne paie aucune requête de plus", async () => {
    const { S, anfragen } = backend({ zeilen: viele(400) });
    expect((await S.getPraefix(P)).zeilen.length).toBe(400);
    expect(anfragen.length).toBe(1);
  });
  it("au-delà de SEITEN_MAX pages, la réponse reste DITE coupée", async () => {
    const { S } = backend({ zeilen: viele(2500), maxRows: 1000 });
    S.SEITEN_MAX = 2;
    expect((await S.getPraefix(P)).abgeschnitten).toBe(true);
  });
  it("getPraefixMit envoie une regex de jetons et refuse un jeton illisible", async () => {
    const z = viele(30); z[7].value = "[{\"id\":\"x\",\"aktion\":\"eintrag_richtiggestellt\"}]";
    const { S, anfragen } = backend({ zeilen: z });
    const r = await S.getPraefixMit(P, ["eintrag_richtiggestellt", "abc-123"]);
    expect(r.zeilen.map((x) => x.key)).toEqual([z[7].key]);
    expect(anfragen[0].muster).toBe("eintrag_richtiggestellt|abc-123");
    await expect(S.getPraefixMit(P, ["a.b"])).rejects.toThrow(/jeton/);
    await expect(S.getPraefixMit("state:%", ["a"])).rejects.toThrow(/joker/);
  });
});

describe("⑤ une lecture coupée se marque sur le tableau", () => {
  it("abgeschnitten → liste.unvollstaendig ; sinon rien", async () => {
    saat();
    let v = await frisch();
    const ok = await v.verlaufArchiv();
    expect(ok.unvollstaendig).toBeUndefined();
    praefixAbgeschnitten = true;
    v = await frisch();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const coupe = await v.verlaufArchiv();
    warn.mockRestore();
    expect(coupe.unvollstaendig).toBe(true);
    expect(Object.keys(coupe)).not.toContain("unvollstaendig");
  });
  it("l'écran Verlauf le dit (source)", () => {
    const src = readFileSync(fileURLToPath(new URL("../../modules/verlauf/components/VerlaufView.jsx", import.meta.url)), "utf8");
    expect(src).toMatch(/live && live\.unvollstaendig/);
    expect(src).toMatch(/unvollständig gelesen/);
  });
});
