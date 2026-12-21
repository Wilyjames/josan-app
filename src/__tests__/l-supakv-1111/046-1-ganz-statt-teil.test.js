// ============================================================
//  046-1 · P096-04 · P044-1 (11.11.2026) — lib/kvEigen.js : `ganzStattTeil` (à la lecture)
//  et `ganzNachRefus` (le filet à l'écriture), faux client, DONNÉES INVENTÉES.
//  Rouge avant la correction (les deux fonctions n'existaient pas).
// ============================================================
import { describe, it, expect } from "vitest";
import { eigenGedaechtnis, ganzStattTeil, ganzNachRefus, gleicherWert, eigenSchreiben } from "../../lib/kvEigen.js";

const KONTO = "konto-1"; const KEY = "state:verwaltung";
const GANZ = JSON.stringify({ dokumentTypen: [{ id: "t1" }], maDokumente: [] });
const TEIL_TEXT = '{"maDokumente": [], "dokumentTypen": [{"id": "t1"}]}';   // l'ordre et les espaces de jsonb
function klient(zeilen) {
  const rufe = [];
  return { rufe, from(tab) { const q = { tab, sel: null, keys: null,
    select(s) { q.sel = s; return q; }, in(_c, l) { q.keys = l; rufe.push(q); return Promise.resolve({ data: l.filter((k) => zeilen[k]).map((k) => ({ key: k, ...zeilen[k] })), error: null }); },
    eq(_c, k) { q.keys = [k]; return q; }, maybeSingle() { rufe.push(q); return Promise.resolve({ data: zeilen[q.keys[0]] || null, error: null }); } }; return q; } };
}

describe("046-1 · ganzStattTeil — une part pleine pour une ligne revenue absente est revérifiée", () => {
  it("ligne lisible (née pendant la lecture) → rendue comme une LIGNE, en un seul aller-retour", async () => {
    const merk = eigenGedaechtnis(); const c = klient({ [KEY]: { value: GANZ, version: 1, updated_at: "2026-11-11T00:00:00Z" } });
    const aus = await ganzStattTeil(c, { [KEY]: { value: TEIL_TEXT, version: 1, da: true }, "state:hinweise": null }, { merk, konto: KONTO });
    expect(aus[KEY]).toEqual({ value: GANZ, version: 1, am: "2026-11-11T00:00:00Z", da: true });
    expect(c.rufe).toHaveLength(1); expect(c.rufe[0].keys).toEqual([KEY]);
    expect(merk.verborgen(KONTO, KEY)).toBe(false);
  });
  it("ligne toujours cachée → part, et la clé n'est plus JAMAIS revérifiée pour ce compte (0 requête ensuite)", async () => {
    const merk = eigenGedaechtnis(); const c = klient({});
    expect(await ganzStattTeil(c, { [KEY]: { value: TEIL_TEXT, version: 1, da: true } }, { merk, konto: KONTO })).toEqual({});
    expect(merk.verborgen(KONTO, KEY)).toBe(true);
    await ganzStattTeil(c, { [KEY]: { value: TEIL_TEXT, version: 2, da: true } }, { merk, konto: KONTO });
    expect(c.rufe, "une seule revérification par compte et par clé").toHaveLength(1);
    await ganzStattTeil(c, { [KEY]: { value: TEIL_TEXT, version: 2, da: true } }, { merk, konto: "konto-2" });
    expect(c.rufe, "un autre compte revérifie pour lui").toHaveLength(2);
  });
  it("profil Mitarbeiter : aucune requête de plus (LENTEUR : 0 aller-retour ajouté au démarrage du téléphone)", async () => {
    const c = klient({ [KEY]: { value: GANZ, version: 1 } });
    expect(await ganzStattTeil(c, { [KEY]: { value: TEIL_TEXT, version: 1, da: true } }, { merk: eigenGedaechtnis(), konto: KONTO, mitarbeiter: true })).toEqual({});
    expect(c.rufe).toHaveLength(0);
  });
  it("aucune part pleine → aucune requête ; erreur de la revérification → la part reste (comme avant), rien n'est retenu", async () => {
    const c = klient({}); expect(await ganzStattTeil(c, { [KEY]: null }, {})).toEqual({}); expect(c.rufe).toHaveLength(0);
    const merk = eigenGedaechtnis(); const kaputt = { from: () => ({ select: () => ({ in: () => Promise.resolve({ data: null, error: { message: "boom" } }) }) }) };
    expect(await ganzStattTeil(kaputt, { [KEY]: { value: TEIL_TEXT, version: 1 } }, { merk, konto: KONTO })).toEqual({});
    expect(merk.verborgen(KONTO, KEY)).toBe(false);
  });
});

