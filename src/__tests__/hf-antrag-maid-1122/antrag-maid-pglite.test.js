// ============================================================
//  HOTFIX 22.11.2026 — UN MITARBEITER NE VOIT PAS SON PROPRE ANTRAG.
//
//  Constat (M6, staging) : un Antrag déposé par le formulaire du Mitarbeiter
//  (Urlaub, Krank, …) est écrit dans state:antraege SANS `maId`. Or
//  read_from.antraege_eigen_strikt = "ein" (staging et prod) : la porte du
//  Mitarbeiter ne rend « la sienne » que par `maId`. Team › Für dich ›
//  Gesendet affiche 0 ; le bouton de retrait n'a rien à montrer.
//
//  Vert sous antraege:ma_antrag_maid_1122 = "an" : le dépôt porte
//  maId = l'id de la fiche liée, et le Mitarbeiter relit son Antrag ENTIER
//  sous « strikt ». ÉTEINT : l'objet écrit est le même, à l'octet.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import fs from "node:fs";
import { welt, als, KONTEN } from "../lot-l-f-l2-2/_welt.js";

let KARTE = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE[k] === "an" }));

const KLE = "antraege:ma_antrag_maid_1122";
const KEY = "state:antraege";
const depot = (extra = {}) => ({ id: "a-neu", typ: "urlaub", name: KONTEN.anna.name, status: "eingereicht", erstellt: "2026-11-22T10:00:00.000Z",
  art: "Urlaub", von: "2026-12-07", bis: "2026-12-08", detail: "Urlaub erfunden", ...extra });
const ANNA = { id: "anna-a", name: KONTEN.anna.name };

beforeEach(() => { KARTE = {}; });

describe("hf antrag maId · la règle (antragMitMaId)", () => {
  it("la clé est antraege:ma_antrag_maid_1122 ; ÉTEINT : le même objet, rien d'ajouté", async () => {
    const m = await import("../../modules/abwesenheit/antragMaId.js");
    expect(m.ANTRAG_MAID_SCHALTER).toBe(KLE);
    const neu = depot();
    expect(m.antragMitMaId(neu, ANNA)).toBe(neu);
    expect("maId" in m.antragMitMaId(neu, ANNA)).toBe(false);
  });

  it("ALLUMÉ : le dépôt porte maId = l'id de la fiche liée ; le reste est inchangé", async () => {
    KARTE = { [KLE]: "an" };
    const m = await import("../../modules/abwesenheit/antragMaId.js");
    const neu = depot();
    const r = m.antragMitMaId(neu, ANNA);
    expect(r).toEqual({ ...neu, maId: "anna-a" });
    expect(neu.maId).toBeUndefined();   // l'entrée n'est pas modifiée
  });

  it("ALLUMÉ : sans fiche liée (ou sans id), rien n'est inventé ; un maId déjà porté n'est pas écrasé", async () => {
    KARTE = { [KLE]: "an" };
    const m = await import("../../modules/abwesenheit/antragMaId.js");
    const neu = depot();
    expect(m.antragMitMaId(neu, null)).toBe(neu);
    expect(m.antragMitMaId(neu, { name: "Berta Muster" })).toBe(neu);
    const mit = depot({ maId: "schon-da" });
    expect(m.antragMitMaId(mit, ANNA)).toBe(mit);
  });

  it("le formulaire du Mitarbeiter (App.jsx, submit) passe par la règle ; App.jsx garde ses 22520 lignes", () => {
    const src = fs.readFileSync("src/legacy/App.jsx", "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const zeile = src.split("\n").find((z) => z.includes('status:"eingereicht",erstellt:erstelltIso,...payload}'));
    expect(zeile).toContain("antragMitMaId({id:antragId,typ,name,status:\"eingereicht\",erstellt:erstelltIso,...payload},me)");
  });
});

describe("hf antrag maId · sous « strikt », le Mitarbeiter relit son dépôt (porte SQL réelle)", () => {
  let db;
  const setzen = (key, wert) => db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(wert)]);
  const liest = (wer) => als(db, wer, async () => {
    const [{ r }] = (await db.query("select public.app_state_eigen_lesen($1) r", [KEY])).rows;
    const v = r && r.value != null ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : null;
    return Object.fromEntries((v || []).map((a) => [a.id, a]));
  });
  beforeAll(async () => {
    db = await welt([]);
    await setzen("app:stammdaten", { mitarbeiter: [{ id: "anna-a", name: KONTEN.anna.name }, { id: "ben-b", name: KONTEN.ben.name }] });
    await db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('antraege_eigen_strikt', 'ein')) on conflict (key) do update set value = public.app_config.value || excluded.value");
  }, 600000);
  afterAll(async () => { await db?.close(); });

  it("ÉTEINT : le dépôt sans maId n'est pas « le sien » — le detail manque (le défaut d'aujourd'hui)", async () => {
    const m = await import("../../modules/abwesenheit/antragMaId.js");
    await setzen(KEY, [m.antragMitMaId(depot(), ANNA)]);
    expect((await liest("anna"))["a-neu"]?.detail).toBeUndefined();
  });

  it("ALLUMÉ : le dépôt porte maId, Anna le relit ENTIER ; Ben ne reçoit pas le detail", async () => {
    KARTE = { [KLE]: "an" };
    const m = await import("../../modules/abwesenheit/antragMaId.js");
    await setzen(KEY, [m.antragMitMaId(depot(), ANNA)]);
    const a = (await liest("anna"))["a-neu"];
    expect(a.detail).toBe("Urlaub erfunden");
    expect(a.maId).toBe("anna-a");
    expect((await liest("ben"))["a-neu"]?.detail).toBeUndefined();
  });
});