describe("P096-04 · P044-1 · ganzNachRefus — le filet à l'écriture", () => {
  const refus = Object.assign(new Error("app_state_eigen : « maDokumente » ne reçoit pas d'entrée ici"), { code: "42501" });
  it("42501 d'une part, ligne lisible, part lue = ligne (même version, même contenu) → marque tombée, attente REST sur la version LUE", async () => {
    const merk = eigenGedaechtnis(); merk.merken(KONTO, KEY, { value: TEIL_TEXT, version: 4 });
    const g = await ganzNachRefus(klient({ [KEY]: { value: GANZ, version: 4 } }), KEY, refus, { da: true, v: 4 }, { merk, konto: KONTO });
    expect(g).toEqual({ da: true, v: 4 }); expect(merk.hat(KONTO, KEY)).toBe(false);
  });
  it("ligne lisible mais la part lue n'était PAS la ligne (projection) → collision retenue, jamais d'écriture aveugle ; la marque tombe", async () => {
    const merk = eigenGedaechtnis(); merk.merken(KONTO, KEY, { value: '{"maDokumente": []}', version: 4 });
    await expect(ganzNachRefus(klient({ [KEY]: { value: GANZ, version: 4 } }), KEY, refus, { da: true, v: 4 }, { merk, konto: KONTO })).rejects.toMatchObject({ kollision: true });
    expect(merk.hat(KONTO, KEY)).toBe(false);
  });
  it("ligne lisible, version bougée → collision (le chemin habituel relit la ligne entière)", async () => {
    const merk = eigenGedaechtnis(); merk.merken(KONTO, KEY, { value: TEIL_TEXT, version: 4 });
    await expect(ganzNachRefus(klient({ [KEY]: { value: GANZ, version: 5 } }), KEY, refus, { da: true, v: 4 }, { merk, konto: KONTO })).rejects.toMatchObject({ kollision: true });
  });
  it("ligne cachée (vrai Mitarbeiter, vrai refus) → null : le refus reste le refus, la marque reste", async () => {
    const merk = eigenGedaechtnis(); merk.merken(KONTO, KEY, { value: TEIL_TEXT, version: 4 });
    expect(await ganzNachRefus(klient({}), KEY, refus, { da: true, v: 4 }, { merk, konto: KONTO })).toBeNull();
    expect(merk.hat(KONTO, KEY)).toBe(true);
  });
  it("une collision, une erreur réseau : jamais de relecture (0 requête)", async () => {
    const c = klient({ [KEY]: { value: GANZ, version: 4 } }); const merk = eigenGedaechtnis();
    expect(await ganzNachRefus(c, KEY, Object.assign(new Error("Kollision"), { kollision: true }), { v: 4 }, { merk, konto: KONTO })).toBeNull();
    expect(await ganzNachRefus(c, KEY, new TypeError("Failed to fetch"), { v: 4 }, { merk, konto: KONTO })).toBeNull();
    expect(c.rufe).toHaveLength(0);
  });
});

describe("P044-1 · eigenSchreiben — « unveraendert » se juge sur le CONTENU, pas sur le texte", () => {
  const server = () => ({ rpc: async () => ({ data: { version: 1, unveraendert: true }, error: null, status: 200 }) });
  it("la même part dans l'ordre de jsonb (espaces, clés) reste un succès", async () => {
    const merk = eigenGedaechtnis(); merk.merken(KONTO, KEY, { value: TEIL_TEXT, version: 1 });
    await expect(eigenSchreiben(server(), KEY, GANZ, { v: 1 }, { merk, konto: KONTO })).resolves.toEqual({ version: 1 });
    expect(gleicherWert(TEIL_TEXT, GANZ)).toBe(true); expect(gleicherWert(TEIL_TEXT, '{"maDokumente":[1]}')).toBe(false); expect(gleicherWert("pas du json", "{}")).toBe(false);
  });
  it("un changement non pris → erreur en allemand, drapeau nichtUebernommen ; session Mitarbeiter (streng: false) : comme avant", async () => {
    const merk = eigenGedaechtnis(); merk.merken(KONTO, KEY, { value: TEIL_TEXT, version: 1 });
    const neu = JSON.stringify({ dokumentTypen: [{ id: "t1" }], maDokumente: [], psaArtikel: [{ id: "p1" }] });
    await expect(eigenSchreiben(server(), KEY, neu, { v: 1 }, { merk, konto: KONTO })).rejects.toMatchObject({ nichtUebernommen: true, message: expect.stringMatching(/^Nicht gespeichert — der Server hat die Änderung nicht übernommen/), schluessel: KEY });   // n°203 : la clé quitte la phrase, elle reste sur l'erreur
    await expect(eigenSchreiben(server(), KEY, neu, { v: 1 }, { merk, konto: KONTO, streng: false })).resolves.toEqual({ version: 1 });
  });
});
